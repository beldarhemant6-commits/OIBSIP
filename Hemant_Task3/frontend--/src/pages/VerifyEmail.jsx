import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/axios";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [message, setMessage] = useState("Verifying your email...");
  const calledTokenRef = useRef(null);

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      setStatus("error");
      setMessage("Verification token missing.");
      return;
    }

    // StrictMode ke double call ko rokta hai
    if (calledTokenRef.current === token) return;
    calledTokenRef.current = token;

    api
      .get("/auth/verify-email", { params: { token } })
      .then((res) => {
        setStatus("success");
        setMessage(
          res.data?.msg ||
            res.data?.message ||
            "Email verified! You can now log in."
        );
      })
      .catch((err) => {
        setStatus("error");
        setMessage(
          err.response?.data?.msg ||
            err.response?.data?.message ||
            "Verification link is invalid or expired."
        );
      });
  }, [searchParams]);

  return (
    <div className="auth-page-wrap">
      <div className="auth-card">
        <h1 className="auth-title">Email Verification</h1>
        <p className="auth-subtitle">{message}</p>
        {status !== "loading" && (
          <Link
            to="/login"
            className="auth-submit-btn"
            style={{ display: "inline-block" }}
          >
            Go to Login
          </Link>
        )}
      </div>
    </div>
  );
}