import Image from "next/image";
import type { ProjectFigure } from "@/data/projects";

export function ProjectFigures({ figures }: { figures: ProjectFigure[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5">
      {figures.map((figure, index) => (
        <figure key={figure.src} className="min-w-0">
          <a href={figure.src} target="_blank" rel="noopener noreferrer"
            aria-label={`Perbesar gambar: ${figure.caption} (tab baru)`}
            className="group/image relative block aspect-[3/4] bg-[#c9e0ea] p-2 sm:p-3 focus-visible:outline-gold">
            <span className="relative block h-full">
              <Image src={figure.src} alt={figure.alt} fill unoptimized sizes="(min-width: 768px) 250px, 38vw"
                className="object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/image:scale-[1.025]" />
            </span>
          </a>
          <figcaption className="mt-2 text-xs leading-relaxed text-mid">
            <span className="mr-1 font-mono text-gold">{String(index + 1).padStart(2, "0")}.</span>
            {figure.caption}{" "}
            <a href={figure.source} target="_blank" rel="noopener noreferrer" className="text-gold-light underline underline-offset-2"
              aria-label={`Sumber gambar: ${figure.caption}`}>Sumber</a>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
