// ============================================================
//  HOTFIX7b (19.12.2026, relevé RECETTE) — deux restes du mot « Kopie » sur le chemin RÉEL (concept:v2_echte_daten_1217 AN) :
//   ① assistent.js : la question « investition » → « (angenommen, nichts gespeichert, Kosten nicht gemessen) », jamais « (Kopie, … »
//   ② echt.js : la Verstärkung fictive de P1 s'appelle « Verstärkung (angenommen) » — elle sort par le Vergleich réel
//      (personal/motor.js name(), fragen.js) : le relevé « Kopie » en MOT ENTIER est à 0 sur toute la sortie
//   ③ clé AUS : le texte d'hier, mot pour mot (« (Kopie, Kosten nicht gemessen) », « Verstärkung (Kopie) »)
//  DONNÉES INVENTÉES (le monde de _echtWelt.js).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { echtStand } from "./_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _appStandLeeren } from "../appStand.js";
import { V2_ASSISTENT, V2_ECHTE_DATEN } from "../schalter.js";
import { v2Antworten } from "../assistent.js";
import { echterVergleich, _laufLeeren } from "../echt.js";
import { alsProfil } from "./_rechte.js";
alsProfil("chefin");   // comme lot5 : le filtre de droits du profil courant (GF)

const KOPIE_WORT = /(^|[^\p{L}])Kopie(?![\p{L}])/u;
const karte = (echt) => schalterLeserSetzen(() => ({ [V2_ASSISTENT]: "an", ...(echt ? { [V2_ECHTE_DATEN]: "an" } : {}) }));
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _laufLeeren(); });
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const JETZT = new Date(Date.parse("2026-12-15T11:00:00Z"));
const welt = (s) => ({ data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: JETZT });
const investition = () => v2Antworten({ text: "Lohnt es sich, mehr Personal kaufen zu investieren?" }, welt(MITTWOCH_NEIN()));
const vergleich = () => echterVergleich(MITTWOCH_NEIN(), { heute: "2026-12-15" });

describe("① l'assistant, question « investition »", () => {
  it("clé AN : « angenommen, nichts gespeichert », sans le mot « Kopie »", () => {
    karte(true);
    const a = investition();
    expect(a.zeilen.filter((z) => !z.v1).at(-1).text).toBe("Mit Verstärkung je offenem Posten: Posten besetzt 9 von 10 → 10 von 10 (angenommen, nichts gespeichert, Kosten nicht gemessen)");
    expect(JSON.stringify(a)).not.toMatch(KOPIE_WORT);
  });
});

describe("② le Vergleich réel", () => {
  it("clé AN : la Verstärkung s'appelle « Verstärkung (angenommen) » ; 0 « Kopie » en mot entier", () => {
    karte(true);
    const t = JSON.stringify(vergleich());
    expect(t).not.toMatch(KOPIE_WORT);
  });
});

describe("③ clé AUS : le texte d'hier", () => {
  it("l'assistant dit « (Kopie, Kosten nicht gemessen) » comme hier", () => {
    karte(false);
    expect(investition().zeilen.filter((z) => !z.v1).at(-1).text).toBe("Mit Verstärkung je offenem Posten: Posten besetzt 9 von 10 → 10 von 10 (Kopie, Kosten nicht gemessen)");
  });
  it("le Vergleich d'hier portait le mot (preuve que ② mesure la bonne sortie)", () => {
    karte(false);
    expect(JSON.stringify(vergleich())).toMatch(KOPIE_WORT);
  });
  it("echt.js garde « Verstärkung (Kopie) » sous AUS (la ligne d'hier derrière la clé)", async () => {
    const { readFileSync } = await import("node:fs");
    const q = readFileSync(new URL("../echt.js", import.meta.url), "utf8");
    expect(q).toContain('anzeige: ohneKopieWort() ? "Verstärkung (angenommen)" : "Verstärkung (Kopie)"');
  });
});
