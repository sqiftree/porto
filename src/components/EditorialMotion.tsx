"use client";

import { useEffect, useRef, useState } from "react";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

interface MaskTextRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}

export function MaskTextReveal({
  children,
  delayMs = 0,
  className = "",
}: MaskTextRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      const t = window.setTimeout(() => setVisible(true), 40);
      return () => window.clearTimeout(t);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
    );
    observer.observe(el);

    const safetyTimer = window.setTimeout(() => setVisible(true), 1200);
    return () => {
      observer.disconnect();
      window.clearTimeout(safetyTimer);
    };
  }, [reducedMotion]);

  const isShown = reducedMotion || visible;

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div
        className="editorial-mask-inner will-change-transform"
        style={{
          transform: isShown ? "translate3d(0, 0, 0)" : "translate3d(0, 105%, 0)",
          opacity: isShown ? 1 : 0,
          transitionProperty: "transform, opacity",
          transitionDuration: "850ms",
          transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          transitionDelay: `${delayMs}ms`,
        }}
      >
        {children}
      </div>
    </div>
  );
}

interface EditorialRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  yOffset?: number;
  className?: string;
}

export function EditorialReveal({
  children,
  delayMs = 0,
  yOffset = 26,
  className = "",
}: EditorialRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      const t = window.setTimeout(() => setVisible(true), 50);
      return () => window.clearTimeout(t);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [reducedMotion]);

  const isShown = reducedMotion || visible;

  return (
    <div
      ref={ref}
      className={`editorial-reveal will-change-transform ${className}`}
      style={{
        opacity: isShown ? 1 : 0,
        transform: isShown ? "translate3d(0, 0, 0)" : `translate3d(0, ${yOffset}px, 0)`,
        transitionProperty: "opacity, transform",
        transitionDuration: "780ms",
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        transitionDelay: `${delayMs}ms`,
      }}
    >
      {children}
    </div>
  );
}

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function SpotlightCard({ children, className = "", style }: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = ((rect.height / 2 - y) / rect.height) * 3.2;
    const ry = ((x - rect.width / 2) / rect.width) * 3.2;
    const clampedRx = Math.max(-2, Math.min(2, rx));
    const clampedRy = Math.max(-2, Math.min(2, ry));

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
      el.style.transform = `perspective(1100px) rotateX(${clampedRx.toFixed(2)}deg) rotateY(${clampedRy.toFixed(2)}deg) translate3d(0, -3px, 0)`;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = "";
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`editorial-spotlight-card will-change-transform transition-transform duration-300 ease-out ${className}`}
      style={style}
    >
      {children}
    </article>
  );
}

interface MagneticWrapProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export function MagneticWrap({ children, strength = 0.22, className = "" }: MagneticWrapProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = Math.max(-5, Math.min(5, (e.clientX - (rect.left + rect.width / 2)) * strength));
    const dy = Math.max(-5, Math.min(5, (e.clientY - (rect.top + rect.height / 2)) * strength));
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleMouseLeave = () => {
    const el = wrapRef.current;
    if (!el) return;
    el.style.transform = "translate3d(0, 0, 0)";
  };

  return (
    <div
      ref={wrapRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

interface ChapterHeadingProps {
  numeral: string;
  kicker: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}

export function ChapterHeading({
  numeral,
  kicker,
  title,
  subtitle,
  align = "left",
}: ChapterHeadingProps) {
  const centered = align === "center";

  return (
    <EditorialReveal className={centered ? "text-center max-w-2xl mx-auto mb-10" : "mb-10"}>
      <div className="relative">
        <div
          className={`flex flex-col gap-3 ${
            centered
              ? "items-center"
              : "md:flex-row md:items-end md:justify-between md:gap-8"
          }`}
        >
          <div className={centered ? "space-y-2.5" : "space-y-2.5"}>
            <div
              className={`inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.26em] text-gold ${
                centered ? "justify-center" : ""
              }`}
            >
              <span className="font-display text-xs tracking-[0.2em] text-gold-light">{numeral}</span>
              <span className="text-[8px] text-gold">&#9670;</span>
              <span>{kicker}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl tracking-[0.08em] text-parchment leading-tight">
              {title}
            </h2>
          </div>

          {subtitle && (
            <p
              className={`text-sm text-mid leading-relaxed ${
                centered ? "max-w-xl" : "max-w-md md:text-right"
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>

        <div
          className={`mt-5 flex items-center gap-3 ${centered ? "justify-center" : ""}`}
          aria-hidden="true"
        >
          {centered && <div className="editorial-rule flex-1 max-w-[140px] opacity-80" />}
          <span className="h-1.5 w-1.5 rotate-45 bg-gold flex-shrink-0" />
          <div
            className={`editorial-rule ${
              centered ? "flex-1 max-w-[140px] opacity-80" : "flex-1"
            }`}
          />
        </div>
      </div>
    </EditorialReveal>
  );
}
