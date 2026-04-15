const Footer = () => {
  return (
    <footer style={{ textAlign: 'center', padding: '2rem', marginTop: 'auto', color: 'var(--text-secondary)' }}>
      <p>&copy; {new Date().getFullYear()} MiniStore E-commerce. All rights reserved.</p>
    </footer>
  );
};

export default Footer;
