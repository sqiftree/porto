/**
 * Spatial World Definitions for "CASTLE SQIFTREE"
 * Inspired by Resident Evil 8 Village Gothic Castle atmosphere & dramatic perspective.
 *
 * Coordinate System (meters):
 * - z: +22 (Snowy Carpathian Ridge) -> +12 (Courtyard Gate) -> 0 (Grand Castle Facade & Doors) -> -16 (Back Wall)
 * - x: -14 (West Wing: UAV Observatory & Grand Library) .. 0 (Main Hall) .. +14 (East Wing: Atelier, Chronicles, Study)
 */

export type PanelType =
  | "about"
  | "uav"
  | "projects"
  | "skills"
  | "experience"
  | "contact"
  | "labyrinth";

export interface ChamberDef {
  id: string;
  wing: string;
  shortName: string;
  title: string;
  subtitle: string;
  crestName: string;
  position: [number, number, number]; // Pedestal/hotspot center
  waypoint: [number, number]; // Walkable arrival point [x, z]
  lookAt: [number, number, number]; // Camera/player focus point
  panelType: PanelType;
  isPortfolioChamber: boolean; // True for the 6 core codex chambers
}

export interface MedallionDef {
  id: string;
  locationName: string;
  hint: string;
  position: [number, number, number];
  rewardLei: number;
}

export interface ExplorerLoadout {
  id: "rani" | "damar";
  name: string;
  subtitle: string;
  lanternColor: string;
}

export function restoreExplorerId(saved: unknown): ExplorerLoadout["id"] {
  // Keep the cool lantern for returning Frost Sentinel players.
  return saved === "damar" || saved === "obsidian" ? "damar" : "rani";
}

export const EXPLORER_LOADOUTS: ExplorerLoadout[] = [
  {
    id: "rani",
    name: "Rani Sekarwangi",
    subtitle: "Penjaga arsip dengan mantel panjang zaitun.",
    lanternColor: "#FFB257",
  },
  {
    id: "damar",
    name: "Damar Wicaksono",
    subtitle: "Pemburu relik dengan jaket pendek dan syal merah bata.",
    lanternColor: "#9ED6FF",
  },
];

/**
 * AABB Collision Wall Segments: [centerX, centerZ, widthX, depthZ]
 * Every interior doorway is >= 3.6m wide so movement & auto-walk never snag.
 */
export const CASTLE_WALLS: [number, number, number, number][] = [
  // Exterior Courtyard Parapets (x = -11..+11, z = 0..15)
  [-11, 7.5, 0.6, 15], // West courtyard wall
  [11, 7.5, 0.6, 15], // East courtyard wall
  [-6.8, 15, 9.0, 0.6], // South-west gate wall (gap x: -2.3..2.3)
  [6.8, 15, 9.0, 0.6], // South-east gate wall

  // Castle Front Facade (z = 0, doorway gap x: -2.2..+2.2)
  [-8.1, 0, 11.8, 0.8], // West front facade
  [8.1, 0, 11.8, 0.8], // East front facade

  // Castle Outer Perimeter (x = -14..+14, z = -16..0)
  [0, -16, 28.6, 0.8], // North back wall
  [-14, -8, 0.8, 16.4], // West outer wall
  [14, -8, 0.8, 16.4], // East outer wall

  // West Wing Divider (x = -6, z = -16..0) with two 3.6m doorways at z = -4 & z = -12
  [-6, -0.9, 0.5, 1.8],
  [-6, -8.0, 0.5, 4.4],
  [-6, -15.1, 0.5, 1.8],

  // West Wing Horizontal Partition (z = -8, x = -14..-6)
  [-10, -8, 8.0, 0.45],

  // East Wing Divider (x = +6, z = -16..0) with two 3.6m doorways at z = -4 & z = -12
  [6, -0.9, 0.5, 1.8],
  [6, -8.0, 0.5, 4.4],
  [6, -15.1, 0.5, 1.8],

  // East Wing Horizontal Partition (z = -8, x = +6..+14)
  [10, -8, 8.0, 0.45],
];

// Satu denah untuk model dan batas fisik: pusat X/Z, lebar, kedalaman.
type Footprint = [number, number, number, number];
export const FURNITURE = {
  dais: [0, -13.5, 4.8, 2.6],
  fireplace: [4.2, -15.2, 2.6, 0.8],
  labyrinth: [0, -6.2, 1.35, 1.35],
  skills: [-11, -3.5, 1.14, 1.14],
  uav: [-11.2, -12.8, 2.9, 1.15],
  projects: [11, -12.6, 2.85, 1.4],
  experience: [11.2, -5, 2.35, 1.3],
  contact: [11.2, -1.6, 1.95, 0.95],
} satisfies Record<string, Footprint>;

export const CABINETS: Footprint[] = [
  [-13.15, -5.1, 0.8, 4.4],
  [13.15, -4.5, 0.8, 3.4],
  [13.15, -12, 0.8, 3.2],
];

export const CORNER_TOWERS = [
  { x: -14, z: 0, radiusTop: 2.3, radiusBottom: 2.6, height: 13.0 },
  { x: 14, z: 0, radiusTop: 2.3, radiusBottom: 2.6, height: 13.0 },
] as const;

// Batas fisik menara sudut berbentuk oktagon agar tidak tembus saat di dalam ruang.
const TOWER_COLLIDERS: Footprint[] = CORNER_TOWERS.flatMap(({ x, z }) => {
  const side = Math.sign(x);
  return [
    [side * 12.8, z - 0.35, 2.4, 1.5],
    [side * 13.075, z - 1.45, 1.85, 1.1],
    [side * 13.45, z - 2.175, 1.1, 0.75],
  ];
});

export const CASTLE_OBSTACLES: Footprint[] = [
  [-5.4, 7.5, 3.6, 3.6], // Courtyard fountain
  ...Object.values(FURNITURE),
  ...CABINETS,
  ...TOWER_COLLIDERS,
  // 6 Main Hall Stone Columns
  [-4.2, -2.5, 0.95, 0.95],
  [4.2, -2.5, 0.95, 0.95],
  [-4.2, -8.0, 0.95, 0.95],
  [4.2, -8.0, 0.95, 0.95],
  [-4.2, -13.2, 0.95, 0.95],
  [4.2, -13.2, 0.95, 0.95],
];

/**
 * Clamps any floor click coordinate to valid walkable Castle & Courtyard areas
 * so clicking distant snowy mountains never traps auto-walk behind parapets.
 */
export function clampFloorTarget(x: number, z: number): [number, number] {
  if (z > 15) {
    return [
      Math.max(-3.2, Math.min(3.2, x)),
      Math.max(15.1, Math.min(21.2, z)),
    ];
  }
  if (z > 0.4) {
    return [
      Math.max(-10.2, Math.min(10.2, x)),
      Math.max(0.5, Math.min(14.5, z)),
    ];
  }
  return [
    Math.max(-13.2, Math.min(13.2, x)),
    Math.max(-15.2, Math.min(0.4, z)),
  ];
}

export const CHAMBERS: ChamberDef[] = [
  {
    id: "about",
    wing: "MAIN HALL",
    shortName: "Main Hall",
    title: "Hall of Identity: Yashif Victoriawan",
    subtitle: "Profil, Pendidikan Informatika UNS '24 & Prinsip Rekayasa",
    crestName: "Crest of Origins",
    position: [0, 1.2, -12.6],
    waypoint: [0, -10.5],
    lookAt: [0, 2.2, -14.8],
    panelType: "about",
    isPortfolioChamber: true,
  },
  {
    id: "uav",
    wing: "CLOCKWORK OBSERVATORY",
    shortName: "Observatory (UAV)",
    title: "Clockwork Observatory: Narash BUV GCS",
    subtitle: "Simulasi Telemetri MAVLink & Hangar Wahana Tanpa Awak",
    crestName: "Crest of Flight",
    position: [-11.2, 1.1, -12.8],
    waypoint: [-9.2, -12.0],
    lookAt: [-11.5, 1.5, -13.2],
    panelType: "uav",
    isPortfolioChamber: true,
  },
  {
    id: "skills",
    wing: "GRAND LIBRARY",
    shortName: "Grand Library",
    title: "Grand Library: Technical Arsenal",
    subtitle: "Bukti Keahlian Nyata, Peta Domain & Stack Rekayasa",
    crestName: "Crest of Knowledge",
    position: [-11.0, 1.1, -3.5],
    waypoint: [-9.0, -3.8],
    lookAt: [-11.5, 1.5, -3.5],
    panelType: "skills",
    isPortfolioChamber: true,
  },
  {
    id: "projects",
    wing: "ARTISAN ATELIER",
    shortName: "Artisan Atelier",
    title: "Artisan Atelier: Software Artifacts",
    subtitle: "Narash BUV, Bingilo Ledger, TapClinic & HermesBot",
    crestName: "Crest of Craft",
    position: [11.0, 1.1, -12.6],
    waypoint: [9.0, -12.0],
    lookAt: [11.5, 1.5, -12.8],
    panelType: "projects",
    isPortfolioChamber: true,
  },
  {
    id: "experience",
    wing: "HALL OF CHRONICLES",
    shortName: "Chronicles & QA",
    title: "Hall of Chronicles: Experience & Verification",
    subtitle: "Jejak Bengawan UV KRTI, Proyek Klien & Praktik Verifikasi",
    crestName: "Crest of Valor",
    position: [11.2, 1.1, -5.0],
    waypoint: [9.0, -4.4],
    lookAt: [11.5, 1.3, -5.2],
    panelType: "experience",
    isPortfolioChamber: true,
  },
  {
    id: "contact",
    wing: "MERCHANT'S STUDY",
    shortName: "Merchant's Study",
    title: "Merchant's Study: Dispatch Raven",
    subtitle: "Kontak Langsung, Kolaborasi Magang & Jejaring Sosial",
    crestName: "Crest of Pact",
    position: [11.2, 1.1, -1.6],
    waypoint: [9.2, -2.2],
    lookAt: [11.5, 1.2, -1.6],
    panelType: "contact",
    isPortfolioChamber: true,
  },
  {
    id: "labyrinth",
    wing: "MAIN HALL",
    shortName: "Castle Labyrinth",
    title: "The Architect's Clockwork Labyrinth",
    subtitle: "Mini-Game Fisika Bola Perak · Selesaikan untuk +500 Lei",
    crestName: "Labyrinth Seal",
    position: [0, 1.0, -6.2],
    waypoint: [0, -4.6],
    lookAt: [0, 1.0, -6.2],
    panelType: "labyrinth",
    isPortfolioChamber: false,
  },
];

export const BLUE_MEDALLIONS: MedallionDef[] = [
  {
    id: "med-gate",
    locationName: "Outer Iron Gate Arch",
    hint: "Tergantung tinggi di gapura gerbang depan luar istana.",
    position: [0, 3.6, 14.5],
    rewardLei: 150,
  },
  {
    id: "med-fountain",
    locationName: "Frozen Courtyard Fountain",
    hint: "Berpendar biru di puncak air mancur beku halaman istana.",
    position: [-5.4, 2.7, 7.5],
    rewardLei: 150,
  },
  {
    id: "med-chandelier",
    locationName: "Main Hall Grand Chandelier",
    hint: "Menggantung di bawah lampu gantung besi raksasa Main Hall.",
    position: [0, 3.8, -8.5],
    rewardLei: 150,
  },
  {
    id: "med-observatory",
    locationName: "Observatory Rafters",
    hint: "Tersembunyi di dekat sayap wahana Narash BUV, sayap barat utara.",
    position: [-12.6, 3.1, -10.0],
    rewardLei: 150,
  },
  {
    id: "med-atelier",
    locationName: "Atelier Corner Alcove",
    hint: "Berkilau di sudut langit-langit Artisan Atelier, sayap timur.",
    position: [12.6, 3.1, -14.5],
    rewardLei: 150,
  },
];

// ─── WAYPOINT GRAPH FOR COLLISION-FREE AUTO-WALK ────────────────────────────
interface WaypointNode {
  id: string;
  x: number;
  z: number;
  neighbors: string[];
}

export const WAYPOINT_GRAPH: WaypointNode[] = [
  { id: "wp-ridge", x: 0, z: 18.5, neighbors: ["wp-gate"] },
  { id: "wp-gate", x: 0, z: 13.0, neighbors: ["wp-ridge", "wp-courtyard"] },
  { id: "wp-courtyard", x: 0, z: 7.5, neighbors: ["wp-gate", "wp-portico"] },
  { id: "wp-portico", x: 0, z: 1.8, neighbors: ["wp-courtyard", "wp-hall-south"] },
  {
    id: "wp-hall-south",
    x: 0,
    z: -3.5,
    neighbors: ["wp-portico", "wp-aisle-w", "wp-aisle-e", "wp-west-door-s", "wp-east-door-s", "wp-labyrinth"],
  },
  { id: "wp-labyrinth", x: 0, z: -4.6, neighbors: ["wp-hall-south", "wp-aisle-w", "wp-aisle-e"] },
  { id: "wp-aisle-w", x: -2.2, z: -6.2, neighbors: ["wp-hall-south", "wp-labyrinth", "wp-hall-mid"] },
  { id: "wp-aisle-e", x: 2.2, z: -6.2, neighbors: ["wp-hall-south", "wp-labyrinth", "wp-hall-mid"] },
  {
    id: "wp-hall-mid",
    x: 0,
    z: -10.5,
    neighbors: ["wp-aisle-w", "wp-aisle-e", "wp-about", "wp-west-door-n", "wp-east-door-n"],
  },
  { id: "wp-about", x: 0, z: -10.5, neighbors: ["wp-hall-mid"] },

  // West Wing doors & chambers
  { id: "wp-west-door-s", x: -6.0, z: -3.8, neighbors: ["wp-hall-south", "wp-skills"] },
  { id: "wp-skills", x: -9.0, z: -3.8, neighbors: ["wp-west-door-s"] },
  { id: "wp-west-door-n", x: -6.0, z: -12.0, neighbors: ["wp-hall-mid", "wp-uav"] },
  { id: "wp-uav", x: -9.2, z: -12.0, neighbors: ["wp-west-door-n"] },

  // East Wing doors & chambers
  { id: "wp-east-door-s", x: 6.0, z: -3.8, neighbors: ["wp-hall-south", "wp-experience", "wp-contact"] },
  { id: "wp-experience", x: 9.0, z: -4.4, neighbors: ["wp-east-door-s", "wp-contact"] },
  { id: "wp-contact", x: 9.2, z: -2.2, neighbors: ["wp-east-door-s", "wp-experience"] },
  { id: "wp-east-door-n", x: 6.0, z: -12.0, neighbors: ["wp-hall-mid", "wp-projects"] },
  { id: "wp-projects", x: 9.0, z: -12.0, neighbors: ["wp-east-door-n"] },
];

const CHAMBER_TO_NODE: Record<string, string> = {
  about: "wp-about",
  uav: "wp-uav",
  skills: "wp-skills",
  projects: "wp-projects",
  experience: "wp-experience",
  contact: "wp-contact",
  labyrinth: "wp-labyrinth",
};

function segmentCrossesWall(x1: number, z1: number, x2: number, z2: number): boolean {
  const steps = 16;
  const radius = 0.45;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const pz = z1 + (z2 - z1) * t;
    for (const [cx, cz, w, d] of [...CASTLE_WALLS, ...CASTLE_OBSTACLES]) {
      if (Math.abs(px - cx) < w / 2 + radius && Math.abs(pz - cz) < d / 2 + radius) {
        return true;
      }
    }
  }
  return false;
}

export function findWaypointPath(
  startX: number,
  startZ: number,
  targetChamberId: string
): [number, number][] {
  const goalId = CHAMBER_TO_NODE[targetChamberId];
  if (!goalId) return [];

  // Pick nearest visible/accessible waypoint to player without crossing walls
  let startNode = WAYPOINT_GRAPH[0];
  let bestDist = Infinity;
  for (const node of WAYPOINT_GRAPH) {
    const d = Math.hypot(node.x - startX, node.z - startZ);
    const blocked = segmentCrossesWall(startX, startZ, node.x, node.z);
    const score = blocked ? d + 50 : d;
    if (score < bestDist) {
      bestDist = score;
      startNode = node;
    }
  }

  // BFS shortest path
  const queue: string[][] = [[startNode.id]];
  const visited = new Set<string>([startNode.id]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const currentId = path[path.length - 1];
    if (currentId === goalId) {
      const coords: [number, number][] = path.map((id) => {
        const n = WAYPOINT_GRAPH.find((w) => w.id === id)!;
        return [n.x, n.z];
      });
      // Avoid walking backward to path[0] if path[1] is directly reachable and closer to goal
      if (
        coords.length >= 2 &&
        !segmentCrossesWall(startX, startZ, coords[1][0], coords[1][1]) &&
        Math.hypot(coords[1][0] - startX, coords[1][1] - startZ) <
          Math.hypot(coords[0][0] - startX, coords[0][1] - startZ) +
            Math.hypot(coords[1][0] - coords[0][0], coords[1][1] - coords[0][1]) -
            0.5
      ) {
        coords.shift();
      }
      return coords;
    }
    const currentNode = WAYPOINT_GRAPH.find((w) => w.id === currentId);
    if (!currentNode) continue;

    for (const neighborId of currentNode.neighbors) {
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        queue.push([...path, neighborId]);
      }
    }
  }

  const chamber = CHAMBERS.find((c) => c.id === targetChamberId);
  return chamber ? [chamber.waypoint] : [];
}

export function getWingName(x: number, z: number): string {
  if (z > 15) return "CARPATHIAN RIDGE";
  if (z > 0.4) return "CASTLE COURTYARD";
  if (x < -6) {
    return z < -8 ? "CLOCKWORK OBSERVATORY" : "GRAND LIBRARY";
  }
  if (x > 6) {
    if (z < -8) return "ARTISAN ATELIER";
    return z < -3.2 ? "HALL OF CHRONICLES" : "MERCHANT'S STUDY";
  }
  return "GRAND MAIN HALL";
}
