import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(undefined);
const AUTH_STORAGE_KEY = "shopsphere-auth";

const sanitizeUser = (user) => {
  if (
    user === null ||
    typeof user !== "object" ||
    Array.isArray(user) ||
    typeof user.name !== "string" ||
    user.name.trim().length === 0 ||
    typeof user.email !== "string" ||
    user.email.trim().length === 0 ||
    (user.role !== "user" && user.role !== "admin")
  ) {
    return null;
  }

  return {
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

const removeStoredAuth = () => {
  try {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    return;
  }
};

const restoreAuth = () => {
  try {
    const storedAuth = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!storedAuth) {
      return { token: null, currentUser: null };
    }

    const parsedAuth = JSON.parse(storedAuth);
    const token =
      typeof parsedAuth?.token === "string" &&
      parsedAuth.token.trim().length > 0
        ? parsedAuth.token
        : null;
    const currentUser = sanitizeUser(parsedAuth?.user);

    if (!token || !currentUser) {
      removeStoredAuth();
      return { token: null, currentUser: null };
    }

    return { token, currentUser };
  } catch {
    removeStoredAuth();
    return { token: null, currentUser: null };
  }
};

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(restoreAuth);

  const login = useCallback((token, user) => {
    const safeUser = sanitizeUser(user);
    const safeToken =
      typeof token === "string" && token.trim().length > 0 ? token : null;

    if (!safeToken || !safeUser) {
      return false;
    }

    setAuthState({ token: safeToken, currentUser: safeUser });

    try {
      sessionStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ token: safeToken, user: safeUser }),
      );
    } catch {
      return true;
    }

    return true;
  }, []);

  const logout = useCallback(() => {
    removeStoredAuth();
    setAuthState({ token: null, currentUser: null });
  }, []);

  const value = useMemo(
    () => ({
      token: authState.token,
      currentUser: authState.currentUser,
      isAuthenticated: Boolean(authState.token && authState.currentUser),
      login,
      logout,
    }),
    [authState, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
