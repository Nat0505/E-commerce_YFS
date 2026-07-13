import { useRef, useState } from 'react';
import { useProduct } from '../../../controllers/hooks/useProduct';
import { useCategory } from '../../../controllers/hooks/useCategory';
import type { Producto } from '../../../models/product';
import {
  IconPlus,
  IconEdit,
  IconToggleLeft,
  IconToggleRight,
  IconPackage,
  IconPhoto,
  IconX,
  IconDotsVertical,
  IconTrash,
} from '@tabler/icons-react';

export default function ProductAdmin() {
  const { products, loading, error, createProduct, updateProduct, toggleProduct } = useProduct();
  const { categorias } = useCategory();
  const [form, setForm] = useState<Partial<Producto> & { imagen?: File }>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const editDialogRef = useRef<HTMLDialogElement>(null);

  const handleOpenDialog = () => {
    setForm({});
    setFormError(null);
    dialogRef.current?.showModal();
  };

  const handleCloseDialog = () => {
    dialogRef.current?.close();
  };

  const handleOpenEditDialog = (product: Producto) => {
    const { imagen, ...rest } = product;
    setForm({ ...rest });
    setFormError(null);
    editDialogRef.current?.showModal();
  };

  const handleCloseEditDialog = () => {
    editDialogRef.current?.close();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, files } = e.target as any;
    setForm(f => ({ ...f, [name]: files ? files[0] : value }));
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.nombre || !form.descripcion || !form.idCategoria || !form.precioVenta) {
      setFormError('Todos los campos son requeridos');
      return;
    }
    setSaving(true);
    try {
      await createProduct(form as any);
      handleCloseDialog();
      setForm({});
    } catch (err: any) {
      setFormError(err.message || 'Error de red');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.id || !form.nombre || !form.descripcion || !form.idCategoria || !form.precioVenta) {
      setFormError('Todos los campos son requeridos');
      return;
    }
    setSaving(true);
    try {
      await updateProduct(form.id, form as any);
      handleCloseEditDialog();
    } catch (err: any) {
      setFormError(err.message || 'Error de red');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleProduct = async (product: Producto) => {
    try {
      await toggleProduct(product);
    } catch (err: any) {
      setFormError(err.message || 'Error de red');
    }
  };

  const handleDeleteProduct = async (id: number) => {
  const confirmDelete = window.confirm(
    '¿Deseas eliminar este producto?'
  );

  if (!confirmDelete) return;

  try {
    const token = localStorage.getItem('aurem_token');

    const response = await fetch(
      `http://localhost:3000/api/productos/${id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('No se pudo eliminar');
    }

    window.location.reload();
  } catch (err: any) {
    setFormError(err.message || 'Error al eliminar');
  }
};

  return (
    <div className="min-h-screen bg-[#FDF8F3] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Editorial */}
        <div className="bg-white rounded-[32px] shadow-sm p-8 mb-8 border border-[#E8E2DA]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="bg-[#4A3F39] p-4 rounded-2xl shadow-lg shadow-[#4A3F39]/20">
                <IconPackage size={32} className="text-[#FDF8F3]" />
              </div>
              <div>
                <h1 className="text-4xl font-sans text-[#746964] uppercase tracking-[0.15em] mb-2">PRODUCTOS</h1>
                <p className="text-[12px] uppercase tracking-[0.2em] text-[#A6998F] mt-1 font-sans">Gestión de inventario y precios</p>
              </div>
            </div>
            <button
              onClick={handleOpenDialog}
              className="flex items-center justify-center gap-2 bg-[#7C6E65] text-white px-8 py-4 rounded-full 
              hover:bg-[#4A3F39] transition-all duration-300 text-[11px] uppercase tracking-[0.2em] font-sans shadow-md"
            >
              <IconPlus size={18} />
              Nuevo Producto
            </button>
          </div>
        </div>

        {(error || formError) && (
          <div className="bg-red-50 border-l-4 border-red-400 text-red-700 px-6 py-4 rounded-xl mb-8 text-sm flex items-center gap-3">
            <IconX size={18} />
            {error || formError}
          </div>
        )}

        {loading ? (
          <div className="text-center py-20 text-[10px] uppercase tracking-[0.3em] text-[#A6998F] animate-pulse">
            Sincronizando catálogo...
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-[32px] border border-dashed border-[#E8E2DA] p-20 text-center">
            <IconPackage size={60} className="text-[#E8E2DA] mx-auto mb-6 stroke-[1]" />
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#A6998F] font-bold">No se han registrado piezas aún</p>
          </div>
        ) : (
          <div className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#F9F6F2] border-b border-[#E8E2DA]">
                    <th className="px-8 py-5 text-[12px] uppercase tracking-[0.25em] font-sans text-[#746964]">ID</th>
                    <th className="px-8 py-5 text-[12px] uppercase tracking-[0.25em] font-sans text-[#746964]">Pieza</th>
                    <th className="px-8 py-5 text-[12px] uppercase tracking-[0.25em] font-sans text-[#746964] hidden lg:table-cell">Descripción</th>
                    <th className="px-8 py-5 text-[12px] uppercase tracking-[0.25em] font-sans text-[#746964]">Categoría</th>
                    <th className="px-8 py-5 text-[12px] uppercase tracking-[0.25em] font-sans text-[#746964]">Precio</th>
                    <th className="px-8 py-5 text-[12px] uppercase tracking-[0.25em] font-sans text-[#746964] text-center">Estado</th>
                    <th className="px-8 py-5 text-[12px] uppercase tracking-[0.25em] font-sans text-[#746964] text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F9F6F2]">
                  {products.map((product) => (
                    <tr key={product.id} className="group hover:bg-[#FDF8F3]/50 transition-colors">
                      <td className="px-8 py-6 text-xs font-bold text-[#A6998F]">#{product.id}</td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="h-14 w-14 rounded-xl overflow-hidden bg-[#F9F6F2] border border-[#E8E2DA] flex-shrink-0">
                            {product.imagen ? (
                              <img src={`/uploads/${product.imagen}`} alt={product.nombre} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-[#E8E2DA]"><IconPhoto size={20} /></div>
                            )}
                          </div>
                          <span className="text-sm font-bold text-[#4A3F39] uppercase tracking-wider">{product.nombre}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 hidden lg:table-cell">
                        <p className="text-xs text-[#7C6E65] line-clamp-2 leading-relaxed max-w-xs">{product.descripcion}</p>
                      </td>
                      <td className="px-8 py-6 text-xs text-[#7C6E65]">
                        <span className="bg-[#F9F6F2] px-3 py-1 rounded-full border border-[#E8E2DA]">
                          {categorias.find(c => c.id === product.idCategoria)?.categoria || '-'}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-sm font-bold text-[#4A3F39]">S/. {Number(product.precioVenta).toFixed(2)}</span>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className={`text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded-full ${
                          product.activo ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-gray-50 text-gray-400 border border-gray-100'
                        }`}>
                          {product.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center justify-center relative">
                          <button
                            className="p-2 text-[#A6998F] hover:text-[#4A3F39] hover:bg-[#F9F6F2] rounded-full transition-all"
                            onClick={() => setOpenMenuId(openMenuId === product.id ? null : product.id)}
                          >
                            <IconDotsVertical size={20} />
                          </button>
                          {openMenuId === product.id && (
                            <>
                              <div className="fixed inset-0 z-40" onClick={() => setOpenMenuId(null)}></div>
                              <div className="absolute right-0 top-12 bg-white z-50 rounded-2xl shadow-xl border border-[#E8E2DA] py-3 min-w-48 overflow-hidden animate-in fade-in slide-in-from-top-2">
                                <button
                                  className="w-full flex items-center gap-3 px-5 py-3 text-[10px] uppercase tracking-widest font-bold text-[#7C6E65] 
                                  hover:bg-[#FDF8F3] transition-colors text-left"
                                  onClick={() => { handleOpenEditDialog(product); setOpenMenuId(null); }}
                                >
                                  <IconEdit size={16} /><span>Editar Pieza</span>
                                </button>
                                <button
                                  className={`w-full flex items-center gap-3 px-5 py-3 text-[10px] uppercase tracking-widest font-bold
                                     transition-colors text-left ${
                                    product.activo ? 'text-[#7C6E65]' : 'hover:bg-[#FDF8F3]'
                                  }`}
                                  onClick={() => { handleToggleProduct(product); setOpenMenuId(null); }}
                                >
                                  {product.activo ? <IconToggleLeft size={16} /> : <IconToggleRight size={16} />}
                                  <span>{product.activo ? 'Desactivar' : 'Activar'}</span>
                                </button>
                                <button
                                  className="w-full flex items-center gap-3 px-5 py-3 text-[10px] 
                                  uppercase tracking-widest font-bold text-[#7C6E65] hover:bg-[#FDF8F3] transition-colors text-left"
                                  onClick={() => {
                                    handleDeleteProduct(product.id);
                                    setOpenMenuId(null);
                                  }}
                                >
  <IconTrash size={16} />
  <span>Eliminar</span>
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
        )}

        {/* Dialogs con Estilo Editorial */}
        {[
          { ref: dialogRef, title: 'Nueva Pieza', icon: <IconPackage />, color: '#7C6E65', handler: handleCreateProduct, btnTxt: 'Crear Producto' },
          { ref: editDialogRef, title: 'Editar Pieza', icon: <IconEdit />, color: '#4A3F39', handler: handleUpdateProduct, btnTxt: 'Guardar Cambios' }
        ].map((modal, idx) => (
          <dialog key={idx} ref={modal.ref} className="rounded-[32px] shadow-2xl backdrop:bg-[#4A3F39]/40 p-0 max-w-2xl w-full m-auto overflow-hidden">
            <form onSubmit={modal.handler} className="bg-white">
              <div className="flex items-center justify-between p-8 border-b border-[#E8E2DA]">
                <div className="flex items-center gap-4">
                  <div className="bg-[#F9F6F2] p-3 rounded-2xl text-[#4A3F39]">{modal.icon}</div>
                  <h2 className="text-2xl font-light italic text-[#4A3F39]">{modal.title}</h2>
                </div>
                <button type="button" onClick={idx === 0 ? handleCloseDialog : handleCloseEditDialog} className="p-2 hover:bg-[#F9F6F2] rounded-full transition-colors">
                  <IconX size={20} className="text-[#A6998F]" />
                </button>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#A6998F]">Nombre del Producto</label>
                  <div className="relative">
                    <IconPackage size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E8E2DA]" />
                    <input type="text" name="nombre" required value={form.nombre || ''} onChange={handleChange}
                      className="w-full pl-12 pr-4 py-3 bg-[#F9F6F2] border border-transparent rounded-xl focus:bg-white focus:border-[#7C6E65] transition-all text-sm outline-none"
                      placeholder="Ej: Cardigan Alpaca" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#A6998F]">Descripción de la Pieza</label>
                  <textarea name="descripcion" required value={form.descripcion || ''} onChange={handleChange} rows={3}
                    className="w-full px-4 py-3 bg-[#F9F6F2] border border-transparent rounded-xl focus:bg-white focus:border-[#7C6E65] transition-all text-sm outline-none resize-none"
                    placeholder="Detalles de materiales y confección..." />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#A6998F]">Categoría</label>
                    <select name="idCategoria" required value={form.idCategoria || ''} onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#F9F6F2] border border-transparent rounded-xl focus:bg-white focus:border-[#7C6E65] transition-all text-sm outline-none appearance-none">
                      <option value="">Seleccionar...</option>
                      {categorias.filter(c => c.activo).map(c => (
                        <option key={c.id} value={c.id}>{c.categoria}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#A6998F]">Precio (S/.)</label>
                    <input type="number" name="precioVenta" required step="0.01" value={form.precioVenta || ''} onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#F9F6F2] border border-transparent rounded-xl focus:bg-white focus:border-[#7C6E65] transition-all text-sm outline-none"
                      placeholder="0.00" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#A6998F]">Fotografía</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-[#E8E2DA] border-dashed rounded-2xl hover:border-[#7C6E65] transition-colors relative">
                    <input type="file" name="imagen" accept="image/*" onChange={handleChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <div className="space-y-2 text-center">
                      <IconPhoto className="mx-auto h-12 w-12 text-[#E8E2DA] stroke-[1]" />
                      <p className="text-xs text-[#7C6E65]">
                        {form.imagen ? (form.imagen as any).name : 'Haz clic para subir o arrastra una imagen'}
                      </p>
                    </div>
                  </div>
                </div>

                {formError && <div className="text-[10px] uppercase tracking-widest font-bold text-red-500 bg-red-50 p-3 rounded-lg text-center">{formError}</div>}
              </div>

              <div className="p-8 bg-[#F9F6F2] flex gap-4">
                <button type="submit" disabled={saving}
                  className="flex-1 bg-[#4A3F39] text-white py-4 rounded-full text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-[#7C6E65] transition-all disabled:opacity-50 shadow-lg shadow-[#4A3F39]/20">
                  {saving ? 'Procesando...' : modal.btnTxt}
                </button>
                <button type="button" onClick={idx === 0 ? handleCloseDialog : handleCloseEditDialog} disabled={saving}
                  className="flex-1 bg-white border border-[#E8E2DA] text-[#7C6E65] py-4 rounded-full text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-gray-50 transition-all disabled:opacity-50">
                  Cancelar
                </button>
              </div>
            </form>
          </dialog>
        ))}
      </div>
    </div>
  );
}