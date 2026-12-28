import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000";

const getImageSrc = (imgPath) => {
  if (!imgPath) return "";
  if (imgPath.startsWith("http")) return imgPath;
  return `${API_URL}${imgPath.startsWith("/") ? imgPath : `/${imgPath}`}`;
};

const BASES = [
  { name: "Classic Thin Crust", price: 100 },
  { name: "Cheese Burst Base", price: 150 },
];

const SAUCES = [
  { name: "Marinara", price: 30 },
  { name: "Barbecue", price: 40 },
];

const CHEESES = [
  { name: "Mozzarella", price: 50 },
  { name: "Cheddar Blend", price: 65 },
];

const VEGGIES = [
  { name: "Capsicum", price: 25 },
  { name: "Olives", price: 35 },
  { name: "Sweet Corn", price: 30 },
];

const INVENTORY_IMAGES = {
  "thin crust pizza": "/uploads/thin-crust.jpg",
  "cheese burst": "/uploads/cheese-burst.jpg",
  "cheese burst pizza": "/uploads/cheese-burst.jpg",
  "classic hand-tossed": "/uploads/hand-tossed.jpg",
  "classic hand-tossed pizza": "/uploads/hand-tossed.jpg",
  "pan base": "/uploads/pan-base.jpg",
  "pan base pizza": "/uploads/pan-base.jpg",
  "thin crust": "/uploads/thin-crust.jpg",
  "wheat thin crust": "/uploads/wheat-crust.jpg",
  "wheat thin crust pizza": "/uploads/wheat-crust.jpg",
  cheddar: "/uploads/cheddar.jpg",
  "cheddar pizza": "/uploads/cheddar.jpg",
  mozzarella: "/uploads/mozzarella.jpg",
  "mozzarella pizza": "/uploads/mozzarella.jpg",
  parmesan: "/uploads/parmesan.jpg",
  "parmesan pizza": "/uploads/parmesan.jpg",
  barbecue: "/uploads/barbecue.jpg",
  "barbecue pizza": "/uploads/barbecue.jpg",
  "classic marinara": "/uploads/marinara.jpg",
  "classic marinara pizza": "/uploads/marinara.jpg",
  "creamy garlic": "/uploads/garlic-sauce.jpg",
  "creamy garlic pizza": "/uploads/garlic-sauce.jpg",
  pesto: "/uploads/pesto.jpg",
  "pesto pizza": "/uploads/pesto.jpg",
  "spicy arrabbiata": "/uploads/arrabbiata.jpg",
  "spicy arrabbiata pizza": "/uploads/arrabbiata.jpg",
  "black olives": "/uploads/black-olives.jpg",
  "black olives pizza": "/uploads/black-olives.jpg",
  capsicum: "/uploads/capsicum.jpg",
  "capsicum pizza": "/uploads/capsicum.jpg",
  jalapeno: "/uploads/jalapeno.jpg",
  "jalapeno pizza": "/uploads/jalapeno.jpg",
  mushroom: "/uploads/mushroom.jpg",
  "mushroom pizza": "/uploads/mushroom.jpg",
  onion: "/uploads/onion.jpg",
  "onion pizza": "/uploads/onion.jpg",
  "sweet corn": "/uploads/sweet-corn.jpg",
  "sweet corn pizza": "/uploads/sweet-corn.jpg",
};
const NO_IMAGE_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='170'%3E%3Crect width='100%25' height='100%25' fill='%23222'/%3E%3Ctext x='50%25' y='50%25' fill='%23aaa' font-size='16' dominant-baseline='middle' text-anchor='middle'%3ENo Image%3C/text%3E%3C/svg%3E";

const getInventoryImg = (item) => {
  if (item.image) return getImageSrc(item.image);
  const key = (item.name || "").trim().toLowerCase();
  return INVENTORY_IMAGES[key] ? getImageSrc(INVENTORY_IMAGES[key]) : "";
};

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);

    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Home({
  cart: externalCart,
  setCart: externalSetCart,
  showCart: externalShowCart,
  setShowCart: externalSetShowCart,
}) {
  const { token, user, logoutUser } = useAuth();
  const [menu, setMenu] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [localCart, setLocalCart] = useState([]);
  const [localShowCart, setLocalShowCart] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("Bhopal, MP");

  const cart = externalCart ?? localCart;
  const setCart = externalSetCart ?? setLocalCart;
  const showCart = externalShowCart ?? localShowCart;
  const setShowCart = externalSetShowCart ?? setLocalShowCart;

  const cartCount = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  const [base, setBase] = useState(BASES[0]);
  const [sauce, setSauce] = useState(SAUCES[0]);
  const [cheese, setCheese] = useState(CHEESES[0]);
  const [selectedVeggies, setSelectedVeggies] = useState([]);

  const fetchInventory = () => {
    api
      .get("/store/inventory-public")
      .then((res) => setInventoryItems(res.data.items || res.data || []))
      .catch((err) => console.error("Inventory fetch error:", err));
  };

  useEffect(() => {
    api
      .get("/store/menu")
      .then((res) => setMenu(res.data.pizzas || res.data || []))
      .catch((err) => console.error(err));

    fetchInventory();
  }, []);

  // Inventory items + preset menu merge karke Preset Menu banayein
  const presetMenuItems = (() => {
    const map = new Map();

    for (const item of inventoryItems) {
      const key = (item.name || "").trim().toLowerCase();
      if (!key) continue;
      map.set(key, {
        _id: item._id,
        inventoryItemId: item._id,
        name: item.name,
        description: item.description || "",
        price: item.price || 149,
        quantity: item.quantity ?? item.stock ?? 0,
        image: getInventoryImg(item),
        source: "inventory",
      });
    }

    for (const p of menu) {
      const key = (p.name || "").trim().toLowerCase();
      if (!key) continue;
      const existing = map.get(key);
      map.set(key, {
        ...existing,
        ...p,
        inventoryItemId: existing?.inventoryItemId || null,
        quantity: existing ? existing.quantity : p.quantity ?? p.stock ?? 99,
        image: getImageSrc(p.image) || existing?.image || "",
        source: existing ? "inventory" : "menu",
      });
    }

    return Array.from(map.values());
  })();

  const toggleVeggie = (veg) => {
    setSelectedVeggies((prev) =>
      prev.some((v) => v.name === veg.name)
        ? prev.filter((v) => v.name !== veg.name)
        : [...prev, veg]
    );
  };

  const customPrice =
    base.price +
    sauce.price +
    cheese.price +
    selectedVeggies.reduce((sum, v) => sum + v.price, 0);

  const upsertCartItem = (newItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.key === newItem.key);
      if (idx > -1) {
        return prev.map((x, i) =>
          i === idx ? { ...x, quantity: x.quantity + 1 } : x
        );
      }
      return [...prev, { ...newItem, quantity: 1 }];
    });
  };

  const addPresetToCart = (pizza) => {
    const stock = pizza.quantity ?? pizza.stock ?? 99;
    if (stock <= 0) return;

    upsertCartItem({
      key:
        pizza.source === "inventory"
          ? `inv:${pizza.inventoryItemId || pizza._id || pizza.name}`
          : `preset:${pizza._id || pizza.name}`,
      itemId: pizza._id || null,
      inventoryItemId: pizza.inventoryItemId || null,
      source: pizza.source || "menu",
      name: pizza.name,
      price: pizza.price || 149,
    });
  };

  const addCustomToCart = () => {
    const vegNames = selectedVeggies.map((v) => v.name).join(", ");
    const name = `Custom (${base.name}, ${sauce.name}, ${cheese.name}${
      vegNames ? `, ${vegNames}` : ""
    })`;
    upsertCartItem({
      key: `custom:${name}`,
      source: "custom",
      name,
      price: customPrice,
    });
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCartQty = (index, delta) => {
    setCart((prev) =>
      prev
        .map((item, i) =>
          i === index
            ? { ...item, quantity: (Number(item.quantity) || 1) + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const subtotal = cart.reduce(
    (sum, item) =>
      sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0
  );
  const gstAmount = Math.round(subtotal * 0.05);
  const deliveryFee = subtotal > 0 ? 49 : 0;
  const grandTotal = subtotal + gstAmount + deliveryFee;

  const validateOrderPreconditions = () => {
    if (isSubmitting) return false;
    if (!token) {
      alert("Please login first to place an order.");
      return false;
    }
    if (cart.length === 0) {
      alert("Cart is empty.");
      return false;
    }
    if (!deliveryAddress.trim()) {
      alert("Please enter delivery address.");
      return false;
    }
    return true;
  };

  const buildPayloadItems = () =>
    cart.map((item) => ({
      name: item.name,
      price: Number(item.price) || 0,
      quantity: Number(item.quantity) || 1,
      source: item.source || "inventory",
      inventoryItemId: item.inventoryItemId || item._id || null,
      // Backend Order schema ObjectId expect karta hai, isliye string names mat bhejo
      base: null,
      sauce: null,
      cheese: null,
      veggies: [],
    }));

  const handleCheckout = async () => {
    if (!validateOrderPreconditions()) return;

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded || !window.Razorpay) {
      alert(
        "Razorpay checkout script load nahi hua. Ad-blocker off karke check karein ya Direct Confirm Order use karein."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await api.post("/orders/checkout", {
        items: buildPayloadItems(),
        subtotal,
        gstAmount,
        deliveryFee,
        totalAmount: grandTotal,
        deliveryAddress: deliveryAddress.trim(),
      });

      const razorpayOrder = data.razorpayOrder || data.order || data;
      const keyId = data.key || import.meta.env.VITE_RAZORPAY_KEY_ID;

      const options = {
        key: keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || "INR",
        name: "OvenCraft Pizza",
        description: "Pizza Order Payment",
        order_id: razorpayOrder.id,
        handler: async function (response) {
          try {
            await api.post("/orders/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: data.orderId,
            });
            alert("Payment successful & order placed!");
            setCart([]);
            setShowCart(false);
            fetchInventory();
          } catch (verifyErr) {
            alert(
              verifyErr.response?.data?.message ||
                verifyErr.response?.data?.msg ||
                "Payment verification failed"
            );
          }
        },
        prefill: {
          email: user?.email || "",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (resp) {
        alert(resp.error?.description || "Payment failed");
      });
      rzp.open();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          err.response?.data?.msg ||
          "Checkout failed"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmOrder = async () => {
    if (!validateOrderPreconditions()) return;

    setIsSubmitting(true);
    try {
      await api.post("/orders/confirm", {
        items: buildPayloadItems(),
        subtotal,
        gstAmount,
        deliveryFee,
        totalAmount: Number(grandTotal) || 0,
        deliveryAddress: deliveryAddress.trim(),
      });

      setCart([]);
      setShowCart(false);
      fetchInventory();
    } catch (err) {
      console.error(
        "CONFIRM ERROR:",
        err.response?.status,
        err.response?.data || err
      );
      alert(
        `${err.response?.status || ""} ${
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Order confirm karne mein error aaya"
        }`.trim()
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "100%", padding: "24px 32px" }}>
      <div className="page-header menu-header-row">
        <div>
          <h1>Fresh Oven Pizzas</h1>
          <h2 className="section-title" style={{ marginTop: 6 }}>
            Preset Menu
          </h2>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <Link to="/custom-pizza" className="build-custom-btn">
            <svg
              className="build-custom-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3L3 20.5a1 1 0 0 0 1.3 1.3L12 18l7.7 3.8a1 1 0 0 0 1.3-1.3L12 3z" />
              <circle cx="12" cy="12.5" r="1.2" fill="currentColor" stroke="none" />
              <circle cx="9.8" cy="15.8" r="1" fill="currentColor" stroke="none" />
              <circle cx="14.5" cy="15.2" r="1" fill="currentColor" stroke="none" />
            </svg>
            <span>Build Custom Pizza</span>
          </Link>

          {token && (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span>
                {user?.email} ({user?.role})
              </span>
              <button className="secondary" onClick={logoutUser}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="menu-grid">
        {presetMenuItems.map((p) => {
          const stock = p.quantity ?? p.stock ?? 0;
          return (
            <div key={p._id || p.name} className="card pizza-card">
              <div>
                <img
                  src={p.image || NO_IMAGE_SVG}
                  alt={p.name}
                  onError={(e) => {
                    e.currentTarget.src = NO_IMAGE_SVG;
                  }}
                  style={{
                    width: "100%",
                    height: "auto",
                    aspectRatio: "1/ 1",
                    objectFit: "contain",
                    background: "#f5f0ea",
                    borderRadius: 10,
                    marginBottom: 12,
                    display: "block",
                  }}
                />
                <h3>{p.name}</h3>
                {p.description && (
                  <p
                    style={{
                      color: "var(--muted)",
                      fontSize: 14,
                      marginTop: 4,
                    }}
                  >
                    {p.description}
                  </p>
                )}
              </div>
              <div>
                <p className="price-tag" style={{ marginBottom: 10 }}>
                  ₹{p.price || 149}
                </p>
                <button
                  style={{ width: "100%" }}
                  disabled={stock <= 0}
                  onClick={() => addPresetToCart(p)}
                >
                  {stock > 0 ? "Add to Cart" : "Out of Stock"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {showCart && (
        <div className="cart-overlay" onClick={() => setShowCart(false)}>
          <aside className="cart-drawer-v2" onClick={(e) => e.stopPropagation()}>
            <div className="cart-drawer-header">
              <div className="cart-title-wrap">
                <span className="cart-bag-icon">🛍️</span>
                <h2>Your Order ({cartCount})</h2>
              </div>
              <button
                type="button"
                className="cart-close-btn"
                onClick={() => setShowCart(false)}
                aria-label="Close Cart"
              >
                ✕
              </button>
            </div>

            <div className="cart-drawer-items">
              {cart.length === 0 ? (
                <p className="cart-empty-text">
                  Your cart is empty. Add a pizza to get started.
                </p>
              ) : (
                cart.map((item, idx) => (
                  <div key={item.key || idx} className="cart-item-card">
                    <div className="cart-item-top">
                      <div className="cart-item-info">
                        <span className="diet-dot veg" />
                        <div>
                          <h4>{item.name}</h4>
                          <p>10&quot; Woodfired Crust</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="cart-trash-btn"
                        onClick={() => removeFromCart(idx)}
                        aria-label="Remove item"
                      >
                        🗑️
                      </button>
                    </div>

                    <div className="cart-item-bottom">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, -1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <span className="cart-item-price">
                        ₹{(Number(item.price) || 0) * (Number(item.quantity) || 1)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
            <Link
              to="/order-summary"
              className="secondary"
              style={{ display: "block", textAlign: "center", padding: "10px 14px", borderRadius: 10 }}
              onClick={() => setShowCart(false)}
                 >
              Review Order Summary
           </Link>

            {cart.length > 0 && (
              <div className="cart-drawer-footer">
                <input
                  type="text"
                  className="cart-address-input"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Delivery Address"
                />

                <div className="bill-row">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="bill-row">
                  <span>GST (5%)</span>
                  <span>₹{gstAmount}</span>
                </div>
                <div className="bill-row">
                  <span>Delivery Fee</span>
                  <span>₹{deliveryFee}</span>
                </div>

                <div className="bill-total-row">
                  <span>Grand Total</span>
                  <span className="grand-total-val">₹{grandTotal}</span>
                </div>

                <button
                  type="button"
                  className="checkout-cta-btn"
                  disabled={isSubmitting}
                  onClick={handleCheckout}
                >
                  {isSubmitting
                    ? "Processing..."
                    : "Proceed to Checkout (Razorpay)"}
                </button>

                <button
                  type="button"
                  className="secondary"
                  style={{ width: "100%", marginTop: 8 }}
                  disabled={isSubmitting}
                  onClick={handleConfirmOrder}
                >
                  Confirm Order (Test / COD)
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}