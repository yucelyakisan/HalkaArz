import apiClient from './apiClient';
import type { UserResponse, CreateUserRequest, UpdateUserRequest, PagedResponse } from '../types';

export const userService = {
  getUsers: (
    search?: string,
    isActive?: boolean,
    pageNumber: number = 1,
    pageSize: number = 10
  ) => {
    return apiClient.get<PagedResponse<UserResponse>>('/users', {
      params: {
        search: search || undefined,
        isActive: isActive !== undefined ? isActive : undefined,
        pageNumber,
        pageSize,
      },
    });
  },

  getUserById: (id: number) => {
    return apiClient.get<UserResponse>(`/users/${id}`);
  },

  createUser: (data: CreateUserRequest) => {
    return apiClient.post<UserResponse>('/users', data);
  },

  updateUser: (id: number, data: UpdateUserRequest) => {
    return apiClient.put<UserResponse>(`/users/${id}`, data);
  },

  updateUserStatus: (id: number, isActive: boolean) => {
    return apiClient.patch(`/users/${id}/status`, { isActive });
  },
};
