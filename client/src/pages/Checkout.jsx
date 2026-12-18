import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { money } from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useSettings } from "../context/SettingsContext";

export default function Checkout() {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const { settings } = useSettings();
  const deliveryFee = settings.deliveryFee;
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: user.name, phone: "", address: "", city: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/orders", {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size })),
        shippingAddress: form,
      });
      clearCart();
      navigate("/orders");
    } catch (err) {
      setError(err.response?.data?.message || "Your order could not be placed");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return <p className="empty">Your bag is empty. <Link to="/shop" className="link">Go shopping</Link></p>;
  }

  return (
    <section className="section container">
      <span className="eyebrow">Checkout</span>
      <h2 className="section-title">Where should we send it?</h2>
      <div className="cart-layout">
        <form onSubmit={submit}>
          <div className="field"><label>Full name</label><input name="fullName" value={form.fullName} onChange={handleChange} required /></div>
          <div className="field"><label>Phone</label><input name="phone" value={form.phone} onChange={handleChange} required /></div>
          <div className="field"><label>Address</label><input name="address" value={form.address} onChange={handleChange} required /></div>
          <div className="field"><label>City</label><input name="city" value={form.city} onChange={handleChange} required /></div>
          <p className="label">Payment</p>
          <p className="alert">Cash on delivery: you pay when your order arrives.</p>
          {error && <p className="alert">{error}</p>}
          <button className="btn btn-solid" disabled={loading}>{loading ? "Placing order…" : "Place my order"}</button>
        </form>
        <aside className="summary">
          <h3>Your order</h3>
          {items.map((i) => (
            <div key={i.productId + i.size} className="summary-line">
              <span>{i.name} ({i.size}) × {i.quantity}</span>
              <span>{money(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="summary-line"><span>Delivery</span><span>{money(deliveryFee)}</span></div>
          <div className="summary-line total"><span>Total</span><span>{money(total + deliveryFee)}</span></div>
        </aside>
      </div>
    </section>
  );
}