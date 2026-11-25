"""Vérifie que l'application FastAPI s'importe sans erreur."""
import sys
import os

# Ajouter le répertoire courant au PYTHONPATH
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    from app.config import get_settings
    s = get_settings()
    print(f"Config OK — app: {s.app_name} v{s.app_version}")
except Exception as e:
    print(f"Config FAIL: {e}")
    sys.exit(1)

try:
    from app.database import Base, engine
    print("Database module OK")
except Exception as e:
    print(f"Database FAIL: {e}")
    sys.exit(1)

try:
    from app.models import (
        User, School, Department, Program,
        AcademicLevel, Semester, AcademicYear,
        Course, Resource, Download, Favorite, Report, Rating, Notification
    )
    print(f"Models OK — {len(Base.metadata.tables)} tables définies:")
    for t in sorted(Base.metadata.tables.keys()):
        print(f"  - {t}")
except Exception as e:
    print(f"Models FAIL: {e}")
    sys.exit(1)

try:
    from app.utils.security import hash_password, verify_password, create_access_token
    from app.models.user import UserRole
    h = hash_password("TestPassword123")
    assert verify_password("TestPassword123", h)
    tok = create_access_token(1, UserRole.admin)
    assert len(tok) > 20
    print("Security utils OK")
except Exception as e:
    print(f"Security FAIL: {e}")
    sys.exit(1)

try:
    from app.utils.slugify import slugify, make_unique_slug
    assert slugify("Épreuve Analyse L1 2023") == "epreuve-analyse-l1-2023"
    assert make_unique_slug("test slug", {"test-slug"}) == "test-slug-1"
    print("Slugify OK")
except Exception as e:
    print(f"Slugify FAIL: {e}")
    sys.exit(1)

try:
    from app.main import app
    routes = [r.path for r in app.routes]
    api_routes = [r for r in routes if r.startswith("/api")]
    print(f"FastAPI app OK — {len(api_routes)} routes API enregistrées")
except Exception as e:
    print(f"FastAPI FAIL: {e}")
    sys.exit(1)

print("\n=== Toutes les vérifications sont passées ===")
