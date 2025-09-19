import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import Dashboard from './Dashboard';
import AdminAccess from './AdminAccess';
import Login from './Login';
import { User, LogOut, Shield, Home, Loader2 } from 'lucide-react';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasAdminAccess, setHasAdminAccess] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      // Decode JWT token to get user info
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const payload = JSON.parse(jsonPayload);
      
      // Check if token is expired
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        console.log('Token expired');
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      setUserInfo({
        id: payload.id,
        username: payload.username,
        email: payload.email
      });
      setIsAuthenticated(true);

      // Check admin access
      await checkAdminAccess(token);
    } catch (error) {
      console.error('Auth check error:', error);
      localStorage.removeItem('token');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const checkAdminAccess = async (token) => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/dashboard', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setHasAdminAccess(true);
        console.log('✅ Admin access confirmed');
      } else {
        setHasAdminAccess(false);
        console.log('❌ Admin access denied:', response.status);
      }
    } catch (error) {
      console.error('Admin check error:', error);
      setHasAdminAccess(false);
    }
  };

  const handleLogin = async (token, userData) => {
    localStorage.setItem('token', token);
    setIsAuthenticated(true);
    setUserInfo(userData);
    
    // Check admin access after login
    await checkAdminAccess(token);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setHasAdminAccess(false);
    setUserInfo(null);
    window.location.href = '/login';
  };

  const handleAdminAccessGranted = () => {
    setHasAdminAccess(true);
    // Refresh the page to ensure everything updates properly
    setTimeout(() => {
      window.location.href = '/dashboard';
    }, 1000);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        backgroundColor: '#f9fafb'
      }}>
        <Loader2 
          size={48} 
          style={{ 
            animation: 'spin 1s linear infinite',
            color: '#3b82f6',
            marginBottom: '1rem'
          }} 
        />
        <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
          Loading FurniStyle Admin...
        </p>
        <style dangerouslySetInnerHTML={{
          __html: `
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `
        }} />
      </div>
    );
  }

  return (
    <Router>
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        {/* Navigation Header */}
        {isAuthenticated && (
          <header style={{
            backgroundColor: 'white',
            borderBottom: '1px solid #e5e7eb',
            padding: '1rem 2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              <Link 
                to="/" 
                style={{ 
                  textDecoration: 'none', 
                  color: '#1f2937',
                  fontSize: '1.25rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <Home size={24} />
                FurniStyle Admin
              </Link>
              
              <nav style={{ display: 'flex', gap: '1rem' }}>
                <Link 
                  to="/dashboard" 
                  style={{
                    textDecoration: 'none',
                    color: hasAdminAccess ? '#3b82f6' : '#6b7280',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    backgroundColor: hasAdminAccess ? '#eff6ff' : 'transparent',
                    transition: 'all 0.2s'
                  }}
                >
                  <Shield size={18} />
                  Dashboard
                  {hasAdminAccess && (
                    <span style={{
                      backgroundColor: '#10b981',
                      color: 'white',
                      padding: '2px 6px',
                      borderRadius: '10px',
                      fontSize: '0.7rem',
                      fontWeight: '500'
                    }}>
                      ACTIVE
                    </span>
                  )}
                </Link>
                
                {!hasAdminAccess && (
                  <Link 
                    to="/admin-access" 
                    style={{
                      textDecoration: 'none',
                      color: '#f59e0b',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem 1rem',
                      borderRadius: '6px',
                      backgroundColor: '#fffbeb',
                      transition: 'all 0.2s'
                    }}
                  >
                    <Shield size={18} />
                    Get Admin Access
                  </Link>
                )}
              </nav>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                backgroundColor: '#f3f4f6',
                borderRadius: '8px'
              }}>
                <User size={20} style={{ color: '#6b7280' }} />
                <span style={{ color: '#374151', fontWeight: '500' }}>
                  {userInfo?.username || userInfo?.email || 'User'}
                </span>
                {hasAdminAccess && (
                  <span style={{
                    backgroundColor: '#10b981',
                    color: 'white',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: '500'
                  }}>
                    ADMIN
                  </span>
                )}
              </div>
              
              <button
                onClick={handleLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: '500',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#dc2626'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#ef4444'}
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </header>
        )}

        {/* Main Content */}
        <main style={{ padding: isAuthenticated ? '2rem' : '0' }}>
          <Routes>
            <Route 
              path="/login" 
              element={
                !isAuthenticated ? (
                  <Login onLogin={handleLogin} />
                ) : (
                  <Navigate to="/dashboard" replace />
                )
              } 
            />
            
            <Route 
              path="/dashboard" 
              element={
                isAuthenticated ? (
                  hasAdminAccess ? (
                    <Dashboard />
                  ) : (
                    <Navigate to="/admin-access" replace />
                  )
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            
            <Route 
              path="/admin-access" 
              element={
                isAuthenticated ? (
                  !hasAdminAccess ? (
                    <AdminAccess onAccessGranted={handleAdminAccessGranted} />
                  ) : (
                    <Navigate to="/dashboard" replace />
                  )
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            
            <Route 
              path="/" 
              element={
                isAuthenticated ? (
                  hasAdminAccess ? (
                    <Navigate to="/dashboard" replace />
                  ) : (
                    <Navigate to="/admin-access" replace />
                  )
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
          </Routes>
        </main>

        <style dangerouslySetInnerHTML={{
          __html: `
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              background-color: #f9fafb;
            }
          `
        }} />
      </div>
    </Router>
  );
};

export default App;