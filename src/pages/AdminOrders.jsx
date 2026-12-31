import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import PageNavigation from "../components/PageNavigation.jsx";
import "./AdminOrders.css";

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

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

function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);
  const isUpdatingRef = useRef(false);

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
        const response = await fetch("/api/orders/admin", {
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
              "Admin access is required to view these orders.",
            );
          } else if (response.status >= 500) {
            setErrorMessage(
              "Unable to load orders right now. Please try again.",
            );
          } else {
            setErrorMessage(
              data?.message || "Unable to load orders. Please try again.",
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
            "Unable to load orders. Please try again.",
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

  const handleStatusUpdate = async (orderId, status) => {
    if (isUpdatingRef.current) {
      return;
    }

    setFeedback(null);

    if (!token) {
      setFeedback({
        type: "error",
        message: "Authentication required. Please log in again.",
      });
      return;
    }

    isUpdatingRef.current = true;
    setIsUpdating(true);

    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        setFeedback({
          type: "error",
          message: "Unable to process the server response. Please try again.",
        });
        return;
      }

      if (!response.ok) {
        if (response.status === 400) {
          setFeedback({
            type: "error",
            message: data?.message || "Please select a valid order status.",
          });
        } else if (response.status === 401) {
          setFeedback({
            type: "error",
            message: "Your session has expired. Please log in again.",
          });
        } else if (response.status === 403) {
          setFeedback({
            type: "error",
            message: "Admin access is required to update order status.",
          });
        } else if (response.status === 404) {
          setFeedback({
            type: "error",
            message: "The order could not be found.",
          });
        } else if (response.status >= 500) {
          setFeedback({
            type: "error",
            message: "Unable to update the order right now. Please try again.",
          });
        } else {
          setFeedback({
            type: "error",
            message: data?.message || "Unable to update the order.",
          });
        }
        return;
      }

      if (
        typeof data?._id !== "string" ||
        data._id.trim().length === 0 ||
        data?.status !== status
      ) {
        setFeedback({
          type: "error",
          message: "The server returned an invalid status response.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: `Order status updated to ${status}.`,
      });
      setRetryCount((currentCount) => currentCount + 1);
    } catch {
      setFeedback({
        type: "error",
        message:
          "Unable to connect to the server. Please check your connection and try again.",
      });
    } finally {
      isUpdatingRef.current = false;
      setIsUpdating(false);
    }
  };

  return (
    <main className="admin-orders-page">
      <section className="admin-orders-header">
        <PageNavigation
          breadcrumbs={[
            { label: "Home", to: "/" },
            { label: "Admin Dashboard", to: "/admin/dashboard" },
            { label: "Manage Orders", current: true },
          ]}
          fallback="/admin/dashboard"
        />
        <h1>Manage Orders</h1>
        <p>Review customer orders and update their status.</p>
      </section>

      {feedback && (
        <p
          className={`admin-orders-feedback admin-orders-${feedback.type}`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      )}

      {isLoading ? (
        <section className="admin-orders-state" role="status">
          Loading orders...
        </section>
      ) : errorMessage ? (
        <section className="admin-orders-state admin-orders-error" role="alert">
          <p>{errorMessage}</p>
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </section>
      ) : orders.length === 0 ? (
        <section className="admin-orders-state">
          <h2>No orders found</h2>
          <p>Customer orders will appear here after checkout.</p>
        </section>
      ) : (
        <section className="admin-orders-list" aria-label="All customer orders">
          {orders.map((order) => (
            <article className="admin-orders-card" key={order._id}>
              <div className="admin-orders-card-header">
                <div>
                  <span className="admin-orders-label">Order ID</span>
                  <h2>{shortenOrderId(order._id)}</h2>
                </div>
                <span className="admin-orders-status">{order.status}</span>
              </div>

              <p className="admin-orders-date">
                Ordered on {formatOrderDate(order.createdAt)}
              </p>

              <div className="admin-orders-customer">
                <p>
                  <span>Customer name</span>
                  <strong>{order.shippingDetails?.fullName || "Unavailable"}</strong>
                </p>
                <p>
                  <span>Customer email</span>
                  <strong>{order.shippingDetails?.email || "Unavailable"}</strong>
                </p>
              </div>

              <div className="admin-orders-products">
                {Array.isArray(order.products) &&
                  order.products.map((product, index) => (
                    <div
                      className="admin-orders-product"
                      key={`${order._id}-${product.productId}-${index}`}
                    >
                      <h3>{product.name}</h3>
                      <p>Quantity: {product.quantity}</p>
                    </div>
                  ))}
              </div>

              <div className="admin-orders-summary">
                <p>
                  <span>Total amount</span>
                  <strong>₹{order.totalAmount}</strong>
                </p>
                <p>
                  <span>Payment method</span>
                  <strong>{order.paymentMethod}</strong>
                </p>
              </div>

              <div className="admin-orders-update">
                <label htmlFor={`order-status-${order._id}`}>
                  Update status
                </label>
                <select
                  id={`order-status-${order._id}`}
                  value={order.status}
                  disabled={isUpdating}
                  onChange={(event) =>
                    handleStatusUpdate(order._id, event.target.value)
                  }
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default AdminOrders;
