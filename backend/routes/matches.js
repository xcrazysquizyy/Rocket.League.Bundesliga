import express from 'express';
import { getDatabase } from '../config/database.js';
import { requireOwner } from '../middleware/auth.js';

const router = express.Router();

// Spiele einer Liga
router.get('/league/:leagueId', async (req, res) => {
  try {
    const db = await getDatabase();
    const matches = await db.all(
      `SELECT m.*, 
              hc.name as home_club_name, hc.logo_url as home_logo,
              ac.name as away_club_name, ac.logo_url as away_logo
       FROM matches m
       JOIN clubs hc ON m.home_club_id = hc.id
       JOIN clubs ac ON m.away_club_id = ac.id
       WHERE m.league_id = ?
       ORDER BY m.scheduled_date DESC`,
      [req.params.leagueId]
    );
    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Spiel erstellen
router.post('/', requireOwner, async (req, res) => {
  try {
    const { league_id, home_club_id, away_club_id, scheduled_date } = req.body;
    
    if (!league_id || !home_club_id || !away_club_id) {
      return res.status(400).json({ error: 'Alle Felder erforderlich' });
    }
    
    const db = await getDatabase();
    const result = await db.run(
      'INSERT INTO matches (league_id, home_club_id, away_club_id, scheduled_date, status) VALUES (?, ?, ?, ?, ?)',
      [league_id, home_club_id, away_club_id, scheduled_date || null, 'scheduled']
    );
    
    res.status(201).json({
      message: 'Spiel erstellt',
      match: { id: result.lastID }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ergebnis eintragen
router.post('/:matchId/result', requireOwner, async (req, res) => {
  try {
    const { home_goals, away_goals } = req.body;
    const db = await getDatabase();
    
    // Spiel aktualisieren
    await db.run(
      'UPDATE matches SET home_goals = ?, away_goals = ?, status = ?, ended_at = CURRENT_TIMESTAMP WHERE id = ?',
      [home_goals, away_goals, 'finished', req.matchId]
    );
    
    // Standings aktualisieren
    const match = await db.get('SELECT * FROM matches WHERE id = ?', [req.params.matchId]);
    
    if (home_goals > away_goals) {
      // Home gewinnt
      await db.run(
        `UPDATE standings SET wins = wins + 1, points = points + 3, games_played = games_played + 1, 
         goals_for = goals_for + ?, goals_against = goals_against + ? WHERE club_id = ? AND league_id = ?`,
        [home_goals, away_goals, match.home_club_id, match.league_id]
      );
      await db.run(
        `UPDATE standings SET losses = losses + 1, games_played = games_played + 1, 
         goals_for = goals_for + ?, goals_against = goals_against + ? WHERE club_id = ? AND league_id = ?`,
        [away_goals, home_goals, match.away_club_id, match.league_id]
      );
    } else if (away_goals > home_goals) {
      // Away gewinnt
      await db.run(
        `UPDATE standings SET wins = wins + 1, points = points + 3, games_played = games_played + 1, 
         goals_for = goals_for + ?, goals_against = goals_against + ? WHERE club_id = ? AND league_id = ?`,
        [away_goals, home_goals, match.away_club_id, match.league_id]
      );
      await db.run(
        `UPDATE standings SET losses = losses + 1, games_played = games_played + 1, 
         goals_for = goals_for + ?, goals_against = goals_against + ? WHERE club_id = ? AND league_id = ?`,
        [home_goals, away_goals, match.home_club_id, match.league_id]
      );
    } else {
      // Unentschieden
      await db.run(
        `UPDATE standings SET draws = draws + 1, points = points + 1, games_played = games_played + 1, 
         goals_for = goals_for + ?, goals_against = goals_against + ? WHERE club_id = ? AND league_id = ?`,
        [home_goals, away_goals, match.home_club_id, match.league_id]
      );
      await db.run(
        `UPDATE standings SET draws = draws + 1, points = points + 1, games_played = games_played + 1, 
         goals_for = goals_for + ?, goals_against = goals_against + ? WHERE club_id = ? AND league_id = ?`,
        [away_goals, home_goals, match.away_club_id, match.league_id]
      );
    }
    
    // Standings sortieren
    const clubs = await db.all(
      'SELECT id FROM standings WHERE league_id = ? ORDER BY points DESC, (goals_for - goals_against) DESC',
      [match.league_id]
    );
    
    for (let i = 0; i < clubs.length; i++) {
      await db.run('UPDATE standings SET position = ? WHERE league_id = ? AND club_id = ?', 
        [i + 1, match.league_id, clubs[i].id]);
    }
    
    res.json({ message: 'Ergebnis eingetragen' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
