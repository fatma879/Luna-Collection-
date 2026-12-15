import { useEffect, useState } from "react";
import api, { money } from "../api";

const emptyForm = { name: "", description: "", price: "", category: "women", image: "", images: "", sizes: "S, M, L", stock: 10, featured: false };
const statuses = ["pending", "shipped", "delivered", "cancelled"];

export default function Admin() {
  const [tab, setTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const loadAll = async () => {
    const [s, p, o] = await Promise.all([api.get("/orders/stats"), api.get("/products"), api.get("/orders")]);
    setStats(s.data);
    setProducts(p.data);
    setOrders(o.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      category: form.category,
      image: form.image,
      images: form.images.split(",").map((s) => s.trim()).filter(Boolean),
      sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
      stock: Number(form.stock),
      featured: form.featured,
    };
    try {
      if (editingId) await api.put(`/products/${editingId}`, payload);
      else await api.post("/products", payload);
      setMessage(editingId ? "Product updated ✦" : "Product added ✦");
      setForm(emptyForm);
      setEditingId(null);
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      category: p.category,
      image: p.image,
      images: (p.images || []).join(", "),
      sizes: p.sizes.join(", "),
      stock: p.stock,
      featured: p.featured,
    });
    window.scrollTo(0, 0);
  };

  const removeProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await api.delete(`/products/${id}`);
    loadAll();
  };

  const changeStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not update the order");
    }
  };

  return (
    <section className="section container">
      <span className="eyebrow">Admin</span>
      <h2 className="section-title">Your <em>dashboard</em></h2>

      <div className="chips" style={{ marginBottom: "2rem" }}>
        {["stats", "products", "orders"].map((t) => (
          <button key={t} className={"chip" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {message && <p className="alert">{message}</p>}

      {tab === "stats" && stats && (
        <>
          <div className="stats">
            <div className="stat"><b>{money(stats.revenue)}</b><span>Revenue</span></div>
            <div className="stat"><b>{stats.totalOrders}</b><span>Orders</span></div>
            <div className="stat"><b>{stats.pendingOrders}</b><span>Pending</span></div>
            <div className="stat"><b>{stats.products}</b><span>Products</span></div>
            <div className="stat"><b>{stats.users}</b><span>Customers</span></div>
          </div>
          <h3 className="sub-title">Best sellers</h3>
          {stats.bestSellers.length === 0 && <p className="count">No sales yet.</p>}
          {stats.bestSellers.map((b) => (
            <div key={b._id} className="summary-line"><span>{b._id}</span><span>{b.sold} sold</span></div>
          ))}
        </>
      )}

      {tab === "products" && (
        <>
          <form onSubmit={submit} className="admin-form">
            <h3 className="sub-title">{editingId ? "Edit product" : "Add a product"}</h3>
            <div className="field"><label>Name</label><input name="name" value={form.name} onChange={handleChange} required /></div>
            <div className="field"><label>Description</label><textarea name="description" rows="2" value={form.description} onChange={handleChange} /></div>
            <div className="form-row">
              <div className="field"><label>Price (TND)</label><input type="number" min="0" step="0.01" name="price" value={form.price} onChange={handleChange} required /></div>
              <div className="field"><label>Stock</label><input type="number" min="0" name="stock" value={form.stock} onChange={handleChange} required /></div>
              <div className="field">
                <label>Category</label>
                <select name="category" value={form.category} onChange={handleChange}>
                  <option value="women">Women</option>
                  <option value="men">Men</option>
                  <option value="kids">Kids</option>
                  <option value="home">Home</option>
                  <option value="accessories">Accessories</option>
                </select>
              </div>
            </div>
            <div className="field"><label>Main photo (example: /product/sweater-pink.jpg)</label><input name="image" value={form.image} onChange={handleChange} placeholder="/product/…" /></div>
            <div className="field"><label>More photos (separated by commas)</label><input name="images" value={form.images} onChange={handleChange} placeholder="/product/sweater-green.jpg, /product/sweater-blue.jpg" /></div>
            <div className="field"><label>Sizes (separated by commas)</label><input name="sizes" value={form.sizes} onChange={handleChange} /></div>
            <label className="check"><input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} /> Show on the home page</label>
            <div className="hero-actions">
              <button className="btn btn-solid">{editingId ? "Save changes" : "Add product"}</button>
              {editingId && <button type="button" className="btn" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
            </div>
          </form>

          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}</td><td>{p.category}</td><td>{money(p.price)}</td><td>{p.stock}</td>
                    <td>
                      <button className="link" onClick={() => startEdit(p)}>Edit</button>{" "}
                      <button className="link" onClick={() => removeProduct(p._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "orders" && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Order</th><th>Customer</th><th>City</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>#{o._id.slice(-6).toUpperCase()}<br /><small>{new Date(o.createdAt).toLocaleDateString()}</small></td>
                  <td>{o.user?.name}<br /><small>{o.shippingAddress.phone}</small></td>
                  <td>{o.shippingAddress.city}</td>
                  <td>{money(o.total)}</td>
                  <td>
                    <select value={o.status} onChange={(e) => changeStatus(o._id, e.target.value)} disabled={o.status === "cancelled"}>
                      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}