import express from 'express';
import { getDatabase } from '../config/database.js';
import { requireOwner } from '../middleware/auth.js';

const router = express.Router();

// Alle Clubs einer Liga abrufen
router.get('/league/:leagueId', async (req, res) => {
  try {
    const db = await getDatabase();
    const clubs = await db.all(
      'SELECT * FROM clubs WHERE league_id = ? ORDER BY name',
      [req.params.leagueId]
    );
    res.json(clubs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Club Details
router.get('/:clubId', async (req, res) => {
  try {
    const db = await getDatabase();
    const club = await db.get('SELECT * FROM clubs WHERE id = ?', [req.params.clubId]);
    if (!club) return res.status(404).json({ error: 'Club nicht gefunden' });
    res.json(club);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Club erstellen (nur Owner)
router.post('/', requireOwner, async (req, res) => {
  try {
    const { name, league_id, description, logo_url, budget } = req.body;
    
    if (!name || !league_id) {
      return res.status(400).json({ error: 'Name und Liga erforderlich' });
    }
    
    const db = await getDatabase();
    const result = await db.run(
      'INSERT INTO clubs (name, league_id, owner_id, description, logo_url, budget) VALUES (?, ?, ?, ?, ?, ?)',
      [name, league_id, req.user.id, description || null, logo_url || null, budget || 0]
    );
    
    res.status(201).json({
      message: 'Club erstellt',
      club: { id: result.lastID, name, league_id, owner_id: req.user.id }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Club aktualisieren (nur Owner)
router.put('/:clubId', requireOwner, async (req, res) => {
  try {
    const { name, description, logo_url, budget } = req.body;
    const db = await getDatabase();
    
    await db.run(
      'UPDATE clubs SET name = ?, description = ?, logo_url = ?, budget = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, description, logo_url, budget, req.params.clubId]
    );
    
    res.json({ message: 'Club aktualisiert' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Club löschen (nur Owner)
router.delete('/:clubId', requireOwner, async (req, res) => {
  try {
    const db = await getDatabase();
    await db.run('DELETE FROM clubs WHERE id = ?', [req.params.clubId]);
    res.json({ message: 'Club gelöscht' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
