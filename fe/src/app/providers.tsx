import { Toaster } from "react-hot-toast";
import { AppRouter } from "./router";

export function AppProviders() {
  return (
    <>
      <AppRouter />
      <Toaster position="top-right" />
    </>
  );
}
