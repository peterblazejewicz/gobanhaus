import { createBrowserRouter } from "react-router";
import { Root } from "./components/Root";
import { Home } from "./components/Home";
import { ErrorFallback } from "./components/ErrorFallback";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    ErrorBoundary: ErrorFallback,
    children: [
      { index: true, Component: Home },
    ],
  },
], {
  basename: import.meta.env.BASE_URL.replace(/\/$/, ''),
});
