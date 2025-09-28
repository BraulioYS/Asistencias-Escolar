// backend/src/models/Attendance.js
import { DataTypes } from 'sequelize';
import { sequelize } from '../database/connection.js';
import Student from './Student.js';

const Attendance = sequelize.define('Attendance', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  studentId: {
    type: DataTypes.INTEGER,  // INTEGER para mantener consistencia
    allowNull: false,
    field: 'student_id',
    references: {
      model: Student,
      key: 'id'
    }
  },
  type: {
    type: DataTypes.ENUM('entrada', 'salida'),
    allowNull: false
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  time: {
    type: DataTypes.TIME,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  confidence: {
    type: DataTypes.DECIMAL(5, 4),
    allowNull: true,
    validate: {
      min: 0,
      max: 1
    }
  },
  method: {
    type: DataTypes.ENUM('facial', 'manual', 'qr'),
    defaultValue: 'facial'
  },
  location: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
  // NO incluir verifiedBy ni verifiedAt si van a tener UUIDs
}, {
  tableName: 'attendance',
  underscored: true,
  indexes: [
    {
      fields: ['student_id']
    },
    {
      fields: ['date', 'type']
    },
    {
      fields: ['timestamp']
    },
    {
      fields: ['verified']
    }
  ]
});

// Definir asociaciones
Attendance.belongsTo(Student, { 
  foreignKey: 'studentId',
  as: 'student' 
});

// Métodos estáticos
Attendance.getByDate = async function(date) {
  return await this.findAll({
    where: { date },
    include: [{
      model: Student,
      as: 'student',
      attributes: ['id', 'name', 'grade', 'section']
    }],
    order: [['timestamp', 'DESC']]
  });
};

Attendance.getByStudent = async function(studentId, startDate, endDate) {
  const where = { studentId };
  
  if (startDate && endDate) {
    where.date = {
      [sequelize.Sequelize.Op.between]: [startDate, endDate]
    };
  }
  
  return await this.findAll({
    where,
    order: [['date', 'DESC'], ['time', 'DESC']]
  });
};

export default Attendance;