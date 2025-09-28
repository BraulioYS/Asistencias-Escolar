import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";
import "dotenv/config";

import { sequelize } from "./database/connection.js";
import authRoutes from "./routes/auth.js";
import attendanceRoutes from "./routes/attendance.js";
import studentsRoutes from "./routes/students.js";
import { errorHandler } from "./middleware/errorHandler.js";
import logger, { logRequest } from "./utils/logger.js";

const app = express();

console.log("🔍 Tipo de attendanceRoutes:", typeof attendanceRoutes);
console.log("🔍 attendanceRoutes.stack:", attendanceRoutes?.stack?.map(r => r.route?.path));


console.log("📍 Rutas de attendance cargadas:", attendanceRoutes);

// ====================
// 🔒 Seguridad y límites
// ====================
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutos
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // máximo 100 requests
  message: {
    error: "Demasiadas peticiones desde esta IP, intenta de nuevo más tarde."
  }
});

app.use(helmet());
app.use(compression());
app.use(limiter);

// ====================
// 📝 Logging de requests
// ====================
app.use(logRequest);

// ====================
// 🌐 CORS
// ====================
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

// ====================
// 📦 Body parsers
// ====================
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ====================
// 🛠️ Rutas de prueba
// ====================
app.get("/", (req, res) => {
  res.json({
    message: "🚀 API Sistema de Asistencia funcionando",
    timestamp: new Date().toISOString(),
    version: "1.0.0"
  });
});

app.get("/health", async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({
      status: "healthy",
      database: "connected",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({
      status: "unhealthy",
      database: "disconnected",
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// ====================
// 📌 Rutas principales
// ====================
app.use("/api/auth", authRoutes);
app.use("/api/attendance", attendanceRoutes); 
app.use("/api/students", studentsRoutes);

// RUTA DE PRUEBA TEMPORAL
app.post("/api/attendance/mark", (req, res) => {
  console.log("✅ Ruta /api/attendance/mark alcanzada!");
  console.log("📦 Body recibido:", req.body);
  res.json({ 
    success: true, 
    message: "Ruta de prueba funcionando",
    received: req.body 
  });
});




// ====================
// ❌ Rutas no encontradas
// ====================
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Ruta no encontrada",
    message: `La ruta ${req.originalUrl} no existe en esta API`
  });
});

// ====================
// 🛑 Middleware de errores
// ====================
app.use(errorHandler);

// ====================
// 🚀 Iniciar servidor
// ====================
const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log("✅ Base de datos sincronizada");

    app.listen(PORT, () => {
      logger.info(`🚀 Servidor iniciado correctamente`, {
        port: PORT,
        environment: process.env.NODE_ENV || 'development',
        frontend: process.env.CORS_ORIGIN || "http://localhost:5173",
        database: `${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`
      });
      
      console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
      console.log(`📱 Frontend: ${process.env.CORS_ORIGIN || "http://localhost:5173"}`);
      console.log(`🗄️  Base de datos: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
      console.log(`⏰ ${new Date().toLocaleString()}`);
    });
  } catch (error) {
    console.error("❌ Error iniciando servidor:", error);
    process.exit(1);
  }
};


process.on("SIGTERM", () => {
  console.log("SIGTERM recibido, cerrando servidor...");
  sequelize.close();
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("SIGINT recibido, cerrando servidor...");
  sequelize.close();
  process.exit(0);
});

startServer();
