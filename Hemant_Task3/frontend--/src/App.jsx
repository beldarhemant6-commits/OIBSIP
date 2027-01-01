
import { useState, useRef, useEffect, useMemo } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate, Navigate , useLocation } from "react-router-dom";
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
import Profile from "./pages/Profile"
const CART_STORAGE_KEY = "slicecraft_cart"
function UserOnlyRoute({ children }) {
  const { token, user } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  return children;
}

function Navbar({ cartCount, onCartClick }) {
  const { token, user, logoutUser } = useAuth();
  const isLoggedIn = Boolean(token);
  const isAdmin = isLoggedIn && user?.role === "admin";
  const isUser = isLoggedIn && user?.role !== "admin";

  return (
    <nav className="navbar">
      <div className="nav-left">
        <span className="brand">🍕 SliceCraft</span>
        <div className="nav-links">
          <Link to="/" className="nav-home-icon" aria-label="Home" title="Home">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
            </svg>
          </Link>

          {isAdmin && (
            <Link to="/admin" className="nav-admin-btn">
              Admin Dashboard
            </Link>
          )}

          {isUser && (
            <Link
              to="/my-orders"
              className="nav-orders-link"
              aria-label="My Orders"
              title="My Orders"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span>My Orders</span>
            </Link>
          )}

          <Link to="/custom-pizza" className="nav-custom-pizza-link">
            Craft Your Slice
          </Link>
        </div>
      </div>

      <div className="nav-right">
        {!isAdmin && (
          <button
            type="button"
            className="cart-nav-btn"
            onClick={onCartClick}
            aria-label="Open Cart"
          >
            <span className="cart-icon">🛒</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        )}

        {isLoggedIn ? (
          <>
            <Link to="/profile" className="profile-trigger">
              {isAdmin ? "Admin" : "User"}
            </Link>
            <button
              type="button"
              className="nav-logout-btn"
              onClick={logoutUser}
            >
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="nav-auth-link">
            Login/Register
          </Link>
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
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-orders"
          element={
            <UserOnlyRoute>
              <MyOrders />
            </UserOnlyRoute>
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