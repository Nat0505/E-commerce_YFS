import { useEffect, useState, useCallback } from 'react';
import { authFetch } from '../../controllers/context/AuthContext';

import {
  IconPackage,
  IconUser,
  IconHome,
  IconReceipt,
  IconClock,
  IconCheck,
  IconTag,
  IconRefresh,
  IconShoppingBag,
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
  costoEnvio: number;
  subtotal: number;
  descuentos: number;
  productos: ProductoPedido[];
}

export default function EntregaTienda() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // =========================
  // OBTENER PEDIDOS
  // =========================
  const fetchPedidos = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await authFetch('/api/pedidos');

      if (!res.ok) {
        throw new Error('Error al cargar pedidos');
      }

      const data = await res.json();

      console.log('PEDIDOS BACKEND:', data);

      // SOLO PEDIDOS DE TIENDA
      const pedidosTienda = Array.isArray(data)
      ? data.filter((p: Pedido) => {
          console.log('PEDIDO COMPLETO:', p);
          console.log('PROCESO:', p.proceso);
          console.log('COSTO ENVIO:', p.costoEnvio);

         return Number(p.costoEnvio) === 0 && p.proceso === 'listo_para_recoger';

        })
      : [];

      setPedidos(pedidosTienda);
    } catch (error) {
      console.error(error);
      setError('No se pudieron cargar los pedidos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPedidos();
  }, [fetchPedidos]);

  // =========================
  // ENTREGAR PEDIDO
  // =========================
  const marcarComoEntregado = async (idPedido: number) => {
    const confirmar = confirm(
      '¿Confirmar entrega del pedido?'
    );

    if (!confirmar) return;

    try {
      const res = await authFetch(
        `/api/pedidos/${idPedido}/estado`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            proceso: 'entregado',
          }),
        }
      );

      if (!res.ok) {
        throw new Error(
          'No se pudo actualizar el estado'
        );
      }

      // ACTUALIZAR LISTA
      setPedidos((prev) =>
        prev.filter((p) => p.id !== idPedido)
      );

      alert('Pedido entregado correctamente');
    } catch (error) {
      console.error(error);
      alert('Error al entregar pedido');
    }
  };

  // =========================
  // LABEL ESTADO
  // =========================
  const getEstadoLabel = (estado: string) => {
    const estados: Record<string, string> = {
      solicitud_recibida: 'Solicitud Recibida',
      en_preparacion: 'En Preparación',
      listo_para_recoger: 'Listo para Recoger',
      en_camino: 'En Camino',
      entregado: 'Entregado',
    };

    return estados[estado] || estado;
  };

  return (
    <div className="min-h-screen bg-[#FDF8F3] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

            <div className="flex items-center gap-5">
              <div className="bg-[#4A3F39] p-4 rounded-2xl shadow-lg shadow-[#4A3F39]/20">
                <IconHome
                  size={32}
                  className="text-[#FDF8F3]"
                />
              </div>

              <div>
                <h1 className="text-4xl text-[#746964] uppercase tracking-[0.15em]">
                  ENTREGA TIENDA
                </h1>

                <p className="text-[11px] uppercase tracking-[0.2em] text-[#A6998F] mt-2">
                  Pedidos listos para recoger
                </p>
              </div>
            </div>

            <button
              onClick={fetchPedidos}
              className="flex items-center justify-center gap-2 bg-[#7C6E65] hover:bg-[#4A3F39] text-white px-8 py-4 rounded-full transition-all text-[10px] uppercase tracking-[0.2em] font-bold"
            >
              <IconRefresh size={18} />
              Actualizar
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 text-red-700 px-6 py-4 rounded-xl mb-8">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="text-center py-24">
            <div className="inline-block h-12 w-12 rounded-full border-4 border-[#E8E2DA] border-t-[#4A3F39] animate-spin"></div>

            <p className="mt-6 text-[11px] uppercase tracking-[0.3em] text-[#A6998F]">
              Cargando pedidos...
            </p>
          </div>
        ) : pedidos.length === 0 ? (
          <div className="bg-white rounded-[32px] border border-dashed border-[#E8E2DA] p-20 text-center">
            <IconShoppingBag
              size={70}
              className="mx-auto text-[#E8E2DA] mb-6"
            />

            <p className="text-[11px] uppercase tracking-[0.25em] text-[#A6998F] font-bold">
              No hay pedidos pendientes
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            {pedidos.map((pedido) => (
              <div
                key={pedido.id}
                className="bg-white rounded-[32px] border border-[#E8E2DA] shadow-sm overflow-hidden"
              >

                {/* HEADER CARD */}
                <div className="bg-[#F9F6F2] border-b border-[#E8E2DA] p-6">

                  <div className="flex items-start justify-between gap-4">

                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <IconReceipt
                          size={18}
                          className="text-[#7C6E65]"
                        />

                        <span className="font-bold text-[#4A3F39] uppercase tracking-wide">
                          Pedido #{pedido.id}
                        </span>
                      </div>

                      <div className="space-y-2 text-sm text-[#7C6E65]">

                        <div className="flex items-center gap-2">
                          <IconClock size={14} />

                          <span>
                            {new Date(
                              pedido.fecha
                            ).toLocaleString('es-PE')}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <IconUser size={14} />

                          <span>
                            {pedido.nombre}{' '}
                            {pedido.apellido}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {getEstadoLabel(pedido.proceso)}
                    </span>
                  </div>
                </div>

                {/* BODY */}
                <div className="p-6 space-y-6">

                  {/* DIRECCION */}
                  <div className="bg-[#F9F6F2] rounded-2xl border border-[#E8E2DA] p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <IconHome
                        size={18}
                        className="text-[#7C6E65]"
                      />

                      <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#746964]">
                        Recojo en tienda
                      </span>
                    </div>

                    <p className="text-sm text-[#7C6E65]">
                      Av. Aviación 5095, Galería Nuevo Polvos Rosados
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

                      {pedido.productos?.map((prod) => (
                        <div
                          key={prod.id}
                          className="bg-[#F9F6F2] border border-[#E8E2DA] rounded-2xl p-4"
                        >

                          <div className="flex items-start justify-between gap-4">

                            <div>
                              <h3 className="text-sm font-bold text-[#4A3F39] uppercase">
                                {prod.nombreProducto}
                              </h3>

                              <p className="text-xs text-[#7C6E65] mt-1">
                                Talla {prod.tamano} · Cantidad {prod.cantidad}
                              </p>
                            </div>

                            <div className="text-right">
                              {prod.precioPromocion !== null &&
                              prod.precioPromocion <
                                prod.precioUnitario ? (
                                <>
                                  <div className="line-through text-xs text-[#A6998F]">
                                    S/.{' '}
                                    {(
                                      prod.precioUnitario *
                                      prod.cantidad
                                    ).toFixed(2)}
                                  </div>

                                  <div className="text-green-600 font-bold">
                                    S/.{' '}
                                    {(
                                      prod.precioPromocion *
                                      prod.cantidad
                                    ).toFixed(2)}
                                  </div>
                                </>
                              ) : (
                                <div className="font-bold text-[#4A3F39]">
                                  S/.{' '}
                                  {(
                                    prod.precioUnitario *
                                    prod.cantidad
                                  ).toFixed(2)}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* RESUMEN */}
                  <div className="bg-[#F9F6F2] rounded-2xl border border-[#E8E2DA] p-5 space-y-3">

                    {(() => {
                      const baseIGV = (pedido.subtotal ?? 0) - (pedido.descuentos ?? 0);
                      const sinIgv = baseIGV / 1.18;
                      const igv = baseIGV - sinIgv;
                      return (
                        <>
                          <div className="flex justify-between text-sm">
                            <span className="flex items-center gap-2 text-[#7C6E65]">
                              <IconReceipt size={15} />
                              Subtotal sin IGV
                            </span>
                            <span className="font-semibold text-[#4A3F39]">
                              S/. {sinIgv.toFixed(2)}
                            </span>
                          </div>

                          <div className="flex justify-between text-sm">
                            <span className="text-[#7C6E65]">IGV (18%)</span>
                            <span className="font-semibold text-[#4A3F39]">
                              S/. {igv.toFixed(2)}
                            </span>
                          </div>

                          {Number(pedido.descuentos) > 0 && (
                            <div className="flex justify-between text-sm">
                              <span className="flex items-center gap-2 text-green-600">
                                <IconTag size={15} />
                                Descuentos
                              </span>
                              <span className="font-semibold text-green-600">
                                -S/. {pedido.descuentos?.toFixed(2)}
                              </span>
                            </div>
                          )}

                          <div className="flex justify-between text-sm">
                            <span className="text-[#7C6E65]">Envío</span>
                            <span className="font-semibold text-[#4A3F39]">
                              S/. {Number(pedido.costoEnvio ?? 0).toFixed(2)}
                            </span>
                          </div>

                          <div className="border-t border-[#E8E2DA] pt-4 flex justify-between items-center">
                            <span className="flex items-center gap-2 text-sm uppercase tracking-wide font-bold text-[#4A3F39]">
                              <IconCheck size={18} />
                              Total
                            </span>
                            <span className="text-2xl font-bold text-[#4A3F39]">
                              S/. {pedido.total?.toFixed(2)}
                            </span>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  {/* BOTON */}
                  <button
                    onClick={() =>
                      marcarComoEntregado(pedido.id)
                    }
                    className="w-full bg-[#4A3F39] hover:bg-[#7C6E65] text-white py-4 rounded-full transition-all text-[11px] uppercase tracking-[0.2em] font-bold shadow-lg shadow-[#4A3F39]/20 flex items-center justify-center gap-2"
                  >
                    <IconCheck size={18} />
                    Marcar como entregado
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


