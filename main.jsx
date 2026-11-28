import React from "react";
import ReactDOM from "react-dom/client";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App.jsx";
import { PERSISTED, writeCache } from "./cache";
import { ToastHost } from "./components/Toasts.jsx";
import "./index.css";

const queryClient = new QueryClient({
  queryCache: new QueryCache(),
  mutationCache: new MutationCache(),
  defaultOptions: { queries: { gcTime: 10 * 60_000, retry: 1, refetchOnWindowFocus: true } },
});

// every successful fetch / cache update is mirrored to localStorage (instant first paint next visit)
queryClient.getQueryCache().subscribe((event) => {
  if (event?.type === "updated" && event.action?.type === "success") {
    const key = event.query.queryKey;
    if (PERSISTED.includes(key[0])) writeCache(key, event.query.state.data);
  }
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <App />
    <ToastHost />
  </QueryClientProvider>
);
