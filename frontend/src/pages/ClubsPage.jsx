import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

export default function ClubsPage() {
  const [clubs, setClubs] = useState([]);
  const [leagues, setLeagues] = useState([]);
  const [selectedLeague, setSelectedLeague] = useState(null);
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);

  const isOwner = user?.role === 'owner';

  useEffect(() => {
    const loadData = async () => {
      try {
        // Ligen laden
        const leaguesRes = await api.get('/leagues');
        setLeagues(leaguesRes.data);
        if (leaguesRes.data.length > 0) {
          setSelectedLeague(leaguesRes.data[0].id);
        }
      } catch (err) {
        console.error('Fehler beim Laden:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (selectedLeague) {
      loadClubs();
    }
  }, [selectedLeague]);

  const loadClubs = async () => {
    try {
      const res = await api.get(`/clubs/league/${selectedLeague}`);
      setClubs(res.data);
    } catch (err) {
      console.error('Fehler beim Laden der Clubs:', err);
    }
  };

  if (loading) return <div className="text-center py-12">Lädt...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold">Vereine</h1>

      <div className="card">
        <label className="block text-sm font-medium mb-2">Liga wählen</label>
        <select
          value={selectedLeague || ''}
          onChange={(e) => setSelectedLeague(parseInt(e.target.value))}
          className="input"
        >
          {leagues.map((league) => (
            <option key={league.id} value={league.id}>
              {league.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clubs.length === 0 ? (
          <div className="card col-span-full text-center py-12">
            <p className="text-slate-400">Noch keine Vereine in dieser Liga</p>
          </div>
        ) : (
          clubs.map((club) => (
            <div key={club.id} className="card">
              <h3 className="text-xl font-bold mb-2">{club.name}</h3>
              <p className="text-slate-400 mb-4">{club.description}</p>
              <div className="flex gap-2">
                <button className="btn-secondary text-sm">Details</button>
                {isOwner && <button className="btn-danger text-sm">Löschen</button>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
