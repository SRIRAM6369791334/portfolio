import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";

const root = document.getElementById("root");
if (!root) throw new Error("The application root is missing.");
const app = createRoot(root);
if (import.meta.env.DEV && location.pathname === "/tokens") {
  void import("./components/TokenPreview").then(({ TokenPreview }) =>
    app.render(<TokenPreview />),
  );
} else {
  app.render(<App />);
}
