import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import http from 'http';
import authRoutes from './routes/auth.js';
import clubRoutes from './routes/clubs.js';
import leagueRoutes from './routes/leagues.js';
import playerRoutes from './routes/players.js';
import matchRoutes from './routes/matches.js';
import userRoutes from './routes/users.js';
import statsRoutes from './routes/stats.js';
import { initializeDatabase } from './config/database.js';
import { authenticateToken } from './middleware/auth.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Database
await initializeDatabase();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/clubs', authenticateToken, clubRoutes);
app.use('/api/leagues', authenticateToken, leagueRoutes);
app.use('/api/players', authenticateToken, playerRoutes);
app.use('/api/matches', authenticateToken, matchRoutes);
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/stats', authenticateToken, statsRoutes);

// WebSocket Connection
io.on('connection', (socket) => {
  console.log('New WebSocket connection:', socket.id);
  
  socket.on('join-league', (leagueId) => {
    socket.join(`league-${leagueId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('WebSocket disconnected:', socket.id);
  });
});

// Make io accessible to routes
app.locals.io = io;

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ Rocket League Bundesliga Backend läuft auf Port ${PORT}`);
});

export { app, io };
