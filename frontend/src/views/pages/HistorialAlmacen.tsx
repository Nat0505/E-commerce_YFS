import { useEffect, useState } from 'react';
import { authFetch } from '../../controllers/context/AuthContext';
import {
  IconClipboardList,
  IconPackage,
  IconUser,
  IconClock,
  IconTruck,
  IconHome,
  IconSearch,
  IconX,
  IconReceipt,
  IconTag,
  IconCheck,
} from '@tabler/icons-react';

interface ProductoPedido {
  id: number;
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
  subtotal: number;
  descuentos: number;
  costoEnvio: number;
  nombre: string;
  apellido: string;
  direccion?: string;
  distrito?: string;
  tipoEntrega: 'domicilio' | 'local';
  metodoPago?: string;
  productos: ProductoPedido[];
}

const PROCESO_LABEL: Record<string, { label: string; color: string }> = {
  en_preparacion:    { label: 'En preparación',     color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  listo_para_recoger:{ label: 'Listo para recoger', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  en_camino:         { label: 'En camino',           color: 'bg-purple-50 text-purple-700 border-purple-200' },
  entregado:         { label: 'Entregado',           color: 'bg-green-50 text-green-700 border-green-200' },
};

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('es-PE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

export default function HistorialAlmacen() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    authFetch('/api/pedidos/historial/almacen')
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setPedidos(data); })
      .finally(() => setLoading(false));
  }, []);

  const filtrados = pedidos.filter(p => {
    const q = busqueda.toLowerCase();
    return !q || String(p.id).includes(q) || `${p.nombre} ${p.apellido}`.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-[#FDF8F3] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="bg-white rounded-[32px] shadow-sm p-8 mb-8 border border-[#E8E2DA]">
          <div className="flex items-center gap-5">
            <div className="bg-[#4A3F39] p-4 rounded-2xl shadow-lg shadow-[#4A3F39]/20">
              <IconClipboardList size={32} className="text-[#FDF8F3]" />
            </div>
            <div>
              <h1 className="text-4xl font-sans text-[#746964] uppercase tracking-[0.1em] mb-1">
                Historial — Almacén
              </h1>
              <p className="text-[12px] uppercase tracking-[0.2em] text-[#A6998F] font-sans">
                Pedidos que pasaron por preparación
              </p>
            </div>
          </div>
          <div className="mt-6 flex gap-4 flex-wrap">
            <div className="bg-[#F9F6F2] rounded-2xl px-5 py-3 text-center border border-[#E8E2DA]">
              <p className="text-2xl font-bold text-[#4A3F39]">{pedidos.length}</p>
              <p className="text-[10px] uppercase tracking-widest text-[#A6998F]">Total procesados</p>
            </div>
            <div className="bg-green-50 rounded-2xl px-5 py-3 text-center border border-green-100">
              <p className="text-2xl font-bold text-green-700">{pedidos.filter(p => p.proceso === 'entregado').length}</p>
              <p className="text-[10px] uppercase tracking-widest text-green-600">Entregados</p>
            </div>
          </div>
        </div>

        {/* BUSCADOR */}
        <div className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] px-6 py-5 mb-8">
          <div className="relative">
            <IconSearch size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A6998F]" />
            <input
              type="text"
              placeholder="Buscar por N° pedido o cliente..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              className="w-full pl-12 pr-12 py-4 bg-[#F9F6F2] border border-transparent rounded-2xl focus:bg-white focus:border-[#7C6E65] outline-none transition-all text-sm"
            />
            {busqueda && (
              <button onClick={() => setBusqueda('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A6998F]">
                <IconX size={18} />
              </button>
            )}
          </div>
        </div>

        {/* LISTA */}
        {loading ? (
          <p className="text-center py-20 text-[10px] uppercase tracking-[0.3em] text-[#A6998F] animate-pulse">Cargando historial...</p>
        ) : filtrados.length === 0 ? (
          <div className="bg-white rounded-[32px] border border-dashed border-[#E8E2DA] p-20 text-center">
            <IconPackage size={60} className="text-[#E8E2DA] mx-auto mb-6 stroke-[1]" />
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#A6998F] font-bold">Sin registros</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {filtrados.map(pedido => {
              const estado = PROCESO_LABEL[pedido.proceso] ?? { label: pedido.proceso, color: 'bg-gray-50 text-gray-600 border-gray-200' };
              return (
                <div key={pedido.id} className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] overflow-hidden">
                  {/* TOP */}
                  <div className="bg-[#F9F6F2] border-b border-[#E8E2DA] p-6 flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <IconReceipt size={16} className="text-[#7C6E65]" />
                        <span className="text-sm font-bold text-[#4A3F39] uppercase tracking-wider">Pedido #{pedido.id}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#7C6E65]">
                        <IconClock size={14} /><span>{fmtDate(pedido.fecha)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#7C6E65]">
                        <IconUser size={14} /><span className="font-semibold">{pedido.nombre} {pedido.apellido}</span>
                      </div>
                    </div>
                    <span className={`text-[10px] uppercase tracking-widest font-bold px-3 py-1.5 rounded-full border ${estado.color}`}>
                      {estado.label}
                    </span>
                  </div>

                  {/* BODY */}
                  <div className="p-6 space-y-4">
                    {/* Tipo entrega */}
                    <div className="bg-[#F9F6F2] rounded-2xl border border-[#E8E2DA] p-4 flex items-center gap-3">
                      {pedido.tipoEntrega === 'domicilio'
                        ? <IconTruck size={16} className="text-[#7C6E65]" />
                        : <IconHome size={16} className="text-[#7C6E65]" />
                      }
                      <span className="text-xs text-[#7C6E65]">
                        {pedido.tipoEntrega === 'domicilio' ? `Delivery — ${pedido.distrito ?? pedido.direccion}` : 'Recojo en tienda'}
                      </span>
                    </div>

                    {/* Productos */}
                    <div className="space-y-2">
                      {pedido.productos.map(prod => (
                        <div key={prod.id} className="bg-[#F9F6F2] rounded-xl border border-[#E8E2DA] px-4 py-3 flex justify-between items-center">
                          <div>
                            <p className="text-xs font-bold text-[#4A3F39] uppercase">{prod.nombreProducto}</p>
                            <p className="text-[11px] text-[#A6998F]">Talla {prod.tamano} · x{prod.cantidad}</p>
                          </div>
                          <span className="text-xs font-bold text-[#4A3F39]">
                            S/. {((prod.precioPromocion ?? prod.precioUnitario) * prod.cantidad).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Totales */}
                    <div className="bg-[#F9F6F2] rounded-2xl border border-[#E8E2DA] p-4 space-y-2">
                      <div className="flex justify-between text-xs text-[#7C6E65]">
                        <span className="flex items-center gap-1"><IconReceipt size={13} />Subtotal sin IGV</span>
                        <span>S/. {(pedido.subtotal / 1.18).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-xs text-[#7C6E65]">
                        <span>IGV (18%)</span>
                        <span>S/. {(pedido.subtotal - pedido.subtotal / 1.18).toFixed(2)}</span>
                      </div>
                      {pedido.descuentos > 0 && (
                        <div className="flex justify-between text-xs text-green-600">
                          <span className="flex items-center gap-1"><IconTag size={13} />Descuento</span>
                          <span>-S/. {pedido.descuentos.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-xs text-[#7C6E65]">
                        <span>Envío</span>
                        <span>S/. {pedido.costoEnvio.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-sm text-[#4A3F39] border-t border-[#E8E2DA] pt-2 mt-1">
                        <span className="flex items-center gap-1"><IconCheck size={14} />Total</span>
                        <span>S/. {pedido.total.toFixed(2)}</span>
                      </div>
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
