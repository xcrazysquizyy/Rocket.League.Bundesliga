import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '../data/rlb.db');

let db = null;

export async function getDatabase() {
  if (db) return db;
  
  db = await open({
    filename: DB_PATH,
    driver: sqlite3.Database
  });
  
  await db.exec('PRAGMA foreign_keys = ON');
  return db;
}

export async function initializeDatabase() {
  const database = await getDatabase();
  
  // Users Table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user' CHECK(role IN ('user', 'owner', 'admin')),
      avatar_url TEXT,
      bio TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // Leagues Table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS leagues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      owner_id INTEGER NOT NULL,
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'archived')),
      season INTEGER DEFAULT 2026,
      logo_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  
  // Clubs Table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS clubs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      league_id INTEGER NOT NULL,
      owner_id INTEGER NOT NULL,
      logo_url TEXT,
      description TEXT,
      budget REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(league_id) REFERENCES leagues(id) ON DELETE CASCADE,
      FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(name, league_id)
    )
  `);
  
  // Players Table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      club_id INTEGER NOT NULL,
      user_id INTEGER,
      position TEXT,
      jersey_number INTEGER,
      market_value REAL DEFAULT 0,
      elo_rating REAL DEFAULT 1000,
      goals INTEGER DEFAULT 0,
      assists INTEGER DEFAULT 0,
      wins INTEGER DEFAULT 0,
      losses INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'injured', 'loaned', 'transferred')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(club_id) REFERENCES clubs(id) ON DELETE CASCADE,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);
  
  // Matches Table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      league_id INTEGER NOT NULL,
      home_club_id INTEGER NOT NULL,
      away_club_id INTEGER NOT NULL,
      home_goals INTEGER,
      away_goals INTEGER,
      status TEXT DEFAULT 'scheduled' CHECK(status IN ('scheduled', 'live', 'finished', 'cancelled')),
      scheduled_date DATETIME,
      started_at DATETIME,
      ended_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(league_id) REFERENCES leagues(id) ON DELETE CASCADE,
      FOREIGN KEY(home_club_id) REFERENCES clubs(id) ON DELETE CASCADE,
      FOREIGN KEY(away_club_id) REFERENCES clubs(id) ON DELETE CASCADE
    )
  `);
  
  // Match Events (Goals, Assists, etc.)
  await database.exec(`
    CREATE TABLE IF NOT EXISTS match_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER NOT NULL,
      player_id INTEGER NOT NULL,
      event_type TEXT NOT NULL CHECK(event_type IN ('goal', 'assist', 'save')),
      minute INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(match_id) REFERENCES matches(id) ON DELETE CASCADE,
      FOREIGN KEY(player_id) REFERENCES players(id) ON DELETE CASCADE
    )
  `);
  
  // League Standings Table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS standings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      league_id INTEGER NOT NULL,
      club_id INTEGER NOT NULL,
      games_played INTEGER DEFAULT 0,
      wins INTEGER DEFAULT 0,
      losses INTEGER DEFAULT 0,
      draws INTEGER DEFAULT 0,
      goals_for INTEGER DEFAULT 0,
      goals_against INTEGER DEFAULT 0,
      points INTEGER DEFAULT 0,
      position INTEGER,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(league_id) REFERENCES leagues(id) ON DELETE CASCADE,
      FOREIGN KEY(club_id) REFERENCES clubs(id) ON DELETE CASCADE,
      UNIQUE(league_id, club_id)
    )
  `);
  
  // Transfers Table
  await database.exec(`
    CREATE TABLE IF NOT EXISTS transfers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER NOT NULL,
      from_club_id INTEGER NOT NULL,
      to_club_id INTEGER NOT NULL,
      transfer_fee REAL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'completed')),
      requested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(player_id) REFERENCES players(id) ON DELETE CASCADE,
      FOREIGN KEY(from_club_id) REFERENCES clubs(id) ON DELETE CASCADE,
      FOREIGN KEY(to_club_id) REFERENCES clubs(id) ON DELETE CASCADE
    )
  `);
  
  // Anti-Cheat Logs
  await database.exec(`
    CREATE TABLE IF NOT EXISTS cheat_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      suspicious_data TEXT,
      severity TEXT DEFAULT 'info' CHECK(severity IN ('info', 'warning', 'critical')),
      investigated BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  
  console.log('✅ Datenbank initialisiert');
}
