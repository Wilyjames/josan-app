// ============================================================
//  SAUVEGARDE-PERF, train 45 (19.11.2026, M6.perf) — perf:sicherung_nur_kopf_1119.
//
//  L'écran Datensicherung (Diagnose) relisait à l'ouverture trois photos
//  ENTIÈRES de la maison pour n'en montrer que la date, le mois, le motif et
//  la personne. Sous EIN, il ne lit que leurs têtes (`sFelder`) et la photo
//  entière n'est lue qu'au clic « wiederherstellen ».
//  ① EIN : les têtes portent les mêmes repères que les photos entières, et
//     l'ouverture transporte < 1 Ko au lieu de la maison (×3).
//  ② AUS : les lecteurs d'avant, octet pour octet (aucune tête demandée).
//  ③ le clic relit la photo entière : le geste reçoit la MÊME photo qu'avant.
//  ④ « je ne sais pas » (hôte sans `felder`, lecture tombée) : la photo
//     entière, comme avant — jamais « aucune photo » quand il y en a une.
//  ⑤ l'écran : AUS appelle les lecteurs d'avant, EIN les têtes.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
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

let echtesFenster, m, b, imLeerlauf, bytes, gets, felderRufe;
const groesse = (v) => (v == null ? 0 : JSON.stringify(v).length);
function fenster({ mitFeldern = true } = {}) {
  const storage = {
    // Même forme que src/supabase.js (get / getViele) : { value (texte JSON), version, da }.
    async get(key) { gets++; const v = LAGER[key] ?? null; bytes += groesse(v); return v == null ? null : { value: JSON.stringify(v), version: 1, da: true }; },
    async getViele(keys) { const aus = {}; for (const k of keys) { const r = await storage.get(k); if (r) aus[k] = r; } return aus; },
    async set() { return { version: 1 }; },
  };
  if (mitFeldern) storage.felder = async (key, namen) => {
    felderRufe++; const v = LAGER[key];
    if (v == null) return null;
    const aus = {}; for (const n of namen) aus[n] = v[n] == null ? null : String(v[n]);
    bytes += groesse(aus); return aus;
  };
  return { storage };
}

beforeEach(async () => {
  bytes = 0; gets = 0; felderRufe = 0; echtesFenster = globalThis.window;
  globalThis.window = fenster();
  m = await import("../../lib/storage.js"); m.setDemo(false); m.kontoWerteVergessen();
  b = await import("../../lib/backup.js");
  imLeerlauf = await import("../../lib/imLeerlauf.js");
});
afterEach(() => { imLeerlauf.perfStartLeserSetzen(null); globalThis.window = echtesFenster; });
const schalter = (an) => imLeerlauf.perfStartLeserSetzen((d) => an && d === "perf:sicherung_nur_kopf_1119");

// L'ouverture de la carte Datensicherung, telle que DiagnoseView la joue (l.346 et l.350).
async function karteOeffnen() {
  const kopf = b.sicherungNurKopfAn();
  const reset = await (kopf ? b.letztesResetBackupKopf() : b.letztesResetBackup());
  const monat = await (kopf ? b.vorMonatOeffnenBackupKopf() : b.vorMonatOeffnenBackup());
  return { reset, monat };
}
const repere = (x) => x && { erstelltAm: x.erstelltAm, quelle: x.quelle ?? null, monat: x.monat ?? null, grund: x.grund ?? null, wer: x.wer ?? null };

describe("SAUVEGARDE-PERF · perf:sicherung_nur_kopf_1119 — la carte Datensicherung ne télécharge plus les photos", () => {
  it("① EIN : mêmes repères à l'écran, < 1 Ko transporté au lieu de la maison", async () => {
    schalter(false); const avant = await karteOeffnen(); const bytesAvant = bytes;
    bytes = 0; gets = 0; schalter(true); const apres = await karteOeffnen();
    expect({ reset: repere(apres.reset), monat: repere(apres.monat) }).toEqual({ reset: repere(avant.reset), monat: repere(avant.monat) });
    expect(bytesAvant).toBeGreaterThan(9 * MO);
    expect({ gets, petit: bytes < 1000 }).toEqual({ gets: 0, petit: true });
  });
  it("② AUS : les lecteurs d'avant, aucune tête demandée", async () => {
    schalter(false); const r = await karteOeffnen();
    expect({ felderRufe, gets, voll: !!(r.reset.keys && r.monat.keys) }).toEqual({ felderRufe: 0, gets: 3, voll: true });
  });
  it("③ le clic relit la photo entière : le geste reçoit la même photo qu'avant", async () => {
    schalter(true); const { monat } = await karteOeffnen();
    expect(monat.kopf).toBe(true);
    const voll = await b.vorMonatOeffnenBackupVoll(monat);
    expect(voll).toEqual(LAGER["backup:vor_monat_oeffnen:latest"]);
    schalter(false); const alt = await b.vorMonatOeffnenBackup();
    expect(await b.vorMonatOeffnenBackupVoll(alt)).toBe(alt);
  });
  it("④ « je ne sais pas » : la photo entière, comme avant", async () => {
    globalThis.window = fenster({ mitFeldern: false }); m.kontoWerteVergessen();
    schalter(true); const r = await karteOeffnen();
    expect({ gets, voll: !!(r.reset.keys && r.monat.keys), erstelltAm: r.reset.erstelltAm }).toEqual({ gets: 3, voll: true, erstelltAm: "2026-10-02T09:00:00.000Z" });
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
    expect(VUE).toContain("const vorMonat = await vorMonatVoll(); if (!vorMonat) return;");
    expect(VUE).toContain("const vorMonatVoll = () => vorMonatOeffnenBackupVoll(vorMonat);");
  });
});
