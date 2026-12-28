import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { findItem, type MenuItem } from "../data/menu";
import { SITE } from "../data/site";

export type Line = {
  key: string;
  id: string;
  qty: number;
  size?: string;
  choice?: string;
  extras: string[];
  toppings: string[];
  note?: string;
};
export type Mode = "pickup" | "delivery";
export type Customer = { name: string; phone: string; address: string; note: string };

const cents = (n: number) => Math.round(n * 100);
export const money = (n: number) => `$${n.toFixed(2)}`;

export function unitPrice(item: MenuItem, size?: string, extras: string[] = []) {
  const base = item.sizes?.find((s) => s.label === size)?.price ?? item.price;
  const add = (item.extras ?? [])
    .filter((e) => extras.includes(e.label))
    .reduce((t, e) => t + cents(e.price), 0);
  return (cents(base) + add) / 100;
}

export function lineTotal(line: Line) {
  const item = findItem(line.id);
  if (!item) return 0;
  return (cents(unitPrice(item, line.size, line.extras)) * line.qty) / 100;
}

export function lineDetails(line: Line) {
  return [line.size, line.choice, ...line.toppings, ...line.extras].filter(Boolean).join(", ");
}

export function orderMessage(lines: Line[], total: number, mode: Mode, c: Customer) {
  const out = [`*New order, ${SITE.name}*`, mode === "delivery" ? "Delivery" : "Pickup", ""];
  for (const l of lines) {
    const item = findItem(l.id);
    if (!item) continue;
    out.push(`${l.qty} x ${item.name}, ${money(lineTotal(l))}`);
    const d = lineDetails(l);
    if (d) out.push(`   ${d}`);
    if (l.note) out.push(`   Note: ${l.note}`);
  }
  out.push("", `*Total: ${money(total)}*`);
  if (mode === "delivery") out.push("(delivery fee not included)");
  out.push("", `Name: ${c.name}`, `Phone: ${c.phone}`);
  if (mode === "delivery") out.push(`Address: ${c.address}`);
  if (c.note) out.push(`Note: ${c.note}`);
  return out.join("\n");
}

type Ctx = {
  lines: Line[];
  count: number;
  total: number;
  mode: Mode;
  customer: Customer;
  setMode: (m: Mode) => void;
  setCustomer: (c: Customer) => void;
  add: (l: Omit<Line, "key">) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
};
const CartContext = createContext<Ctx | null>(null);
const STORE = "picassos-order-v1";
const EMPTY: Customer = { name: "", phone: "", address: "", note: "" };

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [mode, setMode] = useState<Mode>("pickup");
  const [customer, setCustomer] = useState<Customer>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "null");
      if (saved) {
        setLines((saved.lines ?? []).filter((l: Line) => findItem(l.id)));
        if (saved.mode === "delivery" && SITE.delivery) setMode("delivery");
        setCustomer({ ...EMPTY, ...saved.customer });
      }
    } catch {
      /* storage is optional */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ lines, mode, customer }));
    } catch {
      /* storage is optional */
    }
  }, [ready, lines, mode, customer]);

  const value = useMemo<Ctx>(
    () => ({
      lines,
      mode,
      customer,
      setMode,
      setCustomer,
      count: lines.reduce((t, l) => t + l.qty, 0),
      total: lines.reduce((t, l) => t + cents(lineTotal(l)), 0) / 100,
      add: (l) => {
        const key = JSON.stringify([l.id, l.size, l.choice, l.extras, l.toppings, l.note]);
        setLines((prev) =>
          prev.some((p) => p.key === key)
            ? prev.map((p) => (p.key === key ? { ...p, qty: p.qty + l.qty } : p))
            : [...prev, { ...l, key }],
        );
      },
      setQty: (key, qty) =>
        setLines((prev) =>
          qty < 1 ? prev.filter((p) => p.key !== key) : prev.map((p) => (p.key === key ? { ...p, qty } : p)),
        ),
      clear: () => {
        setLines([]);
        setCustomer((c) => ({ ...c, note: "" }));
      },
    }),
    [lines, mode, customer],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
