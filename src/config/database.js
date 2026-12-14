import { Sequelize } from 'sequelize';
import env from './env.js';
import dbConfig from './config.cjs';
import logger from '../utils/logger.js';

const currentConfig = dbConfig[env.nodeEnv] || dbConfig.development;

export const sequelize = new Sequelize(
  currentConfig.database,
  currentConfig.username,
  currentConfig.password,
  {
    host: currentConfig.host,
    port: currentConfig.port,
    dialect: currentConfig.dialect,
    logging: currentConfig.logging ? (msg) => logger.debug(msg) : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

export const connectDatabase = async () => {
  await sequelize.authenticate();
  logger.info('MySQL database connection established.');
};
