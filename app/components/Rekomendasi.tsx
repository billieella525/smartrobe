"use client";

import { useEffect, useMemo, useState } from "react";
import { rekomendasi, type Item, type Kegiatan } from "../lib/wardrobe";
import { Tile, kaca, tombol, tombolLain } from "./ui";

type Props = {
  items: Item[];
  daftarKegiatan: Kegiatan[];
  onTambahKegiatan: (nama: string) => void;
  onCari: (ids: string[]) => void;
  onPakai: (ids: string[]) => void;
};

type ModelTubuh = "cewek" | "cowok";

function Siluet2D({
  model,
  warnaAtas,
  warnaBawah,
  pakaiRok,
}: {
  model: ModelTubuh;
  warnaAtas: string;
  warnaBawah: string;
  pakaiRok: boolean;
}) {
  const kulit = "#e2b49a";
  const rambut = model === "cewek" ? "#3b2820" : "#27272a";

  return (
    <svg viewBox="0 0 120 190" className="h-44 w-28 shrink-0" role="img" aria-label={`Simulasi outfit 2D model ${model}`}>
      {/* Rambut belakang untuk model cewek */}
      {model === "cewek" && (
        <path d="M40 24 C40 12, 80 12, 80 24 L84 62 L36 62 Z" fill={rambut} />
      )}
      {/* Kepala & leher */}
      <circle cx="60" cy="28" r="14" fill={kulit} />
      <rect x="55" y="40" width="10" height="9" rx="3" fill={kulit} />
      {model === "cowok" && (
        <path d="M46 24 C46 13, 74 13, 74 24 C68 19, 52 19, 46 24 Z" fill={rambut} />
      )}

      {/* Lengan kiri & kanan */}
      <path
        d={model === "cewek" ? "M39 51 L26 98 L34 101 L45 58 Z" : "M36 50 L22 100 L31 103 L44 58 Z"}
        fill={warnaAtas}
      />
      <path
        d={model === "cewek" ? "M81 51 L94 98 L86 101 L75 58 Z" : "M84 50 L98 100 L89 103 L76 58 Z"}
        fill={warnaAtas}
      />

      {/* Atasan / baju */}
      <path
        d={
          model === "cewek"
            ? "M41 49 L79 49 L75 104 L45 104 Z"
            : "M37 49 L83 49 L79 105 L41 105 Z"
        }
        fill={warnaAtas}
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.2"
      />

      {/* Bawahan: rok (jika cewek & nama rok) atau celana */}
      {model === "cewek" && pakaiRok ? (
        <path
          d="M45 104 L75 104 L86 146 L34 146 Z"
          fill={warnaBawah}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
        />
      ) : (
        <>
          <path
            d={model === "cewek" ? "M45 104 L59 104 L57 174 L46 174 Z" : "M41 105 L59 105 L57 176 L44 176 Z"}
            fill={warnaBawah}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.2"
          />
          <path
            d={model === "cewek" ? "M61 104 L75 104 L74 174 L63 174 Z" : "M61 105 L79 105 L76 176 L63 176 Z"}
            fill={warnaBawah}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.2"
          />
        </>
      )}

      {/* Kaki jika pakai rok */}
      {model === "cewek" && pakaiRok && (
        <>
          <rect x="47" y="146" width="8" height="28" rx="4" fill={kulit} />
          <rect x="65" y="146" width="8" height="28" rx="4" fill={kulit} />
        </>
      )}
    </svg>
  );
}

export default function Rekomendasi({
  items,
  daftarKegiatan,
  onTambahKegiatan,
  onCari,
  onPakai,
}: Props) {
  const [k, setK] = useState<Kegiatan>(daftarKegiatan[0] ?? "Kampus");
  const [model, setModel] = useState<ModelTubuh>("cewek");
  const [kategoriBaru, setKategoriBaru] = useState("");
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    if (daftarKegiatan.length > 0 && !daftarKegiatan.includes(k)) {
      setK(daftarKegiatan[0]);
    }
  }, [daftarKegiatan, k]);

  const hasil = useMemo(() => rekomendasi(items, k), [items, k]);

  function tambahKategori() {
    const bersih = kategoriBaru.trim();
    if (!bersih) return;
    onTambahKegiatan(bersih);
    setK(bersih);
    setKategoriBaru("");
    setPesan(`Kategori "${bersih}" ditambahkan.`);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-heading text-3xl font-semibold">Rekomendasi outfit</h1>
        <div className="flex rounded-full bg-white/10 p-1 text-xs" role="group" aria-label="Pilih model 2D">
          {(["cewek", "cowok"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={model === m}
              onClick={() => setModel(m)}
              className={`rounded-full px-3 py-1 font-medium capitalize ${
                model === m ? "bg-cream text-navy-900" : "text-slate-300"
              }`}
            >
              2D {m}
            </button>
          ))}
        </div>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Pilih kategori outfit">
        {daftarKegiatan.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={k === x}
            onClick={() => { setK(x); setPesan(""); }}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
              k === x ? "bg-cream text-navy-900" : "bg-white/10"
            }`}
          >
            {x}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={kategoriBaru}
          onChange={(e) => setKategoriBaru(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              tambahKategori();
            }
          }}
          placeholder="Tambah kategori outfit sendiri (misal: Ngopi)..."
          className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-cream placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-300"
        />
        <button type="button" className={`${tombolLain} shrink-0 py-2 text-sm`} onClick={tambahKategori}>
          Tambah
        </button>
      </div>

      {pesan && <p role="status" className="text-sm text-emerald-300">{pesan}</p>}

      {hasil.length === 0 && (
        <p className="text-slate-400">
          Belum ada atasan dan bawahan di lemari yang cocok untuk kategori {k.toLowerCase()}. Tambah pakaian dan tandai kategorinya.
        </p>
      )}

      {hasil.map((c, n) => {
        const pakaiRok = c.bawah.nama.toLowerCase().includes("rok");
        return (
          <article key={c.atas.id + c.bawah.id} className={`${kaca} space-y-3 p-4`}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold">Pilihan {n + 1}</h2>
              <span className="text-xs text-slate-400">Simulasi warna {model}</span>
            </div>

            <div className="flex flex-col items-center gap-3 rounded-2xl bg-white/[0.04] p-3 sm:flex-row">
              <Siluet2D
                model={model}
                warnaAtas={c.atas.warna}
                warnaBawah={c.bawah.warna}
                pakaiRok={pakaiRok}
              />
              <div className="grid w-full grid-cols-2 gap-3">
                {[c.atas, c.bawah].map((i) => (
                  <div key={i.id} className="space-y-1.5">
                    <Tile item={i} className="aspect-square w-full rounded-xl" />
                    <p className="truncate text-sm font-semibold">{i.nama}</p>
                    <p className="text-xs text-slate-400">Slot {i.slot}</p>
                  </div>
                ))}
              </div>
            </div>

            <ul className="list-disc space-y-0.5 pl-5 text-sm text-slate-300">
              {c.alasan.map((a) => <li key={a}>{a}</li>)}
            </ul>

            <div className="grid grid-cols-2 gap-3">
              <button type="button" className={tombol} onClick={() => onCari([c.atas.id, c.bawah.id])}>Cari di lemari</button>
              <button
                type="button"
                className={tombolLain}
                onClick={() => { onPakai([c.atas.id, c.bawah.id]); setPesan("Outfit dicatat sebagai dipakai hari ini."); }}
              >
                Pakai outfit ini
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}