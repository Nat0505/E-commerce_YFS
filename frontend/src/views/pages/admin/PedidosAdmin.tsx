import { useEffect, useState, useRef } from 'react';
import { authFetch } from '../../../controllers/context/AuthContext';

import {
  IconShoppingCart,
  IconUser,
  IconMapPin,
  IconTruck,
  IconClock,
  IconReceipt,
  IconTag,
  IconPackage,
  IconHome,
  IconCheck,
  IconChevronRight,
} from '@tabler/icons-react';

interface ProductoPedido {
  id: number;
  nombreProducto: string;
  tamano: string;
  cantidad: number;
  precioUnitario: number;
  precioPromocion: number | null;
  idPromocion?: number | null;
  nombrePromocion?: string | null;
}

interface PedidoAdmin {
  id: number;
  fecha: string;
  nombre: string;
  apellido: string;
  direccion?: string;
  idZonaDelivery?: number | null;
  distrito?: string;
  costoEnvio: number;
  subtotal: number;
  descuentos: number;
  total: number;
  proceso: string;
  productos: ProductoPedido[];
}

interface Repartidor {
  id: number;
  nombre: string;
  apellidos: string;
}

const ESTADOS = [
  {
    value: 'solicitud_recibida',
    label: 'Solicitud Recibida',
    color: 'bg-[#E8EEF8] text-[#5B6B8C]',
  },
  {
    value: 'en_preparacion',
    label: 'En Preparación',
    color: 'bg-[#F7F1E8] text-[#A67C52]',
  },
  {
    value: 'listo_para_recoger',
    label: 'Listo para Recoger',
    color: 'bg-[#EEEAF8] text-[#6E5B8C]',
  },
  {
    value: 'en_camino',
    label: 'En Camino',
    color: 'bg-[#F0EAF7] text-[#8C5B86]',
  },
  {
    value: 'entregado',
    label: 'Entregado',
    color: 'bg-[#E7F3EF] text-[#3D7A65]',
  },
];

export default function PedidosAdmin() {
  const [pedidos, setPedidos] = useState<
    PedidoAdmin[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState<
    string | null
  >(null);

  const [repartidores, setRepartidores] =
    useState<Repartidor[]>([]);

  const [pedidoSeleccionado, setPedidoSeleccionado] =
    useState<number | null>(null);

  const [
    repartidorSeleccionado,
    setRepartidorSeleccionado,
  ] = useState<number | null>(null);

  const modalRef =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    async function fetchPedidos() {
      setLoading(true);

      try {
        const res = await authFetch(
          '/api/pedidos'
        );

        const data = await res.json();

        setPedidos(
          Array.isArray(data) ? data : []
        );
      } catch {
        setError('Error al cargar pedidos');
      } finally {
        setLoading(false);
      }
    }

    fetchPedidos();
  }, []);

  useEffect(() => {
    async function fetchRepartidores() {
      try {
        const res = await authFetch(
          '/api/usuarios/repartidores/activos'
        );

        const data = await res.json();

        setRepartidores(
          Array.isArray(data) ? data : []
        );
      } catch {
        console.error(
          'Error al cargar repartidores'
        );
      }
    }

    fetchRepartidores();
  }, []);

  const cambiarEstado = async (
    id: number,
    proceso: string,
    idRepartidor?: number
  ) => {
    try {
      const body: any = { proceso };

      if (idRepartidor)
        body.idRepartidor = idRepartidor;

      const res = await authFetch(
        `/api/pedidos/${id}/estado`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type':
              'application/json',
          },
          body: JSON.stringify(body),
        }
      );

      if (!res.ok)
        throw new Error(
          'Error al cambiar estado'
        );

      setPedidos((pedidos) =>
        pedidos.map((p) =>
          p.id === id
            ? { ...p, proceso }
            : p
        )
      );
    } catch {
      alert('No se pudo cambiar el estado');
    }
  };

  const abrirModalRepartidor = (
    idPedido: number
  ) => {
    setPedidoSeleccionado(idPedido);
    setRepartidorSeleccionado(null);

    modalRef.current?.showModal();
  };

  const asignarRepartidor = async () => {
    if (
      !pedidoSeleccionado ||
      !repartidorSeleccionado
    ) {
      alert('Selecciona un repartidor');
      return;
    }

    await cambiarEstado(
      pedidoSeleccionado,
      'en_camino',
      repartidorSeleccionado
    );

    modalRef.current?.close();
  };

  return (
    <div className="min-h-screen bg-[#FDF8F3] p-6 font-sans">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="bg-white rounded-[32px] shadow-sm p-8 mb-8 border border-[#E8E2DA]">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">

            <div className="flex items-center gap-5">

              <div className="bg-[#4A3F39] p-4 rounded-2xl shadow-lg shadow-[#4A3F39]/20">
                <IconShoppingCart
                  size={30}
                  className="text-[#FDF8F3]"
                />
              </div>

              <div>
                <h1 className="text-4xl font-sans text-[#746964] uppercase tracking-[0.15em]">
                  PEDIDOS
                </h1>

                <p className="text-[11px] uppercase tracking-[0.2em] text-[#A6998F] mt-2">
                  Gestión y seguimiento de órdenes
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="text-center py-20 text-[10px] uppercase tracking-[0.3em] text-[#A6998F] animate-pulse">
            Cargando pedidos...
          </div>
        ) : error ? (

          <div className="bg-red-50 border border-red-100 text-red-600 px-6 py-4 rounded-2xl mb-6 text-sm">
            {error}
          </div>
        ) : pedidos.length === 0 ? (

          <div className="bg-white rounded-[32px] border border-dashed border-[#E8E2DA] p-20 text-center">

            <IconShoppingCart
              size={60}
              className="text-[#E8E2DA] mx-auto mb-6 stroke-[1]"
            />

            <p className="text-[11px] uppercase tracking-[0.2em] text-[#A6998F] font-bold">
              No hay pedidos registrados
            </p>
          </div>
        ) : (

          <div className="space-y-6">

            {pedidos.map((p) => {
              const estadoActual =
                ESTADOS.find(
                  (e) => e.value === p.proceso
                ) || ESTADOS[0];

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] overflow-hidden"
                >

                  {/* HEADER PEDIDO */}
                  <div className="p-8 border-b border-[#F3EEE7]">

                    <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">

                      <div className="space-y-2">

                        <div className="flex items-center gap-3 text-[#7C6E65]">

                          <IconReceipt
                            size={22}
                            stroke={1.5}
                          />

                          <span className="text-xs uppercase tracking-[0.2em] font-bold">
                            Pedido #{p.id}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">

                          <span
                            className={`px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold ${estadoActual.color}`}
                          >
                            {estadoActual.label}
                          </span>

                          <div className="flex items-center gap-2 text-sm text-[#8C7E74]">

                            <IconClock size={16} />

                            <span>
                              {new Date(
                                p.fecha
                              ).toLocaleDateString(
                                'es-PE',
                                {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute:
                                    '2-digit',
                                }
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-[#FDF8F3] px-5 py-4 rounded-2xl border border-[#F3EEE7]">

                        <div className="flex items-center gap-3">

                          <IconUser
                            size={18}
                            className="text-[#7C6E65]"
                          />

                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-[#A6998F] font-bold">
                              Cliente
                            </p>

                            <p className="text-[#4A3F39] font-medium">
                              {p.nombre}{' '}
                              {p.apellido}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ENTREGA */}
                  <div className="px-8 py-6 bg-[#FDF8F3] border-b border-[#F3EEE7]">

                    <div className="flex items-start gap-4">

                      <div className="bg-white p-3 rounded-2xl border border-[#E8E2DA]">

                        {p.idZonaDelivery ? (
                          <IconTruck
                            size={22}
                            className="text-[#7C6E65]"
                          />
                        ) : (
                          <IconHome
                            size={22}
                            className="text-[#7C6E65]"
                          />
                        )}
                      </div>

                      <div className="space-y-2 flex-1">

                        <div className="text-[#4A3F39] font-medium">

                          {p.idZonaDelivery
                            ? 'Delivery a domicilio'
                            : 'Recojo en tienda'}
                        </div>

                        {p.idZonaDelivery &&
                          p.direccion && (
                            <div className="flex items-start gap-2 text-sm text-[#8C7E74]">

                              <IconMapPin
                                size={16}
                                className="mt-0.5 shrink-0"
                              />

                              <span>
                                {p.direccion}{' '}
                                • {p.distrito}
                              </span>
                            </div>
                          )}

                        {!p.idZonaDelivery && (
                          <div className="text-sm text-[#8C7E74]">
                            Av. Aviación 5095,
                            Galería Nuevo Polvos
                            Rosados
                          </div>
                        )}

                        <div className="text-sm text-[#7C6E65]">
                          Costo envío:

                          <span className="font-semibold ml-1">
                            S/.{' '}
                            {Number(
                              p.costoEnvio
                            ).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PRODUCTOS */}
                  <div className="p-8">

                    <div className="flex items-center gap-3 mb-6">

                      <IconPackage
                        size={20}
                        className="text-[#7C6E65]"
                      />

                      <span className="text-sm uppercase tracking-[0.2em] font-bold text-[#7C6E65]">
                        Productos
                      </span>
                    </div>

                    <div className="space-y-4">

                      {p.productos?.map(
                        (prod) => (
                          <div
                            key={prod.id}
                            className="bg-[#FDF8F3] rounded-[24px] p-5 border border-[#F3EEE7]"
                          >

                            <div className="flex justify-between gap-4">

                              <div className="flex-1">

                                <h3 className="text-[#4A3F39] font-medium">
                                  {
                                    prod.nombreProducto
                                  }
                                </h3>

                                <div className="text-sm text-[#8C7E74] mt-1">
                                  Talla:{' '}
                                  {prod.tamano}{' '}
                                  • Cantidad:{' '}
                                  {
                                    prod.cantidad
                                  }
                                </div>

                                {prod.nombrePromocion && (
                                  <div className="text-xs uppercase tracking-wider font-bold text-[#A67C52] mt-3">
                                    🎉{' '}
                                    {
                                      prod.nombrePromocion
                                    }
                                  </div>
                                )}
                              </div>

                              <div className="text-right">

                                {prod.precioPromocion !==
                                  null &&
                                prod.precioPromocion <
                                  prod.precioUnitario ? (
                                  <>
                                    <div className="text-xs line-through text-[#B7AAA0]">
                                      S/.{' '}
                                      {(
                                        prod.precioUnitario *
                                        prod.cantidad
                                      ).toFixed(
                                        2
                                      )}
                                    </div>

                                    <div className="text-lg font-semibold text-[#3D7A65]">
                                      S/.{' '}
                                      {(
                                        prod.precioPromocion *
                                        prod.cantidad
                                      ).toFixed(
                                        2
                                      )}
                                    </div>
                                  </>
                                ) : (
                                  <div className="text-lg font-semibold text-[#4A3F39]">
                                    S/.{' '}
                                    {(
                                      prod.precioUnitario *
                                      prod.cantidad
                                    ).toFixed(
                                      2
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* RESUMEN */}
                  <div className="px-8 py-6 bg-[#FDF8F3] border-t border-[#F3EEE7]">

                    <div className="space-y-3">

                      <div className="flex justify-between text-sm text-[#7C6E65]">
                        <span>
                          Subtotal
                        </span>

                        <span className="font-medium">
                          S/.{' '}
                          {p.subtotal?.toFixed(
                            2
                          )}
                        </span>
                      </div>

                                            {Number(p.descuentos) > 0 && (
                        <div className="flex justify-between text-xs text-green-600">
                          <span className="flex items-center gap-1">
                            <IconTag className="w-3 h-3" />
                            Descuentos:
                          </span>
                          <span className="font-semibold">
                            -S/. {p.descuentos?.toFixed(2) ?? '0.00'}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between text-sm text-[#7C6E65]">
                        <span>Envío</span>

                        <span className="font-medium">
                          S/.{' '}
                          {p.costoEnvio?.toFixed(
                            2
                          )}
                        </span>
                      </div>

                      <div className="pt-4 border-t border-[#E8E2DA] flex items-center justify-between">

                        <div className="flex items-center gap-2">

                          <IconCheck
                            size={18}
                            className="text-[#4A3F39]"
                          />

                          <span className="text-lg font-semibold text-[#4A3F39]">
                            Total
                          </span>
                        </div>

                        <span className="text-2xl font-light italic text-[#7C6E65]">
                          S/.{' '}
                          {p.total?.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* ACCIONES */}
                    {p.proceso ===
                      'en_preparacion' && (
                      <div className="mt-6">

                        {p.costoEnvio ===
                        0 ? (
                          <button
                            onClick={() =>
                              cambiarEstado(
                                p.id,
                                'listo_para_recoger'
                              )
                            }
                            className="w-full bg-[#6E5B8C] hover:bg-[#5B4A75] text-white py-4 rounded-full uppercase tracking-[0.2em] text-[11px] font-bold transition-all"
                          >
                            Listo para recoger
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              abrirModalRepartidor(
                                p.id
                              )
                            }
                            className="w-full bg-[#7C6E65] hover:bg-[#4A3F39] text-white py-4 rounded-full uppercase tracking-[0.2em] text-[11px] font-bold transition-all flex items-center justify-center gap-2"
                          >
                            Asignar repartidor

                            <IconChevronRight
                              size={16}
                            />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MODAL */}
        <dialog
          ref={modalRef}
          className="rounded-[32px] shadow-2xl backdrop:bg-[#4A3F39]/40 p-0 max-w-lg w-full m-auto overflow-hidden border-none"
        >
          <div className="bg-white">

            <div className="p-8 border-b border-[#F3EEE7]">

              <h2 className="text-2xl font-light italic text-[#4A3F39]">
                Asignar Repartidor
              </h2>

              <p className="text-xs uppercase tracking-widest text-[#A6998F] mt-2 font-bold">
                Selecciona el repartidor disponible
              </p>
            </div>

            <div className="p-8 space-y-6">

              <select
                value={
                  repartidorSeleccionado || ''
                }
                onChange={(e) =>
                  setRepartidorSeleccionado(
                    Number(e.target.value)
                  )
                }
                className="w-full px-5 py-4 bg-[#FDF8F3] border border-[#E8E2DA] rounded-2xl focus:ring-2 focus:ring-[#7C6E65]/20 focus:border-[#7C6E65] outline-none text-[#4A3F39]"
              >
                <option value="">
                  Seleccionar repartidor
                </option>

                {repartidores.map((r) => (
                  <option
                    key={r.id}
                    value={r.id}
                  >
                    {r.nombre}{' '}
                    {r.apellidos}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-8 bg-[#FDF8F3] flex gap-4">

              <button
                onClick={() =>
                  modalRef.current?.close()
                }
                className="flex-1 px-6 py-4 rounded-full border border-[#E8E2DA] text-[#7C6E65] font-medium hover:bg-white transition-all"
              >
                Cancelar
              </button>

              <button
                onClick={asignarRepartidor}
                className="flex-[2] bg-[#7C6E65] text-[#FDF8F3] px-6 py-4 rounded-full font-medium shadow-md hover:bg-[#5F544D] transition-all"
              >
                Confirmar Asignación
              </button>
            </div>
          </div>
        </dialog>
      </div>
    </div>
  );
}