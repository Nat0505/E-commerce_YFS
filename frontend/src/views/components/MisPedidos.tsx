import { useEffect, useState } from 'react';
import { authFetch } from '../../controllers/context/AuthContext';

import {
  IconShoppingBag,
  IconTruck,
  IconHome,
  IconMapPin,
  IconClock,
  IconPackage,
  IconReceipt,
  IconSparkles,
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

interface PedidoResumen {
  id: number;
  fecha: string;
  proceso: string;
  total: number;
  direccion?: string;
  costoEnvio: number;
  subtotal: number;
  descuentos: number;
  productos: ProductoPedido[];
  nombre?: string;
  distrito?: string;
  idZonaDelivery?: number;
}

export function MisPedidos() {
  const [pedidos, setPedidos] = useState<PedidoResumen[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPedidos() {
      setLoading(true);

      try {
        const res = await authFetch(
          '/api/pedidos/mis-pedidos'
        );

        if (!res.ok)
          throw new Error(
            'Error al cargar pedidos'
          );

        const data = await res.json();

        setPedidos(
          Array.isArray(data) ? data : []
        );
      } catch (e) {
        setPedidos([]);
      } finally {
        setLoading(false);
      }
    }

    fetchPedidos();
  }, []);

  const getEstadoConfig = (estado: string) => {
    const configs: Record<
      string,
      { label: string; color: string }
    > = {
      solicitud_recibida: {
        label: 'Solicitud Recibida',
        color:
          'bg-[#E8EEF8] text-[#5B6B8C]',
      },

      en_preparacion: {
        label: 'En Preparación',
        color:
          'bg-[#F7F1E8] text-[#A67C52]',
      },

      listo_para_recoger: {
        label: 'Listo para Recoger',
        color:
          'bg-[#EEEAF8] text-[#6E5B8C]',
      },

      en_camino: {
        label: 'En Camino',
        color:
          'bg-[#F0EAF7] text-[#8C5B86]',
      },

      entregado: {
        label: 'Entregado',
        color:
          'bg-[#E7F3EF] text-[#3D7A65]',
      },
    };

    return (
      configs[estado] || {
        label: estado,
        color:
          'bg-[#F3EEE7] text-[#7C6E65]',
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#FDF8F3] p-6 font-sans">
      <div className="max-w-5xl mx-auto">

        {/* HEADER */}
        <div className="bg-white rounded-[32px] shadow-sm p-8 mb-8 border border-[#E8E2DA]">
          <div className="flex items-center gap-4">

            <div className="bg-[#F3EEE7] p-4 rounded-2xl">
              <IconShoppingBag
                size={28}
                className="text-[#7C6E65]"
              />
            </div>

            <div>
              <h1 className="text-4xl font-sans tracking-tight text-[#4A3F39]">
                MIS PEDIDOS
              </h1>

              <p className="text-[#8C7E74] font-sans mt-1">
                Historial y seguimiento de tus compras
              </p>
            </div>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="bg-white rounded-[32px] p-20 text-center border border-[#E8E2DA]">

            <div className="inline-block animate-pulse text-[#7C6E65] tracking-widest uppercase text-xs font-bold">
              Cargando Pedidos...
            </div>
          </div>
        ) : pedidos.length === 0 ? (

          /* EMPTY */
          <div className="bg-white rounded-[32px] p-20 text-center border border-[#E8E2DA]">

            <IconShoppingBag
              size={52}
              stroke={1}
              className="text-[#C2B7AD] mx-auto mb-4"
            />

            <p className="text-[#8C7E74] italic">
              No tienes pedidos registrados aún.
            </p>
          </div>
        ) : (

          /* LISTA */
          <div className="space-y-6">

            {pedidos.map((p) => {
              const estadoConfig =
                getEstadoConfig(p.proceso);

              const isDomicilio =
                Number(p.costoEnvio) > 0;

              const deliveryLabel =
                isDomicilio
                  ? 'Delivery a domicilio'
                  : 'Recojo en local';

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] overflow-hidden"
                >

                  {/* TOP */}
                  <div className="p-8 border-b border-[#F3EEE7]">

                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

                      <div>

                        <div className="flex items-center gap-3 text-[#7C6E65] mb-2">

                          <IconPackage
                            size={22}
                            stroke={1.5}
                          />

                          <span className="text-xs uppercase tracking-[0.2em] font-sans">
                            Pedido #{p.id}
                          </span>
                        </div>

                        <h2 className="text-2xl font-sans text-[#4A3F39]">
                          {deliveryLabel}
                        </h2>

                        <div className="flex items-center gap-2 text-sm text-[#8C7E74] mt-2">

                          <IconClock size={16} />

                          <span>
                            {new Date(
                              p.fecha
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div>
                        <span
                          className={`px-5 py-2 rounded-full text-[10px] uppercase tracking-[0.2em] font-sans ${estadoConfig.color}`}
                        >
                          {estadoConfig.label}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* DELIVERY */}
                  <div className="px-8 py-6 bg-[#FDF8F3] border-b border-[#F3EEE7]">

                    <div className="flex items-start gap-4">

                      <div className="bg-white p-3 rounded-2xl border border-[#E8E2DA]">

                        {isDomicilio ? (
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

                      <div className="space-y-2">

                        <div className="text-[#4A3F39] font-sans">
                          {deliveryLabel}
                        </div>

                        {p.direccion && (
                          <div className="flex items-start gap-2 text-sm text-[#8C7E74]">

                            <IconMapPin
                              size={16}
                              className="mt-0.5 shrink-0"
                            />

                            <span>
                              {p.direccion}

                              {p.distrito &&
                                ` • ${p.distrito}`}
                            </span>
                          </div>
                        )}

                        <div className="text-sm text-[#7C6E65]">

                          Costo envío:

                          <span className="font-semibold ml-1">
                            S/.{' '}
                            {p.costoEnvio.toFixed(
                              2
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PRODUCTOS */}
                  <div className="p-8">

                    <div className="flex items-center gap-3 mb-6">

                      <IconShoppingBag
                        size={20}
                        className="text-[#7C6E65]"
                      />

                      <span className="text-sm uppercase tracking-[0.2em] font-sans text-[#7C6E65]">
                        Productos
                      </span>
                    </div>

                    <div className="space-y-4">

                      {p.productos.map(
                        (prod) => {
                          const hasDiscount =
                            prod.precioPromocion !==
                              null &&
                            prod.precioPromocion <
                              prod.precioUnitario;

                          const totalOriginal =
                            prod.precioUnitario *
                            prod.cantidad;

                          const totalConDescuento =
                            (prod.precioPromocion ??
                              prod.precioUnitario) *
                            prod.cantidad;

                          return (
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
                                    {prod.tamano} •
                                    Cantidad:{' '}
                                    {
                                      prod.cantidad
                                    }
                                  </div>

                                  {hasDiscount &&
                                    prod.nombrePromocion && (
                                      <div className="flex items-center gap-2 mt-3">

                                        <IconSparkles
                                          size={16}
                                          className="text-[#A67C52]"
                                        />

                                        <span className="text-xs uppercase tracking-wider font-bold text-[#A67C52]">
                                          {
                                            prod.nombrePromocion
                                          }
                                        </span>
                                      </div>
                                    )}
                                </div>

                                <div className="text-right">

                                  {hasDiscount ? (
                                    <>
                                      <div className="text-xs line-through text-[#B7AAA0]">
                                        S/.{' '}
                                        {totalOriginal.toFixed(
                                          2
                                        )}
                                      </div>

                                      <div className="text-lg font-semibold text-[#3D7A65]">
                                        S/.{' '}
                                        {totalConDescuento.toFixed(
                                          2
                                        )}
                                      </div>
                                    </>
                                  ) : (
                                    <div className="text-lg font-semibold text-[#4A3F39]">
                                      S/.{' '}
                                      {totalOriginal.toFixed(
                                        2
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* RESUMEN */}
                  <div className="px-8 py-6 bg-[#FDF8F3] border-t border-[#F3EEE7]">

                    <div className="space-y-3">

                      {(() => {
                        const baseIGV = (p.subtotal ?? 0) - (p.descuentos ?? 0);
                        const sinIgv = baseIGV / 1.18;
                        const igv = baseIGV - sinIgv;
                        return (
                          <>
                            <div className="flex justify-between text-sm text-[#7C6E65]">
                              <span>Subtotal</span>
                              <span className="font-medium">S/. {sinIgv.toFixed(2)}</span>
                            </div>

                            <div className="flex justify-between text-sm text-[#7C6E65]">
                              <span>IGV (18%)</span>
                              <span className="font-medium">S/. {igv.toFixed(2)}</span>
                            </div>

                            {p.descuentos > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-[#7C6E65]">Descuentos</span>
                                <span className="font-medium text-[#3D7A65]">-S/. {p.descuentos.toFixed(2)}</span>
                              </div>
                            )}

                            <div className="flex justify-between text-sm text-[#7C6E65]">
                              <span>Envío</span>
                              <span className="font-medium">S/. {p.costoEnvio.toFixed(2)}</span>
                            </div>

                            <div className="pt-4 border-t border-[#E8E2DA] flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <IconReceipt size={18} className="text-[#4A3F39]" />
                                <span className="text-lg font-semibold text-[#4A3F39]">Total</span>
                              </div>
                              <span className="text-2xl font-sans text-[#7C6E65]">
                                S/. {p.total.toFixed(2)}
                              </span>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}