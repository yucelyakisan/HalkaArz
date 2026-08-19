import React, { useMemo } from 'react';
import { Table, Button, Space, Tag, Popconfirm, Tooltip } from 'antd';
import { EditOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import type { TablePaginationConfig } from 'antd';
import type { UserResponse } from '../types';
import './UserTable.css';

interface UserTableProps {
  users: UserResponse[];
  loading: boolean;
  pagination: {
    pageNumber: number;
    pageSize: number;
    totalCount: number;
  };
  onEdit: (user: UserResponse) => void;
  onToggleStatus: (user: UserResponse) => void;
  onPageChange: (page: number, pageSize: number) => void;
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  loading,
  pagination,
  onEdit,
  onToggleStatus,
  onPageChange,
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
        title: 'Ad Soyad',
        key: 'fullName',
        render: (_: any, record: UserResponse) => `${record.firstName} ${record.lastName}`,
        width: screenSize === 'desktop' ? 150 : 120,
      },
    ];

    // Desktop: Tüm sütunları göster
    if (screenSize === 'desktop') {
      baseColumns.push(
        {
          title: 'E-posta',
          dataIndex: 'email',
          key: 'email',
          width: 200,
          ellipsis: true,
        },
        {
          title: 'Roller',
          key: 'roles',
          render: (_: any, record: UserResponse) => (
            <div className="roles-container">
              {record.roles.length > 0 ? (
                record.roles.map(role => (
                  <Tooltip key={role.id} title={role.description}>
                    <Tag color="blue" className="role-tag">
                      {role.name}
                    </Tag>
                  </Tooltip>
                ))
              ) : (
                <span className="no-roles">Roller atanmadı</span>
              )}
            </div>
          ),
          width: 180,
        },
        {
          title: 'Durum',
          key: 'isActive',
          render: (_: any, record: UserResponse) => (
            <Tag color={record.isActive ? 'green' : 'red'}>
              {record.isActive ? 'Aktif' : 'Pasif'}
            </Tag>
          ),
          width: 100,
        }
      );
    }

    // Tablet: Email göster, tarih ve kullanıcı adı gizle
    if (screenSize === 'tablet') {
      baseColumns.push(
        {
          title: 'Roller',
          key: 'roles',
          render: (_: any, record: UserResponse) => (
            <div className="roles-container">
              {record.roles.length > 0 ? (
                record.roles.map(role => (
                  <Tooltip key={role.id} title={role.description}>
                    <Tag color="blue" className="role-tag-small">
                      {role.name}
                    </Tag>
                  </Tooltip>
                ))
              ) : (
                <span className="no-roles">—</span>
              )}
            </div>
          ),
          width: 140,
        }
      );
    }

    // Tüm ekranlarda işlemler sütunu
    baseColumns.push({
      title: 'İşlemler',
      key: 'actions',
      fixed: 'right' as const,
      width: screenSize === 'mobile' ? 80 : 120,
      render: (_: any, record: UserResponse) => (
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
            title="Durumu Değiştir"
            description={`Kullanıcıyı ${record.isActive ? 'pasif' : 'aktif'} yapmak istiyor musunuz?`}
            onConfirm={() => onToggleStatus(record)}
            okText="Evet"
            cancelText="Hayır"
          >
            <Tooltip title={record.isActive ? 'Deaktif Et' : 'Aktif Et'}>
              <Button
                size={screenSize === 'mobile' ? 'small' : 'middle'}
                type={record.isActive ? 'default' : 'dashed'}
                icon={record.isActive ? <CloseOutlined /> : <CheckOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    });

    return baseColumns;
  }, [screenSize, onEdit, onToggleStatus]);

  const handleTableChange = (pag: TablePaginationConfig) => {
    if (pag.current && pag.pageSize) {
      onPageChange(pag.current, pag.pageSize);
    }
  };

  const scrollX = screenSize === 'mobile' ? 600 : screenSize === 'tablet' ? 900 : 1200;

  return (
    <Table
      columns={columns}
      dataSource={users.map(user => ({ ...user, key: user.id }))}
      loading={loading}
      pagination={{
        current: pagination.pageNumber,
        pageSize: pagination.pageSize,
        total: pagination.totalCount,
        showSizeChanger: true,
        showTotal: (total, range) => `${range[0]}-${range[1]} / ${total}`,
        pageSizeOptions: ['5', '10', '20', '50'],
      }}
      onChange={handleTableChange}
      scroll={{ x: scrollX }}
      size={screenSize === 'mobile' ? 'small' : 'middle'}
    />
  );
};
