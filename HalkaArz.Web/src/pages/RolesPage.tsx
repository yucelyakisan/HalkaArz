import React, { useEffect, useState } from 'react';
import { Card, Button, Space, Spin, message } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { RoleFormModal } from '../components/RoleFormModal';
import { RoleTable } from '../components/RoleTable';
import { useRoles } from '../hooks/useRoles';
import type { CreateRoleRequest, UpdateRoleRequest, Role } from '../types';

export const RolesPage: React.FC = () => {
  const { roles, loading, fetchRoles, createRole, updateRole, deleteRole, getUserCount } = useRoles();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [userCounts, setUserCounts] = useState<{ [key: number]: number }>({});

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    await fetchRoles();
  };

  useEffect(() => {
    const loadUserCounts = async () => {
      const counts: { [key: number]: number } = {};
      for (const role of roles) {
        const count = await getUserCount(role.id);
        counts[role.id] = count;
      }
      setUserCounts(counts);
    };

    if (roles.length > 0) {
      loadUserCounts();
    }
  }, [roles, getUserCount]);

  const handleCreateClick = () => {
    setSelectedRole(undefined);
    setModalVisible(true);
  };

  const handleEditClick = (role: Role) => {
    setSelectedRole(role);
    setModalVisible(true);
  };

  const handleFormSubmit = async (data: CreateRoleRequest | UpdateRoleRequest) => {
    setSubmitting(true);
    try {
      if (selectedRole) {
        const success = await updateRole(selectedRole.id, data as UpdateRoleRequest);
        if (success) {
          message.success('Rol başarıyla güncellendi.');
          setModalVisible(false);
        } else {
          message.error('Rol güncellenemedi.');
        }
      } else {
        const success = await createRole(data as CreateRoleRequest);
        if (success) {
          message.success('Rol başarıyla oluşturuldu.');
          setModalVisible(false);
        } else {
          message.error('Rol oluşturulamadı.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (role: Role) => {
    try {
      const success = await deleteRole(role.id);
      if (success) {
        message.success('Rol başarıyla silindi.');
      } else {
        message.error('Rol silinemedi.');
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Rol silinemedi.');
    }
  };

  return (
    <Spin spinning={loading} description="Yükleniyor...">
      <Card
        title={<h2>Roller Yönetimi</h2>}
        extra={
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreateClick}
            >
              Yeni Rol
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => loadRoles()}
            >
              Yenile
            </Button>
          </Space>
        }
        style={{ marginBottom: 20 }}
      >
        <RoleTable
          roles={roles}
          loading={loading}
          onEdit={handleEditClick}
          onDelete={handleDelete}
          userCounts={userCounts}
        />
      </Card>

      <RoleFormModal
        visible={modalVisible}
        loading={submitting}
        role={selectedRole}
        onSubmit={handleFormSubmit}
        onCancel={() => setModalVisible(false)}
      />
    </Spin>
  );
};
