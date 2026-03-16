import { createContext, StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import App from "./App.jsx";

// Configure base URL from environment variable (set at build time via VITE_API_URL)
axios.defaults.baseURL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const Context = createContext({ isAuthenticated: false });

const AppWrapper = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(false);

  return (
    <Context.Provider
      value={{ isAuthenticated, setIsAuthenticated, user, setUser }}
    >
      <App />
    </Context.Provider>
  );
};

// Ensure single root across HMR
const container = document.getElementById("root");
if (!window.__root) {
  window.__root = createRoot(container);
}
window.__root.render(
  <StrictMode>
    <AppWrapper />
  </StrictMode>
);
