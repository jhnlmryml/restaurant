'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

type MenuItem = {
  label: string;
  href: string;
  ariaLabel?: string;
  rotation?: number;
  brush?: string;
  textColor?: string;
  hoverStyles?: {
    brush?: string;
    textColor?: string;
  };
};

export type BubbleMenuProps = {
  logo: ReactNode;
  onMenuClick?: (open: boolean) => void;
  onCloseComplete?: () => void;
  closeOnChange?: string;
  className?: string;
  style?: CSSProperties;
  menuAriaLabel?: string;
  menuBg?: string;
  menuContentColor?: string;
  useFixedPosition?: boolean;
  items: MenuItem[];
  animationEase?: string;
  animationDuration?: number;
  staggerDelay?: number;
};

export default function BubbleMenu({
  logo,
  onMenuClick,
  onCloseComplete,
  closeOnChange,
  className,
  style,
  menuAriaLabel = 'Toggle menu',
  menuBg = 'var(--cream)',
  menuContentColor = 'var(--green)',
  useFixedPosition = false,
  items,
  animationEase = 'back.out(1.5)',
  animationDuration = 0.5,
  staggerDelay = 0.12
}: BubbleMenuProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const bubblesRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const fallRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const entranceRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rotationRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const magneticRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tiltRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const splitTextsRef = useRef<SplitText[]>([]);
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const openingCompleteRef = useRef(false);
  const previousCloseOnChange = useRef(closeOnChange);

  const containerClassName = [
    'bubble-menu',
    useFixedPosition ? 'fixed' : 'absolute',
    'left-0 right-0 top-8',
    'flex items-center justify-between',
    'gap-4 px-8',
    'pointer-events-none',
    showOverlay && !isMenuOpen ? 'z-[10003]' : 'z-[1001]',
    className
  ]
    .filter(Boolean)
    .join(' ');

  const handleToggle = () => {
    const nextState = !isMenuOpen;
    if (nextState) setShowOverlay(true);
    setIsMenuOpen(nextState);
    onMenuClick?.(nextState);
  };

  const handleClose = useCallback(() => {
    if (!isMenuOpen) return;
    setIsMenuOpen(false);
    onMenuClick?.(false);
    toggleRef.current?.focus({ preventScroll: true });
  }, [isMenuOpen, onMenuClick]);

  useEffect(() => {
    if (previousCloseOnChange.current === closeOnChange) return;
    previousCloseOnChange.current = closeOnChange;
    handleClose();
  }, [closeOnChange, handleClose]);

  useEffect(() => {
    if (!showOverlay) return;

    const syncRotation = () => {
      rotationRefs.current.forEach((rotation, index) => {
        if (!rotation) return;
        const restingRotation = window.innerWidth >= 900 ? items[index]?.rotation ?? 0 : 0;
        gsap.set(rotation, { rotation: restingRotation, transformOrigin: '50% 50%' });
      });
    };

    syncRotation();
    window.addEventListener('resize', syncRotation);
    return () => window.removeEventListener('resize', syncRotation);
  }, [items, showOverlay]);

  useEffect(() => {
    if (!showOverlay) return;

    const splits = labelRefs.current
      .filter((label): label is HTMLSpanElement => label !== null)
      .map(label => SplitText.create(label, {
        type: 'chars',
        charsClass: 'pill-char',
        mask: 'chars',
        aria: 'hidden'
      }));
    splitTextsRef.current = splits;

    return () => {
      splitTextsRef.current = [];
      splits.forEach(split => {
        gsap.killTweensOf(split.chars);
        split.revert();
      });
    };
  }, [showOverlay]);

  useEffect(() => {
    const overlay = overlayRef.current;
    const backdrop = backdropRef.current;
    const bubbles = bubblesRef.current.filter((bubble): bubble is HTMLAnchorElement => bubble !== null);
    const falls = fallRefs.current.filter((node): node is HTMLSpanElement => node !== null);
    const entrances = entranceRefs.current.filter((node): node is HTMLSpanElement => node !== null);
    const rotations = rotationRefs.current.filter((node): node is HTMLSpanElement => node !== null);
    const magnets = magneticRefs.current.filter((node): node is HTMLSpanElement => node !== null);
    const tilts = tiltRefs.current.filter((node): node is HTMLSpanElement => node !== null);
    const chars = splitTextsRef.current.flatMap(split => split.chars);
    if (!overlay || !backdrop || !bubbles.length) return;

    animationRef.current?.kill();
    animationRef.current = null;
    openingCompleteRef.current = false;
    gsap.killTweensOf([...falls, ...entrances, ...rotations, ...magnets, ...tilts, ...chars, backdrop]);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isMenuOpen) {
      gsap.set(overlay, { display: 'flex' });
      gsap.set(falls, { x: 0, y: 0, rotation: 0 });
      gsap.set(magnets, { x: 0, y: 0, z: 0, scaleX: 1, scaleY: 1 });
      gsap.set(tilts, { transformPerspective: 900, rotationX: 0, rotationY: 0 });

      if (reducedMotion) {
        gsap.set(backdrop, { autoAlpha: 1 });
        gsap.set(entrances, { scale: 1, transformOrigin: '50% 50%' });
        gsap.set(chars, { yPercent: 0, autoAlpha: 1 });
        openingCompleteRef.current = true;
      } else {
        gsap.set(backdrop, { autoAlpha: 0 });
        gsap.set(entrances, { scale: 0, transformOrigin: '50% 50%' });
        gsap.set(chars, { yPercent: 80, autoAlpha: 0 });

        const opening = gsap.timeline({
          onComplete: () => { openingCompleteRef.current = true; }
        });
        opening.to(backdrop, {
          autoAlpha: 1,
          duration: 0.45,
          ease: 'power2.out'
        }, 0);

        bubbles.forEach((_, index) => {
          const delay = index * staggerDelay + gsap.utils.random(-0.05, 0.05);
          opening.to(entrances[index], {
            scale: 1,
            duration: animationDuration,
            ease: animationEase
          }, delay);
          if (splitTextsRef.current[index]) {
            opening.to(splitTextsRef.current[index].chars, {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.45,
              stagger: 0.018,
              ease: 'power3.out'
            }, delay + animationDuration * 0.1);
          }
        });
        animationRef.current = opening;
      }
    } else if (showOverlay) {
      if (reducedMotion) {
        gsap.set(backdrop, { autoAlpha: 0 });
        const closeTimer = window.setTimeout(() => {
          gsap.set(overlay, { display: 'none' });
          setShowOverlay(false);
          onCloseComplete?.();
        }, 0);
        return () => window.clearTimeout(closeTimer);
      } else {
        gsap.set(entrances, { scale: 1 });
        gsap.set(magnets, { x: 0, y: 0, z: 0, scaleX: 1, scaleY: 1 });
        gsap.set(tilts, { transformPerspective: 900, rotationX: 0, rotationY: 0 });
        gsap.set(chars, { yPercent: 0, autoAlpha: 1 });

        const closing = gsap.timeline({
          onComplete: () => {
            gsap.set(overlay, { display: 'none' });
            setShowOverlay(false);
            onCloseComplete?.();
          }
        });
        let closeEnd = 0;

        bubbles.forEach((_, index) => {
          const rect = falls[index].getBoundingClientRect();
          const distance = window.innerHeight - rect.top + rect.height + 64;
          const duration = gsap.utils.clamp(0.65, 1.2, Math.sqrt((2 * distance) / 1800));
          const start = index * 0.08;
          closeEnd = Math.max(closeEnd, start + duration);
          closing.to(falls[index], {
            y: distance,
            x: gsap.utils.random(-32, 32),
            rotation: gsap.utils.random(-18, 18),
            duration,
            ease: 'power1.in',
            force3D: true
          }, start);
        });

        closing.to(backdrop, {
          autoAlpha: 0,
          duration: 0.22,
          ease: 'power2.out'
        }, closeEnd);
        animationRef.current = closing;
      }
    }

    return () => {
      animationRef.current?.kill();
      animationRef.current = null;
      gsap.killTweensOf([...falls, ...entrances, ...rotations, ...magnets, ...tilts, ...chars, backdrop]);
    };
  }, [
    isMenuOpen,
    showOverlay,
    animationEase,
    animationDuration,
    staggerDelay,
    onCloseComplete
  ]);

  useEffect(() => {
    if (!showOverlay) return;

    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const shell = document.getElementById('site-shell');
    const wasInert = shell?.inert;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
    if (shell) shell.inert = true;

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
      if (shell && wasInert !== undefined) shell.inert = wasInert;
    };
  }, [showOverlay]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      handleClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen, handleClose]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const media = gsap.matchMedia();
    media.add(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
      () => {
        const cleanupListeners: Array<() => void> = [];
        const bubbles = bubblesRef.current.slice();
        const magnets = magneticRefs.current.slice();
        const tilts = tiltRefs.current.slice();

        bubbles.forEach((bubble, index) => {
          const magnetic = magnets[index];
          const tilt = tilts[index];
          if (!bubble || !magnetic || !tilt) return;
          const chars = splitTextsRef.current[index]?.chars ?? [];
          const rotateX = gsap.quickTo(tilt, 'rotationX', { duration: 0.32, ease: 'power3.out' });
          const rotateY = gsap.quickTo(tilt, 'rotationY', { duration: 0.32, ease: 'power3.out' });
          const moveX = gsap.quickTo(magnetic, 'x', { duration: 0.32, ease: 'power3.out' });
          const moveY = gsap.quickTo(magnetic, 'y', { duration: 0.32, ease: 'power3.out' });
          let roll: gsap.core.Timeline | null = null;
          let textReset: gsap.core.Tween | null = null;
          let elevation: gsap.core.Tween | null = null;

          const enter = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') return;
            elevation?.kill();
            elevation = gsap.to(magnetic, {
              scaleX: 1.045,
              scaleY: 1.045,
              z: 18,
              duration: 0.3,
              ease: 'power3.out'
            });

            if (!openingCompleteRef.current || !chars.length) return;
            roll?.kill();
            textReset?.kill();
            textReset = null;
            gsap.killTweensOf(chars);
            gsap.set(chars, { yPercent: 0, rotationX: 0, autoAlpha: 1 });
            roll = gsap.timeline();
            chars.forEach((char, charIndex) => {
              const start = charIndex * 0.018;
              roll?.to(char, { yPercent: -110, rotationX: -90, duration: 0.14, ease: 'power2.in' }, start);
              roll?.set(char, { yPercent: 110, rotationX: 90 }, start + 0.14);
              roll?.to(char, { yPercent: 0, rotationX: 0, duration: 0.38, ease: 'back.out(1.7)' }, start + 0.16);
            });
          };

          const move = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') return;
            const rect = bubble.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            rotateX(-y * 16);
            rotateY(x * 16);
            moveX(x * 5);
            moveY(y * 5);
          };

          const leave = () => {
            roll?.kill();
            roll = null;
            textReset?.kill();
            gsap.killTweensOf(chars);
            elevation?.kill();
            elevation = gsap.to(magnetic, {
              z: 0,
              scaleX: 1,
              scaleY: 1,
              duration: 0.55,
              ease: 'elastic.out(1, 0.55)'
            });
            moveX(0);
            moveY(0);
            rotateX(0);
            rotateY(0);
            if (chars.length) {
              textReset = gsap.to(chars, {
                yPercent: 0,
                rotationX: 0,
                duration: 0.2,
                stagger: 0.008,
                ease: 'power2.out',
                overwrite: 'auto'
              });
            }
          };

          bubble.addEventListener('pointerenter', enter);
          bubble.addEventListener('pointermove', move);
          bubble.addEventListener('pointerleave', leave);
          cleanupListeners.push(() => {
            bubble.removeEventListener('pointerenter', enter);
            bubble.removeEventListener('pointermove', move);
            bubble.removeEventListener('pointerleave', leave);
            roll?.kill();
            textReset?.kill();
            gsap.killTweensOf(chars);
            elevation?.kill();
            gsap.killTweensOf([magnetic, tilt]);
            gsap.set(magnetic, { x: 0, y: 0, z: 0, scaleX: 1, scaleY: 1 });
            gsap.set(tilt, { rotationX: 0, rotationY: 0 });
            if (chars.length) gsap.set(chars, { yPercent: 0, rotationX: 0, autoAlpha: 1 });
          });
        });

        return () => cleanupListeners.forEach(cleanup => cleanup());
      });

    return () => media.revert();
  }, [isMenuOpen]);

  return (
    <>
      <style>{`
        .bubble-menu .menu-line {
          transition: transform 0.3s ease, opacity 0.3s ease;
          transform-origin: center;
        }
        .saloob-menu-backdrop {
          position: fixed;
          inset: 0;
          z-index: 999;
          background: rgba(15, 29, 21, 0.48);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          opacity: 0;
          visibility: hidden;
          pointer-events: auto;
        }
        .saloob-menu-backdrop--falling {
          z-index: 10001;
        }
        .bubble-menu-items .pill-list .pill-col:nth-child(4):nth-last-child(2) {
          margin-left: calc(100% / 6);
        }
        .bubble-menu-items .pill-list .pill-col:nth-child(4):last-child {
          margin-left: calc(100% / 3);
        }
        .bubble-menu-items .pill-link {
          background: transparent !important;
          overflow: visible;
        }
        .bubble-menu-items .pill-link:hover .pill-surface,
        .bubble-menu-items .pill-link:active .pill-surface {
          color: var(--hover-color);
        }
        .bubble-menu-items .pill-fall,
        .bubble-menu-items .pill-entrance,
        .bubble-menu-items .pill-rotation,
        .bubble-menu-items .pill-magnetic,
        .bubble-menu-items .pill-tilt {
          display: flex;
          width: 100%;
          min-height: inherit;
          align-items: center;
          justify-content: center;
          transform-style: preserve-3d;
          will-change: transform;
        }
        .bubble-menu-items .pill-surface {
          position: relative;
          display: flex;
          width: 100%;
          min-height: inherit;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          background: transparent;
          color: var(--pill-color);
          transition: color 0.3s ease;
          transform-style: preserve-3d;
        }
        .bubble-menu-items .pill-brush {
          position: absolute;
          inset: 0;
          z-index: 0;
          background-position: center;
          background-repeat: no-repeat;
          background-size: 100% 100%;
          pointer-events: none;
          transition: opacity 0.28s ease;
        }
        .bubble-menu-items .pill-brush-hover {
          opacity: 0;
        }
        .bubble-menu-items .pill-link:hover .pill-brush-default,
        .bubble-menu-items .pill-link:active .pill-brush-default,
        .bubble-menu-items .pill-link:focus-visible .pill-brush-default {
          opacity: 0;
        }
        .bubble-menu-items .pill-link:hover .pill-brush-hover,
        .bubble-menu-items .pill-link:active .pill-brush-hover,
        .bubble-menu-items .pill-link:focus-visible .pill-brush-hover {
          opacity: 1;
        }
        .bubble-menu-items .pill-label {
          position: relative;
          z-index: 1;
          transform: translateZ(12px);
          transform-style: preserve-3d;
        }
        .bubble-menu-items .pill-char {
          display: inline-block;
          transform-origin: 50% 50%;
          backface-visibility: hidden;
        }
        @media (max-width: 899px) {
          .bubble-menu-items {
            padding-top: 120px;
            align-items: flex-start;
          }
          .bubble-menu-items .pill-list {
            row-gap: 16px;
          }
          .bubble-menu-items .pill-list .pill-col {
            flex: 0 0 100% !important;
            margin-left: 0 !important;
            overflow: visible;
          }
          .bubble-menu-items .pill-link {
            font-size: clamp(1.2rem, 3vw, 4rem);
            padding: clamp(1rem, 2vw, 2rem) 0;
            min-height: 80px !important;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .bubble-menu .menu-line,
          .bubble-menu-items .pill-link,
          .bubble-menu-items .pill-brush {
            transition: none;
          }
        }
      `}</style>

      {showOverlay && (
        <div
          ref={backdropRef}
          className={`saloob-menu-backdrop${!isMenuOpen ? ' saloob-menu-backdrop--falling' : ''}`}
          aria-hidden="true"
          onClick={handleClose}
        />
      )}

      <nav
        id="saloob-bubble-menu"
        className={containerClassName}
        style={style}
        aria-label="Main navigation"
      >
        <div
          className={[
            'bubble logo-bubble',
            'inline-flex items-center justify-center',
            'rounded-full',
            'bg-white',
            'pointer-events-auto',
            'h-12 md:h-14',
            'px-4 md:px-8',
            'gap-2',
            'will-change-transform'
          ].join(' ')}
          aria-label="Logo"
          onClick={handleClose}
          style={{
            background: menuBg,
            minHeight: '48px',
            borderRadius: '9999px'
          }}
        >
          <span
            className={['logo-content', 'inline-flex items-center justify-center', 'w-[120px] h-full'].join(' ')}
            style={
              {
                ['--logo-max-height']: '60%',
                ['--logo-max-width']: '100%'
              } as CSSProperties
            }
          >
            {logo}
          </span>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className={[
            'bubble toggle-bubble menu-btn',
            isMenuOpen ? 'open' : '',
            'inline-flex flex-col items-center justify-center',
            'rounded-full',
            'bg-white',
            'pointer-events-auto',
            'w-12 h-12 md:w-14 md:h-14',
            'border-0 cursor-pointer p-0',
            'will-change-transform'
          ].join(' ')}
          onClick={handleToggle}
          aria-label={isMenuOpen ? 'Close SALOOB navigation' : menuAriaLabel}
          aria-controls={showOverlay ? 'saloob-bubble-navigation' : undefined}
          aria-expanded={isMenuOpen}
          aria-pressed={isMenuOpen}
          style={{ background: menuBg }}
        >
          <span
            className="menu-line block mx-auto rounded-[2px]"
            style={{
              width: 26,
              height: 2,
              background: menuContentColor,
              transform: isMenuOpen ? 'translateY(4px) rotate(45deg)' : 'none'
            }}
          />
          <span
            className="menu-line short block mx-auto rounded-[2px]"
            style={{
              marginTop: '6px',
              width: 26,
              height: 2,
              background: menuContentColor,
              transform: isMenuOpen ? 'translateY(-4px) rotate(-45deg)' : 'none'
            }}
          />
        </button>
      </nav>

      {showOverlay && (
        <div
          ref={overlayRef}
          id="saloob-bubble-navigation"
          className={[
            'bubble-menu-items',
            'saloob-bubble-menu-items',
            !isMenuOpen ? 'saloob-bubble-menu-items--falling' : '',
            useFixedPosition ? 'fixed' : 'absolute',
            'inset-0',
            'flex items-center justify-center',
            'pointer-events-none',
            'z-[1000]'
          ].join(' ')}
          aria-hidden={!isMenuOpen}
          inert={!isMenuOpen}
        >
          <ul
            className={[
              'pill-list',
              'list-none m-0 px-6',
              'w-full max-w-[1600px] mx-auto',
              'flex flex-wrap',
              'gap-x-0 gap-y-1',
              'pointer-events-auto'
            ].join(' ')}
            role="menu"
            aria-label="Menu links"
          >
            {items.map((item, idx) => {
              const brush = item.brush ?? '/button/brush_olive.svg';
              const hoverBrush = item.hoverStyles?.brush ?? brush;
              return (
                <li
                  key={idx}
                  role="none"
                  className={[
                    'pill-col',
                    'flex justify-center items-stretch',
                    '[flex:0_0_calc(100%/3)]',
                    'box-border'
                  ].join(' ')}
                >
                <a
                  role="menuitem"
                  href={item.href}
                  aria-label={item.ariaLabel || item.label}
                  className={[
                    'pill-link',
                    'w-full',
                    'rounded-[999px]',
                    'no-underline',
                    'text-inherit',
                    'flex items-center justify-center',
                    'relative',
                    'transition-[background,color] duration-300 ease-in-out',
                    'box-border',
                    'whitespace-nowrap'
                  ].join(' ')}
                  style={
                    {
                      ['--pill-color']: item.textColor || menuContentColor,
                      ['--hover-color']: item.hoverStyles?.textColor || item.textColor || menuContentColor,
                      background: 'transparent',
                      color: 'var(--pill-color)',
                      minHeight: 'var(--pill-min-h, 160px)',
                      padding: 0,
                      fontSize: 'clamp(1.35rem, 4vw, 4rem)',
                      fontWeight: 400,
                      lineHeight: 1
                    } as CSSProperties
                  }
                  onClick={handleClose}
                  ref={el => {
                    bubblesRef.current[idx] = el;
                  }}
                >
                  <span
                    className="pill-fall"
                    ref={el => { fallRefs.current[idx] = el; }}
                  >
                    <span
                      className="pill-entrance"
                      ref={el => { entranceRefs.current[idx] = el; }}
                    >
                      <span
                        className="pill-rotation"
                        ref={el => { rotationRefs.current[idx] = el; }}
                      >
                        <span
                          className="pill-magnetic"
                          ref={el => { magneticRefs.current[idx] = el; }}
                        >
                          <span
                            className="pill-tilt"
                            ref={el => { tiltRefs.current[idx] = el; }}
                          >
                            <span className="pill-surface">
                              <span
                                aria-hidden="true"
                                className="pill-brush pill-brush-default"
                                style={{ backgroundImage: `url("${brush}")` }}
                              />
                              <span
                                aria-hidden="true"
                                className="pill-brush pill-brush-hover"
                                style={{ backgroundImage: `url("${hoverBrush}")` }}
                              />
                              <span
                                className="pill-label inline-block"
                                style={{
                                  willChange: 'transform, opacity',
                                  height: '1.2em',
                                  lineHeight: 1.2
                                }}
                                ref={el => { labelRefs.current[idx] = el; }}
                              >
                                {item.label}
                              </span>
                            </span>
                          </span>
                        </span>
                      </span>
                    </span>
                  </span>
                </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
