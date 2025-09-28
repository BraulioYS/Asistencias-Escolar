import { DataTypes } from 'sequelize';
import { sequelize } from '../database/connection.js';

const Student = sequelize.define('Student', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      len: [2, 100]
    }
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  parentEmail: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'parent_email',  
    validate: {
      isEmail: true
    }
  },
  parentPhone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    field: 'parent_phone'  
  },
  grade: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 12
    }
  },
  section: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  dateOfBirth: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'date_of_birth'  
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  emergencyContact: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'emergency_contact' 
  },
  emergencyPhone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    field: 'emergency_phone'  
  },
  medicalInfo: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'medical_info'  
  },
  faceDescriptor: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'face_descriptor' 
  },
  parentTokens: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
    field: 'parent_tokens'  
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'  
  },
  enrollmentDate: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW,
    field: 'enrollment_date'  
  }
}, {
  tableName: 'students',
  underscored: true,  
  indexes: [
    {
      fields: ['email']
    },
    {
      fields: ['parent_email']  
    },
    {
      fields: ['grade', 'section']
    },
    {
      fields: ['is_active']  
    }
  ]
});

// Método para obtener estudiantes activos
Student.getActiveStudents = function() {
  return this.findAll({
    where: { isActive: true },
    order: [['name', 'ASC']]
  });
};

// Método para buscar por nombre
Student.searchByName = function(searchTerm) {
  return this.findAll({
    where: {
      name: {
        [sequelize.Sequelize.Op.iLike]: `%${searchTerm}%`  // 👈 CAMBIAR Op a Sequelize.Op
      },
      isActive: true
    },
    order: [['name', 'ASC']]
  });
};

// Método para obtener por grado y sección
Student.getByGradeSection = function(grade, section) {
  return this.findAll({
    where: {
      grade,
      section,
      isActive: true
    },
    order: [['name', 'ASC']]
  });
};

// Agregar método countAttendance que falta
Student.prototype.countAttendance = async function() {
  // Por ahora retorna 0, implementar cuando tengas el modelo Attendance
  return 0;
};

export default Student;