import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

type CursorVariant = 'default' | 'pointer' | 'try' | 'play';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced) {
      return;
    }
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const xDot = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3.out' });
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3.out' });
    const xRing = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });

    let cursorClassAdded = false;

    const onMove = (event: MouseEvent) => {
      if (!cursorClassAdded) {
        document.documentElement.classList.add('has-custom-cursor');
        cursorClassAdded = true;
      }

      const target = event.target as HTMLElement | null;
      if (target?.closest('iframe')) {
        setVisible(false);
        document.documentElement.classList.remove('has-custom-cursor');
        cursorClassAdded = false;
        return;
      }

      setVisible(true);
      xDot(event.clientX);
      yDot(event.clientY);
      xRing(event.clientX);
      yRing(event.clientY);

      if (!target) {
        setVariant('default');
        return;
      }

      if (target.closest('[data-cursor="try"]')) {
        setVariant('try');
      } else if (target.closest('[data-cursor="play"]')) {
        setVariant('play');
      } else if (target.closest('a, button, [role="button"], input, select, textarea')) {
        setVariant('pointer');
      } else {
        setVariant('default');
      }
    };

    const onLeave = () => {
      setVisible(false);
    };

    const onEnter = () => {
      setVisible(true);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isExpanded = variant !== 'default';
  const label = variant === 'try' ? 'TRY' : variant === 'play' ? 'PLAY' : '';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Outer Branded Reticle */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-[width,height,background-color,border-color,box-shadow] duration-200 flex items-center justify-center ${
          variant === 'try' || variant === 'play'
            ? 'h-14 w-14 border-[#0A0A0B] bg-[#FFFC00] text-[#0A0A0B] shadow-[0_6px_24px_rgba(255,252,0,0.45)]'
            : isExpanded
              ? 'h-11 w-11 border-[#FFFC00] bg-[#FFFC00]/20 shadow-[0_0_20px_rgba(255,252,0,0.3)]'
              : 'h-9 w-9 border-[#FFFC00]/80 bg-[#0A0A0B]/20 shadow-[0_2px_12px_rgba(0,0,0,0.35)]'
        }`}
      >
        {label && (
          <span className="font-display text-[10px] font-extrabold tracking-widest text-[#0A0A0B]">
            {label}
          </span>
        )}
      </div>

      {/* Inner Branded SnapLens Prism Emblem */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ${
          variant === 'try' || variant === 'play' ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]" fill="none">
          <path d="M12 2L20 6.5V17.5L12 22L4 17.5V6.5L12 2Z" fill="#FFFC00" stroke="#0A0A0B" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="2.6" fill="#0A0A0B" />
        </svg>
      </div>
    </div>
  );
}
