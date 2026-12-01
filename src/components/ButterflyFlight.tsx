import React, { useEffect, useRef } from 'react';
import artwork from '../assets/hero-butterfly.svg?raw';

type FlightPath = 'east' | 'west' | 'northwest';

interface ButterflyFlightProps {
  path?: FlightPath;
  startAt?: number;
}

/** One clock drives forward travel, banking, lift and wing hinges. */
export function ButterflyFlight({ path = 'east', startAt = 0 }: ButterflyFlightProps) {
  const flightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const flight = flightRef.current;
    const bounds = flight?.parentElement;
    if (!flight || !bounds) return;
    const body = flight.querySelector<HTMLElement>('.hero-butterfly-bank')!;
    const near = flight.querySelector<SVGGElement>('[data-wing="near"]')!;
    const far = flight.querySelector<SVGGElement>('[data-wing="far"]')!;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = bounds.clientWidth;
    let height = bounds.clientHeight;
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    let wingPhase = 0;
    let distance = (width + 150) * startAt;
    let visible = true;

    const resize = new ResizeObserver(() => {
      width = bounds.clientWidth;
      height = bounds.clientHeight;
    });
    resize.observe(bounds);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(bounds);

    const tick = (now: number) => {
      const dt = previous ? Math.min((now - previous) / 1000, .05) : 0;
      previous = now;
      if (preference.matches) {
        const restingPosition = path === 'east'
          ? [width * .12, height * .28]
          : path === 'west'
            ? [width * .72, height * .53]
            : [width * .44, height * .43];
        flight.style.transform = `translate3d(${restingPosition[0]}px,${restingPosition[1]}px,0)`;
        flight.style.opacity = '.52';
        body.style.transform = 'rotate(0deg)';
        near.removeAttribute('transform');
        far.removeAttribute('transform');
      } else if (visible && !document.hidden) {
        elapsed += dt;
        const t = elapsed;
        // Always advances; gentle speed variation never arrests forward travel.
        const speed = (width < 640 ? 32 : 48) * (1 + .14 * Math.sin(t * .77) + .08 * Math.sin(t * 1.63));
        const cycleWidth = width + 150;
        distance = (distance + speed * dt) % cycleWidth;
        const progress = distance / cycleWidth;
        const movesLeft = path !== 'east';
        const x = movesLeft ? width + 75 - distance : -75 + distance;
        const amplitude = Math.min(height * (path === 'northwest' ? .035 : .045), 34);
        const baseline = path === 'east' ? height * .27 : path === 'west' ? height * .53 : height * (.76 - .43 * progress);
        const y = baseline + amplitude * Math.sin(t * (path === 'west' ? .61 : .72))
          + amplitude * .35 * Math.sin(t * 1.37 + .8);
        const bobSlope = amplitude * (path === 'west' ? .61 : .72) * Math.cos(t * (path === 'west' ? .61 : .72))
          + amplitude * .35 * 1.37 * Math.cos(t * 1.37 + .8);
        const slope = bobSlope + (path === 'northwest' ? -height * .43 / cycleWidth * speed : 0);
        const bank = Math.max(-14, Math.min(14, Math.atan2(slope, movesLeft ? -speed : speed) * 180 / Math.PI * .35));
        // Flutter bursts soften into brief open-wing glides rather than a metronomic flap.
        const activity = .5 + .5 * Math.sin(t * 1.15 + .8);
        const flutter = .3 + .7 * activity * activity;
        wingPhase += dt * (3.5 + 1.5 * activity) * Math.PI * 2;
        const fold = (phase: number) => 1 - .76 * flutter * Math.pow((1 - Math.cos(phase)) / 2, 1.2);
        // The actual attachment in the reference wing's local coordinates is (55,680).
        near.setAttribute('transform', `translate(55 680) scale(${fold(wingPhase)} 1) translate(-55 -680)`);
        far.setAttribute('transform', `translate(55 680) scale(${fold(wingPhase - .22)} 1) translate(-55 -680)`);
        const lift = Math.sin(wingPhase) * flutter * .9;
        flight.style.transform = `translate3d(${x}px,${y + lift}px,0)`;
        flight.style.opacity = String(.52 * Math.min(1, Math.max(0, (x + 65) / 50), Math.max(0, (width + 65 - x) / 50)));
        body.style.transform = `rotate(${bank}deg)`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); observer.disconnect(); };
  }, []);

  return (
    <div ref={flightRef} className={`hero-butterfly-flight${path === 'east' ? '' : ' hero-butterfly-reverse'}`} aria-hidden="true">
      <div className="hero-butterfly-bank">
        <div className="hero-butterfly-artwork" dangerouslySetInnerHTML={{ __html: artwork }} />
      </div>
    </div>
  );
}
