import { useState, useRef } from 'react';
import { authFetch } from '../../../controllers/context/AuthContext';
import { useAuth } from '../../../controllers/context/AuthContext';
import { useMetodosPago } from '../../../controllers/hooks/useMetodosPago';
import { 
  IconPlus, IconEdit, IconTrash, IconToggleLeft, 
  IconToggleRight, IconCreditCard, IconX, IconCircleCheck, IconCircleX 
} from '@tabler/icons-react';

export default function MetodosPagoAdmin() {
  const { user } = useAuth();
  const { metodos, loading, error, createMetodo, updateMetodo, deleteMetodo, setError, fetchMetodos } = useMetodosPago();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editMetodo, setEditMetodo] = useState<{ id: number; metodo: string; activo: boolean } | null>(null);
  const [form, setForm] = useState({ metodo: '' });

  // LÓGICA (Se mantiene idéntica)
  function openNew() {
    setEditMetodo(null);
    setForm({ metodo: '' });
    dialogRef.current?.showModal();
  }
  function openEdit(m: { id: number; metodo: string; activo: boolean }) {
    setEditMetodo(m);
    setForm({ metodo: m.metodo });
    dialogRef.current?.showModal();
  }
  function closeModal() {
    dialogRef.current?.close();
    setEditMetodo(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editMetodo) {
        await updateMetodo(editMetodo.id, { metodo: form.metodo });
      } else {
        await createMetodo({ metodo: form.metodo, activo: true });
      }
      closeModal();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('¿Eliminar método de pago?')) return;
    try {
      await deleteMetodo(id);
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleToggleActivo(m: { id: number; metodo: string; activo: boolean }) {
    try {
      const endpoint = m.activo ? 'desactivar' : 'activar';
      const res = await authFetch(`/api/metodos-pago/${m.id}/${endpoint}`, {
        method: 'PATCH'
      });
      if (!res.ok) throw new Error('Error al actualizar método');
      await fetchMetodos();
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (!user || user.rol !== 'admin') return <div className="p-10 text-center font-sans tracking-widest text-[#746964]">ACCESO NO AUTORIZADO</div>;

  return (
    <div className="min-h-screen bg-[#FDF7F0] p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER SECCION */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-[#D1C7BD]/40 pb-8">
          <div>
            <h1 className="text-3xl font-sans text-[#746964] uppercase tracking-[0.15em] mb-2">
              Métodos de Pago
            </h1>
            <p className="text-[#8D7E78] font-light tracking-widest text-sm italic">
              Configura las opciones de transacciones para tus clientes.
            </p>
          </div>
          <button
            onClick={openNew}
            className="flex items-center justify-center gap-2 bg-[#746964] text-white px-8 py-3.5 rounded-full hover:bg-[#5E5450] transition-all text-xs uppercase tracking-[0.2em] font-bold shadow-sm active:scale-95"
          >
            <IconPlus size={18} />
            <span>Nuevo método</span>
          </button>
        </header>

        {/* CONTENIDO */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-10 h-10 border-2 border-[#746964] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[#746964] mt-4 text-xs uppercase tracking-widest">Cargando catálogo...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50/50 border border-red-100 p-4 rounded-xl text-red-600 text-sm text-center mb-6">
            {error}
          </div>
        ) : (
          <div className="bg-[#FCF9F6] rounded-3xl border border-[#D1C7BD]/50 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#746964]/5 border-b border-[#D1C7BD]/30">
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-[#746964] uppercase tracking-[0.2em]">ID</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-[#746964] uppercase tracking-[0.2em]">Descripción del Método</th>
                    <th className="px-8 py-5 text-center text-[10px] font-bold text-[#746964] uppercase tracking-[0.2em]">Estado</th>
                    <th className="px-8 py-5 text-right text-[10px] font-bold text-[#746964] uppercase tracking-[0.2em]">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D1C7BD]/20">
                  {metodos.map(m => (
                    <tr key={m.id} className="hover:bg-[#FDF7F0]/50 transition-colors group">
                      <td className="px-8 py-6 text-[#A39690] font-mono text-xs">#{m.id}</td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-[#746964]/5 rounded-lg flex items-center justify-center text-[#746964]">
                            <IconCreditCard size={20} stroke={1.5} />
                          </div>
                          <span className="text-[#4A4441] font-medium tracking-wide">{m.metodo}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-bold ${
                          m.activo ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {m.activo ? <IconCircleCheck size={14} /> : <IconCircleX size={14} />}
                          {m.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEdit(m)} className="p-2 hover:text-[#746964] transition-colors" title="Editar">
                            <IconEdit size={20} />
                          </button>
                          <button onClick={() => handleToggleActivo(m)} className="p-2 hover:text-[#746964] transition-colors" title={m.activo ? 'Desactivar' : 'Activar'}>
                            {m.activo ? <IconToggleRight size={22} className="text-green-600" /> : <IconToggleLeft size={22} />}
                          </button>
                          <button onClick={() => handleDelete(m.id)} className="p-2 hover:text-red-500 transition-colors" title="Eliminar">
                            <IconTrash size={20} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {metodos.length === 0 && (
              <div className="py-20 text-center">
                <IconCreditCard size={48} stroke={0.5} className="mx-auto text-[#D1C7BD] mb-4" />
                <p className="text-[#8D7E78] font-light italic tracking-widest">No se han encontrado registros</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL / DIALOG */}
      <dialog
        ref={dialogRef}
        className="rounded-3xl shadow-2xl w-full max-w-md bg-[#FCF9F6] border border-[#D1C7BD]/50 backdrop:bg-[#4A4441]/40 m-auto p-0 overflow-hidden transition-all"
      >
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="p-8 border-b border-[#D1C7BD]/30 flex items-center justify-between bg-[#FDF7F0]">
            <h2 className="text-xl font-sans text-[#746964] uppercase tracking-widest flex items-center gap-3">
              {editMetodo ? 'Actualizar' : 'Nuevo'} Registro
            </h2>
            <button type="button" onClick={closeModal} className="text-[#A39690] hover:text-[#746964] transition-colors">
              <IconX size={24} />
            </button>
          </div>

          <div className="p-8 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#746964] ml-1">
                Nombre del método
              </label>
              <input
                className="w-full px-5 py-4 bg-[#FDF7F0] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964] transition-all text-[#4A4441] text-sm"
                placeholder="Ej. Transferencia Bancaria"
                required
                value={form.metodo}
                onChange={e => setForm(f => ({ ...f, metodo: e.target.value }))}
              />
            </div>
          </div>

          <div className="p-8 pt-0 flex gap-3">
            <button
              type="submit"
              className="flex-1 bg-[#746964] text-white py-4 rounded-xl text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-[#5E5450] transition-all shadow-md"
            >
              Confirmar
            </button>
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 bg-white border border-[#D1C7BD] text-[#746964] py-4 rounded-xl text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-[#FDF7F0] transition-all"
            >
              Cancelar
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}