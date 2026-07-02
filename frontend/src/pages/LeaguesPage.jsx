import { useState } from 'react';
import { useAuthStore } from '../store/authStore';

export default function LeaguesPage() {
  const [leagues, setLeagues] = useState([]);
  const { user } = useAuthStore();
  const [showForm, setShowForm] = useState(false);

  const isOwner = user?.role === 'owner';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">Ligen</h1>
        {isOwner && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? 'Abbrechen' : '+ Neue Liga'}
          </button>
        )}
      </div>

      {showForm && isOwner && (
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">Neue Liga erstellen</h2>
          {/* Form wird später implementiert */}
          <p className="text-slate-400">Formular kommt bald...</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {leagues.length === 0 ? (
          <div className="card col-span-full text-center py-12">
            <p className="text-slate-400">Noch keine Ligen vorhanden</p>
          </div>
        ) : (
          leagues.map((league) => (
            <div key={league.id} className="card">
              <h3 className="text-xl font-bold mb-2">{league.name}</h3>
              <p className="text-slate-400 mb-4">Saison {league.season}</p>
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
