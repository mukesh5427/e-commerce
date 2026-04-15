import { useState } from 'react';
import api from '../services/api';

const LoginRegister = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [sellerType, setSellerType] = useState('');
  const [shopLocation, setShopLocation] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Handle Login
        const { data } = await api.post('/users/login', { email, password });
        localStorage.setItem('userToken', data.token);
        if (data.isAdmin) {
          localStorage.setItem('adminToken', data.token);
        }
        
        if (isAdminMode && !data.isAdmin) {
          alert('Login successful, but you do not have Admin privileges.');
          window.location.href = '/';
        } else {
          alert('Successfully Logged In!');
          window.location.href = data.isAdmin ? '/admin' : '/';
        }
      } else {
        // Handle Registration
        const { data } = await api.post('/users', { 
          name, 
          email, 
          password, 
          isAdmin,
          sellerType: isAdmin ? sellerType : undefined,
          shopLocation: isAdmin ? shopLocation : undefined
        });
        localStorage.setItem('userToken', data.token);
        if (data.isAdmin) {
          localStorage.setItem('adminToken', data.token);
        }
        alert('User Successfully Registered!');
        window.location.href = data.isAdmin ? '/admin' : '/';
      }
    } catch (error) {
      alert('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="glass-panel" style={{ padding: '3rem', width: '100%', maxWidth: '400px' }}>
        <h2 className="text-center mb-2">
          {!isLogin ? 'Create Account' : (isAdminMode ? 'Admin Access' : 'Welcome Back')}
        </h2>
        
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input 
              type="text" 
              placeholder="Full Name" 
              required
              className="form-control" 
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          
          <input 
            type="email" 
            placeholder={isAdminMode ? "Admin Email" : "Email Address"} 
            required
            className="form-control" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          
          <input 
            type="password" 
            placeholder="Password" 
            required
            className="form-control" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {!isLogin && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <input 
                type="checkbox" 
                id="adminCheck" 
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
              />
              <label htmlFor="adminCheck" style={{ color: 'var(--text-secondary)' }}>Are you Admin?</label>
            </div>
          )}

          {!isLogin && isAdmin && (
            <>
              <input 
                type="text" 
                placeholder="Seller Type (e.g. Retail, Wholesale)" 
                required
                className="form-control" 
                value={sellerType}
                onChange={(e) => setSellerType(e.target.value)}
              />
              <input 
                type="text" 
                placeholder="Shop Location" 
                required
                className="form-control" 
                value={shopLocation}
                onChange={(e) => setShopLocation(e.target.value)}
              />
            </>
          )}
          
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem', background: isAdminMode ? 'var(--accent-primary)' : '' }} disabled={loading}>
            {loading ? 'Processing...' : (isLogin ? (isAdminMode ? 'Secure Login' : 'Sign In') : 'Register')}
          </button>
        </form>

        <div className="text-center mt-2" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button 
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setIsAdminMode(false);
              setName('');
              setEmail('');
              setPassword('');
              setSellerType('');
              setShopLocation('');
            }} 
            style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', cursor: 'pointer', background: 'transparent', border: 'none' }}
          >
            {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
          </button>

          {isLogin && (
            <button 
              type="button"
              onClick={() => setIsAdminMode(!isAdminMode)} 
              style={{ color: 'var(--accent-primary)', fontSize: '0.9rem', cursor: 'pointer', background: 'transparent', border: 'none', fontWeight: 'bold' }}
            >
              {isAdminMode ? 'Customer Login' : 'Admin Login'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginRegister;
