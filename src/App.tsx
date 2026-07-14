/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Users, LogOut, ShieldAlert, CheckCircle2, XCircle, Database, Settings } from 'lucide-react';
import { LoginForm } from './components/LoginForm';
import { UsersDashboard } from './components/UsersDashboard';
import { RolesDashboard } from './components/RolesDashboard';
import { EditProfileModal } from './components/EditProfileModal';
import { fetchApi } from './utils/api';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'users' | 'roles'>('users');
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (!user) return;
    
    const intervalMs = parseInt(import.meta.env.VITE_SESSION_REFRESH_INTERVAL_MS || '30000', 10);
    
    const interval = setInterval(async () => {
      try {
        const res = await fetchApi('/api/auth/refresh', { method: 'POST' });
        if (!res.ok) {
          // If refresh fails, session is expired or invalid on this device
          setUser(null);
        }
      } catch (err) {
        console.error('Refresh error', err);
      }
    }, intervalMs);
    
    return () => clearInterval(interval);
  }, [user]);

  const checkAuth = async () => {
    try {
      const res = await fetchApi('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Error checking auth', error);
      setDbError('No se pudo conectar al servidor. Asegúrate de configurar DATABASE_URL y ejecutar el setup.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetchApi('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  const initDb = async () => {
    try {
      const res = await fetchApi('/api/setup', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        setDbError(null);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      alert('Error inicializando BD');
    }
  };

  if (loading) return <div className="h-screen w-full flex items-center justify-center bg-slate-50 text-slate-500">Cargando...</div>;

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {user && (
        <aside className="w-64 bg-gradient-to-b from-slate-800 to-slate-900 text-slate-300 flex flex-col flex-shrink-0">
          <div className="p-6 border-b border-slate-700/50 flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-white">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <span className="text-white font-semibold text-lg tracking-tight">Admin Pro</span>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-2">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 mb-4">Administration</div>
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); setCurrentView('users'); }}
              className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${currentView === 'users' ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' : 'hover:bg-slate-800'}`}
            >
              <Users className="w-4 h-4" />
              <span className="font-medium">User Manager</span>
            </a>
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); setCurrentView('roles'); }}
              className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${currentView === 'roles' ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' : 'hover:bg-slate-800'}`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Roles & Permissions</span>
            </a>
            <a href="#" className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-md transition-colors">
              <Database className="w-4 h-4" />
              <span>DB Logs (PL/pgSQL)</span>
            </a>
          </nav>
          <div className="p-4 mt-auto border-t border-slate-700/50 bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-600 border border-slate-500 flex items-center justify-center text-white font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
              </div>
              <button onClick={() => setShowProfileModal(true)} className="text-slate-400 hover:text-white transition-colors" title="Editar Perfil">
                <Settings className="w-4 h-4" />
              </button>
              <button onClick={handleLogout} className="text-slate-400 hover:text-white transition-colors" title="Cerrar sesión">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </aside>
      )}

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm flex-shrink-0">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-slate-800">User Control Panel</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">System: Healthy</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              POSTGRES CONNECTED
            </div>
            {!user && (
              <button 
                onClick={initDb}
                className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                Setup DB
              </button>
            )}
          </div>
        </header>

        <div className="p-8 flex-1 flex flex-col gap-6 overflow-hidden overflow-y-auto">
          {dbError && !user && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6 flex items-start space-x-2">
              <XCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Error de conexión</p>
                <p className="text-sm">{dbError}</p>
              </div>
            </div>
          )}

          {!user ? (
            <div className="max-w-md mx-auto mt-12 w-full">
              <LoginForm onLogin={(userData) => setUser(userData)} />
            </div>
          ) : (
            currentView === 'users' ? <UsersDashboard currentUser={user} /> : <RolesDashboard currentUser={user} />
          )}
        </div>
      </main>

      {showProfileModal && user && (
        <EditProfileModal
          user={user}
          onClose={() => setShowProfileModal(false)}
          onSuccess={(updatedUser) => {
            setUser(updatedUser);
            setShowProfileModal(false);
          }}
        />
      )}
    </div>
  );
}
