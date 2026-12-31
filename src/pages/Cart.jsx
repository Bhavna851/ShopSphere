import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import PageNavigation from "../components/PageNavigation.jsx";
import {
  calculateCartTotal,
  changeCartQuantity,
  removeFromCart,
} from "../utils/cartutils";
import "./Cart.css";

function Cart() {
  const navigate = useNavigate();
  const { cartItems, setCartItems } = useCart();
  const cartTotal = calculateCartTotal(cartItems);

  const updateQuantity = (productId, change) => {
    setCartItems((previousItems) =>
      changeCartQuantity(previousItems, productId, change),
    );
  };

  const removeItem = (productId) => {
    setCartItems((previousItems) =>
      removeFromCart(previousItems, productId),
    );
  };

  return (
    <main className="cart-page">
      <section className="cart-header">
        <PageNavigation
          breadcrumbs={[
            { label: "Home", to: "/" },
            { label: "Cart", current: true },
          ]}
          fallback="/"
        />
        <h1>Your Cart</h1>
        <p>Review your items before continuing to checkout.</p>
      </section>

      {cartItems.length === 0 ? (
        <section className="cart-empty">
          <h2>Your cart is empty</h2>
          <p>Add products to your cart and they will appear here.</p>
          <button type="button" onClick={() => navigate("/")}>
            Continue Shopping
          </button>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-products" aria-label="Cart products">
            {cartItems.map((item) => (
              <article className="cart-product" key={item.id}>
                <div className="cart-product-image">
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <span aria-hidden="true">No image</span>
                  )}
                </div>

                <div className="cart-product-details">
                  <h2>{item.name}</h2>
                  <p>Price: ₹{item.price}</p>

                  <div className="cart-quantity">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name} quantity`}
                      onClick={() => updateQuantity(item.id, -1)}
                    >
                      -
                    </button>
                    <span aria-label={`${item.name} quantity`}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.name} quantity`}
                      onClick={() => updateQuantity(item.id, 1)}
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="cart-remove"
                    type="button"
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
                  </button>
                </div>

                <div className="cart-product-subtotal">
                  <span>Subtotal</span>
                  <strong>₹{item.price * item.quantity}</strong>
                </div>
              </article>
            ))}
          </section>

          <aside className="cart-summary">
            <h2>Order Summary</h2>
            <div className="cart-summary-line">
              <span>Items</span>
              <strong>
                {cartItems.reduce(
                  (total, item) => total + item.quantity,
                  0,
                )}
              </strong>
            </div>
            <div className="cart-summary-total">
              <span>Total</span>
              <strong>₹{cartTotal}</strong>
            </div>

            <button
              className="cart-primary-button"
              type="button"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </button>
            <button
              className="cart-secondary-button"
              type="button"
              onClick={() => navigate("/")}
            >
              Continue Shopping
            </button>
            <button
              className="cart-clear"
              type="button"
              onClick={() => setCartItems([])}
            >
              Clear Cart
            </button>
          </aside>
        </div>
      )}

      {cartItems.length === 0 && (
        <Link className="cart-empty-link" to="/">
          Return to Home
        </Link>
      )}
    </main>
  );
}

export default Cart;
