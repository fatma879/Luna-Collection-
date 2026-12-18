import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import ProductCard from "../components/ProductCard";
import { CATEGORY_TREE } from "../categories";

const SearchIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
);
const FilterIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" />
  </svg>
);

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSearch, setShowSearch] = useState(() => Boolean(params.get("q")));
  const [showFilter, setShowFilter] = useState(false);

  // The filters live in the URL, so a filtered page can be shared or bookmarked
  const category = params.get("category") || "";
  const sub = params.get("sub") || "";
  const q = params.get("q") || "";
  const sort = params.get("sort") || "newest";
  const maxPrice = params.get("maxPrice") || "";

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const clearFilters = () => {
    const next = new URLSearchParams(params);
    ["q", "sort", "maxPrice"].forEach((k) => next.delete(k));
    setParams(next, { replace: true });
  };

  useEffect(() => {
    setLoading(true);
    api
      .get("/products", { params: { category, subcategory: sub, q, sort, maxPrice } })
      .then((res) => setProducts(Array.isArray(res.data) ? res.data : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, sub, q, sort, maxPrice]);

  const cat = CATEGORY_TREE[category];
  const subLabel = cat?.subs.find((s) => s.key === sub)?.label;
  let title = "All pieces";
  if (cat) title = subLabel ? `${cat.label} / ${subLabel}` : cat.label;
  else if (q) title = `Results for "${q}"`;

  return (
    <section className="section container">
      <div className="shop-head">
        <div>
          <h2 className="section-title">{title}</h2>
          {!loading && <p className="count">{products.length} {products.length === 1 ? "piece" : "pieces"}</p>}
        </div>
        <div className="shop-tools">
          <button className={"tool-btn" + (showSearch ? " active" : "")} onClick={() => setShowSearch(!showSearch)} aria-label="Search">
            <SearchIcon />
          </button>
          <button className={"tool-btn" + (showFilter ? " active" : "")} onClick={() => setShowFilter(!showFilter)} aria-label="Filter">
            <FilterIcon />
          </button>
        </div>
      </div>

      {showSearch && (
        <div className="shop-search">
          <input autoFocus value={q} onChange={(e) => setParam("q", e.target.value)} placeholder="Search…" />
        </div>
      )}

      {showFilter && (
        <div className="filter-panel">
          <div className="field">
            <label>Sort by</label>
            <select value={sort} onChange={(e) => setParam("sort", e.target.value)}>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Best rated</option>
            </select>
          </div>
          <div className="field">
            <label>Maximum price (TND)</label>
            <input type="number" min="0" value={maxPrice} onChange={(e) => setParam("maxPrice", e.target.value)} placeholder="Any" />
          </div>
          <button className="btn" onClick={clearFilters}>Clear</button>
        </div>
      )}

      {loading ? (
        <p className="empty">Loading…</p>
      ) : products.length === 0 ? (
        <p className="empty">Nothing matches your search yet.</p>
      ) : (
        <div className="grid">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </section>
  );
}