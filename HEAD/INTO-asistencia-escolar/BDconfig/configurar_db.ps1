# Script simplificado para configurar la base de datos
Write-Host "🚀 Configurando base de datos..." -ForegroundColor Green

# Configurar PostgreSQL 17.0
$postgresBinPath = "C:\Program Files\PostgreSQL\17\bin"
$psqlPath = Join-Path $postgresBinPath "psql.exe"

if (-not (Test-Path $psqlPath)) {
    Write-Host "❌ PostgreSQL 17.0 no encontrado en: $postgresBinPath" -ForegroundColor Red
    Write-Host "💡 Verifica la instalación o ajusta la ruta en el script" -ForegroundColor Yellow
    exit 1
}

# Agregar PostgreSQL al PATH temporalmente
$env:PATH = "$postgresBinPath;$env:PATH"
Write-Host "✅ PostgreSQL 17.0 configurado correctamente" -ForegroundColor Green

# Navegar al backend
Set-Location "backend"

# Instalar dependencias
Write-Host "📦 Instalando dependencias..." -ForegroundColor Yellow
npm install

# Crear .env si no existe
if (-not (Test-Path ".env")) {
    Write-Host "📝 Creando archivo .env..." -ForegroundColor Yellow
    Copy-Item "env.example" ".env"
    Write-Host "⚠️  IMPORTANTE: Edita .env con tu password de PostgreSQL" -ForegroundColor Red
    pause
}

# Configurar base de datos
Write-Host "🔧 Configurando base de datos..." -ForegroundColor Yellow
npm run db:setup

Write-Host "✅ ¡Listo! Ahora puedes ejecutar: npm run dev" -ForegroundColor Green
