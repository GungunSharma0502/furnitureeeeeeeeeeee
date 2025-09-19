import React, { useState } from 'react';
import { Shield, Key, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

const AdminAccess = ({ onAccessGranted }) => {
  const [adminSecret, setAdminSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const grantAdminAccess = async () => {
    if (!adminSecret.trim()) {
      setMessage('Please enter the admin secret key');
      setSuccess(false);
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setMessage('Please login first');
        setSuccess(false);
        setLoading(false);
        return;
      }

      // Get user email from token
      let userEmail = 'arp@gmail.com'; // Default fallback
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const payload = JSON.parse(jsonPayload);
        userEmail = payload.email || userEmail;
      } catch (decodeError) {
        console.warn('Could not decode token, using fallback email');
      }

      console.log('Attempting to grant admin access for:', userEmail);

      const response = await fetch('http://localhost:5000/api/admin/grant-access', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          adminSecret: adminSecret.trim(),
          userEmail: userEmail
        })
      });

      const data = await response.json();
      console.log('Grant access response:', data);

      if (response.ok) {
        setSuccess(true);
        setMessage('🎉 Admin access granted successfully!');
        
        // Call the callback after a short delay
        setTimeout(() => {
          if (onAccessGranted) {
            onAccessGranted();
          }
        }, 1500);
      } else {
        setMessage(data.message || `Failed to grant admin access (${response.status})`);
        setSuccess(false);
      }
    } catch (error) {
      console.error('Grant admin access error:', error);
      setMessage('Network error: ' + error.message);
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    grantAdminAccess();
  };

  return (
    <div style={{
      maxWidth: '500px',
      margin: '2rem auto',
      padding: '2rem',
      border: '1px solid #e5e7eb',
      borderRadius: '16px',
      backgroundColor: '#ffffff',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '80px',
          height: '80px',
          backgroundColor: success ? '#dcfce7' : '#dbeafe',
          borderRadius: '50%',
          marginBottom: '1rem',
          transition: 'all 0.3s ease'
        }}>
          {success ? (
            <CheckCircle size={40} style={{ color: '#10b981' }} />
          ) : (
            <Shield size={40} style={{ color: '#3b82f6' }} />
          )}
        </div>
        <h2 style={{ 
          margin: 0, 
          color: '#1f2937',
          fontSize: '1.75rem',
          fontWeight: '700',
          marginBottom: '0.5rem'
        }}>
          Grant Admin Access
        </h2>
        <p style={{ 
          margin: 0, 
          color: '#6b7280',
          fontSize: '1rem',
          lineHeight: '1.5'
        }}>
          Enter the admin secret key to unlock dashboard access
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '0.75rem', 
            fontWeight: '600',
            color: '#374151',
            fontSize: '1rem'
          }}>
            Admin Secret Key
          </label>
          <div style={{ position: 'relative' }}>
            <Key size={20} style={{ 
              position: 'absolute', 
              left: '14px', 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#9ca3af'
            }} />
            <input
              type="password"
              value={adminSecret}
              onChange={(e) => setAdminSecret(e.target.value)}
              placeholder="Enter your admin secret key"
              disabled={loading}
              style={{
                width: '100%',
                padding: '14px 14px 14px 46px',
                border: '2px solid #e5e7eb',
                borderRadius: '10px',
                fontSize: '1rem',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'all 0.2s',
                backgroundColor: loading ? '#f9fafb' : 'white'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#3b82f6';
                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !adminSecret.trim()}
          style={{
            width: '100%',
            padding: '14px',
            backgroundColor: loading || !adminSecret.trim() ? '#9ca3af' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontSize: '1rem',
            fontWeight: '600',
            cursor: loading || !adminSecret.trim() ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            transition: 'all 0.2s',
            minHeight: '50px'
          }}
          onMouseEnter={(e) => {
            if (!loading && adminSecret.trim()) {
              e.target.style.backgroundColor = '#2563eb';
              e.target.style.transform = 'translateY(-1px)';
            }
          }}
          onMouseLeave={(e) => {
            if (!loading && adminSecret.trim()) {
              e.target.style.backgroundColor = '#3b82f6';
              e.target.style.transform = 'translateY(0)';
            }
          }}
        >
          {loading ? (
            <>
              <Loader2 
                size={20} 
                style={{ animation: 'spin 1s linear infinite' }}
              />
              Processing...
            </>
          ) : (
            <>
              <Shield size={20} />
              Grant Admin Access
            </>
          )}
        </button>
      </form>

      {message && (
        <div style={{
          marginTop: '1.5rem',
          padding: '14px',
          backgroundColor: success ? '#ecfdf5' : '#fef2f2',
          border: `2px solid ${success ? '#10b981' : '#ef4444'}`,
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          {success ? (
            <CheckCircle size={20} style={{ color: '#10b981', flexShrink: 0 }} />
          ) : (
            <AlertCircle size={20} style={{ color: '#ef4444', flexShrink: 0 }} />
          )}
          <span style={{ 
            color: success ? '#065f46' : '#dc2626',
            fontSize: '0.95rem',
            fontWeight: '500'
          }}>
            {message}
          </span>
        </div>
      )}

      <div style={{
        marginTop: '2rem',
        padding: '1.5rem',
        backgroundColor: '#fef3c7',
        border: '2px solid #f59e0b',
        borderRadius: '12px',
        fontSize: '0.9rem'
      }}>
        <h4 style={{ 
          margin: '0 0 0.75rem 0', 
          color: '#92400e',
          fontSize: '1rem',
          fontWeight: '700',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          💡 For System Administrator:
        </h4>
        <div style={{ color: '#92400e', lineHeight: '1.5' }}>
          <p style={{ margin: '0 0 0.5rem 0' }}>
            Use the value of <code style={{
              backgroundColor: '#fbbf24',
              padding: '3px 6px',
              borderRadius: '6px',
              fontFamily: 'Monaco, Consolas, monospace',
              fontSize: '0.85rem',
              fontWeight: '600'
            }}>ADMIN_SECRET_KEY</code> from your <code style={{
              backgroundColor: '#fbbf24',
              padding: '3px 6px',
              borderRadius: '6px',
              fontFamily: 'Monaco, Consolas, monospace',
              fontSize: '0.85rem'
            }}>.env</code> file.
          </p>
          <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem' }}>
            Current secret key: <strong>5GunguSharma!Admin@2025</strong>
          </p>
        </div>
      </div>

      <div style={{
        marginTop: '1.5rem',
        padding: '1rem',
        backgroundColor: '#eff6ff',
        border: '1px solid #3b82f6',
        borderRadius: '10px',
        fontSize: '0.85rem'
      }}>
        <h4 style={{ 
          margin: '0 0 0.5rem 0', 
          color: '#1d4ed8',
          fontSize: '0.9rem',
          fontWeight: '600'
        }}>
          🔐 Security Note:
        </h4>
        <p style={{ margin: 0, color: '#1e40af', lineHeight: '1.4' }}>
          This is a one-time setup. Once admin access is granted, you can access 
          the dashboard directly without entering the secret key again.
        </p>
      </div>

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
};

export default AdminAccess;