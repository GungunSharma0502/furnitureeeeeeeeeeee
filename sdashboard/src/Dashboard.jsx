import React, { useEffect, useState } from "react";
import axios from "axios";
import { 
  Star, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Loader2, 
  Shield, 
  User, 
  RefreshCw,
  Users,
  ShoppingCart,
  MessageSquare,
  MessageCircle
} from "lucide-react";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    cartItems: [],
    contactMessages: [],
    reviews: [],
    stats: {}
  });
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        setError('No authentication token found. Please login first.');
        return;
      }

      console.log('Fetching dashboard data...');
      
      const response = await axios.get("http://localhost:5000/api/admin/dashboard", {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      });

      console.log('✅ Dashboard data loaded successfully');

      setDashboardData({
        cartItems: response.data.cartItems || [],
        contactMessages: response.data.contactMessages || [],
        reviews: response.data.reviews || [],
        stats: response.data.stats || {}
      });

      if (response.data.adminInfo) {
        console.log('Admin info:', response.data.adminInfo);
      }

    } catch (error) {
      console.error("Dashboard fetch error:", error);
      
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || 'Unknown server error';
        const userInfo = error.response.data?.userInfo;
        
        if (status === 403) {
          setError(`❌ Access Denied: ${message}`);
          setUserInfo(userInfo);
        } else if (status === 401) {
          setError('🔐 Authentication failed. Your session may have expired.');
          // Don't remove token here, let user decide
        } else {
          setError(`🚨 Server Error (${status}): ${message}`);
        }
      } else if (error.request) {
        setError('🌐 Cannot connect to server. Please ensure the backend is running on http://localhost:5000');
      } else {
        setError(`❌ Request Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await fetchDashboardData();
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApproveReview = async (reviewId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/reviews/admin/approve/${reviewId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('✅ Review approved');
      await fetchDashboardData();
    } catch (error) {
      console.error("Approve review error:", error);
      alert(error.response?.data?.message || "Failed to approve review");
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('⚠️ Are you sure you want to delete this review? This action cannot be undone.')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:5000/api/reviews/admin/${reviewId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('✅ Review deleted');
      await fetchDashboardData();
    } catch (error) {
      console.error("Delete review error:", error);
      alert(error.response?.data?.message || "Failed to delete review");
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={16}
        style={{
          color: index < rating ? "#fbbf24" : "#d1d5db",
          fill: index < rating ? "#fbbf24" : "none"
        }}
      />
    ));
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '60vh',
        gap: '1.5rem'
      }}>
        <Loader2 size={64} style={{ 
          animation: 'spin 1s linear infinite',
          color: '#3b82f6'
        }} />
        <div style={{ textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>Loading Dashboard</h3>
          <p style={{ margin: 0, color: '#6b7280' }}>Fetching your admin data...</p>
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
  }

  if (error) {
    return (
      <div style={{
        maxWidth: '700px',
        margin: '2rem auto',
        padding: '2rem',
        border: '2px solid #ef4444',
        borderRadius: '12px',
        backgroundColor: '#fef2f2'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <AlertCircle size={40} style={{ color: '#ef4444' }} />
          <div>
            <h2 style={{ color: '#dc2626', margin: '0 0 0.5rem 0' }}>Dashboard Access Error</h2>
            <p style={{ color: '#7f1d1d', margin: 0 }}>Unable to load the admin dashboard</p>
          </div>
        </div>
        
        <div style={{ 
          marginBottom: '1.5rem', 
          padding: '1rem',
          backgroundColor: '#fecaca',
          borderRadius: '8px',
          border: '1px solid #ef4444'
        }}>
          <strong style={{ color: '#7f1d1d' }}>Error Details:</strong>
          <p style={{ margin: '0.5rem 0 0 0', color: '#7f1d1d' }}>{error}</p>
        </div>

        {userInfo && (
          <div style={{ 
            marginBottom: '1.5rem', 
            padding: '1.5rem', 
            backgroundColor: '#f3f4f6', 
            borderRadius: '8px',
            border: '1px solid #d1d5db'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={20} />
              Current User Information:
            </h3>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              <p><strong>Username:</strong> {userInfo.username}</p>
              <p><strong>Email:</strong> {userInfo.email}</p>
              <p><strong>Admin Status:</strong> 
                <span style={{ 
                  color: userInfo.isAdmin ? '#10b981' : '#ef4444',
                  fontWeight: 'bold',
                  marginLeft: '0.5rem'
                }}>
                  {userInfo.isAdmin ? '✅ Yes' : '❌ No'}
                </span>
              </p>
            </div>
          </div>
        )}

        <div style={{ 
          display: 'flex', 
          gap: '1rem', 
          flexWrap: 'wrap',
          marginBottom: '1.5rem'
        }}>
          <button 
            onClick={fetchDashboardData}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: '500'
            }}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
          
          <button 
            onClick={() => window.location.href = '/admin-access'}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#f59e0b',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: '500'
            }}
          >
            <Shield size={16} />
            Get Admin Access
          </button>
          
          <button 
            onClick={() => {
              localStorage.removeItem('token');
              window.location.href = '/login';
            }}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            Login Again
          </button>
        </div>

        <div style={{ 
          padding: '1.5rem', 
          backgroundColor: '#fef3c7', 
          borderRadius: '8px',
          border: '1px solid #f59e0b'
        }}>
          <h4 style={{ margin: '0 0 0.75rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#92400e' }}>
            <Shield size={20} />
            Need Admin Access?
          </h4>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#92400e', lineHeight: '1.5' }}>
            If you should have admin privileges, please contact the system administrator 
            or use the admin secret key to grant access to your account.
          </p>
        </div>
      </div>
    );
  }

  const stats = dashboardData.stats;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h1 style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.75rem',
          margin: 0,
          color: '#1f2937',
          fontSize: '1.875rem',
          fontWeight: '700'
        }}>
          <Shield size={32} style={{ color: '#10b981' }} />
          Admin Dashboard
        </h1>
        
        <button
          onClick={refreshData}
          disabled={refreshing}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1rem',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: refreshing ? 'not-allowed' : 'pointer',
            fontSize: '0.9rem',
            fontWeight: '500'
          }}
        >
          <RefreshCw 
            size={16} 
            style={{ 
              animation: refreshing ? 'spin 1s linear infinite' : 'none'
            }} 
          />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      
      {/* Stats Overview */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '1.5rem', 
        marginBottom: '2rem' 
      }}>
        <div style={{ 
          padding: '1.5rem', 
          backgroundColor: 'white', 
          borderRadius: '12px', 
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <Users size={24} style={{ color: '#3b82f6' }} />
            <h3 style={{ margin: 0, color: '#374151' }}>Total Users</h3>
          </div>
          <p style={{ fontSize: '2.5rem', fontWeight: '700', margin: 0, color: '#1f2937' }}>
            {stats.totalUsers || 0}
          </p>
        </div>
        
        <div style={{ 
          padding: '1.5rem', 
          backgroundColor: 'white', 
          borderRadius: '12px', 
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <ShoppingCart size={24} style={{ color: '#10b981' }} />
            <h3 style={{ margin: 0, color: '#374151' }}>Cart Items</h3>
          </div>
          <p style={{ fontSize: '2.5rem', fontWeight: '700', margin: 0, color: '#1f2937' }}>
            {stats.totalCartItems || 0}
          </p>
        </div>
        
        <div style={{ 
          padding: '1.5rem', 
          backgroundColor: 'white', 
          borderRadius: '12px', 
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <MessageSquare size={24} style={{ color: '#f59e0b' }} />
            <h3 style={{ margin: 0, color: '#374151' }}>Messages</h3>
          </div>
          <p style={{ fontSize: '2.5rem', fontWeight: '700', margin: 0, color: '#1f2937' }}>
            {stats.totalMessages || 0}
          </p>
        </div>
        
        <div style={{ 
          padding: '1.5rem', 
          backgroundColor: 'white', 
          borderRadius: '12px', 
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <Star size={24} style={{ color: '#ef4444' }} />
            <h3 style={{ margin: 0, color: '#374151' }}>Reviews</h3>
          </div>
          <p style={{ fontSize: '2.5rem', fontWeight: '700', margin: 0, color: '#1f2937' }}>
            {stats.totalReviews || 0}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ 
        display: 'flex', 
        gap: '0.5rem', 
        marginBottom: '2rem',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: '1rem'
      }}>
        {[
          { id: 'overview', label: 'Overview', icon: Shield },
          { id: 'cart', label: 'Cart Items', icon: ShoppingCart },
          { id: 'messages', label: 'Messages', icon: MessageCircle },
          { id: 'reviews', label: 'Reviews', icon: Star }
        ].map(tab => {
          const IconComponent = tab.icon;
          return (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: activeTab === tab.id ? '#3b82f6' : 'white',
                color: activeTab === tab.id ? 'white' : '#374151',
                border: `1px solid ${activeTab === tab.id ? '#3b82f6' : '#d1d5db'}`,
                borderRadius: '8px',
                cursor: 'pointer',
                textTransform: 'capitalize',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s'
              }}
            >
              <IconComponent size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
        {activeTab === 'overview' && (
          <div>
            <h2 style={{ marginBottom: '1.5rem', color: '#1f2937' }}>System Overview</h2>
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div style={{ padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>Recent Activity</h3>
                <p style={{ margin: 0, color: '#6b7280' }}>
                  • {stats.totalCartItems || 0} items currently in carts<br/>
                  • {stats.totalMessages || 0} contact messages received<br/>
                  • {stats.totalReviews || 0} reviews submitted<br/>
                  • {stats.totalUsers || 0} registered users
                </p>
              </div>
              
              {stats.recentUsers && stats.recentUsers.length > 0 && (
                <div style={{ padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>Recent Users</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {stats.recentUsers.slice(0, 5).map((user, index) => (
                      <div key={user._id || index} style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        padding: '0.5rem',
                        backgroundColor: 'white',
                        borderRadius: '6px'
                      }}>
                        <span style={{ fontWeight: '500' }}>{user.username}</span>
                        <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                          {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'cart' && (
          <div>
            <h2 style={{ marginBottom: '1.5rem', color: '#1f2937' }}>Cart Items ({dashboardData.cartItems.length})</h2>
            {dashboardData.cartItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
                <ShoppingCart size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <p>No items in any carts yet.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {dashboardData.cartItems.map((item) => (
                  <div key={item._id} style={{ 
                    padding: '1.5rem', 
                    border: '1px solid #e5e7eb', 
                    borderRadius: '8px',
                    backgroundColor: '#fafafa'
                  }}>
                    <h3 style={{ margin: '0 0 0.75rem 0', color: '#1f2937' }}>
                      <strong>{item.itemName}</strong> - ₹{item.price}
                    </h3>
                    <p style={{ margin: '0.25rem 0', color: '#374151' }}>
                      <strong>Customer:</strong> {item.username}
                    </p>
                    <p style={{ margin: '0.25rem 0', color: '#374151' }}>
                      <strong>Email:</strong> {item.email || 'N/A'}
                    </p>
                    <p style={{ margin: '0.25rem 0', color: '#6b7280', fontSize: '0.9rem' }}>
                      <strong>Added:</strong> {new Date(item.date).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'messages' && (
          <div>
            <h2 style={{ marginBottom: '1.5rem', color: '#1f2937' }}>Contact Messages ({dashboardData.contactMessages.length})</h2>
            {dashboardData.contactMessages.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
                <MessageSquare size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <p>No contact messages received yet.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {dashboardData.contactMessages.map((message) => (
                  <div key={message._id} style={{ 
                    padding: '1.5rem', 
                    border: '1px solid #e5e7eb', 
                    borderRadius: '8px',
                    backgroundColor: '#fafafa'
                  }}>
                    <h3 style={{ margin: '0 0 0.75rem 0', color: '#1f2937' }}>
                      <strong>{message.subject}</strong>
                    </h3>
                    <p style={{ margin: '0.25rem 0', color: '#374151' }}>
                      <strong>From:</strong> {message.name} ({message.email})
                      {message.phone && ` • ${message.phone}`}
                    </p>
                    <div style={{ 
                      margin: '0.75rem 0', 
                      padding: '1rem',
                      backgroundColor: 'white',
                      borderRadius: '6px',
                      border: '1px solid #e5e7eb'
                    }}>
                      {message.message}
                    </div>
                    <p style={{ margin: '0.25rem 0', color: '#6b7280', fontSize: '0.9rem' }}>
                      <strong>Received:</strong> {new Date(message.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div>
            <h2 style={{ marginBottom: '1.5rem', color: '#1f2937' }}>Reviews Management ({dashboardData.reviews.length})</h2>
            {dashboardData.reviews.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
                <Star size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <p>No reviews to manage yet.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {dashboardData.reviews.map((review) => (
                  <div key={review._id} style={{ 
                    padding: '1.5rem', 
                    border: `2px solid ${review.approved ? '#10b981' : '#f59e0b'}`, 
                    borderRadius: '8px',
                    backgroundColor: review.approved ? '#ecfdf5' : '#fffbeb'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                          <h3 style={{ margin: 0, color: '#1f2937' }}>{review.name}</h3>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '12px',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            backgroundColor: review.approved ? '#10b981' : '#f59e0b',
                            color: 'white'
                          }}>
                            {review.approved ? '✅ APPROVED' : '⏳ PENDING'}
                          </span>
                        </div>
                        <p style={{ margin: '0 0 0.5rem 0', color: '#6b7280', fontSize: '0.9rem' }}>
                          {review.email} • {review.productType || 'General'}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            {renderStars(review.rating)}
                          </div>
                          <span style={{ fontSize: '0.9rem', color: '#374151', fontWeight: '500' }}>
                            ({review.rating}/5)
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {review.title && (
                      <div style={{ 
                        fontWeight: '600', 
                        margin: '1rem 0 0.5rem 0',
                        color: '#1f2937',
                        fontSize: '1.1rem'
                      }}>
                        "{review.title}"
                      </div>
                    )}
                    
                    <div style={{ 
                      margin: '1rem 0', 
                      padding: '1rem',
                      backgroundColor: 'white',
                      borderRadius: '6px',
                      border: '1px solid #e5e7eb',
                      fontStyle: 'italic',
                      lineHeight: '1.6'
                    }}>
                      "{review.review}"
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
                      <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                        📅 {new Date(review.createdAt).toLocaleString()}
                      </span>
                      <div style={{ display: 'flex', gap: '0.75rem' }}>
                        {!review.approved && (
                          <button 
                            onClick={() => handleApproveReview(review._id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                              padding: '0.5rem 1rem',
                              backgroundColor: '#10b981',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '0.9rem',
                              fontWeight: '500',
                              transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#059669'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#10b981'}
                          >
                            <CheckCircle size={16} /> Approve
                          </button>
                        )}
                        <button 
                          onClick={() => handleDeleteReview(review._id)}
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
                          <XCircle size={16} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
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

export default Dashboard;