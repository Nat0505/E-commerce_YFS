import { useEffect, useState } from 'react';
import { authFetch } from '../../controllers/context/AuthContext';

import {
  IconTruck,
  IconUser,
  IconMapPin,
  IconShoppingBag,
  IconReceipt,
  IconClock,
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
  direccion: string;
  distrito: string;
  costoEnvio: number;
  subtotal: number;
  descuentos: number;
  productos: ProductoPedido[];
}

export default function EntregaDomicilio() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPedidos = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await authFetch('/api/pedidos');

      console.log('STATUS API:', res.status);

      if (!res.ok) {
        throw new Error('Error al cargar pedidos');
      }

      const data = await res.json();

      // 👇 VER TODO LO QUE DEVUELVE LA API
      console.log('PEDIDOS RECIBIDOS:', data);

      if (!Array.isArray(data)) {
        console.error('La API no devolvió un array');
        setPedidos([]);
        return;
      }

      // 👇 FILTRAR SOLO EN CAMINO
      const pedidosEnCamino = data.filter(
        (p: Pedido) =>
          p.proceso?.toLowerCase().trim() === 'en_camino'
      );

      // 👇 VER LOS FILTRADOS
      console.log(
        'PEDIDOS EN CAMINO:',
        pedidosEnCamino
      );

      setPedidos(pedidosEnCamino);

    } catch (e) {
      console.error(e);
      setError('Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPedidos();
  }, []);

  const marcarComoEntregado = async (
    idPedido: number
  ) => {

    const confirmar = confirm(
      '¿Confirmar que el pedido fue entregado al cliente?'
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
          'Error al actualizar estado'
        );
      }

      alert(
        'Pedido marcado como entregado'
      );

      fetchPedidos();

    } catch (e) {
      console.error(e);

      alert(
        'Error al marcar como entregado'
      );
    }
  };

  const getEstadoConfig = (
    estado: string
  ) => {

    const configs: Record<
      string,
      {
        label: string;
        color: string;
      }
    > = {

      solicitud_recibida: {
        label: 'Solicitud Recibida',
        color:
          'bg-[#f3ede7] text-[#7a6a60]',
      },

      en_preparacion: {
        label: 'En Preparación',
        color:
          'bg-[#f6f1ea] text-[#7a6a60]',
      },

      listo_para_recoger: {
        label: 'Listo para Recoger',
        color:
          'bg-[#efe7e0] text-[#7a6a60]',
      },

      en_camino: {
        label: 'En Camino',
        color:
          'bg-[#e8ddd4] text-[#5f524a]',
      },

      entregado: {
        label: 'Entregado',
        color:
          'bg-[#e6efe8] text-[#4b6b57]',
      },
    };

    return (
      configs[estado] ||
      configs['solicitud_recibida']
    );
  };

  return (
    <div className="min-h-screen bg-[#fbf7f4] px-6 py-6">

      {/* HEADER */}
      <div className="bg-white rounded-2xl border border-[#eadfd7] shadow-sm p-6 mb-6">

        <div className="flex items-center gap-3">

          <div className="p-3 rounded-xl bg-[#f3ede7]">
            <IconTruck className="w-7 h-7 text-[#7a6a60]" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold text-[#2b2b2b]">
              Entregas a Domicilio
            </h1>

            <p className="text-sm text-[#8b7d75]">
              Pedidos asignados para entrega
            </p>
          </div>

        </div>

      </div>

      {/* LOADING */}
      {loading ? (

        <div className="text-center py-12 text-[#8b7d75]">

          <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-[#d6c6bb] border-t-transparent"></div>

          <p className="mt-3">
            Cargando pedidos...
          </p>

        </div>

      ) : error ? (

        <div className="bg-white border border-red-100 rounded-2xl p-6 text-center text-red-500">
          {error}
        </div>

      ) : pedidos.length === 0 ? (

        <div className="bg-white border border-[#eadfd7] rounded-2xl p-12 text-center text-[#8b7d75]">

          <IconTruck className="w-14 h-14 mx-auto mb-3 text-[#d6c6bb]" />

          No hay pedidos en camino

        </div>

      ) : (

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {pedidos.map((pedido) => {

            const estadoConfig =
              getEstadoConfig(
                pedido.proceso
              );

            return (

              <div
                key={pedido.id}
                className="bg-white border border-[#eadfd7] rounded-2xl shadow-sm hover:shadow-md transition"
              >

                {/* HEADER CARD */}
                <div className="px-5 py-4 border-b border-[#f0e7e0] bg-[#fcfaf8] rounded-t-2xl">

                  <div className="flex justify-between items-center">

                    <div className="flex items-center gap-2 text-[#2b2b2b] font-semibold">

                      <IconReceipt className="w-5 h-5 text-[#7a6a60]" />

                      Pedido #{pedido.id}

                    </div>

                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${estadoConfig.color}`}
                    >
                      {estadoConfig.label}
                    </span>

                  </div>

                  <div className="flex gap-4 mt-2 text-xs text-[#8b7d75]">

                    <span className="flex items-center gap-1">

                      <IconClock className="w-4 h-4" />

                      {new Date(
                        pedido.fecha
                      ).toLocaleDateString(
                        'es-PE'
                      )}

                    </span>

                    <span className="flex items-center gap-1">

                      <IconUser className="w-4 h-4" />

                      {pedido.nombre}{' '}
                      {pedido.apellido}

                    </span>

                  </div>

                </div>

                {/* CONTENT */}
                <div className="p-5 space-y-4">

                  {/* DIRECCION */}
                  <div className="bg-[#fbf7f4] border border-[#eadfd7] rounded-xl p-4">

                    <div className="flex items-center gap-2 text-[#7a6a60] font-medium text-sm mb-1">

                      <IconMapPin className="w-4 h-4" />

                      Dirección

                    </div>

                    <p className="text-sm text-[#2b2b2b]">
                      {pedido.direccion}
                    </p>

                    <p className="text-xs text-[#8b7d75]">
                      {pedido.distrito}
                    </p>

                  </div>

                  {/* PRODUCTOS */}
                  <div>

                    <div className="flex items-center gap-2 text-sm font-medium text-[#2b2b2b] mb-2">

                      <IconShoppingBag className="w-4 h-4 text-[#7a6a60]" />

                      Productos

                    </div>

                    <div className="space-y-2">

                      {pedido.productos?.map(
                        (prod) => (

                          <div
                            key={prod.id}
                            className="border border-[#f0e7e0] bg-[#fcfaf8] rounded-xl p-3"
                          >

                            <div className="flex justify-between">

                              <div>

                                <p className="text-sm font-medium text-[#2b2b2b]">
                                  {
                                    prod.nombreProducto
                                  }
                                </p>

                                <p className="text-xs text-[#8b7d75]">
                                  Talla{' '}
                                  {prod.tamano}{' '}
                                  • x
                                  {
                                    prod.cantidad
                                  }
                                </p>

                              </div>

                              <div className="text-right">

                                {prod.precioPromocion ? (

                                  <>
                                    <p className="text-xs line-through text-[#b8a9a1]">
                                      S/.{' '}
                                      {(
                                        prod.precioUnitario *
                                        prod.cantidad
                                      ).toFixed(2)}
                                    </p>

                                    <p className="text-sm font-semibold text-[#4b6b57]">
                                      S/.{' '}
                                      {(
                                        prod.precioPromocion *
                                        prod.cantidad
                                      ).toFixed(2)}
                                    </p>
                                  </>

                                ) : (

                                  <p className="text-sm font-semibold text-[#2b2b2b]">
                                    S/.{' '}
                                    {(
                                      prod.precioUnitario *
                                      prod.cantidad
                                    ).toFixed(2)}
                                  </p>

                                )}

                              </div>

                            </div>

                          </div>
                        )
                      )}

                    </div>

                  </div>

                  {/* TOTAL */}
                  <div className="bg-[#fbf7f4] border border-[#eadfd7] rounded-xl p-4 space-y-2">

                    {(() => {
                      const baseIGV = (pedido.subtotal ?? 0) - (pedido.descuentos ?? 0);
                      const sinIgv = baseIGV / 1.18;
                      const igv = baseIGV - sinIgv;
                      return (
                        <>
                          <div className="flex justify-between text-sm text-[#2b2b2b]">
                            <span>Subtotal sin IGV</span>
                            <span className="font-medium">S/. {sinIgv.toFixed(2)}</span>
                          </div>

                          <div className="flex justify-between text-sm text-[#2b2b2b]">
                            <span>IGV (18%)</span>
                            <span className="font-medium">S/. {igv.toFixed(2)}</span>
                          </div>

                          {Number(pedido.descuentos) > 0 && (
                            <div className="flex justify-between text-sm">
                              <span className="text-green-700">Descuento</span>
                              <span className="font-medium text-green-700">-S/. {pedido.descuentos?.toFixed(2)}</span>
                            </div>
                          )}

                          <div className="flex justify-between text-sm">
                            <span className="text-[#2b2b2b]">Costo de envío</span>
                            <span className="font-medium">S/. {Number(pedido.costoEnvio ?? 0).toFixed(2)}</span>
                          </div>

                          <div className="flex justify-between text-sm border-t border-[#eadfd7] pt-2 mt-1">
                            <span className="font-bold text-[#2b2b2b]">Total</span>
                            <span className="font-bold text-[#7a6a60]">S/. {pedido.total?.toFixed(2)}</span>
                          </div>
                        </>
                      );
                    })()}

                  </div>

                  {/* BUTTON */}
                  <button
                    onClick={() =>
                      marcarComoEntregado(
                        pedido.id
                      )
                    }
                    className="w-full bg-[#7a6a60] hover:bg-[#6a5c54] text-white py-3 rounded-xl font-medium transition"
                  >
                    Marcar como Entregado
                  </button>

                </div>

              </div>
            );
          })}

        </div>
      )}
    </div>
  );
}