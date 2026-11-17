// ============================================================
//  17.11.2026 · HF20 — LE SERVEUR ACCEPTE-T-IL UN FICHIER DE ~4 Mo ?  Base PGlite, schéma complet, rôle
//  authenticated, RLS et les ~110 déclencheurs de app_state : une valeur `file:<id>` de 5 500 000 caractères de
//  data-URL (la borne neuve) s'écrit, se relit au caractère près, et sa ligne d'empreinte (kv_dateien_stand, la
//  porte du bucket kv-dateien) est tenue. Une valeur de la taille d'hier passe pareil (témoin).
//  Ce banc ne mesure PAS le temps de la vraie base ni la passerelle HTTP : dit dans la fiche.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schreiben, lesen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

let db;
const datei = (zeichen) => { const kopf = "data:application/pdf;base64,"; return { name: "ln.pdf", type: "application/pdf", data: kopf + "A".repeat(zeichen - kopf.length) }; };
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("HF20 · le chemin serveur d'un fichier de ~4 Mo", () => {
  for (const [nom, zeichen] of [["la taille d'hier (3 400 000)", 3400000], ["la borne neuve (5 500 000)", 5500000]]) {
    it(`${nom} : écrit par la Dispo, relu au caractère près, empreinte tenue`, async () => {
      const key = "file:hf20-" + zeichen, f = datei(zeichen);
      const r = await schreiben(db, "dispo", key, f);
      expect(r, r.message).toMatchObject({ ok: true });
      const g = await lesen(db, key);
      expect(g.value.data.length).toBe(zeichen); expect(g.value.data).toBe(f.data);
      const st = (await db.query("select bytes from public.kv_dateien_stand where key = $1", [key])).rows;
      if ((await db.query("select to_regclass('public.kv_dateien_stand') is not null x")).rows[0].x) {
        expect(st.length).toBe(1); expect(Number(st[0].bytes)).toBeGreaterThanOrEqual(zeichen); expect(Number(st[0].bytes)).toBeLessThan(8388608);   // sous la limite du bucket (8 Mo)
      }
    }, 120000);
  }
});
