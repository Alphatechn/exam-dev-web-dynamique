# 📚 API Documentation complète - Frontend Integration Guide

**Version** : 1.0.0  
**Base URL** : `http://localhost:8000/api`  
**Authentication** : Bearer Token (Sanctum)  
**Content-Type** : `application/json`

---

## 📋 Table des matières

1. [Quick Start](#quick-start)
2. [Authentification](#authentification)
3. [Endpoints Utilisateurs](#endpoints-utilisateurs)
4. [Endpoints Projets](#endpoints-projets)
5. [Endpoints Membres](#endpoints-membres)
6. [Endpoints Tâches](#endpoints-tâches)
7. [Gestion des erreurs](#gestion-des-erreurs)
8. [Schémas de données](#schémas-de-données)
9. [Exemples complets](#exemples-complets)
10. [Configuration Frontend](#configuration-frontend)

---

## 🚀 Quick Start

### Flux classique utilisateur

```
1. Inscription → POST /auth/register
2. Récupérer token → Stocké en localStorage
3. Récupérer profil → GET /auth/me
4. Afficher projets → GET /projects
5. Afficher tâches → GET /projects/{id}/tasks
```

> Chaque utilisateur crée son propre compte et peut créer ses projets.
> Le créateur d'un projet peut ajouter ou retirer des membres de ce projet.

### Headers obligatoires pour les routes protégées

```javascript
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}` // Token reçu login/register
};
```

---

## 🔐 Authentification

### 1.1 Inscription (`POST /auth/register`)

**Description** : Créer un nouveau compte utilisateur

**Requête** :
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jean Dupont",
    "email": "jean@example.com",
    "password": "password123",
    "password_confirmation": "password123"
  }'
```

**Paramètres** :
| Champ | Type | Requis | Exemple |
|-------|------|--------|---------|
| name | string | ✅ | Jean Dupont |
| email | string | ✅ | jean@example.com |
| password | string | ✅ | password123 |
| password_confirmation | string | ✅ | password123 |

**Réponse 201** :
```json
{
  "message": "Utilisateur créé avec succès",
  "user": {
    "id": 1,
    "name": "Jean Dupont",
    "email": "jean@example.com",
    "created_at": "2026-04-19T10:30:00.000000Z",
    "updated_at": "2026-04-19T10:30:00.000000Z"
  },
  "token": "1|abcdefG1234567890ABC1234567890XYZ"
}
```

**Erreurs possibles** :
- `422` : Email déjà existant, validation échouée
- `422` : Les mots de passe ne correspondent pas

---

### 1.2 Connexion (`POST /auth/login`)

**Description** : Authentifier un utilisateur existant

**Requête** :
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jean@example.com",
    "password": "password123"
  }'
```

**Réponse 200** :
```json
{
  "user": {
    "id": 1,
    "name": "Jean Dupont",
    "email": "jean@example.com",
    "created_at": "2026-04-19T10:30:00.000000Z",
    "updated_at": "2026-04-19T10:30:00.000000Z"
  },
  "token": "2|xyZ1234567890ABC1234567890ABCDEF"
}
```

**Erreurs possibles** :
- `401` : Email ou mot de passe incorrect
- `422` : Champs requis manquants

---

### 1.3 Récupérer profil (`GET /auth/me`)

**Description** : Récupérer les informations de l'utilisateur connecté

**Requête** :
```bash
curl -X GET http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse 200** :
```json
{
  "id": 1,
  "name": "Jean Dupont",
  "email": "jean@example.com",
  "created_at": "2026-04-19T10:30:00.000000Z",
  "updated_at": "2026-04-19T10:30:00.000000Z"
}
```

---

### 1.4 Mettre à jour profil (`PUT /auth/profile`)

**Description** : Modifier nom, email ou mot de passe

**Requête** :
```bash
curl -X PUT http://localhost:8000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jean Martin",
    "email": "jean.martin@example.com",
    "password": "newpassword123",
    "password_confirmation": "newpassword123"
  }'
```

**Réponse 200** :
```json
{
  "message": "Profil mis à jour avec succès",
  "user": {
    "id": 1,
    "name": "Jean Martin",
    "email": "jean.martin@example.com",
    "created_at": "2026-04-19T10:30:00.000000Z",
    "updated_at": "2026-04-19T11:00:00.000000Z"
  }
}
```

---

### 1.5 Déconnexion (`POST /auth/logout`)

**Description** : Déconnecter l'utilisateur de l'appareil actuel

**Requête** :
```bash
curl -X POST http://localhost:8000/api/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse 200** :
```json
{
  "message": "Déconnexion réussie"
}
```

---

### 1.6 Déconnexion partout (`POST /auth/logout-all`)

**Description** : Déconnecter l'utilisateur de tous ses appareils

**Requête** :
```bash
curl -X POST http://localhost:8000/api/auth/logout-all \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse 200** :
```json
{
  "message": "Déconnecté de tous les appareils"
}
```

---

## 3. Endpoints Utilisateurs

### 3.1 Lister les utilisateurs (`GET /users`)

**Description** : Récupérer la liste des utilisateurs disponibles pour choisir les membres d'un projet. Il n'y a pas de rôle admin/membre front; chaque créateur gère ses propres projets.

**Requête** :
```bash
curl -X GET "http://localhost:8000/api/users?search=jean" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Query Parameters** :
| Param | Type | Optionnel | Exemple |
|-------|------|-----------|---------|
| search | string | ✅ | jean |

**Réponse 200** :
```json
[
  {
    "id": 2,
    "name": "Jean Dupont",
    "email": "jean@example.com"
  },
  {
    "id": 3,
    "name": "Marie Martin",
    "email": "marie@example.com"
  }
]
```

> Ce endpoint permet au frontend de remplir le select/multi-select de membres lors de la création ou de la modification d'un projet.

---

## 4. Endpoints Projets

### 2.1 Lister les projets (`GET /projects`)

**Description** : Récupérer tous les projets accessibles par l'utilisateur

**Requête** :
```bash
curl -X GET "http://localhost:8000/api/projects?page=1&per_page=10&search=web&statut=actif&sort_by=created_at&sort_order=desc" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Query Parameters** :
| Param | Type | Optionnel | Exemple |
|-------|------|-----------|---------|
| page | integer | ✅ | 1 |
| per_page | integer | ✅ | 10 |
| search | string | ✅ | web |
| statut | string | ✅ | actif, archive, termine |
| sort_by | string | ✅ | created_at |
| sort_order | string | ✅ | asc, desc |

**Réponse 200** :
```json
{
  "data": [
    {
      "id": 1,
      "titre": "Site Web E-commerce",
      "description": "Développement d'une plateforme de vente...",
      "createur_id": 1,
      "statut": "actif",
      "created_at": "2026-04-18T10:00:00.000000Z",
      "updated_at": "2026-04-18T10:00:00.000000Z",
      "createur": {
        "id": 1,
        "name": "Jean Dupont",
        "email": "jean@example.com"
      },
      "membres": [
        {
          "id": 1,
          "name": "Jean Dupont",
          "email": "jean@example.com"
        },
        {
          "id": 2,
          "name": "Marie Martin",
          "email": "marie@example.com"
        }
      ]
    }
  ],
  "current_page": 1,
  "total": 4,
  "per_page": 10,
  "last_page": 1
}
```

---

### 2.2 Créer un projet (`POST /projects`)

**Description** : Créer un nouveau projet et ajouter des membres

**Requête** :
```bash
curl -X POST http://localhost:8000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "titre": "Nouveau projet",
    "description": "Description du projet",
    "statut": "actif",
    "members": [2, 3]
  }'
```

**Corps de la requête** :
| Champ | Type | Requis | Exemple |
|-------|------|--------|---------|
| titre | string | ✅ | Nouveau projet |
| description | string | ✅ | Description détaillée |
| statut | string | ✅ | actif |
| members | array | ✅ | [2, 3] |

**Réponse 201** :
```json
{
  "message": "Projet créé avec succès",
  "project": {
    "id": 5,
    "titre": "Nouveau projet",
    "description": "Description du projet",
    "createur_id": 1,
    "statut": "actif",
    "created_at": "2026-04-19T12:00:00.000000Z",
    "updated_at": "2026-04-19T12:00:00.000000Z",
    "createur": {
      "id": 1,
      "name": "Jean Dupont",
      "email": "jean@example.com"
    },
    "membres": [
      {
        "id": 1,
        "name": "Jean Dupont",
        "email": "jean@example.com"
      },
      {
        "id": 2,
        "name": "Marie Martin",
        "email": "marie@example.com"
      },
      {
        "id": 3,
        "name": "Pierre Dubois",
        "email": "pierre@example.com"
      }
    ]
  }
}
```

---

### 2.3 Voir détails d'un projet (`GET /projects/{id}`)

**Description** : Récupérer les détails complets d'un projet avec statistiques

**Requête** :
```bash
curl -X GET http://localhost:8000/api/projects/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse 200** :
```json
{
  "project": {
    "id": 1,
    "titre": "Site Web E-commerce",
    "description": "Développement d'une plateforme...",
    "createur_id": 1,
    "statut": "actif",
    "created_at": "2026-04-18T10:00:00.000000Z",
    "updated_at": "2026-04-18T10:00:00.000000Z",
    "createur": {
      "id": 1,
      "name": "Jean Dupont",
      "email": "jean@example.com"
    },
    "membres": [
      {
        "id": 1,
        "name": "Jean Dupont",
        "email": "jean@example.com"
      },
      {
        "id": 2,
        "name": "Marie Martin",
        "email": "marie@example.com"
      }
    ],
    "taches": [
      {
        "id": 1,
        "titre": "Concevoir la maquette",
        "statut": "termine"
      }
    ]
  },
  "statistiques": {
    "total_taches": 10,
    "taches_terminees": 4,
    "taches_en_cours": 3,
    "taches_a_faire": 3,
    "total_membres": 2
  }
}
```

---

### 2.4 Modifier un projet (`PUT /projects/{id}`)

**Description** : Mettre à jour les informations d'un projet

**Requête** :
```bash
curl -X PUT http://localhost:8000/api/projects/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "titre": "Titre mis à jour",
    "description": "Nouvelle description",
    "statut": "archive"
  }'
```

**Réponse 200** :
```json
{
  "message": "Projet mis à jour avec succès",
  "project": {
    "id": 1,
    "titre": "Titre mis à jour",
    "description": "Nouvelle description",
    "statut": "archive",
    "createur_id": 1,
    "created_at": "2026-04-18T10:00:00.000000Z",
    "updated_at": "2026-04-19T12:30:00.000000Z"
  }
}
```

---

### 2.5 Supprimer un projet (`DELETE /projects/{id}`)

**Description** : Supprimer définitivement un projet

**Requête** :
```bash
curl -X DELETE http://localhost:8000/api/projects/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse 200** :
```json
{
  "message": "Projet supprimé avec succès"
}
```

---

## 👥 Endpoints Membres

### 3.1 Ajouter un membre à un projet (`POST /projects/{id}/members`)

**Description** : Ajouter un utilisateur au projet

**Requête** :
```bash
curl -X POST http://localhost:8000/api/projects/1/members \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 3
  }'
```

**Corps** :
| Champ | Type | Requis |
|-------|------|--------|
| user_id | integer | ✅ |

**Réponse 200** :
```json
{
  "message": "Membre ajouté au projet"
}
```

---

### 3.2 Retirer un membre (`DELETE /projects/{id}/members/{userId}`)

**Description** : Retirer un utilisateur du projet

**Requête** :
```bash
curl -X DELETE http://localhost:8000/api/projects/1/members/3 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse 200** :
```json
{
  "message": "Membre retiré du projet"
}
```

---

## ✅ Endpoints Tâches

### 4.1 Lister les tâches d'un projet (`GET /projects/{id}/tasks`)

**Description** : Récupérer toutes les tâches d'un projet

**Requête** :
```bash
curl -X GET "http://localhost:8000/api/projects/1/tasks?statut=en_cours&priorite=1&sort_by=echeance&sort_order=asc" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Query Parameters** :
| Param | Type | Optionnel | Exemple |
|-------|------|-----------|---------|
| statut | string | ✅ | a_faire, en_cours, termine |
| assigne_a | integer | ✅ | 2 |
| priorite | integer | ✅ | 1, 2, 3 |
| sort_by | string | ✅ | created_at, echeance |
| sort_order | string | ✅ | asc, desc |

**Réponse 200** :
```json
[
  {
    "id": 1,
    "projet_id": 1,
    "titre": "Concevoir la maquette de la page d'accueil",
    "description": "Créer les wireframes et maquettes haute-fidélité",
    "assigne_a": 2,
    "statut": "termine",
    "echeance": "2026-04-24",
    "priorite": 1,
    "created_at": "2026-04-18T10:00:00.000000Z",
    "updated_at": "2026-04-18T15:30:00.000000Z",
    "assigneA": {
      "id": 2,
      "name": "Marie Martin",
      "email": "marie@example.com"
    }
  },
  {
    "id": 2,
    "projet_id": 1,
    "titre": "Développer l'API REST",
    "description": "Implémenter les endpoints CRUD",
    "assigne_a": 1,
    "statut": "en_cours",
    "echeance": "2026-04-30",
    "priorite": 1,
    "created_at": "2026-04-18T10:00:00.000000Z",
    "updated_at": "2026-04-19T09:00:00.000000Z",
    "assigneA": {
      "id": 1,
      "name": "Jean Dupont",
      "email": "jean@example.com"
    }
  }
]
```

---

### 4.2 Créer une tâche (`POST /projects/{id}/tasks`)

**Description** : Créer une nouvelle tâche dans un projet

**Requête** :
```bash
curl -X POST http://localhost:8000/api/projects/1/tasks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "titre": "Implémenter l'authentification",
    "description": "Mettre en place JWT et middlewares",
    "assigne_a": 2,
    "statut": "a_faire",
    "echeance": "2026-05-15",
    "priorite": 1
  }'
```

**Corps** :
| Champ | Type | Requis | Exemple |
|-------|------|--------|---------|
| titre | string | ✅ | Implémenter l'auth |
| description | string | ✅ | Details |
| assigne_a | integer | ✅ | 2 |
| statut | string | ✅ | a_faire |
| echeance | date | ✅ | 2026-05-15 |
| priorite | integer | ✅ | 1 |

**Réponse 201** :
```json
{
  "message": "Tâche créée avec succès",
  "task": {
    "id": 25,
    "projet_id": 1,
    "titre": "Implémenter l'authentification",
    "description": "Mettre en place JWT et middlewares",
    "assigne_a": 2,
    "statut": "a_faire",
    "echeance": "2026-05-15",
    "priorite": 1,
    "created_at": "2026-04-19T13:00:00.000000Z",
    "updated_at": "2026-04-19T13:00:00.000000Z",
    "assigneA": {
      "id": 2,
      "name": "Marie Martin",
      "email": "marie@example.com"
    }
  }
}
```

---

### 4.3 Voir une tâche (`GET /tasks/{id}`)

**Description** : Récupérer les détails d'une tâche

**Requête** :
```bash
curl -X GET http://localhost:8000/api/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse 200** :
```json
{
  "id": 1,
  "projet_id": 1,
  "titre": "Concevoir la maquette",
  "description": "Créer les wireframes",
  "assigne_a": 2,
  "statut": "termine",
  "echeance": "2026-04-24",
  "priorite": 1,
  "created_at": "2026-04-18T10:00:00.000000Z",
  "updated_at": "2026-04-18T15:30:00.000000Z",
  "assigneA": {
    "id": 2,
    "name": "Marie Martin",
    "email": "marie@example.com"
  },
  "projet": {
    "id": 1,
    "titre": "Site Web E-commerce",
    "statut": "actif"
  }
}
```

---

### 4.4 Modifier une tâche (`PUT /tasks/{id}`)

**Description** : Mettre à jour une tâche

**Requête** :
```bash
curl -X PUT http://localhost:8000/api/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "titre": "Titre modifié",
    "description": "Description mise à jour",
    "assigne_a": 3,
    "statut": "en_cours",
    "echeance": "2026-05-01",
    "priorite": 2
  }'
```

**Réponse 200** :
```json
{
  "message": "Tâche mise à jour avec succès",
  "task": {
    "id": 1,
    "titre": "Titre modifié",
    "description": "Description mise à jour",
    "assigne_a": 3,
    "statut": "en_cours",
    "echeance": "2026-05-01",
    "priorite": 2,
    "updated_at": "2026-04-19T14:00:00.000000Z"
  }
}
```

---

### 4.5 Changer statut tâche (`PATCH /tasks/{id}/status`)

**Description** : Mettre à jour uniquement le statut (idéal pour drag & drop)

**Requête** :
```bash
curl -X PATCH http://localhost:8000/api/tasks/1/status \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "statut": "termine"
  }'
```

**Corps** :
| Champ | Type | Requis | Valeurs |
|-------|------|--------|---------|
| statut | string | ✅ | a_faire, en_cours, termine |

**Réponse 200** :
```json
{
  "message": "Statut de la tâche mis à jour",
  "task": {
    "id": 1,
    "statut": "termine",
    "updated_at": "2026-04-19T14:30:00.000000Z"
  }
}
```

---

### 4.6 Supprimer une tâche (`DELETE /tasks/{id}`)

**Description** : Supprimer définitivement une tâche

**Requête** :
```bash
curl -X DELETE http://localhost:8000/api/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse 200** :
```json
{
  "message": "Tâche supprimée avec succès"
}
```

---

### 4.7 Mes tâches assignées (`GET /tasks/me/assigned`)

**Description** : Récupérer toutes les tâches assignées à l'utilisateur connecté

**Requête** :
```bash
curl -X GET http://localhost:8000/api/tasks/me/assigned \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse 200** :
```json
[
  {
    "id": 2,
    "projet_id": 1,
    "titre": "Développer l'API REST",
    "description": "Implémenter les endpoints CRUD",
    "assigne_a": 1,
    "statut": "en_cours",
    "echeance": "2026-04-30",
    "priorite": 1,
    "created_at": "2026-04-18T10:00:00.000000Z",
    "projet": {
      "id": 1,
      "titre": "Site Web E-commerce"
    },
    "assigneA": {
      "id": 1,
      "name": "Jean Dupont"
    }
  }
]
```

---

## ⚠️ Gestion des erreurs

### Codes HTTP standards

| Code | Signification | Cas |
|------|---------------|-----|
| 200 | Succès | GET, PUT, PATCH, DELETE réussi |
| 201 | Créé | POST réussi |
| 400 | Bad Request | Requête mal formée |
| 401 | Non authentifié | Token manquant ou invalide |
| 403 | Non autorisé | Action interdite : l'utilisateur n'est pas le créateur ou n'appartient pas au projet |
| 404 | Non trouvé | Ressource inexistante |
| 422 | Validation échouée | Données invalides |
| 500 | Erreur serveur | Erreur interne du serveur |

### Format d'erreur

```json
{
  "message": "Erreur spécifique",
  "errors": {
    "email": [
      "L'email doit être valide"
    ],
    "password": [
      "Le mot de passe doit contenir au moins 8 caractères"
    ]
  }
}
```

### Exemple : Validation échouée (422)

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "titre": [
      "Le champ titre est requis"
    ],
    "assigne_a": [
      "L'utilisateur assigné doit être membre du projet"
    ]
  }
}
```

### Exemple : Non authentifié (401)

```json
{
  "message": "Unauthenticated."
}
```

### Exemple : Non autorisé (403)

```json
{
  "message": "This action is unauthorized."
}
```

---

## 📊 Schémas de données

### Schema User

```json
{
  "id": 1,
  "name": "Jean Dupont",
  "email": "jean@example.com",
  "created_at": "2026-04-19T10:30:00.000000Z",
  "updated_at": "2026-04-19T10:30:00.000000Z"
}
```

### Schema Project

```json
{
  "id": 1,
  "titre": "Site Web E-commerce",
  "description": "Développement d'une plateforme de vente en ligne",
  "createur_id": 1,
  "statut": "actif",
  "created_at": "2026-04-18T10:00:00.000000Z",
  "updated_at": "2026-04-18T10:00:00.000000Z",
  "createur": {
    "id": 1,
    "name": "Jean Dupont",
    "email": "jean@example.com"
  },
  "membres": [
    {
      "id": 1,
      "name": "Jean Dupont",
      "email": "jean@example.com"
    },
    {
      "id": 2,
      "name": "Marie Martin",
      "email": "marie@example.com"
    }
  ]
}
```

### Schema Task

```json
{
  "id": 1,
  "projet_id": 1,
  "titre": "Concevoir la maquette",
  "description": "Créer les wireframes et maquettes",
  "assigne_a": 2,
  "statut": "termine",
  "echeance": "2026-04-24",
  "priorite": 1,
  "created_at": "2026-04-18T10:00:00.000000Z",
  "updated_at": "2026-04-18T15:30:00.000000Z",
  "assigneA": {
    "id": 2,
    "name": "Marie Martin",
    "email": "marie@example.com"
  },
  "projet": {
    "id": 1,
    "titre": "Site Web E-commerce",
    "statut": "actif"
  }
}
```

---

## 💻 Exemples complets

### Exemple 1 : Flux d'inscription et connexion

```javascript
// 1. Inscription
const register = async () => {
  const response = await fetch('http://localhost:8000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Jean Dupont',
      email: 'jean@example.com',
      password: 'password123',
      password_confirmation: 'password123'
    })
  });
  const data = await response.json();
  localStorage.setItem('token', data.token);
  return data;
};

// 2. Login
const login = async () => {
  const response = await fetch('http://localhost:8000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'jean@example.com',
      password: 'password123'
    })
  });
  const data = await response.json();
  localStorage.setItem('token', data.token);
  return data;
};

// 3. Récupérer profil
const getProfile = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:8000/api/auth/me', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return await response.json();
};
```

### Exemple 2 : Gestion des projets

```javascript
// Récupérer les projets
const getProjects = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:8000/api/projects?page=1&per_page=10', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return await response.json();
};

// Créer un projet
const createProject = async (titre, description, members) => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:8000/api/projects', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      titre,
      description,
      statut: 'actif',
      members
    })
  });
  return await response.json();
};

// Voir détails projet
const getProjectDetails = async (projectId) => {
  const token = localStorage.getItem('token');
  const response = await fetch(`http://localhost:8000/api/projects/${projectId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return await response.json();
};
```

### Exemple 3 : Gestion des tâches

```javascript
// Lister les tâches
const getTasks = async (projectId) => {
  const token = localStorage.getItem('token');
  const response = await fetch(
    `http://localhost:8000/api/projects/${projectId}/tasks?sort_by=echeance`,
    {
      headers: { 'Authorization': `Bearer ${token}` }
    }
  );
  return await response.json();
};

// Créer une tâche
const createTask = async (projectId, taskData) => {
  const token = localStorage.getItem('token');
  const response = await fetch(
    `http://localhost:8000/api/projects/${projectId}/tasks`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(taskData)
    }
  );
  return await response.json();
};

// Changer le statut d'une tâche (drag & drop)
const updateTaskStatus = async (taskId, newStatus) => {
  const token = localStorage.getItem('token');
  const response = await fetch(
    `http://localhost:8000/api/tasks/${taskId}/status`,
    {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ statut: newStatus })
    }
  );
  return await response.json();
};
```

---

## ⚙️ Configuration Frontend

### 1. Variable d'environnement

**`.env`** ou **`.env.local`** :
```env
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=Gestion Projets Collaboratifs
```

### 2. Service API (Fetch)

```javascript
// services/api.js
const API_URL = import.meta.env.VITE_API_URL;

export const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    throw new Error(`API Error: ${response.statusText}`);
  }

  return await response.json();
};

// Utilisation
export const api = {
  auth: {
    register: (data) => apiCall('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => apiCall('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    logout: () => apiCall('/auth/logout', { method: 'POST' }),
    getProfile: () => apiCall('/auth/me')
  },
  projects: {
    list: (page = 1, perPage = 10) => apiCall(`/projects?page=${page}&per_page=${perPage}`),
    create: (data) => apiCall('/projects', { method: 'POST', body: JSON.stringify(data) }),
    get: (id) => apiCall(`/projects/${id}`),
    update: (id, data) => apiCall(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/projects/${id}`, { method: 'DELETE' })
  },
  tasks: {
    list: (projectId) => apiCall(`/projects/${projectId}/tasks`),
    create: (projectId, data) => apiCall(`/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(data) }),
    get: (id) => apiCall(`/tasks/${id}`),
    update: (id, data) => apiCall(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    updateStatus: (id, status) => apiCall(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ statut: status }) }),
    delete: (id) => apiCall(`/tasks/${id}`, { method: 'DELETE' }),
    myTasks: () => apiCall('/tasks/me/assigned')
  }
};
```

### 3. Context API (React)

```javascript
// context/AuthContext.jsx
import React, { createContext, useState, useEffect } from 'react';
import { api } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.auth.getProfile()
        .then(setUser)
        .catch(() => {
          localStorage.removeItem('token');
          setToken(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    const data = await api.auth.login({ email, password });
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    await api.auth.logout();
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
```

---

## 🎯 Résumé des étapes d'intégration

1. **Configuration** : Copier la variable `VITE_API_URL` en `.env`
2. **Service API** : Implémenter le service `api.js`
3. **Auth** : Mettre en place login/register et stockage du token
4. **Contexte** : Créer le contexte `AuthContext` pour l'utilisateur pourra accéder globalement
5. **Projets** : Afficher liste, détails, création
6. **Tâches** : Afficher tâches, créer, éditer, drag & drop
7. **Gestion erreurs** : Implémenter gestion 401 (redirection login), 403 (messages), 422 (affichage erreurs)

---

**Maintenant prêt pour l'intégration frontend ! 🚀**
