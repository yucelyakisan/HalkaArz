import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { Layout, Menu, Button } from "antd";
import { DashboardOutlined, UserOutlined, LogoutOutlined, TeamOutlined } from "@ant-design/icons";
import { DashboardPage } from "./pages/DashboardPage";
import { UsersPage } from "./pages/UsersPage";
import { RolesPage } from "./pages/RolesPage";
import { LoginPage } from "./pages/LoginPage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider, useAuth } from "./context/AuthContext";
import "./App.css";

const { Header, Content, Footer } = Layout;

function AppContent() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
  };

  const handleMenuClick = (key: string) => {
    navigate(`/${key}`);
  };

  const getSelectedKey = () => {
    if (location.pathname === "/dashboard") return ["dashboard"];
    if (location.pathname === "/users") return ["users"];
    if (location.pathname === "/roles") return ["roles"];
    return ["dashboard"];
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {isAuthenticated && (
        <Header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#001529",
            paddingInline: 50,
          }}
        >
          <div style={{ color: "white", fontSize: 20, fontWeight: "bold" }}>
            HalkaArz
          </div>
          <Menu
            theme="dark"
            mode="horizontal"
            selectedKeys={getSelectedKey()}
            onClick={(e) => handleMenuClick(e.key)}
            style={{ flex: 1, minWidth: 0 }}
            items={[
              {
                key: "dashboard",
                icon: <DashboardOutlined />,
                label: "Dashboard",
              },
              {
                key: "users",
                icon: <UserOutlined />,
                label: "Kullanıcılar",
              },
              {
                key: "roles",
                icon: <TeamOutlined />,
                label: "Roller",
              },
            ]}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ color: "white" }}>{user?.email}</span>
            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              style={{ color: "white" }}
            >
              Çıkış
            </Button>
          </div>
        </Header>
      )}

      <Content style={{ padding: isAuthenticated ? "24px 50px" : 0 }}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <UsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/roles"
            element={
              <ProtectedRoute>
                <RolesPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Content>

      {isAuthenticated && (
        <Footer style={{ textAlign: "center" }}>
          HalkaArz ©2026 - Kullanıcı Yönetim Sistemi
        </Footer>
      )}
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
