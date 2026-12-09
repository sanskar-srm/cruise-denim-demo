"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { findProduct } from "./catalog";

export type BagItem = { id: string; size: string; quantity: number };
type OrderItem = BagItem & { name: string; price: number };
export type DemoOrder = { id: string; placedAt: string; items: OrderItem[]; stage: number };
type ShopData = { bag: BagItem[]; orders: DemoOrder[] };
const storageKey = "cruise-denims-shop-v1";
const empty: ShopData = { bag: [], orders: [] };

function isBagItem(value: unknown): value is BagItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<BagItem>;
  return typeof item.id === "string" && typeof item.size === "string" &&
    typeof item.quantity === "number" && Number.isSafeInteger(item.quantity) && item.quantity > 0;
}

function validBag(value: unknown): BagItem[] {
  return Array.isArray(value) ? value.filter(isBagItem).filter(item => findProduct(item.id)?.sizes.includes(item.size)) : [];
}

function isOrderItem(value: unknown): value is OrderItem {
  if (!isBagItem(value)) return false;
  const item = value as Partial<OrderItem>;
  return typeof item.name === "string" && typeof item.price === "number" && Number.isFinite(item.price) && item.price >= 0;
}

function isOrder(value: unknown): value is DemoOrder {
  if (!value || typeof value !== "object") return false;
  const order = value as Partial<DemoOrder>;
  return typeof order.id === "string" && typeof order.placedAt === "string" && Number.isFinite(Date.parse(order.placedAt)) &&
    typeof order.stage === "number" && Number.isInteger(order.stage) && order.stage >= 0 && order.stage < orderSteps.length &&
    Array.isArray(order.items) && order.items.length > 0 && order.items.every(isOrderItem);
}

function readShop(): ShopData {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    const legacy = localStorage.getItem("offform-bag");
    return { bag: legacy ? validBag(JSON.parse(legacy)) : [], orders: [] };
  }
  const parsed = JSON.parse(saved) as Partial<ShopData> | null;
  return {
    bag: validBag(parsed?.bag),
    orders: Array.isArray(parsed?.orders) ? parsed.orders.filter(isOrder) : [],
  };
}

export const orderSteps = [
  { label: "Order confirmed", detail: "The demo payment was approved and your order was created." },
  { label: "Packed", detail: "Your items are ready for simulated dispatch." },
  { label: "In transit", detail: "The demo order is on its way." },
  { label: "Delivered", detail: "The simulated delivery is complete." },
] as const;

export function orderTotal(order: DemoOrder) {
  return order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

type ShopContext = ShopData & {
  ready: boolean;
  count: number;
  subtotal: number;
  changeQuantity: (id: string, size: string, delta: number) => void;
  removeItem: (id: string, size: string) => void;
  placeOrder: () => DemoOrder | null;
  advanceOrder: (id: string) => void;
};

const Context = createContext<ShopContext | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(empty);
  const [ready, setReady] = useState(false);
  const latest = useRef(empty);

  useEffect(() => {
    try {
      latest.current = readShop();
      setState(latest.current);
    } catch { /* Storage may be unavailable in private browsing. */ }
    setReady(true);
  }, []);

  function save(next: ShopData) {
    latest.current = next;
    setState(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Keep the current session usable. */ }
  }

  function changeQuantity(id: string, size: string, delta: number) {
    if (!ready || !findProduct(id)?.sizes.includes(size)) return;
    const data = latest.current;
    const existing = data.bag.find(item => item.id === id && item.size === size);
    if (!existing && delta <= 0) return;
    const bag = existing
      ? data.bag.map(item => item === existing ? { ...item, quantity: item.quantity + delta } : item).filter(item => item.quantity > 0)
      : [...data.bag, { id, size, quantity: delta }];
    save({ ...data, bag });
  }

  function removeItem(id: string, size: string) {
    const data = latest.current;
    save({ ...data, bag: data.bag.filter(item => item.id !== id || item.size !== size) });
  }

  function placeOrder() {
    const data = latest.current;
    if (!ready || !data.bag.length) return null;
    const items = data.bag.flatMap(item => {
      const product = findProduct(item.id);
      return product ? [{ ...item, name: product.name, price: product.price }] : [];
    });
    if (!items.length) return null;
    const random = crypto.getRandomValues(new Uint32Array(1))[0];
    const id = `CD-${random.toString(16).toUpperCase().padStart(8, "0")}`;
    const order: DemoOrder = { id, items, placedAt: new Date().toISOString(), stage: 0 };
    save({ bag: [], orders: [order, ...data.orders] });
    return order;
  }

  function advanceOrder(id: string) {
    const data = latest.current;
    const orders = data.orders.map(order => order.id === id
      ? { ...order, stage: Math.min(order.stage + 1, orderSteps.length - 1) }
      : order);
    save({ ...data, orders });
  }

  const count = state.bag.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = state.bag.reduce((sum, item) => sum + (findProduct(item.id)?.price ?? 0) * item.quantity, 0);
  return <Context value={{ ...state, ready, count, subtotal, changeQuantity, removeItem, placeOrder, advanceOrder }}>{children}</Context>;
}

export function useShop() {
  const context = useContext(Context);
  if (!context) throw new Error("Shop state requires ShopProvider");
  return context;
}
