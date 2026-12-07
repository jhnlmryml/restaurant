"use client";

import { useMemo, useSyncExternalStore } from "react";
import { dishes, maxQuantity, parseCart } from "./dishes";

const storageKey = "saloob:cart:v1";
let memory = "{}";
const notify = "saloob:cart-change";

function snapshot() {
  try {
    return window.localStorage.getItem(storageKey) ?? "{}";
  } catch {
    return memory;
  }
}

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(notify, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(notify, update);
  };
}

function decode(raw: string) {
  try { return parseCart(JSON.parse(raw)); } catch { return {}; }
}

function store(cart: Record<string, number>) {
  memory = JSON.stringify(cart);
  try { window.localStorage.setItem(storageKey, memory); } catch { /* Memory-only cart. */ }
  window.dispatchEvent(new Event(notify));
}

export function useCart() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "{}");
  const cart = useMemo(() => decode(raw), [raw]);
  const rows = dishes.filter(dish => cart[dish.id]).map(dish => ({ dish, qty: cart[dish.id] }));
  const count = rows.reduce((sum, { qty }) => sum + qty, 0);
  const total = rows.reduce((sum, { dish, qty }) => sum + dish.price * qty, 0);

  function adjust(id: string, change: number) {
    const current = decode(snapshot());
    const next = Math.min(maxQuantity, Math.max(0, (current[id] ?? 0) + change));
    if (next) current[id] = next;
    else delete current[id];
    store(current);
  }

  function complete(ordered: Record<string, number>) {
    const current = decode(snapshot());
    Object.entries(ordered).forEach(([id, qty]) => {
      if ((current[id] ?? 0) <= qty) delete current[id];
      else current[id] -= qty;
    });
    store(current);
  }

  return { cart, rows, count, total, adjust, complete };
}
