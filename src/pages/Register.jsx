import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

function Register() {
  const navigate = useNavigate();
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
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    let registrationSucceeded = false;

    try {
      const response = await fetch("/api/users/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        registrationSucceeded = true;
        setSuccessMessage(
          "Account created successfully. Redirecting to login...",
        );
        redirectTimerRef.current = setTimeout(() => {
          navigate("/login");
        }, 1500);
        return;
      }

      if (response.status === 409) {
        setErrorMessage(
          data?.message || "An account with this email already exists.",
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
            "Please check the registration details.",
        );
        return;
      }

      if (response.status >= 500) {
        setErrorMessage(
          "Unable to create your account right now. Please try again.",
        );
        return;
      }

      setErrorMessage(
        data?.message || "Unable to create your account. Please try again.",
      );
    } catch {
      setErrorMessage(
        "Unable to connect to the server. Please check your connection and try again.",
      );
    } finally {
      if (!registrationSucceeded) {
        isSubmittingRef.current = false;
        setIsLoading(false);
      }
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="register-title">
        <Link className="auth-brand" to="/">
          ShopSphere
        </Link>
        <p className="auth-eyebrow">ShopSphere account</p>
        <h1 id="register-title">Create your account</h1>
        <p className="auth-intro">Join ShopSphere to start shopping.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="register-name">Name</label>
            <input
              className="auth-input"
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="register-email">Email</label>
            <input
              className="auth-input"
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="register-password">Password</label>
            <div className="auth-password-wrapper">
              <input
                className="auth-input auth-password-input"
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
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
            <p className="auth-field-hint">Use a strong password.</p>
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
            {isLoading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link className="auth-switch-link" to="/login">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
