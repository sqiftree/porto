"use client";

import "./ChapterMotion.css";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/components/EditorialMotion";

/**
 * Chapter motion primitives for the classic editorial landing.
 *
 * Every primitive degrades to a static, fully revealed state when the visitor
 * asks for reduced motion, and each one reveals content before paint of the
 * first visible frame so nothing is hidden without interaction.
 */

interface RevealOnViewProps {
  children: React.ReactNode;
  /** Extra ms of stagger, applied once the block enters the viewport. */
  delayMs?: number;
  className?: string;
  /** Vertical travel in px, kept small so motion reads as editorial, not bouncy. */
  rise?: number;
}

/**
 * Reveals a block once, the first time it crosses into view. Re-runs when the
 * block re-enters after scrolling away so long pages feel alive on the way back
 * up, but never animates content that is already on screen at load.
 */
export function RevealOnView({
  children,
  delayMs = 0,
  className = "",
  rise = 22,
}: RevealOnViewProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setInView(true);
      return;
    }
    const node = ref.current;
    if (!node) return;

    if (node.getBoundingClientRect().top < window.innerHeight * 0.94) {
      const frame = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const shown = reducedMotion || inView;

  return (
    <div
      ref={ref}
      data-chapter-reveal={shown ? "in" : "out"}
      className={`chapter-reveal ${className}`}
      style={{
        "--chapter-rise": `${rise}px`,
        "--chapter-delay": `${delayMs}ms`,
      } as React.CSSProperties}
    >
      {children}
    </div>
  );
}

interface ChapterRailProps {
  chapters: ReadonlyArray<{ id: string; label: string }>;
  activeId: string;
  /** 0 to 1 reading progress, drawn as a hairline down the rail. */
  progress?: number;
}

/**
 * Vertex rail: a quiet right-edge index of chapters that lights the current
 * one. Hidden below xl where the horizontal header nav takes over.
 */
export function ChapterRail({ chapters, activeId, progress = 0 }: ChapterRailProps) {
  const clamped = Math.min(1, Math.max(0, progress));

  return (
    <aside
      className="chapter-rail hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-4"
      aria-label="Indeks bab"
    >
      <span className="chapter-rail-word">Indeks</span>
      <div className="chapter-rail-track" aria-hidden="true">
        <span
          className="chapter-rail-fill"
          style={{ transform: `scaleY(${clamped})` }}
        />
      </div>
      {chapters.map((chapter, index) => {
        const active = chapter.id === activeId;
        return (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            className="chapter-rail-link group"
            aria-current={active ? "true" : undefined}
          >
            <span className="chapter-rail-num">{String(index + 1).padStart(2, "0")}</span>
            <span className={`chapter-rail-label ${active ? "is-active" : ""}`}>
              {chapter.label}
            </span>
            <span
              className={`chapter-rail-dot ${active ? "is-active" : ""}`}
              aria-hidden="true"
            />
          </a>
        );
      })}
    </aside>
  );
}

/**
 * The Wrapped-style headline number: counts up once when it enters the
 * viewport. Respects reduced motion by showing the final value immediately.
 */
export function ChapterCounter({
  to,
  suffix = "",
  pad = 2,
  className = "",
}: {
  to: number;
  suffix?: string;
  pad?: number;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = useState(reducedMotion ? to : 0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      setValue(to);
      return;
    }
    const node = ref.current;
    if (!node) return;

    const run = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const duration = 1100;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(to * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            run();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion, to]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {String(value).padStart(pad, "0")}
      {suffix}
    </span>
  );
}

interface ChapterOpenerProps {
  numeral: string;
  kicker: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}

/**
 * Magazine-style chapter opener. The oversized numeral is decorative and the
 * real heading structure stays h2, so assistive tech reads a clean outline.
 */
export function ChapterOpener({
  numeral,
  kicker,
  title,
  subtitle,
  align = "left",
}: ChapterOpenerProps) {
  const centered = align === "center";

  return (
    <RevealOnView className={`chapter-opener ${centered ? "chapter-opener-center" : ""}`}>
      <div className="chapter-opener-grid">
        <div className="chapter-opener-numeral" aria-hidden="true">
          <span>{numeral}</span>
        </div>

        <div className="chapter-opener-body">
          <div className="chapter-opener-kicker">
            <span className="chapter-opener-index">{numeral}</span>
            <span aria-hidden="true">&#9670;</span>
            <span>{kicker}</span>
          </div>

          <h2 className="chapter-opener-title">{title}</h2>

          {subtitle && <p className="chapter-opener-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="chapter-opener-rule" aria-hidden="true">
        <span className="chapter-opener-diamond" />
      </div>
    </RevealOnView>
  );
}

interface ChapterReadoutProps {
  chapters: ReadonlyArray<{ id: string; label: string }>;
  activeId: string;
}

/**
 * Compact chapter readout for small screens, where the desktop rail is hidden.
 * The keyed span restarts a short cross-fade whenever the chapter changes.
 */
export function ChapterReadout({ chapters, activeId }: ChapterReadoutProps) {
  const index = chapters.findIndex((chapter) => chapter.id === activeId);
  if (index < 0) return null;
  const chapter = chapters[index];

  return (
    <a
      href={`#${chapter.id}`}
      className="chapter-readout md:hidden"
      aria-label={`Bab ${index + 1} dari ${chapters.length}: ${chapter.label}`}
    >
      <span className="chapter-readout-num">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span key={chapter.id} className="chapter-readout-label">
        {chapter.label}
      </span>
      <span className="chapter-readout-total">/ {String(chapters.length).padStart(2, "0")}</span>
    </a>
  );
}
