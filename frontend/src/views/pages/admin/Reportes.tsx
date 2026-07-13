import { useState, useEffect, useCallback } from 'react';
import { authFetch } from '../../../controllers/context/AuthContext';
import {
  IconChartBar, IconPackage, IconUsers, IconStack2,
  IconDownload, IconCalendar, IconRefresh, IconTrendingUp,
  IconShoppingCart, IconAlertTriangle,
} from '@tabler/icons-react';

type TabKey = 'ventas' | 'productos' | 'clientes' | 'stock';

interface Resumen {
  totalPedidos: number;
  totalVentas: number;
  totalClientes: number;
  totalVariantes: number;
  sinStock: number;
  stockBajo: number;
}

// Fechas en timezone local (evita desfase UTC vs Lima)
const toLocalDate = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
const today = () => toLocalDate(new Date());
const firstOfMonth = () => {
  const d = new Date(); d.setDate(1);
  return toLocalDate(d);
};

const TABS: { key: TabKey; label: string; icon: any }[] = [
  { key: 'ventas',    label: 'Ventas Diarias',    icon: IconChartBar },
  { key: 'productos', label: 'Best Sellers',      icon: IconPackage },
  { key: 'clientes',  label: 'Fidelidad',         icon: IconUsers },
  { key: 'stock',     label: 'Inventario',        icon: IconStack2 },
];

export default function Reportes() {
  const [tab, setTab] = useState<TabKey>('ventas');
  const [inicio, setInicio] = useState(firstOfMonth());
  const [fin, setFin] = useState(today());
  const [data, setData] = useState<any[]>([]);
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [loading, setLoading] = useState(false);
  const [descargando, setDescargando] = useState(false);

  useEffect(() => {
    authFetch('/api/reportes/resumen', { })
      .then(r => r.json()).then(setResumen).catch(() => {});
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = tab === 'stock'
        ? `/api/reportes/stock`
        : `/api/reportes/${tab}?inicio=${inicio}&fin=${fin}`;
      const res = await authFetch(endpoint);
      const json = await res.json();
      setData(json.data || []);
    } catch { setData([]); }
    finally { setLoading(false); }
  }, [tab, inicio, fin]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const descargarCSV = async () => {
    setDescargando(true);
    const endpoint = tab === 'stock'
      ? `/api/reportes/stock?formato=csv`
      : `/api/reportes/${tab}?inicio=${inicio}&fin=${fin}&formato=csv`;
    const res = await authFetch(endpoint);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.headers.get('content-disposition')?.split('filename=')[1] || `reporte_aura_terra_${tab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setDescargando(false);
  };

  const renderTabla = () => {
    if (loading) return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 animate-pulse">
        <div className="w-12 h-12 border-t-2 border-[#7C6E65] rounded-full animate-spin"></div>
        <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F]">Compilando métricas...</span>
      </div>
    );

    if (!data.length) return (
      <div className="text-center py-24">
        <IconChartBar className="w-12 h-12 mx-auto mb-4 text-[#E8E2DA]" />
        <p className="text-[#8C7E74] font-light italic">No se hallaron registros para este período.</p>
      </div>
    );

    const thClass = "px-6 py-5 text-[10px] uppercase tracking-[0.2em] font-bold text-[#A6998F] border-b border-[#F3EEE7]";
    const tdClass = "px-6 py-5 text-sm text-[#4A3F39] border-b border-[#F3EEE7]/50";

    return (
      <table className="w-full text-left">
        <thead>
          <tr className="bg-[#FCF9F6]">
            {tab === 'ventas' && <>
              <th className={thClass}>Fecha</th>
              <th className={`${thClass} text-right`}>Pedidos</th>
              <th className={`${thClass} text-right`}>Subtotal</th>
              <th className={`${thClass} text-right`}>Envíos</th>
              <th className={`${thClass} text-right`}>Total Neto</th>
            </>}
            {tab === 'productos' && <>
              <th className={thClass}>#</th>
              <th className={thClass}>Pieza</th>
              <th className={thClass}>Categoría</th>
              <th className={`${thClass} text-right`}>Unidades</th>
              <th className={`${thClass} text-right`}>Ingresos</th>
            </>}
            {tab === 'clientes' && <>
              <th className={thClass}>Nombre Cliente</th>
              <th className={`${thClass} text-right`}>Pedidos</th>
              <th className={`${thClass} text-right`}>Total Gastado</th>
              <th className={thClass}>Última Visita</th>
            </>}
            {tab === 'stock' && <>
              <th className={thClass}>Producto</th>
              <th className={thClass}>Talla</th>
              <th className={`${thClass} text-right`}>Stock</th>
              <th className={`${thClass} text-center`}>Estado</th>
            </>}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F3EEE7]">
          {data.map((r, i) => (
            <tr key={i} className="hover:bg-[#FDF8F3]/50 transition-colors">
              {tab === 'ventas' && <>
                <td className={tdClass}>{r.fecha}</td>
                <td className={`${tdClass} text-right font-medium`}>{r.totalPedidos}</td>
                <td className={`${tdClass} text-right`}>S/ {Number(r.subtotalVentas).toFixed(2)}</td>
                <td className={`${tdClass} text-right text-[#8C7E74]`}>S/ {Number(r.totalEnvios).toFixed(2)}</td>
                <td className={`${tdClass} text-right font-bold text-[#7C6E65]`}>S/ {Number(r.totalNeto).toFixed(2)}</td>
              </>}
              {tab === 'productos' && <>
                <td className={`${tdClass} text-[#A6998F] text-xs`}>{i + 1}</td>
                <td className={`${tdClass} font-medium`}>{r.producto}</td>
                <td className={`${tdClass} text-[#8C7E74] italic`}>{r.categoria}</td>
                <td className={`${tdClass} text-right`}><span className="bg-[#E7F3EF] text-[#3D7A65] px-2 py-1 rounded-md font-bold">{r.unidadesVendidas}</span></td>
                <td className={`${tdClass} text-right font-bold`}>S/ {Number(r.ingresoTotal).toFixed(2)}</td>
              </>}
              {tab === 'clientes' && <>
                <td className={tdClass}><div className="flex flex-col"><span className="font-medium">{r.cliente}</span><span className="text-[10px] text-[#A6998F]">{r.correo}</span></div></td>
                <td className={`${tdClass} text-right`}>{r.totalPedidos}</td>
                <td className={`${tdClass} text-right font-bold text-[#7C6E65]`}>S/ {Number(r.totalGastado).toFixed(2)}</td>
                <td className={`${tdClass} text-xs text-[#8C7E74]`}>{r.ultimoPedido}</td>
              </>}
              {tab === 'stock' && <>
                <td className={tdClass}>{r.producto}</td>
                <td className={tdClass}><span className="px-2 py-1 bg-[#FDF8F3] border border-[#E8E2DA] rounded text-xs">{r.talla}</span></td>
                <td className={`${tdClass} text-right font-bold`}>{r.stock}</td>
                <td className={`${tdClass} text-center`}>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest
                    ${r.estado === 'Sin stock' ? 'bg-red-50 text-red-600' : r.estado === 'Stock bajo' ? 'bg-amber-50 text-amber-700' : 'bg-[#E7F3EF] text-[#3D7A65]'}`}>
                    {r.estado}
                  </span>
                </td>
              </>}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className="min-h-screen bg-[#FDF8F3] p-8 text-[#4A3F39]">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Aura Terra */}
        <div className="bg-white rounded-[32px] shadow-sm p-10 mb-8 border border-[#E8E2DA] flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 text-[#A6998F]">
            </div>
            <h1 className="text-4xl font-light italic"> REPORTES </h1>
            <p className="text-[#8C7E74] font-light">Análisis de ventas, productos, clientes y stock de Yanet Fashion</p>
          </div>
          
          <button onClick={descargarCSV} disabled={descargando || !data.length}
            className="flex items-center gap-3 bg-[#7C6E65] text-[#FDF8F3] px-8 py-4 rounded-full hover:bg-[#5F544D] transition-all shadow-md disabled:opacity-30 tracking-wide font-medium">
            {descargando ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <IconDownload size={20} />}
            Exportar Datos
          </button>
        </div>

        {/* Grid de Resumen */}
        {resumen && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
            {[
              { label: 'Pedidos (mes)', value: resumen.totalPedidos, icon: IconShoppingCart, color: "text-blue-600 bg-blue-50" },
              { label: 'Ventas (mes)', value: `S/ ${Math.floor(resumen.totalVentas)}`, icon: IconTrendingUp, color: "text-[#3D7A65] bg-[#E7F3EF]" },
              { label: 'Comunidad', value: resumen.totalClientes, icon: IconUsers, color: "text-purple-600 bg-purple-50" },
              { label: 'Variantes', value: resumen.totalVariantes, icon: IconPackage, color: "text-[#7C6E65] bg-[#F3EEE7]" },
              { label: 'Sin Stock', value: resumen.sinStock, icon: IconAlertTriangle, color: "text-red-600 bg-red-50" },
              { label: 'Stock Bajo', value: resumen.stockBajo, icon: IconAlertTriangle, color: "text-amber-600 bg-amber-50" },
            ].map((c, i) => (
              <div key={i} className="bg-white p-6 rounded-[24px] border border-[#E8E2DA] shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${c.color}`}>
                  <c.icon size={20} stroke={1.5} />
                </div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-[#A6998F] mb-1">{c.label}</p>
                <p className="text-xl font-medium tracking-tight text-[#4A3F39]">{c.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Panel de Datos */}
        <div className="bg-white rounded-[32px] shadow-sm border border-[#E8E2DA] overflow-hidden">
          {/* Tabs Elegantes */}
          <div className="flex border-b border-[#F3EEE7] px-8 bg-[#FCF9F6]/50 overflow-x-auto no-scrollbar">
            {TABS.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2.5 px-6 py-6 text-[11px] font-bold uppercase tracking-[0.15em] transition-all relative
                  ${tab === t.key ? 'text-[#7C6E65]' : 'text-[#A6998F] hover:text-[#7C6E65]'}`}
              >
                <t.icon size={18} stroke={1.5} />
                {t.label}
                {tab === t.key && <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#7C6E65] rounded-t-full" />}
              </button>
            ))}
          </div>

          {/* Filtros de Fecha */}
          <div className="p-8 border-b border-[#F3EEE7] flex flex-wrap items-center gap-6">
            {tab !== 'stock' && (
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-3 bg-[#FDF8F3] px-4 py-2 rounded-2xl border border-[#E8E2DA]">
                  <IconCalendar size={18} className="text-[#A6998F]" />
                  <input type="date" value={inicio} onChange={e => setInicio(e.target.value)} className="bg-transparent text-sm outline-none font-medium" />
                  <span className="text-[#A6998F] font-light">al</span>
                  <input type="date" value={fin} onChange={e => setFin(e.target.value)} className="bg-transparent text-sm outline-none font-medium" />
                </div>
                <button onClick={fetchData} className="p-3 bg-[#F3EEE7] text-[#7C6E65] rounded-2xl hover:bg-[#E8E2DA] transition-colors">
                  <IconRefresh size={20} />
                </button>
              </div>
            )}
            <div className="ml-auto text-[10px] text-[#A6998F] uppercase tracking-widest font-bold">
              {data.length} Registros Encontrados
            </div>
          </div>

          {/* Tabla de Resultados */}
          <div className="overflow-x-auto">
            {renderTabla()}
          </div>
        </div>
      </div>
    </div>
  );
}