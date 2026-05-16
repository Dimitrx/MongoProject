# TP MongoDB/Mongoose - Conception et Développement de SI

## INFORMATIONS

Etudiant: ALDIOUMA MBAYE
Professeur: M. SENAYA et Mm. BOUCHLAGHEM lydia
Matière: Conception et Développement de Système d'Information (SI)
Date: Janvier 2026

---

## DESCRIPTION DU PROJET

Ce projet est un travail pratique complet sur MongoDB et Mongoose. Il couvre les concepts essentiels pour développer une application web avec une base de données NoSQL.

Le projet implémente une API REST permettant de gérer des utilisateurs, des articles (posts), des commentaires et des catégories. Chaque entité est modélisée avec un schéma Mongoose et dispose de routes CRUD (Create, Read, Update, Delete).

---

## OBJECTIFS

- Apprendre à concevoir des schémas MongoDB avec validations
- Implémenter les opérations CRUD complètes
- Gérer les relations et références entre collections
- Utiliser des requêtes avancées et l'agrégation
- Optimiser les performances avec les index
- Appliquer les validations et middleware

---

## STRUCTURE DU PROJET

```
tp-mongodb-mongoose/
├── exercises.js              # Fichier d'exercices complet
├── server.js                 # Serveur Express
├── README.md                 # Cette documentation
├── .env                      # Configuration MongoDB
├── package.json              # Dépendances
│
├── config/
│   └── database.js           # Connexion MongoDB
│
├── models/                   # Schémas Mongoose
│   ├── User.js
│   ├── Post.js
│   ├── Comment.js
│   └── Category.js
│
├── routes/                   # Routes API
│   ├── users.js
│   ├── posts.js
│   ├── comments.js
│   └── advanced.js
│
└── Fichiers optionnels
    ├── seed.js              # Données de test
    ├── performance-test.js  # Tests de performance
    └── EXERCICES.md         # Documentation des exercices
```

---

## INSTALLATION

### 1. Installer les dépendances

```bash
npm install
```

### 2. Configurer MongoDB

Créer un fichier `.env` :
```
MONGODB_URI=mongodb://localhost:27017/tp_blog
PORT=3000
```

Assurez-vous que MongoDB est en cours d'exécution sur votre machine.

---

## UTILISATION

### Lancer les exercices
```bash
node exercises.js
```

### Lancer le serveur
```bash
npm run dev
```

Le serveur sera accessible à `http://localhost:3000`

### Remplir la base de données (optionnel)
```bash
node seed.js
```

### Analyser les performances (optionnel)
```bash
node performance-test.js
```

---

## ENDPOINTS API

### Utilisateurs
- GET /api/users - Lister tous les utilisateurs
- GET /api/users/:id - Obtenir un utilisateur
- POST /api/users - Créer un utilisateur
- PUT /api/users/:id - Mettre à jour
- DELETE /api/users/:id - Supprimer

### Articles
- GET /api/posts - Lister tous les articles
- GET /api/posts/:id - Obtenir un article
- POST /api/posts - Créer un article
- PUT /api/posts/:id - Mettre à jour
- DELETE /api/posts/:id - Supprimer

### Commentaires
- GET /api/comments - Lister les commentaires
- GET /api/comments/:id - Obtenir un commentaire
- POST /api/comments - Créer un commentaire
- PUT /api/comments/:id - Mettre à jour
- DELETE /api/comments/:id - Supprimer

---

## MODELES DE DONNEES

### User
Représente un utilisateur de l'application avec ses informations de profil.

### Post
Représente un article écrit par un utilisateur, appartenant à une catégorie.

### Comment
Représente un commentaire sur un article, écrit par un utilisateur.

### Category
Représente une catégorie pour classer les articles.

---

## TECHNOLOGIES UTILISEES

- Node.js - Environnement d'exécution JavaScript
- Express.js - Framework web
- MongoDB - Base de données NoSQL
- Mongoose - Couche de modélisation pour MongoDB
- dotenv - Gestion des variables d'environnement

---

## CONCEPTS COUVERTS

- Schémas et modèles Mongoose
- Opérations CRUD sur une base de données
- Relations et références entre collections
- Validations de données
- Middleware (pre et post)
- Index pour optimiser les performances
- Requêtes complexes et agrégation
- Recherche texte

---

## FICHIERS IMPORTANTS

Les fichiers essentiels du projet sont:
- exercises.js - Contient tous les exercices pratiques
- server.js - Serveur principal
- models/ - Tous les schémas de données
- routes/ - Toutes les routes API
- config/database.js - Configuration de la connexion
- .env - Variables d'environnement

---

## NOTES

- MongoDB doit être en cours d'exécution avant de lancer le serveur
- Les variables d'environnement doivent être correctement configurées
- Consultez le fichier EXERCICES.md pour une documentation détaillée

---

**Réalisé par:** ALDIOUMA MBAYE
**Supervisé par:** Mm. BOUCHLAGHEM lydia
**Matière:** Conception et Développement de SI

