import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  return (
    <div
      style={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "16px",
          padding: "28px 24px",
          boxShadow: "0 12px 30px rgba(0, 0, 0, 0.08)",
        }}
      >
        <h2 style={{ margin: "0 0 20px", fontSize: "22px", color: "#111827" }}>
          My Profile
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <small style={{ color: "#6b7280", display: "block" }}>Name</small>
            <strong style={{ fontSize: "16px", color: "#111827" }}>
              {user?.name || "Not provided"}
            </strong>
          </div>

          <div>
            <small style={{ color: "#6b7280", display: "block" }}>
              Mobile Number
            </small>
            <strong style={{ fontSize: "16px", color: "#111827" }}>
              {user?.phone || user?.mobile || "Not provided"}
            </strong>
          </div>

          <div>
            <small style={{ color: "#6b7280", display: "block" }}>Email</small>
            <strong style={{ fontSize: "16px", color: "#111827" }}>
              {user?.email || "Not provided"}
            </strong>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          style={{
            marginTop: "26px",
            width: "100%",
            padding: "12px",
            borderRadius: "10px",
            border: "none",
            background: "#e11d48",
            color: "#ebf2ed",
            fontSize: "15px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}