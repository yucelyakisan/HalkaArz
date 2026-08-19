import React, { useMemo } from 'react';
import { Table, Button, Space, Tag, Popconfirm, Tooltip } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { Role } from '../types';

interface RoleTableProps {
  roles: Role[];
  loading: boolean;
  onEdit: (role: Role) => void;
  onDelete: (role: Role) => Promise<void>;
  userCounts: { [key: number]: number };
}

export const RoleTable: React.FC<RoleTableProps> = ({
  roles,
  loading,
  onEdit,
  onDelete,
  userCounts,
}) => {
  const [screenSize, setScreenSize] = React.useState('desktop');

  React.useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setScreenSize('mobile');
      } else if (width < 992) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const columns = useMemo(() => {
    const baseColumns: any[] = [
      {
        title: 'Rol Adı',
        dataIndex: 'name',
        key: 'name',
        width: screenSize === 'desktop' ? 150 : 120,
      },
    ];

    // Desktop: Tüm sütunları göster
    if (screenSize === 'desktop') {
      baseColumns.push(
        {
          title: 'Açıklama',
          dataIndex: 'description',
          key: 'description',
          width: 250,
          ellipsis: {
            showTitle: false,
          },
          render: (description: string) => (
            <Tooltip title={description}>
              {description}
            </Tooltip>
          ),
        },
        {
          title: 'Atanan Kullanıcı',
          key: 'userCount',
          render: (_: any, record: Role) => (
            <Tag color={userCounts[record.id] > 0 ? 'blue' : 'default'}>
              {userCounts[record.id] || 0} kullanıcı
            </Tag>
          ),
          width: 150,
        }
      );
    }

    // Tablet: Açıklama göster
    if (screenSize === 'tablet') {
      baseColumns.push({
        title: 'Atanan',
        key: 'userCount',
        render: (_: any, record: Role) => (
          <Tooltip title={`${userCounts[record.id] || 0} kullanıcı atanmış`}>
            <Tag color={userCounts[record.id] > 0 ? 'blue' : 'default'}>
              {userCounts[record.id] || 0}
            </Tag>
          </Tooltip>
        ),
        width: 80,
      });
    }

    // Tüm ekranlarda işlemler sütunu
    baseColumns.push({
      title: 'İşlemler',
      key: 'actions',
      fixed: 'right' as const,
      width: screenSize === 'mobile' ? 80 : 120,
      render: (_: any, record: Role) => (
        <Space size={screenSize === 'mobile' ? 'small' : 'middle'}>
          <Tooltip title="Düzenle">
            <Button
              type="primary"
              size={screenSize === 'mobile' ? 'small' : 'middle'}
              icon={<EditOutlined />}
              onClick={() => onEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Rolü Sil"
            description={
              userCounts[record.id] > 0
                ? `Bu role ${userCounts[record.id]} kullanıcı atanmış. Bu rolü silemezsiniz.`
                : 'Bu rolü silmek istiyor musunuz? Bu işlem geri alınamaz.'
            }
            onConfirm={() => onDelete(record)}
            okText="Evet"
            cancelText="Hayır"
            disabled={userCounts[record.id] > 0}
          >
            <Tooltip
              title={
                userCounts[record.id] > 0
                  ? `${userCounts[record.id]} kullanıcı atanmış - Silinemez`
                  : 'Sil'
              }
            >
              <Button
                danger
                size={screenSize === 'mobile' ? 'small' : 'middle'}
                icon={<DeleteOutlined />}
                disabled={userCounts[record.id] > 0}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    });

    return baseColumns;
  }, [screenSize, onEdit, onDelete, userCounts]);

  const scrollX = screenSize === 'mobile' ? 500 : screenSize === 'tablet' ? 700 : 900;

  return (
    <Table
      columns={columns}
      dataSource={roles.map(role => ({ ...role, key: role.id }))}
      loading={loading}
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        showTotal: (total) => `Toplam ${total} rol`,
        pageSizeOptions: ['5', '10', '20'],
      }}
      scroll={{ x: scrollX }}
      size={screenSize === 'mobile' ? 'small' : 'middle'}
    />
  );
};
