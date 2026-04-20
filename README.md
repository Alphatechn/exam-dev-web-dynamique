# 🚀 ProjectHub — Plateforme de Gestion de Projets Collaboratifs

> MVP développé dans le cadre du projet full-stack "Digital Solutions"

![Laravel](https://img.shields.io/badge/Laravel-11.x-red?logo=laravel)
![React](https://img.shields.io/badge/React-18.x-blue?logo=react)
![MySQL](https://img.shields.io/badge/MySQL-8.x-orange?logo=mysql)
![JWT](https://img.shields.io/badge/Auth-JWT-yellow)
![Swagger](https://img.shields.io/badge/Docs-Swagger-green?logo=swagger)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## 📋 Table des Matières

- [Aperçu du Projet](#aperçu-du-projet)
- [Fonctionnalités](#fonctionnalités)
- [Stack Technique](#stack-technique)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Variables d'Environnement](#variables-denvironnement)
- [Lancement de l'Application](#lancement-de-lapplication)
- [Documentation API (Swagger)](#documentation-api-swagger)
- [Endpoints API](#endpoints-api)
- [Base de Données](#base-de-données)
- [Utilisateurs de Test](#utilisateurs-de-test)
- [Sécurité](#sécurité)

---

## 📌 Aperçu du Projet

**ProjectHub** est une plateforme web dynamique de gestion de projets collaboratifs destinée aux équipes internes de "Digital Solutions". Elle permet de créer et gérer des projets, d'assigner des tâches aux membres de l'équipe, et de suivre l'avancement en temps réel.

---

## ✨ Fonctionnalités

### Niveau 1 — Fonctionnalités de Base
- 🔐 **Authentification** : Inscription, connexion/déconnexion, sessions JWT
- 👤 **Profil utilisateur** : Visualisation et édition
- 🏷️ **Rôles** : Administrateur / Membre
- 📁 **Gestion des Projets (CRUD)** : Créer, lister (avec pagination), voir, modifier, supprimer
- ✅ **Gestion des Tâches** : Ajout, assignation, changement de statut (À faire / En cours / Terminé), filtres

### Niveau 2 — Fonctionnalités Avancées
- 🔍 Recherche instantanée dans les projets
- 🔃 Tri par date et par statut
- 🔔 Notifications visuelles (toasts)
- 🖱️ Drag & Drop pour changer le statut des tâches
- 📊 Graphiques de statistiques simples
- 💬 Commentaires sur les tâches
- ⚡ Notifications temps réel via WebSockets
- 🕓 Historique des modifications

### Niveau 3 — Bonus
- 📎 Upload de fichiers pour les tâches
- 📄 Export PDF du projet
- 📅 Calendrier des échéances

---

## 🛠️ Stack Technique

| Couche | Technologie |
|---|---|
| Frontend | React 18, React Router v6, TailwindCSS |
| Backend | Laravel 11 (API RESTful) |
| Base de données | MySQL 8.x |
| Authentification | JWT (tymon/jwt-auth) + bcrypt |
| Documentation API | Swagger (darkaonline/l5-swagger) |
| Temps réel | Laravel Echo + Pusher / Reverb |

---

## ✅ Prérequis

Assurez-vous d'avoir installé les éléments suivants sur votre machine :

- [PHP](https://www.php.net/) >= 8.2
- [Composer](https://getcomposer.org/) >= 2.x
- [Node.js](https://nodejs.org/) >= 18.x et npm >= 9.x
- [MySQL](https://www.mysql.com/) >= 8.x
- [Git](https://git-scm.com/)

---

## ⚙️ Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/votre-username/projecthub.git
cd projecthub
```

---

### 2. Installation du Backend (Laravel 11)

```bash
cd server
composer install
```

Copiez le fichier d'environnement et générez la clé applicative :

```bash
cp .env.example .env
php artisan key:generate
```

Générez la clé JWT :

```bash
php artisan jwt:secret
```

Créez la base de données MySQL, puis lancez les migrations et les seeders :

```bash
php artisan migrate
php artisan db:seed
```

Générez la documentation Swagger :

```bash
php artisan l5-swagger:generate
```

---

### 3. Installation du Frontend (React)

```bash
cd ../client
npm install
```

Copiez le fichier d'environnement :

```bash
cp .env.example .env
```

---

## 🔐 Variables d'Environnement

### Backend — `server/.env`

```env
APP_NAME=ProjectHub
APP_ENV=local
APP_KEY=                        # généré par php artisan key:generate
APP_DEBUG=true
APP_URL=http://localhost:8000

# Base de données
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=projecthub_db
DB_USERNAME=root
DB_PASSWORD=votre_mot_de_passe

# JWT
JWT_SECRET=                     # généré par php artisan jwt:secret
JWT_TTL=10080                   # durée en minutes (7 jours)

# CORS
FRONTEND_URL=http://localhost:3000

# Upload fichiers
FILESYSTEM_DISK=local
MAX_UPLOAD_SIZE=5120             # en Ko (5 Mo)
```

### Frontend — `client/.env`

```env
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_SOCKET_URL=http://localhost:8000
```

---

## ▶️ Lancement de l'Application

**Terminal 1 — Backend Laravel :**
```bash
cd server
php artisan serve
```
> L'API est disponible sur `http://localhost:8000`

**Terminal 2 — Frontend React :**
```bash
cd client
npm start
```
> L'interface est disponible sur `http://localhost:3000`

---

## 📖 Documentation API (Swagger)

Une fois le backend lancé, la documentation interactive Swagger est accessible à :

```
http://localhost:8000/api/documentation
```

Elle liste tous les endpoints disponibles, les paramètres attendus et permet de tester les requêtes directement depuis le navigateur.

---

## 📡 Endpoints API

### Base URL : `http://localhost:8000/api`

> 🔒 Les routes marquées **[Auth]** nécessitent un token JWT dans le header :
> `Authorization: Bearer <token>`

---

### 🔑 Authentification

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/auth/register` | Inscription d'un nouvel utilisateur | ❌ |
| `POST` | `/auth/login` | Connexion et obtention du token JWT | ❌ |
| `POST` | `/auth/logout` | Déconnexion (invalidation du token) | ✅ |
| `GET` | `/auth/me` | Profil de l'utilisateur connecté | ✅ |
| `POST` | `/auth/refresh` | Rafraîchir le token JWT | ✅ |

**Exemple — Inscription :**
```json
POST /api/auth/register
{
  "nom": "Jean Dupont",
  "email": "jean@example.com",
  "password": "MotDePasse123!",
  "password_confirmation": "MotDePasse123!"
}
```

**Exemple — Réponse :**
```json
{
  "message": "Inscription réussie",
  "token": "eyJhbGciOiJIUzI1NiIsInR...",
  "user": {
    "id": 1,
    "nom": "Jean Dupont",
    "email": "jean@example.com",
    "role": "membre"
  }
}
```

---

### 👤 Utilisateurs

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/users` | Lister tous les utilisateurs | ✅ Admin |
| `GET` | `/users/{id}` | Détails d'un utilisateur | ✅ |
| `PUT` | `/users/{id}` | Modifier son profil | ✅ |
| `DELETE` | `/users/{id}` | Supprimer un utilisateur | ✅ Admin |

---

### 📁 Projets

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/projects` | Lister tous les projets (paginé) | ✅ |
| `POST` | `/projects` | Créer un nouveau projet | ✅ |
| `GET` | `/projects/{id}` | Détails d'un projet | ✅ |
| `PUT` | `/projects/{id}` | Modifier un projet (créateur) | ✅ |
| `DELETE` | `/projects/{id}` | Supprimer un projet (créateur/admin) | ✅ |
| `GET` | `/projects/{id}/members` | Membres d'un projet | ✅ |
| `POST` | `/projects/{id}/members` | Ajouter un membre | ✅ |

**Paramètres de pagination :**
```
GET /api/projects?page=1&per_page=10&search=nom&sort=created_at&order=desc
```

---

### ✅ Tâches

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/projects/{id}/tasks` | Lister les tâches d'un projet | ✅ |
| `POST` | `/projects/{id}/tasks` | Créer une tâche | ✅ |
| `GET` | `/tasks/{id}` | Détails d'une tâche | ✅ |
| `PUT` | `/tasks/{id}` | Modifier une tâche | ✅ |
| `PATCH` | `/tasks/{id}/status` | Changer le statut | ✅ |
| `DELETE` | `/tasks/{id}` | Supprimer une tâche | ✅ |

**Filtres disponibles :**
```
GET /api/projects/{id}/tasks?statut=en_cours&assigne_a=2
```

---

### 💬 Commentaires

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/tasks/{id}/comments` | Lister les commentaires | ✅ |
| `POST` | `/tasks/{id}/comments` | Ajouter un commentaire | ✅ |
| `DELETE` | `/comments/{id}` | Supprimer un commentaire | ✅ |

---

## 🗄️ Base de Données

### Schéma Simplifié

```sql
-- Table des utilisateurs
utilisateurs (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom              VARCHAR(100) NOT NULL,
  email            VARCHAR(255) UNIQUE NOT NULL,
  password         VARCHAR(255) NOT NULL,
  role             ENUM('admin', 'membre') DEFAULT 'membre',
  avatar_url       VARCHAR(500),
  created_at       TIMESTAMP,
  updated_at       TIMESTAMP
)

-- Table des projets
projets (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titre            VARCHAR(255) NOT NULL,
  description      TEXT,
  createur_id      BIGINT UNSIGNED REFERENCES utilisateurs(id),
  date_fin         TIMESTAMP NULL,
  created_at       TIMESTAMP,
  updated_at       TIMESTAMP
)

-- Table des tâches
taches (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  projet_id        BIGINT UNSIGNED REFERENCES projets(id),
  titre            VARCHAR(255) NOT NULL,
  description      TEXT,
  assigne_a        BIGINT UNSIGNED REFERENCES utilisateurs(id),
  statut           ENUM('a_faire', 'en_cours', 'termine') DEFAULT 'a_faire',
  echeance         TIMESTAMP NULL,
  created_at       TIMESTAMP,
  updated_at       TIMESTAMP
)

-- Table de jonction projets <-> membres (N-N)
projet_membres (
  projet_id        BIGINT UNSIGNED REFERENCES projets(id),
  user_id          BIGINT UNSIGNED REFERENCES utilisateurs(id),
  PRIMARY KEY (projet_id, user_id)
)

-- Table des commentaires
commentaires (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tache_id         BIGINT UNSIGNED REFERENCES taches(id),
  auteur_id        BIGINT UNSIGNED REFERENCES utilisateurs(id),
  contenu          TEXT NOT NULL,
  created_at       TIMESTAMP,
  updated_at       TIMESTAMP
)
```

### Relations
- `utilisateurs` → `projets` : 1-N (un utilisateur crée plusieurs projets)
- `projets` → `taches` : 1-N (un projet contient plusieurs tâches)
- `projets` ↔ `utilisateurs` : N-N via `projet_membres`
- `taches` → `commentaires` : 1-N

---

## 👥 Utilisateurs de Test

Après avoir exécuté `php artisan db:seed`, les comptes suivants sont disponibles :

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | `admin@projecthub.com` | `Admin123!` |
| Membre | `alice@projecthub.com` | `Alice123!` |
| Membre | `bob@projecthub.com` | `Bob123!` |
| Membre | `carol@projecthub.com` | `Carol123!` |

> ⚠️ Ces identifiants sont uniquement destinés à l'environnement de développement/test.

---

## 🔒 Sécurité

- **Mots de passe** : Hachés avec `bcrypt` via Laravel Hash
- **Authentification** : Tokens JWT avec expiration configurable (tymon/jwt-auth)
- **Validation** : Toutes les entrées validées via les Form Requests Laravel
- **CORS** : Configuré via `config/cors.php`
- **Variables sensibles** : Stockées dans `.env` (jamais committées)
- **Protection XSS/CSRF** : Middleware Laravel intégré
- **Rate Limiting** : Throttle middleware sur les routes API

---

## 📄 Licence

Ce projet est sous licence MIT.

---

<p align="center">
  Développé avec ❤️ dans le cadre de l'examen Full-Stack — Digital Solutions
</p>
