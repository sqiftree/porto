"use client";

import { FolderGit2, Award, CheckCircle2, Radio, Layers, Container } from "lucide-react";

interface StatItem {
  label: string;
  value: string;
  sublabel: string;
  icon: React.ElementType;
}

const stats: StatItem[] = [
  {
    label: "Proyek Inti",
    value: "4",
    sublabel: "UAV, Klien, Paper, Tooling",
    icon: Layers,
  },
  {
    label: "Repo Publik",
    value: "@sqiftree",
    sublabel: "TapClinic, HermesBot, Porto",
    icon: FolderGit2,
  },
  {
    label: "Kompetisi Tim",
    value: "KRTI 2026",
    sublabel: "Racing Plane · Bengawan UV",
    icon: Award,
  },
  {
    label: "Pendidikan",
    value: "UNS '24",
    sublabel: "S1 Informatika Surakarta",
    icon: Radio,
  },
  {
    label: "Validasi Form",
    value: "Zod + SUS",
    sublabel: "Bingilo & Studi TapClinic",
    icon: CheckCircle2,
  },
  {
    label: "Lingkungan Build",
    value: "Docker",
    sublabel: "Multi-stage WSL2",
    icon: Container,
  },
];

export function StatBar() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 py-1">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div
            key={i}
            className="gothic-panel p-3 flex flex-col justify-between group hover:border-gold/50 transition-colors"
          >
            <div className="flex items-center justify-between text-muted mb-1">
              <span className="text-[11px] font-mono uppercase tracking-wider truncate">
                {stat.label}
              </span>
              <Icon className="w-3.5 h-3.5 group-hover:text-gold transition-colors flex-shrink-0 ml-1" />
            </div>
            <div className="flex items-baseline gap-1 my-1">
              <span className="text-xl sm:text-2xl font-mono font-bold text-parchment tabular-nums tracking-tight group-hover:text-gold-light transition-colors">
                {stat.value}
              </span>
            </div>
            <span className="text-[10px] text-muted font-mono truncate">
              {stat.sublabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}
