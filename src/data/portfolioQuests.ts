export type QuestStatus = "available" | "in-progress" | "complete";

export interface PortfolioQuest {
  id: string;
  title: string;
  projectId: string;
  status: QuestStatus;
  problem: string;
  contribution: string[];
  evidence: string[];
  outcome: string;
}

/**
 * Curated portfolio stories for the optional Quest Board.
 * Keep claims tied to evidence already present in the portfolio.
 */
export const portfolioQuests: PortfolioQuest[] = [
  {
    id: "castle-catalogue",
    title: "Menyatukan Kastel dan Katalog Karya",
    projectId: "portfolio",
    status: "complete",
    problem:
      "Pengalaman eksplorasi 3D dan informasi karya berada di jalur yang terpisah sehingga konteks proyek mudah terlewat.",
    contribution: [
      "Menggabungkan pengalaman kastel dengan katalog sertifikat dan studi kasus.",
      "Menjaga mode baca klasik sebagai jalur cadangan untuk perekrut.",
    ],
    evidence: ["Commit c819ed5", "Mode kastel dan mode baca klasik"],
    outcome:
      "Pengunjung dapat menjelajah secara imersif atau langsung membaca bukti karya tanpa kehilangan akses ke informasi inti.",
  },
  {
    id: "tapclinic-evidence",
    title: "Membuat Prototipe Klinik Dapat Diverifikasi",
    projectId: "tapclinic",
    status: "complete",
    problem:
      "Alur anamnesis pra-konsultasi perlu menyampaikan lokasi keluhan secara jelas tanpa bergantung pada papan ketik.",
    contribution: [
      "Membangun interaksi peta tubuh untuk mencatat titik keluhan.",
      "Menampilkan lampiran lokal dengan keterangan dan sumber publik.",
    ],
    evidence: ["Dua lampiran peta tubuh lokal", "Studi kasus TapClinic"],
    outcome:
      "Pembaca dapat memeriksa alur dan bukti visual langsung dari halaman portfolio.",
  },
  {
    id: "castle-exploration",
    title: "Membuat Eksplorasi Kastel Terbaca",
    projectId: "portfolio",
    status: "in-progress",
    problem:
      "Eksplorasi ruang 3D membutuhkan orientasi, tujuan, dan pilihan karakter yang tetap mudah dipahami.",
    contribution: [
      "Menambahkan Rani dan Damar sebagai karakter playable.",
      "Memperbaiki kamera dan memperjelas tujuan aktif pada HUD serta peta.",
    ],
    evidence: ["Commit d9f4db3", "Commit 4ed9c5b", "CastleHUD dan CastleMapModal"],
    outcome:
      "Fondasi eksplorasi RPG lebih mudah diikuti tanpa menghilangkan ruang untuk atmosfer dan penemuan.",
  },
];

export function getQuestStatusLabel(status: QuestStatus): string {
  if (status === "complete") return "Selesai";
  if (status === "in-progress") return "Berjalan";
  return "Tersedia";
}
