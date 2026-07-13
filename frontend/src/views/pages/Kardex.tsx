import { useState, useEffect, useCallback } from 'react';
import { authFetch } from '../../controllers/context/AuthContext';
import {
  IconChartBar,
  IconArrowUp,
  IconArrowDown,
  IconFilter,
  IconRefresh,
  IconSearch,
  IconCalendar,
  IconPackage,
  IconDownload,
} from '@tabler/icons-react';

// ── Tipos ────────────────────────────────────────────────────────────────────

interface VarianteFiltro {
  id: number;
  label: string;
  producto: string;
  tamano: string;
  stock: number;
}

interface Movimiento {
  fecha: string;
  tipo: 'ENTRADA' | 'SALIDA';
  referencia: string;
  id_variante: number;
  producto: string;
  talla: string;
  cantidad: number;
  precio_unit: number;
  saldo_acumulado: number;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(n);

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('es-PE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

// ── Componente ───────────────────────────────────────────────────────────────

export default function Kardex() {
  const [variantes, setVariantes] = useState<VarianteFiltro[]>([]);
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const [idVariante, setIdVariante] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [busqueda, setBusqueda] = useState('');

  // Cargar variantes para selector
  useEffect(() => {
    authFetch('/api/kardex/variantes')
      .then(r => r.json())
      .then(d => { if (d.ok) setVariantes(d.data); })
      .catch(() => {});
  }, []);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (idVariante) params.set('idVariante', idVariante);
      if (fechaInicio) params.set('fechaInicio', fechaInicio);
      if (fechaFin) params.set('fechaFin', fechaFin);

      const res = await authFetch(`/api/kardex?${params}`);
      const data = await res.json();
      if (data.ok) setMovimientos(data.data);
      else setError(data.message || 'Error al cargar el kardex');
    } catch {
      setError('No se pudo conectar al servidor');
    } finally {
      setCargando(false);
    }
  }, [idVariante, fechaInicio, fechaFin]);

  // Carga inicial automática
  useEffect(() => { cargar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Filtro en cliente por texto
  const filtrados = movimientos.filter(m => {
    const q = busqueda.toLowerCase();
    return (
      !q ||
      m.producto.toLowerCase().includes(q) ||
      m.talla.toLowerCase().includes(q) ||
      m.referencia.toLowerCase().includes(q)
    );
  });

  const totalEntradas = filtrados.filter(m => m.tipo === 'ENTRADA').reduce((s, m) => s + m.cantidad, 0);
  const totalSalidas  = filtrados.filter(m => m.tipo === 'SALIDA').reduce((s, m) => s + m.cantidad, 0);

  const exportarCSV = () => {
    if (filtrados.length === 0) return;
    const headers = ['Fecha','Tipo','Referencia','Producto','Talla','Cantidad','Precio Unit.','Saldo Acumulado'];
    const filas = filtrados.map(m => [
      new Date(m.fecha).toLocaleString('es-PE'),
      m.tipo,
      m.referencia,
      m.producto,
      m.talla,
      m.tipo === 'ENTRADA' ? m.cantidad : -m.cantidad,
Number(m.precio_unit).toFixed(2),
      m.saldo_acumulado,
    ]);
    const csv = [headers, ...filas]
      .map(row => row.map(v => {
        const s = String(v);
        return s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
      }).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const fecha = new Date().toLocaleDateString('es-PE').replace(/\//g, '-');
    a.download = `Kardex_AUREM_${fecha}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#FDF7F0] p-6 md:p-10">

      {/* Cabecera */}
      <header className="mb-8 border-b border-[#D1C7BD]/40 pb-6">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <IconChartBar size={28} className="text-[#746964]" stroke={1.5} />
            <h1 className="text-4xl font-sans text-[#746964] uppercase tracking-[0.15em]">
              Kardex
            </h1>
          </div>
          <button
            onClick={exportarCSV}
            disabled={filtrados.length === 0}
            className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl px-4 py-2.5 text-xs uppercase tracking-[0.15em] font-bold transition-colors"
          >
            <IconDownload size={15} stroke={1.5} />
            Exportar CSV
          </button>
        </div>
        <p className="text-[#8D7E78] text-sm font-light tracking-widest italic">
          Registro cronológico de entradas y salidas de inventario por producto y talla.
        </p>
      </header>

      {/* Filtros */}
      <section className="bg-[#FCF9F6] border border-[#D1C7BD]/50 rounded-2xl p-5 mb-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-[#746964]">
          <IconFilter size={16} stroke={1.5} />
          <span className="text-xs uppercase tracking-[0.15em] font-bold">Filtros</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Selector variante */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-widest text-[#A6998F] font-bold">
              Producto / Talla
            </label>
            <select
              value={idVariante}
              onChange={e => setIdVariante(e.target.value)}
              className="border border-[#D1C7BD] rounded-lg px-3 py-2 text-sm text-[#4A4441] bg-white focus:outline-none focus:border-[#746964]"
            >
              <option value="">— Todos —</option>
              {variantes.map(v => (
                <option key={v.id} value={v.id}>{v.label}</option>
              ))}
            </select>
          </div>

          {/* Fecha inicio */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-widest text-[#A6998F] font-bold">
              Desde
            </label>
            <div className="relative">
              <IconCalendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A6998F]" stroke={1.5} />
              <input
                type="date"
                value={fechaInicio}
                onChange={e => setFechaInicio(e.target.value)}
                className="border border-[#D1C7BD] rounded-lg pl-8 pr-3 py-2 text-sm text-[#4A4441] bg-white w-full focus:outline-none focus:border-[#746964]"
              />
            </div>
          </div>

          {/* Fecha fin */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-widest text-[#A6998F] font-bold">
              Hasta
            </label>
            <div className="relative">
              <IconCalendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A6998F]" stroke={1.5} />
              <input
                type="date"
                value={fechaFin}
                onChange={e => setFechaFin(e.target.value)}
                className="border border-[#D1C7BD] rounded-lg pl-8 pr-3 py-2 text-sm text-[#4A4441] bg-white w-full focus:outline-none focus:border-[#746964]"
              />
            </div>
          </div>

          {/* Botón */}
          <div className="flex flex-col justify-end">
            <button
              onClick={cargar}
              disabled={cargando}
              className="flex items-center justify-center gap-2 bg-[#746964] hover:bg-[#5a4f4b] text-white rounded-lg px-4 py-2 text-xs uppercase tracking-[0.15em] font-bold transition-colors disabled:opacity-50"
            >
              <IconRefresh size={14} className={cargando ? 'animate-spin' : ''} stroke={1.5} />
              {cargando ? 'Cargando…' : 'Consultar'}
            </button>
          </div>
        </div>
      </section>

      {/* Tarjetas resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          {
            label: 'Movimientos',
            value: filtrados.length.toString(),
            icon: <IconPackage size={20} stroke={1.5} />,
            color: 'text-[#746964]',
            bg: 'bg-[#746964]/10',
          },
          {
            label: 'Total Entradas',
            value: `+${totalEntradas} uds.`,
            icon: <IconArrowUp size={20} stroke={1.5} />,
            color: 'text-emerald-700',
            bg: 'bg-emerald-50',
          },
          {
            label: 'Total Salidas',
            value: `-${totalSalidas} uds.`,
            icon: <IconArrowDown size={20} stroke={1.5} />,
            color: 'text-rose-700',
            bg: 'bg-rose-50',
          },
        ].map(card => (
          <div
            key={card.label}
            className="bg-[#FCF9F6] border border-[#D1C7BD]/50 rounded-2xl p-5 shadow-sm flex items-center gap-4"
          >
            <div className={`${card.bg} ${card.color} w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0`}>
              {card.icon}
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#A6998F] font-bold">{card.label}</p>
              <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Buscador inline */}
      <div className="relative mb-4 max-w-sm">
        <IconSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A6998F]" stroke={1.5} />
        <input
          type="text"
          placeholder="Buscar producto, talla, referencia…"
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          className="border border-[#D1C7BD] rounded-lg pl-8 pr-3 py-2 text-sm text-[#4A4441] bg-white w-full focus:outline-none focus:border-[#746964]"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Tabla */}
      <div className="bg-[#FCF9F6] border border-[#D1C7BD]/50 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#D1C7BD]/40 bg-[#F5EFE9]">
                {['Fecha', 'Tipo', 'Referencia', 'Producto', 'Talla', 'Cantidad', 'Precio Unit.', 'Saldo'].map(h => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-[10px] uppercase tracking-[0.15em] font-bold text-[#8D7E78] whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cargando && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-[#A6998F] text-sm italic">
                    Cargando movimientos…
                  </td>
                </tr>
              )}
              {!cargando && filtrados.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-[#A6998F] text-sm italic">
                    No hay movimientos para los filtros seleccionados.
                  </td>
                </tr>
              )}
              {!cargando && filtrados.map((m, i) => (
                <tr
                  key={i}
                  className="border-b border-[#EDE7DF]/60 hover:bg-[#FDF7F0] transition-colors"
                >
                  <td className="px-4 py-3 text-[#4A4441] whitespace-nowrap">
                    {fmtDate(m.fecha)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide
                      ${m.tipo === 'ENTRADA'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {m.tipo === 'ENTRADA'
                        ? <IconArrowUp size={11} stroke={2} />
                        : <IconArrowDown size={11} stroke={2} />
                      }
                      {m.tipo}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#746964] font-medium whitespace-nowrap">
                    {m.referencia}
                  </td>
                  <td className="px-4 py-3 text-[#4A4441]">{m.producto}</td>
                  <td className="px-4 py-3">
                    <span className="bg-[#746964]/10 text-[#746964] px-2 py-0.5 rounded-md text-xs font-bold">
                      {m.talla}
                    </span>
                  </td>
                  <td className={`px-4 py-3 font-bold tabular-nums ${m.tipo === 'ENTRADA' ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {m.tipo === 'ENTRADA' ? '+' : '-'}{m.cantidad}
                  </td>
                  <td className="px-4 py-3 text-[#4A4441] tabular-nums">
                    {fmt(m.precio_unit)}
                  </td>
                  <td className={`px-4 py-3 font-bold tabular-nums ${m.saldo_acumulado >= 0 ? 'text-[#4A4441]' : 'text-rose-700'}`}>
                    {m.saldo_acumulado}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

