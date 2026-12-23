import base64
import hashlib
import hmac
import json
import secrets
import time
from collections import defaultdict
from fastapi import HTTPException, Request, status
from app.core.config import settings


try:
    from argon2 import PasswordHasher as _Argon2Hasher
    _ARGON2 = _Argon2Hasher()
except Exception:
    _ARGON2 = None


def hash_password(password: str) -> str:
    if _ARGON2 is not None:
        return f"argon2${_ARGON2.hash(password)}"
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return f"{salt}${base64.b64encode(dk).decode('ascii')}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        if stored_hash.startswith("argon2$") and _ARGON2 is not None:
            return _ARGON2.verify(stored_hash[len("argon2$"):], password)
        salt, expected_b64 = stored_hash.split("$", 1)
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
        actual_b64 = base64.b64encode(dk).decode("ascii")
        return hmac.compare_digest(actual_b64, expected_b64)
    except Exception:
        return False


def create_session_token(user_id: int, email: str, role: str, ttl_seconds: int = 86400) -> str:
    payload = {
        "uid": user_id,
        "email": email,
        "role": role,
        "exp": int(time.time()) + ttl_seconds,
    }
    raw = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    b64 = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    sig = hmac.new(settings.secret_key.encode("utf-8"), b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def verify_session_token(token: str) -> dict | None:
    try:
        b64, sig = token.split(".", 1)
        expected_sig = hmac.new(
            settings.secret_key.encode("utf-8"), b64.encode("ascii"), hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(sig, expected_sig):
            return None
        padded = b64 + "=" * (-len(b64) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
        if payload.get("exp", 0) < time.time():
            return None
        return payload
    except Exception:
        return None


def get_current_session(request: Request) -> dict | None:
    auth_header = request.headers.get("Authorization", "")
    token = ""
    if auth_header.startswith("Bearer "):
        token = auth_header[7:].strip()
    if not token:
        token = request.cookies.get("nexus_session", "")
    if not token:
        return None
    return verify_session_token(token)


# Simple in-memory sliding window rate limiter
_RATE_BUCKETS: dict[str, list[float]] = defaultdict(list)


def check_rate_limit(key: str, max_requests: int = 15, window_seconds: int = 60) -> None:
    now = time.time()
    bucket = [t for t in _RATE_BUCKETS[key] if now - t < window_seconds]
    if len(bucket) >= max_requests:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Please wait a minute and try again.",
        )
    bucket.append(now)
    _RATE_BUCKETS[key] = bucket


def sanitize_csv_cell(value: str) -> str:
    """Prevent spreadsheet formula injection (=, +, -, @, tab, CR)."""
    s = str(value or "")
    if s and s[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + s
    return s
