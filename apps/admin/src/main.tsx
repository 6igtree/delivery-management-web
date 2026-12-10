import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  redirect,
  RouterProvider,
} from "@tanstack/react-router";
import { TransportProvider } from "@connectrpc/connect-query";
import { createConnectTransport } from "@connectrpc/connect-web";
import { DispatchPage } from "./dispatch";
import { DriversPage } from "./drivers";
import { OrdersPage } from "./orders";
import { PayoutPage } from "./payouts";
import { ShippersPage } from "./shippers";
import { VehiclesPage } from "./vehicles";
import "./style.css";

function Layout() {
  return (
    <>
      <nav>
        <Link to="/orders">受注</Link>
        <Link to="/dispatch">配車</Link>
        <Link to="/shippers">荷主</Link>
        <Link to="/drivers">ドライバー</Link>
        <Link to="/vehicles">車両</Link>
        <Link to="/payouts">支払い</Link>
      </nav>
      <Outlet />
    </>
  );
}

const rootRoute = createRootRoute({ component: Layout });
const routeTree = rootRoute.addChildren([
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    beforeLoad: () => {
      throw redirect({ to: "/shippers" });
    },
  }),
  createRoute({ getParentRoute: () => rootRoute, path: "/orders", component: OrdersPage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/dispatch", component: DispatchPage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/shippers", component: ShippersPage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/drivers", component: DriversPage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/vehicles", component: VehiclesPage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/payouts", component: PayoutPage }),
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
