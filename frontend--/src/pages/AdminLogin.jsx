import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const { loginUser, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      const res = await api.post("/auth/login", { email, password });
      const receivedToken = res.data.token || res.data.accessToken;
      const receivedUser = res.data.user || { email, role: res.data.role || "user" };

      if (receivedUser.role !== "admin") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        logoutUser();
        setMsg("Ye account admin nahi hai. Sirf admin login allowed hai.");
        return;
      }

      loginUser(receivedToken, receivedUser);
      navigate("/admin");
    } catch (err) {
      setMsg(err.response?.data?.msg || err.response?.data?.message || "Admin login failed");
    }
  };

  return (
    <div className="card auth-card">
      <h2>Admin Login</h2>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 14 }}>
        Store owner / admin credentials se sign in karein.
      </p>
      {msg && <p className="error-text">{msg}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Login as Admin</button>
      </form>
    </div>
  );
}