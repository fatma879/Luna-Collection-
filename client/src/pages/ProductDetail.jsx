import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api, { money,imgUrl } from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Stars from "../components/Stars";

export default function ProductDetail() {
  const { id } = useParams();
  const { user, toggleWishlist } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const fetchData = async () => {
    const [p, r] = await Promise.all([api.get(`/products/${id}`), api.get(`/reviews/product/${id}`)]);
    setProduct(p.data);
    setReviews(r.data);
    return p.data;
  };

  useEffect(() => {
    setActiveImg(0);
    fetchData()
      .then((p) => setSize(p.sizes[0] || ""))
      .catch(() => setError("This piece could not be found."));
  }, [id]);

  if (error) return <p className="empty">{error} <Link to="/shop" className="link">Back to the shop</Link></p>;
  if (!product) return <p className="empty">Loading…</p>;

  const liked = user?.wishlist?.includes(product._id);
  const gallery = [product.image, ...(product.images || [])].filter(Boolean).map(imgUrl);
  const handleAdd = () => {
    addItem(product, size, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleHeart = () => {
    if (!user) return navigate("/login");
    toggleWishlist(product._id);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post(`/reviews/product/${id}`, { rating, comment });
      await fetchData();
      setComment("");
      setMsg("Thank you for your review ♡");
    } catch (err) {
      setMsg(err.response?.data?.message || "Could not send your review");
    }
  };

  return (
    <section className="section container">
      <div className="detail">
        <div className="detail-gallery">
          <div className="detail-img">
            {gallery[activeImg] ? <img src={gallery[activeImg]} alt={product.name} /> : <span className="placeholder">✦</span>}
          </div>
          {gallery.length > 1 && (
            <div className="thumbs">
              {gallery.map((src, i) => (
                <button key={src + i} className={"thumb" + (i === activeImg ? " active" : "")} onClick={() => setActiveImg(i)}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-info">
          <span className="eyebrow">{product.category}</span>
          <h1>{product.name}</h1>
          <div className="detail-meta">
            <span className="price">{money(product.price)}</span>
            {product.ratingCount > 0 && (
              <span><Stars value={product.ratingAverage} /> <small>({product.ratingCount})</small></span>
            )}
          </div>
          <p className="detail-desc">{product.description}</p>

          <p className="label">Size</p>
          <div className="sizes">
            {product.sizes.map((s) => (
              <button key={s} className={"size" + (size === s ? " active" : "")} onClick={() => setSize(s)}>{s}</button>
            ))}
          </div>

          {product.stock === 0 ? (
            <p className="alert">This piece is sold out for now.</p>
          ) : (
            <>
              <p className="label">Quantity</p>
              <div className="qty">
                <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
                <small>{product.stock} in stock</small>
              </div>
              <div className="hero-actions">
                <button className="btn btn-solid" onClick={handleAdd}>
                  {added ? "Added to your bag ✓" : "Add to bag"}
                </button>
                <button className="btn" onClick={handleHeart}>{liked ? "♥ In wishlist" : "♡ Wishlist"}</button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="reviews">
        <span className="eyebrow">Reviews</span>
        <h2 className="section-title">What our customers say</h2>

        {reviews.length === 0 && <p className="count">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r._id} className="review">
            <Stars value={r.rating} />
            <p>{r.comment}</p>
            <small>{r.user?.name} · {new Date(r.createdAt).toLocaleDateString()}</small>
          </div>
        ))}

        {user ? (
          <form onSubmit={submitReview} className="review-form">
            <p className="label">Your review</p>
            <Stars value={rating} onChange={setRating} />
            <div className="field">
              <label>Comment</label>
              <textarea rows="3" value={comment} onChange={(e) => setComment(e.target.value)} />
            </div>
            {msg && <p className="alert">{msg}</p>}
            <button className="btn btn-solid">Send review</button>
          </form>
        ) : (
          <p className="count"><Link to="/login" className="link">Log in</Link> to leave a review.</p>
        )}
      </div>
    </section>
  );
}