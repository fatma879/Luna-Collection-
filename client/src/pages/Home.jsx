import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { imgUrl } from "../api";
import ProductCard from "../components/ProductCard";
import { useSettings } from "../context/SettingsContext";

const categories = [
  { key: "women", label: "Women", image: "/women.jpg" },
  { key: "men", label: "Men", image: "/men.jpg" },
  { key: "kids", label: "Kids", image: "/kids.jpg" },
  { key: "home", label: "Home", image: "/home.jpg" },
  { key: "accessories", label: "Accessories", image: "/accessories.jpg" },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const { settings } = useSettings();

  useEffect(() => {
    api
      .get("/products?featured=true")
      .then((res) => setFeatured(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  const bannerStyle = settings.heroImage
    ? { backgroundImage: `url("${imgUrl(settings.heroImage)}")` }
    : undefined;

  return (
    <>
      <section className="banner" style={bannerStyle}>
        <div className="banner-text">
          <p>New collection</p>
          <h1>Soft things</h1>
          <Link to="/shop" className="text-link">Shop now</Link>
        </div>
      </section>

      <section className="tiles">
        {categories.map((c) => (
          <Link
            key={c.key}
            to={`/shop?category=${c.key}`}
            className="tile"
            style={{
              backgroundImage: `url(${c.image})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div>
              <p>{c.label}</p>
              <small>Shop now</small>
            </div>
          </Link>
        ))}
      </section>

      <section className="section container">
        <h2 className="section-title">Loved right now</h2>
        {featured.length === 0 ? (
          <p className="empty">Our favourites are arriving soon</p>
        ) : (
          <div className="grid">
            {featured.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>
    </>
  );
}