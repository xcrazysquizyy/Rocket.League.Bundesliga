import { Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Menu, LogOut, User, BarChart3 } from 'lucide-react';
import { useState } from 'react';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-900">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-800 border-r border-slate-700 transition-all duration-300`}>
        <div className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <BarChart3 size={24} className="text-white" />
          </div>
          {sidebarOpen && <span className="font-bold text-xl">RL Bundesliga</span>}
        </div>

        <nav className="mt-8 space-y-2 px-2">
          {[
            { label: 'Dashboard', path: '/' },
            { label: 'Ligen', path: '/leagues' },
            { label: 'Vereine', path: '/clubs' },
            { label: 'Spieler', path: '/players' },
            { label: 'Spiele', path: '/matches' },
            { label: 'Tabellen', path: '/standings' },
            { label: 'Transfermarkt', path: '/transfers' },
            ...(user?.role === 'owner' ? [{ label: 'Admin', path: '/admin' }] : []),
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="w-full text-left px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors"
            >
              {sidebarOpen ? item.label : item.label.charAt(0)}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu size={24} />
          </button>

          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">{user?.username}</span>
            <button
              onClick={() => navigate('/profile')}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <User size={20} />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
