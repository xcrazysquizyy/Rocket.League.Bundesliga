import express from 'express';
import { getDatabase } from '../config/database.js';
import { requireOwner } from '../middleware/auth.js';

const router = express.Router();

// Alle User abrufen (nur Owner)
router.get('/', requireOwner, async (req, res) => {
  try {
    const db = await getDatabase();
    const users = await db.all('SELECT id, username, email, role, created_at FROM users ORDER BY created_at');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User Details
router.get('/:userId', async (req, res) => {
  try {
    const db = await getDatabase();
    const user = await db.get('SELECT id, username, email, role, avatar_url, bio, created_at FROM users WHERE id = ?', [req.params.userId]);
    if (!user) return res.status(404).json({ error: 'User nicht gefunden' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Profil aktualisieren
router.put('/:userId', async (req, res) => {
  try {
    if (req.user.id !== parseInt(req.params.userId)) {
      return res.status(403).json({ error: 'Nur eigenes Profil bearbeitbar' });
    }
    
    const { bio, avatar_url } = req.body;
    const db = await getDatabase();
    
    await db.run('UPDATE users SET bio = ?, avatar_url = ? WHERE id = ?', [bio, avatar_url, req.params.userId]);
    res.json({ message: 'Profil aktualisiert' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Rolle ändern (nur Owner)
router.post('/:userId/role', requireOwner, async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['user', 'admin', 'owner'].includes(role)) {
      return res.status(400).json({ error: 'Ungültige Rolle' });
    }
    
    const db = await getDatabase();
    await db.run('UPDATE users SET role = ? WHERE id = ?', [role, req.params.userId]);
    res.json({ message: 'Rolle aktualisiert' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
