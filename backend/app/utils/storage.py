"""
Service de stockage de fichiers via MinIO (compatible S3) avec fallback filesystem local.

Fonctionnalités :
- Upload de fichiers avec validation MIME et taille
- Fallback automatique vers stockage local (dossier uploads/) si MinIO n'est pas démarré
- Génération d'URLs pré-signées ou URLs directes locales
- Suppression de fichiers
- Initialisation du bucket ou du dossier local au démarrage
"""
import io
import os
import uuid
from datetime import timedelta
from pathlib import Path

from minio import Minio
from minio.error import S3Error

from app.config import get_settings

settings = get_settings()

# Client MinIO (singleton)
_client: Minio | None = None
_minio_available: bool | None = None

UPLOAD_DIR = Path("uploads")


def get_minio_client() -> Minio:
    global _client
    if _client is None:
        _client = Minio(
            endpoint=settings.minio_endpoint,
            access_key=settings.minio_root_user,
            secret_key=settings.minio_root_password,
            secure=settings.minio_use_ssl,
        )
    return _client


def is_minio_available() -> bool:
    """Vérifie si le serveur MinIO est accessible."""
    global _minio_available
    if _minio_available is not None:
        return _minio_available
    try:
        client = get_minio_client()
        client.bucket_exists(settings.minio_bucket_name)
        _minio_available = True
    except Exception:
        _minio_available = False
    return _minio_available


def ensure_bucket_exists() -> None:
    """Crée le bucket de stockage MinIO ou le dossier local uploads/."""
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    if is_minio_available():
        try:
            client = get_minio_client()
            bucket = settings.minio_bucket_name
            if not client.bucket_exists(bucket):
                client.make_bucket(bucket)
        except Exception:
            pass


def upload_file(
    file_data: bytes,
    filename: str,
    mime_type: str,
    subfolder: str = "resources",
) -> tuple[str, int]:
    """
    Téléverse un fichier dans MinIO ou dans le stockage local en cas d'indisponibilité.
    """
    file_size = len(file_data)
    if file_size > settings.max_file_size_bytes:
        raise ValueError(
            f"Fichier trop volumineux ({file_size / 1_048_576:.1f} Mo). "
            f"Maximum autorisé : {settings.max_file_size_mb} Mo."
        )

    if mime_type not in settings.allowed_mime_types:
        raise ValueError(
            f"Type de fichier non autorisé : {mime_type}. "
            f"Seuls les PDF sont acceptés."
        )

    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "pdf"
    object_key = f"{subfolder}/{uuid.uuid4().hex}.{ext}"

    if is_minio_available():
        try:
            client = get_minio_client()
            client.put_object(
                bucket_name=settings.minio_bucket_name,
                object_name=object_key,
                data=io.BytesIO(file_data),
                length=file_size,
                content_type=mime_type,
            )
            return object_key, file_size
        except Exception as exc:
            print(f"[STORAGE] MinIO indisponible, bascule sur stockage local : {exc}")

    # Fallback stockage local
    local_path = UPLOAD_DIR / object_key
    local_path.parent.mkdir(parents=True, exist_ok=True)
    local_path.write_bytes(file_data)
    return object_key, file_size


def get_presigned_url(object_key: str, download: bool = False) -> str:
    """
    Génère une URL pré-signée MinIO ou une URL locale servie par FastAPI.
    """
    if is_minio_available():
        try:
            client = get_minio_client()
            disposition = "attachment" if download else "inline"
            return client.presigned_get_object(
                bucket_name=settings.minio_bucket_name,
                object_name=object_key,
                expires=timedelta(seconds=settings.minio_presigned_expiry),
                response_headers={"response-content-disposition": disposition},
            )
        except Exception:
            pass

    base = settings.backend_url.rstrip("/")
    suffix = "?download=true" if download else ""
    return f"{base}/api/v1/resources/files/{object_key}{suffix}"


def delete_file(object_key: str) -> None:
    """Supprime un fichier (MinIO et local)."""
    if is_minio_available():
        try:
            client = get_minio_client()
            client.remove_object(settings.minio_bucket_name, object_key)
        except Exception:
            pass

    local_path = UPLOAD_DIR / object_key
    if local_path.exists():
        try:
            local_path.unlink()
        except Exception:
            pass
