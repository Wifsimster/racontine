import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import App from "./App";
import { RouteError } from "./components/RouteError";
import { startAnalytics } from "./lib/analytics";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import Timeline from "./pages/Timeline";
import Capture from "./pages/Capture";
import Review from "./pages/Review";
import Share from "./pages/Share";
import Invite from "./pages/Invite";
import Proches from "./pages/Proches";
import Account from "./pages/Account";
import Abonnement from "./pages/Abonnement";
import Settings from "./pages/Settings";
import Administration from "./pages/Administration";
import Tendances from "./pages/Tendances";
import Livre from "./pages/Livre";

const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/reset-password", element: <ResetPassword /> },
      { path: "/invite/:token", element: <Invite /> },
      {
        path: "/",
        element: <App />,
        children: [
          { index: true, element: <Timeline /> },
          { path: "capture", element: <Capture /> },
          { path: "entries/:id", element: <Review /> },
          { path: "tendances", element: <Tendances /> },
          { path: "livre", element: <Livre /> },
          { path: "partage", element: <Share /> },
          { path: "proches", element: <Proches /> },
          { path: "compte", element: <Account /> },
          { path: "abonnement", element: <Abonnement /> },
          { path: "administration", element: <Administration /> },
          { path: "reglages", element: <Settings /> },
        ],
      },
    ],
  },
]);

startAnalytics();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
