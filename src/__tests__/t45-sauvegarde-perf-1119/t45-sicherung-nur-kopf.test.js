// ============================================================
//  SAUVEGARDE-PERF, train 45 (19.11.2026, M6.perf) — perf:sicherung_nur_kopf_1119.
//
//  L'écran Datensicherung (Diagnose) relisait à l'ouverture trois photos
//  ENTIÈRES de la maison pour n'en montrer que la date, le mois, le motif et
//  la personne. Sous EIN, il ne lit que leurs têtes (lib/perf/sicherungKopf.js) et la photo
//  entière n'est lue qu'au clic « wiederherstellen ».
//  ① EIN : les têtes portent les mêmes repères que les photos entières, et
//     l'ouverture transporte < 1 Ko au lieu de la maison (×3).
//  ② AUS : les lecteurs d'avant, octet pour octet (aucune tête demandée).
//  ③ le clic relit la photo entière : le geste reçoit la MÊME photo qu'avant.
//  ④ « je ne sais pas » (lecture de tête tombée, autre magasin) : la photo
//     entière, comme avant — jamais « aucune photo » quand il y en a une.
//  ⑤ l'écran : AUS appelle les lecteurs d'avant, EIN les têtes.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const MO = 1_000_000;
// Une photo à l'échelle de la prod : quelques Mo de clés (H9-43 : state:dokumente 7,3 Mo, file:* ≈ 3 Mo).
function photo({ erstelltAm, monat = null, grund = null, wer = null, anlass = null, mo = 2 }) {
  const keys = {};
  for (let i = 0; i < mo; i++) keys["file:f" + i] = { data: "x".repeat(MO) };
  keys["app:stammdaten"] = { mitarbeiter: [{ id: "m1", name: "P-KETTE Test" }] };
  return { app: "josan-cockpit", typ: "backup", version: 2, welt: "prod", erstelltAm, wochen: 0,
    schluessel: Object.keys(keys).length, projiziert: [], keys, ...(anlass ? { anlass, monat, grund, wer } : {}) };
}
const LAGER = {
  "backup:admin_reset:latest": photo({ erstelltAm: "2026-10-02T09:00:00.000Z", mo: 3 }),
  "backup:werksreset:latest": photo({ erstelltAm: "2026-09-20T09:00:00.000Z", mo: 3 }),
  "backup:vor_monat_oeffnen:latest": photo({ erstelltAm: "2026-11-10T08:00:00.000Z", anlass: "monat_oeffnen",
    monat: "2026-10", grund: "Steuerklasse korrigieren", wer: "P-KETTE Lohn", mo: 3 }),
};
const groesse = (v) => (v == null ? 0 : JSON.stringify(v).length);

// Le serveur simulé : le MÊME objet sert d'adaptateur (`supabaseSpeicher`, posé sur window.storage)
// et de client (`supabase.from("app_state").select(…)`, la lecture des têtes).
const netz = vi.hoisted(() => ({ bytes: 0, gets: 0, koepfe: 0, kopfFaellt: false }));
vi.mock("../../supabase.js", () => {
  const speicher = {
    // Même forme que src/supabase.js (get / getViele) : { value (texte JSON), version, da }.
    async get(key) { netz.gets++; const v = LAGER[key] ?? null; netz.bytes += groesse(v); return v == null ? null : { value: JSON.stringify(v), version: 1, da: true }; },
    async getViele(keys) { const aus = {}; for (const k of keys) { const r = await speicher.get(k); if (r) aus[k] = r; } return aus; },
    async set() { return { version: 1 }; },
  };
  const supabase = { from: () => ({ select: (sel) => ({ eq: (_c, key) => ({ not: () => ({ maybeSingle: async () => {
    netz.koepfe++;
    if (netz.kopfFaellt) return { data: null, error: { message: "Failed to fetch" } };
    const v = LAGER[key]; if (v == null) return { data: null, error: null };
    const data = { key };
    for (const teil of sel.split(",").slice(1)) { const [alias, pfad] = teil.split(":value->>"); data[alias] = v[pfad] == null ? null : String(v[pfad]); }
    netz.bytes += groesse(data); return { data, error: null };
  } }) }) }) }) };
  return { supabase, supabaseSpeicher: speicher };
});

let echtesFenster, m, b, k, imLeerlauf, sb;
beforeEach(async () => {
  netz.bytes = 0; netz.gets = 0; netz.koepfe = 0; netz.kopfFaellt = false; echtesFenster = globalThis.window;
  sb = await import("../../supabase.js");
  globalThis.window = { storage: sb.supabaseSpeicher };
  m = await import("../../lib/storage.js"); m.setDemo(false); m.kontoWerteVergessen();
  b = await import("../../lib/backup.js");
  k = await import("../../lib/perf/sicherungKopf.js");
  imLeerlauf = await import("../../lib/imLeerlauf.js");
});
afterEach(() => { imLeerlauf.perfStartLeserSetzen(null); globalThis.window = echtesFenster; });
const schalter = (an) => imLeerlauf.perfStartLeserSetzen((d) => an && d === "perf:sicherung_nur_kopf_1119");

// L'ouverture de la carte Datensicherung, telle que DiagnoseView la joue (l.346 et l.350).
async function karteOeffnen() {
  const kopf = k.sicherungNurKopfAn();
  const [reset, monat] = await Promise.all([kopf ? k.letztesResetBackupKopf() : b.letztesResetBackup(),
    kopf ? k.vorMonatOeffnenBackupKopf() : b.vorMonatOeffnenBackup()]);
  return { reset, monat };
}
const repere = (x) => x && { erstelltAm: x.erstelltAm, quelle: x.quelle ?? null, monat: x.monat ?? null, grund: x.grund ?? null, wer: x.wer ?? null };

describe("SAUVEGARDE-PERF · perf:sicherung_nur_kopf_1119 — la carte Datensicherung ne télécharge plus les photos", () => {
  it("① EIN : mêmes repères à l'écran, < 1 Ko transporté au lieu de la maison", async () => {
    schalter(false); const avant = await karteOeffnen(); const bytesAvant = netz.bytes;
    netz.bytes = 0; netz.gets = 0; m.kontoWerteVergessen(); schalter(true); const apres = await karteOeffnen();
    expect({ reset: repere(apres.reset), monat: repere(apres.monat) }).toEqual({ reset: repere(avant.reset), monat: repere(avant.monat) });
    expect(bytesAvant).toBeGreaterThan(9 * MO);
    expect({ gets: netz.gets, koepfe: netz.koepfe, petit: netz.bytes < 1000 }).toEqual({ gets: 0, koepfe: 3, petit: true });
  });
  it("② AUS : les lecteurs d'avant, aucune tête demandée", async () => {
    schalter(false); const r = await karteOeffnen();
    expect({ koepfe: netz.koepfe, gets: netz.gets, voll: !!(r.reset.keys && r.monat.keys) }).toEqual({ koepfe: 0, gets: 3, voll: true });
  });
  it("③ le clic relit la photo entière : le geste reçoit la même photo qu'avant", async () => {
    schalter(true); const { monat } = await karteOeffnen();
    expect(monat.kopf).toBe(true);
    const voll = await k.vorMonatOeffnenBackupVoll(monat);
    expect(voll).toEqual(LAGER["backup:vor_monat_oeffnen:latest"]);
    schalter(false); const alt = await b.vorMonatOeffnenBackup();
    expect(await k.vorMonatOeffnenBackupVoll(alt)).toBe(alt);
  });
  it("④ « je ne sais pas » (lecture de tête tombée, ou autre magasin) : la photo entière, comme avant", async () => {
    netz.kopfFaellt = true; schalter(true); const r = await karteOeffnen();
    expect({ gets: netz.gets, voll: !!(r.reset.keys && r.monat.keys), erstelltAm: r.reset.erstelltAm }).toEqual({ gets: 3, voll: true, erstelltAm: "2026-10-02T09:00:00.000Z" });
    netz.kopfFaellt = false; netz.gets = 0; m.kontoWerteVergessen();
    globalThis.window = { storage: { ...sb.supabaseSpeicher } };   // un magasin qui n'est pas le vrai serveur
    const r2 = await karteOeffnen();
    expect({ gets: netz.gets, voll: !!(r2.reset.keys && r2.monat.keys) }).toEqual({ gets: 3, voll: true });
  });
  it("④b aucune photo : null sous EIN comme sous AUS", async () => {
    for (const k of Object.keys(LAGER)) LAGER["_" + k] = LAGER[k];
    const sauf = { ...LAGER }; for (const k of Object.keys(LAGER)) delete LAGER[k];
    try {
      schalter(true); const ein = await karteOeffnen(); schalter(false); const aus = await karteOeffnen();
      expect({ ein, aus }).toEqual({ ein: { reset: null, monat: null }, aus: { reset: null, monat: null } });
    } finally { for (const k of Object.keys(sauf)) if (!k.startsWith("_")) LAGER[k] = sauf[k]; }
  });
  it("⑤ l'écran : AUS appelle les lecteurs d'avant, EIN les têtes, et le clic relit la photo", () => {
    const VUE = readFileSync(new URL("../../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");
    expect(VUE).toContain("if (sicherungNurKopfAn()) letztesResetBackupKopf().then(setResetBackup).catch(()=>{}); else letztesResetBackup().then(setResetBackup).catch(()=>{});");
    expect(VUE).toContain("if (sicherungNurKopfAn()) vorMonatOeffnenBackupKopf().then(setVorMonat).catch(()=>{}); else vorMonatOeffnenBackup().then(setVorMonat).catch(()=>{});");
    // rot-g 10.12 (PIN) : fix-gros2 n°12 (9ad1e3aad1, doku:fix_gros2_1208) dit « Backup nicht lesbar » avant de sortir — la photo entière se lit toujours au clic.
    expect(VUE).toContain('const vorMonat = await vorMonatVoll(); if (!vorMonat) { if (fix) toast && toast(tt("Backup nicht lesbar"), "err"); return; }');
    expect(VUE).toContain("const vorMonatVoll = () => vorMonatOeffnenBackupVoll(vorMonat);");
    expect(VUE).toContain('from "../../../lib/perf/sicherungKopf.js"');
  });
});
