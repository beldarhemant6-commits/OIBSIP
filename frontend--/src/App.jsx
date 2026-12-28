
import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLogin from "./pages/AdminLogin";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyOrders from "./pages/MyOrders";
import AdminDashboard from "./pages/AdminDashboard";
import VerifyEmail from "./pages/VerifyEmail";
import ResetPassword from "./pages/ResetPassword";
import CustomPizza from "./pages/CustomPizza";
import OrderSummary from "./pages/OrderSummary";

const CART_STORAGE_KEY = "slicecraft_cart";

function Navbar({ cartCount, onCartClick }) {
  const { token, user, logoutUser } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🍕 SliceCraft</Link>
      <div className="nav-links">
        <Link to="/">Home</Link>

        <button
          type="button"
          className="cart-nav-btn"
          onClick={onCartClick}
          aria-label="Open Cart"
        >
          <span className="cart-icon">🛒</span>
          <span className="cart-badge">{cartCount}</span>
        </button>

        {token && <Link to="/my-orders">My Orders</Link>}
        {token && user?.role === "admin" && <Link to="/admin">Admin</Link>}
        {token ? (
          <button className="secondary" onClick={logoutUser}>Logout</button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
    [cart]
  );

  const handleCartClick = () => {
    if (location.pathname !== "/") {
      setShowCart(true);
      navigate("/");
    } else {
      setShowCart((prev) => !prev);
    }
  };

  return (
    <>
      <Navbar cartCount={cartCount} onCartClick={handleCartClick} />
      <Routes>
        <Route
          path="/"
          element={
            <Home
              cart={cart}
              setCart={setCart}
              showCart={showCart}
              setShowCart={setShowCart}
            />
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route
          path="/custom-pizza"
          element={
            <CustomPizza
              cart={cart}
              setCart={setCart}
              setShowCart={setShowCart}
            />
          }
        />
        <Route
          path="/order-summary"
          element={
            <OrderSummary
              cart={cart}
              setCart={setCart}
              setShowCart={setShowCart}
            />
          }
        />
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={
            <Home
              cart={cart}
              setCart={setCart}
              showCart={showCart}
              setShowCart={setShowCart}
            />
          }
        />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}