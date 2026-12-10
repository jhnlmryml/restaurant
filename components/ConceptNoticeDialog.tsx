'use client';

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { gsap } from 'gsap';
import { X } from 'lucide-react';
import './concept-notice.css';

const NoticeContext = createContext<(() => void) | null>(null);
const NoticeOpenContext = createContext(false);

export function useConceptNotice() {
  const showNotice = useContext(NoticeContext);
  if (!showNotice) throw new Error('useConceptNotice must be used within ConceptNoticeProvider.');
  return showNotice;
}

export function useConceptNoticeOpen() {
  return useContext(NoticeOpenContext);
}

export function ConceptNoticeProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const isOpenRef = useRef(false);
  const isClosingRef = useRef(false);

  const showNotice = useCallback(() => {
    if (isOpenRef.current) return;
    isOpenRef.current = true;
    isClosingRef.current = false;
    openerRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    setIsOpen(true);
  }, []);

  const closeNotice = useCallback(() => {
    if (!isOpenRef.current || isClosingRef.current) return;
    isClosingRef.current = true;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      isOpenRef.current = false;
      isClosingRef.current = false;
      setIsOpen(false);
      return;
    }

    timelineRef.current?.kill();
    const revealItems = panelRef.current?.querySelectorAll<HTMLElement>('[data-notice-reveal]');
    const timeline = gsap.timeline({
      onComplete: () => {
        isOpenRef.current = false;
        isClosingRef.current = false;
        setIsOpen(false);
      },
    });

    if (revealItems?.length) {
      timeline.to(revealItems, {
        autoAlpha: 0,
        y: -8,
        duration: 0.16,
        stagger: 0.025,
        ease: 'power2.in',
      });
    }
    timeline
      .to(panelRef.current, {
        autoAlpha: 0,
        y: 12,
        scale: 0.97,
        duration: 0.2,
        ease: 'power2.in',
      }, 0.04)
      .to(shadeRef.current, {
        autoAlpha: 0,
        duration: 0.24,
        ease: 'power1.in',
      }, 0.12);
    timelineRef.current = timeline;
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const shade = shadeRef.current;
    const panel = panelRef.current;
    if (!dialog || !shade || !panel) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (!dialog.open) dialog.showModal();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealItems = panel.querySelectorAll<HTMLElement>('[data-notice-reveal]');

    if (reducedMotion) {
      gsap.set([shade, panel], { clearProps: 'all' });
      gsap.set(revealItems, { clearProps: 'all' });
      closeRef.current?.focus({ preventScroll: true });
    } else {
      gsap.set(shade, { autoAlpha: 0 });
      gsap.set(panel, { autoAlpha: 0, y: 20, scale: 0.96, transformOrigin: '50% 50%' });
      gsap.set(revealItems, { autoAlpha: 0, y: 14 });

      const timeline = gsap.timeline({
        onComplete: () => closeRef.current?.focus({ preventScroll: true }),
      });
      timeline
        .to(shade, { autoAlpha: 1, duration: 0.32, ease: 'power2.out' })
        .to(panel, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: 'power3.out',
        }, 0.04)
        .to(revealItems, {
          autoAlpha: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.065,
          ease: 'power2.out',
        }, 0.16);
      timelineRef.current = timeline;
    }

    return () => {
      timelineRef.current?.kill();
      timelineRef.current = null;
      gsap.killTweensOf([shade, panel]);
      gsap.killTweensOf(revealItems);
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (openerRef.current?.isConnected) {
        openerRef.current.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  return (
    <NoticeContext.Provider value={showNotice}>
      <NoticeOpenContext.Provider value={isOpen}>
        {children}
        <dialog
          ref={dialogRef}
          className="concept-notice-dialog"
          aria-labelledby="concept-notice-title"
          aria-describedby="concept-notice-description"
          onCancel={event => {
            event.preventDefault();
            closeNotice();
          }}
        >
          <div
            ref={shadeRef}
            className="concept-notice-shade"
            onClick={event => {
              if (event.target === shadeRef.current) closeNotice();
            }}
          >
            <section ref={panelRef} className="concept-notice-panel">
              <button
                ref={closeRef}
                type="button"
                className="concept-notice-close"
                aria-label="Close notice"
                onClick={closeNotice}
              >
                <X size={21} />
              </button>
              <p className="concept-notice-kicker" data-notice-reveal>NOTICE</p>
              <h2 id="concept-notice-title" data-notice-reveal>CONCEPT WEBSITE</h2>
              <p id="concept-notice-description" data-notice-reveal>
                SALOOB is a concept restaurant website designed to showcase creative web design,
                animation, and interactive development. No actual orders, payments, reservations,
                or messages are processed through this website.
              </p>
              {/* <div className="concept-notice-credit" data-notice-reveal>
                <span>DESIGNED &amp; DEVELOPED BY</span>
                <strong>JHNLMRYML</strong>
              </div> */}
              <button
                type="button"
                className="concept-notice-acknowledge"
                data-notice-reveal
                onClick={closeNotice}
              >
                ACKNOWLEDGE &amp; CLOSE
              </button>
            </section>
          </div>
        </dialog>
      </NoticeOpenContext.Provider>
    </NoticeContext.Provider>
  );
}
