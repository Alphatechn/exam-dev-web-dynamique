# 🚀 GestPro — Plateforme de Gestion de Projets Collaboratifs

> MVP développé dans le cadre du projet full-stack "Digital Solutions"

![Laravel](https://img.shields.io/badge/Laravel-11.x-red?logo=laravel)
![React](https://img.shields.io/badge/React-18.x-blue?logo=react)
![MySQL](https://img.shields.io/badge/MySQL-8.x-orange?logo=mysql)
![Sanctum](https://img.shields.io/badge/Auth-Sanctum-purple?logo=laravel)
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

**GestPro** est une plateforme web dynamique de gestion de projets collaboratifs destinée aux équipes internes de "Digital Solutions". Elle permet de créer et gérer des projets, d'assigner des tâches aux membres de l'équipe, et de suivre l'avancement en temps réel.

---

## ✨ Fonctionnalités

### Niveau 1 — Fonctionnalités de Base
- 🔐 **Authentification** : Inscription, connexion/déconnexion via Laravel Sanctum
- 👤 **Profil utilisateur** : Visualisation et édition
- 🏷️ **Rôles** : Administrateur / Membre (via Spatie Permission)
- 📁 **Gestion des Projets (CRUD)** : Créer, lister (avec pagination), voir, modifier, supprimer
- ✅ **Gestion des Tâches** : Ajout, assignation, changement de statut (À faire / En cours / Terminé), filtres

### Niveau 2 — Fonctionnalités Avancées
- 🔍 Recherche instantanée dans les projets
- 🔃 Tri par date et par statut
- 🔔 Notifications visuelles (toasts)
- 🖱️ Drag & Drop pour changer le statut des tâches
- 📊 Graphiques de statistiques simples
- 💬 Commentaires sur les tâches
- 🕓 Historique des activités

### Niveau 3 — Bonus
- 📎 Upload et téléchargement de fichiers pour les tâches
- 📄 Export PDF du projet
- 📅 Calendrier des échéances

---

## 🛠️ Stack Technique

| Couche | Technologie |
|---|---|
| Frontend | React 18, React Router v6, TailwindCSS |
| Backend | Laravel 11 (API RESTful) |
| Base de données | MySQL 8.x |
| Authentification | Laravel Sanctum + bcrypt |
| Rôles & Permissions | Spatie Laravel Permission |
| Documentation API | Swagger (darkaonline/l5-swagger) |

---

## ✅ Prérequis

- [PHP](https://www.php.net/) >= 8.2
- [Composer](https://getcomposer.org/) >= 2.x
- [Node.js](https://nodejs.org/) >= 18.x et npm >= 9.x
- [MySQL](https://www.mysql.com/) >= 8.x
- [Git](https://git-scm.com/)

---

## ⚙️ Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/Alphatechn/exam-dev-web-dynamique.git
cd exam-dev-web-dynamique
```

### 2. Installation du Backend (Laravel 11)

```bash
cd server
composer install
cp .env.example .env
php artisan key:generate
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

### 3. Installation du Frontend (React)

```bash
cd ../client
npm install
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

# Sanctum
SANCTUM_STATEFUL_DOMAINS=localhost:5173
FRONTEND_URL=http://localhost:5173

# Upload fichiers
FILESYSTEM_DISK=local
```

### Frontend — `client/.env`

```env
VITE_API_URL=http://localhost:8000/api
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
npm run dev
```
> L'interface est disponible sur `http://localhost:5173`

---

## 📖 Documentation API (Swagger)

Une fois le backend lancé, la documentation interactive Swagger est accessible à :

```
http://localhost:8000/api/documentation
```

Elle liste tous les endpoints, les paramètres attendus et permet de tester les requêtes directement depuis le navigateur.

---

## 📡 Endpoints API

### Base URL : `http://localhost:8000/api`

> 🔒 Les routes protégées nécessitent le header :
> `Authorization: Bearer <token>`

---

### 🔑 Authentification

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/auth/register` | Inscription | ❌ |
| `POST` | `/auth/login` | Connexion et obtention du token | ❌ |
| `POST` | `/auth/logout` | Déconnexion (token courant) | ✅ |
| `POST` | `/auth/logout-all` | Déconnexion de tous les appareils | ✅ |
| `GET` | `/auth/me` | Profil de l'utilisateur connecté | ✅ |
| `PUT` | `/auth/profile` | Modifier son profil | ✅ |

---

### 👤 Utilisateurs

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/users` | Lister tous les utilisateurs | ✅ |

---

### 📁 Projets

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/projects` | Lister tous les projets | ✅ |
| `POST` | `/projects` | Créer un projet | ✅ |
| `GET` | `/projects/{project}` | Détails d'un projet | ✅ |
| `PUT` | `/projects/{project}` | Modifier un projet | ✅ |
| `DELETE` | `/projects/{project}` | Supprimer un projet | ✅ |
| `POST` | `/projects/{project}/members` | Ajouter un membre | ✅ |
| `DELETE` | `/projects/{project}/members/{userId}` | Retirer un membre | ✅ |

---

### ✅ Tâches

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/projects/{project}/tasks` | Tâches d'un projet | ✅ |
| `POST` | `/projects/{project}/tasks` | Créer une tâche | ✅ |
| `GET` | `/tasks/me/assigned` | Mes tâches assignées | ✅ |
| `GET` | `/tasks/{task}` | Détails d'une tâche | ✅ |
| `PUT` | `/tasks/{task}` | Modifier une tâche | ✅ |
| `PATCH` | `/tasks/{task}/status` | Changer le statut | ✅ |
| `DELETE` | `/tasks/{task}` | Supprimer une tâche | ✅ |

---

### 💬 Commentaires

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/tasks/{task}/comments` | Lister les commentaires | ✅ |
| `POST` | `/tasks/{task}/comments` | Ajouter un commentaire | ✅ |
| `DELETE` | `/comments/{comment}` | Supprimer un commentaire | ✅ |

---

### 📎 Pièces Jointes

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/tasks/{task}/attachments` | Lister les fichiers | ✅ |
| `POST` | `/tasks/{task}/attachments` | Uploader un fichier | ✅ |
| `GET` | `/attachments/{attachment}/download` | Télécharger un fichier | ✅ |
| `DELETE` | `/attachments/{attachment}` | Supprimer un fichier | ✅ |

---

### 📜 Activités

| Méthode | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/activities` | Historique des activités | ✅ |

---

## 🗄️ Base de Données

### Schéma Simplifié

```sql
utilisateurs (id, name, email, password, created_at, updated_at)

projets (id, titre, description, createur_id, statut, date_fin, created_at, updated_at)

taches (
  id, projet_id, titre, description, assigne_a,
  statut ENUM('a_faire','en_cours','termine'),
  priorite, echeance, created_at, updated_at
)

projet_membres (projet_id, user_id)   -- relation N-N

commentaires (id, tache_id, auteur_id, contenu, created_at, updated_at)

attachements (id, tache_id, user_id, nom_fichier, chemin, created_at, updated_at)

activites (id, user_id, type, description, created_at)

-- Tables Spatie Permission
roles, permissions, model_has_roles, model_has_permissions, role_has_permissions
```

### Relations
- `utilisateurs` → `projets` : 1-N (créateur)
- `projets` ↔ `utilisateurs` : N-N via `projet_membres`
- `projets` → `taches` : 1-N
- `taches` → `commentaires` : 1-N
- `taches` → `attachements` : 1-N

---

## 👥 Utilisateurs de Test

Après `php artisan db:seed` :

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | `admin@example.com` | `password123` |
| Membre | `jean@example.com` | `password123` |
| Membre | `marie@example.com` | `password123` |
| Membre | `pierre@example.com` | `password123` |

> ⚠️ Ces identifiants sont uniquement destinés à l'environnement de développement/test.

---

## 🔒 Sécurité

- **Mots de passe** : Hachés avec `bcrypt` via Laravel Hash
- **Authentification** : Laravel Sanctum (tokens API)
- **Rôles & Permissions** : Spatie Laravel Permission (`administrateur` / `membre`)
- **Validation** : Form Requests Laravel sur toutes les entrées
- **CORS** : Configuré via `config/cors.php` pour autoriser `http://localhost:5173`
- **Variables sensibles** : Stockées dans `.env` (jamais committées)

---

## 📄 Licence

Ce projet est sous licence MIT.

---

<p align="center">
  Développé avec ❤️ dans le cadre de l'examen Full-Stack — Digital Solutions
</p>