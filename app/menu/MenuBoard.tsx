"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Minus, Plus, ShoppingCart, Utensils, X } from "lucide-react";
import { gsap } from "gsap";
import { categories, dishes, dishCardImage, dishPreviewImage, maxQuantity, peso, type Category, type Dish } from "./dishes";
import type { BasketFlight, BasketImpactVelocity } from "./AddToBasketFlight";
import CircularMenuCarousel from "./CircularMenuCarousel";
import { useCart } from "./useCart";
import { useConceptNotice, useConceptNoticeOpen } from "@/components/notice/ConceptNoticeDialog";
import { useGlobalPageTransition } from "@/components/transition/pageTransitionContext";

const categoryLabels: Record<Category, string> = {
  "All dishes": "All dishes", Ulam: "Mains", Gulay: "Vegetables", Pansit: "Noodles",
  Kanin: "Rice", Panghimagas: "Sweets", Inumin: "Drinks",
};
const special = dishes[0];
const AddToBasketFlight = dynamic(() => import("./AddToBasketFlight"), { ssr: false });

function Quantity({ title, value, change }: {
  title: string; value: number; change: (delta: number) => void;
}) {
  return <div className="market-stepper">
    <button
      type="button"
      aria-label={value === 1 ? `Remove ${title} from cart` : `Decrease ${title} quantity`}
      onClick={() => change(-1)}
      className="ui-round-control"
    ><Minus size={14} /></button>
    <output aria-label={`${title} quantity`}>{value}</output>
    <button type="button" className="ui-round-control" aria-label={`Increase ${title} quantity`} disabled={value >= maxQuantity} onClick={() => change(1)}><Plus size={14} /></button>
  </div>;
}

function Hero({ onBrowse }: { onBrowse: () => void }) {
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
      <button className="market-special" onClick={onBrowse} aria-label="Browse Chicken Inasal in the menu">
        <span className="market-special-image"><Image src={dishPreviewImage(special)} alt="Charcoal-grilled chicken inasal with garlic rice and calamansi" fill unoptimized sizes="(max-width: 650px) 72vw, 35vw" fetchPriority="high" loading="eager" /></span>
        <span className="market-special-caption"><span>Chicken Inasal</span><ArrowUpRight size={22}/></span>
      </button>
      <span className="market-stamp" aria-hidden="true"><Utensils size={21} />House<br />favorite</span>
    </div>
  </section>;
}

function FloatingCart({
  basket,
  onCheckout,
  buttonRef,
  registerImpact,
  onOpenChange,
}: {
  basket: ReturnType<typeof useCart>;
  onCheckout: () => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
  registerImpact: (handler: ((velocity: BasketImpactVelocity) => void) | null) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const rippleRef = useRef<HTMLSpanElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const openRef = useRef(false);
  const closingRef = useRef(false);

  const close = useCallback((checkout = false) => {
    if (!openRef.current || closingRef.current) return;
    closingRef.current = true;

    const finish = () => {
      openRef.current = false;
      closingRef.current = false;
      setOpen(false);
      onOpenChange(false);
      if (checkout) {
        buttonRef.current?.focus({ preventScroll: true });
        onCheckout();
      }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    timelineRef.current?.kill();
    const timeline = gsap.timeline({ onComplete: finish });
    timeline
      .to(panelRef.current, {
        autoAlpha: 0,
        y: 16,
        scale: 0.97,
        duration: 0.22,
        ease: "power2.in",
      })
      .to(backdropRef.current, {
        autoAlpha: checkout ? 1 : 0,
        duration: checkout ? 0.01 : 0.24,
        ease: "power1.in",
      }, checkout ? 0.18 : 0.04);
    timelineRef.current = timeline;
  }, [buttonRef, onCheckout, onOpenChange]);

  const triggerImpact = useCallback((velocity: BasketImpactVelocity) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const button = buttonRef.current;
    const badge = badgeRef.current;
    const ripple = rippleRef.current;
    if (!button || !badge || !ripple) return;

    void import("motion/react").then(({ animate }) => {
      if (!button.isConnected) return;
      animate(button, { x: 0, y: 0 }, {
        type: "spring",
        stiffness: 500,
        damping: 12,
        x: { inherit: true, velocity: velocity.x * 0.05 },
        y: { inherit: true, velocity: velocity.y * 0.05 },
      });
      animate(ripple, { scale: [1, 2.2], opacity: [0.8, 0] }, { duration: 0.5, ease: "easeOut" });
      animate(badge, { scale: [0.82, 1.28, 1] }, { type: "spring", visualDuration: 0.36, bounce: 0.35 });
    });
  }, [buttonRef]);

  useEffect(() => {
    registerImpact(triggerImpact);
    return () => registerImpact(null);
  }, [registerImpact, triggerImpact]);

  useLayoutEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    if (!panel || !backdrop) return;

    const previousOverflow = document.body.style.overflow;
    const page = document.querySelector<HTMLElement>(".market");
    const wasInert = page?.inert ?? false;
    document.body.style.overflow = "hidden";
    if (page) page.inert = true;
    openRef.current = true;
    closingRef.current = false;

    const focusable = () => Array.from(
      panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
      ),
    );
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) {
        event.preventDefault();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set([backdrop, panel], { autoAlpha: 1, clearProps: "transform" });
      panel.querySelector<HTMLButtonElement>(".market-cart-close")?.focus({ preventScroll: true });
    } else {
      gsap.set(backdrop, { autoAlpha: 0 });
      gsap.set(panel, { autoAlpha: 0, y: 18, scale: 0.97, transformOrigin: "100% 100%" });
      const timeline = gsap.timeline({
        onComplete: () => panel.querySelector<HTMLButtonElement>(".market-cart-close")?.focus({ preventScroll: true }),
      });
      panel.querySelector<HTMLButtonElement>(".market-cart-close")?.focus({ preventScroll: true });
      timeline
        .to(backdrop, { autoAlpha: 1, duration: 0.28, ease: "power2.out" })
        .to(panel, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.38,
          ease: "power3.out",
        }, 0.02);
      timelineRef.current = timeline;
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      timelineRef.current?.kill();
      timelineRef.current = null;
      gsap.killTweensOf([backdrop, panel]);
      document.body.style.overflow = previousOverflow;
      if (page) page.inert = wasInert;
      if (openerRef.current?.isConnected) openerRef.current.focus({ preventScroll: true });
    };
  }, [open, close]);

  const toggle = () => {
    if (openRef.current) {
      close();
      return;
    }
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    openRef.current = true;
    setOpen(true);
    onOpenChange(true);
  };

  function changeQuantity(id: string, delta: number) {
    const row = basket.rows.find(item => item.dish.id === id);
    if (!row) return;
    if (row.qty + delta <= 0) basket.adjust(id, -row.qty);
    else basket.adjust(id, delta);
  }

  return (
    <>
      {open && (
        <div
          ref={backdropRef}
          className="market-cart-backdrop"
          onClick={event => {
            if (event.target === backdropRef.current) close();
          }}
        >
          <section
            ref={panelRef}
            className="market-cart-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="market-cart-title"
            tabIndex={-1}
          >
            <button type="button" className="market-cart-close ui-round-control" aria-label="Close cart" onClick={() => close()}><X size={19}/></button>
            <p className="market-cart-edition">SALOOB / KITCHEN</p>
            <div className="market-cart-heading">
              <h2 id="market-cart-title">Your cart</h2>
              <span>{basket.count} {basket.count === 1 ? "item" : "items"}</span>
            </div>
            {basket.rows.length ? (
              <>
                <ul className="market-cart-lines">
                  {basket.rows.map(({ dish, qty }) => (
                    <li key={dish.id}>
                      <Image
                        src={dishPreviewImage(dish)}
                        alt=""
                        width={68}
                        height={68}
                        unoptimized
                        className={dishCardImage(dish).endsWith(".png") ? "market-cutout" : "market-photo"}
                      />
                      <div className="market-cart-item">
                        <h3>{dish.name}</h3>
                        <span>{peso(dish.price)} each</span>
                        <Quantity title={dish.name} value={qty} change={delta => changeQuantity(dish.id, delta)} />
                      </div>
                      <strong>{peso(dish.price * qty)}</strong>
                    </li>
                  ))}
                </ul>
                <div className="market-cart-subtotal"><span>Subtotal</span><strong>{peso(basket.total)}</strong></div>
              </>
            ) : (
              <div className="market-cart-empty">
                <ShoppingCart size={34} strokeWidth={1.4} aria-hidden="true" />
                <p>Your cart is waiting for a favorite.</p>
              </div>
            )}
            <button
              type="button"
              className="market-cart-checkout"
              disabled={!basket.count}
              onClick={() => close(true)}
            >
              CHECKOUT <ArrowRight size={18}/>
            </button>
          </section>
        </div>
      )}
      <button
        ref={buttonRef}
        type="button"
        className={`market-cart-toggle ui-round-control${open ? " is-open" : ""}`}
        aria-label={`Open cart, ${basket.count} ${basket.count === 1 ? "item" : "items"}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={toggle}
      >
        <span ref={rippleRef} className="market-cart-ripple" aria-hidden="true" />
        <ShoppingCart size={23} strokeWidth={1.8} />
        <span ref={badgeRef} className="market-cart-badge" aria-live="polite">{basket.count}</span>
      </button>
    </>
  );
}

export default function MenuBoard() {
  const { introComplete } = useGlobalPageTransition();
  const shop = useRef<HTMLElement>(null);
  const sectionHeading = useRef<HTMLDivElement>(null);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartButtonRef = useRef<HTMLButtonElement | null>(null);
  const cartImpactRef = useRef<((velocity: BasketImpactVelocity) => void) | null>(null);
  const nextFlightId = useRef(0);
  const [category, setCategory] = useState<Category>("All dishes");
  const [added, setAdded] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [flights, setFlights] = useState<BasketFlight[]>([]);
  const basket = useCart();
  const showConceptNotice = useConceptNotice();
  const noticeOpen = useConceptNoticeOpen();
  const filtered = useMemo(
    () => dishes.filter(dish => category === "All dishes" || dish.category === category),
    [category],
  );

  useLayoutEffect(() => {
    const motion = gsap.matchMedia(shop.current!);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".market-hero h1 b", { yPercent: 105, rotate: 3, duration: 0.78, ease: "power4.out" });
      gsap.from(".market-special", { y: 26, rotate: -4, duration: 0.88, ease: "power3.out" });
      gsap.from(".market-stamp", { scale: 1.3, opacity: 0, delay: 0.26, duration: 0.35, ease: "back.out(2)" });
    });
    return () => motion.revert();
  }, []);
  useEffect(() => () => { if (addedTimer.current) clearTimeout(addedTimer.current); }, []);

  const showAddedFeedback = useCallback((dishId: string, name: string, announce: boolean) => {
    setAdded(dishId);
    setAnnouncement(announce ? `Added to cart · ${name}` : "");
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => {
      setAdded("");
      setAnnouncement("");
    }, 1600);
  }, []);

  const registerCartImpact = useCallback((handler: ((velocity: BasketImpactVelocity) => void) | null) => {
    cartImpactRef.current = handler;
  }, []);

  const removeFlight = useCallback((id: number) => {
    setFlights(current => current.filter(flight => flight.id !== id));
  }, []);

  const handleFlightImpact = useCallback((flight: BasketFlight, velocity: BasketImpactVelocity) => {
    cartImpactRef.current?.(velocity);
    showAddedFeedback(flight.dishId, flight.name, true);
  }, [showAddedFeedback]);

  function add(dish: Dish, sourceImage: HTMLImageElement | null) {
    if (!basket.adjust(dish.id, 1)) return;

    const cartButton = cartButtonRef.current;
    if (!introComplete || !sourceImage || !cartButton || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cartImpactRef.current?.({ x: 0, y: 0 });
      showAddedFeedback(dish.id, dish.name, true);
      return;
    }

    const from = sourceImage.getBoundingClientRect();
    const to = cartButton.getBoundingClientRect();
    if (!from.width || !from.height || !to.width || !to.height) {
      cartImpactRef.current?.({ x: 0, y: 0 });
      showAddedFeedback(dish.id, dish.name, true);
      return;
    }

    const imageStyle = window.getComputedStyle(sourceImage);
    const flight: BasketFlight = {
      id: ++nextFlightId.current,
      dishId: dish.id,
      name: dish.name,
      src: sourceImage.currentSrc || sourceImage.src,
      from: { left: from.left, top: from.top, width: from.width, height: from.height },
      to: { left: to.left, top: to.top, width: to.width, height: to.height },
      objectFit: imageStyle.objectFit as BasketFlight["objectFit"],
      objectPosition: imageStyle.objectPosition,
      padding: imageStyle.padding,
      mixBlendMode: imageStyle.mixBlendMode as BasketFlight["mixBlendMode"],
      borderRadius: imageStyle.borderRadius,
    };

    setFlights(current => [...current, flight]);
    showAddedFeedback(dish.id, dish.name, false);
  }
  const browseSpecial = useCallback(() => {
    document.getElementById("menu-board")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  useLayoutEffect(() => {
    if (!sectionHeading.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      sectionHeading.current,
      { autoAlpha: 0.72, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.34, ease: "power2.out", overwrite: true },
    );
  }, [category]);

  return (
    <>
      <main ref={shop} className="market">
        <Hero onBrowse={browseSpecial} />
        <section id="menu-board" className="market-board" aria-label="Browse dishes">
          <div className="market-tools">
            <div className="market-filters" aria-label="Filter dishes" role="group">
              {categories.map(item => (
                <button key={item} onClick={() => setCategory(item)} aria-pressed={item === category}>
                  {categoryLabels[item]}
                </button>
              ))}
            </div>
            <span className="market-count">{filtered.length} {filtered.length === 1 ? "dish" : "dishes"}</span>
          </div>
          <div className="market-section-heading" ref={sectionHeading}>
            <h2>{category === "All dishes" ? "From the kitchen" : category}</h2>
            <span>{category === "All dishes" ? "KAIN TAYO" : categoryLabels[category]}</span>
          </div>
          <CircularMenuCarousel
            dishes={filtered}
            addedId={added}
            canAdd={dish => (basket.cart[dish.id] ?? 0) < maxQuantity}
            paused={cartOpen || noticeOpen || flights.length > 0}
            onAdd={add}
          />
        </section>
        <footer className="market-footer">
          <span>Rather stay for dinner?</span>
          <Link href="/reservations">Book a table <ArrowUpRight size={22}/></Link>
        </footer>
        {introComplete && (
          <div className={`market-toast ${announcement ? "is-visible" : ""}`} role="status" aria-live="polite">
            {announcement && <><Check size={16}/>{announcement}</>}
          </div>
        )}
      </main>
      {introComplete && (
        <>
          <FloatingCart
            basket={basket}
            onCheckout={showConceptNotice}
            buttonRef={cartButtonRef}
            registerImpact={registerCartImpact}
            onOpenChange={setCartOpen}
          />
          {flights.length > 0 && <AddToBasketFlight
            flights={flights}
            onImpact={handleFlightImpact}
            onComplete={removeFlight}
          />}
        </>
      )}
    </>
  );
}
