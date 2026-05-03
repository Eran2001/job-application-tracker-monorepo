import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { useLayoutEffect } from "react";
import { Toaster } from "sonner";
import { useUIStore } from "@/store";

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
});

function RootLayout() {
  const theme = useUIStore((s) => s.theme);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("no-transitions");
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    const raf = requestAnimationFrame(() =>
      root.classList.remove("no-transitions"),
    );
    return () => cancelAnimationFrame(raf);
  }, [theme]);

  return (
    <>
      <Outlet />
      <Toaster theme={theme} richColors closeButton position="top-center" />
    </>
  );
}
