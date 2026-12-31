import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import "./Header.css";

function Header() {
  const navigate = useNavigate();
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { cartItems } = useCart();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getHeaderNavLinkClass = ({ isActive }) =>
    isActive
      ? "header-nav-link header-nav-link-active"
      : "header-nav-link";

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    <header>
      <Link className="shop-logo-link" to="/">
        <span className="shop-logo-mark" aria-hidden="true">S</span>
        <span className="shop-logo-text">
          <span>Shop</span>
          <span>Sphere</span>
        </span>
      </Link>

      <nav className="header-nav" aria-label="Main navigation">
        <NavLink className={getHeaderNavLinkClass} to="/" end>
          Home
        </NavLink>
        <NavLink className={getHeaderNavLinkClass} to="/products">
          Products
        </NavLink>
        <NavLink className={getHeaderNavLinkClass} to="/categories">
          Categories
        </NavLink>
        <NavLink
          className={({ isActive }) =>
            isActive
              ? "header-nav-link header-nav-link-active header-wishlist-link"
              : "header-nav-link header-wishlist-link"
          }
          to="/wishlist"
        >
          <span className="header-wishlist-icon" aria-hidden="true">
            ♥
          </span>
          Wishlist
        </NavLink>
        {isAuthenticated && currentUser?.role === "user" && (
          <NavLink className={getHeaderNavLinkClass} to="/orders">
            My Orders
          </NavLink>
        )}
        {isAuthenticated && currentUser?.role === "admin" && (
          <NavLink
            className={getHeaderNavLinkClass}
            to="/admin/dashboard"
          >
            Admin Dashboard
          </NavLink>
        )}
        {isAuthenticated && currentUser?.role === "admin" && (
          <NavLink className={getHeaderNavLinkClass} to="/admin/orders">
            Manage Orders
          </NavLink>
        )}
        {!isAuthenticated && (
          <NavLink
            className={({ isActive }) =>
              isActive
                ? "header-auth-link header-login-link header-auth-link-active"
                : "header-auth-link header-login-link"
            }
            to="/login"
          >
            Login
          </NavLink>
        )}
        {!isAuthenticated && (
          <NavLink
            className={({ isActive }) =>
              isActive
                ? "header-auth-link header-register-link header-auth-link-active"
                : "header-auth-link header-register-link"
            }
            to="/register"
          >
            Register
          </NavLink>
        )}
      </nav>

      {isAuthenticated && (
        <div className="auth-header-actions">
          <span className="auth-user-name">{currentUser?.name}</span>
          <button
            type="button"
            className="auth-logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      )}

      <button
        className="header-cart-button"
        type="button"
        aria-label={`Cart with ${cartCount} items`}
        onClick={() => navigate("/cart")}
      >
        <svg
          className="header-cart-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M7 7V5a5 5 0 0 1 10 0v2h3l-1 13H5L4 7h3Zm2 0h6V5a3 3 0 0 0-6 0v2Z" />
        </svg>
        <span className="header-cart-label">Cart</span>
        <span className="header-cart-badge">{cartCount}</span>
      </button>
    </header>
  );
}

export default Header;
