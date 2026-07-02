import express from 'express';
import { getDatabase } from '../config/database.js';
import { requireOwner } from '../middleware/auth.js';

const router = express.Router();

// Alle Ligen abrufen
router.get('/', async (req, res) => {
  try {
    const db = await getDatabase();
    const leagues = await db.all('SELECT * FROM leagues WHERE status = "active" ORDER BY name');
    res.json(leagues);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Liga Details mit Standings
router.get('/:leagueId', async (req, res) => {
  try {
    const db = await getDatabase();
    const league = await db.get('SELECT * FROM leagues WHERE id = ?', [req.params.leagueId]);
    
    if (!league) return res.status(404).json({ error: 'Liga nicht gefunden' });
    
    const standings = await db.all(
      `SELECT s.*, c.name as club_name, c.logo_url 
       FROM standings s 
       JOIN clubs c ON s.club_id = c.id 
       WHERE s.league_id = ? 
       ORDER BY s.position`,
      [req.params.leagueId]
    );
    
    res.json({ ...league, standings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Liga erstellen (nur Owner)
router.post('/', requireOwner, async (req, res) => {
  try {
    const { name, description, season, logo_url } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Liga-Name erforderlich' });
    }
    
    const db = await getDatabase();
    const result = await db.run(
      'INSERT INTO leagues (name, description, owner_id, season, logo_url) VALUES (?, ?, ?, ?, ?)',
      [name, description || null, req.user.id, season || 2026, logo_url || null]
    );
    
    res.status(201).json({
      message: 'Liga erstellt',
      league: { id: result.lastID, name, season }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Liga aktualisieren (nur Owner)
router.put('/:leagueId', requireOwner, async (req, res) => {
  try {
    const { name, description, season, status } = req.body;
    const db = await getDatabase();
    
    await db.run(
      'UPDATE leagues SET name = ?, description = ?, season = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, description, season, status, req.params.leagueId]
    );
    
    res.json({ message: 'Liga aktualisiert' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Liga löschen (nur Owner)
router.delete('/:leagueId', requireOwner, async (req, res) => {
  try {
    const db = await getDatabase();
    await db.run('DELETE FROM leagues WHERE id = ?', [req.params.leagueId]);
    res.json({ message: 'Liga gelöscht' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Saison zurücksetzen (nur Owner)
router.post('/:leagueId/reset-season', requireOwner, async (req, res) => {
  try {
    const db = await getDatabase();
    
    // Reset Standings
    await db.run(
      `UPDATE standings SET games_played = 0, wins = 0, losses = 0, draws = 0, 
       goals_for = 0, goals_against = 0, points = 0, position = NULL 
       WHERE league_id = ?`,
      [req.params.leagueId]
    );
    
    // Reset Player Stats
    await db.run(
      `UPDATE players SET goals = 0, assists = 0, wins = 0, losses = 0, elo_rating = 1000 
       WHERE club_id IN (SELECT id FROM clubs WHERE league_id = ?)`,
      [req.params.leagueId]
    );
    
    res.json({ message: 'Saison zurückgesetzt' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
