import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { money, imgUrl } from "../api";

const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;

export default function ProductCard({ product }) {
  const { user, toggleWishlist } = useAuth();
  const navigate = useNavigate();
  const liked = user?.wishlist?.includes(product._id);
  const isNew = Date.now() - new Date(product.createdAt).getTime() < TWO_WEEKS;

  const onHeart = (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    toggleWishlist(product._id);
  };

  return (
    <Link to={`/product/${product._id}`} className="card">
      <div className="card-img">
        {product.image ? <img src={imgUrl(product.image)} alt={product.name} /> : <span className="placeholder">✦</span>}
        {product.stock === 0 ? <span className="tag out">Sold out</span> : isNew && <span className="tag">New</span>}
        <button className="heart" onClick={onHeart} aria-label="Wishlist">{liked ? "♥" : "♡"}</button>
        <span className="quick">View piece</span>
      </div>
      <div className="card-body">
        <h3>{product.name}</h3>
        <span className="card-price">{money(product.price)}</span>
      </div>
    </Link>
  );
}