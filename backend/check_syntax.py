import ast
import sys

files = [
    "app/config.py", "app/database.py", "app/main.py", "app/dependencies.py",
    "app/models/user.py", "app/models/school.py", "app/models/academic.py",
    "app/models/course.py", "app/models/resource.py", "app/models/interaction.py",
    "app/models/notification.py",
    "app/schemas/user.py", "app/schemas/school.py", "app/schemas/academic.py",
    "app/schemas/course.py", "app/schemas/resource.py", "app/schemas/interaction.py",
    "app/routers/auth.py", "app/routers/users.py", "app/routers/schools.py",
    "app/routers/courses.py", "app/routers/resources.py", "app/routers/interactions.py",
    "app/routers/admin.py", "app/routers/academic_years.py",
    "app/services/auth_service.py", "app/services/resource_service.py",
    "app/services/stats_service.py",
    "app/utils/security.py", "app/utils/storage.py",
    "app/utils/slugify.py", "app/utils/file_validation.py",
]

errors = []
for f in files:
    try:
        with open(f, "r", encoding="utf-8") as fh:
            ast.parse(fh.read())
    except SyntaxError as e:
        errors.append(f"{f}: {e}")

if errors:
    print("ERREURS SYNTAXIQUES:")
    for e in errors:
        print(f"  {e}")
    sys.exit(1)
else:
    print(f"PASS — {len(files)} fichiers Python valides.")
