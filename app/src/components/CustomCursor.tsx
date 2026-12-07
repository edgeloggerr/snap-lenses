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
    document.documentElement.classList.add('has-custom-cursor');

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const xDot = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });
    const xRing = gsap.quickTo(ring, 'x', { duration: 0.34, ease: 'power3.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.34, ease: 'power3.out' });

    const onMove = (event: MouseEvent) => {
      setVisible(true);
      xDot(event.clientX);
      yDot(event.clientY);
      xRing(event.clientX);
      yRing(event.clientY);

      const target = event.target as HTMLElement | null;
      if (!target) {
        setVariant('default');
        return;
      }

      if (target.closest('iframe')) {
        setVisible(false);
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

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, []);

  if (!enabled) return null;

  const isExpanded = variant !== 'default';
  const label = variant === 'try' ? 'TRY' : variant === 'play' ? 'PLAY' : '';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,background-color,border-color] duration-200 flex items-center justify-center ${
          variant === 'try' || variant === 'play'
            ? 'h-14 w-14 border-[#FFFC00] bg-[#FFFC00] text-[#0A0A0B] shadow-lg shadow-[#FFFC00]/25'
            : isExpanded
              ? 'h-11 w-11 border-[#FFFC00]/80 bg-[#FFFC00]/12'
              : 'h-8 w-8 border-white/45 bg-transparent'
        }`}
      >
        {label && (
          <span className="font-display text-[10px] font-extrabold tracking-widest">
            {label}
          </span>
        )}
      </div>

      <div
        ref={dotRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFFC00] transition-transform duration-150 ${
          variant === 'try' || variant === 'play' ? 'h-0 w-0 scale-0' : 'h-2 w-2 scale-100'
        }`}
      />
    </div>
  );
}
