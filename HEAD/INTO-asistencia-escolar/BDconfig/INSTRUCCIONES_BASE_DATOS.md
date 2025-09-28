# 🗄️ Configuración de la Base de Datos PostgreSQL

## 📋 Requisitos Previos

1. **Node.js** instalado (versión 16 o superior)
2. **PostgreSQL** instalado y ejecutándose
3. **npm** o **yarn** para gestionar dependencias

## 🚀 Pasos para Configurar la Base de Datos

### **Paso 1: Crear la Base de Datos en PostgreSQL**

```sql
-- Conectar a PostgreSQL como superusuario
psql -U postgres

-- Crear la base de datos
CREATE DATABASE asistencia_escolar;

-- Verificar que se creó
\l

-- Salir de psql
\q
```

### **Paso 2: Configurar Variables de Entorno**

1. Copia el archivo `env.example` a `.env`:
   ```bash
   cd backend
   copy env.example .env
   ```

2. Edita el archivo `.env` con tus credenciales:
   ```env
   # Base de datos PostgreSQL
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=asistencia_escolar
   DB_USER=postgres
   DB_PASSWORD=TU_PASSWORD_AQUI
   
   # JWT (cambia por una clave segura)
   JWT_SECRET=tu_jwt_secret_super_seguro_aqui
   ```

### **Paso 3: Instalar Dependencias**

```bash
cd backend
npm install
```

### **Paso 4: Configurar la Base de Datos**

```bash
npm run db:setup
```

Este comando:
- ✅ Conecta a PostgreSQL
- ✅ Crea todas las tablas necesarias
- ✅ Crea un usuario administrador por defecto

### **Paso 5: Poblar con Datos de Prueba (Opcional)**

```bash
npm run db:seed
```

### **Paso 6: Verificar la Configuración**

```bash
npm run dev
```

El servidor debería iniciar en `http://localhost:4000`

## 🔑 Credenciales por Defecto

- **Email**: `admin@escuela.edu`
- **Contraseña**: `admin123`
- **Rol**: `admin`

## 🛠️ Comandos Útiles

```bash
# Configurar base de datos desde cero
npm run db:setup

# Poblar con datos de prueba
npm run db:seed

# Resetear base de datos (¡CUIDADO! Elimina todos los datos)
npm run db:reset

# Aplicar migraciones
npm run db:migrate

# Iniciar servidor en modo desarrollo
npm run dev

# Iniciar servidor en producción
npm start
```

## ❌ Solución de Problemas Comunes

### **Error: "Could not connect to PostgreSQL"**
- Verifica que PostgreSQL esté ejecutándose
- Comprueba las credenciales en `.env`
- Asegúrate de que la base de datos `asistencia_escolar` exista

### **Error: "ENOENT: no such file or directory"**
- Verifica que estés en el directorio correcto (`backend`)
- Asegúrate de que `package.json` exista
- Ejecuta `npm install` primero

### **Error: "password authentication failed"**
- Verifica la contraseña de PostgreSQL en `.env`
- Asegúrate de que el usuario tenga permisos para la base de datos

### **Error: "database does not exist"**
- Crea la base de datos manualmente en PostgreSQL
- Verifica el nombre en `DB_NAME` del archivo `.env`

## 📁 Estructura de la Base de Datos

### **Tabla: users**
- `id`: Identificador único
- `name`: Nombre completo del usuario
- `email`: Email único
- `password`: Contraseña hasheada
- `role`: Rol del usuario (admin, teacher, staff)
- `isActive`: Estado activo/inactivo

### **Tabla: students**
- `id`: Identificador único
- `name`: Nombre completo del estudiante
- `studentEmail`: Email del estudiante
- `parentEmail`: Email del padre/tutor
- `grade`: Grado escolar
- `section`: Sección del grado
- `isActive`: Estado activo/inactivo

### **Tabla: attendance**
- `id`: Identificador único
- `studentId`: ID del estudiante
- `type`: Tipo de registro (entrada/salida)
- `date`: Fecha del registro
- `time`: Hora del registro
- `method`: Método de registro (facial, manual, qr)
- `confidence`: Nivel de confianza del reconocimiento facial

## 🔐 Seguridad

- **Cambia la contraseña por defecto** del usuario admin
- **Usa un JWT_SECRET fuerte** y único
- **Configura CORS** apropiadamente para producción
- **Habilita HTTPS** en producción

## 📞 Soporte

Si tienes problemas:
1. Verifica los logs del servidor
2. Comprueba la conexión a PostgreSQL
3. Valida las variables de entorno
4. Asegúrate de que todas las dependencias estén instaladas
