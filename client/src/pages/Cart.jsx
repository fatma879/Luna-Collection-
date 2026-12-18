import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useSettings } from "../context/SettingsContext";
import { money, imgUrl } from "../api";

export default function Cart() {
  const { items, updateQty, removeItem, total } = useCart();
  const { settings } = useSettings();
  const deliveryFee = settings.deliveryFee;

  if (items.length === 0) {
    return (
      <section className="section container">
        <p className="empty">Your bag is empty.</p>
        <p style={{ textAlign: "center" }}><Link to="/shop" className="btn btn-solid">Discover the collection</Link></p>
      </section>
    );
  }

  return (
    <section className="section container">
      <span className="eyebrow">Your bag</span>
      <h2 className="section-title">Almost yours</h2>
      <div className="cart-layout">
        <div>
          {items.map((i) => (
            <div key={i.productId + i.size} className="cart-row">
              <div className="cart-thumb">{i.image ? <img src={imgUrl(i.image)} alt={i.name} /> : <span>✦</span>}</div>
              <div>
                <h3>{i.name}</h3>
                <small>Size: {i.size}</small>
                <p>{money(i.price)}</p>
              </div>
              <div className="qty">
                <button onClick={() => updateQty(i.productId, i.size, i.quantity - 1)}>−</button>
                <span>{i.quantity}</span>
                <button onClick={() => updateQty(i.productId, i.size, i.quantity + 1)}>+</button>
              </div>
              <button className="link" onClick={() => removeItem(i.productId, i.size)}>Remove</button>
            </div>
          ))}
        </div>
        <aside className="summary">
          <h3>Summary</h3>
          <div className="summary-line"><span>Subtotal</span><span>{money(total)}</span></div>
          <div className="summary-line"><span>Delivery</span><span>{money(deliveryFee)}</span></div>
          <div className="summary-line total"><span>Total</span><span>{money(total + deliveryFee)}</span></div>
          <Link to="/checkout" className="btn btn-solid" style={{ width: "100%", textAlign: "center" }}>Checkout</Link>
        </aside>
      </div>
    </section>
  );
}