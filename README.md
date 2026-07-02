# Rocket League Bundesliga WebApp

Eine professionelle Webanwendung zur Verwaltung von Rocket League Ligen, ähnlich der echten Fußball-Bundesliga.

## Features

### Authentifizierung & Benutzerkonten
- ✅ Registrierung mit Username, Email und Passwort
- ✅ Login-System mit JWT-Token
- ✅ Benutzerprofil-Verwaltung
- ✅ Rollen-System (User, Owner, Admin)
- ✅ Owner-Account mit vollständigen Verwaltungsrechten

### Ligen-Management
- ✅ Mehrere Ligen gleichzeitig verwalten
- ✅ Ligen erstellen, bearbeiten, löschen
- ✅ Saisonverwaltung
- ✅ Saison zurücksetzen

### Clubs & Spieler
- ✅ Vereine erstellen, bearbeiten, löschen
- ✅ Spieler den Vereinen zuweisen
- ✅ Spielerprofile mit Statistiken
- ✅ Automatische Marktwertberechnung

### Spiele & Ergebnisse
- ✅ Spielplan erstellen (Grundgerüst)
- ✅ Ergebnisse eintragen
- ✅ Live-Spielstände über WebSockets
- ✅ Automatische Tabellenaktualisierung

### Statistiken
- ✅ Spielerstatistiken (Tore, Assists, Siege)
- ✅ ELO-Rating System
- ✅ Top-Scorer Listen
- ✅ ELO-Rankings

### Transfermarkt
- ✅ Spielertransfers verwalten
- ✅ Marktwert-Tracking

### Admin-Features (nur Owner)
- ✅ Owner-Dashboard
- ✅ Rollen vergeben
- ✅ Anti-Cheat-Logsystem

## Tech Stack

- **Frontend**: React 18, React Router, Tailwind CSS, Zustand
- **Backend**: Node.js, Express.js
- **Datenbank**: SQLite
- **Authentifizierung**: JWT + bcrypt
- **Real-Time**: Socket.io
- **Optional**: Discord Bot Integration

## Installation

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Bearbeite .env mit deinen Konfigurationen
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Die App wird dann unter `http://localhost:3000` erreichbar sein.

## Projekt-Struktur

```
Rocket.League.Bundesliga/
├── backend/
│   ├── config/          # Datenbank-Konfiguration
│   ├── middleware/      # Auth-Middleware
│   ├── routes/          # API-Endpoints
│   ├── server.js        # Haupt-Server
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/  # React-Komponenten
│   │   ├── pages/       # Page-Komponenten
│   │   ├── services/    # API-Services
│   │   ├── store/       # Zustand Store
│   │   └── App.jsx
│   └── vite.config.js
└── README.md
```

## API Endpoints

### Authentifizierung
- `POST /api/auth/register` - Registrierung
- `POST /api/auth/login` - Login

### Ligen
- `GET /api/leagues` - Alle Ligen
- `GET /api/leagues/:id` - Liga Details
- `POST /api/leagues` - Liga erstellen (nur Owner)
- `PUT /api/leagues/:id` - Liga bearbeiten (nur Owner)
- `DELETE /api/leagues/:id` - Liga löschen (nur Owner)
- `POST /api/leagues/:id/reset-season` - Saison zurücksetzen

### Vereine
- `GET /api/clubs/league/:leagueId` - Clubs einer Liga
- `GET /api/clubs/:id` - Club Details
- `POST /api/clubs` - Club erstellen (nur Owner)
- `PUT /api/clubs/:id` - Club bearbeiten (nur Owner)
- `DELETE /api/clubs/:id` - Club löschen (nur Owner)

### Spieler
- `GET /api/players/club/:clubId` - Spieler eines Clubs
- `GET /api/players/:id` - Spieler Details
- `POST /api/players` - Spieler erstellen (nur Owner)
- `PUT /api/players/:id` - Spieler bearbeiten (nur Owner)
- `POST /api/players/:id/assign-club` - Spieler zu Club zuweisen

### Spiele
- `GET /api/matches/league/:leagueId` - Spiele einer Liga
- `POST /api/matches` - Spiel erstellen (nur Owner)
- `POST /api/matches/:id/result` - Ergebnis eintragen (nur Owner)

### Statistiken
- `GET /api/stats/player/:playerId` - Spieler Stats
- `GET /api/stats/league/:leagueId/top-scorers` - Top Scorer
- `GET /api/stats/league/:leagueId/elo-rankings` - ELO Rankings

### Benutzerverwaltung
- `GET /api/users` - Alle User (nur Owner)
- `GET /api/users/:id` - User Details
- `PUT /api/users/:id` - Profil aktualisieren
- `POST /api/users/:id/role` - Rolle ändern (nur Owner)

## Nächste Schritte

- [ ] Discord Bot Integration
- [ ] Vollständige Frontend-Implementierung aller Pages
- [ ] WebSocket Live-Updates
- [ ] Admin Panel Erwiterung
- [ ] Tests (Unit + Integration)
- [ ] Deployment Konfiguration (Docker)

## License

MIT
