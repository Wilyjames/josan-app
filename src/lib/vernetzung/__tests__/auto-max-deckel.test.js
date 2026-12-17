// ============================================================
//  LOT 51 AUTO-MAX (17.12.2026) — le plafond de chaque Ablauf des 10 domaines, CALCULÉ DEPUIS LE CODE.
//  Toutes les clés AN (V6.reprise + V9a + V9b + V9c : ce que le code permet), chaque domaine enregistré, puis pour chaque
//  Ablauf : plafond = le plus haut gesteDeckel de ses gestes (chaque pas reste rabattu par le sien à l'exécution).
//  Paie (garde son niveau) : le drapeau `paie` du KATALOG, ou un pas dont la porte touche la paie (Abzug, Lohn, Vorschuss,
//  Tankbeleg — autopilote Geld) ; ses pas sont listés nommément.
//  AUTO_MAX_BAUEN=1 : écrit src/lib/vernetzung/autoMax.gen.json (scripts/vernetzung/auto-max-bauen.mjs le fait).
//  Sinon : alarme de dérive — le fichier committé doit être exactement ce que le code donne aujourd'hui.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterAll } from "vitest";
import { wirkungKarteSetzen, _bancLaufLeeren } from "../lauf.js";
import { DOMAENE } from "../wirkung/index.js";
import { gestenAlle, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";

const ZIEL = path.join(process.cwd(), "src/lib/vernetzung/autoMax.gen.json");
const LOHN_PORTE = /lohn|abzug|vorschuss|tankbeleg/i;
const KAT = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/ablaeufe-1217/KATALOG.json"), "utf8"));
const ABL = Array.isArray(KAT) ? KAT : KAT.ablaeufe || Object.values(KAT).filter((x) => x && x.id);
const PAIE = new Set(ABL.filter((a) => a && a.paie).map((a) => a.id));

export function autoMaxBerechnen() {
  wirkungKarteSetzen(() => true); _bancGestenLeeren();
  for (const d of Object.values(DOMAENE)) d.registrieren();
  const je = {};
  for (const g of gestenAlle()) {
    if (!g.ablauf) continue;
    const a = (je[g.ablauf] ||= { domaene: ABLAUF_DOMAENE[g.ablauf] || null, deckel: 0, gesten: 0, lohnPas: [] });
    a.deckel = Math.max(a.deckel, gesteDeckel(g)); a.gesten++;
    if (LOHN_PORTE.test(g.id)) a.lohnPas.push(g.id);
  }
  const ablaeufe = Object.fromEntries(Object.keys(je).sort().map((id) => { const a = je[id];
    return [id, { domaene: a.domaene, deckel: a.deckel, gesten: a.gesten, paie: PAIE.has(id) || a.lohnPas.length > 0, ...(a.lohnPas.length ? { lohnPas: a.lohnPas.sort() } : {}) }]; }));
  return { quelle: "src/lib/vernetzung/__tests__/auto-max-deckel.test.js (toutes clés AN, gesteDeckel max par Ablauf)", ablaeufe };
}
afterAll(() => { wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("LOT 51 AUTO-MAX · plafonds depuis le code", () => {
  it("le fichier généré = le code d'aujourd'hui", () => {
    const neu = autoMaxBerechnen();
    const txt = JSON.stringify(neu, null, 1) + "\n";
    if (process.env.AUTO_MAX_BAUEN === "1") fs.writeFileSync(ZIEL, txt);
    expect(fs.readFileSync(ZIEL, "utf8")).toBe(txt);
    const w = Object.values(neu.ablaeufe);
    expect(w.every((a) => a.domaene)).toBe(true);
    expect(w.every((a) => a.deckel >= 0 && a.deckel <= 4)).toBe(true);
  });
});
