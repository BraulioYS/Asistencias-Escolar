import { sequelize, testConnection } from './connection.js';
import '../models/index.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

const setupDatabase = async () => {
  try {
    console.log('🔧 Configurando base de datos...');
    
    // Probar conexión
    const isConnected = await testConnection();
    if (!isConnected) {
      console.error('❌ No se pudo conectar a la base de datos');
      process.exit(1);
    }

    // Sincronizar modelos
    console.log('📋 Sincronizando modelos...');
    await sequelize.sync({ force: true });
    console.log('✅ Modelos sincronizados');

    // Crear usuario administrador por defecto
    console.log('👤 Creando usuario administrador...');
    const adminPassword = await bcrypt.hash('admin123', 10);
    
    await User.create({
      name: 'Administrador',
      email: 'admin@escuela.edu',
      password: adminPassword,
      role: 'admin',
      isActive: true
    });
    
    console.log('✅ Usuario administrador creado');
    console.log('📧 Email: admin@escuela.edu');
    console.log('🔑 Contraseña: admin123');

    console.log('\n🎉 Base de datos configurada exitosamente!');
    console.log('📊 Tablas creadas:');
    console.log('   - users');
    console.log('   - students');
    console.log('   - attendance');

  } catch (error) {
    console.error('❌ Error configurando base de datos:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
    console.log('🔌 Conexión cerrada');
  }
};

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  setupDatabase();
}

export default setupDatabase;

