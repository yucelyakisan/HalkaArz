import { useState, useCallback } from 'react';
import apiClient from '../services/apiClient';
import type { Role, CreateRoleRequest, UpdateRoleRequest } from '../types';

export const useRoles = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRoles = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<Role[]>('/roles');
      setRoles(response.data);
    } catch (error) {
      console.error('Roller yüklenemedi:', error);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const createRole = useCallback(async (data: CreateRoleRequest) => {
    try {
      const response = await apiClient.post<Role>('/roles', data);
      setRoles(prev => [...prev, response.data]);
      return true;
    } catch (error) {
      console.error('Rol oluşturulamadı:', error);
      return false;
    }
  }, []);

  const updateRole = useCallback(async (id: number, data: UpdateRoleRequest) => {
    try {
      const response = await apiClient.put<Role>(`/roles/${id}`, data);
      setRoles(prev => prev.map(r => r.id === id ? response.data : r));
      return true;
    } catch (error) {
      console.error('Rol güncellenemedi:', error);
      return false;
    }
  }, []);

  const deleteRole = useCallback(async (id: number) => {
    try {
      await apiClient.delete(`/roles/${id}`);
      setRoles(prev => prev.filter(r => r.id !== id));
      return true;
    } catch (error) {
      console.error('Rol silemedi:', error);
      return false;
    }
  }, []);

  const getUserCount = useCallback(async (id: number) => {
    try {
      const response = await apiClient.get<{ roleId: number; userCount: number }>(`/roles/${id}/user-count`);
      return response.data.userCount;
    } catch (error) {
      console.error('Kullanıcı sayısı alınamadı:', error);
      return 0;
    }
  }, []);

  return {
    roles,
    loading,
    fetchRoles,
    createRole,
    updateRole,
    deleteRole,
    getUserCount,
  };
};
