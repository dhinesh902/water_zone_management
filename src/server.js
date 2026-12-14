import app from './app.js';
import env from './config/env.js';
import { connectDatabase } from './config/database.js';
import db from './database/index.js';
import logger from './utils/logger.js';

const cleanupDuplicateIndexes = async () => {
  const [rows] = await db.sequelize.query(
    `SELECT DISTINCT TABLE_NAME AS tableName, INDEX_NAME AS indexName
     FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE()
       AND INDEX_NAME != 'PRIMARY'
       AND INDEX_NAME REGEXP '_[0-9]+$'`
  );

  for (const { tableName, indexName } of rows) {
    await db.sequelize.query(`ALTER TABLE \`${tableName}\` DROP INDEX \`${indexName}\``);
  }
};

const startServer = async () => {
  try {
    await connectDatabase();

    if (env.nodeEnv === 'development') {
      await cleanupDuplicateIndexes();
      await db.sequelize.sync({ alter: true });
      logger.info('Database models synchronized.');
    }

    const server = app.listen(env.port, () => {
      logger.info(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`Port ${env.port} is already in use.`);
      } else {
        logger.error(`Server error: ${error.message}`);
      }
      process.exit(1);
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
