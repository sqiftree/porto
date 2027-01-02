import { LampWallUp } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./CastleArrival.module.css";
import { arrivalDelay, buildPembukaParticles } from "@/lib/pembuka";

const PARTICLES = buildPembukaParticles();

const TITLE = "SQIFTREE";

const BRANCHES: Array<[string, number]> = [
  ["M120 216C117 198 119 182 120 166C121 152 119 140 120 126", 0.05],
  ["M120 216C112 221 104 225 95 231", 0.35],
  ["M120 216C128 221 136 225 145 231", 0.35],
  ["M120 216C120 224 120 228 119 235", 0.35],
  ["M120 170C108 162 100 152 90 138C84 130 78 126 70 120", 0.3],
  ["M120 152C110 142 104 130 100 118C98 112 97 107 96 101", 0.42],
  ["M120 186C110 182 100 176 92 166C88 161 86 157 85 152", 0.4],
  ["M120 162C132 156 142 146 150 134C156 126 162 122 170 118", 0.34],
  ["M120 146C130 136 136 124 140 112C142 106 143 101 144 95", 0.46],
  ["M121 178C132 174 142 168 151 158C155 154 157 150 158 145", 0.44],
];

const LEAVES: Array<[number, number, number, number]> = [
  [120, 32, 0, 1],
  [94, 38, -30, 0.9],
  [146, 40, 30, 0.9],
  [72, 50, -48, 0.84],
  [168, 52, 48, 0.84],
  [62, 70, -72, 0.8],
  [178, 72, 72, 0.8],
  [57, 92, -96, 0.74],
  [183, 94, 96, 0.74],
  [66, 112, -122, 0.68],
  [174, 114, 122, 0.68],
  [84, 56, -16, 0.8],
  [156, 58, 16, 0.8],
  [100, 60, -8, 0.86],
  [140, 62, 8, 0.86],
  [120, 66, 0, 0.9],
  [88, 82, -32, 0.8],
  [152, 84, 32, 0.8],
  [108, 88, -10, 0.84],
  [132, 90, 10, 0.84],
  [76, 96, -62, 0.7],
  [164, 98, 62, 0.7],
  [94, 108, -36, 0.7],
  [146, 110, 36, 0.7],
  [118, 114, 0, 0.7],
  [72, 130, -74, 0.58],
  [168, 132, 74, 0.58],
];

function SqiftreeEmblem() {
  return (
    <svg viewBox="0 0 240 264" className={styles.emblem} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="sqiftreeHalo" cx="50%" cy="40%" r="52%">
          <stop offset="0%" stopColor="#F2DEAC" stopOpacity="0.3" />
          <stop offset="58%" stopColor="#C5A059" stopOpacity="0.11" />
          <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sqiftreeInk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4E2B4" />
          <stop offset="52%" stopColor="#C5A059" />
          <stop offset="100%" stopColor="#8B6B34" />
        </linearGradient>
        <path id="sqiftreeLeaf" d="M0 0C5 -6 13 -7 19 -3C13 4 5 5 0 0Z" />
      </defs>

      <circle cx="120" cy="118" r="116" fill="url(#sqiftreeHalo)" />
      <circle
        className={styles.ring}
        cx="120"
        cy="122"
        r="104"
        fill="none"
        stroke="#C5A059"
        strokeOpacity="0.3"
        strokeDasharray="1 9"
        strokeLinecap="round"
      />
      <circle
        cx="120"
        cy="122"
        r="94"
        fill="none"
        stroke="#C5A059"
        strokeOpacity="0.12"
        strokeWidth="0.9"
      />

      <g fill="none" stroke="url(#sqiftreeInk)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M82 217C100 213 140 213 158 217" strokeOpacity="0.5" strokeWidth="1.2" />
        <path d="M96 217C95 213 94 211 92 208" strokeOpacity="0.3" strokeWidth="0.8" />
        <path d="M142 217C143 213 144 211 146 208" strokeOpacity="0.3" strokeWidth="0.8" />
        <path d="M120 217C120 212 121 210 122 207" strokeOpacity="0.3" strokeWidth="0.8" />
        {BRANCHES.map(([d, delay], index) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            className={styles.ink}
            strokeWidth={index === 0 ? 1.7 : 1.1}
            strokeOpacity={index < 4 ? 0.85 : 0.7}
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </g>

      <g fill="#C5A059" fillOpacity="0.22" stroke="#E8CB8C" strokeOpacity="0.55" strokeWidth="0.6">
        {LEAVES.map(([x, y, angle, scale], index) => (
          <use
            key={`${x}-${y}`}
            href="#sqiftreeLeaf"
            className={styles.leaf}
            transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}
            style={{ animationDelay: `${0.65 + index * 0.046}s` }}
          />
        ))}
      </g>

      <circle cx="120" cy="122" r="2.6" fill="#F4E2B4" fillOpacity="0.9" />
      <path d="M120 12L123 18L120 24L117 18Z" fill="#C5A059" fillOpacity="0.5" />
      <path d="M120 220L123 226L120 232L117 226Z" fill="#C5A059" fillOpacity="0.32" />
    </svg>
  );
}

type CastleArrivalProps = {
  onClassic: () => void;
  onActivate: () => void;
  canvasReady: boolean;
  frameReady: boolean;
  leaving?: boolean;
  compact?: boolean;
};

export function CastleArrival({
  onClassic, onActivate, canvasReady, frameReady, leaving = false, compact = false,
}: CastleArrivalProps) {
  const step = frameReady ? 2 : canvasReady ? 1 : 0;
  const [lit, setLit] = useState(false);
  const [skip, setSkip] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const hall = useRef<HTMLDivElement>(null);
  const started = useRef(0);

  useEffect(() => { started.current = performance.now(); }, []);

  useEffect(() => {
    if (!lit || !panel.current) return;
    if (skip) {
      onActivate();
      return;
    }
    // An early tap lights the seal immediately, but never cuts off the drawing.
    const finite = Array.from(panel.current.querySelectorAll("button, h1"))
      .flatMap((node) => node.getAnimations ? node.getAnimations({ subtree: true }) : [])
      .filter((a) => a.effect?.getTiming().iterations !== Infinity);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delay = arrivalDelay(performance.now() - started.current, reduced);
    let cancelled = false;
    let timer: number;
    const minimum = new Promise<void>((resolve) => {
      timer = window.setTimeout(resolve, delay);
    });
    Promise.allSettled([minimum, ...finite.map((a) => a.finished)]).then(() => {
      if (!cancelled) onActivate();
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [lit, skip, onActivate]);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === "Escape") onClassic();
      if (compact || (event.target instanceof Element && event.target.closest("a, button"))) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setLit(true);
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [compact, onClassic]);

  const screenClass = [styles.screen, leaving ? styles.leaving : "", compact ? styles.compact : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      id="castle-arrival"
      className={screenClass}
      data-lit={lit}
      data-skip={skip}
      onPointerMove={({ pointerType, clientX, clientY }) => {
        if (compact || lit || pointerType !== "mouse" || !hall.current) return;
        hall.current.style.setProperty("--x", `${(0.5 - clientX / window.innerWidth) * 24}px`);
        hall.current.style.setProperty("--y", `${(0.5 - clientY / window.innerHeight) * 16}px`);
      }}
      onPointerLeave={() => hall.current?.removeAttribute("style")}
    >
      <div ref={hall} className={styles.hall} aria-hidden="true" />
      <div className={styles.grain} aria-hidden="true" />
      <div className={styles.vignette} aria-hidden="true" />

      <div className={styles.meta}>
        <span>Surakarta · ID</span>
        <a href="/Yashif-Victoriawan-CV.pdf" download>Unduh CV ↓</a>
      </div>

      {compact ? (
        <div className={styles.seal} aria-hidden="true">
          <LampWallUp size={38} strokeWidth={1.15} />
        </div>
      ) : (
        <div className={styles.particles} aria-hidden="true">
          {PARTICLES.map((particle) => (
            <span
              key={particle.id}
              className={styles.particle}
              style={
                {
                  left: `${particle.x}%`,
                  top: `${particle.y}%`,
                  width: `${particle.size}px`,
                  height: `${particle.size}px`,
                  animationDelay: `${particle.delay}s`,
                  animationDuration: `${particle.duration}s`,
                  "--drift": `${particle.drift}px`,
                  "--o": particle.opacity,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      <div className={styles.panel} ref={panel}>
        {!compact && (
          <button
            type="button"
            aria-label="Nyalakan segel"
            className={styles.emblemWrap}
            onClick={() => setLit(true)}
            disabled={lit}
          >
            <svg className={styles.arch} viewBox="0 0 300 300" fill="none" aria-hidden="true">
              <g stroke="currentColor" strokeWidth="0.8">
                <path pathLength="1" d="M21 255V159Q21 63 150 4Q279 63 279 159V255" />
                <path pathLength="1" d="M30 242V159Q30 68 150 14Q270 68 270 159V242" />
                <path d="M12 169H39M261 169H288M18 177H33M267 177H282M150 0V46" />
              </g>
              <path fill="currentColor" d="M150 19l4 10-4 10-4-10zM25 216l4 9-4 9-4-9zM275 216l4 9-4 9-4-9z" />
            </svg>
            <SqiftreeEmblem />
          </button>
        )}

        <p className={styles.kicker} aria-hidden="true">
          Castle
        </p>

        <h1 className={`${styles.title} font-display`}>
          <span className={styles.srOnly}>Castle Sqiftree</span>
          <span aria-hidden="true" className={styles.letters}>
            {TITLE.split("").map((letter, index) => (
              <span
                key={`${letter}-${index}`}
                className={styles.letter}
                style={{ animationDelay: `${compact ? 0 : 0.38 + index * 0.065}s` }}
              >
                {letter}
              </span>
            ))}
          </span>
        </h1>

        <span className={styles.rule} aria-hidden="true" />

        <p className={styles.tagline}>
          Yashif Victoriawan
          <span>Frontend Developer</span>
        </p>

        <div role="status" className={styles.status}>
          {compact || lit ? (
            compact || skip ? "Segel aktif" : (
              <button type="button" className={styles.baca} onClick={() => setSkip(true)}>
                Lewati animasi
              </button>
            )
          ) : (
            <button className={styles.ignite} type="button" onClick={() => setLit(true)}>
              Masuk kastel 3D <kbd>Enter</kbd>
            </button>
          )}
        </div>
        <a
          href="?mode=classic"
          className={styles.baca}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            onClassic();
          }}
        >
          Langsung ke mode baca <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div className={styles.loading}>
        <progress className={styles.track} aria-label="Kesiapan kastel" max={2} value={step} />
        <p className={styles.stage} role="status">
          {frameReady ? "2/2 · Kastel siap" : canvasReady ? "1/2 · Merender tampilan awal" : "0/2 · Memuat mesin 3D"}
        </p>
      </div>
    </div>
  );
}