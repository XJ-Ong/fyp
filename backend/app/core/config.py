from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path
from typing import List

ROOT_DIR = Path(__file__).resolve().parents[3]

class Settings(BaseSettings):
    APP_NAME: str = "ClearReview"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    GEMINI_API_KEY: str = ""

    BASE_DIR: Path = Path(__file__).parent.parent
    MODEL_DIR: Path = BASE_DIR / "models" / "champion"
    CHAMPION_MODEL_PATH: Path = MODEL_DIR / "champion_model.joblib"
    SHAP_EXPLAINER_PATH: Path = MODEL_DIR / "shap_explainer.joblib"
    METADATA_PATH: Path = MODEL_DIR / "champion_metadata.json"

    # Google Gen AI SDK model names (do NOT include "models/" prefix)
    # gemini-3.5-flash-lite is a stable, low-cost 3.x Flash model (GA July 2026).
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    GEMINI_MAX_TOKENS: int = 200
    # Reuse the SDK's HTTP retry/timeout handling (values in ms / attempts).
    GEMINI_TIMEOUT_MS: int = 15000
    GEMINI_MAX_ATTEMPTS: int = 3
    GEMINI_HEALTH_TTL_SECONDS: int = 60

    MAX_TEXT_LENGTH: int = 5000
    MIN_TEXT_LENGTH: int = 10

    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]

    model_config = SettingsConfigDict(
        env_file=ROOT_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

settings = Settings()
