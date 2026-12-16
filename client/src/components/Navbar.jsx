import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const MenuIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg>
);
const BagIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V7a3 3 0 0 1 6 0v1" />
  </svg>
);

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");
  const { user, logout } = useAuth();
const { count, clearCart } = useCart();
  const navigate = useNavigate();

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(term.trim())}`);
    setSearchOpen(false);
    setTerm("");
  };

  const handleLogout = () => {
    logout();
    clearCart();
    closeAll();
    navigate("/");
  };

  return (
    <>
      <div className="announce">Free delivery over 150 TND ✦ Cash on delivery ✦ Easy returns</div>

      <header className="site-header">
        <div className="hdr">
          <div className="hdr-left">
            <button className="hdr-link menu-btn" onClick={() => setMenuOpen(true)}>
              <MenuIcon /> <span>Menu</span>
            </button>
          </div>

          <Link to="/" className="logo" onClick={closeAll}>Luna</Link>

          <div className="hdr-right">
            <button className="hdr-link" onClick={() => setSearchOpen(!searchOpen)}>Search</button>
            <Link className="hdr-link hide-sm" to={user ? "/orders" : "/login"}>{user ? "Account" : "Log in"}</Link>
            <Link className="hdr-link hide-sm" to="/wishlist">Wishlist</Link>
            <Link className="hdr-link bag-link" to="/cart"><BagIcon /> <span>({count})</span></Link>
          </div>
        </div>

        {searchOpen && (
          <form className="searchbar" onSubmit={handleSearch}>
            <input autoFocus value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search dresses, candles…" />
            <button type="button" className="hdr-link" onClick={() => setSearchOpen(false)}>Close</button>
          </form>
        )}
      </header>

      <div className={"drawer-backdrop" + (menuOpen ? " open" : "")} onClick={closeAll} />
      <aside className={"drawer" + (menuOpen ? " open" : "")}>
        <button className="drawer-close" onClick={() => setMenuOpen(false)}>Close ✕</button>

        <Link className="drawer-link" to="/shop?sort=newest" onClick={closeAll}>New in</Link>
        <Link className="drawer-link" to="/shop?category=women" onClick={closeAll}>Women</Link>
        <Link className="drawer-link" to="/shop?category=men" onClick={closeAll}>Men</Link>
        <Link className="drawer-link" to="/shop?category=kids" onClick={closeAll}>Kids</Link>
        <Link className="drawer-link" to="/shop?category=home" onClick={closeAll}>Home</Link>
        <Link className="drawer-link" to="/shop?category=accessories" onClick={closeAll}>Accessories</Link>
        <Link className="drawer-link" to="/shop?sort=rating" onClick={closeAll}>Best rated</Link>

        <div className="drawer-sep" />

        <Link className="drawer-link small" to="/wishlist" onClick={closeAll}>Wishlist</Link>
        {user ? (
          <>
            <Link className="drawer-link small" to="/orders" onClick={closeAll}>My orders</Link>
            {user.role === "admin" && <Link className="drawer-link small" to="/admin" onClick={closeAll}>Admin</Link>}
            <button className="drawer-link small" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link className="drawer-link small" to="/login" onClick={closeAll}>Log in</Link>
            <Link className="drawer-link small" to="/register" onClick={closeAll}>Create account</Link>
          </>
        )}
      </aside>
    </>
  );
}