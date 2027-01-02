// import { useState } from "react";
// import { useNavigate } from "react-router-dom";

// const BASES = [
//   { id: "classic", name: "Classic Hand-Tossed", desc: "Soft airy crust, golden edges", price: 120, stock: 18, color: "#e5b887" },
//   { id: "thin", name: "Thin & Crispy", desc: "Light crunch, stone-baked", price: 130, stock: 14, color: "#d8a56d" },
//   { id: "cheese-burst", name: "Cheese Burst", desc: "Molten cheese stuffed crust", price: 180, stock: 6, color: "#e8bd7a" },
//   { id: "whole-wheat", name: "Whole Wheat", desc: "100% atta, hearty & nutty", price: 140, stock: 11, color: "#c29263" },
//   { id: "sourdough", name: "Artisan Sourdough", desc: "48-hr fermented tangy dough", price: 160, stock: 4, color: "#d5a270" },
// ];

// const SAUCES = [
//   { id: "san-marzano", name: "San Marzano Tomato", desc: "Sweet roasted Italian tomatoes", price: 40, stock: 24, color: "#d94b2b" },
//   { id: "peri-peri", name: "Spicy Peri-Peri", desc: "Fiery bird-eye chili kick", price: 55, stock: 3, color: "#b92b27" },
//   { id: "pesto", name: "Basil Pesto", desc: "Fresh basil, pine nuts & olive oil", price: 65, stock: 14, color: "#4d7c2b" },
//   { id: "alfredo", name: "Garlic Alfredo", desc: "Velvety roasted garlic cream", price: 60, stock: 9, color: "#efe8d8" },
//   { id: "bbq", name: "Smoky BBQ", desc: "Tangy hickory glazed sauce", price: 50, stock: 12, color: "#6b3226" },
// ];

// const CHEESES = [
//   { id: "mozzarella", name: "Fresh Mozzarella", desc: "Classic stretchy melt", price: 50, stock: 20, color: "#fff6d6" },
//   { id: "cheddar", name: "Aged Cheddar", desc: "Sharp & golden finish", price: 60, stock: 10, color: "#f5d061" },
//   { id: "parmesan", name: "Parmesan Dust", desc: "Nutty savory richness", price: 70, stock: 8, color: "#f2e7c9" },
// ];

// const TOPPINGS = [
//   { id: "olives", name: "Black Olives", desc: "Briny sliced olives", price: 35, stock: 22, color: "#2d2d2d" },
//   { id: "capsicum", name: "Capsicum", desc: "Crisp green bell peppers", price: 30, stock: 19, color: "#3d8c40" },
//   { id: "jalapeno", name: "Jalapeños", desc: "Pickled spicy kick", price: 35, stock: 15, color: "#5c7a29" },
//   { id: "corn", name: "Sweet Corn", desc: "Juicy golden kernels", price: 30, stock: 25, color: "#f4c430" },
//   { id: "paneer", name: "Tandoori Paneer", desc: "Char-grilled spiced cubes", price: 60, stock: 7, color: "#d97736" },
// ];

// const STEPS = [
//   { key: "base", title: "Step 1: Choose your Base", subtitle: "Select one option to continue", items: BASES, multi: false },
//   { key: "sauce", title: "Step 2: Choose your Sauce", subtitle: "Select one option to continue", items: SAUCES, multi: false },
//   { key: "cheese", title: "Step 3: Choose your Cheese", subtitle: "Select one option to continue", items: CHEESES, multi: false },
//   { key: "toppings", title: "Step 4: Pick your Toppings", subtitle: "Choose as many as you like", items: TOPPINGS, multi: true },
// ];

// export default function CustomPizza({ cart, setCart, setShowCart }) {
//   const navigate = useNavigate();
//   const [step, setStep] = useState(0);
//   const [selected, setSelected] = useState({
//     base: BASES[0],
//     sauce: SAUCES[0],
//     cheese: CHEESES[0],
//     toppings: [],
//   });

//   const current = STEPS[step];

//   const handleSelect = (item) => {
//     if (current.multi) {
//       setSelected((prev) => {
//         const exists = prev.toppings.some((t) => t.id === item.id);
//         return {
//           ...prev,
//           toppings: exists
//             ? prev.toppings.filter((t) => t.id !== item.id)
//             : [...prev.toppings, item],
//         };
//       });
//     } else {
//       setSelected((prev) => ({ ...prev, [current.key]: item }));
//     }
//   };

//   const isSelected = (item) =>
//     current.multi
//       ? selected.toppings.some((t) => t.id === item.id)
//       : selected[current.key]?.id === item.id;

//   const totalPrice =
//     (selected.base?.price || 0) +
//     (selected.sauce?.price || 0) +
//     (selected.cheese?.price || 0) +
//     selected.toppings.reduce((sum, t) => sum + t.price, 0);

//   const handleAddToCart = () => {
//     const vegNames = selected.toppings.map((t) => t.name).join(", ");
//     const name = `Custom (${selected.base.name}, ${selected.sauce.name}, ${selected.cheese.name}${
//       vegNames ? `, ${vegNames}` : ""
//     })`;
//     const key = `custom:${name}`;

//     const newItem = {
//       key,
//       source: "custom",
//       name,
//       price: totalPrice,
//       quantity: 1,
//       base: selected.base.name,
//       sauce: selected.sauce.name,
//       cheese: selected.cheese.name,
//       veggies: selected.toppings.map((t) => t.name),
//     };

//     if (typeof setCart === "function") {
//       setCart((prev = []) => {
//         const idx = prev.findIndex((x) => x.key === key);
//         if (idx > -1) {
//           return prev.map((x, i) =>
//             i === idx ? { ...x, quantity: (Number(x.quantity) || 1) + 1 } : x
//           );
//         }
//         return [...prev, newItem];
//       });
//     } else {
//       const saved = JSON.parse(localStorage.getItem("slicecraft_cart_v1") || "[]");
//       const idx = saved.findIndex((x) => x.key === key);
//       if (idx > -1) {
//         saved[idx].quantity = (Number(saved[idx].quantity) || 1) + 1;
//       } else {
//         saved.push(newItem);
//       }
//       localStorage.setItem("slicecraft_cart_v1", JSON.stringify(saved));
//     }

//     if (typeof setShowCart === "function") {
//       setShowCart(true);
//     }
//     navigate("/");
//   };

//   return (
//     <div className="builder-page">
//       <div className="builder-topbar">
//         <button className="builder-pill" onClick={() => navigate("/")}>
//           ← Storefront
//         </button>
//         <div className="builder-pill active">Custom Builder</div>
//       </div>

//       <div className="builder-grid">
//         <div className="builder-preview-card">
//           <div className="preview-header">
//             <span className="preview-label">LIVE WOODFIRED PREVIEW</span>
//             <span className="veg-badge">Veg</span>
//           </div>

//           <div className="pizza-stage">
//             <svg viewBox="0 0 260 260" className="pizza-svg">
//               <circle cx="130" cy="130" r="112" fill={selected.base?.color} stroke="#c48a4f" strokeWidth="8" />
//               <circle cx="130" cy="130" r="92" fill={selected.sauce?.color} />
//               <circle cx="130" cy="130" r="82" fill={selected.cheese?.color} opacity="0.82" />
//               {selected.toppings.map((t, idx) =>
//                 [0, 1, 2, 3, 4].map((n) => {
//                   const angle = ((idx * 37 + n * 72) * Math.PI) / 180;
//                   const dist = 28 + ((idx + n) % 3) * 20;
//                   return (
//                     <circle
//                       key={`${t.id}-${n}`}
//                       cx={130 + Math.cos(angle) * dist}
//                       cy={130 + Math.sin(angle) * dist}
//                       r="7"
//                       fill={t.color}
//                     />
//                   );
//                 })
//               )}
//             </svg>
//           </div>

//           <div className="preview-summary">
//             <div>
//               <small>Base</small>
//               <strong>{selected.base?.name}</strong>
//             </div>
//             <div>
//               <small>Sauce</small>
//               <strong>{selected.sauce?.name}</strong>
//             </div>
//             <div>
//               <small>Total</small>
//               <strong>₹{totalPrice}</strong>
//             </div>
//           </div>
//         </div>

//         <div className="builder-options-panel">
//           <h2>{current.title}</h2>
//           <p className="builder-subtitle">{current.subtitle}</p>

//           <div className="options-grid">
//             {current.items.map((item) => {
//               const active = isSelected(item);
//               const lowStock = item.stock <= 5;
//               return (
//                 <button
//                   type="button"
//                   key={item.id}
//                   onClick={() => handleSelect(item)}
//                   className={`option-card ${active ? "selected" : ""}`}
//                 >
//                   <div className="option-top">
//                     <span className="option-dot" style={{ background: item.color }} />
//                     <div className="option-info">
//                       <strong>{item.name}</strong>
//                       <span>{item.desc}</span>
//                     </div>
//                     <div className="option-price">₹{item.price}</div>
//                   </div>
//                   <div className={`stock-tag ${lowStock ? "low" : ""}`}>
//                     {lowStock ? `Low Stock: ${item.stock} left` : `${item.stock} left`}
//                   </div>
//                 </button>
//               );
//             })}
//           </div>

//           <div className="builder-actions">
//             <button
//               className="nav-btn secondary"
//               disabled={step === 0}
//               onClick={() => setStep((s) => s - 1)}
//             >
//               ← Previous
//             </button>

//             {step < STEPS.length - 1 ? (
//               <button className="nav-btn primary" onClick={() => setStep((s) => s + 1)}>
//                 Next →
//               </button>
//             ) : (
//               <button className="nav-btn primary" onClick={handleAddToCart}>
//                 Add to Cart • ₹{totalPrice}
//               </button>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const CATEGORY_COLORS = {
  base: ["#e5b887", "#d8a56d", "#e8bd7a", "#c29263", "#d5a270", "#c9a962", "#d4b57a"],
  sauce: ["#d94b2b", "#b92b27", "#4d7c2b", "#efe8d8", "#6b3226", "#c45a2a", "#8f5c2e"],
  cheese: ["#fff6d6", "#f5d061", "#f2e7c9", "#faf0d8", "#f7e6b8", "#fff9e6", "#fdf5d0"],
  vegetable: ["#2d2d2d", "#3d8c40", "#5c7a29", "#f4c430", "#d97736", "#4a7c2e", "#8b6b2e"],
};

function assignColors(items, category) {
  const colors = CATEGORY_COLORS[category] || ["#888"];
  return items.map((item, idx) => ({
    ...item,
    id: item._id || item.name,
    color: item.color || colors[idx % colors.length],
    stock: item.quantity ?? item.stock ?? 0,
    desc: item.description || "",
  }));
}

export default function CustomPizza({ cart, setCart, setShowCart }) {
  const navigate = useNavigate();
  const [bases, setBases] = useState([]);
  const [sauces, setSauces] = useState([]);
  const [cheeses, setCheeses] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState({
    base: null,
    sauce: null,
    cheese: null,
    toppings: [],
  });

  useEffect(() => {
    api
      .get("/store/inventory-public")
      .then((res) => {
        const items = res.data.items || res.data || [];
        setBases(assignColors(items.filter((i) => i.category === "base"), "base"));
        setSauces(assignColors(items.filter((i) => i.category === "sauce"), "sauce"));
        setCheeses(assignColors(items.filter((i) => i.category === "cheese"), "cheese"));
        setToppings(assignColors(items.filter((i) => i.category === "vegetable"), "vegetable"));
      })
      .catch((err) => console.error("Inventory fetch error:", err))
      .finally(() => setLoading(false));
  }, []);

  const STEPS = [
    { key: "base", title: "Step 1: Choose your Base", subtitle: "Select one option to continue", items: bases, multi: false },
    { key: "sauce", title: "Step 2: Choose your Sauce", subtitle: "Select one option to continue", items: sauces, multi: false },
    { key: "cheese", title: "Step 3: Choose your Cheese", subtitle: "Select one option to continue", items: cheeses, multi: false },
    { key: "toppings", title: "Step 4: Pick your Toppings", subtitle: "Choose as many as you like", items: toppings, multi: true },
  ];

  const current = STEPS[step];

  // Auto-select first item of each step when loaded
  useEffect(() => {
    if (current.items.length > 0 && !selected[current.key]) {
      setSelected((prev) => ({ ...prev, [current.key]: current.items[0] }));
    }
  }, [current.items, current.key, selected]);

  const handleSelect = (item) => {
    if (current.multi) {
      setSelected((prev) => {
        const exists = prev.toppings.some((t) => t.id === item.id);
        return {
          ...prev,
          toppings: exists
            ? prev.toppings.filter((t) => t.id !== item.id)
            : [...prev.toppings, item],
        };
      });
    } else {
      setSelected((prev) => ({ ...prev, [current.key]: item }));
    }
  };

  const isSelected = (item) =>
    current.multi
      ? selected.toppings.some((t) => t.id === item.id)
      : selected[current.key]?.id === item.id;

  const totalPrice =
    (selected.base?.price || 0) +
    (selected.sauce?.price || 0) +
    (selected.cheese?.price || 0) +
    selected.toppings.reduce((sum, t) => sum + t.price, 0);

  const handleAddToCart = () => {
    if (!selected.base || !selected.sauce || !selected.cheese) {
      alert("Please complete all steps");
      return;
    }
    const vegNames = selected.toppings.map((t) => t.name).join(", ");
    const name = `Custom (${selected.base.name}, ${selected.sauce.name}, ${selected.cheese.name}${
      vegNames ? `, ${vegNames}` : ""
    })`;
    const key = `custom:${name}`;

    const newItem = {
      key,
      source: "custom",
      name,
      price: totalPrice,
      quantity: 1,
      base: selected.base.name,
      sauce: selected.sauce.name,
      cheese: selected.cheese.name,
      veggies: selected.toppings.map((t) => t.name),
    };

    if (typeof setCart === "function") {
      setCart((prev = []) => {
        const idx = prev.findIndex((x) => x.key === key);
        if (idx > -1) {
          return prev.map((x, i) =>
            i === idx ? { ...x, quantity: (Number(x.quantity) || 1) + 1 } : x
          );
        }
        return [...prev, newItem];
      });
    } else {
      const saved = JSON.parse(localStorage.getItem("slicecraft_cart_v1") || "[]");
      const idx = saved.findIndex((x) => x.key === key);
      if (idx > -1) {
        saved[idx].quantity = (Number(saved[idx].quantity) || 1) + 1;
      } else {
        saved.push(newItem);
      }
      localStorage.setItem("slicecraft_cart_v1", JSON.stringify(saved));
    }

    if (typeof setShowCart === "function") {
      setShowCart(true);
    }
    navigate("/");
  };

  if (loading) {
    return (
      <div className="builder-page">
        <div className="builder-topbar">
          <button className="builder-pill" onClick={() => navigate("/")}>
            ← Storefront
          </button>
          <div className="builder-pill active">Custom Builder</div>
        </div>
        <div style={{ padding: 40, textAlign: "center" }}>Loading ingredients...</div>
      </div>
    );
  }

  return (
    <div className="builder-page">
      <div className="builder-topbar">
        <button className="builder-pill" onClick={() => navigate("/")}>
          ← Storefront
        </button>
        <div className="builder-pill active">Custom Builder</div>
      </div>

      <div className="builder-grid">
        <div className="builder-preview-card">
          <div className="preview-header">
            <span className="preview-label">LIVE WOODFIRED PREVIEW</span>
            <span className="veg-badge">Veg</span>
          </div>

          <div className="pizza-stage">
            <svg viewBox="0 0 260 260" className="pizza-svg">
              <circle cx="130" cy="130" r="112" fill={selected.base?.color || "#e5b887"} stroke="#c48a4f" strokeWidth="8" />
              <circle cx="130" cy="130" r="92" fill={selected.sauce?.color || "#d94b2b"} />
              <circle cx="130" cy="130" r="82" fill={selected.cheese?.color || "#fff6d6"} opacity="0.82" />
              {selected.toppings.map((t, idx) =>
                [0, 1, 2, 3, 4].map((n) => {
                  const angle = ((idx * 37 + n * 72) * Math.PI) / 180;
                  const dist = 28 + ((idx + n) % 3) * 20;
                  return (
                    <circle
                      key={`${t.id}-${n}`}
                      cx={130 + Math.cos(angle) * dist}
                      cy={130 + Math.sin(angle) * dist}
                      r="7"
                      fill={t.color}
                    />
                  );
                })
              )}
            </svg>
          </div>

          <div className="preview-summary">
            <div>
              <small>Base</small>
              <strong>{selected.base?.name || "—"}</strong>
            </div>
            <div>
              <small>Sauce</small>
              <strong>{selected.sauce?.name || "—"}</strong>
            </div>
            <div>
              <small>Total</small>
              <strong>₹{totalPrice}</strong>
            </div>
          </div>
        </div>

        <div className="builder-options-panel">
          <h2>{current.title}</h2>
          <p className="builder-subtitle">{current.subtitle}</p>

          <div className="options-grid">
            {current.items.map((item) => {
              const active = isSelected(item);
              const lowStock = item.stock <= 5;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className={`option-card ${active ? "selected" : ""}`}
                >
                  <div className="option-top">
                    <span className="option-dot" style={{ background: item.color }} />
                    <div className="option-info">
                      <strong>{item.name}</strong>
                      <span>{item.desc}</span>
                    </div>
                    <div className="option-price">₹{item.price}</div>
                  </div>
                  <div className={`stock-tag ${lowStock ? "low" : ""}`}>
                    {lowStock ? `Low Stock: ${item.stock} left` : `${item.stock} left`}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="builder-actions">
            <button
              className="nav-btn secondary"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
            >
              ← Previous
            </button>

            {step < STEPS.length - 1 ? (
              <button className="nav-btn primary" onClick={() => setStep((s) => s + 1)}>
                Next →
              </button>
            ) : (
              <button className="nav-btn primary" onClick={handleAddToCart}>
                Add to Cart • ₹{totalPrice}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}