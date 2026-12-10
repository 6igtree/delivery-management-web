import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { TransportProvider } from "@connectrpc/connect-query";
import { createConnectTransport } from "@connectrpc/connect-web";
import { PayoutPage } from "./payouts";

const rootRoute = createRootRoute();
const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: PayoutPage });
const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute]) });

const transport = createConnectTransport({ baseUrl: import.meta.env.VITE_API_URL || "http://localhost:8080" });
const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <TransportProvider transport={transport}>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </TransportProvider>,
);
