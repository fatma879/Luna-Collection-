import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import ProductCard from "../components/ProductCard";

const categories = ["", "women", "men", "kids", "home", "accessories"]

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // The filters live in the URL, so a filtered page can be shared or bookmarked
  const category = params.get("category") || "";
  const q = params.get("q") || "";
  const sort = params.get("sort") || "newest";
  const maxPrice = params.get("maxPrice") || "";

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    setLoading(true);
    api
      .get("/products", { params: { category, q, sort, maxPrice } })
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, q, sort, maxPrice]);

  return (
    <section className="section container">
      <span className="eyebrow">The collection</span>
      <h2 className="section-title">
        {category ? <>Shop <em>{category}</em></> : <>All <em>pieces</em></>}
      </h2>

      <div className="filters">
        <div className="chips">
          {categories.map((c) => (
            <button key={c} className={"chip" + (category === c ? " active" : "")} onClick={() => setParam("category", c)}>
              {c || "All"}
            </button>
          ))}
        </div>
        <div className="field">
          <label>Search</label>
          <input value={q} onChange={(e) => setParam("q", e.target.value)} placeholder="Dress, candle…" />
        </div>
        <div className="field">
          <label>Max price (TND)</label>
          <input type="number" min="0" value={maxPrice} onChange={(e) => setParam("maxPrice", e.target.value)} placeholder="Any" />
        </div>
        <div className="field">
          <label>Sort by</label>
          <select value={sort} onChange={(e) => setParam("sort", e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Best rated</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="empty">Loading…</p>
      ) : products.length === 0 ? (
        <p className="empty">Nothing matches your search yet.</p>
      ) : (
        <>
          <p className="count">{products.length} pieces</p>
          <div className="grid">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </>
      )}
    </section>
  );
}