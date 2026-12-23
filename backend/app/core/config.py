import os
from pydantic_settings import BaseSettings, SettingsConfigDict

_DEFAULT_DB = (
    "sqlite:////tmp/nexus_dev.db" if os.getenv("VERCEL") else "sqlite:///./nexus_dev.db"
)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "MVSR Quantum Nexus API"
    environment: str = "development"
    database_url: str = _DEFAULT_DB
    secret_key: str = "dev-only-change-in-production-secret-key"
    llm_api_key: str = ""
    llm_model: str = "gemini-2.0-flash"
    enable_campx_sso: bool = False
    enable_sandbox: bool = False
    enable_ai_assistant: bool = True
    cors_origins: list[str] = ["http://localhost:3000"]


settings = Settings()
