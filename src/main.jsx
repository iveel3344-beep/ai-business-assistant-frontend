import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import App from "./App.jsx";
import PublicDemo from "./PublicDemo.jsx";

const path = window.location.pathname;

function Root() {
  if (path === "/public" || path === "/public/") {
    return <PublicDemo />;
  }

  return <App />;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Root />
  </StrictMode>
);