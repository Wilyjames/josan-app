// m1/ba-04-chantier-1111 (11.11.2026) — revue rev-projekte F5 et F6 (moyennes, collisions).
//  F5 : « Bearbeiten » d'un Nachtrag renvoyait les 5 champs figés à l'ouverture : A ouvre, B corrige le
//  Betrag (120 → 200), A corrige seulement le Betreff et enregistre → le Betrag de B redevenait 120.
//  Attendu : seul ce que A a changé depuis l'ouverture part.
//  F6 : LV & Lose › « Rechnungen erkennen an » réécrivait sa valeur au blur, touchée ou non.
//  Banc de COMPORTEMENT (F5) : le onClick « Speichern » est pris tel qu'écrit dans la source et exécuté
//  contre le vrai repository (magasin de démonstration). Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository } from "../repository.js";
import { nurGeaendert, fokusMerken, feldGeaendert } from "../feldWert.js";

const ECRAN = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
const LV = readFileSync(new URL("../components/LvLosePanel.jsx", import.meta.url), "utf8");
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" }); });
afterEach(() => setVerlaufAkteur(null));

function speichernAusQuelle(ctx) {
  const i = ECRAN.indexOf("function NachtragBearbeiten(");
  const a = ECRAN.indexOf("setBusy(true);", i);
  const b = ECRAN.indexOf("setOffen(false);", a);
  const code = ECRAN.slice(a + "setBusy(true);".length, b).replace(/^\s*try \{/, "");
  const namen = Object.keys(ctx);
  return new Function(...namen, `return (async () => { ${code} return r; })();`)(...namen.map((k) => ctx[k]));
}
const zahl = (v) => +String(v == null ? "" : v).replace(",", ".") || 0;

describe("F5 · « Bearbeiten » n'écrase pas la correction d'un collègue", () => {
  it("A change le Betreff ; le Betrag corrigé par B entre-temps reste", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "p1", typ: "frei", betreff: "Mehrstunden", betrag: 120 }, "PM (erfunden)");
    const werte = { betreff: "Mehrstunden", menge: "", einheit: "", betrag: "120", begruendung: "" };   // ce que A voit à l'ouverture
    await projekteRepository.nachtragAendern(n.id, { betrag: 200 }, "B (erfunden)");                     // B corrige
    const f = { ...werte, betreff: "Mehrstunden KW 45", _start: werte };                                  // A ne touche que le Betreff
    await speichernAusQuelle({ projekteRepository, nurGeaendert, zahl, n, f, akteur: "PM (erfunden)" });
    const neu = (await projekteRepository.nachtraege()).find((x) => x.id === n.id);
    expect(neu.betreff).toBe("Mehrstunden KW 45");
    expect(neu.betrag).toBe(200);
  });
  it("témoin : ce que A change part", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "p1", typ: "frei", betreff: "Material", betrag: 50 }, "PM (erfunden)");
    const werte = { betreff: "Material", menge: "", einheit: "", betrag: "50", begruendung: "" };
    await speichernAusQuelle({ projekteRepository, nurGeaendert, zahl, n, f: { ...werte, betrag: "75", _start: werte }, akteur: "PM (erfunden)" });
    expect((await projekteRepository.nachtraege()).find((x) => x.id === n.id).betrag).toBe(75);
  });
  it("nurGeaendert : rien de changé → rien n'est envoyé", () => {
    expect(nurGeaendert({ a: "1", b: 2 }, { a: "1", b: 2 })).toEqual({});
    expect(nurGeaendert({ a: "1", b: 2 }, { a: "1", b: 3 })).toEqual({ b: 3 });
  });
});

describe("F6 · « Rechnungen erkennen an » n'écrit que si on l'a changé", () => {
  function blurAusQuelle() {
    const i = LV.indexOf('tt("Rechnungen erkennen an');
    const k = LV.indexOf("onBlur={", i);
    const ende = LV.indexOf(" /></label>", k);
    return LV.slice(k + "onBlur={".length, ende - 1);
  }
  const lauf = (vorher, nachher) => {
    const rufe = [];
    const code = blurAusQuelle();
    const fn = new Function("onLos", "schl", "clean", "feldGeaendert", "s", "losId", `return (${code});`)((x) => rufe.push(x), nachher, (x) => String(x).trim(), feldGeaendert, { id: "los_1" }, "los_1");   // train M3 04.12 : M11 a sorti le champ dans RechnungsSchluesselFeld({ losId }) ; même attente
    if (LV.includes('onFocus={fokusMerken("lv.schluessel:" + s.id)}') || LV.includes('onFocus={fokusMerken("lv.schluessel:" + losId)}')) fokusMerken("lv.schluessel:los_1")({ target: { value: vorher } });
    fn({ target: { value: nachher } });
    return rufe;
  };
  it("Tab à travers le champ sans saisie → aucune écriture", () => { expect(lauf("Objekt A", "Objekt A")).toEqual([]); });
  it("témoin : une saisie est écrite", () => { expect(lauf("Objekt A", "Objekt A, Halle 3")).toHaveLength(1); });
});
