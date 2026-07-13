import { useCallback, useState, useEffect } from 'react';
import { authFetch } from '../context/AuthContext';
import type { Promotion, PromotionProducto, PromotionWithProductos } from '../../models/promotion';

export function usePromotions() {
  const [promotions, setPromotions] = useState<PromotionWithProductos[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPromotions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/promociones');
      if (!res.ok) throw new Error('Error al cargar promociones');
      setPromotions(await res.json());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPromotions();
  }, [fetchPromotions]);

  const createPromotion = useCallback(async (data: Omit<Promotion, 'id' | 'activo'> & { productos?: number[] }) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/promociones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Error al crear promoción');
      await fetchPromotions();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [fetchPromotions]);

  const deletePromotionReal = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/promociones/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar promoción');
      await fetchPromotions();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [fetchPromotions]);

  const updatePromotion = useCallback(async (id: number, data: Partial<Omit<Promotion, 'id'>>) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/promociones/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Error al actualizar promoción');
      await fetchPromotions();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [fetchPromotions]);

  const deletePromotion = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/promociones/${id}/desactivar`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Error al desactivar promoción');
      await fetchPromotions();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [fetchPromotions]);

  const activatePromotion = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/promociones/${id}/activar`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Error al activar promoción');
      await fetchPromotions();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [fetchPromotions]);

  const fetchPromotionProductos = useCallback(async (id: number): Promise<PromotionProducto[]> => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/promociones/${id}/productos`);
      if (!res.ok) throw new Error('Error al cargar productos de promoción');
      return await res.json();
    } catch (e: any) {
      setError(e.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const addProductoToPromotion = useCallback(async (id: number, idProducto: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/promociones/${id}/productos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idProducto }),
      });
      if (!res.ok) throw new Error('Error al agregar producto');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const removeProductoFromPromotion = useCallback(async (id: number, idProducto: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/promociones/${id}/productos/${idProducto}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al quitar producto');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    promotions,
    loading,
    error,
    fetchPromotions,
    createPromotion,
    updatePromotion,
    deletePromotion,
    deletePromotionReal,
    activatePromotion,
    fetchPromotionProductos,
    addProductoToPromotion,
    removeProductoFromPromotion,
    setPromotions,
    setError,
  };
}
