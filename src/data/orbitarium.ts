import { projectsData, type Project } from "@/data/projects";

export interface OrbitNode {
  projectId: string;
  title: string;
  category: Project["category"];
  year: string;
  accent: string;
  /** Radius lintasan dalam satuan scene */
  radius: number;
  /** Sudut awal (radian) supaya tiap proyek tidak menumpuk */
  phase: number;
  /** Kecepatan sudut relatif, makin luar makin lambat */
  speed: number;
  /** Kemiringan bidang lintasan supaya terlihat seperti tata surya */
  tilt: number;
  size: number;
}

/**
 * Orbitarium tidak menyimpan data proyek sendiri. Semua node diturunkan dari
 * projectsData supaya judul, tahun, dan aksen warna selalu sinkron dengan katalog.
 */
export const orbitNodes: OrbitNode[] = projectsData.map((project, index) => {
  const radius = 3.1 + index * 1.55;
  return {
    projectId: project.id,
    title: project.title,
    category: project.category,
    year: project.year,
    accent: project.coverAccent,
    radius,
    phase: (index * Math.PI * 2) / Math.max(projectsData.length, 1),
    speed: 0.16 / (1 + index * 0.35),
    tilt: ((index % 3) - 1) * 0.16,
    size: 0.17 + (project.featured ? 0.07 : 0) + index * 0.012,
  };
});

export const orbitariumBounds = {
  camZ: 13.5,
};

export function findOrbitNode(projectId: string | null): OrbitNode | null {
  if (!projectId) return null;
  return orbitNodes.find((node) => node.projectId === projectId) ?? null;
}
