import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";

const root = document.getElementById("root");
if (!root) {
  document.body.textContent = "Application failed to load.";
  throw new Error("Missing #root element in index.html");
}

createRoot(root).render(<App />);
