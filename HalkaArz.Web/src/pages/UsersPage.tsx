import React, { useEffect, useState } from 'react';
import { Card, Button, Input, Select, Space, Row, Col, Spin, message } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { UserFormModal } from '../components/UserFormModal';
import { UserTable } from '../components/UserTable';
import { useUsers } from '../hooks/useUsers';
import apiClient from '../services/apiClient';
import type { CreateUserRequest, UpdateUserRequest, UserResponse, Role } from '../types';

export const UsersPage: React.FC = () => {
  const userHook = useUsers();
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<UserResponse | undefined>(undefined);
  const [submitting, setSubmitting] = React.useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);

  useEffect(() => {
    const loadRoles = async () => {
      try {
        setRolesLoading(true);
        const response = await apiClient.get<Role[]>('/roles');
        setRoles(response.data);
      } catch (error) {
        message.error('Roller yüklenemedi');
        console.error(error);
      } finally {
        setRolesLoading(false);
      }
    };

    loadRoles();
    userHook.fetchUsers();
  }, []);

  const handleCreateClick = () => {
    setSelectedUser(undefined);
    setModalVisible(true);
  };

  const handleEditClick = (user: UserResponse) => {
    setSelectedUser(user);
    setModalVisible(true);
  };

  const handleFormSubmit = async (data: CreateUserRequest | UpdateUserRequest) => {
    setSubmitting(true);
    try {
      if (selectedUser) {
        const success = await userHook.updateUser(selectedUser.id, data as UpdateUserRequest);
        if (success) {
          setModalVisible(false);
        }
      } else {
        const success = await userHook.createUser(data as CreateUserRequest);
        if (success) {
          setModalVisible(false);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (user: UserResponse) => {
    await userHook.updateUserStatus(user.id, !user.isActive);
  };

  const handleSearch = (value: string) => {
    userHook.setSearch(value);
    userHook.fetchUsers(1, userHook.pagination.pageSize, value, userHook.statusFilter);
  };

  const handleStatusFilterChange = (value: boolean | undefined) => {
    userHook.setStatusFilter(value);
    userHook.fetchUsers(1, userHook.pagination.pageSize, userHook.search, value);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    userHook.setPageNumber(page);
    userHook.fetchUsers(page, pageSize, userHook.search, userHook.statusFilter);
  };

  return (
    <Spin spinning={userHook.loading} description="Yükleniyor...">
      <Card
        title={<h2>Kullanıcı Yönetimi</h2>}
        extra={
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreateClick}
            >
              Yeni Kullanıcı
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => userHook.fetchUsers()}
            >
              Yenile
            </Button>
          </Space>
        }
        style={{ marginBottom: 20 }}
      >
        <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
          <Col xs={24} sm={12} md={16}>
            <Input.Search
              placeholder="Arama (Ad, E-posta, Kullanıcı Adı)"
              onSearch={handleSearch}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Select
              style={{ width: '100%' }}
              placeholder="Durum Filtresi"
              onChange={handleStatusFilterChange}
              options={[
                { label: 'Tümü', value: undefined },
                { label: 'Aktif', value: true },
                { label: 'Pasif', value: false },
              ]}
              allowClear
            />
          </Col>
        </Row>

        <UserTable
          users={userHook.users}
          loading={userHook.loading}
          pagination={userHook.pagination}
          onEdit={handleEditClick}
          onToggleStatus={handleToggleStatus}
          onPageChange={handlePageChange}
        />
      </Card>

      <UserFormModal
        visible={modalVisible}
        loading={submitting || rolesLoading}
        user={selectedUser}
        roles={roles}
        onSubmit={handleFormSubmit}
        onCancel={() => setModalVisible(false)}
      />
    </Spin>
  );
};
