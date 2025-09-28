import { sequelize, testConnection } from './connection.js';
import '../models/index.js';

const resetDatabase = async () => {
  try {
    console.log('⚠️  ADVERTENCIA: Esto eliminará TODOS los datos de la base de datos!');
    console.log('📊 Base de datos: asistencia_escolar');
    
    // Confirmar acción
    const readline = await import('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const answer = await new Promise((resolve) => {
      rl.question('¿Estás seguro? Escribe "SI" para confirmar: ', resolve);
    });
    
    rl.close();

    if (answer !== 'SI') {
      console.log('❌ Operación cancelada');
      process.exit(0);
    }

    console.log('🔄 Reseteando base de datos...');
    
    // Probar conexión
    const isConnected = await testConnection();
    if (!isConnected) {
      console.error('❌ No se pudo conectar a la base de datos');
      process.exit(1);
    }

    // Eliminar todas las tablas
    console.log('🗑️  Eliminando tablas...');
    await sequelize.drop();
    console.log('✅ Tablas eliminadas');

    // Crear tablas nuevamente
    console.log('📋 Recreando tablas...');
    await sequelize.sync();
    console.log('✅ Tablas recreadas');

    console.log('\n🎉 Base de datos reseteada exitosamente!');
    console.log('📊 Estado: Base de datos vacía, lista para configurar');

  } catch (error) {
    console.error('❌ Error reseteando base de datos:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
    console.log('🔌 Conexión cerrada');
  }
};

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  resetDatabase();
}

export default resetDatabase;

