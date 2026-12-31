import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const WishlistContext = createContext(undefined);

const loadWishlistState = () => {
  try {
    const savedWishlist = localStorage.getItem("shopsphere-wishlist");

    if (!savedWishlist) {
      return { wishlist: [], shouldWrite: true };
    }

    let parsedWishlist;
    try {
      parsedWishlist = JSON.parse(savedWishlist);
    } catch {
      console.warn("Saved wishlist data was malformed.");
      return { wishlist: [], shouldWrite: true };
    }

    if (!Array.isArray(parsedWishlist)) {
      console.warn("Saved wishlist data was invalid.");
      return { wishlist: [], shouldWrite: true };
    }

    return { wishlist: parsedWishlist, shouldWrite: true };
  } catch {
    console.warn("Unable to read saved wishlist.");
    return { wishlist: [], shouldWrite: false };
  }
};

export const WishlistProvider = ({ children }) => {
  const [wishlistState, setWishlistState] = useState(loadWishlistState);
  const wishlist = wishlistState.wishlist;

  const setWishlist = useCallback((updater) => {
    setWishlistState((previousState) => ({
      ...previousState,
      wishlist:
        typeof updater === "function"
          ? updater(previousState.wishlist)
          : updater,
      shouldWrite: true,
    }));
  }, []);

  useEffect(() => {
    if (!wishlistState.shouldWrite) {
      return;
    }

    try {
      localStorage.setItem(
        "shopsphere-wishlist",
        JSON.stringify(wishlist),
      );
    } catch {
      console.warn("Unable to save wishlist.");
    }
  }, [wishlist, wishlistState.shouldWrite]);

  const value = useMemo(
    () => ({ wishlist, setWishlist }),
    [wishlist, setWishlist],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useWishlist = () => {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }

  return context;
};
