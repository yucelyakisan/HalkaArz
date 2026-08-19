import React, { useState } from 'react';
import { Form, Input, Button, Card, Row, Col, message } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

export const LoginPage: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      message.success('Başarıyla giriş yaptınız!');
      navigate('/users');
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Giriş başarısız');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <Row justify="center" align="middle" style={{ minHeight: '100vh' }}>
        <Col xs={20} sm={16} md={12} lg={8}>
          <Card
            title={
              <div style={{ textAlign: 'center', fontSize: 24, fontWeight: 'bold' }}>
                HalkaArz
              </div>
            }
            bordered={true}
            style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              autoComplete="off"
            >
              <Form.Item
                name="email"
                label="E-posta"
                rules={[
                  { required: true, message: 'E-posta adresinizi girin' },
                  { type: 'email', message: 'Geçerli bir e-posta girin' },
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="E-posta"
                  size="large"
                  type="email"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="Şifre"
                rules={[{ required: true, message: 'Şifrenizi girin' }]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Şifre"
                  size="large"
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  loading={loading}
                >
                  Giriş Yap
                </Button>
              </Form.Item>
            </Form>

            <div style={{ textAlign: 'center', marginTop: 16, color: '#666' }}>
              <p style={{ fontSize: 12 }}>Demo için herhangi bir e-posta ve şifre kullanabilirsiniz</p>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
