Write-Host "=== Tests des Endpoints ===" -ForegroundColor Green
Start-Sleep -Seconds 2

# Test route de base
Write-Host "`n1. Test GET / (Route de base)"
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/" -Method Get -ErrorAction Stop
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Cyan
    Write-Host "Response: $($response.Content)" -ForegroundColor Cyan
} catch {
    Write-Host "Erreur: $_" -ForegroundColor Red
}

# Test API users
Write-Host "`n2. Test GET /api/users (Lister les utilisateurs)"
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/users" -Method Get -ErrorAction Stop
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Cyan
    $users = $response.Content | ConvertFrom-Json
    Write-Host "Nombre d'utilisateurs: $($users.Length)" -ForegroundColor Cyan
    Write-Host "Utilisateurs:" -ForegroundColor Yellow
    $users | ForEach-Object { Write-Host "  - $_" }
} catch {
    Write-Host "Erreur: $_" -ForegroundColor Red
}

# Test API posts
Write-Host "`n3. Test GET /api/posts (Lister les posts)"
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/posts" -Method Get -ErrorAction Stop
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Cyan
    $posts = $response.Content | ConvertFrom-Json
    Write-Host "Nombre de posts: $($posts.Length)" -ForegroundColor Cyan
} catch {
    Write-Host "Erreur: $_" -ForegroundColor Red
}

# Test API comments
Write-Host "`n4. Test GET /api/comments (Lister les commentaires)"
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/comments" -Method Get -ErrorAction Stop
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Cyan
    $comments = $response.Content | ConvertFrom-Json
    Write-Host "Nombre de commentaires: $($comments.Length)" -ForegroundColor Cyan
} catch {
    Write-Host "Erreur: $_" -ForegroundColor Red
}

# Test API stats
Write-Host "`n5. Test GET /api/stats (Statistiques)"
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/stats" -Method Get -ErrorAction Stop
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Cyan
    $stats = $response.Content | ConvertFrom-Json
    Write-Host "Statistiques:" -ForegroundColor Yellow
    Write-Host ($stats | ConvertTo-Json) -ForegroundColor Cyan
} catch {
    Write-Host "Erreur: $_" -ForegroundColor Red
}

Write-Host "`n=== Tests complétés ===" -ForegroundColor Green
