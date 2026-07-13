import { useState, useRef } from 'react';
import type { DeliveryZone, DeliveryZoneInput } from '../../../models/deliveryZone';
import { useDeliveryZones } from '../../../controllers/hooks/useDeliveryZones';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconToggleLeft,
  IconToggleRight,
  IconMapPin,
  IconClock,
  IconX,
  IconCircleCheck,
  IconCircleX,
} from '@tabler/icons-react';

export default function DeliveryZonesAdmin() {
  const {
    zones,
    loading,
    error,
    createZone,
    updateZone,
    toggleZone,
    deleteZone,
    setError,
  } = useDeliveryZones();

  const [editZone, setEditZone] = useState<DeliveryZone | null>(null);
  const [form, setForm] = useState<DeliveryZoneInput>({
    distrito: '',
    costo: 0,
    diasEstimados: 1,
  });
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const createDialogRef = useRef<HTMLDialogElement>(null);
  const editDialogRef = useRef<HTMLDialogElement>(null);

  // LÓGICA MANTENIDA
  function openNew() {
    setForm({ distrito: '', costo: 0, diasEstimados: 1 });
    createDialogRef.current?.showModal();
  }

  function openEdit(z: DeliveryZone) {
    setEditZone(z);
    setForm({ distrito: z.distrito, costo: z.costo, diasEstimados: z.diasEstimados });
    editDialogRef.current?.showModal();
  }

  function closeCreateDialog() {
    createDialogRef.current?.close();
  }

  function closeEditDialog() {
    editDialogRef.current?.close();
    setEditZone(null);
  }

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createZone(form);
      closeCreateDialog();
      setForm({ distrito: '', costo: 0, diasEstimados: 1 });
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editZone) return;
    try {
      await updateZone(editZone.id, form);
      closeEditDialog();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleToggleZone(zone: DeliveryZone) {
    try {
      await toggleZone(zone);
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleDeleteZone(zone: DeliveryZone) {
    if (window.confirm(`¿Estás seguro de eliminar la zona "${zone.distrito}"?`)) {
      try {
        await deleteZone(zone.id);
      } catch (e: any) {
        setError(e.message);
      }
    }
  }

  return (
    <div className="min-h-screen bg-[#FDF7F0] p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-[#D1C7BD]/40 pb-8">
          <div>
            <h1 className="text-3xl font-sans text-[#746964] uppercase tracking-[0.15em] mb-2">
              Zonas de Delivery
            </h1>
            <p className="text-[#8D7E78] font-light tracking-widest text-sm italic">
              Configura los distritos de cobertura y tiempos de entrega.
            </p>
          </div>
          <button
            onClick={openNew}
            className="flex items-center justify-center gap-2 bg-[#746964] text-white px-8 py-3.5 rounded-full hover:bg-[#5E5450] transition-all text-xs uppercase tracking-[0.2em] font-bold shadow-sm active:scale-95"
          >
            <IconPlus size={18} />
            <span>Nueva Zona</span>
          </button>
        </header>

        {error && (
          <div className="bg-red-50/50 border border-red-100 p-4 rounded-xl text-red-600 text-sm text-center mb-6">
            {error}
          </div>
        )}

        {/* Table Section */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-10 h-10 border-2 border-[#746964] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[#746964] mt-4 text-xs uppercase tracking-widest">Sincronizando rutas...</p>
          </div>
        ) : zones.length === 0 ? (
          <div className="bg-[#FCF9F6] rounded-3xl border border-[#D1C7BD]/50 p-20 text-center shadow-sm">
            <IconMapPin size={48} stroke={0.5} className="mx-auto text-[#D1C7BD] mb-4" />
            <p className="text-[#8D7E78] font-light italic tracking-widest text-lg">No hay zonas de delivery registradas</p>
          </div>
        ) : (
          <div className="bg-[#FCF9F6] rounded-3xl border border-[#D1C7BD]/50 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#746964]/5 border-b border-[#D1C7BD]/30">
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-[#746964] uppercase tracking-[0.2em]">ID</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-[#746964] uppercase tracking-[0.2em]">Ubicación / Distrito</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-[#746964] uppercase tracking-[0.2em]">Tarifa de Envío</th>
                    <th className="px-8 py-5 text-left text-[10px] font-bold text-[#746964] uppercase tracking-[0.2em]">Tiempo Estimado</th>
                    <th className="px-8 py-5 text-center text-[10px] font-bold text-[#746964] uppercase tracking-[0.2em]">Estado</th>
                    <th className="px-8 py-5 text-right text-[10px] font-bold text-[#746964] uppercase tracking-[0.2em]">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D1C7BD]/20">
                  {zones.map((zone: DeliveryZone) => (
                    <tr key={zone.id} className="hover:bg-[#FDF7F0]/50 transition-colors group">
                      <td className="px-8 py-6 text-[#A39690] font-mono text-xs">#{zone.id}</td>
                      <td className="px-8 py-6">
                        <div className={`flex items-center gap-3 ${!zone.activo ? 'opacity-40' : ''}`}>
                          <IconMapPin size={18} className="text-[#746964]" />
                          <span className="text-[#4A4441] font-medium tracking-wide">{zone.distrito}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`text-[#746964] font-semibold ${!zone.activo ? 'opacity-40' : ''}`}>
                          S/ {Number(zone.costo).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className={`flex items-center gap-2 text-[#8D7E78] text-sm ${!zone.activo ? 'opacity-40' : ''}`}>
                          <IconClock size={16} />
                          <span>{zone.diasEstimados} {zone.diasEstimados === 1 ? 'día' : 'días'}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-bold ${
                          zone.activo ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {zone.activo ? <IconCircleCheck size={14} /> : <IconCircleX size={14} />}
                          {zone.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right relative">
                        <div className="flex items-center justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setOpenMenuId(openMenuId === zone.id ? null : zone.id)}
                            className="p-2 hover:text-[#746964] transition-colors"
                          >
                            <IconEdit size={20} />
                          </button>
                        </div>
                        
                        {openMenuId === zone.id && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setOpenMenuId(null)}></div>
                            <div className="absolute right-8 top-16 bg-white z-50 rounded-2xl shadow-xl border border-[#D1C7BD]/30 py-2 min-w-[160px] overflow-hidden">
                              <button
                                className="w-full flex items-center gap-3 px-5 py-3 text-xs uppercase tracking-widest font-bold text-[#746964] hover:bg-[#FDF7F0] transition-colors"
                                onClick={() => { openEdit(zone); setOpenMenuId(null); }}
                              >
                                <IconEdit size={16} /> Editar
                              </button>
                              <button
                                className={`w-full flex items-center gap-3 px-5 py-3 text-xs uppercase tracking-widest font-bold hover:bg-[#FDF7F0] transition-colors ${
                                  zone.activo ? 'text-amber-600' : 'text-green-600'
                                }`}
                                onClick={() => { handleToggleZone(zone); setOpenMenuId(null); }}
                              >
                                {zone.activo ? <><IconToggleLeft size={16} /> Desactivar</> : <><IconToggleRight size={16} /> Activar</>}
                              </button>
                              <div className="border-t border-[#D1C7BD]/20 my-1"></div>
                              <button
                                className="w-full flex items-center gap-3 px-5 py-3 text-xs uppercase tracking-widest font-bold text-red-500 hover:bg-red-50 transition-colors"
                                onClick={() => { handleDeleteZone(zone); setOpenMenuId(null); }}
                              >
                                <IconTrash size={16} /> Eliminar
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- MODAL CREAR --- */}
        <dialog
          ref={createDialogRef}
          className="rounded-3xl shadow-2xl w-full max-w-xl bg-[#FCF9F6] border border-[#D1C7BD]/50 backdrop:bg-[#4A4441]/40 m-auto p-0 overflow-hidden transition-all"
        >
          <form onSubmit={handleCreateSubmit} className="flex flex-col">
            <div className="p-8 border-b border-[#D1C7BD]/30 flex items-center justify-between bg-[#FDF7F0]">
              <h2 className="text-xl font-sans text-[#746964] uppercase tracking-widest flex items-center gap-3">
                <IconMapPin size={24} stroke={1.5} /> Nueva Zona
              </h2>
              <button type="button" onClick={closeCreateDialog} className="text-[#A39690] hover:text-[#746964] transition-colors">
                <IconX size={24} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#746964] ml-1">Distrito de Entrega</label>
                <div className="relative">
                  <IconMapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D1C7BD]" />
                  <input
                    type="text" required value={form.distrito}
                    onChange={(e) => setForm({ ...form, distrito: e.target.value })}
                    className="w-full pl-12 pr-5 py-4 bg-[#FDF7F0] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964] text-sm text-[#4A4441]"
                    placeholder="Ej. San Isidro, Lima"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#746964] ml-1">Tarifa (S/.)</label>
                  <input
                    type="number" required min={0} step={0.01} value={form.costo}
                    onChange={(e) => setForm({ ...form, costo: parseFloat(e.target.value) })}
                    className="w-full px-5 py-4 bg-[#FDF7F0] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964] text-sm text-[#4A4441]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#746964] ml-1">Días de Espera</label>
                  <div className="relative">
                    <IconClock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D1C7BD]" />
                    <input
                      type="number" required min={1} value={form.diasEstimados}
                      onChange={(e) => setForm({ ...form, diasEstimados: parseInt(e.target.value) })}
                      className="w-full pl-12 pr-5 py-4 bg-[#FDF7F0] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964] text-sm text-[#4A4441]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 pt-0 flex gap-4">
              <button type="submit" className="flex-1 bg-[#746964] text-white py-4 rounded-xl text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-[#5E5450] transition-all shadow-md">
                Registrar Zona
              </button>
              <button type="button" onClick={closeCreateDialog} className="flex-1 bg-white border border-[#D1C7BD] text-[#746964] py-4 rounded-xl text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-[#FDF7F0] transition-all">
                Cancelar
              </button>
            </div>
          </form>
        </dialog>

        {/* --- MODAL EDITAR --- */}
        <dialog
          ref={editDialogRef}
          className="rounded-3xl shadow-2xl w-full max-w-xl bg-[#FCF9F6] border border-[#D1C7BD]/50 backdrop:bg-[#4A4441]/40 m-auto p-0 overflow-hidden transition-all"
        >
          <form onSubmit={handleEditSubmit} className="flex flex-col">
            <div className="p-8 border-b border-[#D1C7BD]/30 flex items-center justify-between bg-[#FDF7F0]">
              <h2 className="text-xl font-sans text-[#746964] uppercase tracking-widest flex items-center gap-3">
                <IconEdit size={24} stroke={1.5} /> Editar Zona
              </h2>
              <button type="button" onClick={closeEditDialog} className="text-[#A39690] hover:text-[#746964] transition-colors">
                <IconX size={24} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#746964] ml-1">Distrito de Entrega</label>
                <div className="relative">
                  <IconMapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D1C7BD]" />
                  <input
                    type="text" required value={form.distrito}
                    onChange={(e) => setForm({ ...form, distrito: e.target.value })}
                    className="w-full pl-12 pr-5 py-4 bg-[#FDF7F0] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964] text-sm text-[#4A4441]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#746964] ml-1">Tarifa (S/.)</label>
                  <input
                    type="number" required min={0} step={0.01} value={form.costo}
                    onChange={(e) => setForm({ ...form, costo: parseFloat(e.target.value) })}
                    className="w-full px-5 py-4 bg-[#FDF7F0] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964] text-sm text-[#4A4441]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#746964] ml-1">Días de Espera</label>
                  <div className="relative">
                    <IconClock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D1C7BD]" />
                    <input
                      type="number" required min={1} value={form.diasEstimados}
                      onChange={(e) => setForm({ ...form, diasEstimados: parseInt(e.target.value) })}
                      className="w-full pl-12 pr-5 py-4 bg-[#FDF7F0] border border-[#D1C7BD] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#746964] text-sm text-[#4A4441]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 pt-0 flex gap-4">
              <button type="submit" className="flex-1 bg-[#746964] text-white py-4 rounded-xl text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-[#5E5450] transition-all shadow-md">
                Guardar Cambios
              </button>
              <button type="button" onClick={closeEditDialog} className="flex-1 bg-white border border-[#D1C7BD] text-[#746964] py-4 rounded-xl text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-[#FDF7F0] transition-all">
                Cancelar
              </button>
            </div>
          </form>
        </dialog>
      </div>
    </div>
  );
}