import { useCallback, useEffect, useState } from 'react';
import { authFetch } from '../context/AuthContext';
import type { Usuario, RegisterPayload } from '../../models/user';

export function useUser() {
  const [users, setUsers] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/usuarios');
      if (!res.ok) throw new Error('Error loading users');
      const data = await res.json();
      setUsers(data);
    } catch (err: any) {
      setError(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const createUser = useCallback(async (payload: RegisterPayload) => {
    const res = await authFetch('/api/usuarios', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error((data as any).message || 'Error creating user');
    }
    await fetchUsers();
  }, [fetchUsers]);

  const toggleUser = useCallback(async (user: Usuario) => {
    const res = await authFetch(`/api/usuarios/${user.id}/${user.activo ? 'desactivar' : 'activar'}`, {
      method: 'PATCH',
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      if (res.status === 403) {
        throw new Error('No tienes permisos para realizar esta acción. Solo administradores pueden activar/desactivar usuarios.');
      }
      throw new Error((data as any).message || 'Error updating user');
    }
    await fetchUsers();
  }, [fetchUsers]);

  const updateUser = useCallback(async (id: number, payload: Partial<RegisterPayload>) => {
    const res = await authFetch(`/api/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error((data as any).message || 'Error updating user');
    }
    await fetchUsers();
  }, [fetchUsers]);

  const deleteUser = useCallback(async (id: number) => {
    const res = await authFetch(`/api/usuarios/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error((data as any).message || 'Error deleting user');
    }
    await fetchUsers();
  }, [fetchUsers]);

  return { users, loading, error, fetchUsers, createUser, toggleUser, updateUser, deleteUser };
}
