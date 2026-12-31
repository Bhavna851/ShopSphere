import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { validateCartData } from "../utils/cartutils";

const CartContext = createContext(undefined);

const loadCartState = () => {
  try {
    const savedCart = localStorage.getItem("shopsphere-cart");

    if (!savedCart) {
      return { cartItems: [], shouldWrite: true };
    }

    let parsedCart;
    try {
      parsedCart = JSON.parse(savedCart);
    } catch {
      console.warn("Saved cart data was malformed.");
      return { cartItems: [], shouldWrite: true };
    }

    if (!Array.isArray(parsedCart)) {
      console.warn("Saved cart data was invalid.");
      return { cartItems: [], shouldWrite: true };
    }

    const validatedCart = validateCartData(parsedCart);
    if (validatedCart.length !== parsedCart.length) {
      console.warn("Some saved cart entries were ignored.");
    }

    return { cartItems: validatedCart, shouldWrite: true };
  } catch {
    console.warn("Unable to read saved cart.");
    return { cartItems: [], shouldWrite: false };
  }
};

export const CartProvider = ({ children }) => {
  const [cartState, setCartState] = useState(loadCartState);
  const cartItems = cartState.cartItems;

  const setCartItems = useCallback((updater) => {
    setCartState((previousState) => ({
      ...previousState,
      cartItems:
        typeof updater === "function"
          ? updater(previousState.cartItems)
          : updater,
      shouldWrite: true,
    }));
  }, []);

  useEffect(() => {
    if (!cartState.shouldWrite) {
      return;
    }

    try {
      localStorage.setItem("shopsphere-cart", JSON.stringify(cartItems));
    } catch {
      console.warn("Unable to save cart.");
    }
  }, [cartItems, cartState.shouldWrite]);

  const value = useMemo(
    () => ({ cartItems, setCartItems }),
    [cartItems, setCartItems],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
};
