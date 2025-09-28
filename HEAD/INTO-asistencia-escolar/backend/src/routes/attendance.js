// backend/src/routes/attendance.js
import { Router } from "express";
import { z } from "zod";
import Attendance from "../models/Attendance.js";
import Student from "../models/Student.js";
import { authenticateToken, requireStaff } from "../middleware/auth.js";
import { ValidationError, NotFoundError } from "../middleware/errorHandler.js";
import { notifyAttendanceMarked } from "../services/notificationService.js";
import { logAttendance } from "../utils/logger.js";

const router = Router();

// Esquema de validación - Solo acepta números
const markAttendanceSchema = z.object({
  studentId: z.union([
    z.number().positive().int(),  // Número entero positivo
    z.string().regex(/^\d+$/)      // String de solo dígitos
  ]).transform(val => parseInt(val, 10)),  // Convertir a número
  type: z.enum(["entrada", "salida"]),
  confidence: z.number().min(0).max(1).optional(),
  method: z.enum(["facial", "manual", "qr"]).default("facial"),
  location: z.string().optional(),
  notes: z.string().optional()
});

// POST /api/attendance/mark
router.post("/mark", authenticateToken, requireStaff, async (req, res, next) => {
  try {
    console.log("📥 Body recibido:", req.body);
    
    const validatedData = markAttendanceSchema.parse(req.body);
    const { studentId, type, confidence, method, location, notes } = validatedData;

    // Asegurarse de que studentId sea un número
    const studentIdNum = parseInt(studentId, 10);
    console.log("📍 StudentID como número:", studentIdNum);

    if (isNaN(studentIdNum)) {
      return res.status(400).json({ 
        success: false, 
        error: "El ID del estudiante debe ser un número" 
      });
    }

    const student = await Student.findByPk(studentIdNum);
    if (!student) {
      console.log("❌ Estudiante no encontrado con ID:", studentIdNum);
      return res.status(404).json({ 
        success: false, 
        error: "Estudiante no encontrado" 
      });
    }
    
    if (!student.isActive) {
      return res.status(400).json({ 
        success: false, 
        error: "El estudiante está inactivo" 
      });
    }

    const today = new Date().toISOString().split('T')[0];
    const existingAttendance = await Attendance.findOne({
      where: { 
        studentId: studentIdNum,
        date: today, 
        type 
      }
    });

    if (existingAttendance) {
      return res.status(400).json({ 
        success: false, 
        error: `El estudiante ya tiene ${type} registrada hoy` 
      });
    }

    // Crear asistencia
    const attendance = await Attendance.create({
      studentId: studentIdNum,  // Número
      type,
      date: today,
      time: new Date().toLocaleTimeString('es-ES'),
      timestamp: new Date(),
      confidence,
      method,
      location,
      notes,
      verified: method === 'manual'
    });

    // Loggear la operación
    logAttendance('created', {
      studentId: studentIdNum,
      type,
      method,
      confidence
    });

    // Enviar notificación al padre (asíncrono)
    try {
      await notifyAttendanceMarked(student, {
        type,
        date: today,
        time: attendance.time,
        method,
        confidence
      });
    } catch (notificationError) {
      console.error("Error enviando notificación:", notificationError);
      // No fallar la operación principal por error de notificación
    }

    console.log("✅ Asistencia creada:", attendance.id);

    // Respuesta simplificada
    res.status(201).json({
      success: true,
      message: `Asistencia de ${type} registrada correctamente`,
      data: {
        id: attendance.id,
        studentId: attendance.studentId,
        type: attendance.type,
        date: attendance.date,
        time: attendance.time,
        student: {
          id: student.id,
          name: student.name,
          grade: student.grade,
          section: student.section
        }
      }
    });

  } catch (error) {
    console.error("❌ Error completo:", error);
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        success: false, 
        error: "Datos inválidos", 
        details: error.errors
      });
    }
    
    res.status(500).json({
      success: false,
      error: error.message || "Error interno del servidor"
    });
  }
});

// GET /api/attendance/today
router.get("/today", authenticateToken, async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const attendance = await Attendance.getByDate(today);

    res.json({
      success: true,
      message: "Asistencia del día obtenida",
      date: today,
      count: attendance.length,
      data: attendance
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/attendance/date/:date
router.get("/date/:date", authenticateToken, async (req, res, next) => {
  try {
    const { date } = req.params;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ 
        success: false, 
        error: "Formato de fecha inválido. Use YYYY-MM-DD" 
      });
    }
    
    const attendance = await Attendance.getByDate(date);
    res.json({ 
      success: true, 
      message: `Asistencia del ${date}`, 
      date, 
      count: attendance.length, 
      data: attendance 
    });
  } catch (error) { 
    next(error); 
  }
});

// GET /api/attendance/student/:studentId
router.get("/student/:studentId", authenticateToken, async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { startDate, endDate } = req.query;
    
    // Convertir a número
    const studentIdNum = parseInt(studentId, 10);
    
    const student = await Student.findByPk(studentIdNum);
    if (!student) throw new NotFoundError("Estudiante no encontrado");

    const attendance = await Attendance.getByStudent(studentIdNum, startDate, endDate);
    res.json({
      success: true,
      message: `Asistencia del estudiante ${student.name}`,
      student: { 
        id: student.id, 
        name: student.name, 
        grade: student.grade, 
        section: student.section 
      },
      count: attendance.length,
      data: attendance
    });
  } catch (error) { 
    next(error); 
  }
});

// PUT /api/attendance/:id/verify
router.put("/:id/verify", authenticateToken, requireStaff, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { verified, notes } = req.body;
    const attendance = await Attendance.findByPk(id);
    
    if (!attendance) throw new NotFoundError("Registro de asistencia no encontrado");

    await attendance.update({
      verified: verified !== undefined ? verified : true,
      notes: notes || attendance.notes
      // NO incluir verifiedBy ni verifiedAt con UUIDs
    });

    res.json({ 
      success: true, 
      message: "Asistencia verificada correctamente", 
      data: attendance 
    });
  } catch (error) { 
    next(error); 
  }
});

// DELETE /api/attendance/:id
router.delete("/:id", authenticateToken, requireStaff, async (req, res, next) => {
  try {
    const { id } = req.params;
    const attendance = await Attendance.findByPk(id);
    
    if (!attendance) throw new NotFoundError("Registro de asistencia no encontrado");

    await attendance.destroy();
    res.json({ 
      success: true, 
      message: "Registro de asistencia eliminado correctamente" 
    });
  } catch (error) { 
    next(error); 
  }
});

export default router;