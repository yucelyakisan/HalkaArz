import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Spin, message, Button, Space } from 'antd';
import { ArrowRightOutlined, TeamOutlined, SafetyOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '../components/StatCard';
import apiClient from '../services/apiClient';
import { colors } from '../styles/colors';
import './DashboardPage.css';

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  totalRoles: number;
}

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    totalRoles: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const [usersResponse, rolesResponse] = await Promise.all([
        apiClient.get<any>('/users?pageSize=1000'),
        apiClient.get<any>('/roles'),
      ]);

      const users = usersResponse.data.items || [];
      const roles = rolesResponse.data || [];

      const activeCount = users.filter((u: any) => u.isActive).length;
      const inactiveCount = users.filter((u: any) => !u.isActive).length;

      setStats({
        totalUsers: users.length,
        activeUsers: activeCount,
        inactiveUsers: inactiveCount,
        totalRoles: roles.length,
      });
    } catch (error) {
      message.error('İstatistikler yüklenemedi');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Spin spinning={loading} description="Yükleniyor...">
      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>HalkaArz Kullanıcı Yönetim Sistemi'ne hoş geldiniz</p>
          </div>
          <Button type="primary" onClick={loadDashboardStats}>
            Yenile
          </Button>
        </div>

        {/* Stats Cards */}
        <Row gutter={[16, 16]} className="stats-row">
          <Col xs={24} sm={12} lg={6}>
            <StatCard
              title="Toplam Kullanıcı"
              value={stats.totalUsers}
              prefix={<TeamOutlined style={{ marginRight: '8px' }} />}
              color={colors.primary}
              description="Tüm kullanıcılar"
              onClick={() => navigate('/users')}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <StatCard
              title="Aktif Kullanıcı"
              value={stats.activeUsers}
              prefix={<CheckCircleOutlined style={{ marginRight: '8px' }} />}
              color={colors.success}
              trend="up"
              trendValue={(stats.totalUsers > 0 ? (stats.activeUsers / stats.totalUsers) * 100 : 0).toFixed(0) as any}
              description="Sistem kullanıcıları"
              onClick={() => navigate('/users')}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <StatCard
              title="Pasif Kullanıcı"
              value={stats.inactiveUsers}
              color={colors.error}
              trend={stats.inactiveUsers > 0 ? 'down' : 'neutral'}
              description="Aktif olmayan"
              onClick={() => navigate('/users')}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <StatCard
              title="Roller"
              value={stats.totalRoles}
              prefix={<SafetyOutlined style={{ marginRight: '8px' }} />}
              color={colors.warning}
              description="Sistem rolleri"
              onClick={() => navigate('/roles')}
            />
          </Col>
        </Row>

        {/* Info Cards */}
        <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
          <Col xs={24} lg={12}>
            <Card className="info-card" title="Hızlı İşlemler">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div className="quick-action">
                  <span>Yeni kullanıcı oluştur</span>
                  <Button
                    type="link"
                    onClick={() => navigate('/users')}
                    icon={<ArrowRightOutlined />}
                  >
                    Git
                  </Button>
                </div>
                <div className="quick-action">
                  <span>Rolleri yönet</span>
                  <Button
                    type="link"
                    onClick={() => navigate('/roles')}
                    icon={<ArrowRightOutlined />}
                  >
                    Git
                  </Button>
                </div>
                <div className="quick-action">
                  <span>Kullanıcıları görüntüle</span>
                  <Button
                    type="link"
                    onClick={() => navigate('/users')}
                    icon={<ArrowRightOutlined />}
                  >
                    Git
                  </Button>
                </div>
              </Space>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card className="info-card" title="Sistem Bilgileri">
              <div className="info-content">
                <div className="info-item">
                  <span className="info-label">Sistem Adı:</span>
                  <span className="info-value">HalkaArz</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Versiyon:</span>
                  <span className="info-value">1.0.0</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Veritabanı:</span>
                  <span className="info-value">SQL Server</span>
                </div>
                <div className="info-item">
                  <span className="info-label">API:</span>
                  <span className="info-value">.NET 10.0</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Frontend:</span>
                  <span className="info-value">React 19</span>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </Spin>
  );
};
