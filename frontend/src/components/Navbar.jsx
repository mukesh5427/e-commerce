import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
  const { cartItemCount } = useContext(CartContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  
  const isLoggedIn = !!localStorage.getItem('userToken');
  const isAdminToken = !!localStorage.getItem('adminToken');
  const isLoginPage = location.pathname === '/login';

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('adminToken');
    window.location.href = '/login';
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/?keyword=${searchTerm.trim()}`);
    } else {
      navigate('/');
    }
  };

  return (
    <nav style={{ background: 'var(--bg-header)', padding: '0.75rem 2rem', color: 'var(--text-header)', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        
        {/* LOGO */}
        <Link to="/" style={{ fontSize: '1.5rem', fontWeight: '700', color: '#fff', fontStyle: 'italic', letterSpacing: '1px' }}>
          Mini<span style={{ color: '#ffe500' }}>Store</span>
        </Link>
        
        {/* BIG SEARCH BAR (Retail Look) */}
        {!isAdminToken && !isLoginPage && (
          <form onSubmit={handleSearch} style={{ flex: '0 1 50%', display: 'flex', margin: '0 2rem' }}>
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for products, brands and more" 
              style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '4px 0 0 4px', border: 'none', outline: 'none', fontSize: '0.9rem' }}
            />
            <button type="submit" style={{ background: '#ff9f00', padding: '0 1.5rem', borderRadius: '0 4px 4px 0', border: 'none', color: '#fff', fontWeight: '600' }}>
              Search
            </button>
          </form>
        )}
        
        {/* NAV LINKS */}
        <ul style={{ display: 'flex', gap: '2rem', alignItems: 'center', margin: 0, padding: 0 }}>
          {isAdminToken && (
            <>
              <li><Link to="/admin/stats" style={{ color: '#fff', fontWeight: '500' }}>Dashboard</Link></li>
              <li><Link to="/admin" style={{ color: '#fff', fontWeight: '500' }}>Inventory</Link></li>
              <li><Link to="/admin/orders" style={{ color: '#fff', fontWeight: '500' }}>Orders</Link></li>
            </>
          )}

          {!isAdminToken && (
            <>
              <li><Link to="/" style={{ color: '#fff', fontWeight: '500' }}>Explore</Link></li>
              {isLoggedIn && <li><Link to="/orders" style={{ color: '#fff', fontWeight: '500' }}>My Orders</Link></li>}
              <li>
                <Link to="/cart" style={{ color: '#fff', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  🛒 Cart 
                  {cartItemCount > 0 && (
                    <span style={{ background: '#ff9f00', color: '#fff', padding: '0.1rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem' }}>
                      {cartItemCount}
                    </span>
                  )}
                </Link>
              </li>
            </>
          )}

          {/* AUTH BUTTON */}
          <li>
            {isLoggedIn ? (
              <button onClick={handleLogout} style={{ background: '#fff', color: 'var(--bg-header)', padding: '0.4rem 1rem', borderRadius: '4px', fontWeight: '600' }}>
                Logout
              </button>
            ) : (
              <Link to="/login" style={{ background: '#fff', color: 'var(--bg-header)', padding: '0.4rem 1.5rem', borderRadius: '4px', fontWeight: '600' }}>
                Login
              </Link>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
