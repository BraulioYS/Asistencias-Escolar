import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'asistencia_escolar',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'bv465fvhn',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  }
);

export const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a PostgreSQL establecida correctamente.');
    return true;
  } catch (error) {
    console.error('❌ Error conectando a PostgreSQL:', error);
    return false;
  }
};

export const closeConnection = async () => {
  try {
    await sequelize.close();
    console.log('🔌 Conexión a PostgreSQL cerrada.');
  } catch (error) {
    console.error('❌ Error cerrando conexión:', error);
  }
};

export { sequelize };

