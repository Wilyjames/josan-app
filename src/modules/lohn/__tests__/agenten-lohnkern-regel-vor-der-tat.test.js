// ============================================================
//  AGENT LOHNKERN · 02.09.2026 — LA TRACE PART AVANT QUE LA RÈGLE NE CHANGE.
//
//  CE QUI L'A FAIT NAÎTRE. Le n°226 a exigé un témoin pour chaque règle de
//  paie qui bouge — « les règles changèrent sans témoin ». L'écran des
//  Konditionen l'a appliqué (`LohnBereich.jsx:897` : « chaque interrupteur du
//  Lohn automatique dit qui l'a tourné ») :
//      l.908   for (…) journal("lohn-regel geaendert", …);
//      l.909   await kf.konfigSetzen(patch); toast && toast(…);
//  La trace est écrite AVANT l'écriture, sans `await`, sans `try/catch`, et
//  rien ne la retire si `konfigSetzen` échoue. Hors ligne, quota plein, 401 —
//  le Verlauf affirme « Ausfall (bezahlt): Zuschläge einrechnen : aus → an »
//  et la règle de paie, elle, n'a pas bougé. Un témoin qui parle d'un fait
//  qui n'a pas eu lieu est pire que pas de témoin.
//
//  Le second bord de la même règle : le témoin vit dans le COMPOSANT, pas
//  dans le repository. `lohnRepository.konfigSetzen` (`repository.js:84`)
//  écrit `state:lohnkonfig` et applique le drapeau de module — sans une
//  ligne de journal. Toute autre porte qui l'appellerait (hook, import,
//  seed, écran futur) changerait la paie en silence : exactement la famille
//  « corrigé à UN endroit seulement » du n°96.
//
//  CE QUI EST MESURÉ. Le texte des deux sources, lu par `readFileSync`, et
//  l'euro que cette case déplace réellement — mesuré par la fonction pure
//  `lohnEinsatz`, pour que le poids du témoignage manquant soit chiffré et
//  non supposé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { lohnEinsatz, normLohnKonfig } from "../logic.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";

const lies = (p) => readFileSync(`${process.cwd()}/${p}`, "utf8");
const REPO = lies("src/modules/lohn/repository.js");
const SCREEN = lies("src/modules/lohn/components/LohnBereich.jsx");
const SCREEN_Z = SCREEN.split("\n");
const iJournal = SCREEN_Z.findIndex((z) => z.includes('journal("lohn-regel geaendert"'));
const iSchreiben = SCREEN_Z.findIndex((z) => z.includes("await kf.konfigSetzen(patch)"));

/** Un dimanche de nuit, Schicht ANNULÉE mais payée : le seul cas que la case
 *  « Ausfall (bezahlt): Zuschläge einrechnen » déplace (§2.7, n°233). */
const SD = normSd({
  mitarbeiter: [{ id: "ma-1", name: "T14-MA-B", vertrag: "vollzeit_168" }],
  loehne: { "ma-1": { std: 18 } },
});
const E = {
  id: "e-1", name: "T14-MA-B", date: "2026-08-23", von: "18:00", bis: "02:00",
  net: 480, funktion: "100 SI", baustelle: "BAU-001",
  status: "Ausfallschicht bezahlt", wirk: statusWirkung("Ausfallschicht bezahlt"),
};
const brutto = (an) => lohnEinsatz(SD, { nurBestaetigt: false, ausfallBezahltZuschlaege: an }, E, null).brutto;

describe("LOHNKERN · le témoin de la règle qui paie", () => {
  it("le socle du scénario tient : les deux lignes de l'écran existent", () => {
    expect(iJournal, "appel journal introuvable").toBeGreaterThan(-1);
    expect(iSchreiben, "appel konfigSetzen introuvable").toBeGreaterThan(-1);
  });

  it("SAIN · la case déplace un euro RÉEL — le témoin porte donc sur de l'argent", () => {
    expect(brutto(false)).toBeCloseTo(144, 2);   // Grundlohn nu (§2.7)
    expect(brutto(true)).toBeGreaterThan(brutto(false));
  });

  it("SAIN · `normLohnKonfig` ne laisse pas passer un régime d'arrondi inventé", () => {
    expect(normLohnKonfig({ rundung: "hundert" }).rundung).toBe("none");
    expect(normLohnKonfig({ zielStundenWoche: -5 }).zielStundenWoche).toBe(40);
  });

  // DÉFAUT — le témoin précède le fait et ne dépend pas de lui.
  it.fails("la trace de la règle s'écrit APRÈS l'écriture qui la rend vraie", () => {
    // Mesure : la ligne `journal(…)` est AVANT `await kf.konfigSetzen(patch)`.
    expect(iJournal).toBeGreaterThan(iSchreiben);
  });

  // DÉFAUT — rien ne retire la trace si l'écriture échoue.
  it.fails("l'écriture ratée de la règle ne laisse pas un témoignage debout", () => {
    const bloc = SCREEN_Z.slice(Math.max(0, iJournal - 4), iSchreiben + 2).join("\n");
    // Mesure : le bloc `setKonfig` ne contient ni `try` ni `catch` — une
    // exception de `konfigSetzen` remonte, le toast ne s'affiche pas, et
    // l'entrée « lohn-regel geaendert » reste dans le Verlauf.
    expect(/\btry\b/.test(bloc) && /\bcatch\b/.test(bloc)).toBe(true);
  });

  // DÉFAUT — le repository, seule porte commune, ne trace rien.
  it.fails("le repository qui écrit la règle de paie nomme un témoin", () => {
    // Mesure : `repository.js` ne contient aucune trace (journal / spur /
    // protokoll / verlauf). Le témoin du n°226 vit dans UN composant ; toute
    // autre porte qui appellerait `konfigSetzen` changerait la paie en silence.
    expect(/journal|protokoll|\bspur\b|verlauf/i.test(REPO)).toBe(true);
  });
});
