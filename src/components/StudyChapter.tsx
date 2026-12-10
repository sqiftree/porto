import Image from "next/image";
import { certificates, ongoingStudy } from "@/data/certifications";
import { ChapterOpener, RevealOnView } from "@/components/ChapterMotion";

export function StudyChapter() {
  return (
    <section id="certifications" className="py-16 sm:py-24 max-w-6xl mx-auto px-5 sm:px-6 border-t border-gold/15">
      <ChapterOpener numeral="V" kicker="CATATAN BELAJAR" title="SERTIFIKASI & STUDI" />
      <div className="grid gap-px bg-gold/20 border border-gold/20">
        <RevealOnView className="bg-crypt p-6 sm:p-8">
          <p className="text-xs font-mono uppercase tracking-widest text-frost">Sedang berjalan</p>
          <h3 className="mt-3 font-serif text-2xl text-parchment">{ongoingStudy.provider}</h3>
          <p className="mt-2 text-sm text-mid">Sedang mengikuti {ongoingStudy.count} kursus.</p>
        </RevealOnView>
        <RevealOnView delayMs={80} className="bg-crypt p-6 sm:p-8">
          <h3 className="text-xs font-mono uppercase tracking-widest text-gold-light">Sertifikat terbit</h3>
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((item) => (
              <li key={item.photo}>
                <a href={item.photo} target="_blank" rel="noopener noreferrer"
                  aria-label={`Perbesar foto ${item.title} (tab baru)`}
                  className="relative block aspect-[4/3] border border-gold/20 focus-visible:outline-gold-light">
                  <Image src={item.photo} alt={`Sertifikat ${item.title}`} fill unoptimized className="object-contain" />
                </a>
                <p className="mt-3 text-xs font-mono text-gold-light">{item.kind} · {item.issuer}</p>
                <h4 className="mt-1 font-serif text-lg text-parchment">{item.title}</h4>
                <p className="mt-1 text-sm text-mid">Terbit {item.issued}{item.expires && ` · Berlaku hingga ${item.expires}`}</p>
              </li>
            ))}
          </ul>
        </RevealOnView>
      </div>
    </section>
  );
}
