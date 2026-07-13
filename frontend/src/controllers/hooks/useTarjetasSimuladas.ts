import { useCallback, useEffect, useState } from 'react';
import { authFetch } from '../context/AuthContext';

export interface TarjetaSimulada {
  id: number;
  numeroTarjeta: string;
  nombreTitular: string;
  fechaExpiracion: string;
  cvv: string;
  saldo: number;
}

export function useTarjetasSimuladas() {
  const [tarjetas, setTarjetas] = useState<TarjetaSimulada[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTarjetas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/tarjetas');
      if (!res.ok) throw new Error('Error al cargar tarjetas');
      const data = await res.json();
      // MySQL2 devuelve DECIMAL como string → convertir a number
      const parsed = (Array.isArray(data) ? data : []).map((t: TarjetaSimulada) => ({
        ...t,
        saldo: parseFloat(t.saldo as unknown as string) || 0,
      }));
      setTarjetas(parsed);
    } catch (e: any) {
      setError(e.message || 'Error al cargar tarjetas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTarjetas();
  }, [fetchTarjetas]);

  return { tarjetas, loading, error, fetchTarjetas };
}
