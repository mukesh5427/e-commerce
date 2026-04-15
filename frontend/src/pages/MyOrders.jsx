import { useState, useEffect } from 'react';
import api from '../services/api';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const userToken = localStorage.getItem('userToken');

  useEffect(() => {
    const fetchMyOrders = async () => {
      if (!userToken) return;
      try {
        const { data } = await api.get('/orders/mine', {
          headers: { Authorization: `Bearer ${userToken}` }
        });
        setOrders(data);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, [userToken]);

  if (!userToken) {
    return <div className="text-center mt-2">Please login to view your orders.</div>;
  }

  return (
    <div className="fade-in">
      <h1 className="mb-2">Order History</h1>
      
      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div className="grid-container" style={{ gridTemplateColumns: '1fr' }}>
          {orders.map((order) => (
            <div key={order._id} className="glass-panel" style={{ padding: '2rem', marginBottom: '1rem' }}>
              <div className="flex-between" style={{ borderBottom: '1px solid #e0e0e0', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ margin: 0 }}>Order #{order._id.substring(18)}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                    Placed on {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <h3 style={{ color: 'var(--success)', margin: 0 }}>${order.totalPrice.toFixed(2)}</h3>
                  <span style={{ 
                    background: order.isDelivered ? 'rgba(46, 160, 67, 0.2)' : 'rgba(248, 81, 73, 0.2)',
                    color: order.isDelivered ? 'var(--success)' : 'var(--error)',
                    padding: '0.2rem 0.5rem', 
                    borderRadius: '1rem',
                    fontSize: '0.8rem',
                    display: 'inline-block',
                    marginTop: '0.5rem'
                  }}>
                    {order.isDelivered ? 'Delivered' : 'Processing'}
                  </span>
                </div>
              </div>
              
              <div>
                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Items:</h4>
                <ul style={{ paddingLeft: '1rem', listStyleType: 'disc' }}>
                  {order.orderItems.map((item, index) => (
                    <li key={index} style={{ marginBottom: '0.5rem' }}>
                      {item.qty}x {item.name} <span style={{ color: 'var(--text-secondary)' }}>(${item.price})</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
