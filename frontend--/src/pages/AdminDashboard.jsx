// import { useEffect, useState } from "react";
// import api from "../api/axios";

// const STATUSES = [
//   "Preparing",
//   "In the Kitchen",
//   "Sent to Delivery",
//   "Delivered",
// ];

// const formatTimeAgo = (dateVal) => {
//   if (!dateVal) return "Just now";
//   const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateVal).getTime()) / 1000));
//   if (diffSec < 60) return "Just now";
//   const mins = Math.floor(diffSec / 60);
//   if (mins < 60) return `${mins} min${mins > 1 ? "s" : ""} ago`;
//   const hrs = Math.floor(mins / 60);
//   return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
// };

// const getOrderType = (ord) => {
//   if (ord.orderType) return String(ord.orderType).toUpperCase();
//   const hasCustom = (ord.items || []).some(
//     (it) =>
//       it.source === "custom" ||
//       String(it.name || "").toLowerCase().startsWith("custom")
//   );
//   return hasCustom ? "CUSTOM" : "PRESET";
// };

// export default function AdminDashboard() {
//   const [menuPizzas, setMenuPizzas] = useState([]);
//   const [inventory, setInventory] = useState([]);
//   const [orders, setOrders] = useState([]);
//   const [refillQty, setRefillQty] = useState({});
//   const [savingOrderId, setSavingOrderId] = useState(null);

//   const [pizzaName, setPizzaName] = useState("");
//   const [pizzaDesc, setPizzaDesc] = useState("");
//   const [pizzaPrice, setPizzaPrice] = useState("");
//   const [pizzaPhoto, setPizzaPhoto] = useState(null);
//   const [uploading, setUploading] = useState(false);

//   const loadData = async () => {
//     const [menuRes, invRes, ordRes] = await Promise.all([
//       api.get("/store/menu"),
//       api.get("/store/inventory"),
//       api.get("/orders"),
//     ]);

//     const menuData = Array.isArray(menuRes.data)
//       ? menuRes.data
//       : menuRes.data.data ||
//         menuRes.data.pizzas ||
//         menuRes.data.menu ||
//         menuRes.data.items ||
//         [];

//     setMenuPizzas(menuData);
//     setInventory(invRes.data.items || invRes.data || []);
//     setOrders(ordRes.data.orders || ordRes.data || []);
//   };

//   useEffect(() => {
//     loadData().catch((err) => console.error(err));
//     const timer = setInterval(() => {
//       loadData().catch((err) => console.error(err));
//     }, 7000);
//     return () => clearInterval(timer);
//   }, []);

//   const handleStockUpdate = async (id, currentQty) => {
//     const addAmt = Number(refillQty[id] || 0);
//     const updatedQuantity = currentQty + addAmt;
//     await api.put(`/store/inventory/${id}`, { quantity: updatedQuantity });
//     setRefillQty((prev) => ({ ...prev, [id]: "" }));
//     loadData();
//   };

//   const handleStatusChange = async (orderId, orderStatus) => {
//     setSavingOrderId(orderId);
//     try {
//       await api.patch(`/orders/${orderId}/status`, { orderStatus });
//       setOrders((prev) =>
//         prev.map((o) => (o._id === orderId ? { ...o, orderStatus } : o))
//       );
//       await loadData();
//     } catch (err) {
//       alert(
//         err.response?.data?.message ||
//           err.response?.data?.msg ||
//           "Status update nahi ho paya"
//       );
//     } finally {
//       setSavingOrderId(null);
//     }
//   };

//   const handleDeletePizza = async (pizzaId) => {
//     try {
//       await api.delete(`/store/menu/${pizzaId}`);
//       setMenuPizzas((prev) => prev.filter((item) => item._id !== pizzaId));
//     } catch (error) {
//       console.error("Delete failed:", error);
//       alert(error.response?.data?.message || "Pizza delete nahi ho paya");
//     }
//   };

//   const handleCreatePizza = async (e) => {
//     e.preventDefault();
//     try {
//       setUploading(true);
//       const formData = new FormData();
//       formData.append("name", pizzaName);
//       formData.append("description", pizzaDesc);
//       formData.append("price", pizzaPrice);
//       if (pizzaPhoto) {
//         formData.append("image", pizzaPhoto);
//       }
//       await api.post("/store/menu", formData);

//       alert("Pizza photo ke saath add ho gaya!");
//       setPizzaName("");
//       setPizzaDesc("");
//       setPizzaPrice("");
//       setPizzaPhoto(null);
//       e.target.reset();
//       await loadData();
//     } catch (err) {
//       alert(
//         err.response?.data?.message ||
//           err.response?.data?.msg ||
//           "Pizza add nahi ho paya"
//       );
//     } finally {
//       setUploading(false);
//     }
//   };

//   const totalRevenue = orders.reduce(
//     (sum, o) => sum + (Number(o.totalAmount) || 0),
//     0
//   );
//   const lowStockCount = inventory.filter(
//     (item) => (Number(item.quantity) || 0) <= (Number(item.threshold) || 0)
//   ).length;
//   const pendingDispatch = orders.filter(
//     (o) => (o.orderStatus || "Preparing") !== "Delivered"
//   ).length;

//   return (
//     <div style={{ padding: 24, maxWidth: 1120, margin: "0 auto" }}>
//       <div
//         style={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//           gap: 12,
//           flexWrap: "wrap",
//           marginBottom: 18,
//         }}
//       >
//         <div>
//           <h2 style={{ margin: 0 }}>Operations &amp; Inventory</h2>
//           <p style={{ margin: "4px 0 0", color: "#666", fontSize: 13 }}>
//             Customer names reflect the signed-in user placing the order. Status
//             changes sync to the user&apos;s tracker.
//           </p>
//         </div>
//         <button type="button" onClick={() => loadData()}>
//           Refresh Queue
//         </button>
//       </div>

//       {/* KPI Strip */}
//       <div className="kpi-grid" style={{ marginBottom: 24 }}>
//         <div>
//           <span>Today&apos;s Orders</span>
//           <strong>{orders.length}</strong>
//         </div>
//         <div>
//           <span>Revenue (₹)</span>
//           <strong>₹{totalRevenue.toLocaleString("en-IN")}</strong>
//         </div>
//         <div>
//           <span>Low Stock Alerts</span>
//           <strong>{lowStockCount}</strong>
//         </div>
//         <div>
//           <span>Pending Dispatch</span>
//           <strong>{pendingDispatch}</strong>
//         </div>
//       </div>

//       {/* Live Order Queue */}
//       <section
//         style={{
//           border: "1px solid #ccc",
//           borderRadius: 8,
//           padding: 16,
//           marginBottom: 24,
//           background: "#fff",
//         }}
//       >
//         <h3 style={{ marginTop: 0 }}>Live Order Queue</h3>
//         <div style={{ overflowX: "auto" }}>
//           <table className="admin-table">
//             <thead>
//               <tr>
//                 <th>Order ID</th>
//                 <th>Customer</th>
//                 <th>Items</th>
//                 <th>Total</th>
//                 <th>Time</th>
//                 <th>Status (Live Sync)</th>
//               </tr>
//             </thead>
//             <tbody>
//               {orders.length === 0 ? (
//                 <tr>
//                   <td colSpan={6} style={{ color: "#666" }}>
//                     Abhi koi order nahi hai.
//                   </td>
//                 </tr>
//               ) : (
//                 orders.map((ord) => {
//                   const customerName =
//                     ord.customerName ||
//                     ord.user?.name ||
//                     ord.userId?.name ||
//                     "Customer";
//                   const customerEmail =
//                     ord.customerEmail ||
//                     ord.user?.email ||
//                     ord.userId?.email ||
//                     "";
//                   const itemsText = (ord.items || [])
//                     .map((it) => `${it.quantity || 1}x ${it.name}`)
//                     .join(", ");

//                   return (
//                     <tr key={ord._id}>
//                       <td>
//                         <strong>
//                           {ord.orderCode ||
//                             `OVC-${String(ord._id || "").slice(-4).toUpperCase()}`}
//                         </strong>
//                         <div className="badge-type">{getOrderType(ord)}</div>
//                       </td>
//                       <td>
//                         <div>{customerName}</div>
//                         {customerEmail ? (
//                           <small style={{ color: "#666" }}>{customerEmail}</small>
//                         ) : null}
//                       </td>
//                       <td>{itemsText || "—"}</td>
//                       <td>
//                         <strong>₹{ord.totalAmount || 0}</strong>
//                         <div style={{ fontSize: 12, color: "#666" }}>
//                           {ord.paymentStatus || "Pending"}
//                         </div>
//                       </td>
//                       <td style={{ whiteSpace: "nowrap", color: "#666" }}>
//                         {formatTimeAgo(ord.createdAt)}
//                       </td>
//                       <td>
//                         <select
//                           disabled={savingOrderId === ord._id}
//                           value={ord.orderStatus || STATUSES[0]}
//                           onChange={(e) =>
//                             handleStatusChange(ord._id, e.target.value)
//                           }
//                         >
//                           {STATUSES.map((st) => (
//                             <option key={st} value={st}>
//                               {st}
//                             </option>
//                           ))}
//                         </select>
//                       </td>
//                     </tr>
//                   );
//                 })
//               )}
//             </tbody>
//           </table>
//         </div>
//       </section>

//       <form
//         onSubmit={handleCreatePizza}
//         style={{
//           border: "1px solid #ccc",
//           padding: 16,
//           borderRadius: 8,
//           marginBottom: 24,
//           display: "flex",
//           flexDirection: "column",
//           gap: 10,
//         }}
//       >
//         <h3>Add Pizza (With Photo)</h3>
//         <input
//           type="text"
//           placeholder="Pizza Name"
//           value={pizzaName}
//           onChange={(e) => setPizzaName(e.target.value)}
//           required
//         />
//         <input
//           type="text"
//           placeholder="Description"
//           value={pizzaDesc}
//           onChange={(e) => setPizzaDesc(e.target.value)}
//         />
//         <input
//           type="number"
//           placeholder="Price (₹)"
//           value={pizzaPrice}
//           onChange={(e) => setPizzaPrice(e.target.value)}
//           required
//         />
//         <input
//           type="file"
//           accept="image/*"
//           onChange={(e) => setPizzaPhoto(e.target.files[0] || null)}
//         />
//         <button type="submit" disabled={uploading}>
//           {uploading ? "Uploading..." : "Upload & Add Pizza"}
//         </button>
//       </form>

//       <h3>Preset Menu Pizzas</h3>
//       {menuPizzas.length === 0 ? (
//         <p>Koi menu pizza available nahi hai.</p>
//       ) : (
//         <div
//           style={{
//             display: "flex",
//             flexDirection: "column",
//             gap: 10,
//             marginBottom: 24,
//           }}
//         >
//           {menuPizzas.map((pizza) => (
//             <div
//               key={pizza._id}
//               style={{
//                 border: "1px solid #ccc",
//                 padding: 12,
//                 borderRadius: 6,
//                 display: "flex",
//                 justifyContent: "space-between",
//                 alignItems: "center",
//               }}
//             >
//               <div>
//                 <strong>{pizza.name}</strong> — ₹{pizza.price}
//                 {pizza.description ? (
//                   <p style={{ margin: "4px 0 0" }}>{pizza.description}</p>
//                 ) : null}
//               </div>
//               <button
//                 type="button"
//                 onClick={() => handleDeletePizza(pizza._id)}
//               >
//                 Delete
//               </button>
//             </div>
//           ))}
//         </div>
//       )}

//       <h3>Inventory Stock</h3>
//       <table
//         border="1"
//         cellPadding="8"
//         style={{ width: "100%", borderCollapse: "collapse" }}
//       >
//         <thead>
//           <tr>
//             <th>Item</th>
//             <th>Quantity</th>
//             <th>Threshold</th>
//             <th>Refill (+qty)</th>
//             <th>Action</th>
//           </tr>
//         </thead>
//         <tbody>
//           {inventory.map((item) => {
//             const isLow = item.quantity <= item.threshold;
//             return (
//               <tr
//                 key={item._id}
//                 style={{ background: isLow ? "#ffe6e6" : "transparent" }}
//               >
//                 <td>{item.name}</td>
//                 <td>{item.quantity}</td>
//                 <td>{item.threshold}</td>
//                 <td>
//                   <input
//                     type="number"
//                     placeholder="Add qty"
//                     value={refillQty[item._id] || ""}
//                     onChange={(e) =>
//                       setRefillQty((prev) => ({
//                         ...prev,
//                         [item._id]: e.target.value,
//                       }))
//                     }
//                   />
//                 </td>
//                 <td>
//                   <button
//                     onClick={() => handleStockUpdate(item._id, item.quantity)}
//                   >
//                     Update Stock
//                   </button>
//                 </td>
//               </tr>
//             );
//           })}
//         </tbody>
//       </table>
//     </div>
//   );
// }





import { useEffect, useState } from "react";
import api from "../api/axios";

const STATUSES = [
  "Preparing",
  "In the Kitchen",
  "Sent to Delivery",
  "Delivered",
];

const isSameLocalDay = (dateVal, targetDate = new Date()) => {
  if (!dateVal) return false;
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === targetDate.getFullYear() &&
    d.getMonth() === targetDate.getMonth() &&
    d.getDate() === targetDate.getDate()
  );
};

const formatTimeAgo = (dateVal) => {
  if (!dateVal) return "Just now";
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(dateVal).getTime()) / 1000)
  );
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} min${mins > 1 ? "s" : ""} ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
};

const getOrderType = (ord) => {
  if (ord.orderType) return String(ord.orderType).toUpperCase();
  const hasCustom = (ord.items || []).some(
    (it) =>
      it.source === "custom" ||
      String(it.name || "").toLowerCase().startsWith("custom")
  );
  return hasCustom ? "CUSTOM" : "PRESET";
};

export default function AdminDashboard() {
  const [menuPizzas, setMenuPizzas] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [refillQty, setRefillQty] = useState({});
  const [savingOrderId, setSavingOrderId] = useState(null);
  const [savingInvId, setSavingInvId] = useState(null);

  const [pizzaName, setPizzaName] = useState("");
  const [pizzaDesc, setPizzaDesc] = useState("");
  const [pizzaPrice, setPizzaPrice] = useState("");
  const [pizzaPhoto, setPizzaPhoto] = useState(null);
  const [uploading, setUploading] = useState(false);

  const loadData = async () => {
    const [menuRes, invRes, ordRes] = await Promise.all([
      api.get("/store/menu"),
      api.get("/store/inventory"),
      api.get("/orders"),
    ]);

    const menuData = Array.isArray(menuRes.data)
      ? menuRes.data
      : menuRes.data.data ||
        menuRes.data.pizzas ||
        menuRes.data.menu ||
        menuRes.data.items ||
        [];

    setMenuPizzas(menuData);
    setInventory(invRes.data.items || invRes.data || []);
    setOrders(ordRes.data.orders || ordRes.data || []);
  };

  useEffect(() => {
    loadData().catch((err) => console.error(err));
    const timer = setInterval(() => {
      loadData().catch((err) => console.error(err));
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const handleStockUpdate = async (id, currentQty, mode = "add") => {
    const amt = Number(refillQty[id] || 0);
    if (!Number.isFinite(amt) || amt === 0) return;

    const current = Number(currentQty) || 0;
    const updatedQuantity =
      mode === "set"
        ? Math.max(0, amt)
        : mode === "minus"
          ? Math.max(0, current - Math.abs(amt))
          : Math.max(0, current + amt);

    setSavingInvId(id);
    try {
      await api.put(`/store/inventory/${id}`, { quantity: updatedQuantity });
      setRefillQty((prev) => ({ ...prev, [id]: "" }));
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Stock update nahi ho paya");
    } finally {
      setSavingInvId(null);
    }
  };

  const handleStatusChange = async (orderId, orderStatus) => {
    setSavingOrderId(orderId);
    try {
      await api.patch(`/orders/${orderId}/status`, { orderStatus });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, orderStatus } : o))
      );
      await loadData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          err.response?.data?.msg ||
          "Status update nahi ho paya"
      );
    } finally {
      setSavingOrderId(null);
    }
  };

  const handleDeletePizza = async (pizzaId) => {
    try {
      await api.delete(`/store/menu/${pizzaId}`);
      setMenuPizzas((prev) => prev.filter((item) => item._id !== pizzaId));
    } catch (error) {
      console.error("Delete failed:", error);
      alert(error.response?.data?.message || "Pizza delete nahi ho paya");
    }
  };

  const handleCreatePizza = async (e) => {
    e.preventDefault();
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("name", pizzaName);
      formData.append("description", pizzaDesc);
      formData.append("price", pizzaPrice);
      if (pizzaPhoto) {
        formData.append("image", pizzaPhoto);
      }
      await api.post("/store/menu", formData);

      alert("Pizza photo ke saath add ho gaya!");
      setPizzaName("");
      setPizzaDesc("");
      setPizzaPrice("");
      setPizzaPhoto(null);
      e.target.reset();
      await loadData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          err.response?.data?.msg ||
          "Pizza add nahi ho paya"
      );
    } finally {
      setUploading(false);
    }
  };

  const lowStockItems = inventory.filter(
    (item) =>
      (Number(item.quantity) || 0) <= (Number(item.threshold ?? 20) || 0)
  );

  const todaysOrders = orders.filter((o) => isSameLocalDay(o.createdAt));

  const totalRevenue = todaysOrders.reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0
  );
  const pendingDispatch = todaysOrders.filter(
    (o) => (o.orderStatus || "Preparing") !== "Delivered"
  ).length;

  const renderInventoryRows = (items) => {
    if (items.length === 0) {
      return (
        <tr>
          <td colSpan={6} style={{ color: "#666" }}>
            Koi item available nahi hai.
          </td>
        </tr>
      );
    }

    return items.map((item) => {
      const qty = Number(item.quantity) || 0;
      const threshold = Number(item.threshold ?? 20);
      const isLow = qty <= threshold;

      return (
        <tr
          key={item._id}
          style={{ background: isLow ? "#ffe6e6" : "transparent" }}
        >
          <td>
            <strong>{item.name}</strong>
          </td>
          <td>{item.category || "general"}</td>
          <td>{qty}</td>
          <td>{threshold}</td>
          <td>
            <input
              type="number"
              min="0"
              placeholder="Qty"
              style={{ width: 90 }}
              value={refillQty[item._id] || ""}
              onChange={(e) =>
                setRefillQty((prev) => ({
                  ...prev,
                  [item._id]: e.target.value,
                }))
              }
            />
          </td>
          <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button
              type="button"
              disabled={savingInvId === item._id}
              onClick={() => handleStockUpdate(item._id, qty, "add")}
            >
              + Add
            </button>
            <button
              type="button"
              disabled={savingInvId === item._id}
              onClick={() => handleStockUpdate(item._id, qty, "minus")}
            >
              - Minus
            </button>
            <button
              type="button"
              disabled={savingInvId === item._id}
              onClick={() => handleStockUpdate(item._id, qty, "set")}
            >
              = Set
            </button>
          </td>
        </tr>
      );
    });
  };

  return (
    <div style={{ padding: 24, maxWidth: 1120, margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 18,
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>Operations &amp; Inventory</h2>
          <p style={{ margin: "4px 0 0", color: "#666", fontSize: 13 }}>
            Customer names reflect the signed-in user placing the order. Status
            changes sync to the user&apos;s tracker.
          </p>
        </div>
        <button type="button" onClick={() => loadData()}>
          Refresh Queue
        </button>
      </div>

      {/* KPI Strip */}
      <div className="kpi-grid" style={{ marginBottom: 24 }}>
        <div>
          <span>Today&apos;s Orders</span>
          <strong>{todaysOrders.length}</strong>
        </div>
        <div>
          <span>Revenue (₹)</span>
          <strong>₹{totalRevenue.toLocaleString("en-IN")}</strong>
        </div>
        <div>
          <span>Low Stock Alerts</span>
          <strong>{lowStockItems.length}</strong>
        </div>
        <div>
          <span>Pending Dispatch</span>
          <strong>{pendingDispatch}</strong>
        </div>
      </div>

      {/* Low Stock Only Table (Gmail Notification Triggered Items) */}
      <section
        style={{
          border: "1px solid #f5b7b1",
          borderRadius: 8,
          padding: 16,
          marginBottom: 24,
          background: "#fff8f8",
        }}
      >
        <h3 style={{ marginTop: 0, color: "#922b21" }}>
          Low Stock Alerts (Stock Kam Hua Hai — Gmail Alert List)
        </h3>
        <div style={{ overflowX: "auto" }}>
          <table
            border="1"
            cellPadding="8"
            style={{
              width: "100%",
              borderCollapse: "collapse",
              background: "#fff",
            }}
          >
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Current Qty</th>
                <th>Threshold</th>
                <th>Shortage</th>
              </tr>
            </thead>
            <tbody>
              {lowStockItems.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ color: "#666" }}>
                    Koi item low stock nahi hai.
                  </td>
                </tr>
              ) : (
                lowStockItems.map((item) => {
                  const qty = Number(item.quantity) || 0;
                  const threshold = Number(item.threshold ?? 20);
                  return (
                    <tr key={item._id} style={{ background: "#ffe6e6" }}>
                      <td>
                        <strong>{item.name}</strong>
                      </td>
                      <td>{item.category || "general"}</td>
                      <td>{qty}</td>
                      <td>{threshold}</td>
                      <td>{Math.max(0, threshold - qty)} units below</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Order Queue */}
      <section
        style={{
          border: "1px solid #ccc",
          borderRadius: 8,
          padding: 16,
          marginBottom: 24,
          background: "#fff",
        }}
      >
        <h3 style={{ marginTop: 0 }}>Live Order Queue</h3>
        <div style={{ overflowX: "auto" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Time</th>
                <th>Status (Live Sync)</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: "#666" }}>
                    Abhi koi order nahi hai.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => {
                  const customerName =
                    ord.customerName ||
                    ord.user?.name ||
                    ord.userId?.name ||
                    "Customer";
                  const customerEmail =
                    ord.customerEmail ||
                    ord.user?.email ||
                    ord.userId?.email ||
                    "";
                  const itemsText = (ord.items || [])
                    .map((it) => `${it.quantity || 1}x ${it.name}`)
                    .join(", ");

                  return (
                    <tr key={ord._id}>
                      <td>
                        <strong>
                          {ord.orderCode ||
                            `OVC-${String(ord._id || "").slice(-4).toUpperCase()}`}
                        </strong>
                        <div className="badge-type">{getOrderType(ord)}</div>
                      </td>
                      <td>
                        <div>{customerName}</div>
                        {customerEmail ? (
                          <small style={{ color: "#666" }}>{customerEmail}</small>
                        ) : null}
                      </td>
                      <td>{itemsText || "—"}</td>
                      <td>
                        <strong>₹{ord.totalAmount || 0}</strong>
                        <div style={{ fontSize: 12, color: "#666" }}>
                          {ord.paymentStatus || "Pending"}
                        </div>
                      </td>
                      <td style={{ whiteSpace: "nowrap", color: "#666" }}>
                        {formatTimeAgo(ord.createdAt)}
                      </td>
                      <td>
                        <select
                          disabled={savingOrderId === ord._id}
                          value={ord.orderStatus || STATUSES[0]}
                          onChange={(e) =>
                            handleStatusChange(ord._id, e.target.value)
                          }
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <form
        onSubmit={handleCreatePizza}
        style={{
          border: "1px solid #ccc",
          padding: 16,
          borderRadius: 8,
          marginBottom: 24,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <h3>Add Pizza (With Photo)</h3>
        <input
          type="text"
          placeholder="Pizza Name"
          value={pizzaName}
          onChange={(e) => setPizzaName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Description"
          value={pizzaDesc}
          onChange={(e) => setPizzaDesc(e.target.value)}
        />
        <input
          type="number"
          placeholder="Price (₹)"
          value={pizzaPrice}
          onChange={(e) => setPizzaPrice(e.target.value)}
          required
        />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setPizzaPhoto(e.target.files[0] || null)}
        />
        <button type="submit" disabled={uploading}>
          {uploading ? "Uploading..." : "Upload & Add Pizza"}
        </button>
      </form>

      <h3>Preset Menu Pizzas</h3>
      {menuPizzas.length === 0 ? (
        <p>Koi menu pizza available nahi hai.</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            marginBottom: 24,
          }}
        >
          {menuPizzas.map((pizza) => (
            <div
              key={pizza._id}
              style={{
                border: "1px solid #ccc",
                padding: 12,
                borderRadius: 6,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong>{pizza.name}</strong> — ₹{pizza.price}
                {pizza.description ? (
                  <p style={{ margin: "4px 0 0" }}>{pizza.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => handleDeletePizza(pizza._id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Inventory Stock (Custom Pizza table removed) */}
      <section>
        <h3>Inventory Stock</h3>
        <table
          border="1"
          cellPadding="8"
          style={{ width: "100%", borderCollapse: "collapse" }}
        >
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Threshold</th>
              <th>Qty Input</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>{renderInventoryRows(inventory)}</tbody>
        </table>
      </section>
    </div>
  );
}