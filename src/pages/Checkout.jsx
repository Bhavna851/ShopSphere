import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import PageNavigation from "../components/PageNavigation.jsx";
import { calculateCartTotal } from "../utils/cartutils";
import "./Checkout.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Checkout() {
  const { currentUser, token } = useAuth();
  const { cartItems, setCartItems } = useCart();
  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const isSubmittingRef = useRef(false);

  const validateForm = (formData) => {
    const values = {
      fullName: String(formData.get("fullName") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
    };
    const nextErrors = {};
    const phoneDigits = values.phone.replace(/\D/g, "");

    if (!values.fullName) {
      nextErrors.fullName = "Full name is required.";
    }

    if (!values.email) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(values.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!values.phone) {
      nextErrors.phone = "Phone number is required.";
    } else if (
      !/^[+]?[\d\s()-]+$/.test(values.phone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (!values.address) {
      nextErrors.address = "Complete address is required.";
    }

    return { errors: nextErrors, values };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setConfirmation(null);

    const formData = new FormData(event.currentTarget);
    const { errors: nextErrors, values } = validateForm(formData);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (isSubmittingRef.current) {
      return;
    }

    if (!token) {
      setErrorMessage(
        "Authentication required. Please log in again.",
      );
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);

    const requestBody = {
      items: cartItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      shippingDetails: values,
      paymentMethod: "Cash on Delivery",
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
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
        const orderId = data?.order?._id;
        const totalAmount = data?.order?.totalAmount;

        if (
          typeof orderId !== "string" ||
          orderId.trim().length === 0 ||
          typeof totalAmount !== "number" ||
          !Number.isFinite(totalAmount) ||
          totalAmount < 0
        ) {
          setErrorMessage(
            "The server returned an invalid order response. Your cart was not cleared.",
          );
          return;
        }

        setConfirmation({
          orderId: orderId.trim(),
          totalAmount,
        });
        setCartItems([]);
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
            "Please check your order details.",
        );
        return;
      }

      if (response.status === 401) {
        setErrorMessage(
          "Your session has expired. Please log in again.",
        );
        return;
      }

      if (response.status === 403) {
        setErrorMessage(
          "You are not authorized to place this order.",
        );
        return;
      }

      if (response.status === 404) {
        setErrorMessage(
          data?.message ||
            "One or more products are no longer available.",
        );
        return;
      }

      if (response.status >= 500) {
        setErrorMessage(
          "Unable to place your order right now. Please try again.",
        );
        return;
      }

      setErrorMessage(
        data?.message || "Unable to place your order. Please try again.",
      );
    } catch {
      setErrorMessage(
        "Unable to connect to the server. Please check your connection and try again.",
      );
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  const cartTotal = calculateCartTotal(cartItems);

  return (
    <main className="checkout-page">
      <section className="checkout-header">
        <PageNavigation
          breadcrumbs={[
            { label: "Home", to: "/" },
            { label: "Cart" },
            { label: "Checkout", current: true },
          ]}
          fallback="/"
        />
        <h1>Checkout</h1>
        <p>Review your items and enter your shipping details.</p>
      </section>

      {confirmation && (
        <p className="checkout-success checkout-confirmation" role="status">
          Order created successfully. Order ID: {confirmation.orderId}.
          Total amount: ₹{confirmation.totalAmount}.
        </p>
      )}

      {cartItems.length === 0 ? (
        <section className="checkout-empty">
          <h2>Your cart is empty</h2>
          <p>Add some products before continuing to checkout.</p>
          <Link className="checkout-continue-link" to="/">
            Continue shopping
          </Link>
        </section>
      ) : (
        <div className="checkout-layout">
          <section className="checkout-card" aria-labelledby="shipping-title">
            <h2 id="shipping-title">Shipping details</h2>
            <form className="checkout-form" onSubmit={handleSubmit} noValidate>
              <div className="checkout-field">
                <label htmlFor="checkout-full-name">Full name</label>
                <input
                  id="checkout-full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  defaultValue={currentUser?.name ?? ""}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={
                    errors.fullName ? "checkout-full-name-error" : undefined
                  }
                />
                {errors.fullName && (
                  <p
                    id="checkout-full-name-error"
                    className="checkout-error"
                    role="alert"
                  >
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className="checkout-field">
                <label htmlFor="checkout-email">Email</label>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  defaultValue={currentUser?.email ?? ""}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "checkout-email-error" : undefined
                  }
                />
                {errors.email && (
                  <p
                    id="checkout-email-error"
                    className="checkout-error"
                    role="alert"
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="checkout-field">
                <label htmlFor="checkout-phone">Phone number</label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={
                    errors.phone ? "checkout-phone-error" : undefined
                  }
                />
                {errors.phone && (
                  <p
                    id="checkout-phone-error"
                    className="checkout-error"
                    role="alert"
                  >
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="checkout-field">
                <label htmlFor="checkout-address">Complete address</label>
                <textarea
                  id="checkout-address"
                  name="address"
                  rows="5"
                  autoComplete="street-address"
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={
                    errors.address ? "checkout-address-error" : undefined
                  }
                />
                {errors.address && (
                  <p
                    id="checkout-address-error"
                    className="checkout-error"
                    role="alert"
                  >
                    {errors.address}
                  </p>
                )}
              </div>

              <div className="checkout-payment">
                <h3>Payment method</h3>
                <p>Cash on Delivery</p>
              </div>

              {errorMessage && (
                <p className="checkout-error" role="alert">
                  {errorMessage}
                </p>
              )}

              <button
                className="checkout-submit"
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? "Placing order..." : "Place order"}
              </button>
            </form>
          </section>

          <aside className="checkout-card checkout-summary">
            <h2>Order summary</h2>
            <div className="checkout-products">
              {cartItems.map((item) => (
                <div className="checkout-product" key={item.id}>
                  <div>
                    <h3>{item.name}</h3>
                    <p>Quantity: {item.quantity}</p>
                  </div>
                  <div className="checkout-product-price">
                    <p>₹{item.price} each</p>
                    <strong>₹{item.price * item.quantity}</strong>
                  </div>
                </div>
              ))}
            </div>
            <div className="checkout-total">
              <span>Grand total</span>
              <strong>₹{cartTotal}</strong>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Checkout;
