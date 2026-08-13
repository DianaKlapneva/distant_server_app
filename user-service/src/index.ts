
import 'reflect-metadata';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { AppDataSource } from './data-source';
import routes from './routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;


app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    service: 'user-service', 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    port: PORT
  });
});


app.use('/api/v1/users', routes);


app.use((req: Request, res: Response) => {
  res.status(404).json({
    statusCode: 404,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.url} not found`
    }
  });
});


app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.stack);
  res.status(500).json({ 
    statusCode: 500,
    error: { code: 'INTERNAL_SERVER_ERROR', message: 'Something went wrong!' }
  });
});


AppDataSource.initialize()
  .then(() => {
    console.log('User Service Data Source initialized!');
    app.listen(PORT, () => {
      
      console.log(`User Service running on http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/health`);
      console.log(`API: http://localhost:${PORT}/api/v1/users`);
      
    });
  })
  .catch((error) => {
    console.error(' User Service initialization error:', error);
    process.exit(1);
  });

export default app;