"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  KATEGORI, SLOTS, idBaru, kecilkan, slotKosong,
  type Item, type Kategori, type Kegiatan,
} from "../lib/wardrobe";
import { kaca, tombol, tombolLain } from "./ui";

const input =
  "w-full rounded-xl border border-white/15 bg-white/10 px-3 py-3 text-cream placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-300";

type Props = {
  items: Item[];
  daftarKegiatan: Kegiatan[];
  onTambahKegiatan: (nama: string) => void;
  onSimpan: (i: Item) => void;
};

export default function TambahForm({ items, daftarKegiatan, onTambahKegiatan, onSimpan }: Props) {
  const [foto, setFoto] = useState<string | undefined>();
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState<Kategori>("Atasan");
  const [berat, setBerat] = useState("");
  const [slot, setSlot] = useState(slotKosong(items) ?? "");
  const [warna, setWarna] = useState("#64748b");
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>(daftarKegiatan[0] ? [daftarKegiatan[0]] : []);
  const [kategoriBaru, setKategoriBaru] = useState("");
  const [galat, setGalat] = useState("");
  const [seret, setSeret] = useState(false);
  const galeri = useRef<HTMLInputElement>(null);
  const kamera = useRef<HTMLInputElement>(null);

  async function terima(f?: File | null) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setGalat("Pilih berkas gambar (JPG, PNG, atau WebP).");
    try {
      setFoto(await kecilkan(f));
      setGalat("");
    } catch {
      setGalat("Foto tidak bisa dibaca. Coba foto lain.");
    }
  }

  function tambahKategoriBaru() {
    const bersih = kategoriBaru.trim();
    if (!bersih) return;
    onTambahKegiatan(bersih);
    setKegiatan((l) => (l.some((x) => x.toLowerCase() === bersih.toLowerCase()) ? l : [...l, bersih]));
    setKategoriBaru("");
  }

  function simpan(e: FormEvent) {
    e.preventDefault();
    const g = Number(berat);
    if (!nama.trim()) return setGalat("Isi nama pakaian.");
    if (!g || g <= 0) return setGalat("Isi berat dalam gram, misalnya 320.");
    if (!slot) return setGalat("Lemari penuh. Pindahkan pakaian ke laundry atau hapus satu dulu.");
    onSimpan({
      id: idBaru(), nama: nama.trim(), kategori, berat: g, slot, status: "lemari",
      warna, foto, kegiatan, terakhir: Date.now(),
    });
  }

  const pilihKegiatan = (k: Kegiatan) =>
    setKegiatan((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));

  return (
    <form onSubmit={simpan} className="space-y-4">
      <h1 className="font-heading text-3xl font-semibold">Tambah pakaian</h1>

      <div
        onDragOver={(e) => { e.preventDefault(); setSeret(true); }}
        onDragLeave={() => setSeret(false)}
        onDrop={(e) => { e.preventDefault(); setSeret(false); terima(e.dataTransfer.files[0]); }}
        className={`${kaca} border-dashed p-4 text-center ${seret ? "border-sky-300 bg-sky-400/10" : ""}`}
      >
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={foto} alt="Pratinjau foto pakaian" className="mx-auto max-h-56 rounded-xl object-contain" />
        ) : (
          <p className="py-8 text-sm text-slate-400">Seret foto pakaian ke sini, atau pilih dari galeri.</p>
        )}
        <div className="mt-3 flex justify-center gap-2">
          <button type="button" className={`${tombolLain} py-2 text-sm`} onClick={() => galeri.current?.click()}>Pilih foto</button>
          <button type="button" className={`${tombolLain} py-2 text-sm`} onClick={() => kamera.current?.click()}>Buka kamera</button>
        </div>
        <input ref={galeri} type="file" accept="image/*" className="hidden" onChange={(e) => { terima(e.target.files?.[0]); e.target.value = ""; }} />
        <input ref={kamera} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { terima(e.target.files?.[0]); e.target.value = ""; }} />
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm text-slate-300">Nama pakaian</span>
        <input className={input} value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Kemeja linen putih" />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1.5">
          <span className="text-sm text-slate-300">Kategori</span>
          <select className={input} value={kategori} onChange={(e) => setKategori(e.target.value as Kategori)}>
            {KATEGORI.map((k) => <option key={k}>{k}</option>)}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm text-slate-300">Sidik berat (gram)</span>
          <input className={input} inputMode="numeric" value={berat} onChange={(e) => setBerat(e.target.value.replace(/\D/g, ""))} placeholder="320" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm text-slate-300">Slot</span>
          <select className={input} value={slot} onChange={(e) => setSlot(e.target.value)}>
            {SLOTS.map((s) => {
              const isi = items.some((i) => i.slot === s);
              return <option key={s} value={s} disabled={isi}>{s}{isi ? " (terisi)" : ""}</option>;
            })}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm text-slate-300">Warna utama</span>
          <input type="color" className={`${input} h-[50px] p-1`} value={warna} onChange={(e) => setWarna(e.target.value)} />
        </label>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm text-slate-300">Kategori outfit / kegiatan (bisa tambah sendiri)</legend>
        <div className="flex flex-wrap gap-2">
          {daftarKegiatan.map((k) => (
            <button key={k} type="button" aria-pressed={kegiatan.includes(k)} onClick={() => pilihKegiatan(k)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${kegiatan.includes(k) ? "bg-cream text-navy-900" : "bg-white/10"}`}>
              {k}
            </button>
          ))}
        </div>
        <div className="flex gap-2 pt-1">
          <input
            className={`${input} py-2.5 text-sm`}
            value={kategoriBaru}
            onChange={(e) => setKategoriBaru(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                tambahKategoriBaru();
              }
            }}
            placeholder="Kategori baru, misal: Ngopi"
          />
          <button type="button" className={`${tombolLain} shrink-0 py-2.5 text-sm`} onClick={tambahKategoriBaru}>
            + Kategori
          </button>
        </div>
      </fieldset>

      {galat && <p role="alert" className="text-sm text-red-300">{galat}</p>}
      <button type="submit" className={`${tombol} w-full`}>Simpan ke lemari</button>
    </form>
  );
}