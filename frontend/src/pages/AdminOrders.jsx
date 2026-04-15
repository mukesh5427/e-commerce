import { useState, useEffect } from 'react';
import api from '../services/api';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const adminToken = localStorage.getItem('adminToken');

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      fetchOrders();
    }
  }, [adminToken]);

  const handleDeliver = async (id) => {
    if(window.confirm('Mark this order as delivered?')) {
      try {
        await api.put(`/orders/${id}/deliver`, {}, {
          headers: { Authorization: `Bearer ${adminToken}` }
        });
        fetchOrders();
      } catch (error) {
        alert('Action Failed: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  if (!adminToken) {
    return <div className="text-center mt-2">Access Denied. Admin Login Required.</div>;
  }

  return (
    <div className="fade-in">
      <h1 className="mb-2">Admin Orders Feed</h1>
      
      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>No orders have been placed yet.</p>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e0e0e0' }}>
                <th style={{ padding: '1rem' }}>ID & USER</th>
                <th style={{ padding: '1rem' }}>SHIPPING ADDRESS</th>
                <th style={{ padding: '1rem' }}>DATE</th>
                <th style={{ padding: '1rem' }}>TOTAL</th>
                <th style={{ padding: '1rem' }}>STATUS</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '600' }}>#{order._id.substring(18)}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {order.user ? order.user.name : 'Deleted User'}
                    </div>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {order.shippingAddress ? (
                      <>
                        <div>{order.shippingAddress.address}</div>
                        <div>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</div>
                        <div>{order.shippingAddress.country}</div>
                      </>
                    ) : (
                      'No Address'
                    )}
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                    {order.createdAt.substring(0, 10)}
                  </td>
                  <td style={{ padding: '1rem', fontWeight: 'bold' }}>
                    ${order.totalPrice.toFixed(2)}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ 
                      background: order.isDelivered ? 'rgba(46, 160, 67, 0.2)' : 'rgba(248, 81, 73, 0.2)',
                      color: order.isDelivered ? 'var(--success)' : 'var(--error)',
                      padding: '0.25rem 0.75rem', 
                      borderRadius: '1rem',
                      fontSize: '0.85rem'
                    }}>
                      {order.isDelivered ? 'Delivered' : 'Pending'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    {!order.isDelivered && (
                      <button onClick={() => handleDeliver(order._id)} className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                        Mark Delivered
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
