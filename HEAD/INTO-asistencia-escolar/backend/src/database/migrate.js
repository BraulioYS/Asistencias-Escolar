import { sequelize, testConnection } from './connection.js';
import '../models/index.js';

const migrateDatabase = async () => {
  try {
    console.log('🔄 Iniciando migración de base de datos...');
    
    // Probar conexión
    const isConnected = await testConnection();
    if (!isConnected) {
      console.error('❌ No se pudo conectar a la base de datos');
      process.exit(1);
    }

    // Sincronizar modelos (alter: true para migraciones)
    console.log('📋 Aplicando migraciones...');
    await sequelize.sync({ alter: true });
    console.log('✅ Migraciones aplicadas exitosamente');

    console.log('\n🎉 Base de datos migrada correctamente!');
    console.log('📊 Estructura actualizada');

  } catch (error) {
    console.error('❌ Error durante la migración:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
    console.log('🔌 Conexión cerrada');
  }
};

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateDatabase();
}

export default migrateDatabase;

