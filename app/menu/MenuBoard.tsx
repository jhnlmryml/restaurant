"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Minus, Plus, ShoppingBag, Utensils } from "lucide-react";
import { gsap } from "gsap";
import { categories, dishes, dishImage, maxQuantity, peso, type Category, type Dish } from "./dishes";
import MarketDialog from "./MarketDialog";
import { useCart } from "./useCart";

type Stage = "basket" | "checkout" | "receipt";
const categoryLabels: Record<Category, string> = {
  "All dishes": "All dishes", Pampagana: "Starters", Ulam: "Mains", Panghimagas: "Sweets",
};
const special = dishes[0];

function Quantity({ title, value, min, max = maxQuantity, change }: {
  title: string; value: number; min: number; max?: number; change: (delta: number) => void;
}) {
  return <div className="market-stepper">
    <button type="button" aria-label={`Decrease ${title} quantity`} disabled={value <= min} onClick={() => change(-1)}><Minus size={14} /></button>
    <output aria-label={`${title} quantity`}>{value}</output>
    <button type="button" aria-label={`Increase ${title} quantity`} disabled={value >= max} onClick={() => change(1)}><Plus size={14} /></button>
  </div>;
}

function Hero({ onOpen }: { onOpen: () => void }) {
  return <section className="market-hero">
    <div className="market-hero-ink">
      <p className="market-meta"><span className="market-sun" aria-hidden="true">✳</span> The Filipino kitchen</p>
      <h1><em>The</em><span><b>MENU</b></span></h1>
      <p className="market-hero-copy">Smoky off the grill. Bright from the sea.<br />Pick your favorites and take a little SALOOB home.</p>
      <a className="market-browse" href="#menu-board">Browse the dishes <ArrowDown size={16} /></a>
    </div>
    <div className="market-hero-art">
      <svg className="market-scribble" viewBox="0 0 150 90" fill="none" aria-hidden="true">
        <path d="M5 11c25 31 95 43 80 18-14-23-45 11-19 29 22 17 53 11 75-3m-14-3 15 2-5 15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <button className="market-special" onClick={onOpen} aria-label="See Chicken Inasal details">
        <span className="market-special-image"><Image src={dishImage(special)} alt="Charcoal-grilled chicken inasal with garlic rice and calamansi" fill sizes="(max-width: 650px) 72vw, 35vw" preload /></span>
        <span className="market-special-caption"><span>Chicken Inasal</span><ArrowUpRight size={22}/></span>
      </button>
      <span className="market-stamp" aria-hidden="true"><Utensils size={21} />House<br />favorite</span>
    </div>
  </section>;
}

export default function MenuBoard() {
  const shop = useRef<HTMLElement>(null);
  const collection = useRef<HTMLDivElement>(null);
  const bagButton = useRef<HTMLButtonElement>(null);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [category, setCategory] = useState<Category>("All dishes");
  const [detail, setDetail] = useState<Dish | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [stage, setStage] = useState<Stage | null>(null);
  const [added, setAdded] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [sending, setSending] = useState(false);
  const sendLock = useRef(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState({ reference: "", total: 0 });
  const orderAttempt = useRef({ signature: "", id: "" });
  const basket = useCart();
  const filtered = dishes.filter(dish => category === "All dishes" || dish.category === category);

  useLayoutEffect(() => {
    const motion = gsap.matchMedia(shop.current!);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".market-hero h1 b", { yPercent: 105, rotate: 3, duration: 0.78, ease: "power4.out" });
      gsap.from(".market-special", { y: 26, rotate: -4, duration: 0.88, ease: "power3.out" });
      gsap.from(".market-stamp", { scale: 1.3, opacity: 0, delay: 0.26, duration: 0.35, ease: "back.out(2)" });
    });
    return () => motion.revert();
  }, []);
  useLayoutEffect(() => {
    const motion = gsap.matchMedia(collection.current!);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".market-dish", { opacity: 0, y: 18, stagger: 0.035, duration: 0.34, ease: "power2.out" });
    });
    return () => motion.revert();
  }, [category]);
  useEffect(() => () => { if (addedTimer.current) clearTimeout(addedTimer.current); }, []);

  function add(dish: Dish, qty: number) {
    basket.adjust(dish.id, qty);
    setDetail(null);
    setAdded(dish.id);
    setAnnouncement(`${qty} × ${dish.name} added to your basket.`);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => { setAdded(""); setAnnouncement(""); }, 1600);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(bagButton.current, { rotate: -3, scale: 1.05 }, { rotate: 0, scale: 1, duration: .45, ease: "back.out(3)", overwrite: true });
    }
  }
  function openDish(dish: Dish) { setQuantity(1); setDetail(dish); }
  function openBasket() { setStage("basket"); setError(""); }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendLock.current || !basket.count) return;
    const form = new FormData(event.currentTarget);
    const payload = { items: basket.cart, name: String(form.get("name") ?? "").trim(), phone: String(form.get("phone") ?? "").trim(), notes: String(form.get("notes") ?? "").trim() };
    if (!payload.name || payload.phone.replace(/\D/g, "").length < 7) {
      setError("Enter a pickup name and a valid phone number."); return;
    }
    const signature = JSON.stringify(payload);
    if (signature !== orderAttempt.current.signature) orderAttempt.current = { signature, id: crypto.randomUUID() };
    setError(""); setSending(true); sendLock.current = true;
    try {
      const response = await fetch("/menu/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, requestId: orderAttempt.current.id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message ?? "Could not save your order.");
      basket.complete(payload.items);
      orderAttempt.current = { signature: "", id: "" };
      setReceipt(result); setStage("receipt");
    } catch (cause) {
      setError(cause instanceof Error && !(cause instanceof TypeError) ? cause.message : "Cannot connect. Your basket is saved; please try again.");
    } finally { setSending(false); sendLock.current = false; }
  }
  const detailLimit = detail ? maxQuantity - (basket.cart[detail.id] ?? 0) : maxQuantity;

  return <main ref={shop} className="market">
    <Hero onOpen={() => openDish(special)} />
    <section id="menu-board" className="market-board" aria-label="Browse dishes">
      <div className="market-tools">
        <div className="market-filters" aria-label="Filter dishes" role="group">
          {categories.map(item => <button key={item} onClick={() => setCategory(item)} aria-pressed={item === category}>{categoryLabels[item]}</button>)}
        </div>
        <button className="market-bag" ref={bagButton} onClick={openBasket}><ShoppingBag size={17} /> Basket <span>{basket.count}</span></button>
      </div>
      <div className="market-section-heading"><h2>{category === "All dishes" ? "From the kitchen" : category}</h2><span>{filtered.length} {filtered.length === 1 ? "dish" : "dishes"}</span></div>
      <div className="market-list" ref={collection}>
        {filtered.map(dish => <article className="market-dish" key={dish.id}>
          <button type="button" className="market-dish-photo" onClick={() => openDish(dish)} aria-label={`View ${dish.name} details`}>
            <Image src={dishImage(dish)} alt={dish.name} fill sizes="(max-width: 620px) 92vw, (max-width: 1000px) 48vw, 46vw"/>
            <span>{dish.category}</span><i aria-hidden="true"><ArrowUpRight size={21} /></i>
          </button>
          <div className="market-dish-text">
            <div><h3><button onClick={() => openDish(dish)}>{dish.name}</button></h3><p>{dish.flavor}</p></div>
            <div className="market-dish-buy"><strong>{peso(dish.price)}</strong>
              <button type="button" className={added === dish.id ? "is-added" : ""} aria-label={`Add ${dish.name} to basket`} disabled={(basket.cart[dish.id] ?? 0) >= maxQuantity} onClick={() => add(dish, 1)}>{added === dish.id ? <Check size={19}/> : <Plus size={19}/>}</button>
            </div>
          </div>
        </article>)}
      </div>
    </section>
    <footer className="market-footer"><span>Rather stay for dinner?</span><Link href="/reservations">Book a table <ArrowUpRight size={22}/></Link></footer>
    <div className={`market-toast ${announcement ? "is-visible" : ""}`} role="status" aria-live="polite">{announcement && <><Check size={16}/>{announcement}</>}</div>
    {detail && <MarketDialog drawer={false} onClose={() => setDetail(null)}>
      <div className="market-detail-photo"><Image src={dishImage(detail)} alt={detail.name} fill sizes="(max-width:650px) 95vw, 560px" /></div>
      <div className="market-detail-info"><span className="market-meta">{detail.category} · {categoryLabels[detail.category]}</span>
        <h2 id="market-dialog-title">{detail.name}</h2><p>{detail.description}</p>
        <details><summary>Ingredients</summary><p>{detail.ingredients}</p></details>
        <div className="market-detail-bottom">
          <Quantity title={detail.name} value={quantity} min={1} max={detailLimit} change={delta => setQuantity(prev => Math.max(1, Math.min(detailLimit, prev + delta)))}/>
          <button className="market-action" disabled={detailLimit < 1} onClick={() => add(detail, Math.min(quantity, detailLimit))}>{detailLimit < 1 ? "Basket limit reached" : `Add to basket · ${peso(detail.price * Math.min(quantity, detailLimit))}`} <ArrowRight size={17} /></button>
        </div>
      </div>
    </MarketDialog>}
    {stage && <MarketDialog drawer locked={sending} onClose={() => setStage(null)}>
      <div className="market-slip" key={stage}>
        <span className="market-meta">Saloob / Takeaway</span>
        <h2 id="market-dialog-title" ref={element => { if (element && stage !== "basket") element.focus({ preventScroll: true }); }} tabIndex={-1}>{stage === "basket" ? "Your basket" : stage === "checkout" ? "Checkout" : "Salamat!"}</h2>
        {stage === "receipt" ? <div className="market-receipt">
          <p>Your pickup order has been recorded.</p><dl><dt>Order reference</dt><dd>{receipt.reference}</dd><dt>Pay at pickup</dt><dd>{peso(receipt.total)}</dd></dl><p>This is a concept restaurant. No payment has been taken and no food will be prepared.</p>
          <button className="market-action" onClick={() => setStage(null)}>Back to the menu <ArrowRight size={18}/></button>
        </div> : <>
          {!basket.count ? <div className="market-empty"><ShoppingBag size={40} strokeWidth={1.2} /><p>Your basket is empty.</p><button className="market-action" onClick={() => setStage(null)}>Browse dishes <ArrowRight size={18}/></button></div> : <>
            <ul className="market-order-lines">{basket.rows.map(({ dish, qty }) => <li key={dish.id}>
              <Image src={dishImage(dish)} alt="" width={74} height={74} />
              <div><h3>{dish.name}</h3>{stage === "basket" ? <Quantity title={dish.name} min={0} value={qty} change={delta => basket.adjust(dish.id, delta)} /> : <span>Qty {qty}</span>}</div>
              <strong>{peso(qty * dish.price)}</strong>
            </li>)}</ul>
            <div className="market-total"><span>Total</span><strong>{peso(basket.total)}</strong></div>
            {stage === "basket" ? <button className="market-action" onClick={() => setStage("checkout")}>Checkout <ArrowRight size={17}/></button> : <form className="market-checkout" onSubmit={checkout}>
              <p>Concept pickup order · Pay at the counter.</p>
              <label>Pickup name<input name="name" required maxLength={90} autoComplete="name" disabled={sending}/></label>
              <label>Phone number<input name="phone" type="tel" required maxLength={25} minLength={7} autoComplete="tel" disabled={sending}/></label>
              <label>Order notes <small>(optional)</small><textarea name="notes" maxLength={500} rows={2} disabled={sending}/></label>
              {error && <p role="alert" className="market-error">{error}</p>}
              <button className="market-action" disabled={sending}>{sending ? "Saving order…" : "Place pickup order"} <ArrowRight size={17}/></button>
              <button type="button" className="market-back" disabled={sending} onClick={() => setStage("basket")}>Back to basket</button>
            </form>}
          </>}
        </>}
      </div>
    </MarketDialog>}
  </main>;
}
