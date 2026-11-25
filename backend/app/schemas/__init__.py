from app.schemas.user import UserCreate, UserRead, UserUpdate, UserLogin, Token, TokenPayload
from app.schemas.school import SchoolCreate, SchoolRead, DepartmentCreate, DepartmentRead, ProgramCreate, ProgramRead
from app.schemas.academic import AcademicLevelRead, SemesterRead, AcademicYearRead, AcademicYearCreate
from app.schemas.course import CourseCreate, CourseRead, CourseUpdate
from app.schemas.resource import ResourceCreate, ResourceRead, ResourceUpdate, ResourceSummary
from app.schemas.interaction import DownloadRead, FavoriteToggle, ReportCreate, ReportRead, RatingCreate, RatingRead

__all__ = [
    "UserCreate", "UserRead", "UserUpdate", "UserLogin", "Token", "TokenPayload",
    "SchoolCreate", "SchoolRead", "DepartmentCreate", "DepartmentRead", "ProgramCreate", "ProgramRead",
    "AcademicLevelRead", "SemesterRead", "AcademicYearRead", "AcademicYearCreate",
    "CourseCreate", "CourseRead", "CourseUpdate",
    "ResourceCreate", "ResourceRead", "ResourceUpdate", "ResourceSummary",
    "DownloadRead", "FavoriteToggle", "ReportCreate", "ReportRead", "RatingCreate", "RatingRead",
]
