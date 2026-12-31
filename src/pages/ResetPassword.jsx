import { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./Auth.css";

function ResetPassword() {
  const { token } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const isSubmittingRef = useRef(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");

    const formData = new FormData(event.currentTarget);
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (!newPassword || !confirmPassword) {
      setErrorMessage(
        "New password and confirmation are required.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (!token) {
      setErrorMessage("The reset token is missing or invalid.");
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);

    try {
      const response = await fetch("/api/users/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token, newPassword }),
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
            data?.message || "Invalid or expired reset token.",
          );
        } else if (response.status >= 500) {
          setErrorMessage(
            "Unable to reset your password right now. Please try again.",
          );
        } else {
          setErrorMessage(
            data?.message ||
              "Unable to reset your password. Please try again.",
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
      <section className="auth-card" aria-labelledby="reset-password-title">
        <Link className="auth-brand" to="/">
          ShopSphere
        </Link>
        <p className="auth-eyebrow">Password recovery</p>
        <h1 id="reset-password-title">Reset password</h1>
        <p className="auth-intro">
          Enter and confirm your new password.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="reset-new-password">New password</label>
            <div className="auth-password-wrapper">
              <input
                className="auth-input auth-password-input"
                id="reset-new-password"
                name="newPassword"
                type={showNewPassword ? "text" : "password"}
                autoComplete="new-password"
                required
              />
              <button
                className="auth-password-toggle"
                type="button"
                aria-label={
                  showNewPassword ? "Hide new password" : "Show new password"
                }
                aria-pressed={showNewPassword}
                onClick={() => setShowNewPassword((visible) => !visible)}
              >
                {showNewPassword ? "Hide" : "Show"}
              </button>
            </div>
            <p className="auth-field-hint">Use a strong password.</p>
          </div>

          <div className="auth-field">
            <label htmlFor="reset-confirm-password">Confirm password</label>
            <div className="auth-password-wrapper">
              <input
                className="auth-input auth-password-input"
                id="reset-confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                required
              />
              <button
                className="auth-password-toggle"
                type="button"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirmed password"
                    : "Show confirmed password"
                }
                aria-pressed={showConfirmPassword}
                onClick={() =>
                  setShowConfirmPassword((visible) => !visible)
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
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
            {isLoading ? "Resetting..." : "Reset password"}
          </button>
        </form>

        {successMessage && (
          <p className="auth-switch">
            <Link className="auth-switch-link" to="/login">
              Go to login
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}

export default ResetPassword;
