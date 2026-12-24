// 24.12.2026 — urlaub:rueckgabe_einheit_1224 : une AU rend les jours dans l'unité où le compte les a pris. Monde inventé.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { belegteTageAusFakten, urlaubGenommenEffektiv } from "../logic.js";

const schalte = (an) => _readFromFuerBank({ "lohn:urlaub_regel": "an", "lohn:urlaub_regel_tage": "an", ...(an ? { "urlaub:rueckgabe_einheit_1224": "an" } : {}) });
afterEach(() => _readFromFuerBank({}));
const ma = { id: "m3", name: "Dora Probe", arbeitstage: [1, 2, 3] };
const WOCHE = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"];
const zeit = { name: ma.name, maId: "m3", von: WOCHE[0], bis: WOCHE[4], status: "genehmigt" };
const antraege = [{ id: "u", typ: "urlaub", ...zeit }, { id: "k", typ: "krank", auVorhanden: true, ...zeit }];
const konto = (tage, mehr = {}) => ({ jahr: 2026, anspruch: 20, genommen: 2 + tage.length, gebuchteAntraege: { u: { tage: tage.length, tageListe: tage, von: WOCHE[0], bis: WOCHE[4] } }, ...mehr });
const effektiv = (k, mitKonto = true) => urlaubGenommenEffektiv(k, belegteTageAusFakten({ ma, antraege, ...(mitKonto ? { konto: k } : {}) })).effektiv;

describe("semaine lu-me, congé lundi-vendredi, malade avec AU toute la semaine", () => {
  it("compte lundi-vendredi : AUS 3 jours sur 5 rendus, comme sans la clé ; AN les 5", () => {
    schalte(false); expect(effektiv(konto(WOCHE))).toBe(4); expect(effektiv(konto(WOCHE), false)).toBe(4);
    schalte(true); expect(effektiv(konto(WOCHE))).toBe(2);
  });
  it("compte aux jours de la personne : 3 pris, 3 rendus, AUS comme AN", () => {
    for (const an of [false, true]) { schalte(an); expect(effektiv(konto(WOCHE.slice(0, 3), { einheit: "personne" }))).toBe(2); }
  });
  it("chaque écran donne le compte à la règle", () => {
    for (const p of ["../components/VerwaltungBereich.jsx", "../../abwesenheit/resturlaub.js", "../../abwesenheit/useUrlaubVorschau.js", "../../maDesign2/stunden/Stunden.jsx", "../../../lib/assistent/wissen/fragen/leser/mitarbeiter.js", "../../../legacy/App.jsx"])
      expect(readFileSync(new URL(p, import.meta.url), "utf8"), p).toMatch(/belegteTageAusFakten\(\{\s*ma(: m)?,\s*konto/);
  });
});
