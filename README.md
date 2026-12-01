# 🎓 Plateforme numérique de partage des ressources pédagogiques

> **Une bibliothèque universitaire collaborative pour faciliter l'accès aux ressources pédagogiques et favoriser l'entraide entre étudiants.**

## 📌 1. Présentation du projet

La **Plateforme numérique de partage des ressources pédagogiques** est un projet de développement web visant à centraliser et faciliter l'accès aux ressources pédagogiques au sein des établissements d'enseignement supérieur.

Elle permettra aux étudiants de consulter, rechercher et télécharger des anciennes épreuves, des corrigés, des supports de cours, des travaux dirigés (TD) et des travaux pratiques (TP), organisés par établissement, filière, niveau, semestre et unité d'enseignement (UE).

L'ambition est de créer un espace numérique accessible, structuré et collaboratif qui encourage le partage des connaissances, l'entraide académique et une meilleure préparation aux évaluations.

À long terme, la plateforme pourra évoluer vers un écosystème éducatif intégrant plusieurs établissements et des fonctionnalités intelligentes basées sur l'intelligence artificielle.

## 🎯 2. Objectifs du projet

Les principaux objectifs sont :

- Centraliser les ressources pédagogiques dans une bibliothèque numérique.
- Faciliter l'accès aux anciennes épreuves et aux corrigés.
- Organiser les documents par unité d'enseignement.
- Simplifier la recherche de ressources académiques.
- Encourager le partage de documents entre étudiants.
- Mettre en place un système de contribution et de validation des ressources.
- Améliorer l'accessibilité des documents pédagogiques.
- Construire progressivement une base documentaire exploitable par des outils d'intelligence artificielle.

## 👥 3. Rôles des utilisateurs

La plateforme prévoit quatre catégories principales d'utilisateurs.

| Rôle | Accès et permissions |
|---|---|
| `visitor` | Consultation publique des ressources autorisées. |
| `student` | Consultation, téléchargement, gestion des favoris et signalement de ressources. |
| `contributor` | Soumission de documents et suivi des contributions. |
| `admin` | Gestion complète de la plateforme, des utilisateurs, des UE et des ressources. |

Chaque rôle disposera de permissions spécifiques afin de garantir une gestion sécurisée des fonctionnalités.

## 🗂️ 4. Organisation des ressources pédagogiques

Les ressources seront organisées suivant une structure hiérarchique facilitant leur classement et leur consultation.

```text
Établissement
│
├── Département
│   │
│   ├── Filière
│   │   │
│   │   ├── Niveau d'étude
│   │   │   │
│   │   │   ├── Semestre
│   │   │   │   │
│   │   │   │   ├── Unité d'enseignement (UE)
│   │   │   │   │   │
│   │   │   │   │   ├── Anciennes épreuves
│   │   │   │   │   ├── Corrigés
│   │   │   │   │   ├── Supports de cours
│   │   │   │   │   ├── Travaux dirigés (TD)
│   │   │   │   │   └── Travaux pratiques (TP)
```

Chaque ressource pourra être associée à différentes informations :

- Titre du document.
- Type de ressource.
- Nom et code de l'UE.
- Filière et niveau d'étude.
- Semestre.
- Année académique.
- Année de composition.
- Session d'examen.
- Auteur ou contributeur.
- Date de publication.
- Statut de validation.
- Description du document.

Cette organisation permettra d'effectuer des recherches précises et de retrouver facilement les documents recherchés.

## ⚙️ 5. Fonctionnalités de la plateforme

### 5.1. Authentification et gestion des utilisateurs

- Inscription et connexion.
- Gestion des profils utilisateurs.
- Authentification par JWT.
- Gestion des rôles et permissions.
- Protection des espaces privés.
- Gestion des access tokens et refresh tokens.

### 5.2. Gestion des unités d'enseignement

- Création et modification des UE.
- Classement par établissement, filière et niveau.
- Organisation par semestre.
- Consultation des informations relatives à chaque UE.
- Gestion des codes et intitulés des UE.

### 5.3. Gestion des ressources pédagogiques

- Ajout de nouvelles ressources.
- Modification et suppression selon les permissions.
- Classement des documents par catégorie.
- Association des ressources aux UE.
- Gestion des métadonnées.
- Validation des documents proposés par les contributeurs.

### 5.4. Recherche et filtrage

Un moteur de recherche permettra de retrouver rapidement les ressources disponibles à partir de différents critères :

- Nom ou code de l'UE.
- Filière.
- Niveau d'étude.
- Semestre.
- Type de document.
- Année de composition.
- Session d'examen.

### 5.5. Gestion des fichiers PDF

La plateforme prendra principalement en charge les documents PDF.

Les utilisateurs pourront :

- Consulter les documents directement dans leur navigateur.
- Télécharger les ressources disponibles.
- Prévisualiser les documents avant téléchargement.

### 5.6. Fonctionnalités collaboratives (phase ultérieure)

- Soumission de ressources par les étudiants.
- Validation des contributions par les administrateurs.
- Gestion des favoris.
- Évaluation de l'utilité des ressources.
- Signalement des documents incorrects ou inappropriés.
- Statistiques de consultation et de téléchargement.

## 🏗️ 6. Stack technique

Le projet repose sur une architecture web moderne séparant le frontend, le backend, la base de données et le stockage des fichiers.

| Couche | Technologie |
|---|---|
| Frontend | React 18 + TypeScript 5 + Tailwind CSS 3 + Vite 8 |
| État & Requêtes | Zustand + TanStack React Query v5 + Axios |
| UI & PDF | Lucide React + React Hot Toast + React Router DOM v6 + React-PDF |
| Backend | Python 3.13+ + FastAPI + Uvicorn + SQLAlchemy 2 + Alembic + Pydantic v2 |
| Base de données | SQLite (`aiosqlite`) en local / PostgreSQL 16 (`asyncpg`) en Docker |
| Stockage fichiers | MinIO (compatible S3) avec fallback automatique local (`backend/uploads/`) |
| Authentification | JWT (`python-jose` access + refresh tokens) + `bcrypt` |
| Tests | Pytest + pytest-asyncio (backend) · Vitest + Testing Library (frontend) |
| Conteneurisation | Docker + Docker Compose |

### Frontend

Le frontend est développé avec React et TypeScript.

- **React 18** : construction des interfaces utilisateur.
- **TypeScript 5** : typage statique et maintenabilité du code.
- **Tailwind CSS 3** : conception responsive et support du mode sombre.
- **Vite 8** : serveur de développement rapide et outil de build.
- **TanStack React Query v5** : gestion du cache et des requêtes asynchrones.
- **Axios** : communication avec l'API REST et gestion automatique du rafraîchissement JWT.
- **Zustand** : gestion de l'état global (`authStore`, `themeStore`).
- **React Router DOM v6**, **Lucide React**, **React Hot Toast**, **React-PDF**, **date-fns**.

### Backend

Le backend repose sur Python et FastAPI.

- **Python 3.13+** : langage principal.
- **FastAPI & Uvicorn** : API REST asynchrone haute performance et documentation Swagger (`/docs`).
- **SQLAlchemy 2 & Alembic** : ORM asynchrone et gestion des migrations.
- **Pydantic v2** : validation stricte des schémas et de la configuration.
- **JWT (`python-jose`) & `bcrypt`** : authentification sécurisée et hachage des mots de passe.

### Base de données et stockage

- **SQLite (`aiosqlite`)** : base locale prête à l'emploi (`backend/epreuve.db`) pour démarrer immédiatement sans serveur externe.
- **PostgreSQL 16 (`asyncpg`)** : base relationnelle pour l'environnement Docker / production.
- **MinIO (S3)** : stockage objet des documents PDF, avec **bascule automatique sur le dossier local `backend/uploads/`** si MinIO n'est pas démarré.

### Infrastructure

- **Docker** : conteneurisation des différents services.
- **Docker Compose** : orchestration et démarrage de l'environnement de développement.

## 🗄️ 7. Modèle de données envisagé

La base de données s'appuiera notamment sur les entités suivantes :

| Entité | Description |
|---|---|
| `Users` | Informations des utilisateurs |
| `Schools` | Établissements |
| `Departments` | Départements |
| `Programs` | Filières et programmes |
| `AcademicLevels` | Niveaux d'étude |
| `Semesters` | Semestres |
| `Courses` | Unités d'enseignement |
| `Resources` | Documents pédagogiques |
| `ResourceCategories` | Catégories de ressources |
| `Contributions` | Contributions des utilisateurs |
| `Favorites` | Ressources favorites |
| `Downloads` | Historique des téléchargements |
| `Reports` | Signalements |
| `Ratings` | Évaluations des ressources |
| `AcademicYears` | Années académiques |

Le modèle pourra évoluer en fonction des besoins identifiés pendant le développement.

## 🚀 8. Installation et démarrage

### Prérequis

Avant de lancer le projet, assure-toi de disposer des outils suivants :

- Docker Desktop (Windows/Mac) ou Docker Engine (Linux).
- Node.js 20+ (pour le développement local du frontend).
- Python 3.12+ (pour le développement local du backend).
- Git.

### 8.1. Lancement rapide sur Windows (1 clic)

Un script de démarrage complet est fourni à la racine du projet :

1. Double-cliquez sur **`lancer_le_site.bat`** (ou lancez séparément `demarrer_backend.bat` puis `demarrer_frontend.bat`).
2. Au premier démarrage, le backend crée automatiquement la base SQLite (`backend/epreuve.db`) et initialise les données de démonstration ainsi que le compte administrateur :
   - **Email Admin :** `admin@epreuve.local`
   - **Mot de passe :** `Admin@12345`
3. Le navigateur s'ouvre sur **http://localhost:5173**.

### 8.2. Cloner le projet

```bash
git clone <URL_DU_DEPOT>
cd <NOM_DU_PROJET>
```

### 8.3. Configuration de l'environnement

Copier le fichier de configuration :

```bash
cp .env.example .env
```

Ensuite, renseigner les variables d'environnement nécessaires dans le fichier `.env`.

**Important :** ne jamais publier le fichier `.env` contenant des informations sensibles sur GitHub.

### 8.4. Lancement avec Docker

Démarrer l'ensemble des services :

```bash
docker-compose up --build
```

Lors du premier démarrage, appliquer les migrations de la base de données :

```bash
docker-compose exec backend alembic upgrade head
```

Pour charger les données initiales (optionnel) :

```bash
docker-compose exec backend python seed_data.py
```

### 8.5. Accès aux différents services

Une fois les services démarrés, les interfaces seront accessibles aux adresses suivantes :

| Service | Adresse |
|---|---|
| Frontend | http://localhost:5173 |
| API Backend | http://localhost:8000 |
| Documentation API | http://localhost:8000/docs |
| MinIO Console | http://localhost:9001 |

### 8.6. Développement local (sans Docker)

Il est également possible de lancer séparément le frontend et le backend.

**Backend :**

```bash
cd backend

# Créer un environnement virtuel
python -m venv venv

# Activer l'environnement virtuel
# Linux / macOS
source venv/bin/activate

# Windows
venv\Scripts\activate

# Installer les dépendances
pip install -r requirements.txt

# Appliquer les migrations
alembic upgrade head

# Démarrer le serveur
uvicorn app.main:app --reload
```

**Frontend :**

```bash
cd frontend

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

## 📁 9. Structure du projet

L'organisation générale du dépôt est la suivante :

```text
academic-resources-platform/
│
├── backend/
│   ├── app/
│   │   ├── models/       # Modèles SQLAlchemy
│   │   ├── schemas/      # Schémas Pydantic
│   │   ├── routers/      # Routes et endpoints FastAPI
│   │   ├── services/     # Logique métier
│   │   └── utils/        # Utilitaires : stockage, sécurité...
│   │
│   ├── alembic/          # Migrations de la base de données
│   ├── requirements.txt
│   └── seed_data.py
│
├── frontend/
│   ├── src/
│   │   ├── api/          # Clients Axios
│   │   ├── components/   # Composants réutilisables
│   │   ├── pages/        # Pages de l'application
│   │   ├── store/        # État global avec Zustand
│   │   └── types/        # Interfaces TypeScript
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── docs/
│   ├── architecture.md
│   ├── database-schema.md
│   └── specifications.md
│
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

*Cette structure représente l'organisation cible du projet et pourra être ajustée au fur et à mesure de son implémentation.*

## 🔐 10. Sécurité et fiabilité

La sécurité constitue un aspect essentiel de la plateforme.

Les mesures prévues comprennent :

- Authentification sécurisée avec JWT.
- Gestion des permissions selon les rôles.
- Validation des données reçues par l'API.
- Vérification des fichiers téléversés.
- Limitation de la taille des documents.
- Protection contre les accès non autorisés.
- Contrôle des contributions avant publication.
- Sauvegarde régulière des données.
- Protection des informations sensibles.
- Journalisation des opérations administratives.

## 🗺️ 11. Feuille de route et avancement du projet

Le développement est organisé en cinq grandes phases.

### ✅ Phase 1 — Architecture et conception

**Statut : Terminée**

Cette phase a permis de définir les fondations du projet :

- Définition de la vision et des objectifs.
- Identification des utilisateurs et de leurs rôles.
- Définition des fonctionnalités principales.
- Organisation hiérarchique des ressources.
- Conception de l'architecture fonctionnelle et technique.
- Choix de la stack technologique.
- Définition du modèle de données prévisionnel.

### ✅ Phase 2 — Développement du MVP

**Statut : Terminée**

Fonctionnalités implémentées :

- [x] Authentification et gestion des utilisateurs (JWT + bcrypt).
- [x] Gestion des unités d'enseignement (UE), filières, niveaux et semestres.
- [x] Gestion des ressources pédagogiques (épreuves, corrigés, cours, TD, TP).
- [x] Recherche et filtrage multi-critères (UE, filière, niveau, semestre, type, année).
- [x] Téléversement et stockage des fichiers PDF (MinIO ou stockage local automatique).
- [x] Prévisualisation inline des documents PDF avant téléchargement (`/preview`).
- [x] Téléchargement des ressources et suivi de l'historique étudiant.

### ✅ Phase 3 — Fonctionnalités collaboratives

**Statut : Terminée**

Fonctionnalités implémentées :

- [x] Système de contribution des étudiants et suivi des soumissions (« Mes contributions »).
- [x] Validation ou rejet des ressources par les administrateurs.
- [x] Gestion des favoris.
- [x] Évaluation de l'utilité des ressources.
- [x] Signalement des documents incorrects ou illisibles.
- [x] Tableau de bord administrateur (utilisateurs, rôles, UE, signalements).
- [x] Statistiques de consultation et de téléchargement.

### ⏳ Phase 4 — Tests, sécurité et déploiement

**Statut : En cours — Phase actuelle**

Cette phase est consacrée à la recette finale et à la mise en production :

- [x] Tests unitaires et d'authentification backend (`pytest`).
- [x] Validation stricte des fichiers PDF téléversés (magic bytes, taille max 50 Mo, non chiffré).
- [ ] Recette complète des parcours utilisateurs en conditions réelles.
- [ ] Peuplement avec les filières, UE et épreuves réelles de l'établissement.
- [ ] Mise en place des sauvegardes et journalisation en production.
- [ ] Déploiement de la plateforme (Docker / PostgreSQL / HTTPS).

### ⏸️ Phase 5 — Intelligence artificielle et évolutions

**Statut : À venir**

L'objectif sera de transformer progressivement la bibliothèque numérique en un environnement d'apprentissage intelligent.

Fonctionnalités envisagées :

- [ ] Recherche sémantique dans les ressources.
- [ ] Assistant pédagogique basé sur les documents disponibles.
- [ ] Explication de corrigés et de notions de cours.
- [ ] Génération de fiches de révision.
- [ ] Génération automatique de quiz.
- [ ] Analyse des sujets d'examen récurrents.

Les réponses générées par l'intelligence artificielle devront être clairement distinguées des corrigés officiels validés.

## 🌍 12. Vision à long terme

L'ambition est de faire évoluer cette plateforme vers un véritable écosystème numérique de partage et d'apprentissage.

À terme, elle pourra :

- Accueillir plusieurs établissements d'enseignement supérieur.
- Centraliser des milliers de ressources pédagogiques.
- Faciliter les échanges de connaissances entre étudiants.
- Exploiter l'intelligence artificielle pour améliorer l'apprentissage.
- Fournir des outils d'analyse des ressources et des tendances académiques.

La plateforme sera conçue pour être évolutive afin de pouvoir intégrer progressivement de nouveaux établissements, fonctionnalités et services.

## 🤝 13. Contribution

Le projet pourra accueillir des contributions techniques et pédagogiques.

Les contributions pourront concerner :

- Le développement frontend et backend.
- L'amélioration de l'expérience utilisateur.
- La correction de bugs.
- L'ajout de nouvelles fonctionnalités.
- L'amélioration de la documentation.
- La proposition de ressources pédagogiques.

Les modalités de contribution seront précisées lors de l'ouverture du dépôt aux contributeurs.

## 📊 14. Statut actuel du projet

| Phase | Intitulé | Statut |
|---|---|---|
| Phase 1 | Architecture et conception | ✅ Terminée |
| Phase 2 | Développement du MVP | ✅ Terminée |
| Phase 3 | Fonctionnalités collaboratives | ✅ Terminée |
| Phase 4 | Tests, sécurité et déploiement | ⏳ En cours |
| Phase 5 | Intelligence artificielle | ⏸️ À venir |

---

**Le MVP et les fonctionnalités collaboratives sont entièrement opérationnels. Le projet est actuellement en phase de recette finale, d'intégration des données académiques réelles et de préparation au déploiement.**