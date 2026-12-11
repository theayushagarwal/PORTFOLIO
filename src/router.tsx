import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { viewTransitionTypes } from "./lib/view-transition";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultViewTransition: { types: viewTransitionTypes },
    defaultPreloadStaleTime: 0,
  });

  return router;
};
