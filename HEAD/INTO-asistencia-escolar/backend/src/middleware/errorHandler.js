export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Errores de validación de Sequelize
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => ({
      field: e.path,
      message: e.message,
      value: e.value
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Error de validación',
      details: errors
    });
  }

  // Errores de restricción única de Sequelize
  if (err.name === 'SequelizeUniqueConstraintError') {
    const errors = err.errors.map(e => ({
      field: e.path,
      message: `${e.path} ya existe en el sistema`,
      value: e.value
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Error de duplicación',
      details: errors
    });
  }

  // Errores de restricción de clave foránea
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      error: 'Error de referencia',
      message: 'El registro referenciado no existe'
    });
  }

  // Errores de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: 'Token inválido',
      message: 'El token de autenticación no es válido'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: 'Token expirado',
      message: 'El token de autenticación ha expirado'
    });
  }

  // Errores de autenticación
  if (err.name === 'AuthenticationError') {
    return res.status(401).json({
      success: false,
      error: 'Error de autenticación',
      message: err.message
    });
  }

  // Errores de autorización
  if (err.name === 'AuthorizationError') {
    return res.status(403).json({
      success: false,
      error: 'Error de autorización',
      message: err.message
    });
  }

  // Errores de validación de Zod
  if (err.name === 'ZodError') {
    const errors = err.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Error de validación',
      details: errors
    });
  }

  // Error por defecto
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';

  res.status(statusCode).json({
    success: false,
    error: 'Error del servidor',
    message: process.env.NODE_ENV === 'production' ? 'Algo salió mal' : message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

// Clase personalizada para errores de autenticación
export class AuthenticationError extends Error {
  constructor(message = 'No autenticado') {
    super(message);
    this.name = 'AuthenticationError';
    this.statusCode = 401;
  }
}

// Clase personalizada para errores de autorización
export class AuthorizationError extends Error {
  constructor(message = 'No autorizado') {
    super(message);
    this.name = 'AuthorizationError';
    this.statusCode = 403;
  }
}

// Clase personalizada para errores de validación
export class ValidationError extends Error {
  constructor(message = 'Datos inválidos', details = []) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
    this.details = details;
  }
}

// Clase personalizada para errores de recurso no encontrado
export class NotFoundError extends Error {
  constructor(message = 'Recurso no encontrado') {
    super(message);
    this.name = 'NotFoundError';
    this.statusCode = 404;
  }
}

