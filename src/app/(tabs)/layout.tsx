import type { ReactNode } from "react";
import { ShopProvider } from "./shop-state";

export default function TabsLayout({ children }: { children: ReactNode }) {
  return <ShopProvider>{children}</ShopProvider>;
}
