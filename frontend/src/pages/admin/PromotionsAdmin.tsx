import { useCatalog } from '../../hooks/useCatalog';
import { authFetch } from '../../context/AuthContext';
import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePromotions } from '../../hooks/usePromotions';
import type { Promotion, PromotionType, PromotionProducto } from '../../types/promotion';
import {
  IconPlus, IconEdit, IconTrash, IconCalendar, IconX, IconPackage, IconCheck
} from '@tabler/icons-react';

const PROMO_TYPES: { value: PromotionType; label: string }[] = [
  { value: 'porcentaje', label: 'Porcentaje' },
  { value: 'precio_fijo', label: 'Precio fijo' },
];

export default function PromotionsAdmin() {
  const { user } = useAuth();
  const {
    promotions, loading, error,
    fetchPromotions, createPromotion, updatePromotion,
    deletePromotion, deletePromotionReal, activatePromotion,  
    fetchPromotionProductos, setError,
  } = usePromotions();
  const { catalog } = useCatalog();

  const [editPromotion, setEditPromotion] = useState<Promotion | null>(null);
  const [form, setForm] = useState<Omit<Promotion, 'id' | 'activo'> & { activo?: boolean }>({
    nombre: '', tipo: 'porcentaje', valor: 0, fechaInicio: '', fechaFin: '',
  });
  const [selectedProductos, setSelectedProductos] = useState<number[]>([]);
  const [availableProductos, setAvailableProductos] = useState<{ id: number; label: string }[]>([]);
  const [promoProductos, setPromoProductos] = useState<Record<number, PromotionProducto[]>>({});
  const [viewingProductosPromoId, setViewingProductosPromoId] = useState<number | null>(null);

  const createDialogRef = useRef<HTMLDialogElement>(null);
  const productosDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => { fetchPromotions(); }, [fetchPromotions]);

  useEffect(() => {
    async function fetchAvailableProductos() {
      const allProducts: { id: number; label: string }[] = [];
      for (const cat of catalog) {
        for (const prod of cat.productos) {
          allProducts.push({
            id: prod.id,
            label: `${prod.nombre} — S/ ${Number(prod.precioVenta).toFixed(2)} (${cat.categoria.categoria})`,
          });
        }
      }
      const resPromos = await authFetch('/api/promociones/vigentes');
      const promos = resPromos.ok ? await resPromos.json() : [];
      const usedProductoIds = new Set<number>();
      for (const promo of promos) {
        if (editPromotion && promo.id === editPromotion.id) continue;
        const resProds = await authFetch(`/api/promociones/${promo.id}/productos`);
        if (resProds.ok) {
          const prods = await resProds.json();
          prods.forEach((p: any) => usedProductoIds.add(p.idProducto));
        }
      }

      let currentPromoProductoIds: number[] = [];
      if (editPromotion) {
        const resProds = await authFetch(`/api/promociones/${editPromotion.id}/productos`);
        if (resProds.ok) {
          const prods = await resProds.json();
          currentPromoProductoIds = prods.map((p: any) => p.idProducto);
        }
      }

      setAvailableProductos(
        allProducts.filter(p => !usedProductoIds.has(p.id) || currentPromoProductoIds.includes(p.id))
      );
    }
    if (createDialogRef.current?.open) fetchAvailableProductos();
  }, [catalog, createDialogRef.current?.open, editPromotion]);

  useEffect(() => {
    async function fetchAllPromoProductos() {
      const result: Record<number, PromotionProducto[]> = {};
      for (const promo of promotions) {
        const prods = await fetchPromotionProductos(promo.id);
        result[promo.id] = prods;
      }
      setPromoProductos(result);
    }
    if (promotions.length > 0) fetchAllPromoProductos();
  }, [promotions, fetchPromotionProductos]);

  function openNew() {
    setEditPromotion(null);
    setSelectedProductos([]);
    setForm({ nombre: '', tipo: 'porcentaje', valor: 0, fechaInicio: '', fechaFin: '' });
    createDialogRef.current?.showModal();
  }

  function openEdit(p: Promotion) {
    setEditPromotion(p);
    setForm({
      nombre: p.nombre, tipo: p.tipo, valor: p.valor,
      fechaInicio: p.fechaInicio.slice(0, 10), fechaFin: p.fechaFin.slice(0, 10),
    });
    fetchPromotionProductos(p.id).then(prods => {
      setSelectedProductos(prods.map(p => p.idProducto));
    });
    createDialogRef.current?.showModal();
  }

  const closeCreateDialog = () => {
    createDialogRef.current?.close();
    setEditPromotion(null);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editPromotion) {
        await updatePromotion(editPromotion.id, form);
        // Lógica de actualización de productos vinculados
        const res = await authFetch(`/api/promociones/${editPromotion.id}/productos`);
        const current = res.ok ? await res.json() : [];
        const currentIds = current.map((p: any) => p.idProducto);
        const toAdd = selectedProductos.filter((id: number) => !currentIds.includes(id));
        const toRemove = currentIds.filter((id: number) => !selectedProductos.includes(id));
        await Promise.all([
          ...toAdd.map((idProducto: number) => authFetch(`/api/promociones/${editPromotion.id}/productos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idProducto })
          })),
          ...toRemove.map((idProducto: number) => authFetch(`/api/promociones/${editPromotion.id}/productos/${idProducto}`, {
            method: 'DELETE'
          }))
        ]);
      } else {
        await createPromotion({ ...form, productos: selectedProductos });
      }
      await fetchPromotions();
      closeCreateDialog();
    } catch (e: any) { setError(e.message); }
  }

  async function handleDeletePromotion(promo: Promotion) {
    if (window.confirm(`¿Estás seguro de eliminar la promoción "${promo.nombre}"?`)) {
      try { await deletePromotionReal(promo.id); }
      catch (e: any) { setError(e.message); }
    }
  }

  const variantSelectorUI = () => (
    <div className="mt-6">
      <label className="block text-xs font-bold text-[#7d6e66] mb-3 uppercase tracking-[0.15em]">
        Seleccionar Productos
      </label>
      <div className="max-h-64 overflow-y-auto border border-[#e8e2dc] rounded-2xl p-4 bg-white/50 shadow-inner">
        {availableProductos.length === 0 ? (
          <div className="text-gray-400 text-sm text-center py-6 italic font-light">No hay productos disponibles para asignar</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {availableProductos.map(p => (
              <label key={p.id} className="flex items-center gap-3 p-3 hover:bg-[#fdfbf9] rounded-xl cursor-pointer transition-all border border-transparent hover:border-[#e8e2dc] group">
                <input type="checkbox"
                  checked={selectedProductos.includes(p.id)}
                  onChange={e => {
                    setSelectedProductos(sel =>
                      e.target.checked ? [...sel, p.id] : sel.filter(id => id !== p.id)
                    );
                  }}
                  className="w-5 h-5 text-[#7d6e66] focus:ring-[#7d6e66] border-[#d1c7bd] rounded-md transition-all"
                />
                <span className="text-sm text-[#5c544e] group-hover:text-black leading-tight">{p.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDF7F0] p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-sans text-[#746964] uppercase tracking-[0.15em] mb-2">Promociones</h1>
            <p className="text-sm text-[#a3978f] italic tracking-wide">Gestiona descuentos temporales y ofertas especiales para tu catálogo.</p>
          </div>
          <button onClick={openNew}
            className="flex items-center justify-center gap-3 bg-[#7d6e66] text-white px-8 py-3.5 rounded-full hover:bg-[#665a53] transition-all font-semibold shadow-md active:scale-95 uppercase text-xs tracking-[0.2em]">
            <IconPlus size={18} stroke={3} /> Nueva Promoción
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm px-6 py-4 rounded-2xl mb-8 border border-red-100 flex items-center gap-3 shadow-sm">
            <IconX size={18} /> {error}
          </div>
        )}

        <div className="bg-white rounded-[2.5rem] shadow-[0_10px_40px_rgb(0,0,0,0.03)] overflow-hidden border border-[#f0ece8]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#fdfbf9] border-b border-[#f0ece8]">
                <tr>
                  <th className="px-8 py-5 text-[11px] font-bold text-[#a3978f] uppercase tracking-[0.2em]">ID</th>
                  <th className="px-8 py-5 text-[11px] font-bold text-[#a3978f] uppercase tracking-[0.2em]">Nombre de Promoción</th>
                  <th className="px-8 py-5 text-[11px] font-bold text-[#a3978f] uppercase tracking-[0.2em]">Valor / Descuento</th>
                  <th className="px-8 py-5 text-[11px] font-bold text-[#a3978f] uppercase tracking-[0.2em]">Periodo de Vigencia</th>
                  <th className="px-8 py-5 text-[11px] font-bold text-[#a3978f] uppercase tracking-[0.2em]">Estado</th>
                  <th className="px-8 py-5 text-[11px] font-bold text-[#a3978f] uppercase tracking-[0.2em] text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f9f6f2]">
                {promotions.map((promo) => (
                  <tr key={promo.id} className="hover:bg-[#fdfbf9]/80 transition-colors group">
                    <td className="px-8 py-7 text-sm text-[#a3978f] font-light">#{promo.id}</td>
                    <td className="px-8 py-7">
                      <div className="flex flex-col gap-1">
                        <span className="text-base font-medium text-[#4a4440]">{promo.nombre}</span>
                        <button 
                          onClick={() => { setViewingProductosPromoId(promo.id); productosDialogRef.current?.showModal(); }}
                          className="text-xs text-[#7d6e66] underline text-left opacity-70 hover:opacity-100 flex items-center gap-1">
                          <IconPackage size={14} /> {promoProductos[promo.id]?.length || 0} productos vinculados
                        </button>
                      </div>
                    </td>
                    <td className="px-8 py-7">
                      <span className="text-base font-bold text-[#7d6e66] bg-[#f9f6f2] px-3 py-1.5 rounded-lg border border-[#f0ece8]">
                        {promo.tipo === 'porcentaje' ? `${promo.valor}%` : `S/ ${Number(promo.valor).toFixed(2)}`}
                      </span>
                    </td>
                    <td className="px-8 py-7">
                      <div className="flex items-center gap-2 text-sm text-[#8c8279] font-light">
                        <IconCalendar size={15} className="opacity-40" />
                        <span>{new Date(promo.fechaInicio).toLocaleDateString('es-PE')}</span>
                        <span className="px-1 opacity-30">—</span>
                        <span>{new Date(promo.fechaFin).toLocaleDateString('es-PE')}</span>
                      </div>
                    </td>
                    <td className="px-8 py-7">
                      <div className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full w-fit border ${promo.activo ? 'text-[#4caf50] bg-[#effaf0] border-[#e1f3e3]' : 'text-[#a3978f] bg-[#f5f5f5] border-[#eeeeee]'}`}>
                        {promo.activo && <IconCheck size={12} stroke={4} />} {promo.activo ? 'ACTIVO' : 'INACTIVO'}
                      </div>
                    </td>
                    <td className="px-8 py-7">
                      <div className="flex items-center justify-center gap-4">
                        <button onClick={() => openEdit(promo)} className="p-2.5 text-[#a3978f] hover:text-[#7d6e66] hover:bg-[#f0ece8] rounded-xl transition-all">
                          <IconEdit size={22} />
                        </button>
                        <button onClick={() => handleDeletePromotion(promo)} className="p-2.5 text-[#a3978f] hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                          <IconTrash size={22} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <dialog ref={createDialogRef} className="rounded-[2rem] shadow-2xl backdrop:bg-[#4a4440]/40 p-0 max-w-2xl w-full m-auto overflow-hidden border border-[#f0ece8] animate-in fade-in zoom-in duration-200">
          <div className="bg-[#fdfbf9] p-10">
            <div className="flex justify-between items-center mb-8 border-b border-[#f0ece8] pb-6">
              <div>
                <h2 className="text-3xl font-sans text-[#746964] uppercase tracking-[0.15em] mb-2">{editPromotion ? 'Editar' : 'Nueva'} Promoción</h2>
                <p className="text-[#8D7E78] font-light tracking-widest text-sm italic">Complete los datos del descuento</p>
              </div>
              <button onClick={closeCreateDialog} className="text-[#a3978f] hover:text-black p-2 hover:bg-[#f0ece8] rounded-full transition-all"><IconX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-[#7d6e66] uppercase tracking-widest ml-1">Nombre Comercial</label>
                <input type="text" required value={form.nombre}
                  placeholder="Ej: Descuento de Temporada"
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full bg-white px-5 py-3.5 border border-[#e8e2dc] rounded-2xl text-base focus:ring-2 focus:ring-[#7d6e66]/20 focus:border-[#7d6e66] outline-none transition-all" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-[#7d6e66] uppercase tracking-widest ml-1">Tipo de Aplicación</label>
                  <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value as PromotionType })}
                    className="w-full bg-white px-4 py-3.5 border border-[#e8e2dc] rounded-2xl text-base focus:ring-2 focus:ring-[#7d6e66]/20 focus:border-[#7d6e66] outline-none transition-all">
                    {PROMO_TYPES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-[#7d6e66] uppercase tracking-widest ml-1">Valor del Descuento</label>
                  <input type="number" required step={0.01} value={form.valor}
                    onChange={(e) => setForm({ ...form, valor: parseFloat(e.target.value) })}
                    className="w-full bg-white px-5 py-3.5 border border-[#e8e2dc] rounded-2xl text-base focus:ring-2 focus:ring-[#7d6e66]/20 focus:border-[#7d6e66] outline-none transition-all font-bold text-[#7d6e66]" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-[#7d6e66] uppercase tracking-widest ml-1">Fecha de Inicio</label>
                  <input 
                    type="date" 
                    required 
                    value={form.fechaInicio}
                    onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
                    className="w-full bg-white px-5 py-3.5 border border-[#e8e2dc] rounded-2xl text-sm outline-none focus:ring-2 focus:ring-[#7d6e66]/20 focus:border-[#7d6e66]" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-[#7d6e66] uppercase tracking-widest ml-1">Fecha de Expiración</label>
                  <input 
                    type="date" 
                    required 
                    value={form.fechaFin}
                    onChange={(e) => setForm({ ...form, fechaFin: e.target.value })}
                    className="w-full bg-white px-5 py-3.5 border border-[#e8e2dc] rounded-2xl text-sm outline-none focus:ring-2 focus:ring-[#7d6e66]/20 focus:border-[#7d6e66]" 
                  />
                </div>
              </div>
              {variantSelectorUI()}
              <div className="pt-8">
                <button type="submit" className="w-full bg-[#7d6e66] text-white py-4 rounded-full uppercase text-sm tracking-[0.25em] font-bold shadow-lg hover:bg-[#665a53] transition-all active:scale-95">
                  Confirmar y Guardar
                </button>
              </div>
            </form>
          </div>
        </dialog>

      </div>
    </div>
  );
}