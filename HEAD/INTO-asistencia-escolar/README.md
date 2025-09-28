# 🎓 Sistema de Asistencia Escolar con Reconocimiento Facial

Un sistema completo de control de asistencia escolar que utiliza reconocimiento facial en tiempo real, notificaciones automáticas y gestión integral de estudiantes.

## 🚀 Características Principales

### ✨ **Funcionalidades Core**
- **Reconocimiento Facial en Tiem Real**: Detección y reconocimiento automático de estudiantes
- **Gestión de Estudiantes**: CRUD completo con almacenamiento de descriptores faciales
- **Registro de Asistencia**: Automático con timestamp y nivel de confianza
- **Notificaciones Automáticas**: SMS y Email a padres en tiempo real
- **Dashboard Multi-rol**: Vistas específicas para cada tipo de usuario
- **Reportes Avanzados**: Exportación PDF/Excel con filtros personalizados
- **Seguridad Robusta**: Autenticación JWT con refresh tokens y encriptación

### 👥 **Roles de Usuario**
- **Administrador**: Gestión completa del sistema y usuarios
- **Docente**: Monitor de asistencia y reportes de clase
- **Personal**: Registro manual de asistencia y consultas
- **Padre/Tutor**: Consulta de asistencia de sus hijos
- **Soporte Técnico**: Acceso técnico sin datos personales

## 🛠️ Stack Tecnológico

### **Frontend**
- **React.js 18** con Vite
- **TailwindCSS** para estilos
- **face-api.js** + **TensorFlow.js** para IA
- **React Router** para navegación
- **Axios** para API calls
- **React Hot Toast** para notificaciones

### **Backend**
- **Node.js** con Express.js
- **PostgreSQL** con Sequelize ORM
- **JWT** para autenticación
- **bcrypt** para encriptación
- **SendGrid** para emails
- **Twilio** para SMS
- **Winston** para logging

### **IA y Reconocimiento**
- **face-api.js** para detección facial
- **TensorFlow.js** para modelos de IA
- **Modelos pre-entrenados** incluidos

## 📦 Instalación Rápida

### **Prerrequisitos**
- Node.js 16+ 
- PostgreSQL 12+
- npm o yarn

### **Configuración Automática**
```bash
# Clonar el repositorio
git clone <repository-url>
cd INTO-asistencia-escolar

# Ejecutar configuración automática
node setup.js
```

### **Configuración Manual**

#### **1. Configurar Base de Datos**
```bash
# Crear base de datos PostgreSQL
psql -U postgres
CREATE DATABASE asistencia_escolar;
\q
```

#### **2. Configurar Variables de Entorno**
```bash
# Copiar archivo de ejemplo
cd backend
cp env.example .env

# Editar .env con tus credenciales
nano .env
```

#### **3. Instalar Dependencias**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

#### **4. Configurar Base de Datos**
```bash
cd backend
npm run db:setup
npm run db:seed
```

#### **5. Iniciar Servicios**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## 🔧 Configuración de Variables de Entorno

### **Base de Datos**
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=asistencia_escolar
DB_USER=postgres
DB_PASSWORD=tu_password_aqui
```

### **Seguridad**
```env
JWT_SECRET=tu_jwt_secret_super_seguro_aqui
JWT_REFRESH_SECRET=tu_refresh_secret_tambien_super_seguro
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d
```

### **Notificaciones**
```env
SENDGRID_API_KEY=tu_sendgrid_api_key_aqui
SENDGRID_FROM_EMAIL=noreply@tu-escuela.edu
TWILIO_ACCOUNT_SID=tu_twilio_account_sid
TWILIO_AUTH_TOKEN=tu_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

## 🔑 Credenciales por Defecto

| Rol | Email | Contraseña |
|-----|-------|------------|
| Administrador | admin@escuela.edu | admin123 |
| Profesor | profesor@escuela.edu | teacher123 |
| Personal | personal@escuela.edu | staff123 |
| Padre | padre.juan@gmail.com | parent123 |
| Soporte | soporte@escuela.edu | support123 |

## 📱 Uso del Sistema

### **1. Inicio de Sesión**
- Accede a `http://localhost:5173`
- Usa las credenciales correspondientes a tu rol

### **2. Registro de Asistencia**
- **Reconocimiento Facial**: El sistema detecta automáticamente al estudiante
- **Registro Manual**: Para casos donde el reconocimiento falla
- **Código QR**: Alternativa para registro rápido

### **3. Gestión de Estudiantes**
- Agregar nuevos estudiantes con fotos
- Editar información personal
- Activar/desactivar estudiantes
- Ver historial de asistencia

### **4. Reportes**
- Reportes diarios, semanales y mensuales
- Filtros por grado, sección y fecha
- Exportación a PDF y Excel
- Estadísticas de asistencia

## 🔒 Seguridad

### **Autenticación**
- JWT tokens con refresh mechanism
- Contraseñas encriptadas con bcrypt (12 salt rounds)
- Rate limiting en todas las APIs
- CORS configurado correctamente

### **Datos Sensibles**
- Descriptores faciales encriptados
- Información personal protegida
- Logs sin datos sensibles
- Validación de entrada con Zod

### **Notificaciones**
- Emails con templates profesionales
- SMS para alertas urgentes
- Tracking de delivery
- Cola de notificaciones con retry

## 📊 API Endpoints

### **Autenticación**
```
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
GET  /api/auth/me
```

### **Estudiantes**
```
GET    /api/students
GET    /api/students/:id
POST   /api/students
PUT    /api/students/:id
DELETE /api/students/:id
PATCH  /api/students/:id/toggle-active
```

### **Asistencia**
```
POST   /api/attendance/mark
GET    /api/attendance/today
GET    /api/attendance/date/:date
GET    /api/attendance/student/:id
GET    /api/attendance/stats
PUT    /api/attendance/:id/verify
DELETE /api/attendance/:id
```

## 🚀 Deployment

### **Backend (Render)**
```bash
# Configurar variables de entorno en Render
# Conectar repositorio
# Deploy automático
```

### **Frontend (Vercel)**
```bash
# Configurar VITE_API_BASE_URL
# Conectar repositorio
# Deploy automático
```

### **Base de Datos (PostgreSQL)**
```bash
# Usar PostgreSQL en la nube
# Configurar conexión SSL
# Backup automático
```

## 🐛 Solución de Problemas

### **Error de Conexión a Base de Datos**
```bash
# Verificar PostgreSQL esté ejecutándose
sudo systemctl status postgresql

# Verificar credenciales en .env
# Probar conexión manual
psql -U postgres -d asistencia_escolar
```

### **Error de Reconocimiento Facial**
```bash
# Verificar modelos de IA estén cargados
# Verificar permisos de cámara
# Verificar face-api.js esté funcionando
```

### **Error de Notificaciones**
```bash
# Verificar API keys de SendGrid/Twilio
# Verificar configuración en .env
# Revisar logs en backend/logs/
```

## 📈 Monitoreo y Logs

### **Logs del Sistema**
```bash
# Ver logs en tiempo real
tail -f backend/logs/application-$(date +%Y-%m-%d).log

# Ver logs de errores
tail -f backend/logs/error-$(date +%Y-%m-%d).log
```

### **Métricas de Salud**
```bash
# Health check
curl http://localhost:4000/health

# Status del sistema
curl http://localhost:4000/
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 📞 Soporte

- **Documentación**: [Wiki del proyecto](wiki-url)
- **Issues**: [GitHub Issues](issues-url)
- **Email**: soporte@escuela.edu

## 🙏 Agradecimientos

- **face-api.js** por el reconocimiento facial
- **TensorFlow.js** por los modelos de IA
- **SendGrid** por el servicio de emails
- **Twilio** por el servicio de SMS
- **TailwindCSS** por los estilos

---

**Desarrollado con ❤️ para mejorar la gestión escolar**
