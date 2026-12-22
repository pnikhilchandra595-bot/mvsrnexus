from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "MVSR Quantum Nexus API"
    environment: str = "development"
    database_url: str = "sqlite:///./nexus_dev.db"
    secret_key: str = "dev-only-change-in-production-secret-key"
    llm_api_key: str = ""
    llm_model: str = "gemini-2.0-flash"
    enable_campx_sso: bool = False
    enable_sandbox: bool = False
    enable_ai_assistant: bool = True
    cors_origins: list[str] = ["http://localhost:3000"]


settings = Settings()
