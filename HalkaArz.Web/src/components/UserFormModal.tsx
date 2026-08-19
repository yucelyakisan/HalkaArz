import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Switch, Button, Checkbox, Space } from 'antd';
import type { CreateUserRequest, UpdateUserRequest, UserResponse, Role } from '../types';
import { validateUserForm } from '../utils/validation';

interface UserFormModalProps {
  visible: boolean;
  loading: boolean;
  user?: UserResponse;
  roles: Role[];
  onSubmit: (data: CreateUserRequest | UpdateUserRequest) => Promise<void>;
  onCancel: () => void;
}

export const UserFormModal: React.FC<UserFormModalProps> = ({
  visible,
  loading,
  user,
  roles,
  onSubmit,
  onCancel,
}) => {
  const [form] = Form.useForm();
  const [errors, setErrors] = React.useState<{ [key: string]: string }>({});
  const [selectedRoles, setSelectedRoles] = useState<number[]>([]);

  const handleSubmit = async () => {
    const values = form.getFieldsValue();
    const isCreate = !user;

    const validation = validateUserForm(values, isCreate);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const data = {
      ...values,
      roleIds: selectedRoles,
    };

    setErrors({});
    await onSubmit(data);
    form.resetFields();
  };

  useEffect(() => {
    if (visible && user) {
      form.setFieldsValue({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userName: user.userName,
        isActive: user.isActive,
      });
      setSelectedRoles(user.roles.map(r => r.id));
    } else if (visible) {
      form.resetFields();
      setSelectedRoles([]);
      setErrors({});
    } else {
      form.resetFields();
      setErrors({});
    }
  }, [visible, user, form]);

  return (
    <Modal
      title={user ? 'Kullanıcıyı Düzenle' : 'Yeni Kullanıcı Oluştur'}
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          İptal
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleSubmit}
        >
          Kaydet
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" autoComplete="off">
        <Form.Item
          name="firstName"
          label="Ad"
          validateStatus={errors.firstName ? 'error' : ''}
          help={errors.firstName}
        >
          <Input
            placeholder="Ad"
            onChange={() => setErrors(prev => ({ ...prev, firstName: '' }))}
          />
        </Form.Item>

        <Form.Item
          name="lastName"
          label="Soyad"
          validateStatus={errors.lastName ? 'error' : ''}
          help={errors.lastName}
        >
          <Input
            placeholder="Soyad"
            onChange={() => setErrors(prev => ({ ...prev, lastName: '' }))}
          />
        </Form.Item>

        <Form.Item
          name="email"
          label="E-posta"
          validateStatus={errors.email ? 'error' : ''}
          help={errors.email}
        >
          <Input
            placeholder="E-posta"
            type="email"
            onChange={() => setErrors(prev => ({ ...prev, email: '' }))}
          />
        </Form.Item>

        <Form.Item
          name="userName"
          label="Kullanıcı Adı"
          validateStatus={errors.userName ? 'error' : ''}
          help={errors.userName}
        >
          <Input
            placeholder="Kullanıcı Adı"
            onChange={() => setErrors(prev => ({ ...prev, userName: '' }))}
          />
        </Form.Item>

        <Form.Item
          name="password"
          label={user ? 'Yeni Şifre (Boş bırakırsa değiştirilmez)' : 'Şifre'}
          validateStatus={errors.password ? 'error' : ''}
          help={errors.password}
        >
          <Input.Password
            placeholder={user ? 'Yeni şifre' : 'Şifre'}
            onChange={() => setErrors(prev => ({ ...prev, password: '' }))}
          />
        </Form.Item>

        <Form.Item label="Roller">
          <Space direction="vertical">
            {roles.map(role => (
              <Checkbox
                key={role.id}
                checked={selectedRoles.includes(role.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedRoles([...selectedRoles, role.id]);
                  } else {
                    setSelectedRoles(selectedRoles.filter(id => id !== role.id));
                  }
                }}
              >
                {role.name} - {role.description}
              </Checkbox>
            ))}
          </Space>
        </Form.Item>

        <Form.Item name="isActive" label="Aktif" valuePropName="checked">
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
};
