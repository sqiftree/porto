interface Certificate {
  title: string;
  issuer: string;
  credentialUrl: string;
}

// Tambahkan hanya setelah penerbit menyediakan bukti yang boleh dipublikasikan.
export const certificates: Certificate[] = [];
export const ongoingStudy = { provider: "Coursera", count: 3 };
