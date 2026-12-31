
import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { useCart } from "./context/CartContext.jsx";
import { useWishlist } from "./context/WishlistContext.jsx";
import "./App.css";
import {
  addToCart,
} from "./utils/cartutils";

function App() {
const navigate = useNavigate();
const { currentUser, isAuthenticated, logout } = useAuth();
const { cartItems, setCartItems } = useCart();

const [products, setProducts] = useState([]);
const [isProductsLoading, setIsProductsLoading] = useState(true);
const [productsError, setProductsError] = useState("");

useEffect(() => {
  const controller = new AbortController();

  const loadProducts = async () => {
    try {
      const response = await fetch("/api/products", {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Failed to load products (HTTP ${response.status}).`);
      }

      const productData = await response.json();

      if (!Array.isArray(productData)) {
        throw new Error("The products API returned an invalid response.");
      }

      setProducts(productData);
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      setProductsError(
        error instanceof Error ? error.message : "Unable to load products."
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsProductsLoading(false);
      }
    }
  };

  loadProducts();

  return () => controller.abort();
}, []);

const [searchTerm, setSearchTerm] = useState("");
const [selectedCategory, setSelectedCategory] = useState("All");
const [selectedProduct, setSelectedProduct] = useState(null);
const [sortOption, setSortOption] = useState("default");
const { wishlist, setWishlist } = useWishlist();

  const categories = [
  { name: "Electronics", icon: "💻" },
  { name: "Fashion", icon: "👗" },
  { name: "Home & Living", icon: "🏠" },
  { name: "Beauty & Personal Care", icon: "✨" },
];

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

const filteredProducts = products.filter((product) => {
  const matchesSearch = product.name
    .toLowerCase()
      .includes(normalizedSearchTerm);

  const matchesCategory =
    selectedCategory === "All" ||
    product.category === selectedCategory;

  return matchesSearch && matchesCategory;
});
const sortedProducts = [...filteredProducts].sort((a, b) => {
  if (sortOption === "lowToHigh") {
    return a.price - b.price;
  }

  if (sortOption === "highToLow") {
    return b.price - a.price;
  }

  if (sortOption === "nameAZ") {
    return a.name.localeCompare(b.name);
  }

  if (sortOption === "nameZA") {
    return b.name.localeCompare(a.name);
  }

  return 0;
});

const handleLogout = () => {
  logout();
  navigate("/");
};

const getHeaderNavLinkClass = ({ isActive }) =>
  isActive
    ? "header-nav-link header-nav-link-active"
    : "header-nav-link";

  return (
    <div>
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
          aria-label={`Cart with ${cartItems.reduce(
            (total, item) => total + item.quantity,
            0,
          )} items`}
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
          <span className="header-cart-badge">
            {cartItems.reduce((total, item) => total + item.quantity, 0)}
          </span>
        </button>

  </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <p className="hero-eyebrow">Curated picks for everyday life</p>
            <h1>
              <span>Discover your</span>
              <span className="hero-title-accent">next favorite.</span>
            </h1>
            <p className="hero-subtitle">
              Explore quality electronics, fashion, home essentials and
              personal care products, all in one convenient place.
            </p>
            <div className="hero-actions">
              <button
                className="hero-primary-button"
                type="button"
                onClick={() => navigate("/products")}
              >
                Shop Now
                <span aria-hidden="true">→</span>
              </button>
              <Link className="hero-secondary-link" to="/categories">
                Browse Categories
              </Link>
            </div>
            <div className="hero-trust" aria-label="ShopSphere highlights">
              <span>Curated products</span>
              <span>Easy shopping</span>
              <span>Cash on Delivery</span>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-glow"></div>
            <div className="hero-showcase-card">
              <div className="hero-showcase-icon">
                <svg viewBox="0 0 24 24">
                  <path d="M7 7V5a5 5 0 0 1 10 0v2h3l-1 13H5L4 7h3Zm2 0h6V5a3 3 0 0 0-6 0v2Z" />
                </svg>
              </div>
              <div className="hero-showcase-copy">
                <span>Today&apos;s edit</span>
                <strong>Everyday favorites</strong>
              </div>
            </div>
            <div className="hero-floating-chip hero-chip-one">
              <span>One</span>
              <small>Convenient place</small>
            </div>
            <div className="hero-floating-chip hero-chip-two">
              <span>4</span>
              <small>Categories</small>
            </div>
          </div>
        </section>

        <section className="categories">
  <p className="categories-eyebrow">Shop by interest</p>
  <h2>Explore Categories</h2>
  <p className="categories-intro">
    Find everyday favorites across our most popular collections.
  </p>

  <div className="category-grid">
    {categories.map((category) => (
      <button
        type="button"
        className={`category-card ${
          selectedCategory === category.name
            ? "category-card-selected"
            : ""
        }`}
        key={category.name}
        aria-pressed={selectedCategory === category.name}
        onClick={() => setSelectedCategory(category.name)}
      >
        <span className="category-card-icon" aria-hidden="true">
          {category.icon}
        </span>
        <span className="category-card-copy">
          <h3>{category.name}</h3>
          <small>Explore collection</small>
        </span>
      </button>
    ))}
  </div>
  <div className="category-all-wrapper">
    <button
      className={`category-all-button ${
        selectedCategory === "All" ? "category-all-button-selected" : ""
      }`}
      type="button"
      aria-pressed={selectedCategory === "All"}
      onClick={() => setSelectedCategory("All")}
    >
      All Products
    </button>
  </div>
</section>

<section className="featured-products">
  <h2>Featured Products</h2>

  <input
    type="text"
    placeholder="Search products..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />
  <select
  value={sortOption}
  onChange={(e) => setSortOption(e.target.value)}
>
  <option value="default">Default Sorting</option>
  <option value="lowToHigh">Price: Low to High</option>
  <option value="highToLow">Price: High to Low</option>
  <option value="nameAZ">Name: A to Z</option>
  <option value="nameZA">Name: Z to A</option>
</select>

  <div className="product-grid">
  {isProductsLoading ? (
    <p role="status">Loading products...</p>
  ) : productsError ? (
    <p role="alert">{productsError}</p>
  ) : sortedProducts.length > 0 ? (
    sortedProducts.map((product) => (
      <div className="product-card product-card-featured" key={product.id}>
        <div className="product-image product-image-featured">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-card-content">
          <span className="product-card-category">{product.category}</span>
          <h3>{product.name}</h3>

          <div className="product-card-meta">
            <p className="product-card-price">₹{product.price}</p>
            <p className="product-card-rating">
              <span aria-hidden="true">★</span>
              <span>{product.rating}</span>
            </p>
          </div>

          <div className="product-card-actions">
            <button
              className="product-card-action product-card-details"
              type="button"
              onClick={() => setSelectedProduct(product)}
            >
              View Details
            </button>
            <button
              className="product-card-action product-card-wishlist"
              type="button"
              aria-label={
                wishlist.some((item) => item.id === product.id)
                  ? "Remove from Wishlist"
                  : "Add to Wishlist"
              }
              aria-pressed={wishlist.some(
                (item) => item.id === product.id,
              )}
              onClick={() => {
                const alreadyExists = wishlist.some(
                  (item) => item.id === product.id
                );

                if (alreadyExists) {
                  setWishlist((previousItems) =>
                    previousItems.filter(
                      (item) => item.id !== product.id
                    )
                  );
                } else {
                  setWishlist((previousItems) => [
                    ...previousItems,
                    product
                  ]);
                }
              }}
            >
              <span aria-hidden="true">
                {wishlist.some((item) => item.id === product.id)
                  ? "♥"
                  : "♡"}
              </span>
              <span>
                {wishlist.some((item) => item.id === product.id)
                  ? "Saved"
                  : "Wishlist"}
              </span>
            </button>
            <button
              className="product-card-action product-card-cart"
              type="button"
              onClick={() => {
                setCartItems((previousItems) =>
                  addToCart(previousItems, product)
                );
              }}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    ))
  ) : (
    <p>No products found.</p>
  )}
</div>
</section>
{selectedProduct && (
  <section className="product-details">

    <button onClick={() => setSelectedProduct(null)}>
      Back to Products
    </button>

    <div className="product-details-content">

      <div className="product-details-image">
        <img
          src={selectedProduct.image}
          alt={selectedProduct.name}
        />
      </div>

      <div className="product-details-info">
        <h2>{selectedProduct.name}</h2>

        <p>Price: ₹{selectedProduct.price}</p>

        <p>Rating: ⭐ {selectedProduct.rating}</p>

        <p>Category: {selectedProduct.category}</p>

        <p>{selectedProduct.description}</p>
      </div>

    </div>
  </section>
)}

      </main>
    </div>
  );
}

export default App;