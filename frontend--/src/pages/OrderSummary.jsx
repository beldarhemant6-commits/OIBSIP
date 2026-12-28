import { Link, useNavigate } from "react-router-dom";

export default function OrderSummary({
  cart = [],
  deliveryAddress = "",
  setDeliveryAddress,
  onRazorpayCheckout,
  onConfirmOrder,
  isSubmitting = false,
}) {
  const navigate = useNavigate();

  const subtotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0
  );
  const gstAmount = Math.round(subtotal * 0.05);
  const deliveryFee = cart.length > 0 ? 49 : 0;
  const grandTotal = subtotal + gstAmount + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="container">
        <div className="card">
          <h2>Order Summary</h2>
          <p>Cart khali hai. Pehle preset ya custom pizza add karo.</p>
          <Link to="/" className="build-custom-btn" style={{ marginTop: 12 }}>
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Order Summary</h1>
        <button type="button" className="secondary" onClick={() => navigate("/")}>
          ← Back to Menu
        </button>
      </div>

      <div className="card">
        <h3>Items</h3>
        <ul className="cart-list">
          {cart.map((item, idx) => (
            <li key={item.key || idx}>
              <div>
                <strong>{item.name}</strong>
                <div style={{ fontSize: 13, color: "var(--muted)" }}>
                  Qty: {item.quantity || 1}
                </div>
              </div>
              <strong>₹{(Number(item.price) || 0) * (Number(item.quantity) || 1)}</strong>
            </li>
          ))}
        </ul>

        <div className="field" style={{ marginTop: 14 }}>
          <label htmlFor="summary-address">Delivery Address</label>
          <input
            id="summary-address"
            type="text"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress?.(e.target.value)}
            placeholder="Delivery Address"
          />
        </div>

        <div style={{ marginTop: 16 }}>
          <div className="bill-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
          <div className="bill-row"><span>GST (5%)</span><span>₹{gstAmount}</span></div>
          <div className="bill-row"><span>Delivery Fee</span><span>₹{deliveryFee}</span></div>
          <div className="bill-total-row">
            <span>Grand Total</span>
            <span className="grand-total-val">₹{grandTotal}</span>
          </div>
        </div>

        <div className="checkout-bar" style={{ marginTop: 18 }}>
          <button
            type="button"
            className="checkout-cta-btn"
            disabled={isSubmitting}
            onClick={onRazorpayCheckout}
          >
            {isSubmitting ? "Processing..." : "Pay with Razorpay"}
          </button>
          <button
            type="button"
            className="secondary"
            disabled={isSubmitting}
            onClick={onConfirmOrder}
          >
            Confirm Order (Test / COD)
          </button>
        </div>
      </div>
    </div>
  );
}