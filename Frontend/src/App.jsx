import React, { useState, useEffect } from "react";
import AddFields from "./AddFields";
import FormBuilder from "./components/FormBuilder";
import Navbar from "./Navbar";
import Preview from "./components/Preview";
import SuperAdminDashboard from "./components/SuperAdminDashboard";
import AdminDashboard from "./components/AdminDashboard";
import AdminManagement from "./components/AdminManagement";
import { Routes, Route, useNavigate, Navigate } from "react-router-dom";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser && savedUser !== "undefined") {
        const parsedUser = JSON.parse(savedUser);
        // Ensure role exists to prevent redirect loops
        if (parsedUser && !parsedUser.role) {
          parsedUser.role = 'user';
        }
        console.log("DEBUG: Initial user from localStorage:", parsedUser);
        return parsedUser;
      }
      return null;
    } catch (e) {
      console.error("Error parsing user from localStorage:", e);
      return null;
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    console.log("DEBUG: Current user state updated:", user);
  }, [user]);

  // Sync state with localStorage (detect login/logout in other tabs)
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'user') {
        const savedUser = localStorage.getItem('user');
        const parsedUser = savedUser ? JSON.parse(savedUser) : null;
        if (JSON.stringify(parsedUser) !== JSON.stringify(user)) {
          setUser(parsedUser);
        }
      } else if (e.key === null) {
        // localStorage.clear() was called
        setUser(null);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [user]);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    // normal users only see the preview page
    if (userData.role === 'superadmin') {
      window.location.href = '/superadmin-dashboard';
    } else if (userData.role === 'user') {
      window.location.href = '/preview';
    } else {
      // admins and guests stay put at "/"
      window.location.href = '/';
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#004643] via-[#003836] to-[#002b29] text-[#F0EDE5]">
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={
            !user ? (
              <BuilderRoute key="guest" user={null} onLogin={handleLogin} onLogout={handleLogout} />
            ) : user.role === 'superadmin' ? (
              <Navigate to="/superadmin-dashboard" replace />
            ) : user.role === 'user' ? (
              <Navigate to="/preview" replace />
            ) : (
              // admin continues to see builder + old admin modal
              <BuilderRoute key={user.id || 'admin'} user={user} onLogin={handleLogin} onLogout={handleLogout} />
            )
          } />

          <Route path="/superadmin-dashboard" element={
            user?.role === 'superadmin' ? (
              <SuperAdminDashboard key={user.id} user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          } />

          <Route path="/admin-dashboard" element={
            user?.role === 'admin' ? (
              <AdminDashboard key={user.id} user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          } />

          <Route path="/user-dashboard" element={
            // legacy route – redirect users to preview
            <Navigate to="/preview" replace />
          } />

          <Route path="/preview" element={<Preview />} />

          {/* Catch-all to prevent loops on unknown paths */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ErrorBoundary>
    </div>
  );
}

// Error Boundary to catch and display rendering errors
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error('ErrorBoundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', color: 'white', background: '#1e293b', minHeight: '100vh' }}>
          <h1 style={{ color: '#ef4444', fontSize: '24px', marginBottom: '16px' }}>Something went wrong</h1>
          <pre style={{ color: '#fbbf24', whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: '14px' }}>
            {this.state.error?.toString()}
          </pre>
          <pre style={{ color: '#94a3b8', whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: '12px', marginTop: '16px' }}>
            {this.state.errorInfo?.componentStack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// Separate component for builder route with its own temporary state
function BuilderRoute({ user, onLogin, onLogout }) {
  const [showAddFields, setShowAddFields] = useState(false);
  const [showAdminMgmt, setShowAdminMgmt] = useState(user?.role === 'admin');
  const [fields, setFields] = useState([]); // Temporary state - resets on refresh

  // Fetch saved form from database on mount
  useEffect(() => {
    const fetchSavedForm = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const response = await fetch("http://localhost:5000/api/form", {
          headers: { "Authorization": token }
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.fields) {
            setFields(data.fields);
          }
        }
      } catch (error) {
        console.error("Error fetching form:", error);
      }
    };
    fetchSavedForm();
  }, []); // Only runs once on mount because 'key' prop on BuilderRoute handles resets

  return (
    <ErrorBoundary>
      <Navbar
        onAddClick={() => setShowAddFields(prev => !prev)}
        fields={fields}
        user={user}
        onLogin={onLogin}
        onLogout={onLogout}
      />

      <FormBuilder fields={fields} setFields={setFields} user={user} />

      {showAddFields && (
        <AddFields
          onClose={() => setShowAddFields(false)}
          fields={fields}
          setFields={setFields}
        />
      )}

      {/* old admin window modal shown automatically for admins */}
      {showAdminMgmt && user?.role === 'admin' && (
        <AdminManagement user={user} onClose={() => setShowAdminMgmt(false)} />
      )}
    </ErrorBoundary>
  );
}