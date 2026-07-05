import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { injectStyles } from './injectStyles';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface MarqueeProps {
  children: ReactNode;
  /** Scroll speed in pixels per second. Default: 60 */
  speed?: number;
  /** Scroll direction. Default: 'left' */
  direction?: 'left' | 'right';
  /** Pause animation while hovering. Default: true */
  pauseOnHover?: boolean;
  /** Toggle pause on click. Default: false */
  pauseOnClick?: boolean;
  /** Gap between repeated items in pixels. Default: 48 */
  gap?: number;
  /** Fade edges with a gradient mask. Default: true */
  fadeEdges?: boolean;
  /** Set dir="rtl" on each item for right-to-left text. Default: false */
  rtl?: boolean;
  /** Only animate when content overflows the container. Default: true */
  playOnlyWhenOverflow?: boolean;
  /** Accessible label for screen readers */
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

export function Marquee({
  children,
  speed = 60,
  direction = 'left',
  pauseOnHover = true,
  pauseOnClick = false,
  gap = 48,
  fadeEdges = true,
  rtl = false,
  playOnlyWhenOverflow = true,
  ariaLabel,
  className = '',
  style,
}: MarqueeProps) {
  injectStyles();

  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  const [repeatCount, setRepeatCount] = useState(2);
  const [distance, setDistance] = useState(0);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isClickPaused, setIsClickPaused] = useState(false);
  const [ready, setReady] = useState(false);

  const measure = useCallback(() => {
    const container = containerRef.current;
    const measureEl = measureRef.current;
    if (!container || !measureEl) return;

    const containerWidth = container.clientWidth;
    const itemWidth = measureEl.scrollWidth;
    if (itemWidth === 0) return;

    const overflowing = itemWidth > containerWidth;
    setIsOverflowing(overflowing);

    if (!playOnlyWhenOverflow || overflowing) {
      const unit = itemWidth + gap;
      const copiesNeeded = Math.max(2, Math.ceil((containerWidth * 2) / unit));
      setRepeatCount(copiesNeeded);
      setDistance(copiesNeeded * unit);
    }

    setReady(true);
  }, [gap, playOnlyWhenOverflow]);

  useIsomorphicLayoutEffect(() => {
    measure();

    const ro = new ResizeObserver(() => measure());
    if (containerRef.current) ro.observe(containerRef.current);
    if (measureRef.current) ro.observe(measureRef.current);

    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, children]);

  const shouldAnimate = !playOnlyWhenOverflow || isOverflowing;
  const duration = distance / speed;
  const playState =
    (pauseOnHover && isHovering) || (pauseOnClick && isClickPaused)
      ? 'paused'
      : 'running';

  const trackStyle: CSSProperties & { '--marquee-distance'?: string } = {
    gap,
    animationDuration: `${duration || 0}s`,
    animationDirection: direction === 'right' ? 'reverse' : 'normal',
    animationPlayState: ready ? playState : 'paused',
    visibility: ready ? 'visible' : 'hidden',
    '--marquee-distance': `${distance}px`,
  };

  return (
    <div
      ref={containerRef}
      className={`rsm-root ${className}`.trim()}
      style={style}
      onMouseEnter={() => pauseOnHover && setIsHovering(true)}
      onMouseLeave={() => pauseOnHover && setIsHovering(false)}
      onClick={() => pauseOnClick && setIsClickPaused((p) => !p)}
      role={shouldAnimate ? 'marquee' : undefined}
      aria-label={shouldAnimate ? ariaLabel : undefined}
    >
      {shouldAnimate ? (
        <>
          <span className="rsm-sr-only">
            {typeof children === 'string' ? children : ariaLabel}
          </span>

          <div className={`rsm-viewport${fadeEdges ? ' rsm-fade' : ''}`}>
            <div className="rsm-track" aria-hidden="true" style={trackStyle}>
              {Array.from({ length: repeatCount * 2 }).map((_, i) => (
                <span className="rsm-item" dir={rtl ? 'rtl' : undefined} key={i}>
                  {children}
                </span>
              ))}
            </div>
          </div>
        </>
      ) : (
        <span className="rsm-static" dir={rtl ? 'rtl' : undefined}>
          {children}
        </span>
      )}

      <span
        ref={measureRef}
        className="rsm-item rsm-measure"
        dir={rtl ? 'rtl' : undefined}
        aria-hidden="true"
      >
        {children}
      </span>
    </div>
  );
}
