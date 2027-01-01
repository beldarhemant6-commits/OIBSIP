
import { useEffect, useState } from "react";
import api from "../api/axios";

const STEPS = [
  "Order Received ",
  "In the Kitchen",
  "Sent to Delivery",
  "Delivered",
];

const getOrderType = (ord) => {
  if (ord.orderType) return String(ord.orderType).toUpperCase();
  const hasCustom = (ord.items || []).some(
    (it) =>
      it.source === "custom" ||
      String(it.name || "").toLowerCase().startsWith("custom")
  );
  return hasCustom ? "CUSTOM" : "PRESET";
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("active"); // "active" | "all"

  const loadOrders = async () => {
    try {
      const { data } = await api.get("/orders/my-orders");
      setOrders(data.orders || data || []);
    } catch (err) {
      console.error("My orders fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const timer = setInterval(loadOrders, 7000);
    return () => clearInterval(timer);
  }, []);

  const isDelivered = (order) =>
    String(order.orderStatus || order.status || "").toLowerCase() === "delivered";

  const activeOrders = orders.filter((order) => !isDelivered(order));
  const displayedOrders = activeTab === "active" ? activeOrders : orders;

  return (
    <div style={{ padding: 24, maxWidth: 960, margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 16,
        }}
      >
        <h2 style={{ margin: 0 }}>My Orders</h2>
        <button type="button" onClick={loadOrders}>
          Refresh Status
        </button>
      </div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "18px" }}>
        <button
          type="button"
          onClick={() => setActiveTab("active")}
          style={{
            padding: "8px 16px",
            borderRadius: "999px",
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
            background: activeTab === "active" ? "#ea580c" : "#f5f0ea",
            color: activeTab === "active" ? "#fff" : "#57534e",
          }}
        >
          Active Orders ({activeOrders.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("all")}
          style={{
            padding: "8px 16px",
            borderRadius: "999px",
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
            background: activeTab === "all" ? "#1c1917" : "#f5f0ea",
            color: activeTab === "all" ? "#fff" : "#57534e",
          }}
        >
          All Orders ({orders.length})
        </button>
      </div>

      {loading ? (
        <p style={{ color: "#666" }}>Loading orders...</p>
      ) : displayedOrders.length === 0 ? (
        <p style={{ color: "#666" }}>
          {activeTab === "active"
            ? "No active order. Delivered orders  See in 'All Orders' ."
            : "No order is comform"}
        </p>
      ) : (
        displayedOrders.map((ord) => {
          const currentStatus = ord.orderStatus || ord.status || STEPS[0];
          const currentIdx = Math.max(0, STEPS.indexOf(currentStatus));

          return (
            <div
              key={ord._id}
              style={{
                border: "1px solid #e7e5e4",
                borderRadius: 10,
                padding: 16,
                marginBottom: 14,
                background: "#fff",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <strong>
                    {ord.orderCode ||
                      `OVC-${String(ord._id || "").slice(-4).toUpperCase()}`}
                  </strong>{" "}
                  <span className="badge-type">{getOrderType(ord)}</span>
                  <p style={{ margin: "6px 0 0", color: "#57534e" }}>
                    {(ord.items || [])
                      .map((it) => `${it.quantity || 1}x ${it.name}`)
                      .join(", ")}
                  </p>
                  {ord.deliveryAddress ? (
                    <small style={{ color: "#78716c" }}>
                      Address: {ord.deliveryAddress}
                    </small>
                  ) : null}
                </div>

                <div style={{ textAlign: "right" }}>
                  <strong>₹{ord.totalAmount || 0}</strong>
                  <div style={{ fontSize: 12, color: "#666" }}>
                    {ord.paymentStatus || "Pending"}
                  </div>
                  <div className="status-pill">{currentStatus}</div>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 8,
                  marginTop: 14,
                  flexWrap: "wrap",
                }}
              >
                {STEPS.map((step, idx) => (
                  <span
                    key={step}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 999,
                      fontSize: 13,
                      fontWeight: 600,
                      background: idx <= currentIdx ? "#ea580c" : "#f5f0ea",
                      color: idx <= currentIdx ? "#fff" : "#57534e",
                    }}
                  >
                    {idx + 1}. {step}
                  </span>
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}



