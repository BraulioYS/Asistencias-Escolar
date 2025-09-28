import { sequelize, testConnection } from './connection.js';
import '../models/index.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import bcrypt from 'bcryptjs';

const seedDatabase = async () => {
  try {
    console.log('🌱 Poblando base de datos con datos de prueba...');
    
    // Probar conexión
    const isConnected = await testConnection();
    if (!isConnected) {
      console.error('❌ No se pudo conectar a la base de datos');
      process.exit(1);
    }

    // Crear usuarios de prueba
    console.log('👥 Creando usuarios de prueba...');
    
    const adminPassword = await bcrypt.hash('admin123', 12);
    const teacherPassword = await bcrypt.hash('teacher123', 12);
    const staffPassword = await bcrypt.hash('staff123', 12);
    const parentPassword = await bcrypt.hash('parent123', 12);
    const supportPassword = await bcrypt.hash('support123', 12);
    
    await User.bulkCreate([
      {
        name: 'Administrador Sistema',
        email: 'admin@escuela.edu',
        password: adminPassword,
        role: 'admin',
        isActive: true
      },
      {
        name: 'Profesor Juan Pérez',
        email: 'profesor@escuela.edu',
        password: teacherPassword,
        role: 'teacher',
        isActive: true
      },
      {
        name: 'Personal María González',
        email: 'personal@escuela.edu',
        password: staffPassword,
        role: 'staff',
        isActive: true
      },
      {
        name: 'Padre Juan Pérez',
        email: 'padre.juan@gmail.com',
        password: parentPassword,
        role: 'parent',
        isActive: true
      },
      {
        name: 'Soporte Técnico',
        email: 'soporte@escuela.edu',
        password: supportPassword,
        role: 'support',
        isActive: true
      }
    ]);
    
    console.log('✅ Usuarios de prueba creados');

    // Crear estudiantes de prueba
    console.log('👨‍🎓 Creando estudiantes de prueba...');
    
    await Student.bulkCreate([
      {
        name: 'Juan Pérez',
        email: 'juan.perez@escuela.edu',
        parentEmail: 'padre.juan@gmail.com',
        parentPhone: '+595123456789',
        grade: 5,
        section: 'A',
        dateOfBirth: '2010-03-15',
        address: 'Av. Principal 123, Ciudad',
        emergencyContact: 'María Pérez',
        emergencyPhone: '+595123456790',
        medicalInfo: 'Alergia a maní',
        isActive: true
      },
      {
        name: 'María González',
        email: 'maria.gonzalez@escuela.edu',
        parentEmail: 'madre.maria@gmail.com',
        parentPhone: '+595987654321',
        grade: 4,
        section: 'B',
        dateOfBirth: '2011-07-22',
        address: 'Calle Secundaria 456, Ciudad',
        emergencyContact: 'Carlos González',
        emergencyPhone: '+595987654322',
        medicalInfo: 'Sin alergias conocidas',
        isActive: true
      },
      {
        name: 'Carlos López',
        email: 'carlos.lopez@escuela.edu',
        parentEmail: 'padre.carlos@gmail.com',
        parentPhone: '+595456789123',
        grade: 6,
        section: 'A',
        dateOfBirth: '2009-11-08',
        address: 'Ruta 2 Km 15, Ciudad',
        emergencyContact: 'Ana López',
        emergencyPhone: '+595456789124',
        medicalInfo: 'Asma leve',
        isActive: true
      },
      {
        name: 'Ana Silva',
        email: 'ana.silva@escuela.edu',
        parentEmail: 'madre.ana@gmail.com',
        parentPhone: '+595789123456',
        grade: 3,
        section: 'C',
        dateOfBirth: '2012-01-30',
        address: 'Barrio San José 789, Ciudad',
        emergencyContact: 'Roberto Silva',
        emergencyPhone: '+595789123457',
        medicalInfo: 'Sin alergias conocidas',
        isActive: true
      },
      {
        name: 'Luis Rodríguez',
        email: 'luis.rodriguez@escuela.edu',
        parentEmail: 'padre.luis@gmail.com',
        parentPhone: '+595321654987',
        grade: 5,
        section: 'B',
        dateOfBirth: '2010-09-12',
        address: 'Villa Hermosa 321, Ciudad',
        emergencyContact: 'Carmen Rodríguez',
        emergencyPhone: '+595321654988',
        medicalInfo: 'Diabetes tipo 1',
        isActive: true
      }
    ]);
    
    console.log('✅ Estudiantes de prueba creados');

    console.log('\n🎉 Base de datos poblada exitosamente!');
    console.log('📊 Datos creados:');
    console.log('   - 3 usuarios (admin, profesor, personal)');
    console.log('   - 5 estudiantes');
    console.log('\n🔑 Credenciales de prueba:');
    console.log('   - admin@escuela.edu / admin123');
    console.log('   - profesor@escuela.edu / teacher123');
    console.log('   - personal@escuela.edu / staff123');

  } catch (error) {
    console.error('❌ Error poblando base de datos:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
    console.log('🔌 Conexión cerrada');
  }
};

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase();
}

export default seedDatabase;

