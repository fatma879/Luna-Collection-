import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";

export default function Wishlist() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (user) api.get("/wishlist").then((res) => setProducts(res.data));
  }, []);

  if (!user) {
    return <p className="empty"><Link to="/login" className="link">Log in</Link> to see your wishlist.</p>;
  }

  // Hide a piece immediately when its heart is un-clicked
  const shown = products.filter((p) => user.wishlist.includes(p._id));

  return (
    <section className="section container">
      <span className="eyebrow">Saved for later</span>
      <h2 className="section-title">Your <em>wishlist</em></h2>
      {shown.length === 0 ? (
        <p className="empty">No favourites yet. Tap the heart on a piece you love.</p>
      ) : (
        <div className="grid">{shown.map((p) => <ProductCard key={p._id} product={p} />)}</div>
      )}
    </section>
  );
}
