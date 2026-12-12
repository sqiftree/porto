import { LampWallUp } from "lucide-react";
import styles from "./CastleArrival.module.css";

export function CastleArrival({ onClassic }: { onClassic: () => void }) {
  return (
    <div id="castle-arrival" className={styles.screen}>
      <div className={styles.panel}>
        <div className={styles.seal} aria-hidden="true">
          <LampWallUp size={42} strokeWidth={1.15} />
        </div>
        <h1 className="font-display">Castle Sqiftree</h1>
        <p role="status">Menyalakan lentera kastel…</p>
        <div className={styles.track} aria-hidden="true" />
        <a href="?mode=classic" onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onClassic();
        }}>Langsung ke mode baca <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  );
}
