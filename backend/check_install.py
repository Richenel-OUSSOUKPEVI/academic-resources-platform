"""Vérifie que tous les packages sont installés."""
import sys
import importlib

packages = [
    ("fastapi", "fastapi"),
    ("sqlalchemy", "sqlalchemy"),
    ("pydantic", "pydantic"),
    ("jose", "python-jose"),
    ("passlib", "passlib"),
    ("minio", "minio"),
    ("alembic", "alembic"),
    ("uvicorn", "uvicorn"),
    ("aiosqlite", "aiosqlite"),
    ("dotenv", "python-dotenv"),
    ("httpx", "httpx"),
    ("pytest", "pytest"),
    ("multipart", "python-multipart"),
]

ok = []
missing = []
for mod, pkg in packages:
    try:
        m = importlib.import_module(mod)
        ver = getattr(m, "__version__", "?")
        ok.append(f"  OK  {pkg} ({ver})")
    except ImportError:
        missing.append(f"  MISSING  {pkg}")

print("\n=== Packages installés ===")
for line in ok:
    print(line)
if missing:
    print("\n=== Packages manquants ===")
    for line in missing:
        print(line)
    sys.exit(1)
else:
    print(f"\nTous les {len(ok)} packages sont présents.")
