import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Auth.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const isSubmittingRef = useRef(false);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    let loginSucceeded = false;

    try {
      const response = await fetch("/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        setErrorMessage(
          "Unable to process the server response. Please try again.",
        );
        return;
      }

      if (response.ok) {
        const hasValidToken =
          typeof data?.token === "string" && data.token.trim().length > 0;
        const hasValidUser =
          data?.user !== null &&
          typeof data?.user === "object" &&
          !Array.isArray(data.user);

        if (!hasValidToken || !hasValidUser) {
          setErrorMessage(
            "The login response was invalid. Please try again.",
          );
          return;
        }

        const authStored = login(data.token, data.user);
        if (!authStored) {
          setErrorMessage(
            "The login response was invalid. Please try again.",
          );
          return;
        }

        loginSucceeded = true;
        setSuccessMessage("Login successful. Redirecting...");
        redirectTimerRef.current = setTimeout(() => {
          const fromLocation = location.state?.from;
          const destination =
            typeof fromLocation?.pathname === "string"
              ? `${fromLocation.pathname}${fromLocation.search || ""}${fromLocation.hash || ""}`
              : "/";

          navigate(destination, { replace: true });
        }, 1000);
        return;
      }

      if (response.status === 401) {
        setErrorMessage(
          data?.message || "Incorrect email or password.",
        );
        return;
      }

      if (response.status === 400) {
        const firstValidationError =
          data?.errors && typeof data.errors === "object"
            ? Object.values(data.errors)[0]
            : null;

        setErrorMessage(
          (typeof firstValidationError === "string" &&
            firstValidationError) ||
            data?.message ||
            "Please check your email and password.",
        );
        return;
      }

      if (response.status >= 500) {
        setErrorMessage(
          "Unable to log in right now. Please try again.",
        );
        return;
      }

      setErrorMessage(
        data?.message || "Unable to log in. Please try again.",
      );
    } catch {
      setErrorMessage(
        "Unable to connect to the server. Please check your connection and try again.",
      );
    } finally {
      if (!loginSucceeded) {
        isSubmittingRef.current = false;
        setIsLoading(false);
      }
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <Link className="auth-brand" to="/">
          ShopSphere
        </Link>
        <p className="auth-eyebrow">ShopSphere account</p>
        <h1 id="login-title">Welcome back</h1>
        <p className="auth-intro">Sign in to continue shopping.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="login-email">Email</label>
            <input
              className="auth-input"
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <div className="auth-password-wrapper">
              <input
                className="auth-input auth-password-input"
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
              />
              <button
                className="auth-password-toggle"
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <Link className="auth-inline-link" to="/forgot-password">
              Forgot password?
            </Link>
          </div>

          {errorMessage && (
            <p className="auth-status auth-error" role="alert">
              {errorMessage}
            </p>
          )}

          {successMessage && (
            <p className="auth-status auth-success" role="status">
              {successMessage}
            </p>
          )}

          <button className="auth-submit" type="submit" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          New to ShopSphere?{" "}
          <Link className="auth-switch-link" to="/register">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
