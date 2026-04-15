import { useState, useEffect } from 'react';
import api from '../services/api';

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [adminToken, setAdminToken] = useState(localStorage.getItem('adminToken') || null);
  const [loading, setLoading] = useState(false);
  const [loginEmail, setLoginEmail] = useState('admin@example.com');
  const [loginPassword, setLoginPassword] = useState('password123');
  
  // Edit State
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', price: 0, description: '', image: '', brand: '', category: '', countInStock: 0 });

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/users/login', { email: loginEmail, password: loginPassword });
      if (data.isAdmin) {
        setAdminToken(data.token);
        localStorage.setItem('adminToken', data.token);
      } else {
        alert('User is not an admin!');
      }
    } catch (error) {
      alert('Login Failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data.products);
    } catch (error) {
      console.error('Error fetching inventory', error);
    }
  };

  useEffect(() => {
    if (adminToken) fetchProducts();
  }, [adminToken]);

  const handleAddProduct = async () => {
    try {
      await api.post('/products', {}, { headers: { Authorization: `Bearer ${adminToken}` } });
      fetchProducts();
    } catch (error) {
      alert('Error creating product: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteProduct = async (id) => {
    if(window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`, { headers: { Authorization: `Bearer ${adminToken}` } });
        fetchProducts();
      } catch (error) {
        alert('Error deleting product: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product._id);
    setEditForm({
      name: product.name,
      price: product.price,
      description: product.description,
      image: product.image,
      brand: product.brand,
      category: product.category,
      countInStock: product.countInStock || 0
    });
  };

  const handleUpdateProduct = async (e, id) => {
    e.preventDefault();
    try {
      await api.put(`/products/${id}`, editForm, { headers: { Authorization: `Bearer ${adminToken}` } });
      setEditingProduct(null);
      fetchProducts();
      alert('Product updated successfully!');
    } catch (error) {
      alert('Error updating product: ' + (error.response?.data?.message || error.message));
    }
  };

  if (!adminToken) {
    return (
      <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', width: '100%', maxWidth: '400px', textAlign: 'center' }}>
          <h2>Admin Access Required</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '1.5rem 0' }}>You must be logged in as an administrator to view this dashboard.</p>
          <a href="/login" className="btn-primary" style={{ display: 'inline-block', width: '100%', textDecoration: 'none' }}>
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="flex-between mb-2">
        <h1>Inventory Management</h1>
        <button onClick={handleAddProduct} className="btn-primary" style={{ background: 'var(--success)' }}>
          + Add Dummy Product
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
        {products.length === 0 ? (
          <p style={{ textAlign: 'center' }}>No products found.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e0e0e0' }}>
                <th style={{ padding: '1rem' }}>PRODUCT INFO</th>
                <th style={{ padding: '1rem' }}>PRICE & PIC</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  {editingProduct === product._id ? (
                    <td colSpan="3" style={{ padding: '1rem' }}>
                      <form onSubmit={(e) => handleUpdateProduct(e, product._id)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <input type="text" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="form-control" placeholder="Product Name" required />
                          <input type="number" value={editForm.price} onChange={e => setEditForm({...editForm, price: e.target.value})} className="form-control" placeholder="Price" step="0.01" required />
                          <input type="number" value={editForm.countInStock} onChange={e => setEditForm({...editForm, countInStock: e.target.value})} className="form-control" placeholder="Stock Count" min="0" required />
                          <input type="text" value={editForm.brand} onChange={e => setEditForm({...editForm, brand: e.target.value})} className="form-control" placeholder="Brand" required />
                          <input type="text" value={editForm.category} onChange={e => setEditForm({...editForm, category: e.target.value})} className="form-control" placeholder="Category" required />
                          <input type="text" value={editForm.image} onChange={e => setEditForm({...editForm, image: e.target.value})} className="form-control" placeholder="Image URL /images/x.jpg" required />
                        </div>
                        <textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} className="form-control" placeholder="Description" rows="2" required />
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                          <button type="button" onClick={() => setEditingProduct(null)} className="btn-secondary">Cancel</button>
                          <button type="submit" className="btn-primary">Save Changes</button>
                        </div>
                      </form>
                    </td>
                  ) : (
                    <>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: '600' }}>{product.name}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '400px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {product.description}
                        </div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ color: 'var(--success)', fontWeight: 'bold' }}>${product.price}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{product.image}</div>
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button onClick={() => handleEditClick(product)} className="btn-secondary" style={{ padding: '0.4rem 0.8rem' }}>Edit</button>
                        <button onClick={() => handleDeleteProduct(product._id)} className="btn-secondary" style={{ padding: '0.4rem 0.8rem', color: 'var(--error)', borderColor: 'rgba(248, 81, 73, 0.3)' }}>Delete</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
