"use client";

import { useState } from "react";

type Status = "lemari" | "diambil" | "dicuci";
type Item = {
  id: string;
  nama: string;
  massa: number;
  slot: string | null;
  status: Status;
};

const SLOTS = ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4"];

const AWAL: Item[] = [
  { id: "kemeja", nama: "Kemeja putih", massa: 240, slot: "A1", status: "lemari" },
  { id: "kaos", nama: "Kaos hitam", massa: 180, slot: "A3", status: "lemari" },
  { id: "blouse", nama: "Blouse hijau", massa: 150, slot: "A4", status: "lemari" },
  { id: "hoodie", nama: "Hoodie abu", massa: 520, slot: "B2", status: "lemari" },
  { id: "jeans", nama: "Celana jeans", massa: 640, slot: "B4", status: "lemari" },
];

const LABEL: Record<Status, string> = {
  lemari: "Di lemari",
  diambil: "Dibawa pengguna",
  dicuci: "Sedang dicuci",
};

export default function WardrobeDemo() {
  const [items, setItems] = useState<Item[]>(AWAL);
  const [pilihId, setPilihId] = useState("kemeja");
  const pilih = items.find((i) => i.id === pilihId) ?? items[0];

  function ubah(fn: (i: Item) => Item) {
    setItems((daftar) => daftar.map((i) => (i.id === pilih.id ? fn(i) : i)));
  }

  const ambil = () => ubah((i) => ({ ...i, slot: null, status: "diambil" }));
  const semalam = () => ubah((i) => ({ ...i, status: "dicuci" }));
  const taruh = () => {
    const kosong = SLOTS.find((s) => !items.some((i) => i.slot === s));
    if (kosong) ubah((i) => ({ ...i, slot: kosong, status: "lemari" }));
  };
  const reset = () => {
    setItems(AWAL);
    setPilihId("kemeja");
  };

  const keterangan: Record<Status, string> = {
    lemari: `Lampu LED menyala di slot ${pilih.slot}. Sensor membaca berat ${pilih.massa} g.`,
    diambil: `Slot kosong. Sensor mendeteksi berat turun ${pilih.massa} g, jadi aplikasi mencatat pakaian sedang dibawa.`,
    dicuci: `Pakaian tidak kembali semalaman, jadi statusnya otomatis menjadi "sedang dicuci".`,
  };

  return (
    <div className="demo">
      <div className="daftar" role="group" aria-label="Pilih pakaian">
        {items.map((i) => (
          <button
            key={i.id}
            type="button"
            className="pakaian"
            aria-pressed={i.id === pilih.id}
            onClick={() => setPilihId(i.id)}
          >
            <span>{i.nama}</span>
            <small>{LABEL[i.status]}</small>
          </button>
        ))}
      </div>

      <div>
        <div className="lemari" role="group" aria-label="Slot lemari">
          {SLOTS.map((s) => {
            const isi = items.find((i) => i.slot === s);
            const nyala = isi?.id === pilih.id;
            return (
              <button
                key={s}
                type="button"
                className={`slot${isi ? " isi" : ""}${nyala ? " nyala" : ""}`}
                onClick={() => isi && setPilihId(isi.id)}
                aria-label={
                  isi ? `Slot ${s}: ${isi.nama}${nyala ? ", LED menyala" : ""}` : `Slot ${s}: kosong`
                }
              >
                <span className="kode">{s}</span>
                <span className="nama">{isi ? isi.nama : "kosong"}</span>
              </button>
            );
          })}
        </div>

        <div className="panel">
          <p aria-live="polite">
            <strong>{pilih.nama}.</strong> {keterangan[pilih.status]}
          </p>
          <div className="aksi">
            {pilih.status === "lemari" && (
              <button type="button" className="btn" onClick={ambil}>
                Ambil pakaian
              </button>
            )}
            {pilih.status === "diambil" && (
              <>
                <button type="button" className="btn" onClick={semalam}>
                  Biarkan semalam
                </button>
                <button type="button" className="btn ghost" onClick={taruh}>
                  Letakkan kembali
                </button>
              </>
            )}
            {pilih.status === "dicuci" && (
              <button type="button" className="btn" onClick={taruh}>
                Letakkan di slot kosong
              </button>
            )}
            <button type="button" className="btn ghost" onClick={reset}>
              Atur ulang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
