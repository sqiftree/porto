import { certificates, ongoingStudy } from "@/data/certifications";
import { ChapterOpener, RevealOnView } from "@/components/ChapterMotion";

export function StudyChapter() {
  return (
    <section id="certifications" className="py-16 sm:py-24 max-w-6xl mx-auto px-5 sm:px-6 border-t border-gold/15">
      <ChapterOpener numeral="V" kicker="CATATAN BELAJAR" title="SERTIFIKASI & STUDI" />
      <div className="grid gap-px bg-gold/20 border border-gold/20 md:grid-cols-2">
        <RevealOnView className="bg-crypt p-6 sm:p-8">
          <p className="text-xs font-mono uppercase tracking-widest text-frost">Sedang berjalan</p>
          <h3 className="mt-3 font-serif text-2xl text-parchment">{ongoingStudy.provider}</h3>
          <p className="mt-2 text-sm text-mid">Sedang mengikuti {ongoingStudy.count} mata kuliah.</p>
        </RevealOnView>
        <RevealOnView delayMs={80} className="bg-crypt p-6 sm:p-8">
          <h3 className="text-xs font-mono uppercase tracking-widest text-gold-light">Sertifikat terbit</h3>
          {certificates.length === 0 ? (
            <p className="mt-3 text-sm text-mid">Belum ada sertifikat yang dipublikasikan.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {certificates.map((item) => (
                <li key={item.credentialUrl}>
                  <a className="text-gold-light underline underline-offset-4" href={item.credentialUrl} target="_blank" rel="noopener noreferrer">
                    {item.title} · {item.issuer}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </RevealOnView>
      </div>
    </section>
  );
}
