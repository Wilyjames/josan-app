// ============================================================
//  E4 · U4.1 — LA MATRICE DES DISTANCES, ET SON ÉTAT DE DONNÉE.
//
//  Contrat, verbatim :
//
//      « its own store: Startadresse(MA) x Baustelle, plus Baustelle x
//        Baustelle. background fill at the rate Nominatim tolerates
//        (1 call / 1100 ms, geoPause). »
//
//  Et le motif de l'étape : « without it, §11 §12 §17 print invented
//  numbers. »
//
//  ─────────────────────────────────────────────────────────────
//  LE NOMBRE INVENTÉ EXISTE DÉJÀ, ET IL EST DANS `lib/geo.js`.
//  `routeKm(a, b)` interroge OSRM ; quand l'appel échoue :
//
//      if (km == null) km = Math.round(hav(a, b) * 1.3 * 10) / 10;
//
//  …une distance à VOL D'OISEAU majorée de 30 %, rendue comme un nombre
//  ordinaire. À l'écran, « 47,3 km » mesuré sur route et « 47,3 km » deviné
//  s'écrivent des mêmes caractères — et le second sert à calculer un
//  remboursement de carburant.
//
//  Le repli n'est pas le défaut : il est raisonnable. Le défaut est qu'il ne
//  se DÉCLARE pas. C'est précisément l'échelle posée par U0.3 —
//  `gemessen | berechnet | geschaetzt | unbekannt` — et E4 est l'endroit où
//  elle sert enfin.
//  ─────────────────────────────────────────────────────────────
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  une case absente rend `unbekannt` et `km: null` — JAMAIS zéro.
//   F2  un kilométrage porte toujours sa `lage` ; sans valeur, `unbekannt`.
//   F3  Baustelle×Baustelle est SYMÉTRIQUE par décision déclarée : A→B et
//       B→A tombent sur la même case, donc un seul appel.
//   F4  MA×Baustelle n'est PAS symétrique — le trajet part du domicile.
//   F5  la clé porte les ADRESSES normalisées, pas des coordonnées : sinon
//       on ne peut pas l'invalider quand l'adresse change (U4.2).
//   F6  la file ne redemande pas ce qu'on sait déjà…
//   F7  …mais elle REDEMANDE ce qu'on a essayé sans savoir : « on n'a pas
//       su » n'est pas « on sait ».
//   F8  un Mitarbeiter sans adresse ne produit aucun trajet à calculer.
//   F9  le rythme est celui de `geoPause` — et la constante est vérifiée
//       contre `lib/geo.js`, pas seulement recopiée.
//   F10 la file n'a pas d'horloge cachée : l'appelant fournit le temps.
//   F11 `darfRanken` (U0.3) s'applique : une distance devinée ne départage
//       pas deux candidats.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  MATRIX_ART, GEO_PAUSE_MS, distanzSchluessel, distanzEintrag, matrixLesen,
  matrixSchreiben, fehlendeStrecken, darfGeoAufrufen, LAGE, darfRanken,
} from "../logic.js";
import { readFileSync } from "node:fs";

const DOM = "Beispielweg 7, 64546 Rodgau";
const BAU_A = "Hauptstr. 1, 64546 Rodgau";
const BAU_B = "Bahnhofstr. 9, 55116 Mainz";

describe("U4.1 — la matrice porte son état de donnée", () => {
  it("F1 · une case absente est `unbekannt`, JAMAIS zéro", () => {
    // Un zero voudrait dire « le chantier est a la porte » — et il se
    // multiplierait par un tarif kilometrique sans que personne ne le voie.
    const r = matrixLesen({}, { art: MATRIX_ART.MA_BAU, von: DOM, nach: BAU_A });
    expect(r.km, "surtout pas 0").toBe(null);
    expect(r.lage).toBe(LAGE.UNBEKANNT);
    // …y compris quand la matrice elle-meme est absente
    expect(matrixLesen(null, { art: MATRIX_ART.MA_BAU, von: DOM, nach: BAU_A }).km)
      .toBe(null);
  });

  it("F2 · un kilométrage porte toujours sa `lage`", () => {
    // C'est TOUT le sujet de l'etape : « 47,3 » mesure et « 47,3 » devine
    // s'ecrivent pareil. Seule la `lage` les separe.
    const mesure = distanzEintrag({ km: 47.3, lage: LAGE.BERECHNET, quelle: "osrm" });
    const devine = distanzEintrag({ km: 47.3, lage: LAGE.GESCHAETZT, quelle: "hav*1.3" });
    expect(mesure.km).toBe(devine.km);
    expect(mesure.lage).not.toBe(devine.lage);

    // sans valeur, il n'y a pas de `lage` a choisir
    expect(distanzEintrag({ km: null, lage: LAGE.BERECHNET }).lage).toBe(LAGE.UNBEKANNT);
    expect(distanzEintrag({}).km).toBe(null);
    // …et une `lage` omise ne se devine pas en « mesure »
    expect(distanzEintrag({ km: 12 }).lage).toBe(LAGE.UNBEKANNT);
  });

  it("F3 · Baustelle×Baustelle est symétrique — un seul appel pour deux sens", () => {
    // Decision DECLAREE : A→B et B→A different (sens uniques) de quelques
    // centaines de metres sur des trajets de dizaines de km. Trier la paire
    // divise par deux le nombre d'appels — et a 1 appel / 1100 ms, ca se
    // compte en heures.
    const ab = distanzSchluessel({ art: MATRIX_ART.BAU_BAU, von: BAU_A, nach: BAU_B });
    const ba = distanzSchluessel({ art: MATRIX_ART.BAU_BAU, von: BAU_B, nach: BAU_A });
    expect(ab).toBe(ba);

    const m = matrixSchreiben({}, { art: MATRIX_ART.BAU_BAU, von: BAU_A, nach: BAU_B },
      { km: 31.2, lage: LAGE.BERECHNET });
    expect(matrixLesen(m, { art: MATRIX_ART.BAU_BAU, von: BAU_B, nach: BAU_A }).km)
      .toBe(31.2);
  });

  it("F4 · MA×Baustelle n'est PAS symétrique — le trajet part du domicile", () => {
    const aller = distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: DOM, nach: BAU_A });
    const retour = distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: BAU_A, nach: DOM });
    expect(aller).not.toBe(retour);
  });

  it("F5 · la clé porte les adresses, pas des coordonnées", () => {
    // `routeKm` cache par `lat,lon` : un geocodage rate ou decale produit une
    // entree introuvable depuis l'adresse. La matrice doit se relire depuis ce
    // que l'HUMAIN a saisi, sinon U4.2 ne peut pas l'invalider.
    const k = distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: DOM, nach: BAU_A });
    expect(k).toContain("64546");
    expect(k).not.toMatch(/\d+\.\d{4},/);        // pas de lat,lon
    // meme adresse ecrite autrement = meme case
    expect(distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: "  BEISPIELWEG 7,  64546 RODGAU ", nach: BAU_A }))
      .toBe(k);
    // …et une cle a trou n'est pas une cle
    expect(distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: "", nach: BAU_A })).toBe("");
  });

  it("F6 · la file ne redemande pas ce qu'on sait déjà", () => {
    const ma = [{ id: "ma-anna", start: DOM }];
    const bau = [BAU_A, BAU_B];
    const vide = fehlendeStrecken({}, { mitarbeiter: ma, baustellen: bau });
    // 2 trajets domicile→chantier + 1 paire de chantiers
    expect(vide).toHaveLength(3);

    const m = matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: DOM, nach: BAU_A },
      { km: 3.1, lage: LAGE.BERECHNET });
    expect(fehlendeStrecken(m, { mitarbeiter: ma, baustellen: bau })).toHaveLength(2);
  });

  it("F7 · elle REDEMANDE ce qu'on a essayé sans savoir", () => {
    // « on a essaye et on n'a pas su » n'est pas « on sait ». Sans ca, un
    // echec reseau ponctuel gelerait la case pour toujours.
    const m = matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: DOM, nach: BAU_A },
      { km: null, lage: LAGE.UNBEKANNT });
    const offen = fehlendeStrecken(m, { mitarbeiter: [{ start: DOM }], baustellen: [BAU_A] });
    expect(offen, "une case unbekannt revient dans la file").toHaveLength(1);
  });

  it("F8 · un Mitarbeiter sans adresse ne produit aucun trajet", () => {
    // On ne fabrique pas un trajet depuis une adresse qu'on n'a pas — ce
    // serait geocoder du vide et ranger le resultat quelque part.
    const offen = fehlendeStrecken({}, {
      mitarbeiter: [{ id: "x" }, { id: "y", start: "" }],
      baustellen: [BAU_A],
    });
    expect(offen).toHaveLength(0);
  });

  it("F9 · le rythme est bien celui de `geoPause` — vérifié, pas recopié", () => {
    // Une constante recopiee derive en silence. On la relit a la source.
    const src = readFileSync("src/lib/geo.js", "utf8");
    const m = src.match(/GEO_LAST\s*\+\s*(\d+)\s*-\s*Date\.now\(\)/);
    expect(m, "geoPause doit rester lisible depuis lib/geo.js").toBeTruthy();
    expect(Number(m[1]), "GEO_PAUSE_MS a derive de lib/geo.js").toBe(GEO_PAUSE_MS);
    expect(GEO_PAUSE_MS).toBe(1100);
  });

  it("F10 · la file n'a pas d'horloge cachée", () => {
    // Une file qui tient sa propre horloge ne se teste pas, et se met a
    // tourner toute seule quand l'ecran se ferme.
    expect(darfGeoAufrufen({ letzterAufruf: 0, jetzt: 5000 }).darf).toBe(true);
    const t = darfGeoAufrufen({ letzterAufruf: 10_000, jetzt: 10_400 });
    expect(t.darf).toBe(false);
    expect(t.wartenMs).toBe(700);
    expect(darfGeoAufrufen({ letzterAufruf: 10_000, jetzt: 11_100 }).darf).toBe(true);
    // appel nu : on n'invente pas un « maintenant »
    expect(darfGeoAufrufen().darf).toBe(false);
  });

  it("F11 · une distance devinée ne départage pas deux candidats", () => {
    // `darfRanken` (U0.3) : gemessen et berechnet peuvent trancher,
    // geschaetzt et unbekannt non. Le repli `hav * 1.3` est `geschaetzt`.
    expect(darfRanken(LAGE.BERECHNET)).toBe(true);
    expect(darfRanken(LAGE.GESCHAETZT), "hav*1.3 ne classe personne").toBe(false);
    expect(darfRanken(LAGE.UNBEKANNT)).toBe(false);

    const devine = matrixLesen(
      matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: DOM, nach: BAU_B },
        { km: 61.4, lage: LAGE.GESCHAETZT, quelle: "hav*1.3" }),
      { art: MATRIX_ART.MA_BAU, von: DOM, nach: BAU_B });
    expect(devine.km).toBe(61.4);
    expect(darfRanken(devine.lage), "le chiffre s'affiche, il ne tranche pas")
      .toBe(false);
  });
});
