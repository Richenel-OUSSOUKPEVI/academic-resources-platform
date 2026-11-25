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
| Frontend | React 18 + TypeScript + Tailwind CSS + Vite |
| Backend | Python 3.12 + FastAPI + SQLAlchemy 2 + Alembic |
| Base de données | PostgreSQL 16 |
| Stockage fichiers | MinIO (compatible S3) |
| Authentification | JWT (access + refresh tokens) |
| Conteneurisation | Docker + Docker Compose |

### Frontend

Le frontend est développé avec React et TypeScript.

- **React 18** : construction des interfaces utilisateur.
- **TypeScript** : typage statique et meilleure maintenabilité du code.
- **Tailwind CSS** : conception et stylisation des interfaces.
- **Vite** : environnement de développement et outil de build.
- **Axios** : communication avec l'API.
- **Zustand** : gestion de l'état global.

### Backend

Le backend repose sur Python et FastAPI.

- **Python 3.12** : langage principal.
- **FastAPI** : création de l'API REST.
- **SQLAlchemy 2** : interaction avec la base de données.
- **Alembic** : gestion des migrations.
- **JWT** : authentification et gestion des sessions.

### Base de données et stockage

- **PostgreSQL 16** : stockage des données relationnelles.
- **MinIO** : stockage des documents et fichiers avec une interface compatible avec l'API Amazon S3.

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

### 8.1. Cloner le projet

```bash
git clone <URL_DU_DEPOT>
cd <NOM_DU_PROJET>
```

### 8.2. Configuration de l'environnement

Copier le fichier de configuration :

```bash
cp .env.example .env
```

Ensuite, renseigner les variables d'environnement nécessaires dans le fichier `.env`.

**Important :** ne jamais publier le fichier `.env` contenant des informations sensibles sur GitHub.

### 8.3. Lancement avec Docker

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

### 8.4. Accès aux différents services

Une fois les services démarrés, les interfaces seront accessibles aux adresses suivantes :

| Service | Adresse |
|---|---|
| Frontend | http://localhost:5173 |
| API Backend | http://localhost:8000 |
| Documentation API | http://localhost:8000/docs |
| MinIO Console | http://localhost:9001 |

### 8.5. Développement local (sans Docker)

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

### ⏳ Phase 2 — Développement du MVP

**Statut : À réaliser — Phase actuelle**

L'objectif est de développer une première version fonctionnelle de la plateforme, centrée sur les fonctionnalités essentielles.

Fonctionnalités à implémenter :

- [ ] Authentification et gestion des utilisateurs.
- [ ] Gestion des unités d'enseignement.
- [ ] Gestion des ressources pédagogiques.
- [ ] Recherche et filtrage.
- [ ] Téléversement et stockage des fichiers PDF.
- [ ] Prévisualisation des documents PDF.
- [ ] Téléchargement des ressources.

**Objectif :** permettre à un étudiant de se connecter, de parcourir les unités d'enseignement, de rechercher des ressources et de consulter ou télécharger les documents disponibles.

### ⏸️ Phase 3 — Fonctionnalités collaboratives

**Statut : À venir**

Cette phase permettra d'enrichir l'expérience utilisateur :

- [ ] Système de contribution des étudiants.
- [ ] Validation des ressources par les administrateurs.
- [ ] Gestion des favoris.
- [ ] Évaluation de l'utilité des ressources.
- [ ] Signalement des documents incorrects.
- [ ] Tableau de bord administrateur.
- [ ] Statistiques de consultation et de téléchargement.

### ⏸️ Phase 4 — Tests, sécurité et déploiement

**Statut : À venir**

Cette phase sera consacrée à la fiabilité et à la mise en production :

- [ ] Tests unitaires.
- [ ] Tests d'intégration.
- [ ] Tests des parcours utilisateurs.
- [ ] Renforcement de la sécurité.
- [ ] Validation des fichiers téléversés.
- [ ] Mise en place des sauvegardes.
- [ ] Journalisation des opérations.
- [ ] Conteneurisation et optimisation des services.
- [ ] Déploiement de la plateforme.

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
| Phase 2 | Développement du MVP | ⏳ À réaliser |
| Phase 3 | Fonctionnalités collaboratives | ⏸️ À venir |
| Phase 4 | Tests et déploiement | ⏸️ À venir |
| Phase 5 | Intelligence artificielle | ⏸️ À venir |

---

**Le projet a terminé sa phase d'architecture et de conception. Il entre maintenant dans sa phase de développement du MVP, qui permettra de mettre en place les fonctionnalités essentielles de la plateforme.**