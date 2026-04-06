from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    redis_url: str = "redis://localhost:6379"

    llm_provider: str = "claude"  # claude | gemini | openai
    anthropic_api_key: str = ""
    google_api_key: str = ""
    openai_api_key: str = ""

    google_places_api_key: str = ""

    debug: bool = False
    # Stored as comma-separated string; pydantic-settings cannot JSON-decode
    # a bare comma-separated value into list[str] — split at point of use.
    allowed_origins: str = "http://localhost:5173,http://localhost:19006"

    def get_allowed_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


settings = Settings()  # type: ignore[call-arg]
