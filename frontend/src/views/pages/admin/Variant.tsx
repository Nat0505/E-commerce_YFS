import { useState, useRef, useEffect } from 'react';
import { authFetch } from '../../../controllers/context/AuthContext';
import { useProduct } from '../../../controllers/hooks/useProduct';
import type { Producto } from '../../../models/product';
import type { VarianteProducto } from '../../../models/variant';
import { useCategory } from '../../../controllers/hooks/useCategory';
import { 
  IconPlus, 
  IconEdit, 
  IconToggleLeft, 
  IconToggleRight, 
  IconShirt, 
  IconRuler, 
  IconX, 
  IconStack2 
} from '@tabler/icons-react';

export default function VariantAdmin() {
  const { products } = useProduct();
  const { categorias } = useCategory();
  const [allVariants, setAllVariants] = useState<(VarianteProducto & { producto?: Producto })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<{ id?: number; id_producto?: number; tamano?: string; stock?: number }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const createDialogRef = useRef<HTMLDialogElement | null>(null);
  const editDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const fetchAllVariants = async () => {
      setLoading(true);
      setError(null);
      try {
        const allVars: (VarianteProducto & { producto?: Producto })[] = [];
        for (const product of products) {
          const res = await authFetch(`/api/variantes/producto/${product.id}`, { });
          if (res.ok) {
            const vars: VarianteProducto[] = await res.json();
            vars.forEach(v => allVars.push({ ...v, producto: product }));
          }
        }
        setAllVariants(allVars);
      } catch (err: any) {
        setError(err.message || 'Error al cargar variantes');
      } finally {
        setLoading(false);
      }
    };
    if (products.length > 0) fetchAllVariants();
  }, [products]);

  const handleOpenDialog = () => {
    setForm({});
    setFormError(null);
    createDialogRef.current?.showModal();
  };
  const handleCloseDialog = () => createDialogRef.current?.close();

  const handleOpenEditDialog = (variant: VarianteProducto & { producto?: Producto }) => {
    setForm({ id: variant.id, id_producto: variant.id_producto, tamano: variant.tamano, stock: variant.stock });
    setFormError(null);
    setOpenMenuId(null);
    editDialogRef.current?.showModal();
  };
  const handleCloseEditDialog = () => editDialogRef.current?.close();

  const handleCreateVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const idProducto = form.id_producto;
    const tamano = form.tamano?.trim();
    const stock = form.stock ?? 0;
    if (!idProducto || !tamano) { setFormError('Todos los campos son requeridos'); return; }
    if (stock < 0) { setFormError('El stock no puede ser negativo'); return; }
    setSaving(true);
    try {
      const res = await authFetch('/api/variantes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idProducto, tamano, stock }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Error al crear variante');
      }
      const nuevaVariante = await res.json();
      const producto = products.find(p => p.id === idProducto);
      if (producto && nuevaVariante) {
        setAllVariants(prev => [...prev, {
          id: nuevaVariante.id,
          id_producto: idProducto,
          tamano: nuevaVariante.tamano,
          stock: nuevaVariante.stock ?? 0,
          activo: nuevaVariante.activo !== undefined ? nuevaVariante.activo : true,
          producto,
        }]);
      }
      setForm({});
      handleCloseDialog();
    } catch (err: any) {
      setFormError(err.message || 'Error de red');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const tamano = form.tamano?.trim();
    const stock = form.stock ?? 0;
    if (!form.id || !tamano) { setFormError('El tamaño es requerido'); return; }
    if (stock < 0) { setFormError('El stock no puede ser negativo'); return; }
    setSaving(true);
    try {
      const res = await authFetch(`/api/variantes/${form.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tamano, stock }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Error al actualizar variante');
      }
      handleCloseEditDialog();
      setAllVariants(prev => prev.map(v =>
        v.id === form.id ? { ...v, tamano: tamano, stock } : v
      ));
    } catch (err: any) {
      setFormError(err.message || 'Error de red');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVariant = async (variant: VarianteProducto) => {
    try {
      const endpoint = variant.activo ? 'desactivar' : 'activar';
      const res = await authFetch(`/api/variantes/${variant.id}/${endpoint}`, { method: 'PATCH' });
      if (!res.ok) throw new Error(`Error al ${endpoint} variante`);
      setAllVariants(prev => prev.map(v => v.id === variant.id ? { ...v, activo: !v.activo } : v));
      setOpenMenuId(null);
    } catch (err: any) {
      setError(err.message || 'Error de red');
    }
  };

  const stockBadge = (stock: number) => {
    const baseClasses = "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest";
    if (stock === 0) return <span className={`${baseClasses} bg-red-50 text-red-600 border border-red-100`}>Agotado</span>;
    if (stock <= 5) return <span className={`${baseClasses} bg-amber-50 text-amber-700 border border-amber-100`}>Últimas {stock}</span>;
    return <span className={`${baseClasses} bg-[#E7F3EF] text-[#3D7A65]`}>{stock} en Stock</span>;
  };

  return (
    <div className="min-h-screen bg-[#FDF8F3] p-8 font-sans">
      <div className="max-w-6xl mx-auto text-[#4A3F39]">
        
        {/* Header Aura Terra */}
        <div className="bg-white rounded-[32px] shadow-sm p-10 mb-8 border border-[#E8E2DA]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-[#7C6E65]">
                <IconStack2 size={24} stroke={1.5} />
                <span className="text-xs uppercase tracking-[0.2em] font-bold text-[#A6998F]">Control de Inventario</span>
              </div>
              <h1 className="text-4xl font-light italic tracking-tight">Variantes</h1>
              <p className="text-[#8C7E74] font-light">Gestiona tallas y existencias por producto</p>
            </div>
            
            <button
              onClick={handleOpenDialog}
              className="flex items-center justify-center gap-2 bg-[#7C6E65] text-[#FDF8F3] px-8 py-4 rounded-full hover:bg-[#5F544D] transition-all duration-300 shadow-md active:scale-95 tracking-wide font-medium"
            >
              <IconPlus size={20} />
              Nueva Variante
            </button>
          </div>
        </div>

        {/* Variantes agrupadas por producto */}
        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] p-20 text-center text-[#A6998F] animate-pulse uppercase text-xs tracking-widest font-bold">
              Sincronizando existencias...
            </div>
          ) : error ? (
            <div className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] p-8 text-center text-red-500 italic">{error}</div>
          ) : allVariants.length === 0 ? (
            <div className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] p-20 text-center text-[#A6998F] italic">
              No hay variantes registradas aún.
            </div>
          ) : (



            (() => {

  const categoriasAgrupadas: Record<
    string,
    Record<number, { producto: Producto; variantes: typeof allVariants }>
  > = {};

  allVariants.forEach(v => {

    const producto = v.producto!;

    const nombreCategoria =
      categorias.find(
        c => c.id === producto.idCategoria
      )?.categoria || 'Sin categoría';

    if (!categoriasAgrupadas[nombreCategoria]) {
      categoriasAgrupadas[nombreCategoria] = {};
    }

    const pid = producto.id;

    if (!categoriasAgrupadas[nombreCategoria][pid]) {
      categoriasAgrupadas[nombreCategoria][pid] = {
        producto,
        variantes: []
      };
    }

    categoriasAgrupadas[nombreCategoria][pid].variantes.push(v);
  });

  return Object.entries(categoriasAgrupadas).map(
    ([nombreCategoria, productosCategoria]) => (
      <div key={nombreCategoria} className="space-y-4">

        <div className="px-2 pt-6">
          <h2 className="text-2xl font-bold text-[#4A3F39] border-b border-[#E8E2DA] pb-3">
            {nombreCategoria}
          </h2>
        </div>

        {Object.values(productosCategoria).map(
          ({ producto, variantes }) => (


                
                <div key={producto.id} className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] overflow-hidden">
                  {/* Cabecera del producto */}
                  <div className="px-8 py-5 bg-[#FDF8F3] border-b border-[#F3EEE7] flex items-center gap-3">
                    <div className="p-2 bg-white rounded-xl text-[#7C6E65] border border-[#E8E2DA]">
                      <IconShirt size={18} stroke={1.5} />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.15em] text-[#A6998F] font-bold">
                        {
                          categorias.find(
                            c => c.id === producto.idCategoria
                          )?.categoria || 'Sin categoría'
                        }
                      </p>

                      <p className="font-semibold text-[#4A3F39] tracking-tight">
                        {producto.nombre}
                      </p>
                      <p className="text-[10px] uppercase tracking-[0.15em] text-[#A6998F] font-bold mt-0.5">
                        {variantes.length} {variantes.length === 1 ? 'talla' : 'tallas'} registradas
                      </p>
                    </div>
                  </div>

                  {/* Tabla de variantes del producto */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-[#F3EEE7]">
                          <th className="px-8 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F]">Talla / Tamaño</th>
                          <th className="px-8 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F] text-center">Stock</th>
                          <th className="px-8 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F] text-center">Visibilidad</th>
                          <th className="px-8 py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F] text-center">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F3EEE7]">
                        {variantes.map(variant => (
                          <tr key={variant.id} className={`group hover:bg-[#FDF8F3]/50 transition-colors ${!variant.activo ? 'opacity-50' : ''}`}>
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-2 text-[#4A3F39]">
                                <IconRuler size={15} className="text-[#A6998F]" />
                                <span className="font-semibold text-sm">{variant.tamano}</span>
                              </div>
                            </td>
                            <td className="px-8 py-5 text-center">{stockBadge(variant.stock ?? 0)}</td>
                            <td className="px-8 py-5 text-center">
                              <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest ${variant.activo ? 'text-[#3D7A65]' : 'text-[#A6998F]'}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${variant.activo ? 'bg-[#3D7A65]' : 'bg-[#A6998F]'}`} />
                                {variant.activo ? 'En Venta' : 'Oculto'}
                              </span>
                            </td>
                            <td className="px-8 py-5 text-center">
                              <div className="relative inline-block">
                                <button
                                  onClick={() => setOpenMenuId(openMenuId === variant.id ? null : variant.id)}
                                  className={`p-2 rounded-xl transition-all ${openMenuId === variant.id ? 'bg-[#7C6E65] text-white shadow-md' : 'text-[#7C6E65] hover:bg-[#F3EEE7]'}`}
                                >
                                  <IconToggleLeft size={22} stroke={1.5} />
                                </button>
                                {openMenuId === variant.id && (
                                  <>
                                    <div className="fixed inset-0 z-40" onClick={() => setOpenMenuId(null)} />
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-[#E8E2DA] py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                      <button onClick={() => handleOpenEditDialog(variant)}
                                        className="w-full px-4 py-3 text-left hover:bg-[#FCF9F6] flex items-center gap-2 text-[#7C6E65] text-sm font-medium transition-colors">
                                        <IconEdit size={18} /> Ajustar Detalles
                                      </button>
                                      <button onClick={() => handleToggleVariant(variant)}
                                        className={`w-full px-4 py-3 text-left hover:bg-[#FDF8F3] flex items-center gap-2 text-sm font-medium transition-colors ${variant.activo ? 'text-[#A67C52]' : 'text-[#3D7A65]'}`}>
                                        {variant.activo ? <><IconToggleLeft size={18} /> Ocultar Talla</> : <><IconToggleRight size={18} /> Mostrar Talla</>}
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
            )}
          </div>
        )
      );
    })()
          )}
        </div>

        {/* Modales (Crear / Editar) */}
        {[
          { ref: createDialogRef, title: "Nueva Variante", action: handleCreateVariant, button: "Añadir al Catálogo" },
          { ref: editDialogRef, title: "Ajustar Variante", action: handleUpdateVariant, button: "Guardar Cambios" }
        ].map((modal, idx) => (
          <dialog key={idx} ref={modal.ref} className="rounded-[32px] shadow-2xl backdrop:bg-[#4A3F39]/40 p-0 max-w-lg w-full m-auto overflow-hidden border-none">
            <form onSubmit={modal.action} className="bg-white">
              <div className="p-8 border-b border-[#F3EEE7] flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-light italic">{modal.title}</h2>
                  <p className="text-[10px] text-[#8C7E74] uppercase tracking-widest font-bold mt-1">Sincronización de Stock</p>
                </div>
                <button type="button" onClick={() => modal.ref.current?.close()} className="p-2 hover:bg-[#F3EEE7] rounded-full transition-colors text-[#A6998F]">
                  <IconX size={20} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                {modal.title === "Nueva Variante" ? (
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#7C6E65] ml-1">Producto</label>
                    <select 
                      className="w-full px-5 py-4 bg-[#FDF8F3] border border-[#E8E2DA] rounded-2xl focus:ring-2 focus:ring-[#7C6E65]/20 focus:border-[#7C6E65] outline-none text-[#4A3F39] appearance-none"
                      value={form.id_producto ?? ''}
                      onChange={e => setForm(f => ({ ...f, id_producto: e.target.value ? Number(e.target.value) : undefined }))}
                      required
                    >
                      <option value="">Seleccionar pieza...</option>
                      {products.filter(p => p.activo).map(p => (
                        <option key={p.id} value={p.id}>{p.nombre} — S/ {Number(p.precioVenta).toFixed(2)}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F] ml-1">Producto</label>
                    <div className="w-full px-5 py-4 bg-[#FDF8F3] border border-[#E8E2DA] rounded-2xl text-[#8C7E74] font-medium italic">
                      {allVariants.find(v => v.id === form.id)?.producto?.nombre || 'Pieza Aura Terra'}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#7C6E65] ml-1 text-center block">Talla / Tamaño</label>
                    <input 
                      className="w-full px-5 py-4 bg-[#FDF8F3] border border-[#E8E2DA] rounded-2xl focus:ring-2 focus:ring-[#7C6E65]/20 focus:border-[#7C6E65] outline-none text-center"
                      value={form.tamano ?? ''}
                      onChange={e => setForm(f => ({ ...f, tamano: e.target.value }))}
                      placeholder="S, M, L..." 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#7C6E65] ml-1 text-center block">Stock Actual</label>
                    <input 
                      type="number"
                      min={0}
                      className="w-full px-5 py-4 bg-[#FDF8F3] border border-[#E8E2DA] rounded-2xl focus:ring-2 focus:ring-[#7C6E65]/20 focus:border-[#7C6E65] outline-none text-center"
                      value={form.stock ?? 0}
                      onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))}
                      required 
                    />
                  </div>
                </div>

                {formError && (
                  <div className="p-4 bg-red-50 text-red-600 text-xs rounded-xl border border-red-100 text-center">
                    {formError}
                  </div>
                )}
              </div>

              <div className="p-8 bg-[#FDF8F3] flex gap-4">
                <button type="button" onClick={() => modal.ref.current?.close()}
                  className="flex-1 px-6 py-4 rounded-full border border-[#E8E2DA] text-[#7C6E65] font-medium hover:bg-white transition-all">
                  Cancelar
                </button>
                <button type="submit" disabled={saving}
                  className="flex-[2] bg-[#7C6E65] text-[#FDF8F3] px-6 py-4 rounded-full font-medium shadow-md hover:bg-[#5F544D] transition-all active:scale-95 disabled:opacity-50">
                  {saving ? 'Procesando...' : modal.button}
                </button>
              </div>
            </form>
          </dialog>
        ))}
      </div>
    </div>
  );
}