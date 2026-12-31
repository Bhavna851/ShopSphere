import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { addToCart } from "../utils/cartutils";
import "./ProductDetails.css";

const isValidProductId = (value) => {
  const numericId = Number(value);
  return Number.isSafeInteger(numericId) && numericId > 0;
};

function ProductDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const routeProduct = location.state?.product;
  const canUseRouteProduct =
    routeProduct &&
    typeof routeProduct === "object" &&
    Number(routeProduct.id) === Number(id);
  const [fetchResult, setFetchResult] = useState(null);
  const { setCartItems } = useCart();
  const { wishlist, setWishlist } = useWishlist();

  useEffect(() => {
    if (canUseRouteProduct) {
      return;
    }

    if (!isValidProductId(id)) {
      return;
    }

    const controller = new AbortController();

    const loadProduct = async () => {
      try {
        const response = await fetch(`/api/products/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });

        if (response.status === 404) {
          setFetchResult({
            id,
            product: null,
            error: "",
            notFound: true,
          });
          return;
        }

        if (!response.ok) {
          throw new Error(
            `Failed to load product (HTTP ${response.status}).`,
          );
        }

        const productData = await response.json();

        if (
          !productData ||
          typeof productData !== "object" ||
          Array.isArray(productData)
        ) {
          throw new Error("The products API returned an invalid response.");
        }

        setFetchResult({
          id,
          product: productData,
          error: "",
          notFound: false,
        });
      } catch (loadError) {
        if (controller.signal.aborted) {
          return;
        }

        setFetchResult({
          id,
          product: null,
          error:
            loadError instanceof Error
              ? loadError.message
              : "Unable to load product.",
          notFound: false,
        });
      }
    };

    loadProduct();

    return () => controller.abort();
  }, [canUseRouteProduct, id, routeProduct]);

  const fetchedForId = fetchResult?.id === id;
  const product = canUseRouteProduct
    ? routeProduct
    : fetchedForId
      ? fetchResult.product
      : null;
  const error = !canUseRouteProduct && fetchedForId
    ? fetchResult.error
    : "";
  const notFound =
    !canUseRouteProduct &&
    (!isValidProductId(id) ||
      (fetchedForId && fetchResult.notFound));
  const isLoading =
    !canUseRouteProduct &&
    isValidProductId(id) &&
    !fetchedForId;

  const isSaved =
    product &&
    wishlist.some((item) => item.id === product.id);

  const handleAddToCart = () => {
    setCartItems((previousItems) =>
      addToCart(previousItems, product),
    );
  };

  const handleWishlist = () => {
    if (isSaved) {
      setWishlist((previousItems) =>
        previousItems.filter((item) => item.id !== product.id),
      );
      return;
    }

    setWishlist((previousItems) => [...previousItems, product]);
  };

  return (
    <div className="product-details-page">
      <Header />
      <main className="product-details-main">
        <button
          className="product-details-back"
          type="button"
          onClick={() => navigate("/products")}
        >
          <span aria-hidden="true">←</span>
          Back to Products
        </button>

        {isLoading ? (
          <section className="product-details-state" role="status">
            Loading product...
          </section>
        ) : error ? (
          <section className="product-details-state" role="alert">
            <h1>Unable to load product</h1>
            <p>{error}</p>
            <button type="button" onClick={() => navigate("/products")}>
              Back to Products
            </button>
          </section>
        ) : notFound || !product ? (
          <section className="product-details-state">
            <h1>Product not found</h1>
            <p>The requested product does not exist.</p>
            <button type="button" onClick={() => navigate("/products")}>
              Back to Products
            </button>
          </section>
        ) : (
          <section className="product-details">
            <div className="product-details-breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/products">Products</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{product.name}</span>
            </div>

            <div className="product-details-content">
              <div className="product-details-image">
                <img src={product.image} alt={product.name} />
              </div>

              <div className="product-details-info">
                <span className="product-details-category">
                  {product.category}
                </span>
                <h1>{product.name}</h1>
                <div className="product-details-meta">
                  <strong>₹{product.price}</strong>
                  <span>
                    <span aria-hidden="true">★</span> {product.rating}
                  </span>
                </div>
                <p className="product-details-description">
                  {product.description}
                </p>
                <div className="product-details-actions">
                  <button
                    className="product-details-cart"
                    type="button"
                    onClick={handleAddToCart}
                  >
                    Add to Cart
                  </button>
                  <button
                    className="product-details-wishlist"
                    type="button"
                    aria-pressed={isSaved}
                    onClick={handleWishlist}
                  >
                    <span aria-hidden="true">{isSaved ? "♥" : "♡"}</span>
                    {isSaved ? "Saved" : "Add to Wishlist"}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default ProductDetails;
