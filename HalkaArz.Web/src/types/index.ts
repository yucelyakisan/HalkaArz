export type Role = {
  id: number;
  name: string;
  description: string;
};

export type CreateRoleRequest = {
  name: string;
  description: string;
};

export type UpdateRoleRequest = {
  name: string;
  description: string;
};

export type UserResponse = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  userName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
  roles: Role[];
};

export type CreateUserRequest = {
  firstName: string;
  lastName: string;
  email: string;
  userName: string;
  password: string;
  isActive?: boolean;
  roleIds: number[];
};

export type UpdateUserRequest = {
  firstName: string;
  lastName: string;
  email: string;
  userName: string;
  password?: string;
  isActive: boolean;
  roleIds: number[];
};

export type UpdateUserStatusRequest = {
  isActive: boolean;
};

export type PagedResponse<T> = {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages?: number;
};

export type ValidationError = {
  [key: string]: string[];
};

export type ApiError = {
  message: string;
  errors?: ValidationError;
};
