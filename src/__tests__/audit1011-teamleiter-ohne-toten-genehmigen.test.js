// ============================================================
//  AUDIT 10.11.2026 · URLAUB M3 — Teamleiter : « Genehmigen » affiché sur un
//  Urlaub, le clic ne fait rien (console : « Teamleiter darf im Bereich
//  Abwesenheiten nicht schreiben », roles.js — ordre du 24.10). Aucun droit
//  ajouté : le bouton suit la porte. ROUGE sur b3166c1009.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { darfSchreiben, schreibRechteAktuell } from "../lib/roles.js";
import { rechtOderStandard } from "../lib/rechteSpeicher.js";
// 15.11.2026 (gel 41, M4 w5ja, au 42) : d9c0e7cda9 (T05) ouvre darfEntscheiden par istZeitMeldung(t) ? darfZeitMeldungEntscheiden : … ;
// le scope reçoit les deux noms (App.jsx:601 les importe). Les types jugés ici ne sont pas des ZeitMeldungen.
import { istZeitMeldung, darfZeitMeldungEntscheiden } from "../modules/zeitMeldung/logic.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const i = APP.indexOf("  const darfEntscheiden=(t)=>");
const QUELLE = APP.slice(i, APP.indexOf(";\n", i) + 1).replace(/\/\*[\s\S]*?\*\//g, "");
const darfFuer = (drole) => new Function("rechtOderStandard", "darfSchreiben", "schreibRechteAktuell", "istZeitMeldung", "darfZeitMeldungEntscheiden", "drole",
  QUELLE.replace("const darfEntscheiden=", "return ") )(rechtOderStandard, darfSchreiben, schreibRechteAktuell, istZeitMeldung, darfZeitMeldungEntscheiden, drole);

describe("Urlaub M3 · pas de « Genehmigen » qu'une porte refusera", () => {
  it("① Teamleiter : ni Urlaub ni Krank à décider (il n'écrit plus `abwesenheit`)", () => {
    expect(darfSchreiben("abwesenheit", "teamleiter", null)).toBe(false);
    expect(darfFuer("teamleiter")("urlaub")).toBe(false);
    expect(darfFuer("teamleiter")("krank")).toBe(false);
  });
  it("② rien retiré : GF, Admin, Lohn, Verwaltung décident l'Urlaub ; l'EL la Krank ; GF et Admin les « sonstige » (décision n°6 : plus le Teamleiter)", () => {
    for (const r of ["chefin", "master", "lohn", "verwaltung"]) expect(darfFuer(r)("urlaub"), r).toBe(true);
    expect(darfFuer("einsatzleiter")("krank")).toBe(true);
    // LOT C 11.11 — DÉCISION n°6 du propriétaire (DECISIONS-1111) : le Teamleiter ne décide ni Gespräch ni
    // « sonstige » (la porte `abwesenheit` les refusait déjà : le bouton ne faisait rien). L'écran suit la porte.
    expect(darfFuer("teamleiter")("sonstige")).toBe(false);
    expect(darfFuer("teamleiter")("gespraech")).toBe(false);
    for (const r of ["chefin", "master"]) expect(darfFuer(r)("sonstige"), r).toBe(true);
  });
  it("③ le texte d'attente nomme ceux qui décident vraiment", () => {
    // audit 10.11 (lot « reste ») — verrou réécrit, aussi strict : le texte lit la même source que le formulaire (antragZiel).
    expect(APP).toContain('⏳ {tt("Entscheidung")+": "+antragZiel(a.typ).entscheiden.map(r=>tt(DROLE_LABEL[r]||r)).join(" · ")}');
    expect(APP).not.toContain("Urlaub gilt sofort bei GF/Teamleiter");
  });
});
