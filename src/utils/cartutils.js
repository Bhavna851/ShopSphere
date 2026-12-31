export const addToCart = (cartItems, product) => {
  const existingItem = cartItems.find(
    (item) => item.id === product.id
  );

  if (existingItem) {
    return cartItems.map((item) =>
      item.id === product.id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    );
  }

  return [...cartItems, { ...product, quantity: 1 }];
};

export const changeCartQuantity = (
  cartItems,
  productId,
  change
) => {
  return cartItems
    .map((item) =>
      item.id === productId
        ? { ...item, quantity: item.quantity + change }
        : item
    )
    .filter((item) => item.quantity > 0);
};

export const removeFromCart = (cartItems, productId) => {
  return cartItems.filter(
    (item) => item.id !== productId
  );
};

export const calculateCartTotal = (cartItems) => {
  return cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
};

export const validateCartData = (cartData) => {
  if (!Array.isArray(cartData)) {
    return [];
  }

  return cartData.filter((item) => {
    return (
      item !== null &&
      typeof item === "object" &&
      !Array.isArray(item) &&
      Number.isSafeInteger(item.id) &&
      item.id > 0 &&
      typeof item.name === "string" &&
      item.name.trim().length > 0 &&
      typeof item.price === "number" &&
      Number.isFinite(item.price) &&
      item.price >= 0 &&
      Number.isSafeInteger(item.quantity) &&
      item.quantity > 0
    );
  });
};
