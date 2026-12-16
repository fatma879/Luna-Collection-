import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { money } from "../api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/orders/mine")
      .then((res) => setOrders(Array.isArray(res.data) ? res.data : []))
      .catch((err) => setError(err.response?.data?.message || "Could not load your orders"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="empty">Loading…</p>;

  return (
    <section className="section container">
      <span className="eyebrow">Your orders</span>
      <h2 className="section-title">Order history</h2>

      {error && <p className="alert">{error}</p>}

      {!error && orders.length === 0 && (
        <>
          <p className="empty">You haven't ordered anything yet.</p>
          <p style={{ textAlign: "center" }}>
            <Link to="/shop" className="btn btn-solid">Discover the collection</Link>
          </p>
        </>
      )}

      {orders.map((o) => (
        <div key={o._id} className="order">
          <div className="order-head">
            <div>
              <small>Order #{o._id.slice(-6).toUpperCase()}</small>
              <p>{new Date(o.createdAt).toLocaleDateString()}</p>
            </div>
            <span className={"status " + o.status}>{o.status}</span>
          </div>
          {o.items.map((i, idx) => (
            <div key={idx} className="summary-line">
              <span>{i.name} ({i.size}) × {i.quantity}</span>
              <span>{money(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="summary-line total"><span>Total</span><span>{money(o.total)}</span></div>
          {o.deliveryFee > 0 && (
  <div className="summary-line"><span>Delivery</span><span>{money(o.deliveryFee)}</span></div>
)}
        </div>
      ))}
    </section>
  );
}