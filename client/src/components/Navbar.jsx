import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useSettings } from "../context/SettingsContext";
import { CATEGORY_TREE } from "../categories";

const MenuIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg>
);
const BagIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V7a3 3 0 0 1 6 0v1" />
  </svg>
);
const HeartIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" />
  </svg>
);

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openCat, setOpenCat] = useState("");
  const [term, setTerm] = useState("");
  const { user, logout } = useAuth();
  const { count, clearCart } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
    setOpenCat("");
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

  const text = settings.announcement;
  const repeats = text.length < 30 ? 14 : 6;

  return (
    <>
      <div className="announce" aria-label={text}>
        <div className="announce-track" aria-hidden="true">
          {[0, 1].map((group) => (
            <div className="announce-group" key={group}>
              {Array.from({ length: repeats }).map((_, i) => (
                <span key={i}>{text}<b>✦</b></span>
              ))}
            </div>
          ))}
        </div>
      </div>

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
            <Link className="hdr-link" to="/wishlist" aria-label="Wishlist"><HeartIcon /></Link>
            <Link className="hdr-link bag-link" to="/cart" aria-label="Bag"><BagIcon /> <span>({count})</span></Link>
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
        <button className="drawer-close" onClick={closeAll}>Close ✕</button>

        <Link className="drawer-link" to="/shop?sort=newest" onClick={closeAll}>New in</Link>

        {Object.entries(CATEGORY_TREE).map(([key, cat]) =>
          cat.subs.length === 0 ? (
            <Link key={key} className="drawer-link" to={`/shop?category=${key}`} onClick={closeAll}>
              {cat.label}
            </Link>
          ) : (
            <div key={key}>
              <button
                className="drawer-link drawer-toggle"
                onClick={() => setOpenCat(openCat === key ? "" : key)}
                aria-expanded={openCat === key}
              >
                <span>{cat.label}</span>
                <span>{openCat === key ? "−" : "+"}</span>
              </button>
              {openCat === key && (
                <div className="drawer-sub">
                  <Link to={`/shop?category=${key}&sort=newest`} onClick={closeAll}>New in</Link>
                  {cat.subs.map((s) => (
                    <Link key={s.key} to={`/shop?category=${key}&sub=${s.key}`} onClick={closeAll}>
                      {s.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        )}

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
            <Link className="drawer-link small" to="/register" onClick={closeAll}>Create an account</Link>
          </>
        )}
      </aside>
    </>
  );
}