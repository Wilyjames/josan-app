// ============================================================
//  02.10.2026 — WORTLAUT 341 : CE QU'UN HOMME RELÈVE À L'ÉCRAN S'ENREGISTRE.
//
//  La question était restée ouverte le 02.10 au matin, et Proprietaire a répondu
//  « oui » : le relevé fait par « Entfernung berechnen » ne vivait que dans
//  l'état du composant, donc le veilleur d'arrière-plan — qui ne lit que des
//  magasins — ne le voyait JAMAIS. Un homme lisait 78 km sur un dossier que
//  la Prüfung automatique tenait pour « nicht beurteilbar », et refaisait le
//  même clic le lendemain.
//
//  CE BANC TIENT LES DEUX ÉTAGES.
//
//  UNIT — la source se dit. `holenMitQuelle` rend `route` quand OSRM répond
//  et `luftlinie` quand il retombe sur la ligne droite. C'est toute la
//  différence avec `distanceKm`, qui rend les deux par le même `return` : la
//  matrice recevrait des cases `gemessen` dont une partie serait devinée, et
//  le mensonge serait entré par la porte d'ÉCRITURE.
//
//  KETTE — le relevé traverse VRAIMENT la porte du dépôt, et le tour suivant
//  le lit. Entre les deux, personne ne vérifiait que la case écrite est celle
//  que la Prüfung relit : c'est le trou classique de cette maison, deux
//  morceaux verts et la jointure muette.
//
//  ET LA RÈGLE DE LA MAISON TIENT DES DEUX CÔTÉS : une estimation s'affiche,
//  s'enregistre, et NE DÉCIDE PAS (`darfRanken`). Sans cela l'écran jugerait
//  sur une ligne droite que le tour refuse, et les deux se contrediraient sur
//  le même dossier — ce que cette clause vient précisément fermer.
//
//  CE QU'IL NE PROUVE PAS : il n'y a ici ni navigateur ni réseau. Le geste de
//  l'écran est rejoué par ses portes, pas par un clic. Un banc n'est pas un
//  navigateur.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »), adresses du
//  semis de la maison.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { distanzRepository } from "../../einsatzsteuerung/repository.js";
import { MATRIX_ART, DISTANZ_QUELLE, DISTANZ_LAGE, planungsDistanz, darfRanken }
  from "../../einsatzsteuerung/logic.js";
import { faelleAusPlan } from "../pruefung.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const START = "Kaiserstr. 30, 67655 Kaiserslautern";
const ZIEL = "Bahnhofstraße 1, 55232 Alzey";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// Ce banc remplace `fetch` pour jouer OSRM muet ou bavard. Il le REND :
// un banc qui laisse une doublure derriere lui fait rougir le suivant, et
// personne ne cherche la cause dans le fichier d a cote.
const ECHTES_FETCH = globalThis.fetch;
afterEach(() => { globalThis.fetch = ECHTES_FETCH; });

// ------------------------------------------------------------
//  ① UNIT — LA SOURCE SE DIT, ET ELLE N'EST PAS DEVINÉE.
// ------------------------------------------------------------
describe("Un relevé porte sa source", () => {
  const point = { lat: 49.44, lon: 7.77 };

  it("OSRM répond : la source est « route », donc elle a le droit de décider", async () => {
    vi.resetModules();
    vi.doMock("../../../lib/geo.js", () => ({
      geocode: async () => point,
      geocodeMitGrund: async () => ({ punkt: point, grund: null, beantwortet: true }),   // F12d (M1.c-einsatz)
      hav: () => 100,
    }));
    globalThis.fetch = async () => ({ json: async () => ({ routes: [{ distance: 72500 }] }) });
    const { holenMitQuelle } = await import("../../einsatzsteuerung/strecke-holen.js");
    const r = await holenMitQuelle({ von: START, nach: ZIEL });
    expect(r.km).toBe(72.5);
    expect(r.quelle).toBe(DISTANZ_QUELLE.ROUTE);
    expect(darfRanken(r.lage)).toBe(true);
    vi.doUnmock("../../../lib/geo.js");
  });

  it("OSRM muet : la source est « luftlinie », et elle NE décide PAS", async () => {
    vi.resetModules();
    vi.doMock("../../../lib/geo.js", () => ({
      geocode: async () => point,
      geocodeMitGrund: async () => ({ punkt: point, grund: null, beantwortet: true }),   // F12d (M1.c-einsatz)
      hav: () => 100,
    }));
    globalThis.fetch = async () => { throw new Error("OSRM stumm"); };
    const { holenMitQuelle } = await import("../../einsatzsteuerung/strecke-holen.js");
    const r = await holenMitQuelle({ von: START, nach: ZIEL });
    expect(r.km).toBe(130);               // 100 × 1,3
    expect(r.quelle).toBe(DISTANZ_QUELLE.LUFTLINIE);
    expect(darfRanken(r.lage), "une devinette ne classe personne").toBe(false);
    vi.doUnmock("../../../lib/geo.js");
  });

  it("une adresse introuvable rend `null` et DIT laquelle — jamais un zéro", async () => {
    vi.resetModules();
    vi.doMock("../../../lib/geo.js", () => ({ geocode: async () => null, geocodeMitGrund: async () => ({ punkt: null, grund: null, beantwortet: true }), hav: () => 0 }));
    const { holenMitQuelle } = await import("../../einsatzsteuerung/strecke-holen.js");
    const r = await holenMitQuelle({ von: START, nach: ZIEL });
    expect(r.km).toBe(null);
    expect(r.km).not.toBe(0);
    expect(r.grund).toMatch(/Startadresse/);
    vi.doUnmock("../../../lib/geo.js");
  });
});

// ------------------------------------------------------------
//  ② KETTE — LA PORTE ÉCRIT, ET LE TOUR SUIVANT LIT.
// ------------------------------------------------------------
const PLAN = [{
  tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
  blocks: [{
    addr: ZIEL,
    titles: { 0: "Musterstadt", 1: "Musterstadt", 2: "Musterstadt",
      3: "Musterstadt", 4: "Musterstadt" },
    days: { 0: { uhrzeit: "07:00-16:00" }, 1: { uhrzeit: "07:00-16:00" },
      2: { uhrzeit: "07:00-16:00" }, 3: { uhrzeit: "07:00-16:00" },
      4: { uhrzeit: "07:00-16:00" } },
    pers: [{ perDay: { 0: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 1: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" },
      2: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 3: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" },
      4: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" } } }],
  }],
}];

/** Le monde du tour, avec la matrice RELUE du magasin — jamais un fixture de
 *  matrice écrit à la main : c'est justement la jointure qu'on éprouve. */
const monde = async (gemessen = null) => ({
  weeks: PLAN, mitarbeiter: [{ id: "m1", name: "Anton Muster", start: START }],
  baustellenAdr: {}, unterkuenfte: [], zuordnungen: [], kandidaten: [],
  tankAnfragen: [], distanzMatrix: await distanzRepository.lesen(),
  gemessen, heute: "2026-09-28",
});

/** Ce que fait le bouton de l'écran, par ses portes. */
const schirmGeste = (km, quelle) => distanzRepository.setzen(
  { art: MATRIX_ART.MA_BAU, von: START, nach: ZIEL },
  { km, quelle, lage: DISTANZ_LAGE[quelle], am: "2026-09-28" },
  "Anna Muster", { grund: "Am Unterkunft-Schirm berechnet" });

describe("Le relevé traverse la porte et le tour le lit", () => {
  it("AVANT le relevé, le tour ne sait rien — et il le dit", async () => {
    const [f] = faelleAusPlan(await monde());
    expect(f.routeKm, "non mesuré n'est pas zéro").toBe(null);
  });

  it("APRÈS le relevé, le MÊME tour lit les 72,5 km, sans rien d'autre", async () => {
    await schirmGeste(72.5, DISTANZ_QUELLE.ROUTE);
    const [f] = faelleAusPlan(await monde());
    expect(f.routeKm).toBe(72.5);
  });

  it("la case porte sa SOURCE, son AUTEUR et son JOUR", async () => {
    await schirmGeste(72.5, DISTANZ_QUELLE.ROUTE);
    const matrix = await distanzRepository.lesen();
    const d = planungsDistanz(matrix, { art: MATRIX_ART.MA_BAU, von: START, nach: ZIEL });
    expect(d.km).toBe(72.5);
    expect(d.quelle).toBe(DISTANZ_QUELLE.ROUTE);
    expect(d.rankfaehig).toBe(true);
    expect(d.am).toBe("2026-09-28");
    // L'auteur et le motif vivent au Verlauf, comme pour une correction de km.
    const v = (await verlaufListe()).filter((x) => x.aktion === "distanz_gesetzt");
    expect(v).toHaveLength(1);
    expect(v[0].akteur).toBe("Anna Muster");
    expect(v[0].grund).toBe("Am Unterkunft-Schirm berechnet");
  });

  it("UNE ESTIMATION s'enregistre, s'affiche, et NE DÉCIDE PAS", async () => {
    await schirmGeste(130, DISTANZ_QUELLE.LUFTLINIE);
    const matrix = await distanzRepository.lesen();
    const d = planungsDistanz(matrix, { art: MATRIX_ART.MA_BAU, von: START, nach: ZIEL });
    expect(d.km, "elle est bien là, et visible").toBe(130);
    expect(d.rankfaehig).toBe(false);
    // …et le tour ne s'en sert pas pour juger.
    const [f] = faelleAusPlan(await monde());
    expect(f.routeKm).toBe(null);
  });

  it("LE RELEVÉ LOCAL SUIT LA MÊME RÈGLE QUE LA MATRICE", async () => {
    // L'écran garde une copie immédiate du relevé. Elle passait devant tout,
    // sans qu'on regarde d'où elle venait : l'écran jugeait alors sur une
    // ligne droite que le tour refusait.
    const cle = "Musterstadt\u0000Anton Muster";
    const [parRoute] = faelleAusPlan(await monde({
      [cle]: { km: 72.5, quelle: DISTANZ_QUELLE.ROUTE,
        lage: DISTANZ_LAGE[DISTANZ_QUELLE.ROUTE] } }));
    expect(parRoute.routeKm).toBe(72.5);

    const [parLuft] = faelleAusPlan(await monde({
      [cle]: { km: 130, quelle: DISTANZ_QUELLE.LUFTLINIE,
        lage: DISTANZ_LAGE[DISTANZ_QUELLE.LUFTLINIE] } }));
    expect(parLuft.routeKm, "l'écran et le tour disent la même chose").toBe(null);

    // Et une mesure SANS source déclarée ne se promeut pas toute seule.
    const [sansQuelle] = faelleAusPlan(await monde({ [cle]: { km: 99 } }));
    expect(sansQuelle.routeKm).toBe(null);
  });

  it("DEUX FOIS LE MÊME RELEVÉ n'écrit qu'une fois au Verlauf", async () => {
    await schirmGeste(72.5, DISTANZ_QUELLE.ROUTE);
    await schirmGeste(72.5, DISTANZ_QUELLE.ROUTE);
    const v = (await verlaufListe()).filter((x) => x.aktion === "distanz_gesetzt");
    expect(v, "la porte refuse le doublon, sinon on croirait à deux corrections")
      .toHaveLength(1);
  });
});
