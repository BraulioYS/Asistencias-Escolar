# Script de PowerShell para configurar la base de datos del sistema de asistencia escolar
Write-Host "🚀 Configurando base de datos del sistema de asistencia escolar..." -ForegroundColor Green

# Verificar si Node.js está instalado
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js no está instalado. Por favor instálalo primero." -ForegroundColor Red
    Write-Host "💡 Descarga desde: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Verificar si PostgreSQL está instalado
$postgresBinPath = "C:\Program Files\PostgreSQL\17\bin"
$psqlPath = Join-Path $postgresBinPath "psql.exe"
$pgCtlPath = Join-Path $postgresBinPath "pg_ctl.exe"

if (-not (Test-Path $psqlPath)) {
    Write-Host "❌ PostgreSQL no está instalado en la ruta esperada: $postgresBinPath" -ForegroundColor Red
    Write-Host "💡 Descarga desde: https://www.postgresql.org/download/" -ForegroundColor Yellow
    exit 1
}

# Agregar PostgreSQL al PATH temporalmente para esta sesión
$env:PATH = "$postgresBinPath;$env:PATH"
Write-Host "✅ PostgreSQL 17.0 encontrado en: $postgresBinPath" -ForegroundColor Green

# Navegar al directorio del backend
Set-Location "backend"

# Verificar si existe package.json
if (-not (Test-Path "package.json")) {
    Write-Host "❌ No se encontró package.json en el directorio backend" -ForegroundColor Red
    exit 1
}

# Instalar dependencias
Write-Host "📦 Instalando dependencias..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error instalando dependencias" -ForegroundColor Red
    exit 1
}

# Crear archivo .env si no existe
if (-not (Test-Path ".env")) {
    Write-Host "📝 Creando archivo .env..." -ForegroundColor Yellow
    Copy-Item "env.example" ".env"
    Write-Host "⚠️  IMPORTANTE: Edita el archivo .env con tus credenciales de PostgreSQL" -ForegroundColor Red
    Write-Host "💡 Especialmente DB_PASSWORD y JWT_SECRET" -ForegroundColor Yellow
    pause
}

# Configurar base de datos
Write-Host "🔧 Configurando base de datos..." -ForegroundColor Yellow
npm run db:setup

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error configurando la base de datos" -ForegroundColor Red
    Write-Host "💡 Verifica que PostgreSQL esté ejecutándose y las credenciales sean correctas" -ForegroundColor Yellow
    exit 1
}

# Poblar con datos de prueba
Write-Host "🌱 Poblando con datos de prueba..." -ForegroundColor Yellow
npm run db:seed

if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Advertencia: Error poblando con datos de prueba" -ForegroundColor Yellow
    Write-Host "💡 Puedes continuar sin datos de prueba" -ForegroundColor Cyan
}

Write-Host "✅ Base de datos configurada exitosamente!" -ForegroundColor Green
Write-Host "💡 Puedes iniciar el servidor con: npm run dev" -ForegroundColor Cyan
Write-Host "🌐 El servidor estará disponible en: http://localhost:4000" -ForegroundColor Cyan
Write-Host "🔑 Credenciales de acceso:" -ForegroundColor Yellow
Write-Host "   👑 Admin: admin@escuela.edu / admin123" -ForegroundColor White
