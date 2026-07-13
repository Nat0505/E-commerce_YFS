import { useRef, useState } from 'react';
import { useCategory } from '../../../controllers/hooks/useCategory';
import {
  IconPlus,
  IconToggleLeft,
  IconToggleRight,
  IconCategory,
  IconPhoto,
  IconX,
  IconTrash,
} from '@tabler/icons-react';

export default function CategoryAdmin() {
  const { categorias, loading, error, createCategory, toggleCategory } =
    useCategory();

  const [name, setName] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);

  const handleOpenDialog = () => {
    setName('');
    setImage(null);
    setFormError(null);
    dialogRef.current?.showModal();
  };

  const handleCloseDialog = () => {
    dialogRef.current?.close();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name) {
      setFormError('El nombre es requerido');
      return;
    }

    // EVITAR DUPLICADOS
    const existe = categorias.some(
      (cat) =>
        cat.categoria.trim().toLowerCase() ===
        name.trim().toLowerCase()
    );

    if (existe) {
      setFormError('La categoría ya existe');
      return;
    }

    setSaving(true);

    try {
      await createCategory(name, image || undefined);
      handleCloseDialog();
    } catch (err: any) {
      setFormError(err.message || 'Error de red');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleCategory = async (cat: any) => {
    try {
      await toggleCategory(cat);
    } catch (err: any) {
      setFormError(err.message || 'Error de red');
    }
  };

  // ELIMINAR CATEGORÍA
  const handleDeleteCategory = async (id: number) => {
    const confirmDelete = window.confirm(
      '¿Deseas eliminar esta categoría?'
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem('aurem_token');

      const response = await fetch(
        `http://localhost:3000/api/categorias/${id}`,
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
    <div className="min-h-screen bg-[#FDF8F3] p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-[32px] shadow-sm p-10 mb-8 border border-[#E8E2DA]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-[#7C6E65]">
                <IconCategory size={24} stroke={1.5} />
                <span className="text-xs uppercase tracking-[0.2em] font-bold">
                  Panel de Gestión
                </span>
              </div>

              <h1 className="text-4xl font-light text-[#4A3F39] italic tracking-tight">
                Categorías
              </h1>

              <p className="text-[#8C7E74] font-light">
                Organiza tu catálogo artesanal
              </p>
            </div>

            <button
              onClick={handleOpenDialog}
              className="group flex items-center justify-center gap-2 bg-[#7C6E65] text-[#FDF8F3] px-8 py-4 rounded-full hover:bg-[#5F544D] transition-all duration-300 shadow-md hover:shadow-lg active:scale-95"
            >
              <IconPlus
                size={20}
                className="group-hover:rotate-90 transition-transform duration-300"
              />

              <span className="font-medium tracking-wide">
                Nueva Categoría
              </span>
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 px-6 py-4 rounded-2xl mb-6 text-sm">
            {error}
          </div>
        )}

        {/* Content Section */}
        {loading ? (
          <div className="bg-white/50 backdrop-blur-sm rounded-[32px] p-20 text-center border border-[#E8E2DA]">
            <div className="inline-block animate-pulse text-[#7C6E65] tracking-widest uppercase text-xs font-bold">
              Cargando Colecciones...
            </div>
          </div>
        ) : categorias.length === 0 ? (
          <div className="bg-white rounded-[32px] p-20 text-center border border-[#E8E2DA]">
            <IconCategory
              size={48}
              stroke={1}
              className="text-[#C2B7AD] mx-auto mb-4"
            />

            <p className="text-[#8C7E74] italic">
              No hay categorías registradas aún.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F3EEE7]">
                    <th className="px-8 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F]">
                      Ref.
                    </th>

                    <th className="px-8 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F]">
                      Nombre
                    </th>

                    <th className="px-8 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F] text-center">
                      Vista Previa
                    </th>

                    <th className="px-8 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F] text-center">
                      Estado
                    </th>

                    <th className="px-8 py-6 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F] text-center">
                      Acciones
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F3EEE7]">
                  {categorias.map((cat) => (
                    <tr
                      key={cat.id}
                      className="group hover:bg-[#FDF8F3]/50 transition-colors"
                    >
                      <td className="px-8 py-6 text-sm font-medium text-[#A6998F]">
                        #{cat.id.toString().padStart(3, '0')}
                      </td>

                      <td className="px-8 py-6">
                        <span
                          className={`text-[#4A3F39] font-medium tracking-wide ${
                            !cat.activo
                              ? 'line-through opacity-40'
                              : ''
                          }`}
                        >
                          {cat.categoria}
                        </span>
                      </td>

                      <td className="px-8 py-6">
                        <div className="flex justify-center">
                          {cat.imagen ? (
                            <img
                              src={`/uploads/${cat.imagen}`}
                              alt={cat.categoria}
                              className="h-14 w-14 object-cover rounded-2xl shadow-sm border border-[#E8E2DA] group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <div className="h-14 w-14 bg-[#F3EEE7] rounded-2xl flex items-center justify-center">
                              <IconPhoto
                                size={20}
                                className="text-[#C2B7AD]"
                              />
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-8 py-6 text-center">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                            cat.activo
                              ? 'bg-[#E7F3EF] text-[#3D7A65]'
                              : 'bg-[#F3E7E7] text-[#7A3D3D]'
                          }`}
                        >
                          {cat.activo ? 'Visible' : 'Oculto'}
                        </span>
                      </td>

                      <td className="px-8 py-6">
                        <div className="flex items-center justify-center relative">
                          <button
                            className={`p-2 rounded-xl transition-all ${
                              openMenuId === cat.id
                                ? 'bg-[#7C6E65] text-white shadow-md'
                                : 'text-[#7C6E65] hover:bg-[#F3EEE7]'
                            }`}
                            onClick={() =>
                              setOpenMenuId(
                                openMenuId === cat.id ? null : cat.id
                              )
                            }
                          >
                            <IconToggleLeft
                              size={22}
                              stroke={1.5}
                            />
                          </button>

                          {openMenuId === cat.id && (
                            <>
                              <div
                                className="fixed inset-0 z-40"
                                onClick={() =>
                                  setOpenMenuId(null)
                                }
                              />

                              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-xl border border-[#E8E2DA] py-2 z-50">
                                <button
                                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                                    cat.activo
                                      ? 'text-[#A67C52] hover:bg-[#FCF9F6]'
                                      : 'text-[#3D7A65] hover:bg-[#F4FAF8]'
                                  }`}
                                  onClick={() => {
                                    handleToggleCategory(cat);
                                    setOpenMenuId(null);
                                  }}
                                >
                                  {cat.activo ? (
                                    <IconToggleLeft size={18} />
                                  ) : (
                                    <IconToggleRight size={18} />
                                  )}

                                  {cat.activo
                                    ? 'Pausar Visibilidad'
                                    : 'Habilitar'}
                                </button>

                                {/* BOTÓN ELIMINAR */}
                                <button
                                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium 
                                  text-[#A67C52] hover:bg-[#FCF9F6] transition-colors"
                                  onClick={() => {
                                    handleDeleteCategory(cat.id);
                                    setOpenMenuId(null);
                                  }}
                                >
                                  <IconTrash size={18} />
                                  Eliminar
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

        {/* Modal */}
        <dialog
          ref={dialogRef}
          className="rounded-[32px] shadow-2xl backdrop:bg-[#4A3F39]/40 p-0 max-w-lg w-full m-auto overflow-hidden border-none"
        >
          <form
            onSubmit={handleCreateCategory}
            className="bg-white"
          >
            <div className="p-8 border-b border-[#F3EEE7] flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-light text-[#4A3F39] italic">
                  Nueva Colección
                </h2>

                <p className="text-xs text-[#8C7E74] uppercase tracking-widest font-bold mt-1">
                  Aura Terra Design
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseDialog}
                className="p-2 hover:bg-[#F3EEE7] rounded-full transition-colors text-[#A6998F]"
              >
                <IconX size={20} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#7C6E65] ml-1">
                  Nombre de Categoría
                </label>

                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  className="w-full px-5 py-4 bg-[#FDF8F3] border border-[#E8E2DA] rounded-2xl focus:ring-2 focus:ring-[#7C6E65]/20 focus:border-[#7C6E65] outline-none text-[#4A3F39]"
                  placeholder="Ej: Accesorios de Lino"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#7C6E65] ml-1">
                  Imagen de Portada
                </label>

                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#E8E2DA] rounded-[24px] cursor-pointer hover:bg-[#FDF8F3] hover:border-[#7C6E65]/40 transition-all">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <IconPhoto
                      size={28}
                      stroke={1}
                      className="text-[#A6998F] mb-2"
                    />

                    <p className="text-xs text-[#8C7E74]">
                      {image
                        ? image.name
                        : 'Subir archivo de imagen'}
                    </p>
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setImage(
                        e.target.files?.[0] || null
                      )
                    }
                    className="hidden"
                  />
                </label>
              </div>

              {formError && (
                <div className="p-4 bg-red-50 text-red-600 text-xs rounded-xl border border-red-100">
                  {formError}
                </div>
              )}
            </div>

            <div className="p-8 bg-[#FDF8F3] flex gap-4">
              <button
                type="button"
                onClick={handleCloseDialog}
                disabled={saving}
                className="flex-1 px-6 py-4 rounded-full border border-[#E8E2DA] text-[#7C6E65] font-medium hover:bg-white transition-all disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex-[2] bg-[#7C6E65] text-[#FDF8F3] px-6 py-4 rounded-full font-medium shadow-md hover:bg-[#5F544D] transition-all active:scale-95 disabled:opacity-50"
              >
                {saving
                  ? 'Guardando...'
                  : 'Crear Colección'}
              </button>
            </div>
          </form>
        </dialog>
      </div>
    </div>
  );
}