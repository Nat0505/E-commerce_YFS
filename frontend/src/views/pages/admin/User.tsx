import { useRef, useState } from 'react';
import { useUser } from '../../../controllers/hooks/useUser';
import { useAuth } from '../../../controllers/context/AuthContext';
import type { RegisterPayload, Role, Usuario } from '../../../models/user';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconToggleLeft,
  IconToggleRight,
  IconUsers,
  IconX,
  IconUser as IconUserSingle,
  IconDots
} from '@tabler/icons-react';

const roles: Role[] = ['cliente', 'admin', 'almacen', 'logistica', 'despachador', 'repartidor'];

// Colores adaptados a la paleta de la imagen (tonos tierra y suaves)
const roleColors: Record<Role, string> = {
  cliente: 'bg-stone-100 text-stone-600',
  admin: 'bg-orange-100 text-orange-800',
  almacen: 'bg-amber-100 text-amber-800',
  logistica: 'bg-slate-100 text-slate-700',
  despachador: 'bg-yellow-50 text-yellow-800',
  repartidor: 'bg-orange-50 text-orange-700',
};

export default function UserAdmin() {
  const { users, loading, error, createUser, toggleUser, updateUser, deleteUser } = useUser();
  const { user: currentUser } = useAuth();
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [form, setForm] = useState<RegisterPayload>({
    nombre: '',
    apellidos: '',
    dni: '',
    telefono: '',
    correo: '',
    password: '',
    rol: 'cliente',
  });
  const [editForm, setEditForm] = useState<Partial<RegisterPayload>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const editDialogRef = useRef<HTMLDialogElement>(null);

  const handleOpenDialog = () => {
    setForm({ nombre: '', apellidos: '', dni: '', telefono: '', correo: '', password: '', rol: 'cliente' });
    setFormError(null);
    dialogRef.current?.showModal();
  };

  const handleCloseDialog = () => {
    dialogRef.current?.close();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.nombre || !form.apellidos || !form.dni || !form.telefono || !form.correo || !form.password) {
      setFormError('Todos los campos son obligatorios');
      return;
    }
    setSaving(true);
    try {
      await createUser(form);
      handleCloseDialog();
    } catch (err: any) {
      setFormError(err.message || 'Error de red');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleUser = async (user: any) => {
    try {
      await toggleUser(user);
    } catch (err: any) {
      alert(err.message || 'Error de red');
    }
  };

  const handleOpenEditDialog = (user: Usuario) => {
    setEditingUser(user);
    setEditForm({
      nombre: user.nombre,
      apellidos: user.apellidos,
      dni: user.dni,
      telefono: user.telefono,
      correo: user.correo,
      rol: user.rol,
      password: '',
    });
    setFormError(null);
    editDialogRef.current?.showModal();
  };

  const handleCloseEditDialog = () => {
    setEditingUser(null);
    editDialogRef.current?.close();
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setEditForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setFormError(null);
    setSaving(true);
    try {
      const dataToUpdate: any = {
        nombre: editForm.nombre,
        apellidos: editForm.apellidos,
        dni: editForm.dni,
        telefono: editForm.telefono,
        correo: editForm.correo,
        rol: editForm.rol,
      };
      if (editForm.password && editForm.password.trim() !== '') {
        dataToUpdate.password = editForm.password;
      }
      await updateUser(editingUser.id, dataToUpdate);
      handleCloseEditDialog();
    } catch (err: any) {
      setFormError(err.message || 'Error de red');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (user: Usuario) => {
    if (!confirm(`¿Estás seguro de eliminar al usuario ${user.nombre} ${user.apellidos}?`)) return;
    try {
      await deleteUser(user.id);
    } catch (err: any) {
      alert(err.message || 'Error de red');
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF7F0] p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        
        {/* Header estilo AUREM */}
        <div className="mb-10">
          <div className="flex items-end justify-between border-b border-stone-200 pb-6">
            <div>
              <h1 className="text-3xl font-sans text-[#746964] uppercase tracking-[0.15em] mb-2">
                Gestión de Usuarios
              </h1>
              <p className="text-[#8D7E78] font-light tracking-widest text-sm italic">
                Administra el acceso y roles del personal de la plataforma.
              </p>
            </div>
            <button
              className="flex items-center gap-2 bg-[#8C7E74] text-white px-6 py-2.5 rounded-md hover:bg-[#766A62] transition-all shadow-sm font-medium uppercase text-xs tracking-widest"
              onClick={handleOpenDialog}
            >
              <IconPlus size={16} />
              <span>Nuevo Usuario</span>
            </button>
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="bg-white/50 rounded-xl p-12 text-center border border-stone-100">
            <div className="inline-block w-8 h-8 border-2 border-[#8C7E74] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-stone-500 mt-4 font-light italic">Sincronizando datos...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-100 p-4 rounded-md">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        ) : (
          <div className="bg-[#FCFAFA] rounded-xl shadow-sm border border-stone-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#F3EFEA] border-b border-stone-200">
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest">ID</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest">Nombre completo</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest">DNI</th>
                    <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest">Contacto</th>
                    <th className="px-6 py-4 text-center text-xs font-bold text-stone-500 uppercase tracking-widest">Rol</th>
                    <th className="px-6 py-4 text-center text-xs font-bold text-stone-500 uppercase tracking-widest">Estado</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-stone-500 uppercase tracking-widest">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {users.map(user => (
                    <tr key={user.id} className="hover:bg-white transition-colors group">
                      <td className="px-6 py-5 text-stone-400 font-mono text-sm">#{user.id}</td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center text-stone-400 group-hover:bg-[#EAE3DC] group-hover:text-stone-600 transition-colors">
                            <IconUserSingle size={20} />
                          </div>
                          <div>
                            <div className="text-stone-700 font-medium">{user.nombre} {user.apellidos}</div>
                            <div className="text-xs text-stone-400 font-light">{user.correo}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-stone-600 text-sm">{user.dni}</td>
                      <td className="px-6 py-5 text-stone-600 text-sm">{user.telefono}</td>
                      <td className="px-6 py-5 text-center">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter ${roleColors[user.rol]}`}>
                          {user.rol}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <span className={`inline-flex items-center gap-1 text-xs font-medium ${user.activo ? 'text-emerald-600' : 'text-stone-400'}`}>
                          {user.activo ? 'ACTIVO' : 'INACTIVO'}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right relative">
                        {currentUser?.id === user.id ? (
                          <span className="text-stone-300 text-[10px] uppercase font-bold italic">Tú</span>
                        ) : (
                          <div className="flex justify-end">
                            <button
                              className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-md transition-all"
                              onClick={() => setOpenMenuId(openMenuId === user.id ? null : user.id)}
                            >
                              <IconDots size={20} />
                            </button>
                            
                            {openMenuId === user.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)}></div>
                                <div className="absolute right-6 top-12 bg-white z-20 rounded-md shadow-xl border border-stone-200 py-1.5 min-w-[160px] animate-in fade-in zoom-in duration-150">
                                  <button
                                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-stone-600 hover:bg-stone-50 transition-colors"
                                    onClick={() => { handleOpenEditDialog(user); setOpenMenuId(null); }}
                                  >
                                    <IconEdit size={14} className="text-stone-400" />
                                    <span>Editar datos</span>
                                  </button>
                                  <button
                                    className={`w-full flex items-center gap-2 px-4 py-2 text-xs transition-colors ${user.activo ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                                    onClick={() => { handleToggleUser(user); setOpenMenuId(null); }}
                                  >
                                    {user.activo ? <IconToggleLeft size={14} /> : <IconToggleRight size={14} />}
                                    <span>{user.activo ? 'Desactivar acceso' : 'Activar acceso'}</span>
                                  </button>
                                  <div className="h-px bg-stone-100 my-1 mx-2"></div>
                                  <button
                                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors font-medium"
                                    onClick={() => { handleDeleteUser(user); setOpenMenuId(null); }}
                                  >
                                    <IconTrash size={14} />
                                    <span>Eliminar usuario</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {users.length === 0 && (
              <div className="p-20 text-center bg-white">
                <IconUsers size={48} className="mx-auto text-stone-200 mb-4" stroke={1} />
                <p className="text-stone-400 font-light italic">No se encontraron usuarios en la base de datos.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modales con estilo Minimalista/Warm */}
      {[
        { ref: dialogRef, title: 'Nuevo Usuario', action: handleCreateUser, data: form, isEdit: false },
        { ref: editDialogRef, title: 'Editar Usuario', action: handleUpdateUser, data: editForm, isEdit: true }
      ].map((modal, idx) => (
        <dialog
          key={idx}
          ref={modal.ref}
          className="rounded-xl shadow-2xl w-full max-w-lg backdrop:bg-stone-900/40 m-auto p-0 border border-stone-200 overflow-hidden"
        >
          <div className="bg-[#F3EFEA] px-6 py-4 border-b border-stone-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-stone-600 uppercase tracking-widest">{modal.title}</h2>
            <button 
              onClick={() => modal.isEdit ? handleCloseEditDialog() : handleCloseDialog()} 
              className="text-stone-400 hover:text-stone-600"
            >
              <IconX size={20} />
            </button>
          </div>

          <form onSubmit={modal.action} className="bg-white p-8">
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-1">Nombre</label>
                  <input
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-md focus:ring-1 focus:ring-stone-300 focus:bg-white outline-none transition-all text-stone-700 text-sm"
                    name="nombre"
                    value={modal.data.nombre || ''}
                    onChange={modal.isEdit ? handleEditChange : handleChange}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-1">Apellidos</label>
                  <input
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-md focus:ring-1 focus:ring-stone-300 focus:bg-white outline-none transition-all text-stone-700 text-sm"
                    name="apellidos"
                    value={modal.data.apellidos || ''}
                    onChange={modal.isEdit ? handleEditChange : handleChange}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-1">DNI</label>
                  <input
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-md focus:ring-1 focus:ring-stone-300 focus:bg-white outline-none transition-all text-stone-700 text-sm"
                    name="dni"
                    value={modal.data.dni || ''}
                    onChange={modal.isEdit ? handleEditChange : handleChange}
                    maxLength={8}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-1">Teléfono</label>
                  <input
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-md focus:ring-1 focus:ring-stone-300 focus:bg-white outline-none transition-all text-stone-700 text-sm"
                    name="telefono"
                    value={modal.data.telefono || ''}
                    onChange={modal.isEdit ? handleEditChange : handleChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-1">Correo electrónico</label>
                <input
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-md focus:ring-1 focus:ring-stone-300 focus:bg-white outline-none transition-all text-stone-700 text-sm"
                  name="correo"
                  type="email"
                  value={modal.data.correo || ''}
                  onChange={modal.isEdit ? handleEditChange : handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-1">
                    Contraseña {modal.isEdit && <span className="lowercase font-normal italic">(opcional)</span>}
                  </label>
                  <input
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-md focus:ring-1 focus:ring-stone-300 focus:bg-white outline-none transition-all text-stone-700 text-sm"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    value={modal.data.password || ''}
                    onChange={modal.isEdit ? handleEditChange : handleChange}
                    required={!modal.isEdit}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest ml-1">Rol de sistema</label>
                  <select
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-md focus:ring-1 focus:ring-stone-300 focus:bg-white outline-none transition-all text-stone-700 text-sm appearance-none"
                    name="rol"
                    value={modal.data.rol || 'cliente'}
                    onChange={modal.isEdit ? handleEditChange : handleChange}
                    required
                  >
                    {roles.map(r => <option key={r} value={r}>{r.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>

              {formError && <p className="text-xs text-red-500 italic text-center">{formError}</p>}
            </div>

            <div className="mt-10 flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-[#8C7E74] text-white px-6 py-3 rounded-md font-bold uppercase text-[10px] tracking-[2px] hover:bg-[#766A62] transition-all disabled:opacity-50"
                disabled={saving}
              >
                {saving ? 'Procesando...' : (modal.isEdit ? 'Guardar Cambios' : 'Registrar Usuario')}
              </button>
              <button
                type="button"
                className="flex-1 bg-white border border-stone-200 text-stone-400 px-6 py-3 rounded-md font-bold uppercase text-[10px] tracking-[2px] hover:bg-stone-50 transition-all"
                onClick={() => modal.isEdit ? handleCloseEditDialog() : handleCloseDialog()}
              >
                Cerrar
              </button>
            </div>
          </form>
        </dialog>
      ))}
    </div>
  );
}