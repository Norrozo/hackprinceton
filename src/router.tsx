import { lazy, Suspense } from "react";
import NotFound from "./pages/NotFound";

const ScenarioSelect = lazy(() => import("./pages/ScenarioSelect"));
const Simulator = lazy(() => import("./pages/Simulator"));

function Loading() {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-background text-muted-foreground text-sm">
      Loading...
    </div>
  );
}

export const routers = [
  {
    path: "/",
    name: "home",
    element: (
      <Suspense fallback={<Loading />}>
        <ScenarioSelect />
      </Suspense>
    ),
  },
  {
    path: "/simulator/:scenarioId",
    name: "simulator",
    element: (
      <Suspense fallback={<Loading />}>
        <Simulator />
      </Suspense>
    ),
  },
  /* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */
  {
    path: "*",
    name: "404",
    element: <NotFound />,
  },
];

declare global {
  interface Window {
    __routers__: typeof routers;
  }
}

window.__routers__ = routers;
