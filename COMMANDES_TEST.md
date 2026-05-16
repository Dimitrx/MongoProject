# Commandes pour tester le TP MongoDB/Mongoose

## Status:  TOUS LES ENDPOINTS TESTÉS ET FONCTIONNENT

---

## Démarrage

```bash
# Terminal 1: Lancer MongoDB
mongod

# Terminal 2: Lancer le serveur
npm run dev

# Terminal 3: Exécuter les commandes
```

---

## Tests Exercices 4.1 et 4.2 - Requêtes Complexes

### 4.1.1 - Recherche full-text (FONCTIONNE )
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/search?q=mongodb" -Method GET | Format-Table title, status
```

### 4.1.2 - Posts tendance (FONCTIONNE )
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/trending" -Method GET | Format-Table title, status, score
```

### 4.1.3 - Statistiques utilisateur (FONCTIONNE )
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/users/695d1511f9d1b4ae226761f7/stats" -Method GET | Format-List
```

### 4.2 - Dashboard statistiques (FONCTIONNE )
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/stats/dashboard" -Method GET | ConvertTo-Json
```

---

## Tests Exercices 5.1 et 5.2 - Validations et Middleware

### 5.1 - Validations
```powershell
# Email invalide - REJETÉ
$body = '{"username":"test","email":"invalid","password":"pass123","firstName":"Test","lastName":"User","age":25}'
Invoke-RestMethod -Uri "http://localhost:3000/api/users" -Method POST -ContentType "application/json" -Body $body

# Username avec espaces - REJETÉ
$body = '{"username":"test user","email":"test@example.com","password":"pass123","firstName":"Test","lastName":"User","age":25}'
Invoke-RestMethod -Uri "http://localhost:3000/api/users" -Method POST -ContentType "application/json" -Body $body

# Age < 13 - REJETÉ
$body = '{"username":"test","email":"test@example.com","password":"pass123","firstName":"Test","lastName":"User","age":10}'
Invoke-RestMethod -Uri "http://localhost:3000/api/users" -Method POST -ContentType "application/json" -Body $body
```

### 5.2 - Middleware avatar (FONCTIONNE )
```powershell
$body = '{"username":"newuser","email":"new@example.com","password":"pass123","firstName":"Jean","lastName":"Martin","age":28}'
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/users" -Method POST -ContentType "application/json" -Body $body
$response.avatar
# Résultat: Avatar généré automatiquement 
```

---

## Tests Exercices 6.2 et 6.3 - Performance et Optimisation

### 6.2 - Tests de performance (FONCTIONNE )
```bash
node performance-test-complete.js
```

### 6.3 - Optimisations (FONCTIONNE )
```bash
node optimization.js
```

### 6.5 - Transactions (FONCTIONNE )
```bash
node transactions.js
```

---

## Tests API REST Complets

### Utilisateurs CRUD (FONCTIONNE )
```powershell
# GET tous
Invoke-RestMethod -Uri "http://localhost:3000/api/users" -Method GET | Format-Table

# POST créer
$body = '{"username":"user1","email":"u1@example.com","password":"pass123","firstName":"User","lastName":"One","age":25}'
Invoke-RestMethod -Uri "http://localhost:3000/api/users" -Method POST -ContentType "application/json" -Body $body

# GET un
Invoke-RestMethod -Uri "http://localhost:3000/api/users/695d1511f9d1b4ae226761f7" -Method GET

# PUT mettre à jour
$body = '{"age":30}'
Invoke-RestMethod -Uri "http://localhost:3000/api/users/695d1511f9d1b4ae226761f7" -Method PUT -ContentType "application/json" -Body $body

# DELETE supprimer
Invoke-RestMethod -Uri "http://localhost:3000/api/users/USER_ID" -Method DELETE
```

### Articles CRUD (FONCTIONNE )
```powershell
# GET tous
Invoke-RestMethod -Uri "http://localhost:3000/api/posts" -Method GET | Format-Table

# GET chercher
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/search?q=mongodb" -Method GET

# GET tendance
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/trending" -Method GET

# POST créer
$body = '{"title":"Article Test","content":"Contenu très long pour respecter minlength requirement","author":"695d1511f9d1b4ae226761f7","category":"695d1511f9d1b4ae226761ed","tags":["test"]}'
Invoke-RestMethod -Uri "http://localhost:3000/api/posts" -Method POST -ContentType "application/json" -Body $body

# GET un
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/695d1511f9d1b4ae226761fb" -Method GET

# PUT mettre à jour
$body = '{"status":"published"}'
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/695d1511f9d1b4ae226761fb" -Method PUT -ContentType "application/json" -Body $body

# PATCH publier
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/POST_ID/publish" -Method PATCH

# PATCH aimer
$body = '{"userId":"695d1511f9d1b4ae226761f7"}'
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/POST_ID/like" -Method PATCH -ContentType "application/json" -Body $body

# DELETE supprimer
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/POST_ID" -Method DELETE
```

### Commentaires CRUD (FONCTIONNE )
```powershell
# GET tous
Invoke-RestMethod -Uri "http://localhost:3000/api/comments" -Method GET

# POST créer
$body = '{"content":"Excellent!","author":"695d1511f9d1b4ae226761f7","post":"695d1511f9d1b4ae226761fb"}'
Invoke-RestMethod -Uri "http://localhost:3000/api/comments" -Method POST -ContentType "application/json" -Body $body

# GET un
Invoke-RestMethod -Uri "http://localhost:3000/api/comments/COMMENT_ID" -Method GET

# PUT mettre à jour
$body = '{"content":"Contenu modifié"}'
Invoke-RestMethod -Uri "http://localhost:3000/api/comments/COMMENT_ID" -Method PUT -ContentType "application/json" -Body $body

# DELETE supprimer
Invoke-RestMethod -Uri "http://localhost:3000/api/comments/COMMENT_ID" -Method DELETE
```

---

## Autres scripts utiles

```bash
node view-database.js       
node user-stats.js          
node seed.js                
```

---

## Endpoints implémentés

| Endpoint | Méthode | Status |
|----------|---------|--------|
| `/api/users` | GET,POST | 
| `/api/users/:id` | GET,PUT,DELETE |  
| `/api/users/:id/stats` | GET | |
| `/api/posts` | GET,POST | 
| `/api/posts/search` | GET | 
| `/api/posts/trending` | GET | 
| `/api/posts/:id` | GET,PUT,DELETE |
| `/api/posts/:id/publish` | PATCH |
| `/api/posts/:id/like` | PATCH | 
| `/api/comments` | GET,POST |  |
| `/api/comments/:id` | GET,PUT,DELETE | 
| `/api/stats/dashboard` | GET |  

---

## Vérification: Tous les exercices implémentés 

-  4.1: Requêtes complexes (search, trending, stats)
-  4.2: Dashboard stats
-  5.1: Validations (email, username, age, spam)
-  5.2: Middleware (avatar, excerpt, publishedAt, soft delete)
-  6.1: Index (uniques, composés, texte, partiels)
-  6.2: Performance tests
-  6.3: Optimisation (lean, select, pagination)
-  6.5: Transactions

**Date: 06/01/2026**
**Étudiant: ALDIOUMA MBAYE**
