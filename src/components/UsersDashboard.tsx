import { useState, useEffect } from 'react';
import { UserPlus, Edit2, Trash2, ShieldAlert } from 'lucide-react';
import { UserFormModal } from './UserFormModal';
import { fetchApi } from '../utils/api';

export function UsersDashboard({ currentUser }: { currentUser: any }) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accessDenied, setAccessDenied] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetchApi('/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
        setAccessDenied(false);
      } else {
        const data = await res.json();
        if (res.status === 403 || data.code === 'FORBIDDEN') {
          setAccessDenied(true);
        } else {
          setError(data.error || 'Error al cargar usuarios');
        }
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentUser]);

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este usuario?')) return;
    
    try {
      const res = await fetchApi(`/api/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchUsers();
      } else {
        const data = await res.json();
        alert(data.error || 'Error al eliminar');
      }
    } catch (err) {
      alert('Error de conexión');
    }
  };

  const openEditModal = (user: any) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const canManage = currentUser.permissions?.includes('users.manage');

  if (accessDenied) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] border border-slate-200 text-center">
        <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Acceso Restringido</h2>
        <p className="text-slate-600">No tienes permisos para ver usuarios.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-4 gap-4 flex-shrink-0">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)]">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Active Sessions</p>
          <p className="text-2xl font-bold text-slate-800">1,284</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)]">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Users</p>
          <p className="text-2xl font-bold text-slate-800">{users.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)]">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Admins</p>
          <p className="text-2xl font-bold text-slate-800">{users.filter(u => u.role === 'admin').length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)]">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">DB Queries (PL/pgSQL)</p>
          <p className="text-2xl font-bold text-slate-800">234ms avg</p>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 text-rose-600 p-4 rounded-md mb-6 flex-shrink-0">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] flex-1 overflow-hidden flex flex-col min-h-0">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center flex-shrink-0">
          <h2 className="font-semibold text-slate-700">Manage Users</h2>
          <div className="flex gap-4 items-center">
            <input 
              type="text" 
              placeholder="Search users..." 
              className="text-sm border border-slate-200 rounded-md px-3 py-1.5 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {canManage && (
              <button 
                onClick={openCreateModal}
                className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                + New User
              </button>
            )}
          </div>
        </div>

        <div className="overflow-auto flex-1">
          {loading ? (
            <div className="text-center py-12 text-slate-500">Cargando usuarios...</div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead className="sticky top-0 bg-white shadow-sm z-10">
                <tr className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Full Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 text-slate-500">{u.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{u.name}</td>
                    <td className="px-6 py-4 text-slate-500">{u.email}</td>
                    <td className="px-6 py-4">
                      {u.role === 'admin' ? (
                        <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-bold uppercase">Admin</span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-slate-100 text-slate-600 text-xs font-bold uppercase">User</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {u.active ? (
                        <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>Active
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-slate-400 font-medium">
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div>Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 flex gap-3 text-blue-600 font-medium">
                      {canManage && (
                        <button 
                          onClick={() => openEditModal(u)}
                          className="hover:underline"
                        >
                          Edit
                        </button>
                      )}
                      {canManage && currentUser.id !== u.id && (
                        <button 
                          onClick={() => handleDelete(u.id)}
                          className="hover:underline text-slate-400"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                      No hay usuarios registrados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
      
      {isModalOpen && (
        <UserFormModal 
          user={editingUser} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={() => {
            setIsModalOpen(false);
            fetchUsers();
          }}
        />
      )}
    </>
  );
}
