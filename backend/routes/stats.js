import express from 'express';
import { getDatabase } from '../config/database.js';

const router = express.Router();

// Spieler-Statistiken
router.get('/player/:playerId', async (req, res) => {
  try {
    const db = await getDatabase();
    const player = await db.get(
      'SELECT goals, assists, wins, losses, elo_rating, market_value FROM players WHERE id = ?',
      [req.params.playerId]
    );
    if (!player) return res.status(404).json({ error: 'Spieler nicht gefunden' });
    res.json(player);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Top Scorer
router.get('/league/:leagueId/top-scorers', async (req, res) => {
  try {
    const db = await getDatabase();
    const topScorers = await db.all(
      `SELECT p.id, p.username, p.goals, p.assists, p.elo_rating, c.name as club_name
       FROM players p
       JOIN clubs c ON p.club_id = c.id
       WHERE c.league_id = ?
       ORDER BY p.goals DESC
       LIMIT 10`,
      [req.params.leagueId]
    );
    res.json(topScorers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ELO Rankings
router.get('/league/:leagueId/elo-rankings', async (req, res) => {
  try {
    const db = await getDatabase();
    const rankings = await db.all(
      `SELECT p.id, p.username, p.elo_rating, c.name as club_name
       FROM players p
       JOIN clubs c ON p.club_id = c.id
       WHERE c.league_id = ?
       ORDER BY p.elo_rating DESC
       LIMIT 20`,
      [req.params.leagueId]
    );
    res.json(rankings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
