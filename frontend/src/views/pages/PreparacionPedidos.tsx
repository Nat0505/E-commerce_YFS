import { useEffect, useState, useRef } from 'react';
import { authFetch } from '../../controllers/context/AuthContext';
import {
  IconPackage,
  IconUser,
  IconHome,
  IconTruck,
  IconClock,
  IconClipboardCheck,
  IconX,
  IconCheck,
  IconSearch,
  IconReceipt,
  IconTag,
} from '@tabler/icons-react';

interface ProductoPedido {
  id: number;
  idVariante: number;
  nombreProducto: string;
  tamano: string;
  cantidad: number;
  precioUnitario: number;
  precioPromocion: number | null;
}

interface Pedido {
  id: number;
  fecha: string;
  proceso: string;
  total: number;
  nombre: string;
  apellido: string;
  direccion?: string;
  distrito?: string;
  idZonaDelivery?: number;
  costoEnvio: number;
  subtotal: number;
  descuentos: number;
  productos: ProductoPedido[];
}

export default function PreparacionPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPedido, setSelectedPedido] =
    useState<Pedido | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const dialogRef = useRef<HTMLDialogElement>(null);
  const confirmFinalRef =
    useRef<HTMLDialogElement>(null);
  const exitoDialogRef =
    useRef<HTMLDialogElement>(null);

  // FETCH
  const fetchPedidos = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await authFetch('/api/pedidos');

      if (!res.ok)
        throw new Error('Error al cargar pedidos');

      const data = await res.json();

      const filtrados = Array.isArray(data)
        ? data.filter(
            (p: Pedido) =>
              p.proceso === 'solicitud_recibida'
          )
        : [];

      setPedidos(filtrados);
    } catch {
      setError('Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPedidos();
  }, []);

  // BUSQUEDA
  const pedidosFiltrados = pedidos.filter((p) => {
    const q = busqueda.trim().toLowerCase();

    if (!q) return true;

    const porId = String(p.id).includes(q);

    const porNombre = `${p.nombre} ${p.apellido}`
      .toLowerCase()
      .includes(q);

    return porId || porNombre;
  });

  // MODAL
  const abrirModal = (pedido: Pedido) => {
    setSelectedPedido(pedido);
    dialogRef.current?.showModal();
  };

  const cerrarModal = () => {
    dialogRef.current?.close();
    setSelectedPedido(null);
  };

  const abrirConfirmFinal = () => {
    dialogRef.current?.close();
    confirmFinalRef.current?.showModal();
  };

  // CONFIRMAR
  const confirmarPreparacion = async () => {
    if (!selectedPedido) return;

    setProcesando(true);

    try {
      const res = await authFetch(
        `/api/pedidos/${selectedPedido.id}/estado`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            proceso: 'en_preparacion',
          }),
        }
      );

      if (!res.ok)
        throw new Error('Error al actualizar');

      confirmFinalRef.current?.close();
      exitoDialogRef.current?.showModal();
    } catch {
      alert('Error al confirmar preparación');
    } finally {
      setProcesando(false);
    }
  };

  const cerrarExito = () => {
    exitoDialogRef.current?.close();
    setSelectedPedido(null);
    fetchPedidos();
  };

  return (
    <div className="min-h-screen bg-[#FDF8F3] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="bg-white rounded-[32px] shadow-sm p-8 mb-8 border border-[#E8E2DA]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">

            <div className="flex items-center gap-5">
              <div className="bg-[#4A3F39] p-4 rounded-2xl shadow-lg shadow-[#4A3F39]/20">
                <IconClipboardCheck
                  size={32}
                  className="text-[#FDF8F3]"
                />
              </div>

              <div>
                <h1 className="text-4xl font-sans text-[#746964] uppercase tracking-[0.1em] mb-2">
                  PREPARACIÓN
                </h1>

                <p className="text-[12px] uppercase tracking-[0.2em] text-[#A6998F] font-sans">
                  Gestión de pedidos pendientes
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* BUSCADOR */}
        <div className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] px-6 py-5 mb-8">
          <div className="relative">
            <IconSearch
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A6998F]"
            />

            <input
              type="text"
              placeholder="Buscar por pedido o cliente..."
              value={busqueda}
              onChange={(e) =>
                setBusqueda(e.target.value)
              }
              className="w-full pl-12 pr-12 py-4 bg-[#F9F6F2] border border-transparent rounded-2xl focus:bg-white focus:border-[#7C6E65] outline-none transition-all text-sm"
            />

            {busqueda && (
              <button
                onClick={() => setBusqueda('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A6998F] hover:text-[#4A3F39]"
              >
                <IconX size={18} />
              </button>
            )}
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 text-red-700 px-6 py-4 rounded-xl mb-8 text-sm">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="text-center py-20 text-[10px] uppercase tracking-[0.3em] text-[#A6998F] animate-pulse">
            Cargando pedidos...
          </div>
        ) : pedidosFiltrados.length === 0 ? (
          <div className="bg-white rounded-[32px] border border-dashed border-[#E8E2DA] p-20 text-center">
            <IconPackage
              size={60}
              className="text-[#E8E2DA] mx-auto mb-6 stroke-[1]"
            />

            <p className="text-[11px] uppercase tracking-[0.2em] text-[#A6998F] font-bold">
              No hay pedidos pendientes
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            {pedidosFiltrados.map((pedido) => {
              const esRecojo =
                !pedido.idZonaDelivery;

              return (
                <div
                  key={pedido.id}
                  className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] overflow-hidden hover:shadow-md transition-all"
                >

                  {/* TOP */}
                  <div className="bg-[#F9F6F2] border-b border-[#E8E2DA] p-6">

                    <div className="flex items-start justify-between gap-4">

                      <div>

                        <div className="flex items-center gap-2 mb-3">
                          <IconReceipt
                            size={18}
                            className="text-[#7C6E65]"
                          />

                          <span className="text-sm font-bold text-[#4A3F39] uppercase tracking-wider">
                            Pedido #{pedido.id}
                          </span>
                        </div>

                        <div className="space-y-2">

                          <div className="flex items-center gap-2 text-xs text-[#7C6E65]">
                            <IconClock size={14} />

                            <span>
                              {new Date(
                                pedido.fecha
                              ).toLocaleDateString(
                                'es-PE',
                                {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                }
                              )}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-[#7C6E65]">
                            <IconUser size={14} />

                            <span className="font-semibold">
                              {pedido.nombre}{' '}
                              {pedido.apellido}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span className="text-[10px] uppercase tracking-widest font-bold px-4 py-2 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-100">
                        Solicitud recibida
                      </span>
                    </div>
                  </div>

                  {/* BODY */}
                  <div className="p-6 space-y-6">

                    {/* ENTREGA */}
                    <div className="bg-[#F9F6F2] rounded-2xl border border-[#E8E2DA] p-5">

                      <div className="flex items-center gap-2 mb-2">
                        {esRecojo ? (
                          <IconHome
                            size={18}
                            className="text-[#7C6E65]"
                          />
                        ) : (
                          <IconTruck
                            size={18}
                            className="text-[#7C6E65]"
                          />
                        )}

                        <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#746964]">
                          {esRecojo
                            ? 'Recojo en tienda'
                            : 'Delivery'}
                        </span>
                      </div>

                      <p className="text-sm text-[#7C6E65] leading-relaxed">
                        {esRecojo
                          ? 'Av. Aviación 5095, Galería Nuevo Polvos Rosados'
                          : pedido.direccion}
                      </p>
                    </div>

                    {/* PRODUCTOS */}
                    <div>

                      <div className="flex items-center gap-2 mb-4">
                        <IconPackage
                          size={18}
                          className="text-[#7C6E65]"
                        />

                        <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#746964]">
                          Productos
                        </span>
                      </div>

                      <div className="space-y-3">

                        {pedido.productos.map((prod) => (
                          <div
                            key={prod.id}
                            className="bg-[#F9F6F2] rounded-2xl border border-[#E8E2DA] p-4"
                          >

                            <div className="flex items-start justify-between gap-4">

                              <div>
                                <h3 className="text-sm font-bold text-[#4A3F39] uppercase tracking-wide">
                                  {prod.nombreProducto}
                                </h3>

                                <p className="text-xs text-[#7C6E65] mt-1">
                                  Talla {prod.tamano} ·
                                  Cantidad:{' '}
                                  {prod.cantidad}
                                </p>
                              </div>

                              <div className="text-right">

                                {prod.precioPromocion !==
                                  null &&
                                prod.precioPromocion <
                                  prod.precioUnitario ? (
                                  <div className="flex flex-col items-end">
                                    <span className="line-through text-[#A6998F] text-xs">
                                      S/.{' '}
                                      {(
                                        prod.precioUnitario *
                                        prod.cantidad
                                      ).toFixed(2)}
                                    </span>

                                    <span className="text-green-600 font-bold text-sm">
                                      S/.{' '}
                                      {(
                                        prod.precioPromocion *
                                        prod.cantidad
                                      ).toFixed(2)}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-sm font-bold text-[#4A3F39]">
                                    S/.{' '}
                                    {(
                                      prod.precioUnitario *
                                      prod.cantidad
                                    ).toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* RESUMEN */}
                    <div className="bg-[#F9F6F2] rounded-2xl border border-[#E8E2DA] p-5 space-y-3">

                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-[#7C6E65]">
                          <IconReceipt size={16} />
                          Subtotal
                        </span>

                        <span className="font-semibold text-[#4A3F39]">
                          S/.{' '}
                          {pedido.subtotal.toFixed(2)}
                        </span>
                      </div>

                      {pedido.descuentos > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 text-green-600">
                            <IconTag size={16} />
                            Descuentos
                          </span>

                          <span className="font-semibold text-green-600">
                            -S/.{' '}
                            {pedido.descuentos.toFixed(
                              2
                            )}
                          </span>
                        </div>
                      )}

                      <div className="border-t border-[#E8E2DA] pt-3 flex items-center justify-between">
                        <span className="flex items-center gap-2 text-sm font-bold text-[#4A3F39] uppercase tracking-wide">
                          <IconCheck
                            size={18}
                            className="text-[#7C6E65]"
                          />
                          Total
                        </span>

                        <span className="text-xl font-bold text-[#4A3F39]">
                          S/. {pedido.total.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* BOTON */}
                    <button
                      onClick={() =>
                        abrirModal(pedido)
                      }
                      className="w-full bg-[#4A3F39] hover:bg-[#7C6E65] text-white py-4 rounded-full text-[11px] uppercase tracking-[0.2em] font-bold transition-all shadow-lg shadow-[#4A3F39]/20 flex items-center justify-center gap-2"
                    >
                      <IconClipboardCheck size={18} />
                      Preparar pedido
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MODAL DETALLE */}
        <dialog
          ref={dialogRef}
          className="rounded-[32px] shadow-2xl backdrop:bg-black/60 p-0 max-w-2xl w-full m-auto"
        >
          {selectedPedido && (
            <div className="bg-white rounded-[32px] overflow-hidden">

              <div className="p-6 border-b border-[#E8E2DA] bg-[#F9F6F2] flex items-center justify-between">

                <div>
                  <h2 className="text-2xl text-[#4A3F39]">
                    Pedido #{selectedPedido.id}
                  </h2>

                  <p className="text-sm text-[#A6998F] mt-1">
                    {selectedPedido.nombre}{' '}
                    {selectedPedido.apellido}
                  </p>
                </div>

                <button
                  onClick={cerrarModal}
                  className="h-10 w-10 rounded-xl bg-white border border-[#E8E2DA] flex items-center justify-center hover:bg-[#F9F6F2]"
                >
                  <IconX size={18} />
                </button>
              </div>

              <div className="p-6 max-h-[60vh] overflow-y-auto">

                <div className="space-y-4">

                  {selectedPedido.productos.map(
                    (prod) => (
                      <div
                        key={prod.id}
                        className="bg-[#F9F6F2] border border-[#E8E2DA] rounded-2xl p-4 flex justify-between"
                      >
                        <div>
                          <h3 className="font-bold text-[#4A3F39]">
                            {prod.nombreProducto}
                          </h3>

                          <p className="text-sm text-[#7C6E65] mt-1">
                            Talla {prod.tamano} ·
                            Cantidad {prod.cantidad}
                          </p>
                        </div>

                        <div className="font-bold text-[#4A3F39]">
                          S/.{' '}
                          {(
                            (prod.precioPromocion ??
                              prod.precioUnitario) *
                            prod.cantidad
                          ).toFixed(2)}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="p-6 border-t border-[#E8E2DA] bg-[#F9F6F2] flex justify-end gap-3">

                <button
                  onClick={cerrarModal}
                  className="px-6 py-3 rounded-full border border-[#E8E2DA] text-[#4A3F39] hover:bg-white transition-all"
                >
                  Cerrar
                </button>

                <button
                  onClick={abrirConfirmFinal}
                  className="px-8 py-3 rounded-full bg-green-600 hover:bg-green-700 text-white transition-all flex items-center gap-2"
                >
                  <IconCheck size={18} />
                  Confirmar preparación
                </button>
              </div>
            </div>
          )}
        </dialog>

        {/* CONFIRMACION */}
        <dialog
          ref={confirmFinalRef}
          className="rounded-[32px] shadow-2xl backdrop:bg-black/60 p-0 max-w-md w-full m-auto"
        >
          <div className="bg-white rounded-[32px] overflow-hidden p-8 text-center">

            <div className="bg-yellow-100 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-5">
              <IconClipboardCheck
                size={30}
                className="text-yellow-700"
              />
            </div>

            <h3 className="text-2xl text-[#4A3F39] mb-3">
              Confirmar preparación
            </h3>

            <p className="text-sm text-[#7C6E65] mb-8">
              El pedido #
              {selectedPedido?.id} cambiará a
              estado "En preparación".
            </p>

            <div className="flex gap-3">

              <button
                onClick={() => {
                  confirmFinalRef.current?.close();
                  dialogRef.current?.showModal();
                }}
                className="flex-1 py-3 rounded-full border border-[#E8E2DA] text-[#4A3F39]"
              >
                Cancelar
              </button>

              <button
                onClick={confirmarPreparacion}
                disabled={procesando}
                className="flex-1 py-3 rounded-full bg-green-600 hover:bg-green-700 text-white transition-all"
              >
                {procesando
                  ? 'Procesando...'
                  : 'Aceptar'}
              </button>
            </div>
          </div>
        </dialog>

        {/* EXITO */}
        <dialog
          ref={exitoDialogRef}
          className="rounded-[32px] shadow-2xl backdrop:bg-black/60 p-0 max-w-md w-full m-auto"
        >
          <div className="bg-white rounded-[32px] overflow-hidden p-8 text-center">

            <div className="bg-green-100 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-5">
              <IconCheck
                size={30}
                className="text-green-700"
              />
            </div>

            <h3 className="text-2xl text-[#4A3F39] mb-3">
              ¡Preparación confirmada!
            </h3>

            <p className="text-sm text-[#7C6E65] mb-8">
              El pedido #
              {selectedPedido?.id} fue enviado a
              logística correctamente.
            </p>

            <button
              onClick={cerrarExito}
              className="w-full py-3 rounded-full bg-green-600 hover:bg-green-700 text-white transition-all"
            >
              Aceptar
            </button>
          </div>
        </dialog>
      </div>
    </div>
  );
}