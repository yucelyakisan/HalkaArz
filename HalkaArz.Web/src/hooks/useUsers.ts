import { useState, useCallback } from 'react';
import type { UserResponse, CreateUserRequest, UpdateUserRequest } from '../types';
import { userService } from '../services/userService';
import { message } from 'antd';

export interface UseUsersState {
  users: UserResponse[];
  loading: boolean;
  pagination: {
    pageNumber: number;
    pageSize: number;
    totalCount: number;
  };
  search: string;
  statusFilter: boolean | undefined;
}

export const useUsers = () => {
  const [state, setState] = useState<UseUsersState>({
    users: [],
    loading: false,
    pagination: { pageNumber: 1, pageSize: 10, totalCount: 0 },
    search: '',
    statusFilter: undefined,
  });

  const fetchUsers = useCallback(
    async (pageNumber?: number, pageSize?: number, search?: string, isActive?: boolean) => {
      setState(prev => ({ ...prev, loading: true }));
      try {
        const response = await userService.getUsers(
          search !== undefined ? search : state.search,
          isActive !== undefined ? isActive : state.statusFilter,
          pageNumber ?? state.pagination.pageNumber,
          pageSize ?? state.pagination.pageSize
        );

        setState(prev => ({
          ...prev,
          users: response.data.items,
          pagination: {
            pageNumber: response.data.pageNumber,
            pageSize: response.data.pageSize,
            totalCount: response.data.totalCount,
          },
          loading: false,
        }));
      } catch (error) {
        message.error('Kullanıcılar yüklenemedi');
        setState(prev => ({ ...prev, loading: false }));
      }
    },
    [state.search, state.statusFilter, state.pagination.pageNumber, state.pagination.pageSize]
  );

  const createUser = useCallback(async (data: CreateUserRequest) => {
    try {
      await userService.createUser(data);
      message.success('Kullanıcı başarıyla oluşturuldu');
      await fetchUsers(1);
      return true;
    } catch (error: any) {
      if (error.response?.status === 409) {
        message.error('Bu email veya username zaten kullanılıyor');
      } else {
        message.error('Kullanıcı oluşturulamadı');
      }
      return false;
    }
  }, [fetchUsers]);

  const updateUser = useCallback(
    async (id: number, data: UpdateUserRequest) => {
      try {
        await userService.updateUser(id, data);
        message.success('Kullanıcı başarıyla güncellendi');
        await fetchUsers();
        return true;
      } catch (error: any) {
        if (error.response?.status === 409) {
          message.error('Bu email veya username zaten kullanılıyor');
        } else {
          message.error('Kullanıcı güncellenemedi');
        }
        return false;
      }
    },
    [fetchUsers]
  );

  const updateUserStatus = useCallback(
    async (id: number, isActive: boolean) => {
      try {
        await userService.updateUserStatus(id, isActive);
        message.success('Kullanıcı durumu güncellendi');
        await fetchUsers();
        return true;
      } catch (error) {
        message.error('Durum güncellenemedi');
        return false;
      }
    },
    [fetchUsers]
  );

  const setSearch = useCallback((search: string) => {
    setState(prev => ({ ...prev, search, pageNumber: 1 }));
  }, []);

  const setStatusFilter = useCallback((status: boolean | undefined) => {
    setState(prev => ({ ...prev, statusFilter: status, pageNumber: 1 }));
  }, []);

  const setPageNumber = useCallback((pageNumber: number) => {
    setState(prev => ({
      ...prev,
      pagination: { ...prev.pagination, pageNumber },
    }));
  }, []);

  return {
    ...state,
    fetchUsers,
    createUser,
    updateUser,
    updateUserStatus,
    setSearch,
    setStatusFilter,
    setPageNumber,
  };
};
