"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  KATEGORI, KEGIATAN_BAWAAN, KUNCI, KUNCI_KEGIATAN, KUNCI_PENGGUNA, SLOTS,
  contoh, hariSejak, slotKosong, teksHari,
  type Item, type Kategori, type Kegiatan,
} from "../lib/wardrobe";
import { Ikon, Lencana, Tile, kaca, tombol, tombolLain, type NamaIkon } from "./ui";
import TambahForm from "./TambahForm";
import Rekomendasi from "./Rekomendasi";

type Tab = "beranda" | "lemari" | "tambah" | "rekomendasi" | "led";
const TABS: { id: Tab; label: string; ikon: NamaIkon }[] = [
  { id: "beranda", label: "Beranda", ikon: "beranda" },
  { id: "lemari", label: "Lemari", ikon: "lemari" },
  { id: "tambah", label: "Tambah", ikon: "tambah" },
  { id: "rekomendasi", label: "Rekomendasi", ikon: "bintang" },
  { id: "led", label: "Cari LED", ikon: "petir" },
];
const FILTER: ("Semua" | Kategori)[] = ["Semua", ...KATEGORI];

export default function SmarTrobeApp() {
  const [items, setItems] = useState<Item[]>([]);
  const [namaUser, setNamaUser] = useState("");
  const [inputNama, setInputNama] = useState("");
  const [daftarKegiatan, setDaftarKegiatan] = useState<Kegiatan[]>([...KEGIATAN_BAWAAN]);
  const [siap, setSiap] = useState(false);
  const [tab, setTab] = useState<Tab>("beranda");
  const [filter, setFilter] = useState<"Semua" | Kategori>("Semua");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [ledIds, setLedIds] = useState<string[]>([]);

  useEffect(() => {
    let data: Item[] | null = null;
    let user = "";
    let kegiatanTersimpan: Kegiatan[] | null = null;
    try {
      const s = localStorage.getItem(KUNCI);
      if (s) data = JSON.parse(s);
      user = localStorage.getItem(KUNCI_PENGGUNA) ?? "";
      const k = localStorage.getItem(KUNCI_KEGIATAN);
      if (k) kegiatanTersimpan = JSON.parse(k);
    } catch {}
    setItems(data ?? contoh());
    setNamaUser(user);
    setInputNama(user || "Nabila");
    if (Array.isArray(kegiatanTersimpan) && kegiatanTersimpan.length > 0) {
      setDaftarKegiatan(kegiatanTersimpan);
    }
    setSiap(true);
  }, []);

  useEffect(() => {
    if (!siap) return;
    try {
      localStorage.setItem(KUNCI, JSON.stringify(items));
    } catch {}
  }, [items, siap]);

  useEffect(() => {
    if (!siap) return;
    try {
      localStorage.setItem(KUNCI_KEGIATAN, JSON.stringify(daftarKegiatan));
    } catch {}
  }, [daftarKegiatan, siap]);

  if (!siap) {
    return <div className="grid min-h-dvh place-items-center text-slate-400">Memuat lemari...</div>;
  }

  function masuk(e: FormEvent) {
    e.preventDefault();
    const bersih = inputNama.trim();
    if (!bersih) return;
    setNamaUser(bersih);
    try {
      localStorage.setItem(KUNCI_PENGGUNA, bersih);
    } catch {}
  }

  function keluar() {
    setNamaUser("");
    setTab("beranda");
    try {
      localStorage.removeItem(KUNCI_PENGGUNA);
    } catch {}
  }

  function tambahKegiatan(namaBaru: string) {
    const bersih = namaBaru.trim();
    if (!bersih) return;
    setDaftarKegiatan((prev) =>
      prev.some((x) => x.toLowerCase() === bersih.toLowerCase()) ? prev : [...prev, bersih],
    );
  }

  if (!namaUser) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md items-center px-4 py-8">
        <form onSubmit={masuk} className={`${kaca} w-full space-y-4 p-6`}>
          <div>
            <p className="text-xs uppercase tracking-wider text-sky-300">SmarTrobe</p>
            <h1 className="font-heading text-3xl font-semibold">Masuk ke lemari</h1>
            <p className="mt-1 text-sm text-slate-400">Masukkan nama panggilan untuk menyapa di beranda.</p>
          </div>
          <label className="block space-y-1.5">
            <span className="text-sm text-slate-300">Nama panggilan</span>
            <input
              type="text"
              required
              value={inputNama}
              onChange={(e) => setInputNama(e.target.value)}
              placeholder="Contoh: Nabila"
              className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-3 text-cream placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
          </label>
          <button type="submit" className={`${tombol} w-full`}>Masuk</button>
        </form>
      </div>
    );
  }

  const lupa = items.filter((i) => i.status === "lemari" && hariSejak(i.terakhir) >= 30);
  const laundry = items.filter((i) => i.status === "laundry").length;
  const penuh = !slotKosong(items);
  const tampil = filter === "Semua" ? items : items.filter((i) => i.kategori === filter);
  const detail = items.find((i) => i.id === detailId);

  const ubah = (id: string, fn: (i: Item) => Item) =>
    setItems((l) => l.map((i) => (i.id === id ? fn(i) : i)));
  const toggle = (it: Item) => {
    if (it.status === "lemari") {
      ubah(it.id, (i) => ({ ...i, status: "laundry", slot: null }));
    } else {
      const s = slotKosong(items);
      if (s) ubah(it.id, (i) => ({ ...i, status: "lemari", slot: s }));
    }
  };
  const hapus = (id: string) => {
    setItems((l) => l.filter((i) => i.id !== id));
    setLedIds((l) => l.filter((x) => x !== id));
    setDetailId(null);
  };
  const cari = (ids: string[]) => {
    setLedIds(ids);
    setDetailId(null);
    setTab("led");
  };
  const pakai = (ids: string[]) =>
    setItems((l) => l.map((i) => (ids.includes(i.id) ? { ...i, terakhir: Date.now() } : i)));
  const pilihLed = (id: string) =>
    setLedIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  const stat: [string, number][] = [
    ["Total pakaian", items.length],
    ["Di laundry", laundry],
    ["Terlupakan", lupa.length],
  ];

  return (
    <div className="mx-auto min-h-dvh max-w-xl px-4 pt-6 pb-28">
      {tab === "beranda" && (
        <section className="space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-slate-400">Selamat datang kembali</p>
              <h1 className="font-heading text-3xl font-semibold">Halo, {namaUser}</h1>
            </div>
            <button type="button" onClick={keluar} className={`${tombolLain} py-2 text-xs`}>
              Keluar
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {stat.map(([l, n]) => (
              <div key={l} className={`${kaca} p-3`}>
                <p className="font-heading text-3xl font-semibold">{n}</p>
                <p className="text-xs text-slate-400">{l}</p>
              </div>
            ))}
          </div>
          {lupa.length > 0 && (
            <div className="rounded-2xl border border-amber-300/30 bg-amber-300/10 p-4">
              <h2 className="font-heading text-lg font-semibold text-amber-200">Pakaian terlupakan</h2>
              <p className="mt-1 text-sm text-amber-100/90">
                {lupa.length} pakaian belum dipakai lebih dari 30 hari:{" "}
                {lupa.slice(0, 3).map((i) => i.nama).join(", ")}
                {lupa.length > 3 ? ", dan lainnya" : ""}.
              </p>
              <button type="button" className={`${tombolLain} mt-3 py-2 text-sm`} onClick={() => cari(lupa.map((i) => i.id))}>
                Tunjukkan di lemari
              </button>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className={tombol} onClick={() => setTab("rekomendasi")}>Cari outfit</button>
            <button type="button" className={tombolLain} onClick={() => setTab("tambah")}>Tambah pakaian</button>
          </div>
        </section>
      )}

      {tab === "lemari" && (
        <section className="space-y-4">
          <h1 className="font-heading text-3xl font-semibold">Lemari saya</h1>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
            {FILTER.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${filter === f ? "bg-cream text-navy-900" : "bg-white/10"}`}>
                {f}
              </button>
            ))}
          </div>
          {tampil.length === 0 && <p className="text-slate-400">Belum ada pakaian di kategori ini.</p>}
          <div className="grid grid-cols-2 gap-3">
            {tampil.map((i) => (
              <button key={i.id} type="button" onClick={() => setDetailId(i.id)} className={`${kaca} overflow-hidden text-left`}>
                <Tile item={i} className="aspect-[4/3] w-full" />
                <div className="space-y-1.5 p-3">
                  <p className="truncate font-semibold">{i.nama}</p>
                  <p className="text-xs text-slate-400">{i.berat} g · {i.slot ? `Slot ${i.slot}` : "Di luar lemari"}</p>
                  <Lencana status={i.status} />
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {tab === "tambah" && (
        <TambahForm
          items={items}
          daftarKegiatan={daftarKegiatan}
          onTambahKegiatan={tambahKegiatan}
          onSimpan={(it) => {
            setItems((l) => [it, ...l]);
            setFilter("Semua");
            setTab("lemari");
          }}
        />
      )}

      {tab === "rekomendasi" && (
        <Rekomendasi
          items={items}
          daftarKegiatan={daftarKegiatan}
          onTambahKegiatan={tambahKegiatan}
          onCari={cari}
          onPakai={pakai}
        />
      )}

      {tab === "led" && (
        <section className="space-y-4">
          <h1 className="font-heading text-3xl font-semibold">Cari pakaian</h1>
          <p className="text-sm text-slate-400">Pilih pakaian, lalu lihat LED menyala di slot lemari (simulasi).</p>
          <div className={`${kaca} grid grid-cols-4 gap-2 p-3`} role="group" aria-label="Slot lemari">
            {SLOTS.map((s) => {
              const it = items.find((i) => i.slot === s);
              const nyala = !!it && ledIds.includes(it.id);
              return (
                <button key={s} type="button" disabled={!it} onClick={() => it && pilihLed(it.id)}
                  aria-label={it ? `Slot ${s}: ${it.nama}${nyala ? ", LED menyala" : ""}` : `Slot ${s}: kosong`}
                  className={`relative grid aspect-square place-items-center rounded-xl border text-xs font-semibold ${
                    nyala ? "led border-sky-300 bg-sky-400/30 text-white"
                    : it ? "border-white/20 bg-white/10" : "border-white/10 bg-white/[0.03] text-slate-500"}`}>
                  {s}
                  {it && <span className="absolute bottom-1.5 size-2 rounded-full ring-1 ring-white/40" style={{ background: it.warna }} />}
                </button>
              );
            })}
          </div>
          {ledIds.length > 0 && (
            <ul className="space-y-1 text-sm" aria-live="polite">
              {ledIds.map((id) => {
                const it = items.find((i) => i.id === id);
                return it && (
                  <li key={id}><strong>{it.nama}</strong>: {it.slot ? `Slot ${it.slot}` : "sedang di laundry, tidak ada di lemari"}</li>
                );
              })}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            {items.map((i) => (
              <button key={i.id} type="button" aria-pressed={ledIds.includes(i.id)} onClick={() => pilihLed(i.id)}
                className={`rounded-full px-3 py-1.5 text-sm ${ledIds.includes(i.id) ? "bg-sky-300 font-semibold text-navy-900" : "bg-white/10"}`}>
                {i.nama}
              </button>
            ))}
          </div>
          {ledIds.length > 0 && (
            <button type="button" className={tombolLain} onClick={() => setLedIds([])}>Matikan semua LED</button>
          )}
        </section>
      )}

      {detail && (
        <div className="fixed inset-0 z-20 flex items-end bg-black/60 sm:items-center" onClick={() => setDetailId(null)}>
          <div role="dialog" aria-modal="true" aria-label={detail.nama} onClick={(e) => e.stopPropagation()}
            className="mx-auto w-full max-w-xl space-y-4 rounded-t-3xl border border-white/15 bg-navy-800/95 p-5 backdrop-blur-xl sm:rounded-3xl">
            <div className="flex gap-4">
              <Tile item={detail} className="size-28 shrink-0 rounded-2xl" />
              <div className="min-w-0 space-y-1">
                <h2 className="font-heading text-2xl font-semibold">{detail.nama}</h2>
                <p className="text-sm text-slate-300">{detail.kategori} · {detail.berat} g</p>
                <p className="text-sm text-slate-300">{detail.slot ? `Slot ${detail.slot}` : "Di luar lemari"}</p>
                <p className="text-sm text-slate-400">Terakhir dipakai {teksHari(detail.terakhir)}</p>
                <Lencana status={detail.status} />
              </div>
            </div>
            <p className="text-sm text-slate-400">Cocok untuk: {detail.kegiatan.join(", ") || "belum diatur"}</p>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className={tombol} onClick={() => toggle(detail)} disabled={detail.status === "laundry" && penuh}>
                {detail.status === "lemari" ? "Pindah ke laundry" : "Kembali ke lemari"}
              </button>
              <button type="button" className={tombolLain} disabled={detail.status === "laundry"} onClick={() => cari([detail.id])}>
                Cari di lemari
              </button>
            </div>
            {detail.status === "laundry" && penuh && <p className="text-sm text-amber-300">Lemari penuh, kosongkan satu slot dulu.</p>}
            <div className="flex justify-between">
              <button type="button" className="text-sm text-red-300 underline" onClick={() => hapus(detail.id)}>Hapus pakaian</button>
              <button type="button" className="text-sm text-slate-300 underline" onClick={() => setDetailId(null)}>Tutup</button>
            </div>
          </div>
        </div>
      )}

      <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-10 border-t border-white/10 bg-navy-900/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-current={tab === t.id ? "page" : undefined} onClick={() => setTab(t.id)}
              className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${tab === t.id ? "text-cream" : "text-slate-400"}`}>
              <Ikon n={t.ikon} />
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}