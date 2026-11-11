// AUDIT-1111 Lohn · L23 (MAJEURE) + L24 (MINEURE) — NachweisTab.jsx:137-177 « AZK Vormonat (h) » écrit state:nachweis
// sans garde de mois clos (client ni serveur ; les 3 autres portes AZK refusent) ; :196 try/finally sans catch : un refus
// ou une panne à l'écriture n'est dit nulle part. ATTENDU : garde de mois clos avant sSet, et l'échec affiché.
// AUDIT-1111 · F3/F4 — « AZK Vormonat (h) » (NachweisTab) écrit state:nachweis sans demander si le mois est clos,
// et un échec d'écriture n'est dit nulle part. Banc de TEXTE (style agenten-r02-schirm-panne : il cite la source).
import { describe, it, expect } from "vitest";
import process from "node:process";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
import { readFileSync } from "node:fs";
const VUE = readFileSync(new URL("../../components/NachweisTab.jsx", import.meta.url), "utf8");
const koerper = (start, ende) => { const a = VUE.indexOf(start); const b = VUE.indexOf(ende, a + 1); return a < 0 ? "" : VUE.slice(a, b < 0 ? undefined : b); };
const SET_VORMONAT = koerper("const setVormonat = async", "const [vormTipp");
const UEBERNEHMEN = koerper("const vormonatUebernehmen = async", "const nBaustelle");

describe.skipIf(!AN)(".rouge · AUDIT-1111 F3 · le Vormonat AZK d'un mois clos", () => {
  it("la porte écrit bien state:nachweis (témoin)", () => {
    expect(SET_VORMONAT).toMatch(/sSet\(NACHWEIS_KEY/);
  });
  it("avant sSet(NACHWEIS_KEY) elle demande si le mois est clos (comme azk.js#korrigieren, azkEinstellungen.js#setzen)", () => {
    const vorSchreiben = SET_VORMONAT.slice(0, SET_VORMONAT.indexOf("sSet(NACHWEIS_KEY"));
    expect(vorSchreiben, "aucune garde de mois clos avant l'écriture").toMatch(/istGeschlossen|monatZu|abschlussRepository|geschlossen/);
  });
});
describe.skipIf(!AN)(".rouge · AUDIT-1111 F4 · l'échec d'écriture du Vormonat se tait", () => {
  it("vormonatUebernehmen attrape l'échec et le dit (toast err)", () => {
    expect(UEBERNEHMEN, "try { await setVormonat } finally — sans catch : rejet non géré, aucun toast").toMatch(/catch\s*\([^)]*\)\s*\{[^}]*toast/);
  });
});
