-- Script SQL para crear la base de datos del sistema de asistencia escolar
-- Ejecutar como superusuario (postgres)

-- Crear la base de datos
CREATE DATABASE asistencia_escolar
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'Spanish_Spain.1252'
    LC_CTYPE = 'Spanish_Spain.1252'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- Conectar a la base de datos
\c asistencia_escolar;

-- Crear extensión para UUIDs (necesaria para algunos campos)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Crear extensión para funciones de texto (búsquedas)
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Crear extensión para funciones de fecha
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";

-- Verificar que la base de datos se creó correctamente
SELECT 
    datname as "Nombre de Base de Datos",
    pg_size_pretty(pg_database_size(datname)) as "Tamaño",
    pg_get_userbyid(datdba) as "Propietario"
FROM pg_database 
WHERE datname = 'asistencia_escolar';

-- Mostrar extensiones instaladas
SELECT 
    extname as "Extensión",
    extversion as "Versión"
FROM pg_extension 
WHERE extname IN ('uuid-ossp', 'pg_trgm', 'pg_stat_statements');

-- Mensaje de confirmación
\echo '✅ Base de datos "asistencia_escolar" creada exitosamente!'
\echo '🔧 Ahora ejecuta: npm run db:setup'
