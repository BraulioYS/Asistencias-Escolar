import { Router } from "express";
import { z } from "zod";
import Student from "../models/Student.js";
import { authenticateToken, requireStaff } from "../middleware/auth.js";
import { ValidationError, NotFoundError } from "../middleware/errorHandler.js";

const router = Router();

// Esquemas de validación
const createStudentSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
  email: z.string().email("Email del estudiante inválido").optional(),
  parentEmail: z.string().email("Email del padre inválido"),
  parentPhone: z.string().optional(),
  grade: z.number().int().min(1).max(12).optional(),
  section: z.string().max(10).optional(),
  dateOfBirth: z.string().optional(),
  address: z.string().optional(),
  emergencyContact: z.string().max(100).optional(),
  emergencyPhone: z.string().optional(),
  medicalInfo: z.string().optional()
});

const updateStudentSchema = createStudentSchema.partial();

// GET /api/students - Obtener todos los estudiantes
router.get("/", authenticateToken, async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 50, 
      search, 
      grade, 
      section, 
      active 
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Filtros
    if (search) {
      where.name = {
        [Student.sequelize.Op.iLike]: `%${search}%`
      };
    }

    if (grade) {
      where.grade = parseInt(grade);
    }

    if (section) {
      where.section = section;
    }

    if (active !== undefined) {
      where.isActive = active === 'true';
    }

    const { count, rows: students } = await Student.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['name', 'ASC']]
    });

    res.json({
      success: true,
      message: "Estudiantes obtenidos correctamente",
      data: students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });

  } catch (error) {
    next(error);
  }
});

// GET /api/students/:id - Obtener estudiante por ID
router.get("/:id", authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;

    const student = await Student.findByPk(id);
    if (!student) {
      throw new NotFoundError("Estudiante no encontrado");
    }

    res.json({
      success: true,
      message: "Estudiante obtenido correctamente",
      data: student
    });

  } catch (error) {
    next(error);
  }
});

// POST /api/students - Crear nuevo estudiante
router.post("/", authenticateToken, requireStaff, async (req, res, next) => {
  try {
    // Validar datos de entrada
    const validatedData = createStudentSchema.parse(req.body);

    // Verificar que el email del estudiante no esté duplicado (si se proporciona)
    if (validatedData.email) {
      const existingStudent = await Student.findOne({
        where: { email: validatedData.email }
      });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          error: "El email del estudiante ya está registrado"
        });
      }
    }

    // Verificar que el email del padre no esté duplicado
    const existingParent = await Student.findOne({
      where: { parentEmail: validatedData.parentEmail }
    });
    if (existingParent) {
      return res.status(400).json({
        success: false,
        error: "El email del padre ya está registrado"
      });
    }

    // Crear estudiante
    const student = await Student.create(validatedData);

    res.status(201).json({
      success: true,
      message: "Estudiante creado correctamente",
      studentId: student.id,
      data: student
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ValidationError("Datos de entrada inválidos", error.errors));
    } else {
      next(error);
    }
  }
});

// PUT /api/students/:id - Actualizar estudiante
router.put("/:id", authenticateToken, requireStaff, async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verificar que el estudiante existe
    const student = await Student.findByPk(id);
    if (!student) {
      throw new NotFoundError("Estudiante no encontrado");
    }

    // Validar datos de entrada
    const validatedData = updateStudentSchema.parse(req.body);

    // Verificar duplicados si se están actualizando emails
    if (validatedData.email && validatedData.email !== student.email) {
      const existingStudent = await Student.findOne({
        where: { email: validatedData.email }
      });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          error: "El email del estudiante ya está registrado"
        });
      }
    }

    if (validatedData.parentEmail && validatedData.parentEmail !== student.parentEmail) {
      const existingParent = await Student.findOne({
        where: { parentEmail: validatedData.parentEmail }
      });
      if (existingParent) {
        return res.status(400).json({
          success: false,
          error: "El email del padre ya está registrado"
        });
      }
    }

    // Actualizar estudiante
    await student.update(validatedData);

    res.json({
      success: true,
      message: "Estudiante actualizado correctamente",
      data: student
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ValidationError("Datos de entrada inválidos", error.errors));
    } else {
      next(error);
    }
  }
});

// PATCH /api/students/:id/toggle-active - Cambiar estado activo/inactivo
router.patch("/:id/toggle-active", authenticateToken, requireStaff, async (req, res, next) => {
  try {
    const { id } = req.params;

    const student = await Student.findByPk(id);
    if (!student) {
      throw new NotFoundError("Estudiante no encontrado");
    }

    await student.update({ isActive: !student.isActive });

    res.json({
      success: true,
      message: `Estudiante ${student.isActive ? 'activado' : 'desactivado'} correctamente`,
      data: {
        id: student.id,
        name: student.name,
        isActive: student.isActive
      }
    });

  } catch (error) {
    next(error);
  }
});

// PUT /api/students/:id/face-descriptor - Guardar descriptor facial
router.put("/:id/face-descriptor", authenticateToken, requireStaff, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { descriptor } = req.body;

    if (!descriptor) {
      return res.status(400).json({
        success: false,
        error: "Descriptor facial es requerido"
      });
    }

    const student = await Student.findByPk(id);
    if (!student) {
      throw new NotFoundError("Estudiante no encontrado");
    }

    // Validar que el descriptor sea un array válido
    if (!Array.isArray(descriptor) || descriptor.length !== 128) {
      return res.status(400).json({
        success: false,
        error: "Descriptor facial inválido. Debe ser un array de 128 elementos"
      });
    }

    // Guardar descriptor como JSON string
    await student.update({
      faceDescriptor: JSON.stringify(descriptor)
    });

    res.json({
      success: true,
      message: "Descriptor facial guardado correctamente",
      data: {
        id: student.id,
        name: student.name,
        hasFaceDescriptor: true
      }
    });

  } catch (error) {
    console.error("Error guardando descriptor facial:", error);
    next(error);
  }
});

// DELETE /api/students/:id/face-descriptor - Eliminar descriptor facial
router.delete("/:id/face-descriptor", authenticateToken, requireStaff, async (req, res, next) => {
  try {
    const { id } = req.params;

    const student = await Student.findByPk(id);
    if (!student) {
      throw new NotFoundError("Estudiante no encontrado");
    }

    await student.update({ faceDescriptor: null });

    res.json({
      success: true,
      message: "Descriptor facial eliminado correctamente"
    });

  } catch (error) {
    next(error);
  }
});

// PUT /api/students/:id/token - Agregar token de notificación
router.put("/:id/token", authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: "Token es requerido"
      });
    }

    const student = await Student.findByPk(id);
    if (!student) {
      throw new NotFoundError("Estudiante no encontrado");
    }

    // Agregar token si no existe
    const currentTokens = student.parentTokens || [];
    if (!currentTokens.includes(token)) {
      await student.update({
        parentTokens: [...currentTokens, token]
      });
    }

    res.json({
      success: true,
      message: "Token agregado correctamente"
    });

  } catch (error) {
    next(error);
  }
});

// DELETE /api/students/:id - Eliminar estudiante
router.delete("/:id", authenticateToken, requireStaff, async (req, res, next) => {
  try {
    const { id } = req.params;

    const student = await Student.findByPk(id);
    if (!student) {
      throw new NotFoundError("Estudiante no encontrado");
    }

    // Verificar si tiene registros de asistencia
    const attendanceCount = await student.countAttendance();
    if (attendanceCount > 0) {
      return res.status(400).json({
        success: false,
        error: "No se puede eliminar un estudiante con registros de asistencia"
      });
    }

    await student.destroy();

    res.json({
      success: true,
      message: "Estudiante eliminado correctamente"
    });

  } catch (error) {
    next(error);
  }
});

// GET /api/students/search/:term - Buscar estudiantes
router.get("/search/:term", authenticateToken, async (req, res, next) => {
  try {
    const { term } = req.params;
    const { limit = 10 } = req.query;

    const students = await Student.searchByName(term);
    const limitedStudents = students.slice(0, parseInt(limit));

    res.json({
      success: true,
      message: "Búsqueda completada",
      searchTerm: term,
      count: limitedStudents.length,
      data: limitedStudents
    });

  } catch (error) {
    next(error);
  }
});

// GET /api/students/grade/:grade/section/:section - Obtener por grado y sección
router.get("/grade/:grade/section/:section", authenticateToken, async (req, res, next) => {
  try {
    const { grade, section } = req.params;

    const students = await Student.getByGradeSection(parseInt(grade), section);

    res.json({
      success: true,
      message: `Estudiantes de ${grade}° ${section}`,
      grade: parseInt(grade),
      section,
      count: students.length,
      data: students
    });

  } catch (error) {
    next(error);
  }
});

export default router;