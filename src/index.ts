import express from 'express';
import cors from 'cors';
import { config } from './config';
import authRoutes from './routes/authRoutes';
import teamRoutes from './routes/teamRoutes';
import tournamentRoutes from './routes/tournamentRoutes';
import tournamentCategoryRoutes from './routes/tournamentCategoryRoutes';
import matchRoutes from './routes/matchRoutes';
import registrationRoutes from './routes/registrationRoutes';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());



// Routes
app.use('/api/auth', authRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/tournament-categories', tournamentCategoryRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/registrations', registrationRoutes);

// 404 handler for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handling
app.use(errorHandler);

// Start server
const port = config.port;
app.listen(port, () => {
  console.log(`🚀 Server is running on port ${port}`);
 
}).on('error', (error) => {
  console.error('❌ Failed to start server:', error.message);
  process.exit(1);
}); 