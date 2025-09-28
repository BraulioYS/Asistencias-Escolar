import User from './User.js';
import Student from './Student.js';
import Attendance from './Attendance.js';

// Asociación: Un estudiante puede tener muchas asistencias
Student.hasMany(Attendance, {
  foreignKey: 'studentId',
  as: 'attendances'
});

Attendance.belongsTo(Student, {
  foreignKey: 'studentId',
  as: 'studentInfo'
});

// Asociación: Un usuario puede verificar muchas asistencias
User.hasMany(Attendance, {
  foreignKey: 'verifiedBy',
  as: 'verifiedAttendances'
});

Attendance.belongsTo(User, {
  foreignKey: 'verifiedBy',
  as: 'verifiedByUser'
});

export {
  User,
  Student,
  Attendance
};

