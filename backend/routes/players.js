import express from 'express';
import { getDatabase } from '../config/database.js';
import { requireOwner } from '../middleware/auth.js';

const router = express.Router();

// Spieler eines Clubs
router.get('/club/:clubId', async (req, res) => {
  try {
    const db = await getDatabase();
    const players = await db.all(
      'SELECT * FROM players WHERE club_id = ? ORDER BY jersey_number',
      [req.params.clubId]
    );
    res.json(players);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Spieler Details
router.get('/:playerId', async (req, res) => {
  try {
    const db = await getDatabase();
    const player = await db.get('SELECT * FROM players WHERE id = ?', [req.params.playerId]);
    if (!player) return res.status(404).json({ error: 'Spieler nicht gefunden' });
    res.json(player);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Spieler erstellen
router.post('/', requireOwner, async (req, res) => {
  try {
    const { username, club_id, position, jersey_number, user_id } = req.body;
    
    if (!username || !club_id) {
      return res.status(400).json({ error: 'Username und Club erforderlich' });
    }
    
    const db = await getDatabase();
    const result = await db.run(
      'INSERT INTO players (username, club_id, position, jersey_number, user_id, elo_rating, market_value) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [username, club_id, position || null, jersey_number || null, user_id || null, 1000, 0]
    );
    
    res.status(201).json({
      message: 'Spieler erstellt',
      player: { id: result.lastID, username, club_id }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Spieler aktualisieren
router.put('/:playerId', requireOwner, async (req, res) => {
  try {
    const { position, jersey_number, status, market_value } = req.body;
    const db = await getDatabase();
    
    await db.run(
      'UPDATE players SET position = ?, jersey_number = ?, status = ?, market_value = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [position, jersey_number, status, market_value, req.params.playerId]
    );
    
    res.json({ message: 'Spieler aktualisiert' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Spieler zu Club zuweisen
router.post('/:playerId/assign-club', requireOwner, async (req, res) => {
  try {
    const { club_id } = req.body;
    if (!club_id) return res.status(400).json({ error: 'Club erforderlich' });
    
    const db = await getDatabase();
    await db.run('UPDATE players SET club_id = ? WHERE id = ?', [club_id, req.params.playerId]);
    res.json({ message: 'Spieler zum Club hinzugefügt' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
