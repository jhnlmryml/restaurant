"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { X } from "lucide-react";

export default function MarketDialog({ children, drawer, onClose, locked = false }: {
  children: ReactNode; drawer: boolean; onClose: () => void; locked?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  useLayoutEffect(() => {
    const element = dialog.current!;
    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(panel.current, { xPercent: drawer ? 100 : 0, y: drawer ? 0 : 22, opacity: drawer ? 1 : 0, duration: 0.36, ease: "power3.out" });
    });
    const animated = panel.current;
    return () => {
      motion.revert();
      gsap.killTweensOf(animated);
      element.close();
      document.body.style.overflow = previousOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [drawer]);

  function close() {
    if (locked || closing.current) return;
    closing.current = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    gsap.to(panel.current, { xPercent: drawer ? 100 : 0, y: drawer ? 0 : 15, opacity: drawer ? 1 : 0, duration: 0.2, ease: "power2.in", overwrite: true, onComplete: onClose });
  }
  return (
    <dialog ref={dialog} className={`market-dialog ${drawer ? "market-drawer" : "market-detail"}`}
      aria-labelledby="market-dialog-title"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === dialog.current) close(); }}>
      <div ref={panel} className="market-dialog-paper">
        <button type="button" aria-label="Close dialog" className="market-dialog-close" disabled={locked} onClick={close}><X size={20} /></button>
        {children}
      </div>
    </dialog>
  );
}
