import React, { useEffect, useRef } from 'react';
import rabbitSvg from '../assets/rabbit-silhouette.svg?raw';

type AnimatedRabbitProps = {
  size?: number;
  right?: string;
  bottom?: string;
  color?: string;
  backgroundColor?: string;
  intensity?: number;
  idleAnimation?: boolean;
  hoverInteractions?: boolean;
  scrollInteractions?: boolean;
};

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);
const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

/** Traced from the supplied silhouette; articulation is confined to overlapping SVG regions. */
export function AnimatedRabbit({
  size = 184,
  right = '6%',
  bottom = '5%',
  color = '#E0D9C9',
  backgroundColor = '#2B392C',
  intensity = 0.8,
  idleAnimation = true,
  hoverInteractions = true,
  scrollInteractions = true,
}: AnimatedRabbitProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const svgHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const svgHost = svgHostRef.current;
    const svg = svgHost?.querySelector('svg');
    if (!scene || !svgHost || !svg || !idleAnimation) return;

    const parts = {
      base: svg.querySelector<SVGPathElement>('#rabbit-base'),
      body: svg.querySelector<SVGGElement>('#rabbit-part-body'),
      hind: svg.querySelector<SVGGElement>('#rabbit-part-hind'),
      tail: svg.querySelector<SVGGElement>('#rabbit-part-tail'),
      head: svg.querySelector<SVGGElement>('#rabbit-part-head'),
      backEar: svg.querySelector<SVGGElement>('#rabbit-part-ear-back'),
      frontEar: svg.querySelector<SVGGElement>('#rabbit-part-ear-front'),
      paws: svg.querySelector<SVGGElement>('#rabbit-part-paws'),
      blink: svg.querySelector<SVGPathElement>('#rabbit-eye-blink'),
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let elapsed = 0;
    let previousFrame = 0;
    let frame = 0;
    let alertUntil = 0;
    let hopStart: number | null = null;
    let hopDirection = 1;
    let restingX = 0;
    let nextHop = randomBetween(7, 11);
    let lastHop = -Infinity;
    let scrollHopSeen = false;
    const hopRange = () => Math.min(36, svgHost.clientWidth * 0.4);

    const schedule = (delay: number) => elapsed + delay + randomBetween(0, delay * 0.65);
    const events = {
      backEar: { start: schedule(6), duration: 0.34 },
      frontEar: { start: schedule(10), duration: 0.38 },
      head: { start: schedule(12), duration: 0.85 },
      paws: { start: schedule(22), duration: 0.58 },
      tail: { start: schedule(25), duration: 0.42 },
      blink: { start: schedule(4.2), duration: 0.14 },
      sniff: { start: schedule(15), duration: 0.8 },
    };
    const pulse = (time: number, event: { start: number; duration: number }) => {
      if (time < event.start || time > event.start + event.duration) return 0;
      return Math.sin(Math.PI * (time - event.start) / event.duration);
    };
    const setPose = (
      element: SVGGElement | null,
      x: number,
      y: number,
      angle: number,
      scaleX: number,
      scaleY: number,
      pivotX: number,
      pivotY: number,
    ) => {
      element?.setAttribute(
        'transform',
        `translate(${x.toFixed(2)} ${y.toFixed(2)}) translate(${pivotX} ${pivotY}) rotate(${angle.toFixed(2)}) scale(${scaleX.toFixed(4)} ${scaleY.toFixed(4)}) translate(${-pivotX} ${-pivotY})`,
      );
    };
    const restartHop = () => {
      if (hopStart !== null || elapsed - lastHop < 6) return;
      hopStart = elapsed;
      lastHop = elapsed;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previousFrame = 0;
    }, { threshold: 0.01 });
    observer.observe(scene);

    const alertFromPointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = svgHost.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.28;
      if (Math.hypot(event.clientX - cx, event.clientY - cy) < 150) alertUntil = elapsed + 1.2;
    };
    const respondToScroll = () => {
      if (scrollHopSeen) return;
      const rect = scene.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15) {
        scrollHopSeen = true;
        nextHop = Math.min(nextHop, elapsed + 0.35);
      }
    };
    if (hoverInteractions) window.addEventListener('pointermove', alertFromPointer, { passive: true });
    if (scrollInteractions) window.addEventListener('scroll', respondToScroll, { passive: true });

    const tick = (now: number) => {
      const dt = previousFrame ? Math.min((now - previousFrame) / 1000, 0.05) : 0;
      previousFrame = now;

      if (!reducedMotion.matches && visible && !document.hidden) {
        elapsed += dt;
        const motion = Math.max(0, Math.min(intensity, 1.5));
        const alert = elapsed < alertUntil ? clamp01((alertUntil - elapsed) / 0.45) : 0;
        const advance = (name: keyof typeof events, interval: number) => {
          const event = events[name];
          if (elapsed > event.start + event.duration) event.start = schedule(interval);
        };
        advance('backEar', 8.5);
        advance('frontEar', 12);
        advance('head', 16);
        advance('paws', 28);
        advance('tail', 32);
        advance('blink', 5.8);
        advance('sniff', 21);

        if (hopStart === null && elapsed >= nextHop) restartHop();
        const hopProgress = hopStart === null ? 0 : clamp01((elapsed - hopStart) / 1.75);
        let rabbitX = restingX;
        if (hopStart !== null && hopProgress >= 1) {
          restingX += hopDirection * hopRange();
          hopDirection *= -1;
          hopStart = null;
          lastHop = elapsed;
          nextHop = elapsed + randomBetween(8, 13);
          parts.base?.setAttribute('opacity', '1');
          rabbitX = restingX;
        }
        const crouch = smooth(hopProgress / 0.22) * (1 - smooth((hopProgress - 0.2) / 0.14));
        const launch = smooth((hopProgress - 0.21) / 0.13);
        const flight = Math.sin(Math.PI * clamp01((hopProgress - 0.34) / 0.43));
        const landing = smooth((hopProgress - 0.72) / 0.12) * (1 - smooth((hopProgress - 0.86) / 0.12));
        const hopActive = hopStart !== null && hopProgress < 1;
        const travel = smooth((hopProgress - 0.27) / 0.18);
        if (hopActive) rabbitX = restingX + hopDirection * hopRange() * travel;
        svgHost.style.transform = `translate3d(${rabbitX.toFixed(2)}px, 0, 0)`;
        const breath = hopActive ? 0 : Math.sin(elapsed * (Math.PI * 2 / 3.05));
        const idleEarBack = Math.max(pulse(elapsed, events.backEar), alert * 0.7);
        const idleEarFront = Math.max(pulse(elapsed, events.frontEar), alert * 0.45);
        const idleHead = Math.max(pulse(elapsed, events.head), pulse(elapsed, events.sniff) * 0.65, alert);
        const idlePaw = pulse(elapsed, events.paws);
        const idleTail = pulse(elapsed, events.tail);

        if (hopActive) {
          // Hide the untouched resting path while the overlapping, independently posed regions move.
          const reveal = smooth((hopProgress - 0.04) / 0.12) * (1 - smooth((hopProgress - 0.86) / 0.12));
          parts.base?.setAttribute('opacity', String(1 - reveal));
          const dy = (-58 * flight + 12 * crouch + 8 * landing) * motion;
          setPose(parts.body, 0, dy, (-3 * crouch + 4 * flight - 2 * landing) * motion, 1 + 0.035 * flight, 1 - 0.045 * crouch + 0.03 * flight - 0.025 * landing, 155, 312);
          setPose(parts.hind, 0, dy + 4 * crouch, (12 * crouch - 18 * launch + 12 * landing) * motion, 1 + 0.035 * launch, 1 - 0.06 * crouch + 0.035 * flight, 132, 482);
          setPose(parts.paws, 0, dy + (12 * crouch - 10 * flight + 5 * landing) * motion, (-10 * crouch + 17 * flight - 12 * landing) * motion, 1, 1, 239, 391);
          setPose(parts.head, 0, dy - 5 * crouch, (-3 * crouch + 2 * flight + 1.5 * landing) * motion, 1, 1, 214, 174);
          setPose(parts.backEar, 0, dy - 6 * crouch, (-5 * crouch - 13 * flight + 9 * landing) * motion, 1, 1, 77, 146);
          setPose(parts.frontEar, 0, dy - 4 * crouch, (-3 * crouch - 9 * flight + 7 * landing) * motion, 1, 1, 132, 132);
          setPose(parts.tail, 0, dy + 3 * crouch, (2 * flight + 2 * landing) * motion, 1, 1, 62, 487);
          parts.blink?.setAttribute('opacity', '0');
        } else {
          parts.base?.setAttribute('opacity', '1');
          setPose(parts.body, 0, 0, 0, 1, 1 + breath * 0.008 * motion, 155, 312);
          setPose(parts.hind, 0, 0, 0, 1, 1, 132, 482);
          setPose(parts.paws, 0, 0, -1.2 * idlePaw * motion, 1, 1, 239, 391);
          setPose(parts.head, 1.2 * pulse(elapsed, events.sniff) * motion, 0, -0.9 * idleHead * motion, 1, 1, 214, 174);
          setPose(parts.backEar, 0, 0, -2.8 * idleEarBack * motion, 1, 1, 77, 146);
          setPose(parts.frontEar, 0, 0, 2.4 * idleEarFront * motion, 1, 1, 132, 132);
          setPose(parts.tail, 0, 0, 1.8 * idleTail * motion, 1, 1, 62, 487);
          const blink = pulse(elapsed, events.blink);
          parts.blink?.setAttribute('opacity', String(blink * 0.88));
          parts.blink?.setAttribute('transform', `translate(234 169) scale(1 ${Math.max(0.08, 1 - blink * 0.92)}) translate(-234 -169)`);
        }
      }

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      if (hoverInteractions) window.removeEventListener('pointermove', alertFromPointer);
      if (scrollInteractions) window.removeEventListener('scroll', respondToScroll);
    };
  }, [backgroundColor, hoverInteractions, idleAnimation, intensity, scrollInteractions]);

  return (
    <div ref={sceneRef} className="home-rabbit-actors" aria-hidden="true">
      <div
        ref={svgHostRef}
        className="home-rabbit-hop"
        style={{
          '--rabbit-size': `${size}px`,
          right,
          bottom,
          opacity: 0.24,
          '--rabbit-fill': color,
          '--rabbit-background': backgroundColor,
        } as React.CSSProperties}
        dangerouslySetInnerHTML={{ __html: rabbitSvg }}
      />
    </div>
  );
}
