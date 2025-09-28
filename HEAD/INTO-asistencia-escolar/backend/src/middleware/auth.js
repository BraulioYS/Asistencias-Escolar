import jwt from 'jsonwebtoken';
import { AuthenticationError, AuthorizationError } from './errorHandler.js';
import User from '../models/User.js';

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
      throw new AuthenticationError('Token de acceso requerido');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
   
    // Buscar usuario en la base de datos
    const user = await User.findByPk(decoded.userId);
    if (!user || !user.isActive) {
      throw new AuthenticationError('Usuario no válido o inactivo');
    }

    // Agregar usuario al request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      next(new AuthenticationError('Token inválido'));
    } else if (error.name === 'TokenExpiredError') {
      next(new AuthenticationError('Token expirado'));
    } else {
      next(error);
    }
  }
};

export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AuthenticationError('Usuario no autenticado'));
    }
    
    if (!roles.includes(req.user.role)) {
      return next(new AuthorizationError('No tienes permisos para esta acción'));
    }
    
    next();
  };
};

export const requireAdmin = requireRole(['admin']);
export const requireTeacher = requireRole(['admin', 'teacher']);
export const requireStaff = requireRole(['admin', 'teacher', 'staff']);
export const requireParent = requireRole(['admin', 'parent']);
export const requireSupport = requireRole(['admin', 'support']);

// Middleware para verificar permisos específicos
export const canManageStudents = requireRole(['admin', 'teacher']);
export const canViewReports = requireRole(['admin', 'teacher', 'staff']);
export const canManageAttendance = requireRole(['admin', 'teacher', 'staff']);
export const canViewOwnChild = requireRole(['admin', 'parent']);

// Middleware opcional para obtener usuario si existe token
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.userId);
      if (user && user.isActive) {
        req.user = user;
      }
    }
   
    next();
  } catch (error) {
    // Si hay error en el token, continuar sin usuario
    next();
  }
};