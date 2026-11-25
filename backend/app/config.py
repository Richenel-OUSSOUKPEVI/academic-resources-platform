"""
Configuration centrale de l'application.
Toutes les variables d'environnement sont lues ici via pydantic-settings.
"""
from functools import lru_cache
import json
from typing import Any
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── Application ──────────────────────────────────────────────────────────
    app_name: str = "Plateforme Épreuves Universitaires"
    app_version: str = "1.0.0"
    debug: bool = False
    frontend_url: str = "http://localhost:5173"
    backend_url: str = "http://localhost:8000"

    # ── Base de données ───────────────────────────────────────────────────────
    # Par défaut SQLite pour un lancement local immédiat sans configuration préalable
    database_url: str = "sqlite+aiosqlite:///./epreuve.db"

    # ── Authentification JWT ──────────────────────────────────────────────────
    secret_key: str = "CHANGE_ME_IN_PRODUCTION_USE_A_LONG_RANDOM_STRING"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    refresh_token_expire_days: int = 7

    # ── MinIO ─────────────────────────────────────────────────────────────────
    minio_endpoint: str = "localhost:9000"
    minio_root_user: str = "minioadmin"
    minio_root_password: str = "minioadmin"
    minio_bucket_name: str = "epreuves"
    minio_use_ssl: bool = False
    # Durée de validité des URLs pré-signées (en secondes)
    minio_presigned_expiry: int = 900  # 15 minutes

    # ── Upload ────────────────────────────────────────────────────────────────
    max_file_size_mb: int = 50
    allowed_mime_types: list[str] | str = ["application/pdf"]

    @field_validator("allowed_mime_types", mode="after")
    @classmethod
    def parse_allowed_mime_types(cls, v: Any) -> list[str]:
        if isinstance(v, str):
            v = v.strip()
            if v.startswith("[") and v.endswith("]"):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [x.strip() for x in v.split(",") if x.strip()]
        return list(v)

    @property
    def max_file_size_bytes(self) -> int:
        return self.max_file_size_mb * 1024 * 1024


@lru_cache
def get_settings() -> Settings:
    """Retourne l'instance unique des paramètres (singleton mis en cache)."""
    return Settings()
