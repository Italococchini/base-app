import { useState, useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';
import { fetchApi } from '../utils/api';
import { RoleFormModal } from './RoleFormModal';

export function RolesDashboard({ currentUser }: { currentUser: any }) {
  const [roles, setRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accessDenied, setAccessDenied] = useState(false);
  const [editingRole, setEditingRole] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetchApi('/api/roles');
      if (res.ok) {
        const data = await res.json();
        setRoles(data.roles);
        setPermissions(data.permissions);
        setAccessDenied(false);
      } else {
        const data = await res.json();
        if (res.status === 403 || data.code === 'FORBIDDEN') {
          setAccessDenied(true);
        } else {
          setError(data.error || 'Error al cargar roles');
        }
      }
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, [currentUser]);

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este rol?')) return;
    
    try {
      const res = await fetchApi(`/api/roles/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchRoles();
      } else {
        const data = await res.json();
        alert(data.error || 'Error al eliminar rol');
      }
    } catch (err) {
      alert('Error de conexión');
    }
  };

  const openEditModal = (role: any) => {
    setEditingRole(role);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingRole(null);
    setIsModalOpen(true);
  };

  const canManage = currentUser?.permissions?.includes('roles.manage');

  if (accessDenied) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] border border-slate-200 text-center">
        <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Acceso Restringido</h2>
        <p className="text-slate-600">No tienes permisos para ver roles y permisos.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-4 gap-4 flex-shrink-0">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)]">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Roles</p>
          <p className="text-2xl font-bold text-slate-800">{roles.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)]">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Permissions</p>
          <p className="text-2xl font-bold text-slate-800">{permissions.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] col-span-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">System Security</p>
          <p className="text-sm font-medium text-slate-600 mt-1">RBAC (Role-Based Access Control) active and enforced.</p>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 text-rose-600 p-4 rounded-md mb-6 flex-shrink-0">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] flex-1 overflow-hidden flex flex-col min-h-0 mt-6">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center flex-shrink-0">
          <h2 className="font-semibold text-slate-700 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-slate-500" />
            Manage Roles & Permissions
          </h2>
          <div className="flex gap-4 items-center">
            <input 
              type="text" 
              placeholder="Search roles..." 
              className="text-sm border border-slate-200 rounded-md px-3 py-1.5 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {canManage && (
              <button 
                onClick={openCreateModal}
                className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                + New Role
              </button>
            )}
          </div>
        </div>

        <div className="overflow-auto flex-1">
          {loading ? (
            <div className="text-center py-12 text-slate-500">Cargando roles...</div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead className="sticky top-0 bg-white shadow-sm z-10">
                <tr className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Permissions</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-50">
                {roles.map((role) => (
                  <tr key={role.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 text-slate-500">{role.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{role.name}</td>
                    <td className="px-6 py-4 text-slate-500">{role.description}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {role.permissions?.map((pid: number) => {
                          const perm = permissions.find(p => p.id === pid);
                          return perm ? (
                            <span key={pid} className="bg-slate-100 text-slate-700 text-xs px-2 py-1 rounded font-medium border border-slate-200">
                              {perm.name}
                            </span>
                          ) : null;
                        })}
                        {(!role.permissions || role.permissions.length === 0) && (
                          <span className="text-slate-400 italic">Sin permisos</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 flex gap-3 text-blue-600 font-medium">
                      {canManage && (
                        <button 
                          onClick={() => openEditModal(role)}
                          className="hover:underline"
                        >
                          Edit
                        </button>
                      )}
                      {canManage && role.name !== 'admin' && (
                        <button 
                          onClick={() => handleDelete(role.id)}
                          className="hover:underline text-slate-400"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {roles.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                      No hay roles registrados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {isModalOpen && (
        <RoleFormModal 
          role={editingRole} 
          allPermissions={permissions}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            setIsModalOpen(false);
            fetchRoles();
          }}
        />
      )}
    </>
  );
}
