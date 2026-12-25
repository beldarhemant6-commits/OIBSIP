// import { useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import api from "../api/axios";
// import { useAuth } from "../context/AuthContext";

// export default function Login() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [msg, setMsg] = useState("");
//   const { loginUser } = useAuth();
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setMsg("");
//     try {
//       const res = await api.post("/auth/login", { email, password });
//       const receivedToken = res.data.token || res.data.accessToken;
//       const receivedUser = res.data.user || { email, role: res.data.role || "user" };
//       loginUser(receivedToken, receivedUser);
//       navigate("/");
//     } catch (err) {
//       setMsg(err.response?.data?.msg || err.response?.data?.message || "Login failed");
//     }
//   };

//   return (
//     <div style={{ maxWidth: 400, margin: "40px auto" }}>
//       <h2>Login</h2>
//       {msg && <p style={{ color: "red" }}>{msg}</p>}
//       <form onSubmit={handleSubmit}>
//         <div>
//           <input
//             type="email"
//             placeholder="Email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             required
//           />
//         </div>
//         <div style={{ marginTop: 10 }}>
//           <input
//             type="password"
//             placeholder="Password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             required
//           />
//         </div>
//         <button type="submit" style={{ marginTop: 14 }}>Login</button>
//       </form>
//       <p style={{ marginTop: 12 }}>
//         New user? <Link to="/register">Register</Link>
//       </p>
//     </div>
//   );
// }


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { loginUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMsg, setResetMsg] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      loginUser(data.token, data.user);
      navigate(data.user?.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.msg ||
          "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setResetMsg("");
    const targetEmail = (resetEmail || email).trim();
    if (!targetEmail) {
      setResetMsg("Pehle email address daalein.");
      return;
    }
    setResetLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", {
        email: targetEmail,
      });
      setResetMsg(
        data.message || "Reset link aapke email par bhej diya gaya hai."
      );
    } catch (err) {
      setResetMsg(
        err.response?.data?.message ||
          err.response?.data?.msg ||
          "Reset link bhejne mein error aaya."
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="auth-page-wrap">
      <div className="auth-card">
        <div className="auth-icon-badge orange">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </div>

        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">
          Sign in to order woodfired pizzas, track live status, or manage inventory.
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label>Email Address</label>
            <div className="auth-input-wrap">
              <span className="auth-input-icon">✉</span>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label>Password</label>
            <div className="auth-input-wrap">
              <span className="auth-input-icon">🔒</span>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="forgot-row">
            <button
              type="button"
              className="forgot-link-btn"
              onClick={() => {
                setResetEmail(email);
                setResetMsg("");
                setShowForgot((prev) => !prev);
              }}
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {showForgot && (
          <div className="demo-box">
            <div className="demo-box-title">RESET PASSWORD LINK</div>
            <div className="forgot-inline">
              <input
                type="email"
                placeholder="Registered email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
              <button
                type="button"
                className="forgot-send-btn"
                disabled={resetLoading}
                onClick={handleForgotPassword}
              >
                {resetLoading ? "Sending..." : "Send Link"}
              </button>
            </div>
            {resetMsg && <p className="forgot-msg">{resetMsg}</p>}
          </div>
        )}

        <p className="auth-switch">
          New to OvenCraft? <Link to="/register">Create an Account</Link>
        </p>
      </div>
    </div>
  );
}