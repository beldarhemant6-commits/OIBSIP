import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_API || "http://localhost:5000";
const CART_STORAGE_KEY = "slicecraft_cart_v1";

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

const PIZZA_META = {
  "barbecue pizza": {
    badge: "Hot",
    rating: 4.8,
    desc: "Smoky barbecue glaze, roasted onions, melted mozzarella and charred edges.",
  },
  "black olives pizza": {
    badge: "Fresh",
    rating: 4.7,
    desc: "Tangy black olives layered over house tomato sauce and creamy mozzarella.",
  },
  "capsicum pizza": {
    badge: "Fresh",
    rating: 4.6,
    desc: "Crisp green, red & yellow bell peppers baked on a golden hand-tossed crust.",
  },
  "cheddar pizza": {
    badge: "Bestseller",
    rating: 4.9,
    desc: "Rich aged cheddar blend melted to bubbly perfection with herb-infused oil.",
  },
  "cheese burst pizza": {
    badge: "Bestseller",
    rating: 4.9,
    desc: "Double-layered liquid cheese crust loaded with gooey mozzarella on top.",
  },
  "classic hand-tossed pizza": {
    badge: "Popular",
    rating: 4.7,
    desc: "Airy, soft hand-tossed dough topped with signature marinara and fresh cheese.",
  },
  "classic marinara pizza": {
    badge: "Fresh",
    rating: 4.6,
    desc: "Classic San Marzano style tomato sauce, garlic, basil & melted mozzarella.",
  },
  "creamy garlic pizza": {
    badge: "Chef Special",
    rating: 4.8,
    desc: "Velvety roasted garlic white sauce finished with oregano and golden cheese.",
  },
  "jalapeno pizza": {
    badge: "Spicy",
    rating: 4.8,
    desc: "Fiery pickled jalapenos paired with zesty sauce and bubbling mozzarella.",
  },
  "mozzarella pizza": {
    badge: "Bestseller",
    rating: 4.8,
    desc: "Generous stretch of pure fresh mozzarella baked hot in a woodfired oven.",
  },
  "mushroom pizza": {
    badge: "Artisanal",
    rating: 4.7,
    desc: "Sauteed earthy mushrooms with garlic butter and melted cheese.",
  },
  "onion pizza": {
    badge: "Fresh",
    rating: 4.6,
    desc: "Sweet caramelized and crisp red onions over tangy house pizza sauce.",
  },
  "pan base pizza": {
    badge: "Hot",
    rating: 4.7,
    desc: "Thick, crispy-bottomed pan crust loaded with sauce and golden cheese.",
  },
  "parmesan pizza": {
    badge: "Chef Special",
    rating: 4.8,
    desc: "Savory aged parmesan shavings melted over a crisp woodfired base.",
  },
  "pesto pizza": {
    badge: "Fresh",
    rating: 4.8,
    desc: "Fragrant basil pesto base topped with roasted garlic oil and mozzarella.",
  },
  "spicy arrabbiata pizza": {
    badge: "Spicy",
    rating: 4.9,
    desc: "Bold chili-garlic arrabbiata sauce with spicy flakes and creamy cheese.",
  },
  "sweet corn pizza": {
    badge: "Popular",
    rating: 4.7,
    desc: "Juicy golden sweet corn tossed with mild spices and extra mozzarella.",
  },
  "thin crust pizza": {
    badge: "Hot",
    rating: 4.8,
    desc: "Ultra-crisp thin crust baked at high heat for a light, crunchy bite.",
  },
  "wheat thin crust pizza": {
    badge: "Fresh",
    rating: 4.7,
    desc: "Wholesome whole-wheat thin crust topped with rich sauce and fresh cheese.",
  },
};

const DEFAULT_BADGES = [
  "Hot",
  "Fresh",
  "Spicy",
  "Bestseller",
  "Popular",
  "Chef Special",
];

const NO_IMAGE_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='170'%3E%3Crect width='100%25' height='100%25' fill='%23222'/%3E%3Ctext x='50%25' y='50%25' fill='%23aaa' font-size='16' dominant-baseline='middle' text-anchor='middle'%3ENo Image%3C/text%3E%3C/svg%3E";

const getInventoryImg = (item) => {
  if (item.image) return getImageSrc(item.image);
  const key = (item.name || "").trim().toLowerCase();
  return INVENTORY_IMAGES[key] ? getImageSrc(INVENTORY_IMAGES[key]) : "";
};

const getItemMeta = (item, index) => {
  const key = (item.name || "").trim().toLowerCase();
  const preset = PIZZA_META[key] || {};

  return {
    badge:
      item.badge || preset.badge || DEFAULT_BADGES[index % DEFAULT_BADGES.length],
    rating:
      Number(item.rating) ||
      preset.rating ||
      Number((4.6 + ((index * 7) % 4) * 0.1).toFixed(1)),
    description:
      item.description ||
      preset.desc ||
      "Hand-stretched woodfired crust, rich house sauce, and fresh melted mozzarella.",
  };
};

export default function Home({
  cart: externalCart,
  setCart: externalSetCart,
  showCart: externalShowCart,
  setShowCart: externalSetShowCart,
}) {
  const { token, user } = useAuth();
  const [menu, setMenu] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [localCart, setLocalCart] = useState([]);
  const [localShowCart, setLocalShowCart] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [simPayOpen, setSimPayOpen] = useState(false);
  const [checkoutSession, setCheckoutSession] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState(() => {
    try {
      return localStorage.getItem("deliveryAddress") || "Bhopal, MP";
    } catch {
      return "Bhopal, MP";
    }
  });

  const cart = externalCart ?? localCart;
  const setCart = externalSetCart ?? setLocalCart;
  const showCart = externalShowCart ?? localShowCart;
  const setShowCart = externalSetShowCart ?? setLocalShowCart;

  const cartCount = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  const [base] = useState(BASES[0]);
  const [sauce] = useState(SAUCES[0]);
  const [cheese] = useState(CHEESES[0]);
  const [selectedVeggies] = useState([]);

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

  const presetMenuItems = useMemo(() => {
    const map = new Map();

    for (const item of inventoryItems) {
      const key = (item.name || "").trim().toLowerCase();
      if (!key) continue;
      map.set(key, {
        _id: item._id,
        inventoryItemId: item._id,
        name: item.name,
        description: item.description || "",
        rating: item.rating,
        badge: item.badge,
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
  }, [inventoryItems, menu]);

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
    if (isSubmitting || isVerifyingPayment) return false;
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
      source: item.source || (item.isCustom ? "custom" : "inventory"),
      isCustom: Boolean(item.isCustom),
      customConfig: item.isCustom
        ? {
            size: item.size || item.customConfig?.size || '10"',
            base: item.base || item.customConfig?.base || "",
            sauce: item.sauce || item.customConfig?.sauce || "",
            cheese: item.cheese || item.customConfig?.cheese || "",
            veggies: item.veggies || item.customConfig?.veggies || [],
          }
        : undefined,
      inventoryItemId: item.isCustom ? null : item.inventoryItemId || item._id || null,
      base: null,
      sauce: null,
      cheese: null,
      veggies: [],
    }));

  const handleCheckout = async () => {
    if (!validateOrderPreconditions()) return;

    setIsSubmitting(true);
    try {
      const { data } = await api.post("/orders/checkout", {
        items: buildPayloadItems(),
        subtotal,
        gstAmount,
        deliveryFee,
        totalAmount: grandTotal,
        deliveryAddress: deliveryAddress.trim(),
        simulated: true,
      });

      const razorpayOrder = data.razorpayOrder || data.order || data;
      setCheckoutSession({
        orderId: data.orderId,
        razorpayOrderId: razorpayOrder.id || `order_demo_${Date.now()}`,
        amount: grandTotal,
      });
      setShowCart(false);
      setSimPayOpen(true);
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

  const handleSimulatePaymentSuccess = async () => {
    if (!checkoutSession || isVerifyingPayment) return;

    setIsVerifyingPayment(true);
    try {
      const { data } = await api.post("/orders/verify", {
        orderId: checkoutSession.orderId,
        razorpay_order_id: checkoutSession.razorpayOrderId,
        razorpay_payment_id: `pay_demo_${Date.now()}`,
        razorpay_signature: `sig_demo_${Date.now()}`,
        simulated: true,
      });

      setSimPayOpen(false);
      setConfirmedOrder({
        orderId: data.orderId || checkoutSession.orderId,
        amountPaid: data.totalAmount ?? checkoutSession.amount,
        eta: "28–35 mins",
      });
      setCheckoutSession(null);
      setCart([]);
      localStorage.removeItem(CART_STORAGE_KEY);
      fetchInventory();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          err.response?.data?.msg ||
          "Payment verification failed"
      );
    } finally {
      setIsVerifyingPayment(false);
    }
  };

  const handleConfirmOrder = async () => {
    if (!validateOrderPreconditions()) return;

    setIsSubmitting(true);
    try {
      const { data } = await api.post("/orders/confirm", {
        items: buildPayloadItems(),
        subtotal,
        gstAmount,
        deliveryFee,
        totalAmount: Number(grandTotal) || 0,
        deliveryAddress: deliveryAddress.trim(),
      });

      setCart([]);
      localStorage.removeItem(CART_STORAGE_KEY);
      setShowCart(false);
      setConfirmedOrder({
        orderId: data.orderId || data.order?._id || `SC-${Date.now().toString().slice(-4)}`,
        amountPaid: data.order?.totalAmount ?? grandTotal,
        eta: "28–35 mins",
      });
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
          "Order not placed"
        }`.trim()
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "100%", padding: "12px 20px 40px" }}>
      <section className="hero-banner">
        <div className="hero-content">
          <div className="hero-pill">
            <span>🔥</span>
            <span>Woodfired at 485°C • Delivered Hot in 30 Mins</span>
          </div>

          <h1 className="hero-title">
            Fresh Oven <span>Pizzas</span>
          </h1>

          <p className="hero-subtitle">
            Hand-stretched crusts, rich tomato sauce, and artisanal toppings baked fresh to order.
            Pick a signature pie below or build your own masterpiece (starting from ₹{customPrice}).
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="hero-btn-primary"
              onClick={() => {
                document
                  .getElementById("preset-menu-section")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Order Now →
            </button>

            <Link to="/custom-pizza" className="hero-btn-secondary">
              <span>🍕</span>
              <span>Craft Your Slice</span>
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-pizza-ring">
            <div className="hero-pizza-disk">
              <span className="hero-topping t1" />
              <span className="hero-topping t2" />
              <span className="hero-topping t3" />
              <span className="hero-topping t4" />
              <span className="hero-leaf l1" />
              <span className="hero-leaf l2" />
              <span className="hero-leaf l3" />
            </div>
          </div>

          <div className="hero-rating-card">
            <span className="star">★</span>
            <strong>4.9</strong>
            
          </div>
        </div>
      </section>

      <section id="preset-menu-section" className="preset-section">
        <h2 className="preset-menu-title">Preset Menu</h2>

        <div className="menu-grid-v2">
          {presetMenuItems.map((p, index) => {
            const stock = p.quantity ?? p.stock ?? 0;
            const { badge, rating, description } = getItemMeta(p, index);

            return (
              <article key={p._id || p.name} className="pizza-card-v2">
                <div className="pizza-media-box">
                  <span className="pizza-badge-pill">{badge}</span>
                  <span className="pizza-rating-pill">
                    <span className="star">★</span> {rating.toFixed(1)}
                  </span>

                  <img
                    src={p.image || NO_IMAGE_SVG}
                    alt={p.name}
                    onError={(e) => {
                      e.currentTarget.src = NO_IMAGE_SVG;
                    }}
                    className="pizza-real-img"
                    loading="lazy"
                  />
                </div>

                <div className="pizza-card-body">
                  <h3>{p.name}</h3>
                  <p className="pizza-desc">{description}</p>

                  <div className="pizza-footer-row">
                    <div className="price-block">
                      <small>Price</small>
                      <strong>₹{p.price || 149}</strong>
                    </div>

                    <button
                      type="button"
                      className="add-cart-pill-btn"
                      disabled={stock <= 0}
                      onClick={() => addPresetToCart(p)}
                    >
                      {stock > 0 ? "+ Add to Cart" : "Out of Stock"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* {showCart && (
        <div className="cart-overlay" onClick={() => setShowCart(false)}>
          <aside className="cart-drawer-v2" onClick={(e) => e.stopPropagation()}> */}
          {showCart && user?.role !== "admin" && (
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
              style={{
                display: "block",
                textAlign: "center",
                padding: "10px 14px",
                borderRadius: 10,
              }}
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

              
              </div>
            )}
          </aside>
        </div>
      )}

      {simPayOpen && checkoutSession && (
        <div
          className="sim-modal-backdrop"
          onClick={() => !isVerifyingPayment && setSimPayOpen(false)}
        >
          <div className="sim-razorpay-card" onClick={(e) => e.stopPropagation()}>
            <div className="sim-rzp-header">
              <div>
                <span className="sim-rzp-badge">R</span>
                <div>
                  <strong>SliceCraft Pizza</strong>
                  <small>Razorpay Trusted Business (Demo)</small>
                </div>
              </div>
              <div className="sim-rzp-amount">
                <small>Payable</small>
                <strong>₹{checkoutSession.amount}</strong>
              </div>
            </div>

            <div className="sim-rzp-body">
              <div className="sim-rzp-note">
                <span>🛡️</span>
                <span>
                  This is a simulated payment modal for UI/UX testing. No real
                  money is charged.
                </span>
              </div>

              <button
                type="button"
                className="sim-rzp-success-btn"
                disabled={isVerifyingPayment}
                onClick={handleSimulatePaymentSuccess}
              >
                {isVerifyingPayment ? (
                  <span className="sim-verify-row">
                    <span className="sim-spinner" />
                    <span>Verifying Payment...</span>
                  </span>
                ) : (
                  "Simulate Payment Success"
                )}
              </button>

              <button
                type="button"
                className="sim-rzp-cancel-btn"
                disabled={isVerifyingPayment}
                onClick={() => setSimPayOpen(false)}
              >
                Cancel &amp; Return to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmedOrder && (
        <div className="sim-modal-backdrop" onClick={() => setConfirmedOrder(null)}>
          <div className="order-confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="order-confirm-check">✓</div>
            <h2>Order Confirmed!</h2>
            <p>Your woodfired pizza is now in the oven queue.</p>

            <div className="order-confirm-box">
              <div>
                <span>Order ID</span>
                <strong className="order-id-val">{confirmedOrder.orderId}</strong>
              </div>
              <div>
                <span>Amount Paid</span>
                <strong>₹{confirmedOrder.amountPaid}</strong>
              </div>
              <div>
                <span>Estimated Delivery</span>
                <strong>{confirmedOrder.eta}</strong>
              </div>
            </div>

            <Link
              to={user?.role === "admin" ? "/admin" : "/my-orders"}
              className="order-confirm-cta"
              onClick={() => setConfirmedOrder(null)}
            >
              {user?.role === "admin"
                ? "Track in Admin Dashboard"
                : "View My Orders"}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}