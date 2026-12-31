import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./Auth.css";

function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [demoResetLink, setDemoResetLink] = useState("");
  const isSubmittingRef = useRef(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    setDemoResetLink("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();

    try {
      const response = await fetch("/api/users/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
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

      if (!response.ok) {
        if (response.status === 400) {
          setErrorMessage(
            data?.message || "Please enter a valid email address.",
          );
        } else if (response.status >= 500) {
          setErrorMessage(
            "Unable to process the password reset request right now. Please try again.",
          );
        } else {
          setErrorMessage(
            data?.message ||
              "Unable to process the password reset request. Please try again.",
          );
        }
        return;
      }

      if (
        typeof data?.message !== "string" ||
        data.message.trim().length === 0
      ) {
        setErrorMessage(
          "The server returned an invalid response. Please try again.",
        );
        return;
      }

      setSuccessMessage(data.message);

      if (
        data?.demoOnly === true &&
        typeof data?.demoResetLink === "string" &&
        data.demoResetLink.trim().length > 0
      ) {
        setDemoResetLink(data.demoResetLink);
      }
    } catch {
      setErrorMessage(
        "Unable to connect to the server. Please check your connection and try again.",
      );
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="forgot-password-title">
        <Link className="auth-brand" to="/">
          ShopSphere
        </Link>
        <p className="auth-eyebrow">Password recovery</p>
        <h1 id="forgot-password-title">Forgot password</h1>
        <p className="auth-intro">
          Enter your account email to prepare a password reset.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="forgot-password-email">Email</label>
            <input
              className="auth-input"
              id="forgot-password-email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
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

          {demoResetLink && (
            <div className="auth-demo-reset" role="status">
              <strong>Demonstration-only reset link</strong>
              <p>
                This link is shown only for local demonstration. It is not an
                email delivery.
              </p>
              <Link className="auth-switch-link" to={demoResetLink}>
                Open demonstration reset link
              </Link>
            </div>
          )}

          <button className="auth-submit" type="submit" disabled={isLoading}>
            {isLoading ? "Preparing reset..." : "Continue"}
          </button>
        </form>

        <p className="auth-switch">
          Remember your password?{" "}
          <Link className="auth-switch-link" to="/login">
            Back to login
          </Link>
        </p>
      </section>
    </main>
  );
}

export default ForgotPassword;
