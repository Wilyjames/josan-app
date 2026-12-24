// S2-HANDELN (23.12.2026) : heute-lesen.sql ne lisait pas 36 réglages (Bewertung, Projekte, Standardwerte, Dokument-Typen, Netz, Tagesbericht). Arbre entier des
// migrations, PGlite, monde inventé : la vraie requête, en lecture seule ; aucun titre, aucun nom ne sort ; la table pas encore posée ne casse rien.
import { it, expect, beforeAll, afterAll, describe } from "vitest";
import fs from "node:fs";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
let W; const J = (x) => JSON.stringify(x), SQL = fs.readFileSync("scripts/c2-einstellen-1223/heute-lesen.sql", "utf8");
const lesen = async () => { const r = await W.exec(SQL); return r.map((x) => x.rows).flat().map((z) => Object.values(z)[0]).pop(); };
const kv = (k, w) => W.query("insert into public.app_state (key, value) values ($1, $2::text::jsonb) on conflict (key) do update set value = excluded.value", [k, J(w)]);
beforeAll(async () => { W = await weltAufbauen(); }, 900000);
afterAll(async () => { if (process.env.HEUTE_AUS && W) fs.writeFileSync(process.env.HEUTE_AUS, J(await lesen())); if (W) await W.close(); });

describe("heute-lesen.sql", () => {
  it("base vide : chaque partie répond, rien n'est « gesetzt »", async () => {
    const h = await lesen(); expect(h.signal_schwelle).toEqual([]); expect(h.signal_kanal).toEqual([]); expect(h.standard).toEqual({}); expect(h.tagesbericht.standardzeit).toMatchObject({ von: "09:00" });
    for (const k of ["projekt", "dokumenttyp", "signal_schwelle", "signal_kanal", "standard", "tagesbericht"]) expect(k in h, k).toBe(true);
  });
  it("les 36 : la valeur choisie, combien de fois, jamais de qui", async () => {
    await kv("state:notation", { regeln: { startwert: 90, deltas: { stellungnahme: -7 }, aktiv: { puenktlichkeit: false } }, stellungnahmen: [{ name: "GEHEIM Person" }] });
    await kv("state:projekte", [{ id: "a", titel: "GEHEIM Projekt", tracker: { alarm: 0.3, mwst: 0.07 } }, { id: "b", titel: "GEHEIM", lvSchwelle: 0.2, tracker: { alarm: "" } }, { id: "c" }, { id: "d", deletedAt: "2026-12-01", tracker: { alarm: 0.9 } }]);
    await kv("state:verwaltung", { dokumentTypen: [{ id: "t1", name: "GEHEIM Typ", warnungTage: [30, 7], voraussetzungFuerFunktionen: ["101"] }, { id: "t2", warnungTage: [60, 14], voraussetzungFuerFunktionen: [] }, { id: "t3" }], maDokumente: [{ name: "GEHEIM Akte" }] });
    await W.exec("insert into public.netz_signal_schwellen (signal, stunden, version) values ('glocke:probe1', 48, 1), ('glocke:probe2', 48, 1), ('glocke:probe3', 0, 1)");
    await W.exec("insert into public.netz_signal_kanaele (signal, kanal, ruhe, ruhe_von, ruhe_bis, digest_stunde, wochenende, version) values ('*', 'glocke', 'fenster', 20, 6, 7, false, 1), ('glocke:probe1', 'still', 'standard', null, null, null, null, 1)");
    await W.exec("insert into public.standardwerte (schluessel, wert) values ('nacht', 42.5)");
    const h = await lesen();
    expect(h.state["state:notation"]).toEqual({ regeln: { startwert: 90, deltas: { stellungnahme: -7 }, aktiv: { puenktlichkeit: false } } });
    expect(h.projekt.alarm).toEqual([[0.2, 1], [0.3, 1], [null, 1]]); expect(h.projekt.mwst).toEqual([[null, 2], [0.07, 1]]); expect(h.projekt.nachfassenTage).toEqual([[null, 3]]);
    expect(h.dokumenttyp.warnungTage).toEqual(expect.arrayContaining([[[30, 7], 1], [[60, 14], 1], [null, 1]])); expect(h.dokumenttyp.voraussetzungFuerFunktionen).toEqual([[null, 2], [["101"], 1]]);
    expect(h.signal_schwelle).toEqual([[48, 2]]); expect(h.signal_kanal).toEqual([["still", 1]]); expect(h.kanal).toMatchObject({ ruhe: "fenster", ruhe_von: 20, ruhe_bis: 6 }); expect(h.standard).toEqual({ nacht: 42.5 });
    expect(J(h)).not.toContain("GEHEIM");
  });
  it("la table des Standardwerte pas encore posée : le reste se lit, cette partie dit null", async () => {
    await W.exec("alter table public.standardwerte rename to standardwerte_weg"); const h = await lesen(); expect(h.standard).toBe(null); expect(h.projekt.alarm).toHaveLength(3); await W.exec("alter table public.standardwerte_weg rename to standardwerte");
  });
  it("lecture seule : la requête n'écrit rien", () => { expect(SQL).toMatch(/begin transaction read only;/); expect(SQL).toMatch(/rollback;\s*$/); expect(SQL.replace(/--.*$/gm, "")).not.toMatch(/\b(insert|update|delete|alter|create|drop|grant)\b/i); });
});
