import type { Item } from "../lib/wardrobe";

export const kaca = "bg-white/[0.07] backdrop-blur-xl border border-white/15 rounded-2xl";
export const tombol =
  "rounded-xl bg-cream px-4 py-3 font-semibold text-navy-900 transition active:scale-[.98] disabled:opacity-40";
export const tombolLain =
  "rounded-xl border border-white/25 px-4 py-3 font-semibold transition hover:bg-white/10 active:scale-[.98] disabled:opacity-40";

const IKON = {
  beranda: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10",
  lemari: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
  tambah: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 8v8 M8 12h8",
  bintang: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  petir: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
};
export type NamaIkon = keyof typeof IKON;

export function Ikon({ n, className = "size-5" }: { n: NamaIkon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={IKON[n]} />
    </svg>
  );
}

export function Tile({ item, className = "" }: { item: Pick<Item, "foto" | "warna" | "nama">; className?: string }) {
  if (item.foto) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={item.foto} alt={item.nama} className={`object-cover ${className}`} />;
  }
  return (
    <div className={`grid place-items-center bg-white/10 ${className}`} role="img" aria-label={item.nama}>
      <svg viewBox="0 0 24 24" className="size-1/2" fill={item.warna} stroke="rgba(255,255,255,.5)" strokeWidth={1.2}>
        <path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z" />
      </svg>
    </div>
  );
}

export function Lencana({ status }: { status: Item["status"] }) {
  return status === "lemari" ? (
    <span className="inline-block rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-300/30">Di lemari</span>
  ) : (
    <span className="inline-block rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-medium text-amber-300 ring-1 ring-amber-300/30">Di laundry</span>
  );
}
