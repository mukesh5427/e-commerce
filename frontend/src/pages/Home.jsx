import { useState, useEffect, useContext } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../services/api';
import { CartContext } from '../context/CartContext';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useContext(CartContext);
  
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const keyword = queryParams.get('keyword');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const url = keyword ? `/products?keyword=${keyword}` : '/products';
        const { data } = await api.get(url);
        setProducts(data.products || data); // ensure fallback depending on API shape
        setLoading(false);
      } catch (error) {
        console.error('Error fetching products:', error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [keyword]);

  return (
    <div className="fade-in">
      
      {/* Retail Hero Banner */}
      <div className="hero-banner" style={{
        background: 'linear-gradient(90deg, #fceeb5 0%, #fbe8d5 100%)',
        padding: '3rem',
        borderRadius: '8px',
        marginBottom: '2rem',
        textAlign: 'center',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ color: '#2874f0', fontSize: '3rem', margin: '0' }}>Big Saving Days!</h1>
        <p style={{ color: '#212121', fontSize: '1.2rem', margin: '0.5rem 0' }}>Extra 10% Off on Electronics & Appliances</p>
        <button style={{ background: '#2874f0', color: '#fff', padding: '0.8rem 2rem', borderRadius: '4px', border: 'none', fontWeight: 'bold', marginTop: '1rem', cursor: 'pointer' }}>
          Explore Now
        </button>
      </div>

      <h2 className="mb-2" style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '0.5rem', display: 'inline-block' }}>Deals of the Day</h2>
      
      {loading ? (
        <h3 className="text-center" style={{ color: 'var(--text-secondary)' }}>Loading inventory...</h3>
      ) : (
        <div className="grid-container" style={{ gap: '1rem' }}>
          {products.map((product) => (
            <div key={product._id} className="glass-panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', background: '#fff' }}>
              
              {/* Image Placeholder */}
              <div style={{ background: '#f9f9f9', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', padding: '1rem' }}>
                <img 
                  src={product.image || 'https://via.placeholder.com/200?text=Product'} 
                  alt={product.name}
                  style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/200?text=No+Image';
                  }}
                />
              </div>
              
              {/* Product Info */}
              <h3 style={{ fontSize: '1rem', margin: '0 0 0.25rem 0', fontWeight: '500', color: '#212121', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {product.name}
              </h3>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ background: '#388e3c', color: '#fff', padding: '2px 6px', borderRadius: '3px', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '2px' }}>
                  {product.rating || '4.0'} ★
                </span>
                <span style={{ color: '#878787', fontSize: '0.8rem' }}>({product.numReviews || 0})</span>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', marginBottom: '1rem', flex: 1 }}>
                <span style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#212121' }}>
                  ${product.price}
                </span>
                <span style={{ decoration: 'line-through', color: '#878787', fontSize: '0.9rem', textDecoration: 'line-through' }}>
                  ${(product.price * 1.2).toFixed(2)}
                </span>
                <span style={{ color: '#388e3c', fontWeight: '600', fontSize: '0.9rem' }}>
                  20% off
                </span>
              </div>
              
              {/* Actions */}
              <button 
                onClick={() => addToCart(product)} 
                style={{ 
                  background: '#ff9f00', 
                  color: '#fff', 
                  border: 'none', 
                  width: '100%', 
                  padding: '0.8rem', 
                  borderRadius: '2px', 
                  fontWeight: 'bold', 
                  fontSize: '1rem',
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
                }}
              >
                ADD TO CART
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
