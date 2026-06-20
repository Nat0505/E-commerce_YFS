import { useEffect, useState, useRef } from 'react';
import { authFetch } from '../context/AuthContext';
import { 
  IconCreditCard, IconPlus, IconTrash, IconDeviceFloppy, 
  IconCalendar, IconLock, IconUser, IconCash, IconX, IconPencil
} from '@tabler/icons-react';

// Interfaces y lógica de estado (Se mantienen igual)
interface TarjetaSimulada {
  id: number;
  numeroTarjeta: string;
  nombreTitular: string;
  fechaExpiracion: string;
  cvv: string;
  saldo: number;
}

interface NuevaTarjeta {
  numeroTarjeta: string;
  nombreTitular: string;
  fechaExpiracion: string;
  cvv: string;
  saldo: string;
}

export default function MisTarjetas() {
  const [tarjetas, setTarjetas] = useState<TarjetaSimulada[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nueva, setNueva] = useState<NuevaTarjeta>({
    numeroTarjeta: '', nombreTitular: '', fechaExpiracion: '', cvv: '', saldo: '',
  });
  const [creando, setCreando] = useState(false);
  const [creaError, setCreaError] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState<number | null>(null);
  const [actualizando, setActualizando] = useState<number | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);

  const fetchTarjetas = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/tarjetas', { });
      if (!res.ok) throw new Error();
      const data = await res.json();
      // MySQL2 devuelve DECIMAL como string → lo convertimos a number
      const parsed = (Array.isArray(data) ? data : []).map((t: TarjetaSimulada) => ({
        ...t,
        saldo: parseFloat(t.saldo as unknown as string) || 0,
      }));
      setTarjetas(parsed);
    } catch {
      setError('Error al cargar tarjetas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTarjetas(); }, []);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNueva({ ...nueva, [e.target.name]: e.target.value });
  };

  const crearTarjeta = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreando(true);
    try {
      const res = await authFetch('/api/tarjetas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nueva),
      });
      if (!res.ok) throw new Error();
      setNueva({ numeroTarjeta: '', nombreTitular: '', fechaExpiracion: '', cvv: '', saldo: '' });
      dialogRef.current?.close();
      fetchTarjetas();
    } catch {
      setCreaError('Error al crear tarjeta');
    } finally {
      setCreando(false);
    }
  };

  const eliminarTarjeta = async (id: number) => {
    if (!confirm('¿Deseas eliminar este método de pago?')) return;
    setEliminando(id);
    try {
      await authFetch(`/api/tarjetas/${id}`, { method: 'DELETE' });
      fetchTarjetas();
    } finally {
      setEliminando(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF7F0] p-6 md:p-10">
      {/* Header basado en tus capturas */}
      <header className="max-w-6xl mx-auto mb-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#E6D5B8] pb-8">
          <div>
            <h1 className="text-4xl font-sans text-[#746964] uppercase tracking-[0.15em] mb-2">Mis Tarjetas</h1>
            <p className="text-[15px] text-[#A89276] font-sans italic text-sm tracking-wide">Gestiona los métodos de pago guardados en tu cuenta.</p>
          </div>
          <button
            onClick={() => dialogRef.current?.showModal()}
            className="bg-[#8D775F] hover:bg-[#76634F] text-[#FDFBF7] px-8 py-3 rounded-full flex 
            items-center gap-2 transition-all shadow-md hover:shadow-lg uppercase text-xs tracking-widest font-sans cursor-pointer"
          >
            <IconPlus size={18} />
            Nueva Tarjeta
          </button>
        </div>
      </header>

      {/* Grid de Tarjetas con el estilo de tus cards de Panel de Control */}
      <main className="max-w-6xl mx-auto">
        {loading ? (
          <div className="py-20 text-center animate-pulse text-[#8D775F] font-serif italic">Cargando pasarela...</div>
        ) : tarjetas.length === 0 ? (
          <div className="bg-white border border-[#E6D5B8] rounded-3xl p-16 text-center shadow-sm">
            <IconCreditCard size={48} className="mx-auto mb-4 text-[#E6D5B8]" />
            <p className="text-[20px] text-[#A89276] font-sans italic text-lg">No hay tarjetas registradas aún.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tarjetas.map(t => (
              <div key={t.id} className="bg-white border border-[#E6D5B8] rounded-[2rem] overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
                {/* Visual Card (Estilo AUREM) */}
                <div className="bg-[#FAF3E0] p-6 border-b border-[#E6D5B8] relative overflow-hidden">
                  <div className="flex justify-between items-start mb-8 relative z-10">
                    <div className="w-12 h-8 bg-[#8D775F]/20 rounded-md border border-[#8D775F]/30 flex items-center justify-center">
                       <IconCreditCard className="text-[#8D775F]" size={20} />
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => eliminarTarjeta(t.id)} className="p-2 text-[#A89276] hover:text-red-400 transition-colors">
                        <IconTrash size={18} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="font-sans text-lg tracking-[0.2em] text-[#4A3728] mb-6 relative z-10">
                    **** **** **** {t.numeroTarjeta.slice(-4)}
                  </div>

                  <div className="flex justify-between items-end relative z-10">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#A89276] block">Titular</span>
                      <p className="font-serif text-xs uppercase text-[#8D775F]">{t.nombreTitular}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase tracking-widest text-[#A89276] block">Expira</span>
                      <p className="font-mono text-xs text-[#8D775F]">{t.fechaExpiracion}</p>
                    </div>
                  </div>
                  
                  {/* Decoración sutil de fondo */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#E6D5B8]/20 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                </div>

                {/* Footer de la Card con Saldo (Estilo tabla de delivery) */}
                <div className="p-5 flex justify-between items-center bg-white">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#A89276] block mb-1">Saldo Disponible</span>
                    <p className="font-bold text-[#4A3728]">S/ {Number(t.saldo).toFixed(2)}</p>
                  </div>
                  <button className="text-[#A89276] hover:text-[#8D775F] transition-colors p-2 bg-[#FDFBF7] rounded-full border border-[#E6D5B8]">
                    <IconPencil size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal - Estilo Minimalista de Aura Terra */}
      <dialog ref={dialogRef} className="rounded-3xl shadow-2xl backdrop:bg-[#2C1E12]/30 m-auto p-0 max-w-md w-full border-0 overflow-hidden bg-[#FDFBF7]">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-sans tracking-widest text-[#8D775F] uppercase">Vincular Tarjeta</h2>
            <button onClick={() => dialogRef.current?.close()} className="text-[#A89276] hover:text-[#4A3728]">
              <IconX size={24} />
            </button>
          </div>

          <form onSubmit={crearTarjeta} className="space-y-5">
            <div className="space-y-1">
              <label className="text-[14px] uppercase tracking-widest text-[#A89276] font-sans">Número de Tarjeta</label>
              <input name="numeroTarjeta" value={nueva.numeroTarjeta} onChange={handleInput} className="w-full bg-white border border-[#E6D5B8] px-4 py-3 rounded-xl focus:ring-1 focus:ring-[#8D775F] outline-none transition-all text-sm" placeholder="4557 **** **** ****" maxLength={16} required />
            </div>

            <div className="space-y-1">
              <label className="text-[14px] uppercase tracking-widest text-[#A89276] font-sans">Titular</label>
              <input name="nombreTitular" value={nueva.nombreTitular} onChange={handleInput} className="w-full bg-white border border-[#E6D5B8] px-4 py-3 rounded-xl focus:ring-1 focus:ring-[#8D775F] outline-none text-sm" placeholder="EJ. SALVADOR ..." required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[14px] uppercase tracking-widest text-[#A89276] font-sans">Expiración</label>
                <input name="fechaExpiracion" value={nueva.fechaExpiracion} onChange={handleInput} className="w-full bg-white border border-[#E6D5B8] px-4 py-3 rounded-xl outline-none text-sm" placeholder="MM/AA" maxLength={5} required />
              </div>
              <div className="space-y-1">
                <label className="text-[14px] uppercase tracking-widest text-[#A89276] font-sans">CVV</label>
                <input name="cvv" value={nueva.cvv} onChange={handleInput} className="w-full bg-white border border-[#E6D5B8] px-4 py-3 rounded-xl outline-none text-sm" placeholder="***" maxLength={3} required />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[14px] uppercase tracking-widest text-[#A89276] font-sans">Saldo inicial (S/.)</label>
              <input name="saldo" type="number" min="0" step="0.01" value={nueva.saldo} onChange={handleInput} className="w-full bg-white border border-[#E6D5B8] px-4 py-3 rounded-xl focus:ring-1 focus:ring-[#8D775F] outline-none text-sm" placeholder="Ej: 500.00" required />
            </div>

            <button type="submit" disabled={creando} className="w-full bg-[#4A3728] hover:bg-[#2C1E12] text-[#FDFBF7] py-4 rounded-full mt-4 transition-colors font-sans text-xs tracking-[0.2em] uppercase shadow-lg disabled:opacity-50 cursor-pointer">
              {creando ? 'Validando...' : 'Confirmar Registro'}
            </button>
          </form>
        </div>
      </dialog>
    </div>
  );
}