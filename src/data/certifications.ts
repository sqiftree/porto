interface Certificate {
  title: string;
  issuer: string;
  kind: "Sertifikasi" | "Kursus" | "Bootcamp";
  issued: string;
  expires?: string;
  photo: string;
}

export const certificates: Certificate[] = [
  {
    title: "Belajar Penerapan Data Science dengan Microsoft Fabric",
    issuer: "Dicoding Indonesia",
    kind: "Kursus",
    issued: "18 Feb 2026",
    expires: "18 Feb 2029",
    photo: "/certificates/dicoding-fabric.jpg",
  },
  {
    title: "Belajar Dasar Cloud dan Gen AI di AWS",
    issuer: "Dicoding Indonesia",
    kind: "Kursus",
    issued: "18 Feb 2026",
    expires: "18 Feb 2029",
    photo: "/certificates/dicoding-aws.jpg",
  },
  {
    title: "Microsoft Certified: Azure AI Fundamentals",
    issuer: "Microsoft",
    kind: "Sertifikasi",
    issued: "30 Sep 2025",
    photo: "/certificates/azure-ai.jpg",
  },
  {
    title: "Preparation Course for Azure AI Fundamentals (AI-900)",
    issuer: "elevAIte",
    kind: "Kursus",
    issued: "4 Sep 2025",
    photo: "/certificates/elevate-azure.jpg",
  },
  {
    title: "English & TOEFL Preparation Bootcamp",
    issuer: "MySkill",
    kind: "Bootcamp",
    issued: "15 Agu 2025",
    photo: "/certificates/myskill-toefl.jpg",
  },
];

export const ongoingStudy = { provider: "Coursera", count: 3 };
