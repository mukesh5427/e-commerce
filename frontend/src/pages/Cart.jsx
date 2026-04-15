import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import api from '../services/api';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, cartTotalAmount, cartItemCount, clearCart } = useContext(CartContext);
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('userToken');

  // Checkout State
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const handleCardNumberChange = (e) => {
    let val = e.target.value.replace(/\D/g, ''); // Only digits
    if (val.length > 16) val = val.substring(0, 16);
    let formatted = val.match(/.{1,4}/g)?.join('-') || '';
    setCardNumber(formatted);
  };

  const handlePlaceOrder = async () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    if (!address.trim() || !city.trim() || !postalCode.trim() || !country.trim()) {
      alert('Please fill in all shipping address fields');
      return;
    }

    if (paymentMethod === 'UPI' && !upiId.trim()) {
      alert('Please enter a valid UPI ID');
      return;
    }

    if (paymentMethod === 'CARD') {
      if (cardNumber.length < 19) {
        alert('Please enter a valid 16-digit card number'); return;
      }
      if (!cardExpiry) {
        alert('Please enter expiry date'); return;
      }
      if (cardCvv.length < 3) {
        alert('Please enter valid CVV'); return;
      }
    }

    try {
      const orderData = {
        orderItems: cartItems.map(item => ({
          _id: item._id,
          name: item.name,
          qty: item.qty,
          image: item.image,
          price: item.price
        })),
        shippingAddress: {
          address,
          city,
          postalCode,
          country
        },
        paymentMethod: paymentMethod,
        itemsPrice: cartTotalAmount,
        taxPrice: 0,
        shippingPrice: 0,
        totalPrice: cartTotalAmount
      };

      await api.post('/orders', orderData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('userToken')}`
        }
      });
      
      alert('Order placed successfully!');
      clearCart();
      navigate('/orders');
    } catch (error) {
      alert('Error placing order: ' + (error.response?.data?.message || error.message));
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="fade-in" style={{ textAlign: 'center', marginTop: '4rem' }}>
        <h2>Your Cart is Empty</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Looks like you haven't added any products yet.</p>
        <Link to="/" className="btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="fade-in grid-container" style={{ gridTemplateColumns: '2fr 1fr', alignItems: 'start' }}>
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 className="mb-2">Shopping Cart ({cartItemCount} items)</h2>
        
        {cartItems.map(item => (
          <div key={item._id} style={{ display: 'flex', alignItems: 'center', padding: '1rem 0', borderBottom: '1px solid #f0f0f0' }}>
            <div style={{ width: '80px', height: '80px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>IMG</span>
            </div>
            
            <div style={{ flex: 1, padding: '0 1.5rem' }}>
              <h4>{item.name}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{item.brand}</p>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                <button onClick={() => updateQuantity(item._id, false)} style={{ padding: '0.5rem 1rem', color: 'var(--text-primary)' }}>-</button>
                <span style={{ padding: '0 0.5rem' }}>{item.qty}</span>
                <button onClick={() => updateQuantity(item._id, true)} style={{ padding: '0.5rem 1rem', color: 'var(--text-primary)' }}>+</button>
              </div>
              
              <div style={{ fontWeight: 'bold', width: '80px', textAlign: 'right' }}>
                ${(item.price * item.qty).toFixed(2)}
              </div>
              
              <button onClick={() => removeFromCart(item._id)} style={{ color: 'var(--error)', background: 'transparent', padding: '0.5rem' }}>
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 className="mb-2">Shipping Address</h3>
        <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <input type="text" placeholder="Address" className="form-control" value={address} onChange={(e) => setAddress(e.target.value)} style={{ marginBottom: '0' }} />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="text" placeholder="City" className="form-control" value={city} onChange={(e) => setCity(e.target.value)} style={{ marginBottom: '0', flex: 1 }} />
            <input type="text" placeholder="Postal Code" className="form-control" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} style={{ marginBottom: '0', flex: 1 }} />
          </div>
          <input type="text" placeholder="Country" className="form-control" value={country} onChange={(e) => setCountry(e.target.value)} style={{ marginBottom: '0' }} />
        </div>

        <h3 className="mb-2" style={{ borderTop: '1px solid #e0e0e0', paddingTop: '1rem' }}>Payment Details</h3>
        
        {/* Payment Selection */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input 
              type="radio" 
              name="payment" 
              value="COD" 
              checked={paymentMethod === 'COD'} 
              onChange={() => setPaymentMethod('COD')} 
            />
            Cash on Delivery
          </label>
          <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input 
              type="radio" 
              name="payment" 
              value="UPI" 
              checked={paymentMethod === 'UPI'} 
              onChange={() => setPaymentMethod('UPI')} 
            />
            UPI
          </label>
          <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input 
              type="radio" 
              name="payment" 
              value="CARD" 
              checked={paymentMethod === 'CARD'} 
              onChange={() => setPaymentMethod('CARD')} 
            />
            Credit / Debit Card
          </label>
        </div>

        {/* Dynamic Payment Forms */}
        {paymentMethod === 'UPI' && (
          <div style={{ marginBottom: '1.5rem', animation: 'fadeIn 0.3s ease-out forwards' }}>
            <input 
              type="text" 
              placeholder="Enter UPI ID (e.g. user@okbank)" 
              className="form-control" 
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              style={{ marginBottom: '0' }}
            />
          </div>
        )}

        {paymentMethod === 'CARD' && (
          <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', animation: 'fadeIn 0.3s ease-out forwards' }}>
            <input 
              type="text" 
              placeholder="xxxx-xxxx-xxxx-xxxx" 
              className="form-control" 
              value={cardNumber}
              onChange={handleCardNumberChange}
              style={{ marginBottom: '0' }}
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                placeholder="MM/YY" 
                className="form-control" 
                value={cardExpiry}
                onChange={(e) => {
                  let val = e.target.value.replace(/\D/g, '');
                  if(val.length > 4) val = val.substring(0,4);
                  if(val.length > 2) val = val.substring(0,2) + '/' + val.substring(2);
                  setCardExpiry(val);
                }}
                style={{ marginBottom: '0', flex: 1 }}
              />
              <input 
                type="password" 
                placeholder="CVV" 
                className="form-control" 
                value={cardCvv}
                maxLength="4"
                onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                style={{ marginBottom: '0', width: '80px' }}
              />
            </div>
          </div>
        )}

        {/* Order Summary */}
        <h3 className="mb-2" style={{ marginTop: '1rem', borderTop: '1px solid #e0e0e0', paddingTop: '1rem' }}>Order Summary</h3>
        <div className="flex-between" style={{ marginBottom: '1rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Items ({cartItemCount}):</span>
          <span>${cartTotalAmount.toFixed(2)}</span>
        </div>
        <div className="flex-between" style={{ marginBottom: '1rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Shipping:</span>
          <span>$0.00</span>
        </div>
        <div className="flex-between" style={{ marginBottom: '2rem', paddingTop: '1rem', borderTop: '1px solid #e0e0e0' }}>
          <strong>Total:</strong>
          <strong style={{ fontSize: '1.25rem', color: 'var(--success)' }}>${cartTotalAmount.toFixed(2)}</strong>
        </div>
        
        <button 
          onClick={handlePlaceOrder} 
          className="btn-primary" 
          style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}
        >
          {isLoggedIn ? 'Place Order' : 'Login to Place Order'}
        </button>
      </div>
    </div>
  );
};

export default Cart;
