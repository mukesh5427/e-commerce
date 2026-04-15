import { useState, useEffect } from 'react';
import api from '../services/api';

const AdminStats = () => {
  const [loading, setLoading] = useState(true);
  const adminToken = localStorage.getItem('adminToken');
  const [stats, setStats] = useState({
    daily: { revenue: 0, productsSold: 0, orderCount: 0 },
    monthly: { revenue: 0, productsSold: 0, orderCount: 0 },
    yearly: { revenue: 0, productsSold: 0, orderCount: 0 },
    allTime: { revenue: 0, productsSold: 0, orderCount: 0 }
  });

  useEffect(() => {
    const processStats = async () => {
      if (!adminToken) return;
      try {
        const { data } = await api.get('/orders', {
          headers: { Authorization: `Bearer ${adminToken}` }
        });

        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);

        let s = {
          daily: { revenue: 0, productsSold: 0, orderCount: 0 },
          monthly: { revenue: 0, productsSold: 0, orderCount: 0 },
          yearly: { revenue: 0, productsSold: 0, orderCount: 0 },
          allTime: { revenue: 0, productsSold: 0, orderCount: 0 }
        };

        data.forEach(order => {
          const orderDate = new Date(order.createdAt);
          const revenue = order.totalPrice;
          const itemsSold = order.orderItems.reduce((acc, item) => acc + item.qty, 0);

          // All Time
          s.allTime.revenue += revenue;
          s.allTime.productsSold += itemsSold;
          s.allTime.orderCount += 1;

          // Yearly
          if (orderDate >= startOfYear) {
            s.yearly.revenue += revenue;
            s.yearly.productsSold += itemsSold;
            s.yearly.orderCount += 1;
            
            // Monthly
            if (orderDate >= startOfMonth) {
              s.monthly.revenue += revenue;
              s.monthly.productsSold += itemsSold;
              s.monthly.orderCount += 1;

              // Daily
              if (orderDate >= startOfDay) {
                s.daily.revenue += revenue;
                s.daily.productsSold += itemsSold;
                s.daily.orderCount += 1;
              }
            }
          }
        });

        setStats(s);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    processStats();
  }, [adminToken]);

  if (!adminToken) return <div className="text-center mt-2">Access Denied</div>;

  const StatBox = ({ title, data, highlight }) => (
    <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
      <h3 style={{ color: 'var(--text-secondary)' }}>{title}</h3>
      <h2 style={{ fontSize: '2.5rem', color: highlight ? 'var(--success)' : 'var(--text-primary)', margin: '1rem 0' }}>
        ${data.revenue.toFixed(2)}
      </h2>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        <span>Products Sold: <strong style={{color: 'var(--accent-primary)'}}>{data.productsSold}</strong></span>
        <span>Orders: <strong style={{color: 'var(--accent-primary)'}}>{data.orderCount}</strong></span>
      </div>
    </div>
  );

  return (
    <div className="fade-in">
      <h1 className="mb-2">Platform Statistics</h1>
      
      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Crunching the numbers...</div>
      ) : (
        <div className="grid-container">
          <StatBox title="Today's Sales" data={stats.daily} highlight={true} />
          <StatBox title="This Month" data={stats.monthly} />
          <StatBox title="This Year" data={stats.yearly} />
          <StatBox title="All Time" data={stats.allTime} />
        </div>
      )}
    </div>
  );
};

export default AdminStats;
