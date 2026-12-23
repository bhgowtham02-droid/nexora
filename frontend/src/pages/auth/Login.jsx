
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  Users,
  CalendarCheck,
  BarChart3,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  UserRound,
  UserPlus
} from "lucide-react";

import {
  loginUser,
  registerUser,
  setAuthData
} from "../../services/api";

import loginImage from "../../assets/login image.png";

import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function switchMode(registerMode) {
    setIsRegister(registerMode);
    setError("");
    setSuccess("");
    setName("");
    setTemporaryPassword("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
  }

  async function handleLogin(e) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await loginUser({
        email: email.trim(),
        password
      });

      if (!data.success || !data.token || !data.user) {
        throw new Error(
          data.message || "Invalid login response from server."
        );
      }

      setAuthData(data);

      if (remember) {
        localStorage.setItem("rememberEmail", email.trim());
      } else {
        localStorage.removeItem("rememberEmail");
      }

      if (data.user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (data.user.role === "employee") {
        navigate("/employee/dashboard", { replace: true });
      } else {
        throw new Error("Unknown account role.");
      }

    } catch (err) {
      setError(
        err.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!temporaryPassword) {
      setError("Enter the temporary password provided by Admin.");
      return;
    }

    if (password.length < 8) {
      setError("Permanent password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Permanent passwords do not match.");
      return;
    }

    if (temporaryPassword === password) {
      setError("Your permanent password must be different from the temporary password.");
      return;
    }

    setLoading(true);

    try {
      const data = await registerUser({
        name: name.trim(),
        email: email.trim(),
        temporaryPassword,
        password,
        confirmPassword
      });

      if (!data.success) {
        throw new Error(
          data.message || "Account activation failed."
        );
      }

      setName("");
      setTemporaryPassword("");
      setPassword("");
      setConfirmPassword("");

      setSuccess(
        data.message ||
        "Your account activation request has been submitted. Please wait for Admin approval before logging in."
      );

    } catch (err) {
      setError(
        err.message || "Account activation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="nexora-login">

      <div
        className="login-background"
        style={{
          backgroundImage: `url("${loginImage}")`
        }}
      ></div>

      <div className="login-overlay"></div>

      <main className="login-main">

        <section className="login-info">

          <div className="nexora-brand">

            <div className="nexora-logo">N</div>

            <div className="brand-details">
              <h1>NEXORA</h1>
              <p>Human Resource Management System</p>
            </div>

          </div>

          <div className="login-heading">

            <span className="login-eyebrow">
              SMART WORKFORCE MANAGEMENT
            </span>

            <h2>
              Empowering <span>People.</span>
              <br />
              Building Better <span>Teams.</span>
            </h2>

            <p>
              A smarter way to manage your workforce,
              simplify operations and drive growth.
            </p>

          </div>

          <div className="login-features">

            <div className="feature-card">
              <Users />
              <span>
                Employee
                <br />
                Management
              </span>
            </div>

            <div className="feature-card">
              <CalendarCheck />
              <span>
                Attendance
                <br />
                Tracking
              </span>
            </div>

            <div className="feature-card">
              <BarChart3 />
              <span>
                Performance
                <br />
                Analytics
              </span>
            </div>

            <div className="feature-card">
              <ShieldCheck />
              <span>
                Secure &
                <br />
                Reliable
              </span>
            </div>

          </div>

          <div className="login-footer">
            © 2026 NEXORA
            <span>|</span>
            Human Resource Management System
          </div>

        </section>

        <section className="login-form-section">

          <div className="login-card">

            <div className="login-card-logo">N</div>

            <div className="login-welcome">
              <h2>
                {isRegister ? "Activate Your Account" : "Welcome Back!"}
              </h2>

              <p>
                {isRegister
                  ? "Set your permanent NEXORA account password"
                  : "Sign in to your NEXORA account"}
              </p>
            </div>

            {success ? (

              <div
                style={{
                  padding: "18px",
                  marginTop: "20px",
                  borderRadius: "12px",
                  background: "#ecfdf5",
                  border: "1px solid #a7f3d0",
                  color: "#065f46",
                  textAlign: "center"
                }}
              >
                <CheckCircle2
                  size={38}
                  style={{ marginBottom: "12px" }}
                />

                <h3 style={{ marginBottom: "10px" }}>
                  Activation Request Submitted!
                </h3>

                <p style={{ fontSize: "14px", lineHeight: "1.6" }}>
                  {success}
                </p>

                <button
                  type="button"
                  className="signin-button"
                  style={{
                    width: "100%",
                    marginTop: "20px",
                    justifyContent: "center"
                  }}
                  onClick={() => switchMode(false)}
                >
                  Back to Login
                  <ArrowRight size={18} />
                </button>
              </div>

            ) : (

              <form onSubmit={isRegister ? handleRegister : handleLogin}>

                {isRegister && (
                  <>
                    <label>Full Name</label>

                    <div className="form-input">
                      <UserRound size={19} />

                      <input
                        type="text"
                        placeholder="Enter your registered full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        disabled={loading}
                      />
                    </div>
                  </>
                )}

                <label>Email Address</label>

                <div className="form-input">
                  <Mail size={19} />

                  <input
                    type="email"
                    placeholder="Enter your registered email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>

                {isRegister && (
                  <>
                    <label>Temporary Password</label>

                    <div className="form-input">
                      <LockKeyhole size={19} />

                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter password provided by Admin"
                        value={temporaryPassword}
                        onChange={(e) => setTemporaryPassword(e.target.value)}
                        required
                        disabled={loading}
                      />
                    </div>
                  </>
                )}

                <label>
                  {isRegister ? "New Permanent Password" : "Password"}
                </label>

                <div className="form-input">
                  <LockKeyhole size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder={
                      isRegister
                        ? "Create a new password (minimum 8 characters)"
                        : "Enter your password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={isRegister ? 8 : undefined}
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="eye-button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Show or hide password"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {isRegister && (
                  <>
                    <label>Confirm Permanent Password</label>

                    <div className="form-input">
                      <LockKeyhole size={19} />

                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Confirm your new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={8}
                        disabled={loading}
                      />
                    </div>
                  </>
                )}

                {error && (
                  <p
                    role="alert"
                    style={{
                      color: "#dc2626",
                      fontSize: "13px",
                      marginTop: "10px"
                    }}
                  >
                    {error}
                  </p>
                )}

                {!isRegister && (
                  <div className="login-options">

                    <label className="remember-option">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                        disabled={loading}
                      />
                      Remember me
                    </label>

                    <a href="/forgot-password">
                      Forgot password?
                    </a>

                  </div>
                )}

                <button
                  type="submit"
                  className="signin-button"
                  disabled={loading}
                >
                  {loading
                    ? isRegister
                      ? "Activating..."
                      : "Signing in..."
                    : isRegister
                      ? "Activate Account"
                      : "Sign In"
                  }

                  {!loading && (
                    isRegister
                      ? <UserPlus size={19} />
                      : <ArrowRight size={19} />
                  )}
                </button>

              </form>

            )}

            {!success && (
              <div
                style={{
                  textAlign: "center",
                  marginTop: "20px",
                  fontSize: "14px"
                }}
              >
                {isRegister ? (
                  <>
                    Already activated your account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode(false)}
                      disabled={loading}
                      style={{
                        border: "none",
                        background: "none",
                        color: "#2563eb",
                        fontWeight: "600",
                        cursor: "pointer"
                      }}
                    >
                      Sign In
                    </button>
                  </>
                ) : (
                  <>
                    First time here?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode(true)}
                      disabled={loading}
                      style={{
                        border: "none",
                        background: "none",
                        color: "#2563eb",
                        fontWeight: "600",
                        cursor: "pointer"
                      }}
                    >
                      Activate Employee Account
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="login-security">
              <CheckCircle2 size={17} />
              Your data is secure with NEXORA
            </div>

          </div>

        </section>

      </main>

    </div>
  );
}
