import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
  RouterProvider,
} from "@tanstack/react-router";
import { TransportProvider } from "@connectrpc/connect-query";
import { createConnectTransport } from "@connectrpc/connect-web";
import { AppFrame, Screen } from "./app-frame";
import { DriversPage } from "./drivers";
import { PayoutPage } from "./payouts";
import { ShippersPage } from "./shippers";
import { VehiclesPage } from "./vehicles";
import "./index.css";
import "./legacy.css";

const rootRoute = createRootRoute({ component: AppFrame });
const routeTree = rootRoute.addChildren([
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    beforeLoad: () => {
      throw redirect({ to: "/shippers" });
    },
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/shippers",
    component: () => (
      <Screen>
        <ShippersPage />
      </Screen>
    ),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/drivers",
    component: () => (
      <Screen>
        <DriversPage />
      </Screen>
    ),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/vehicles",
    component: () => (
      <Screen>
        <VehiclesPage />
      </Screen>
    ),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/payouts",
    component: () => (
      <Screen>
        <PayoutPage />
      </Screen>
    ),
  }),
  ...(import.meta.env.DEV
    ? [
        createRoute({
          getParentRoute: () => rootRoute,
          path: "/styleguide",
          component: lazyRouteComponent(() => import("./styleguide"), "StyleguidePage"),
        }),
      ]
    : []),
]);
const router = createRouter({ routeTree });

const transport = createConnectTransport({ baseUrl: import.meta.env.VITE_API_URL || "http://localhost:8080" });
const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <TransportProvider transport={transport}>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </TransportProvider>,
);
