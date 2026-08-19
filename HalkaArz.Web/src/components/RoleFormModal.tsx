import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button } from 'antd';
import type { Role, CreateRoleRequest, UpdateRoleRequest } from '../types';

interface RoleFormModalProps {
  visible: boolean;
  loading: boolean;
  role?: Role;
  onSubmit: (data: CreateRoleRequest | UpdateRoleRequest) => Promise<void>;
  onCancel: () => void;
}

export const RoleFormModal: React.FC<RoleFormModalProps> = ({
  visible,
  loading,
  role,
  onSubmit,
  onCancel,
}) => {
  const [form] = Form.useForm();
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = (values: any) => {
    const newErrors: { [key: string]: string } = {};

    if (!values.name || !values.name.trim()) {
      newErrors.name = 'Rol adı gereklidir.';
    } else if (values.name.trim().length < 2) {
      newErrors.name = 'Rol adı en az 2 karakter olmalıdır.';
    } else if (values.name.trim().length > 100) {
      newErrors.name = 'Rol adı en fazla 100 karakter olabilir.';
    }

    if (!values.description || !values.description.trim()) {
      newErrors.description = 'Açıklama gereklidir.';
    } else if (values.description.trim().length > 500) {
      newErrors.description = 'Açıklama en fazla 500 karakter olabilir.';
    }

    return newErrors;
  };

  const handleSubmit = async () => {
    const values = form.getFieldsValue();
    const newErrors = validateForm(values);

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    await onSubmit(values);
    form.resetFields();
  };

  useEffect(() => {
    if (visible && role) {
      form.setFieldsValue({
        name: role.name,
        description: role.description,
      });
    } else if (visible) {
      form.resetFields();
      setErrors({});
    } else {
      form.resetFields();
      setErrors({});
    }
  }, [visible, role, form]);

  return (
    <Modal
      title={role ? 'Rolü Düzenle' : 'Yeni Rol Oluştur'}
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          İptal
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleSubmit}>
          Kaydet
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" autoComplete="off">
        <Form.Item
          name="name"
          label="Rol Adı"
          validateStatus={errors.name ? 'error' : ''}
          help={errors.name}
        >
          <Input
            placeholder="Rol adı"
            onChange={() => setErrors(prev => ({ ...prev, name: '' }))}
          />
        </Form.Item>

        <Form.Item
          name="description"
          label="Açıklama"
          validateStatus={errors.description ? 'error' : ''}
          help={errors.description}
        >
          <Input.TextArea
            placeholder="Rol açıklaması"
            rows={3}
            onChange={() => setErrors(prev => ({ ...prev, description: '' }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
