"""Configuration settings for Trading Village."""

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Binance API Configuration
    binance_api_key: Optional[str] = None
    binance_api_secret: Optional[str] = None

    # Database Configuration
    database_path: str = "./trading_village.db"

    # Server Configuration
    host: str = "0.0.0.0"
    port: int = 8000
    debug: bool = True

    # CORS Configuration
    frontend_url: str = "http://localhost:5173"

    class Config:
        env_file = ".env"
        case_sensitive = False


# Global settings instance
settings = Settings()
