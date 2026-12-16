export const KATEGORI = ["Atasan", "Bawahan", "Outerwear", "Dress", "Busana Muslim"] as const;
export type Kategori = (typeof KATEGORI)[number];

export const KEGIATAN_BAWAAN = ["Kampus", "Casual", "Formal"] as const;
export type Kegiatan = string;

export type Item = {
  id: string;
  nama: string;
  kategori: Kategori;
  berat: number;
  slot: string | null;
  status: "lemari" | "laundry";
  warna: string;
  foto?: string;
  kegiatan: Kegiatan[];
  terakhir: number;
};

export const SLOTS = ["A", "B", "C", "D"].flatMap((b) => [1, 2, 3, 4].map((n) => `${b}${n}`));
export const HARI = 86_400_000;
export const KUNCI = "smartrobe:lemari:v1";
export const KUNCI_KEGIATAN = "smartrobe:kegiatan:v1";
export const KUNCI_PENGGUNA = "smartrobe:pengguna:v1";

export const hariSejak = (t: number) => Math.max(0, Math.floor((Date.now() - t) / HARI));
export const teksHari = (t: number) => {
  const h = hariSejak(t);
  return h === 0 ? "hari ini" : `${h} hari lalu`;
};
export const slotKosong = (items: Item[]) => SLOTS.find((s) => !items.some((i) => i.slot === s));
export const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export function contoh(): Item[] {
  const b = (
    id: string, nama: string, kategori: Kategori, berat: number, slot: string | null,
    warna: string, kegiatan: Kegiatan[], hari: number,
  ): Item => ({
    id, nama, kategori, berat, slot, warna, kegiatan,
    terakhir: Date.now() - hari * HARI,
    status: slot ? "lemari" : "laundry",
  });
  return [
    b("c1", "Kemeja putih", "Atasan", 240, "A1", "#f4f1ea", ["Kampus", "Formal"], 3),
    b("c2", "Kaos navy", "Atasan", 180, "A2", "#1e3a8a", ["Kampus", "Casual"], 5),
    b("c3", "Blouse krem", "Atasan", 150, "A3", "#e6d9c3", ["Formal", "Casual"], 40),
    b("c4", "Celana kain hitam", "Bawahan", 420, "B1", "#1a1a1a", ["Kampus", "Formal"], 6),
    b("c5", "Jeans biru", "Bawahan", 640, "B2", "#3b5b8c", ["Casual", "Kampus"], 2),
    b("c6", "Rok plisir abu", "Bawahan", 300, "B3", "#9ca3af", ["Formal", "Kampus"], 52),
    b("c7", "Hoodie abu", "Outerwear", 520, "C1", "#64748b", ["Casual"], 10),
    b("c8", "Gamis navy", "Busana Muslim", 480, "C2", "#1e293b", ["Formal", "Casual"], 18),
    b("c9", "Dress bunga", "Dress", 350, "D1", "#d9a5a0", ["Casual"], 34),
    b("c10", "Kaos putih", "Atasan", 170, null, "#ffffff", ["Casual", "Kampus"], 1),
  ];
}

export function kecilkan(file: File, maks = 480): Promise<string> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const r = Math.min(1, maks / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * r);
      c.height = Math.round(img.height * r);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      rej(new Error("Gambar tidak bisa dibaca"));
    };
    img.src = url;
  });
}

function netral(hex: string) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return true;
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  const s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
  return s < 0.25 || l < 0.15 || l > 0.88;
}

export type Kombinasi = { atas: Item; bawah: Item; alasan: string[]; skor: number };

export function rekomendasi(items: Item[], k: Kegiatan): Kombinasi[] {
  const target = k.trim().toLowerCase();
  const ada = items.filter(
    (i) => i.status === "lemari" && i.kegiatan.some((x) => x.trim().toLowerCase() === target),
  );
  const atas = ada.filter((i) => i.kategori === "Atasan");
  const bawah = ada.filter((i) => i.kategori === "Bawahan");
  const semua: Kombinasi[] = [];
  for (const a of atas) {
    for (const b of bawah) {
      const alasan = [`Cocok untuk outfit ${k.toLowerCase()}`];
      let skor = 3;
      if (netral(a.warna) || netral(b.warna)) {
        skor += 2;
        alasan.push("Ada warna netral, mudah dipadukan");
      }
      const lama = Math.max(hariSejak(a.terakhir), hariSejak(b.terakhir));
      skor += Math.min(lama, 60) / 30;
      if (lama >= 30) alasan.push(`Memakai pakaian yang ${lama} hari tidak dipakai`);
      semua.push({ atas: a, bawah: b, alasan, skor });
    }
  }
  semua.sort((x, y) => y.skor - x.skor);
  const pa = new Set<string>(), pb = new Set<string>();
  const hasil: Kombinasi[] = [];
  for (const c of semua) {
    if (pa.has(c.atas.id) || pb.has(c.bawah.id)) continue;
    hasil.push(c);
    pa.add(c.atas.id);
    pb.add(c.bawah.id);
    if (hasil.length === 3) break;
  }
  return hasil;
}