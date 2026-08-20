import os
from pathlib import Path
from typing import List, Optional
from dotenv import load_dotenv

# Calculate absolute paths to backend root and project root
BASE_DIR = Path(__file__).resolve().parent.parent  # backend/ directory
ROOT_DIR = BASE_DIR.parent  # project root directory

ENV_FILE = BASE_DIR / ".env"
ROOT_ENV_FILE = ROOT_DIR / ".env"

env_file_loaded = None
if ENV_FILE.exists() and ENV_FILE.is_file():
    load_dotenv(dotenv_path=ENV_FILE, override=True)
    env_file_loaded = str(ENV_FILE)
elif ROOT_ENV_FILE.exists() and ROOT_ENV_FILE.is_file():
    load_dotenv(dotenv_path=ROOT_ENV_FILE, override=True)
    env_file_loaded = str(ROOT_ENV_FILE)
else:
    load_dotenv(override=True)
    env_file_loaded = None


class Settings:
    PROJECT_NAME: str = "Gul Trade - AI-Powered Trading Intelligence"
    API_V1_PREFIX: str = "/api"
    DEBUG: bool = True

    # Server settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:8000",
        "*"
    ]

    # Environment file status
    ENV_FILE_PATH: Optional[str] = env_file_loaded
    BASE_DIR: Path = BASE_DIR

    @property
    def HF_TOKEN(self) -> Optional[str]:
        # Always read dynamically to prevent stale cache
        token = (
            os.getenv("HF_TOKEN")
            or os.getenv("HUGGINGFACE_API_KEY")
            or os.getenv("AI_API_KEY")
        )
        if token and token.strip():
            return token.strip()
        return None

    # Method alias so health.py / old code calling get_hf_token() doesn't crash
    def get_hf_token(self) -> Optional[str]:
        return self.HF_TOKEN

    @property
    def is_hf_token_configured(self) -> bool:
        token = self.HF_TOKEN
        return bool(token and token.strip())

    @property
    def MODEL_NAME(self) -> str:
        model = (
            os.getenv("MODEL_NAME")
            or os.getenv("AI_MODEL")
            or "Qwen/Qwen3-8B"
        )
        return model.strip() if model else "Qwen/Qwen3-8B"

    # Method alias so health.py / old code calling get_model_name() doesn't crash
    def get_model_name(self) -> str:
        return self.MODEL_NAME

    @property
    def AI_BASE_URL(self) -> str:
        url = (
            os.getenv("AI_BASE_URL")
            or os.getenv("HF_INFERENCE_ENDPOINT")
            or "https://api-inference.huggingface.co"
        )
        return url.strip() if url else "https://api-inference.huggingface.co"

    # Market Data Service Settings
    MARKET_DATA_PROVIDER: str = "binance"
    BINANCE_BASE_URL: str = "https://api.binance.com/api/v3"
    COINGECKO_BASE_URL: str = "https://api.coingecko.com/api/v3"
    CACHE_TTL_SECONDS: int = 10


settings = Settings()
