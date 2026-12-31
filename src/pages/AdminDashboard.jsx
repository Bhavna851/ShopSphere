import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import PageNavigation from "../components/PageNavigation.jsx";
import "./AdminDashboard.css";

const STATUS_LIST = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const isNonNegativeNumber = (value) =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= 0;

const isValidDashboardData = (data) =>
  data !== null &&
  typeof data === "object" &&
  !Array.isArray(data) &&
  isNonNegativeNumber(data.totalOrders) &&
  isNonNegativeNumber(data.totalCustomers) &&
  isNonNegativeNumber(data.deliveredOrderValue) &&
  data.statusCounts !== null &&
  typeof data.statusCounts === "object" &&
  !Array.isArray(data.statusCounts) &&
  STATUS_LIST.every((status) =>
    isNonNegativeNumber(data.statusCounts[status]),
  );

function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadDashboardStats = async () => {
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
        const response = await fetch("/api/orders/dashboard", {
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
              "Admin access is required to view dashboard statistics.",
            );
          } else if (response.status >= 500) {
            setErrorMessage(
              "Unable to load dashboard statistics right now. Please try again.",
            );
          } else {
            setErrorMessage(
              data?.message ||
                "Unable to load dashboard statistics. Please try again.",
            );
          }
          return;
        }

        if (!isValidDashboardData(data)) {
          setErrorMessage(
            "The server returned invalid dashboard statistics.",
          );
          return;
        }

        setStats(data);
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
            "Unable to load dashboard statistics. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadDashboardStats();

    return () => controller.abort();
  }, [retryCount, token]);

  const handleRetry = () => {
    setRetryCount((currentCount) => currentCount + 1);
  };

  const hasZeroData =
    stats !== null &&
    stats.totalOrders === 0 &&
    stats.totalCustomers === 0 &&
    stats.deliveredOrderValue === 0 &&
    STATUS_LIST.every((status) => stats.statusCounts[status] === 0);

  return (
    <main className="admin-dashboard-page">
      <section className="admin-dashboard-header">
        <PageNavigation
          breadcrumbs={[
            { label: "Home", to: "/" },
            { label: "Admin Dashboard", current: true },
          ]}
          fallback="/"
        />
        <div className="admin-dashboard-heading">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Monitor ShopSphere orders and customer activity.</p>
          </div>
          <Link className="admin-dashboard-orders-link" to="/admin/orders">
            Manage Orders
          </Link>
        </div>
      </section>

      {isLoading ? (
        <section className="admin-dashboard-state" role="status">
          Loading dashboard statistics...
        </section>
      ) : errorMessage ? (
        <section
          className="admin-dashboard-state admin-dashboard-error"
          role="alert"
        >
          <p>{errorMessage}</p>
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </section>
      ) : stats === null ? (
        <section className="admin-dashboard-state">
          Dashboard statistics are unavailable.
        </section>
      ) : (
        <>
          {hasZeroData && (
            <section className="admin-dashboard-zero-state">
              No orders or registered customer accounts are available yet.
            </section>
          )}

          <section
            className="admin-dashboard-summary"
            aria-label="Dashboard summary"
          >
            <article className="admin-dashboard-card">
              <span>Total Orders</span>
              <strong>{stats.totalOrders}</strong>
            </article>
            <article className="admin-dashboard-card">
              <span>Total Customers</span>
              <strong>{stats.totalCustomers}</strong>
            </article>
            <article className="admin-dashboard-card">
              <span>Delivered Order Value</span>
              <strong>₹{stats.deliveredOrderValue}</strong>
            </article>
          </section>

          <section
            className="admin-dashboard-status-section"
            aria-labelledby="status-counts-title"
          >
            <h2 id="status-counts-title">Order Status Counts</h2>
            <div className="admin-dashboard-status-grid">
              {STATUS_LIST.map((status) => (
                <article
                  className="admin-dashboard-status-card"
                  key={status}
                >
                  <span>{status}</span>
                  <strong>{stats.statusCounts[status]}</strong>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default AdminDashboard;
