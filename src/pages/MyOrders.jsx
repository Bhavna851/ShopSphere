import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import PageNavigation from "../components/PageNavigation.jsx";
import "./MyOrders.css";

const formatOrderDate = (dateValue) => {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const shortenOrderId = (orderId) =>
  typeof orderId === "string" && orderId.length > 10
    ? `${orderId.slice(0, 6)}...${orderId.slice(-4)}`
    : orderId;

function MyOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadOrders = async () => {
      setIsLoading(true);
      setErrorMessage("");

      if (!token) {
        setErrorMessage(
          "Authentication required. Please log in again.",
        );
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch("/api/orders/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        let data;
        try {
          data = await response.json();
        } catch {
          if (!controller.signal.aborted) {
            setErrorMessage(
              "Unable to process the server response. Please try again.",
            );
          }
          return;
        }

        if (controller.signal.aborted) {
          return;
        }

        if (!response.ok) {
          if (response.status === 401) {
            setErrorMessage(
              "Your session has expired. Please log in again.",
            );
          } else if (response.status === 403) {
            setErrorMessage(
              "You are not authorized to view these orders.",
            );
          } else if (response.status >= 500) {
            setErrorMessage(
              "Unable to load your orders right now. Please try again.",
            );
          } else {
            setErrorMessage(
              data?.message || "Unable to load your orders. Please try again.",
            );
          }
          return;
        }

        if (!Array.isArray(data)) {
          setErrorMessage(
            "The server returned an invalid orders response.",
          );
          return;
        }

        setOrders(data);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        if (error instanceof TypeError) {
          setErrorMessage(
            "Unable to connect to the server. Please check your connection and try again.",
          );
        } else {
          setErrorMessage(
            "Unable to load your orders. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadOrders();

    return () => controller.abort();
  }, [retryCount, token]);

  const handleRetry = () => {
    setRetryCount((currentCount) => currentCount + 1);
  };

  return (
    <main className="my-orders-page">
      <section className="my-orders-header">
        <PageNavigation
          breadcrumbs={[
            { label: "Home", to: "/" },
            { label: "My Orders", current: true },
          ]}
          fallback="/"
        />
        <h1>My Orders</h1>
        <p>Review your order history and current order status.</p>
      </section>

      {isLoading ? (
        <section className="my-orders-state" role="status">
          Loading your orders...
        </section>
      ) : errorMessage ? (
        <section className="my-orders-state my-orders-error" role="alert">
          <p>{errorMessage}</p>
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </section>
      ) : orders.length === 0 ? (
        <section className="my-orders-state">
          <h2>No orders yet</h2>
          <p>Your completed checkout orders will appear here.</p>
          <Link className="my-orders-continue-link" to="/">
            Continue shopping
          </Link>
        </section>
      ) : (
        <section className="my-orders-list" aria-label="Your orders">
          {orders.map((order) => (
            <article className="my-orders-card" key={order._id}>
              <div className="my-orders-card-header">
                <div>
                  <span className="my-orders-label">Order ID</span>
                  <h2>{shortenOrderId(order._id)}</h2>
                </div>
                <span className="my-orders-status">{order.status}</span>
              </div>

              <p className="my-orders-date">
                Ordered on {formatOrderDate(order.createdAt)}
              </p>

              <div className="my-orders-products">
                {Array.isArray(order.products) &&
                  order.products.map((product, index) => (
                    <div
                      className="my-orders-product"
                      key={`${order._id}-${product.productId}-${index}`}
                    >
                      <div>
                        <h3>{product.name}</h3>
                        <p>Quantity: {product.quantity}</p>
                      </div>
                      <div className="my-orders-product-price">
                        <p>₹{product.price} each</p>
                        <strong>Subtotal: ₹{product.subtotal}</strong>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="my-orders-summary">
                <p>
                  <span>Payment method</span>
                  <strong>{order.paymentMethod}</strong>
                </p>
                <p>
                  <span>Total amount</span>
                  <strong>₹{order.totalAmount}</strong>
                </p>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default MyOrders;
