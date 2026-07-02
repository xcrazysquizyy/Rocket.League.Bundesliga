import { useEffect, useState } from 'react';
import api from '../services/api';
import { BarChart3, Users, Trophy, Activity } from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalLeagues: 0,
    totalClubs: 0,
    totalPlayers: 0,
    totalMatches: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        // Hier würden die echten Daten geladen
        setStats({
          totalLeagues: 5,
          totalClubs: 32,
          totalPlayers: 256,
          totalMatches: 120,
        });
      } catch (err) {
        console.error('Fehler beim Laden der Statistiken:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const StatCard = ({ icon: Icon, label, value }) => (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400 text-sm mb-1">{label}</p>
          <p className="text-4xl font-bold">{value}</p>
        </div>
        <div className="p-3 bg-blue-600 rounded-lg">
          <Icon size={32} />
        </div>
      </div>
    </div>
  );

  if (loading) return <div className="text-center py-12">Lädt...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Trophy} label="Ligen" value={stats.totalLeagues} />
        <StatCard icon={Users} label="Vereine" value={stats.totalClubs} />
        <StatCard icon={BarChart3} label="Spieler" value={stats.totalPlayers} />
        <StatCard icon={Activity} label="Spiele" value={stats.totalMatches} />
      </div>

      <div className="card">
        <h2 className="text-2xl font-bold mb-4">Willkommen zur Rocket League Bundesliga!</h2>
        <p className="text-slate-300">
          Dies ist dein Control Center für alle Ligaverwaltung, Spielerverwaltung und Live-Spielstände.
        </p>
      </div>
    </div>
  );
}
