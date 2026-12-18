import { useEffect, useState } from "react";
import api, { money, imgUrl } from "../api";
import { uploadImage } from "../upload";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { CATEGORY_TREE } from "../categories";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "women",
  subcategory: "",
  image: "",
  images: [],
  sizes: "S, M, L",
  stock: 10,
  featured: false,
};
const statuses = ["pending", "shipped", "delivered", "cancelled"];
const tabs = ["stats", "products", "orders", "settings"];

const UploadIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
  </svg>
);

export default function Admin() {
  const { user } = useAuth();
  const { settings, refreshSettings } = useSettings();
  const [tab, setTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [settingsForm, setSettingsForm] = useState({ announcement: "", deliveryFee: 8, heroImage: "" });
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

    const loadAll = async () => {
    const [s, p, o, u] = await Promise.allSettled([
      api.get("/orders/stats"),
      api.get("/products"),
      api.get("/orders"),
      api.get("/users"),
    ]);
    if (s.status === "fulfilled") setStats(s.value.data);
    if (p.status === "fulfilled") setProducts(p.value.data);
    if (o.status === "fulfilled") setOrders(o.value.data);
    if (u.status === "fulfilled") setUsers(u.value.data);

    const failed = [["statistics", s], ["products", p], ["orders", o], ["users", u]]
      .filter(([, result]) => result.status === "rejected")
      .map(([name, result]) => `${name} (${result.reason?.response?.status || "no answer"})`);
    if (failed.length > 0) setMessage(`Could not load: ${failed.join(", ")}`);
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    setSettingsForm({
      announcement: settings.announcement,
      deliveryFee: settings.deliveryFee,
      heroImage: settings.heroImage,
    });
  }, [settings]);

  const subOptions = CATEGORY_TREE[form.category]?.subs || [];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const next = { ...form, [name]: type === "checkbox" ? checked : value };
    if (name === "category") next.subcategory = "";
    setForm(next);
  };

  const handleSettingsChange = (e) => setSettingsForm({ ...settingsForm, [e.target.name]: e.target.value });

  const runUpload = async (job) => {
    setUploading(true);
    setMessage("");
    try {
      await job();
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || "The photo could not be uploaded");
    } finally {
      setUploading(false);
    }
  };

  const pickMainPhoto = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    runUpload(async () => {
      const url = await uploadImage(file);
      setForm((f) => ({ ...f, image: url }));
    });
  };

  const pickExtraPhotos = (e) => {
    const files = Array.from(e.target.files);
    e.target.value = "";
    if (files.length === 0) return;
    runUpload(async () => {
      const urls = [];
      for (const file of files) urls.push(await uploadImage(file));
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
    });
  };

  const removeExtraPhoto = (url) => setForm((f) => ({ ...f, images: f.images.filter((u) => u !== url) }));

  const pickHeroPhoto = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    runUpload(async () => {
      const url = await uploadImage(file, 2000);
      setSettingsForm((s) => ({ ...s, heroImage: url }));
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      category: form.category,
      subcategory: form.subcategory,
      image: form.image,
      images: form.images,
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
      subcategory: p.subcategory || "",
      image: p.image || "",
      images: p.images || [],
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

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.put("/settings", {
        announcement: settingsForm.announcement,
        deliveryFee: Number(settingsForm.deliveryFee),
        heroImage: settingsForm.heroImage,
      });
      await refreshSettings();
      setMessage("Settings saved ✦");
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save the settings");
    }
  };

  const changeRole = async (id, role) => {
    try {
      await api.put(`/users/${id}/role`, { role });
      await loadAll();
      setMessage("Access updated ✦");
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not change this access");
    }
  };

  return (
    <section className="section container">
      <span className="eyebrow">Admin</span>
      <h2 className="section-title">Your dashboard</h2>

      <div className="chips" style={{ marginBottom: "2rem" }}>
        {tabs.map((t) => (
          <button
            key={t}
            className={"chip" + (tab === t ? " active" : "")}
            onClick={() => {
              setTab(t);
              setMessage("");
            }}
          >
            {t}
          </button>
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
                  {Object.entries(CATEGORY_TREE).map(([key, c]) => (
                    <option key={key} value={key}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {subOptions.length > 0 && (
              <div className="field">
                <label>Sub-category</label>
                <select name="subcategory" value={form.subcategory} onChange={handleChange}>
                  <option value="">None</option>
                  {subOptions.map((s) => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="photo-field">
              <p className="label">Main photo</p>
              <div className="photo-row">
                <div className="photo-box">
                  {form.image ? <img src={imgUrl(form.image)} alt="" /> : <span>No photo</span>}
                </div>
                <label className="icon-btn" title="Choose a photo from this computer">
                  <UploadIcon />
                  <input type="file" accept="image/*" onChange={pickMainPhoto} hidden />
                </label>
                {form.image && (
                  <button type="button" className="link" onClick={() => setForm({ ...form, image: "" })}>Remove</button>
                )}
                {uploading && <small>Uploading…</small>}
              </div>
            </div>

            <div className="photo-field">
              <p className="label">More photos (for example, other colours)</p>
              <div className="photo-row">
                {form.images.map((url) => (
                  <div className="photo-box small" key={url}>
                    <img src={imgUrl(url)} alt="" />
                    <button type="button" className="photo-remove" onClick={() => removeExtraPhoto(url)} aria-label="Remove this photo">×</button>
                  </div>
                ))}
                <label className="icon-btn" title="Choose photos from this computer">
                  <UploadIcon />
                  <input type="file" accept="image/*" multiple onChange={pickExtraPhotos} hidden />
                </label>
              </div>
            </div>

            <div className="field"><label>Sizes (separated by commas)</label><input name="sizes" value={form.sizes} onChange={handleChange} /></div>
            <label className="check"><input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} /> Show on the home page</label>
            <div className="hero-actions">
              <button className="btn btn-solid" disabled={uploading}>{editingId ? "Save changes" : "Add product"}</button>
              {editingId && (
                <button type="button" className="btn" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>
              )}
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

      {tab === "settings" && (
        <>
          <form onSubmit={saveSettings} className="admin-form">
            <h3 className="sub-title">Website settings</h3>

            <div className="field">
              <label>Sentence at the top of the website</label>
              <input name="announcement" value={settingsForm.announcement} onChange={handleSettingsChange} maxLength="160" required />
            </div>

            <div className="field">
              <label>Delivery price (TND)</label>
              <input type="number" min="0" step="0.01" name="deliveryFee" value={settingsForm.deliveryFee} onChange={handleSettingsChange} required />
            </div>

            <div className="photo-field">
              <p className="label">Photo on the home page</p>
              <div className="photo-row">
                <div className="photo-box wide">
                  {settingsForm.heroImage ? <img src={imgUrl(settingsForm.heroImage)} alt="" /> : <span>Default photo</span>}
                </div>
                <label className="icon-btn" title="Choose a photo from this computer">
                  <UploadIcon />
                  <input type="file" accept="image/*" onChange={pickHeroPhoto} hidden />
                </label>
                {settingsForm.heroImage && (
                  <button type="button" className="link" onClick={() => setSettingsForm({ ...settingsForm, heroImage: "" })}>Use the default photo</button>
                )}
                {uploading && <small>Uploading…</small>}
              </div>
              <p className="count">A wide landscape photo works best.</p>
            </div>

            <button className="btn btn-solid" disabled={uploading}>Save settings</button>
          </form>

          <h3 className="sub-title">Users and access</h3>
          <p className="count">Admins can open this dashboard. Customers can only shop.</p>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Access</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <select value={u.role} onChange={(e) => changeRole(u._id, e.target.value)} disabled={u._id === user.id}>
                        <option value="user">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}