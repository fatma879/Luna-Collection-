import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="logo">Luna <small>Collection</small></p>
          <p className="footer-text">Soft pieces for you, your people and your home.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/shop?category=women">Women</Link>
          <Link to="/shop?category=men">Men</Link>
          <Link to="/shop?category=kids">Kids</Link>
          <Link to="/shop?category=home">Home</Link>
          <Link to="/shop?category=accessories">Accessories</Link>
        </div>
        <div>
          <h4>Your account</h4>
          <Link to="/orders">Orders</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart">Bag</Link>
        </div>
      </div>
      <p className="copyright">© {new Date().getFullYear()} Luna Collection</p>
    </footer>
  );
}