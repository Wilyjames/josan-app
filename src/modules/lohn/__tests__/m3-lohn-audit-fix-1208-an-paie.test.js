// ============================================================
//  M3 · 08.12.2026 — `lohn:audit_fix_1208` = AN EST L'ÉTAT LIVRÉ.
//  Règle de la propriétaire : avec la clé AN, AUCUN MONTANT DE PAIE NE BOUGE.
//
//  Trois preuves :
//  (1) le CODE : aucun module du calcul de paie (lib/lohn.js, lohn/logic.js,
//      la recette commune, les lecteurs des retenues, le livre du mois)
//      n'atteint `auditFix1208` par ses imports — la clé ne peut pas y entrer ;
//  (2) les DONNÉES : sur le même magasin (Vorschüsse coupés, retenues
//      carburant dont une ligne datée au jour, Freigaben), la paie du mois
//      (Brutto, retenues, Auszahlung) et le livre du mois sont identiques à
//      l'octet sous AUS et sous AN ;
//  (3) les GESTES ordinaires : une coupe de Vorschuss dans un mois non libéré,
//      dont la ligne de paie porte le nom de l'homme, écrit le même mois et le
//      même montant sous AUS et sous AN.
//  Monde inventé (_audit-welt.js), aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { AUDIT_FIX_1208_SCHALTER, auditFix1208An } from "../auditFix1208.js";
import { berechneLohnMonat, abzuegeJeMitarbeiter, mitAbzuegen } from "../logic.js";
import { lohnbuch } from "../../dokumentation/buecher/lohn.js";
import { abzugVerfuegbar } from "../abzugVerfuegbar.js";
import { sdMit, schicht, MA, NAME } from "./audit/_audit-welt.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { kraftstoffRepository } = await import("../../kraftstoff/repository.js");
const { sonstigeAntraegeRepository } = await import("../../antraege/repository.js");

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const schalter = (an) => _readFromFuerBank(an ? { [AUDIT_FIX_1208_SCHALTER]: "an" } : {});
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; schalter(false); });
afterEach(() => { schalter(false); });

// ------------------------------------------------------------
describe("(1) la clé n'atteint aucun module du calcul de paie", () => {
  const importe = (datei) => {
    const s = readFileSync(datei, "utf8"); const aus = [];
    for (const m of s.matchAll(/(?:^|[;\n])\s*(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|^\s*import\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/gm)) {
      const sp = m[1] || m[2] || m[3]; if (!sp.startsWith(".")) continue;
      // 21.12 (C2-ROUGES-SUITE) : UNE arête nommée, l'installation du pont (f1c2cf2de23, LOT 56) — import() de pont.js dans
      // pontKarteGekommen, seulement dans le navigateur et seulement clé vernetzung:pont_1218 AN ; pont.js charge ensuite les dépôts
      // (PONT_LADER, import() eux aussi). Aucun calcul ne la suit : verlauf.js n'importe statiquement que l'oreille (pontGemeldet).
      if (datei.endsWith(`${path.sep}lib${path.sep}vernetzung${path.sep}pontHoerer.js`) && sp === "./pont.js" && m[3]) continue;
      // 22.12 (C2-GARDES-RETRAIT-4) : UNE arête nommée de plus, la Zufuhr V2 (A61, 85e604e10d1) — import() de lib/v2Zufuhr.js déposé
      // PARESSEUX dans kern/appTor.js par supabase.js (appTorSetzen) ; seul un écran V2 l'appelle, jamais un calcul de paie.
      if (datei.endsWith(`${path.sep}src${path.sep}supabase.js`) && sp === "./lib/v2Zufuhr.js" && m[3]) continue;
      const r = path.resolve(path.dirname(datei), sp);
      const ziel = [r, r + ".js", r + ".jsx", r + "/index.js"].find((c) => existsSync(c) && statSync(c).isFile());
      if (ziel) aus.push(ziel);
    }
    return aus;
  };
  const erreicht = (start) => { const seen = new Set([start]); const q = [start];
    while (q.length) for (const z of importe(q.shift())) if (!seen.has(z)) { seen.add(z); q.push(z); }
    return seen; };
  // Les CHARGEURS (lohnMonatRezept → lohnMonatQuelle → verwaltung → zeitbefund) atteignent la clé par la cloche
  // n°32 de zeitbefund (un `ziel` de cloche) : aucun calcul. Le calcul lui-même, pur, ne l'atteint pas.
  it.each([
    "lib/lohn.js", "modules/lohn/logic.js", "modules/dokumentation/buecher/lohn.js",
  ])("%s", (rel) => {
    const alle = [...erreicht(path.join(SRC, rel))].map((f) => path.relative(SRC, f));
    expect(alle.filter((f) => /auditFix1208|lohnAuditFix1208/.test(f))).toEqual([]);
  });
  it("la clé n'est lue que dans les gestes et l'affichage (liste fermée)", () => {
    const LESER = ["modules/antraege/lohnAuditFix1208.js", "modules/lohn/abzugVerfuegbar.js", "modules/lohn/auditFix1208.js",
      "modules/lohn/components/FuhrparkAbzuegeTeil.jsx", "modules/lohn/components/LohnabzuegeTab.jsx",
      "modules/lohn/fuhrparkAbzug.js", "modules/zeitbefund/repository.js"];
    for (const f of LESER) expect(readFileSync(path.join(SRC, f), "utf8"), f).toMatch(/auditFix1208An\(\)/);
    for (const f of ["lib/lohn.js", "modules/lohn/logic.js", "modules/lohn/lohnMonatRezept.js", "modules/lohn/lohnMonatQuelle.js",
      "modules/dokumentation/buecher/lohn.js", "modules/kraftstoff/repository.js", "modules/ma/MaPlan.jsx"])
      expect(readFileSync(path.join(SRC, f), "utf8"), f).not.toMatch(/auditFix1208/);
  });
});

// ------------------------------------------------------------
async function welt() {
  await sSet("state:sonstige_antraege", { antraege: [
    { id: "v-1", typ: "vorschuss", name: NAME, mitarbeiterId: MA, betrag: 300, status: "genehmigt",
      abzuege: [{ monat: "2026-10", betrag: 100 }, { monat: "2026-11", betrag: 100 }], createdAt: "2026-10-01T08:00:00.000Z" },
    { id: "v-2", typ: "vorschuss", name: NAME, mitarbeiterId: MA, betrag: 80, status: "abgezogen",
      abzuege: [{ monat: "2026-11", betrag: 80 }], createdAt: "2026-10-20T08:00:00.000Z" },
    { id: "v-3", typ: "vorschuss", name: NAME, mitarbeiterId: MA, betrag: 50, status: "abgezogen", geloescht: true,
      abzuege: [{ monat: "2026-11", betrag: 50 }], createdAt: "2026-10-21T08:00:00.000Z" }] });
  await sSet("state:fuelreq", { lohnabzuege: [
    { id: "k-1", maId: MA, maName: NAME, betrag: 12.5, monat: "2026-11", status: "bestaetigt", createdAt: "2026-11-02T08:00:00.000Z" },
    { id: "k-2", maId: MA, maName: NAME, betrag: 7, monat: "2026-11-15", status: "bestaetigt", createdAt: "2026-11-15T08:00:00.000Z" },
    { id: "k-3", maId: MA, maName: NAME, betrag: 4, monat: "2026-10", status: "vorgeschlagen", createdAt: "2026-10-28T08:00:00.000Z" }] });
  await sSet("state:lohnfreigabe", { [`2026-10|${MA}`]: { status: "freigegeben" } });
}
const SD = sdMit();
const EINSAETZE = [schicht(new Date(2026, 9, 6), "07:00", "15:30"), schicht(new Date(2026, 9, 7), "07:00", "16:00"),
  schicht(new Date(2026, 10, 3), "06:00", "14:30"), schicht(new Date(2026, 10, 10), "22:00", "06:00")];
async function paie() {
  const sd = SD, einsaetze = EINSAETZE;
  const antraege = ((await sGet("state:sonstige_antraege", {})) || {}).antraege || [];
  const monate = {};
  for (const monat of ["2026-10", "2026-11"]) {
    const ks = await kraftstoffRepository.lohnabzuege(monat);
    const res = mitAbzuegen(berechneLohnMonat({ einsaetze, sd, konfig: { nurBestaetigt: false }, monat }),
      abzuegeJeMitarbeiter({ antraege, kraftstoff: ks, monat, fuhrpark: [], sd }));
    monate[monat] = res;
  }
  const buch = lohnbuch({ monate }, { spanne: { art: "monat", von: "2026-10-01", bis: "2026-11-30" }, jetzt: new Date("2026-12-05T10:00:00Z") }).buch;
  return { monate, buch, alleKs: await kraftstoffRepository.lohnabzuege() };
}

describe("(2) même magasin : paie et livre du mois identiques sous AUS et sous AN", () => {
  it("Brutto, retenues, Auszahlung, livre : à l'octet", async () => {
    await welt();
    const aus = await paie();
    schalter(true); expect(auditFix1208An()).toBe(true);
    const an = await paie();
    expect(JSON.stringify(an)).toBe(JSON.stringify(aus));
    // le monde mord : il y a bien de l'argent et des retenues à comparer
    const z = aus.monate["2026-11"].rows[0];
    expect(z.brutto).toBeGreaterThan(0);
    expect(z.abzuege).toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------
describe("(3) gestes ordinaires : même mois, même montant sous AUS et sous AN", () => {
  async function coupe(an) {
    for (const k of Object.keys(MEM)) delete MEM[k]; schalter(an);
    const a = await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", name: NAME, mitarbeiterId: MA,
      betrag: 250, grund: "Bank AN", datum: "2026-11-02" });
    const g = await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "P-GF", akteur: "P-GF", rolle: "chefin", darfEntscheiden: true, notiz: "ok" });
    const n = await sonstigeAntraegeRepository.vorschussAbziehen({ id: g.id, abgezogenVon: "P-LOHN", verfuegbar: 900 });   // le mois d'échéance, non libéré
    return n.abzuege.map((x) => [x.monat, x.betrag]);
  }
  it("Vorschuss coupé dans un mois non libéré", async () => {
    expect(await coupe(true)).toEqual(await coupe(false));
    const an = await coupe(true);
    expect(an).toHaveLength(1); expect(an[0][1]).toBe(250);
  });
  it("plafond d'une coupe quand la ligne de paie porte le nom de l'homme (n°18 ne joue que sur un nom introuvable)", () => {
    const args = { name: NAME, maId: MA, monat: "2026-11", zeilen: [{ name: NAME, maId: MA, brutto: 812.5 }],
      vorschuesse: [{ typ: "vorschuss", name: NAME, abzuege: [{ monat: "2026-11", betrag: 100 }] }],
      kraftstoff: [{ maName: NAME, maId: MA, monat: "2026-11", betrag: 12.5, status: "bestaetigt" }] };
    schalter(false); const aus = abzugVerfuegbar(args);
    schalter(true); const an = abzugVerfuegbar(args);
    expect([aus, an]).toEqual([700, 700]);
  });
});
