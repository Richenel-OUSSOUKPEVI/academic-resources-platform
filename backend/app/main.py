"""
Point d'entrée de l'application FastAPI.
Configure le CORS, enregistre les routers et initialise les ressources au démarrage.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import (
    academic_years,
    admin,
    auth,
    courses,
    interactions,
    resources,
    schools,
    users,
)
from app.utils.storage import ensure_bucket_exists

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Tâches exécutées au démarrage et à l'arrêt de l'application :
    1. Initialisation automatique des tables si nécessaires.
    2. Auto-seed des données initiales (admin, structure pédagogique) si la base est vide.
    3. Vérification du stockage (MinIO ou dossier local).
    """
    from sqlalchemy import func, select
    from app.database import AsyncSessionLocal, Base, engine
    from app.models.academic import AcademicLevel, AcademicYear, Semester
    from app.models.course import Course
    from app.models.school import Department, Program, School
    from app.models.user import User, UserRole
    from app.utils.security import hash_password

    # 1. Création des tables
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    except Exception as exc:
        print(f"[DATABASE] Erreur initialisation des tables : {exc}")

    # 2. Données initiales si base vide
    try:
        async with AsyncSessionLocal() as db:
            user_count = (await db.execute(select(func.count(User.id)))).scalar_one()
            if user_count == 0:
                print("[DATABASE] Base de données vide détectée. Initialisation des données de démarrage...")
                admin = User(
                    email="admin@epreuve.local",
                    full_name="Administrateur Plateforme",
                    password_hash=hash_password("Admin@12345"),
                    role=UserRole.admin,
                    is_active=True,
                    is_verified=True,
                )
                db.add(admin)

                school = School(
                    name="Institut Universitaire de Technologie",
                    acronym="IUT",
                    description="Institut universitaire de démonstration.",
                )
                db.add(school)
                await db.flush()

                dept = Department(
                    school_id=school.id,
                    name="Département Informatique",
                    code="INFO",
                )
                db.add(dept)
                await db.flush()

                program = Program(
                    department_id=dept.id,
                    name="Licence Informatique",
                    code="LINF",
                    level_count=3,
                )
                db.add(program)
                await db.flush()

                for level_idx, (lvl_name, lvl_code) in enumerate(
                    [("Licence 1", "L1"), ("Licence 2", "L2"), ("Licence 3", "L3")],
                    start=1,
                ):
                    level = AcademicLevel(
                        program_id=program.id,
                        name=lvl_name,
                        code=lvl_code,
                        order_index=level_idx,
                    )
                    db.add(level)
                    await db.flush()

                    for sem_idx in range(1, 3):
                        global_sem = (level_idx - 1) * 2 + sem_idx
                        semester = Semester(
                            academic_level_id=level.id,
                            name=f"Semestre {global_sem}",
                            code=f"S{global_sem}",
                            order_index=sem_idx,
                        )
                        db.add(semester)
                        await db.flush()

                        if level_idx == 1 and sem_idx == 1:
                            for ue_name, ue_code, cred in [
                                ("Algorithmique et Programmation", "INF101", 6),
                                ("Mathématiques Discrètes", "MAT101", 4),
                                ("Architecture des Ordinateurs", "INF102", 4),
                                ("Introduction aux Systèmes", "INF103", 3),
                            ]:
                                db.add(Course(
                                    semester_id=semester.id,
                                    name=ue_name,
                                    code=ue_code,
                                    credits=cred,
                                ))

                for year_start in range(2020, 2026):
                    db.add(AcademicYear(
                        label=f"{year_start}-{year_start + 1}",
                        start_year=year_start,
                        end_year=year_start + 1,
                        is_current=(year_start == 2024),
                    ))

                await db.commit()
                print("✅ [DATABASE] Données initiales créées avec succès !")
                print("   Compte admin : admin@epreuve.local / Admin@12345")
    except Exception as exc:
        print(f"[DATABASE] Avertissement initialisation seed : {exc}")

    # 3. Stockage (MinIO ou dossier local)
    try:
        ensure_bucket_exists()
    except Exception as exc:
        print(f"[STORAGE] Avertissement initialisation stockage : {exc}")

    yield
    # Nettoyage (si nécessaire)


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "API REST de la plateforme de partage des ressources pédagogiques universitaires. "
        "Gestion des épreuves, corrigés, cours, TD et TP."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
_allowed_origins = [
    origin.strip().rstrip("/")
    for origin in settings.frontend_url.split(",")
    if origin.strip()
]
if "http://localhost:5173" not in _allowed_origins:
    _allowed_origins.append("http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
API_PREFIX = "/api/v1"

app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(users.router, prefix=API_PREFIX)
app.include_router(schools.router, prefix=API_PREFIX)
app.include_router(academic_years.router, prefix=API_PREFIX)
app.include_router(courses.router, prefix=API_PREFIX)
app.include_router(resources.router, prefix=API_PREFIX)
app.include_router(interactions.router, prefix=API_PREFIX)
app.include_router(admin.router, prefix=API_PREFIX)


# ── Healthcheck ───────────────────────────────────────────────────────────────
@app.get("/health", tags=["Système"])
async def health_check():
    return {"status": "ok", "version": settings.app_version}
