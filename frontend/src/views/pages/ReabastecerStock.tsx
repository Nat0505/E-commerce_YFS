import { useState, useEffect, useCallback } from 'react';
import { authFetch } from '../../controllers/context/AuthContext';
import { useProduct } from '../../controllers/hooks/useProduct';
import type { VarianteProducto } from '../../models/variant';
import {
  IconTruckDelivery,
  IconPlus,
  IconTrash,
  IconCheck,
  IconPackage,
  IconUser,
  IconMail,
  IconId,
  IconCurrencyDollar,
  IconChevronDown,
  IconRefresh,
  IconBuildingWarehouse,
} from '@tabler/icons-react';

interface LineaForm {
  idVariante: number | '';
  nombreVariante: string;
  cantidad: number | '';
  precioUnitario: number | '';
}

interface DetalleRegistro {
  nombreProducto: string;
  tamano: string;
  cantidad: number;
  precioUnitario: number;
}

interface Registro {
  id: number;
  fecha: string;
  nombreProveedor: string;
  ruc: string;
  correo: string;
  lineas: DetalleRegistro[];
}

const lineaVacia = (): LineaForm => ({
  idVariante: '',
  nombreVariante: '',
  cantidad: '',
  precioUnitario: '',
});

export default function ReabastecerStock() {
  const { products } = useProduct();

  const [variantesPorProducto, setVariantesPorProducto] = useState<
    Record<number, VarianteProducto[]>
  >({});

  const [cargandoVariantes, setCargandoVariantes] = useState(false);

  // FORM
  const [proveedor, setProveedor] = useState('');
  const [ruc, setRuc] = useState('');
  const [correo, setCorreo] = useState('');
  const [lineas, setLineas] = useState<LineaForm[]>([lineaVacia()]);
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // HISTORIAL
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [cargandoRegistros, setCargandoRegistros] = useState(true);

  // CARGAR VARIANTES
  useEffect(() => {
    if (products.length === 0) return;

    setCargandoVariantes(true);

    const fetchAll = async () => {
      const mapa: Record<number, VarianteProducto[]> = {};

      for (const prod of products.filter((p) => p.activo)) {
        try {
          const res = await authFetch(
            `/api/variantes/producto/${prod.id}`
          );

          if (res.ok) {
            const vars: VarianteProducto[] = await res.json();
            mapa[prod.id] = vars.filter((v) => v.activo);
          }
        } catch {
          //
        }
      }

      setVariantesPorProducto(mapa);
      setCargandoVariantes(false);
    };

    fetchAll();
  }, [products]);

  // HISTORIAL
  const fetchRegistros = useCallback(async () => {
    setCargandoRegistros(true);

    try {
      const res = await authFetch('/api/reabastecimiento');

      if (res.ok) {
        const data = await res.json();
        setRegistros(Array.isArray(data) ? data : []);
      }
    } catch {
      //
    } finally {
      setCargandoRegistros(false);
    }
  }, []);

  useEffect(() => {
    fetchRegistros();
  }, [fetchRegistros]);

  // TODAS LAS VARIANTES
  const todasLasVariantes: {
    id: number;
    label: string;
    stock: number;
  }[] = [];

  products
    .filter((p) => p.activo)
    .forEach((prod) => {
      (variantesPorProducto[prod.id] || []).forEach((v) => {
        todasLasVariantes.push({
          id: v.id,
          label: `${prod.nombre} — Talla ${v.tamano}`,
          stock: v.stock ?? 0,
        });
      });
    });

  // MANEJO DE LINEAS
  const actualizarLinea = (
    idx: number,
    campo: keyof LineaForm,
    valor: any
  ) => {
    setLineas((prev) => {
      const copia = [...prev];

      if (campo === 'idVariante') {
        const encontrada = todasLasVariantes.find(
          (v) => v.id === Number(valor)
        );

        copia[idx] = {
          ...copia[idx],
          idVariante: Number(valor),
          nombreVariante: encontrada?.label || '',
        };
      } else {
        copia[idx] = {
          ...copia[idx],
          [campo]: valor,
        };
      }

      return copia;
    });
  };

  const agregarLinea = () => {
    setLineas((prev) => [...prev, lineaVacia()]);
  };

  const eliminarLinea = (idx: number) => {
    if (lineas.length === 1) return;

    setLineas((prev) => prev.filter((_, i) => i !== idx));
  };

  // ENVIAR
  const handleReabastecer = async (e: React.FormEvent) => {
    e.preventDefault();

    setFormError(null);

    if (!proveedor.trim() || !ruc.trim() || !correo.trim()) {
      setFormError('Completa todos los datos del proveedor.');
      return;
    }

    for (const l of lineas) {
      if (!l.idVariante) {
        setFormError(
          'Selecciona un producto-variante en todas las líneas.'
        );
        return;
      }

      if (!l.cantidad || Number(l.cantidad) <= 0) {
        setFormError('La cantidad debe ser mayor a 0.');
        return;
      }

      if (!l.precioUnitario || Number(l.precioUnitario) <= 0) {
        setFormError(
          'El precio unitario debe ser mayor a 0.'
        );
        return;
      }
    }

    setGuardando(true);

    try {
      const payload = {
        proveedor: {
          nombre: proveedor.trim(),
          ruc: ruc.trim(),
          correo: correo.trim(),
        },
        lineas: lineas.map((l) => ({
          idVariante: Number(l.idVariante),
          cantidad: Number(l.cantidad),
          precioUnitario: Number(l.precioUnitario),
        })),
      };

      const res = await authFetch('/api/reabastecimiento', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));

        throw new Error(
          err.message || 'Error al reabastecer'
        );
      }

      setProveedor('');
      setRuc('');
      setCorreo('');
      setLineas([lineaVacia()]);

      fetchRegistros();
    } catch (err: any) {
      setFormError(
        err.message ||
          'Ocurrió un error. Intenta nuevamente.'
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF8F3] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="bg-white rounded-[32px] shadow-sm p-8 mb-8 border border-[#E8E2DA]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">

            <div className="flex items-center gap-5">
              <div className="bg-[#4A3F39] p-4 rounded-2xl shadow-lg shadow-[#4A3F39]/20">
                <IconBuildingWarehouse
                  size={32}
                  className="text-[#FDF8F3]"
                />
              </div>

              <div>
                <h1 className="text-4xl font-sans text-[#746964] uppercase tracking-[0.1em] mb-2">
                  REABASTECIMIENTO
                </h1>

                <p className="text-[12px] uppercase tracking-[0.2em] text-[#A6998F] mt-1 font-sans">
                  Gestión de ingresos y stock
                </p>
              </div>
            </div>

            <button
              onClick={fetchRegistros}
              className="flex items-center justify-center gap-2 bg-[#7C6E65] text-white px-8 py-4 rounded-full hover:bg-[#4A3F39] transition-all duration-300 text-[11px] uppercase tracking-[0.2em] font-sans shadow-md"
            >
              <IconRefresh size={18} />
              Actualizar
            </button>
          </div>
        </div>

        {/* ERROR */}
        {formError && (
          <div className="bg-red-50 border-l-4 border-red-400 text-red-700 px-6 py-4 rounded-xl mb-8 text-sm">
            {formError}
          </div>
        )}

        {/* FORM */}
        <form
          onSubmit={handleReabastecer}
          className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] p-8 mb-8"
        >

          {/* TITULO */}
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-[#F9F6F2] p-3 rounded-2xl">
              <IconTruckDelivery
                size={24}
                className="text-[#4A3F39]"
              />
            </div>

            <div>
              <h2 className="text-2xl font-sans text-[#4A3F39]">
                REGISTRAR INGRESO
              </h2>

              <p className="text-[10px] uppercase tracking-[0.1em] text-[#A6998F] mt-1">
                Datos del proveedor y productos
              </p>
            </div>
          </div>

          {/* DATOS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

            {/* PROVEEDOR */}
            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-[0.1em] font-bold text-[#A6998F]">
                Proveedor
              </label>

              <div className="relative">
                <IconUser
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E8E2DA]"
                />

                <input
                  value={proveedor}
                  onChange={(e) =>
                    setProveedor(e.target.value)
                  }
                  className="w-full pl-12 pr-4 py-3 bg-[#F9F6F2] border border-transparent rounded-xl focus:bg-white focus:border-[#7C6E65] transition-all text-sm outline-none"
                  placeholder="Nombre proveedor"
                  required
                />
              </div>
            </div>

            {/* RUC */}
            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-[0.1em] font-bold text-[#A6998F]">
                RUC
              </label>

              <div className="relative">
                <IconId
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E8E2DA]"
                />

                <input
                  value={ruc}
                  onChange={(e) => setRuc(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-[#F9F6F2] border border-transparent rounded-xl focus:bg-white focus:border-[#7C6E65] transition-all text-sm outline-none"
                  placeholder="20XXXXXXXXX"
                  required
                />
              </div>
            </div>

            {/* CORREO */}
            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-[0.1em] font-bold text-[#A6998F]">
                Correo
              </label>

              <div className="relative">
                <IconMail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E8E2DA]"
                />

                <input
                  type="email"
                  value={correo}
                  onChange={(e) =>
                    setCorreo(e.target.value)
                  }
                  className="w-full pl-12 pr-4 py-3 bg-[#F9F6F2] border border-transparent rounded-xl focus:bg-white focus:border-[#7C6E65] transition-all text-sm outline-none"
                  placeholder="correo@empresa.com"
                  required
                />
              </div>
            </div>
          </div>

          {/* LINEAS */}
          <div className="space-y-4">

            <div className="flex items-center justify-between">
              <h3 className="text-[12px] uppercase tracking-[0.1em] font-bold text-[#A6998F]">
                Productos Recibidos
              </h3>
                            {cargandoVariantes && (
                <p className="text-[10px] uppercase tracking-[0.15em] text-[#A6998F] mt-2">
                  Cargando variantes disponibles...
                </p>
              )}

              <button
                type="button"
                onClick={agregarLinea}
                className="flex items-center gap-2 bg-[#F9F6F2] hover:bg-[#EEE6DD] text-[#4A3F39] px-5 py-2 rounded-full text-[10px] uppercase tracking-[0.15em] font-bold transition-all"
              >
                <IconPlus size={14} />
                Agregar
              </button>
            </div>

            {lineas.map((linea, idx) => (
              <div
                key={idx}
                className="bg-[#F9F6F2] border border-[#E8E2DA] rounded-2xl p-5"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">

                  {/* PRODUCTO */}
                  <div className="lg:col-span-6">
                    <label className="text-[9px] uppercase tracking-[0.15em] font-bold text-[#A6998F] block mb-2">
                      Producto — Variante
                    </label>

                    <div className="relative">
                      <select
                        value={linea.idVariante}
                        onChange={(e) =>
                          actualizarLinea(
                            idx,
                            'idVariante',
                            e.target.value
                          )
                        }
                        className="w-full px-4 py-3 bg-white border border-[#E8E2DA] rounded-xl text-sm outline-none appearance-none focus:border-[#7C6E65]"
                        required
                      >
                        <option value="">
                          Seleccionar...
                        </option>

                        {todasLasVariantes.map((v) => (
                          <option
                            key={v.id}
                            value={v.id}
                          >
                            {v.label}
                          </option>
                        ))}
                      </select>

                      <IconChevronDown
                        size={16}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A6998F]"
                      />
                    </div>
                  </div>

                  {/* CANTIDAD */}
                  <div className="lg:col-span-2">
                    <label className="text-[9px] uppercase tracking-[0.15em] font-bold text-[#A6998F] block mb-2">
                      Cantidad
                    </label>

                    <input
                      type="number"
                      min={1}
                      value={linea.cantidad}
                      onChange={(e) =>
                        actualizarLinea(
                          idx,
                          'cantidad',
                          e.target.value === ''
                            ? ''
                            : Number(e.target.value)
                        )
                      }
                      className="w-full px-4 py-3 bg-white border border-[#E8E2DA] rounded-xl text-sm outline-none focus:border-[#7C6E65]"
                      placeholder="0"
                      required
                    />
                  </div>

                  {/* PRECIO */}
                  <div className="lg:col-span-3">
                    <label className="text-[9px] uppercase tracking-[0.15em] font-bold text-[#A6998F] block mb-2">
                      Precio
                    </label>

                    <div className="relative">
                      <IconCurrencyDollar
                        size={16}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A6998F]"
                      />

                      <input
                        type="number"
                        min={0.01}
                        step={0.01}
                        value={linea.precioUnitario}
                        onChange={(e) =>
                          actualizarLinea(
                            idx,
                            'precioUnitario',
                            e.target.value === ''
                              ? ''
                              : Number(e.target.value)
                          )
                        }
                        className="w-full pl-10 pr-4 py-3 bg-white border border-[#E8E2DA] rounded-xl text-sm outline-none focus:border-[#7C6E65]"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  {/* ELIMINAR */}
                  <div className="lg:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => eliminarLinea(idx)}
                      disabled={lineas.length === 1}
                      className="h-12 w-12 rounded-xl bg-red-50 hover:bg-red-100 text-red-500 transition-all flex items-center justify-center disabled:opacity-30"
                    >
                      <IconTrash size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* BOTON */}
          <div className="mt-8">
            <button
              type="submit"
              disabled={guardando}
              className="flex items-center justify-center gap-2 bg-[#4A3F39] text-white px-10 py-4 rounded-full hover:bg-[#7C6E65] transition-all duration-300 text-[11px] uppercase tracking-[0.2em] font-sans shadow-lg shadow-[#4A3F39]/20 disabled:opacity-50"
            >
              {guardando ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Procesando...
                </>
              ) : (
                <>
                  <IconTruckDelivery size={18} />
                  Reabastecer Stock
                </>
              )}
            </button>
          </div>
        </form>

        {/* HISTORIAL */}
        <div className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] overflow-hidden">

          <div className="p-8 border-b border-[#E8E2DA]">
            <div className="flex items-center gap-4">
              <div className="bg-[#F9F6F2] p-3 rounded-2xl">
                <IconPackage
                  size={24}
                  className="text-[#4A3F39]"
                />
              </div>

              <div>
                <h2 className="text-2xl font-light italic text-[#4A3F39]">
                  Historial
                </h2>

                <p className="text-[10px] uppercase tracking-[0.2em] text-[#A6998F] mt-1">
                  Registros de ingresos realizados
                </p>
              </div>
            </div>
          </div>

          {cargandoRegistros ? (
            <div className="text-center py-20 text-[10px] uppercase tracking-[0.3em] text-[#A6998F] animate-pulse">
              Cargando historial...
            </div>
          ) : registros.length === 0 ? (
            <div className="p-20 text-center">
              <IconPackage
                size={60}
                className="text-[#E8E2DA] mx-auto mb-6 stroke-[1]"
              />

              <p className="text-[11px] uppercase tracking-[0.2em] text-[#A6998F] font-bold">
                No existen registros aún
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F4EFE9]">

              {registros.map((reg) => (
                <div
                  key={reg.id}
                  className="p-8 hover:bg-[#FDF8F3]/40 transition-colors"
                >

                  {/* TOP */}
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="bg-green-50 p-2 rounded-full">
                          <IconCheck
                            size={16}
                            className="text-green-600"
                          />
                        </div>

                        <h3 className="text-lg font-bold text-[#4A3F39]">
                          {reg.nombreProveedor}
                        </h3>

                        <span className="text-[9px] uppercase tracking-widest font-bold px-3 py-1 rounded-full bg-[#F9F6F2] text-[#7C6E65] border border-[#E8E2DA]">
                          RUC {reg.ruc}
                        </span>
                      </div>

                      <p className="text-sm text-[#A6998F]">
                        {reg.correo}
                      </p>
                    </div>

                    <div className="text-[10px] uppercase tracking-[0.15em] text-[#A6998F]">
                      {new Date(reg.fecha).toLocaleString('es-PE')}
                    </div>
                  </div>

                  {/* LINEAS */}
                  <div className="space-y-3">
                    {(reg.lineas || []).map((l, i) => (
                      <div
                        key={i}
                        className="bg-[#F9F6F2] border border-[#E8E2DA] rounded-2xl px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="bg-white p-2 rounded-xl border border-[#E8E2DA]">
                            <IconPackage
                              size={16}
                              className="text-[#7C6E65]"
                            />
                          </div>

                          <div>
                            <p className="text-sm font-bold text-[#4A3F39]">
                              {l.nombreProducto}
                            </p>

                            <p className="text-xs text-[#A6998F] uppercase tracking-wide">
                              Talla {l.tamano}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-6 text-sm">
                          <span className="text-green-700 font-bold">
                            +{l.cantidad} uds
                          </span>

                          <span className="text-[#7C6E65] font-semibold">
                            S/. {Number(l.precioUnitario).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}