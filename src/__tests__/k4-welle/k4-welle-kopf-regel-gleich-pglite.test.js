// ============================================================
//  K4-GPT-PERF-WELLE · 30.10.2026 — DIE NAHT DES CLIENTS RECHNET WIE trg_97.
//
//  `kopfStand.js#ficheEinnaehen` ersetzt nach der eigenen Fiche die Kopfzeile
//  und die Zahl selbst. Das ist nur richtig, wenn die zwei Regeln des Servers
//  Wort für Wort dieselben sind :
//    · `public.dokument_offene_pflicht` (20261030240000) = `kopfPflichtOffen` ;
//    · `public.dokument_kopf_aus` (20261030350100)       = `dokumentKopf`.
//  Die Bank lädt GENAU diese zwei Funktionen aus den Migrationen in PGlite
//  und vergleicht sie mit dem Client an Randfällen (pflicht als boolean,
//  Zeichenkette, Zahl, Objekt, Liste, null ; Quittung mit/ohne Motiv ; feld/label
//  leer, nur Leerzeichen, Tab ; Zahl als feld ; Unterschrift mit Strich ;
//  felder mit fremden Schlüsseln ; tabellen ; kein Objekt).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { kopfPflichtOffen } from "../../lib/dokument/kopfStand.js";
import { dokumentKopf } from "../../lib/dokument/koepfe.js";

const MIG = path.resolve(import.meta.dirname, "../../../supabase/migrations");
/** Den Block `create or replace function public.<name>(…) … $$;` aus einer Migration. */
function funktion(datei, name) {
  const t = fs.readFileSync(path.join(MIG, datei), "utf8");
  const a = t.indexOf(`\ncreate or replace function public.${name}(`);   // am Zeilenanfang : nicht der RÜCKWEG im Kommentar
  const koerper = t.indexOf("as $$", a);
  const e = t.indexOf("$$;", koerper + 5);
  if (a < 0 || koerper < 0 || e < 0) throw new Error("Funktion nicht gefunden: " + name);
  return t.slice(a + 1, e + 3);
}
let db;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(funktion("20261030240000_ext17_dokumente_ein_parse.sql", "dokument_offene_pflicht"));
  await db.exec(funktion("20261030350100_ext27_dokument_kopf_ohne_bild.sql", "dokument_kopf_aus"));
});
afterAll(async () => { if (db) await db.close(); });

const z = (x) => ({ feld: "k", ...x });
const FAELLE = [
  { id: "1", zuErgaenzen: [z({ pflicht: true })] },
  { id: "2", zuErgaenzen: [z({ pflicht: false })] },
  { id: "3", zuErgaenzen: [z({ pflicht: "ja" })] },
  { id: "4", zuErgaenzen: [z({ pflicht: "" })] },
  { id: "5", zuErgaenzen: [z({ pflicht: 0 })] },
  { id: "6", zuErgaenzen: [z({ pflicht: 2 })] },
  { id: "7", zuErgaenzen: [z({ pflicht: {} })] },
  { id: "8", zuErgaenzen: [z({ pflicht: [] })] },
  { id: "9", zuErgaenzen: [z({ pflicht: null })] },
  { id: "10", zuErgaenzen: [z({ pflicht: true, quittung: { motiv: "erledigt" } })] },
  { id: "11", zuErgaenzen: [z({ pflicht: true, quittung: { motiv: "   " } })] },
  { id: "12", zuErgaenzen: [z({ pflicht: true, quittung: "ja" })] },
  { id: "13", zuErgaenzen: [{ feld: "", label: "", pflicht: true }] },
  { id: "14", zuErgaenzen: [{ feld: "   ", pflicht: true }] },
  { id: "15", zuErgaenzen: [{ feld: "\t", pflicht: true }] },
  { id: "16", zuErgaenzen: [{ label: "L", pflicht: true }] },
  { id: "17", zuErgaenzen: [{ feld: 0, pflicht: true }] },
  { id: "18", zuErgaenzen: [null, "x", [1], z({ pflicht: true })] },
  { id: "19", zuErgaenzen: "nein" },
  { id: "20" },
  { id: "21", vorlage: "V", felder: { anr: "A", lnNr: "7", baustelle: "B", geheim: 1 }, tabellen: [[1]],
    unterschriften: [{ zone: "z", name: "N", bild: "data:image/png;base64,AAAA" }, { zone: "y", bild: "kein-bild" }, "frei"] },
  { id: "22", felder: "kein-objekt", tabellen: null },
  { id: "23", felder: { anr: null } },
];

describe("K4-WELLE · Client-Regeln = Server-Regeln (PGlite)", () => {
  it("dokument_offene_pflicht = kopfPflichtOffen, Fall für Fall", async () => {
    for (const d of FAELLE) {
      const { rows } = await db.query("select public.dokument_offene_pflicht($1::jsonb) as p", [JSON.stringify(d)]);
      expect(kopfPflichtOffen(d), "Fall " + d.id).toBe(rows[0].p);
    }
  });
  it("dokument_kopf_aus = dokumentKopf, Fall für Fall", async () => {
    for (const d of FAELLE) {
      const { rows } = await db.query("select public.dokument_kopf_aus($1::jsonb) as k", [JSON.stringify(d)]);
      expect(dokumentKopf(d), "Fall " + d.id).toEqual(rows[0].k);
    }
  });
});
