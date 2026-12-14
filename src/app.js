import express from 'express';
import path from 'node:path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import env from './config/env.js';
import routes from './routes/index.js';
import notFoundMiddleware from './middlewares/notFound.middleware.js';
import errorMiddleware from './middlewares/error.middleware.js';

const app = express();

// Security & HTTP middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.resolve('uploads')));

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// API routes
app.use('/api', routes);

// 404 & global error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
