import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import PageNavigation from "../components/PageNavigation.jsx";
import { addToCart } from "../utils/cartutils";
import "./Wishlist.css";

function Wishlist() {
  const navigate = useNavigate();
  const { wishlist, setWishlist } = useWishlist();
  const { setCartItems } = useCart();

  const removeFromWishlist = (productId) => {
    setWishlist((previousItems) =>
      previousItems.filter((item) => item.id !== productId),
    );
  };

  const addWishlistItemToCart = (product) => {
    setCartItems((previousItems) =>
      addToCart(previousItems, product),
    );
  };

  return (
    <main className="wishlist-page">
      <section className="wishlist-page-header">
        <PageNavigation
          breadcrumbs={[
            { label: "Home", to: "/" },
            { label: "Wishlist", current: true },
          ]}
          fallback="/"
        />
        <h1>My Wishlist</h1>
        <p>
          {wishlist.length === 0
            ? "Saved products will appear here."
            : `${wishlist.length} ${
                wishlist.length === 1 ? "product" : "products"
              } saved for later.`}
        </p>
      </section>

      {wishlist.length === 0 ? (
        <section className="wishlist-page-empty">
          <span className="wishlist-page-empty-icon" aria-hidden="true">
            ♥
          </span>
          <h2>Your wishlist is empty</h2>
          <p>Save products you love and they will appear here.</p>
          <button type="button" onClick={() => navigate("/")}>
            Continue Shopping
          </button>
        </section>
      ) : (
        <section
          className="wishlist-page-grid"
          aria-label="Saved wishlist products"
        >
          {wishlist.map((item) => (
            <article className="wishlist-page-card" key={item.id}>
              <div className="wishlist-page-image">
                {item.image ? (
                  <img src={item.image} alt={item.name} />
                ) : (
                  <span aria-hidden="true">No image</span>
                )}
              </div>

              <div className="wishlist-page-content">
                <span className="wishlist-page-category">
                  {item.category}
                </span>
                <h2>{item.name}</h2>

                <div className="wishlist-page-meta">
                  <strong>₹{item.price}</strong>
                  <span>
                    <span aria-hidden="true">★</span> {item.rating}
                  </span>
                </div>

                <div className="wishlist-page-actions">
                  <button
                    className="wishlist-page-cart"
                    type="button"
                    onClick={() => addWishlistItemToCart(item)}
                  >
                    Add to Cart
                  </button>
                  <button
                    className="wishlist-page-remove"
                    type="button"
                    aria-label={`Remove ${item.name} from Wishlist`}
                    onClick={() => removeFromWishlist(item.id)}
                  >
                    <span aria-hidden="true">♥</span>
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {wishlist.length === 0 && (
        <Link className="wishlist-page-home-link" to="/">
          Return to Home
        </Link>
      )}
    </main>
  );
}

export default Wishlist;
