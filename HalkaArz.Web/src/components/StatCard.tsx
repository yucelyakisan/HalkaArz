import React from 'react';
import { Card, Row, Col, Statistic } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { colors } from '../styles/colors';
import './StatCard.css';

interface StatCardProps {
  title: string;
  value: number;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  color?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: number;
  description?: string;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  prefix,
  suffix,
  color = colors.primary,
  trend = 'neutral',
  trendValue,
  description,
  onClick,
}) => {
  return (
    <Card
      className={`stat-card ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
      style={{
        borderTop: `3px solid ${color}`,
        cursor: onClick ? 'pointer' : 'default',
      }}
      hoverable={!!onClick}
    >
      <div className="stat-content">
        <div className="stat-header">
          <div className="stat-title">{title}</div>
          {description && <div className="stat-description">{description}</div>}
        </div>

        <Row align="middle" justify="space-between">
          <Col>
            <Statistic
              value={value}
              prefix={prefix}
              suffix={suffix}
              valueStyle={{ color, fontSize: '28px', fontWeight: 'bold' }}
            />
          </Col>
          {trendValue !== undefined && (
            <Col>
              <div
                className={`trend ${trend}`}
                style={{
                  color:
                    trend === 'up'
                      ? colors.success
                      : trend === 'down'
                      ? colors.error
                      : colors.textSecondary,
                }}
              >
                {trend === 'up' && <ArrowUpOutlined />}
                {trend === 'down' && <ArrowDownOutlined />}
                <span style={{ marginLeft: '4px' }}>{Math.abs(trendValue)}%</span>
              </div>
            </Col>
          )}
        </Row>
      </div>
    </Card>
  );
};
