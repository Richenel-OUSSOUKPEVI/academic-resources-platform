"""
Exports de tous les modèles SQLAlchemy.
Alembic importe ce module pour détecter automatiquement les migrations.
"""
from app.models.user import User
from app.models.school import School, Department, Program
from app.models.academic import AcademicLevel, Semester, AcademicYear
from app.models.course import Course
from app.models.resource import Resource, ResourceCategory
from app.models.interaction import Download, Favorite, Report, Rating
from app.models.notification import Notification

__all__ = [
    "User",
    "School",
    "Department",
    "Program",
    "AcademicLevel",
    "Semester",
    "AcademicYear",
    "Course",
    "Resource",
    "ResourceCategory",
    "Download",
    "Favorite",
    "Report",
    "Rating",
    "Notification",
]
