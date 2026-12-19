// concept 8.5 · C2-ABWAEGUNG-RANG (I19, 19.12.2026) — DOUBLON signalé par C2-INVERSE-REEL : la « Strategie sur le plan
// réel » existe deux fois : sous le Vergleich (c2, inverse/reelWelt.js `strategieReal`, écran InverseEcht) et dans le
// Zwilling (compte 1, fenêtre P, zwilling/echt.js `strategieEcht`, commit d07f096c67, copie verbatim _zwillingEchtP.js).
// Les deux calculs sont comparés sur les MÊMES entrées (mondes fictifs _welt4wochen, 30 et 90 jours, chaque fonction,
// mêmes options). Rien n'est supprimé. UTC ET Europe/Berlin.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { welt4Wochen } from "../../../ziel/__tests__/_welt4wochen.js";
import { strategieReal, ECHT_OPTIONEN, wochenGelesen } from "../reelWelt.js";
import { strategieEcht, wochenAbdeckung } from "./_zwillingEchtP.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const standVon = (w) => ({ weeks: w.wochen, sd: w.stammdaten, verf: null });
// les options de l'écran c2 (ECHT_OPTIONEN) traduites dans la forme saisie de l'écran P
const alsP = (funktion) => ECHT_OPTIONEN.map((o) => ({ art: o.art, anzahl: o.anzahl, funktion, abTage: o.ab }));
// ce que les deux écrans montrent d'une option : ni l'id ni le texte d'hypothèse propre à chaque écran
const kern = (o) => ({ art: o.art, label: o.label, verfuegbarAb: o.verfuegbarAb, gewonnenMinuten: o.gewonnenMinuten, text: o.text,
  kosten: o.kosten, bereitMoeglich: o.bereitMoeglich, vollstaendig: o.vollstaendig });
const ohneEigeneAnnahme = (o, eigene) => o.annahmen.filter((a) => !eigene.includes(a));

const FAELLE = [];
for (const [seed, wochen] of [[7, 1], [11, 1], [23, 2], [7, 4]]) {
  const w = welt4Wochen({ wochen, seed });
  for (const horizontTage of [30, 90]) FAELLE.push({ name: `seed ${seed} · ${wochen} Woche(n) · ${horizontTage} Tage`, w, horizontTage });
}

describe("concept 8.5 · doublon Strategie réelle : c2 (strategieReal) ↔ compte 1 (strategieEcht)", () => {
  it("la copie de comparaison est celle du compte 1 (si zwilling/echt.js est présent, la partie Strategie n'a pas divergé)", () => {
    const p = path.join(WURZEL, "src/modules/v2/ansicht/zwilling/echt.js");
    if (!fs.existsSync(p)) return;                          // branche c2 : l'original est sur reprise/p-*-1218
    const teil = (s) => s.slice(s.indexOf("// ---------------------------------------------------------------- Strategie 30/90"));
    expect(teil(fs.readFileSync(p, "utf8"))).toBe(teil(fs.readFileSync(path.join(__dirname, "_zwillingEchtP.js"), "utf8")));
  });
  for (const f of FAELLE) it(`${f.name} : même base, même gain par option, mêmes dates, mêmes coûts`, () => {
    const stand = standVon(f.w);
    const c2 = strategieReal(stand, { heute: f.w.von, horizontTage: f.horizontTage, rolle: "chefin" });
    expect(c2.gelesen).toBe(true);
    for (const funktion of c2.funktionen) {
      const a = strategieReal(stand, { heute: f.w.von, horizontTage: f.horizontTage, funktion, rolle: "chefin" }).ergebnis;
      const b = strategieEcht(stand, { heute: f.w.von, horizontTage: f.horizontTage, optionen: alsP(funktion) }).ergebnis;
      expect(a.basisMinuten).toBe(b.basisMinuten);
      expect(a.basisText).toBe(b.basisText);
      expect(a.optionen.map(kern)).toEqual(b.optionen.map(kern));
      // la seule différence : l'hypothèse de délai que l'écran c2 écrit (« die Schulung dauert 2 Wochen »)
      for (let i = 0; i < a.optionen.length; i++) {
        expect(ohneEigeneAnnahme(a.optionen[i], ECHT_OPTIONEN.map((o) => o.annahme))).toEqual(b.optionen[i].annahmen);
      }
    }
  });
  it("même fonction par défaut sur le plan fictif (première fonction du plan)", () => {
    const w = welt4Wochen({ wochen: 1 });
    const stand = standVon(w);
    const a = strategieReal(stand, { heute: w.von, rolle: "chefin" });
    const b = strategieEcht(stand, { heute: w.von, optionen: alsP("") });
    expect(b.ergebnis.optionen.map((o) => o.gewonnenMinuten)).toEqual(a.ergebnis.optionen.map((o) => o.gewonnenMinuten));
  });
  it("différences d'écran (pas de calcul) : montants masqués hors chefin/master seulement côté c2 ; coût saisi seulement côté P", () => {
    const w = welt4Wochen({ wochen: 1 });
    const stand = standVon(w);
    const dispo = strategieReal(stand, { heute: w.von, rolle: "disposition" });
    expect(dispo.ergebnis.betraegeVerborgen).toBe(true);
    const mitPreis = strategieEcht(stand, { heute: w.von, optionen: [{ art: "einstellung", anzahl: 1, funktion: "", abTage: 42, kosten: 4000 }] });
    expect(mitPreis.ergebnis.optionen[0].kosten).toMatchObject({ betrag: 4000, quelle: "Eingabe" });
    const ohnePlan = [strategieReal(null, { heute: w.von }), strategieEcht(null, { heute: w.von })];
    expect(ohnePlan.map((x) => x.gelesen)).toEqual([false, false]);
  });
});

describe("C2-DEFAUTS-ESSAI-N · même lundi de semaine (fix:v2_wochen_montag_1218 du compte 1 = lecture Berlin du c2)", () => {
  // `monday` rangé à minuit de Berlin (hiver et été) : le c2 (wochenGelesen) le lit en heure de Berlin depuis 9c44dfa2fa ;
  // le compte 1 aussi, clé du fix AN. Clé AUS : la lecture d'hier du compte 1 (dimanche UTC) dit la semaine absente.
  const FAELLE_M = [["2026-12-16", [{ monday: "2026-12-13T23:00:00.000Z" }]], ["2026-07-08", [{ monday: "2026-07-05T22:00:00.000Z" }]],
    ["2026-12-16", [{ monday: new Date("2026-12-13T23:00:00.000Z") }]], ["2026-12-16", [{ monday: "2026-12-14" }]]];
  for (const [heute, weeks] of FAELLE_M) it(`${heute} · ${String(weeks[0].monday)} : mêmes semaines manquantes`, () => {
    const c2 = wochenGelesen(weeks, heute, 30);
    const c1 = wochenAbdeckung(weeks, heute, 30, () => true);
    expect(c1.soll).toEqual(c2.soll);
    expect(c1.fehlt).toEqual(c2.fehlt);
    expect(c2.fehlt).not.toContain(c2.soll[0]);
  });
});
