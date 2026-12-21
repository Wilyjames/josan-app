// ============================================================
//  BANC U4.3 — « LE COCKPIT NE LIT QUE LA MATRICE, ET IL NE GÉOCODE JAMAIS »
//
//  CE QU'IL VERROUILLE, ET POURQUOI
//
//  Contrat, mot pour mot : « a missing cell is unbekannt, NEVER zero, NEVER
//  "wird berechnet" turned into a number. the cockpit reads ONLY the matrix
//  — it never geocodes during planning. »
//
//  Trois familles, pas trois exemples :
//
//  ① UN TROU N'EST JAMAIS UN NOMBRE. Ni 0, ni un repli silencieux. Et il y a
//     TROIS raisons distinctes de ne pas savoir — adresse absente (ne se
//     répare qu'à la main), case en file (se répare seule), case devinée (il
//     y a un nombre, mais il ne départage personne). Les confondre est
//     l'erreur que cette unité existe pour empêcher.
//
//  ② UNE DISTANCE DEVINÉE S'AFFICHE, ELLE NE DÉPARTAGE PAS (§F11 du konzept).
//     `lib/geo.js:routeKm` rend `hav × 1.3` quand OSRM échoue, sans le dire.
//     Le banc vérifie que la matrice, elle, le dit — et que `rankfaehig`
//     tombe à `false`.
//
//  ③ ZÉRO RÉSEAU PENDANT LA PLANIFICATION (risque n°11 du registre §8). La
//     garde anti-écho de `storage.js` existe parce que des relectures
//     pendant la frappe effaçaient les caractères tapés. Un kilométrage qui
//     part chercher le réseau au moment d'un glisser-déposer, c'est la même
//     panne à 1100 ms.
//
//  SOURCE DES CAS : le konzept (§8 n°11, §17, F11) et le contrat E4/U4.3 —
//  aucun cas n'est recopié de l'implémentation. Un banc écrit d'après le
//  code ne prouve que la constance de l'erreur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  LAGE, darfRanken,
  MATRIX_ART, matrixSchreiben,
  DISTANZ_QUELLE, DISTANZ_GRUND, distanzLage,
  planungsDistanz, distanzAnzeige, streckenSumme,
  planungsKontext, befund, befundAnsicht, HINWEIS, EBENE,
} from "../logic.js";

/** Le code SEUL, commentaires retirés.
 *
 *  Une garde qui grep du source doit regarder ce qui est FAIT, jamais ce qui
 *  est DIT. Deux bancs de cette campagne sont déjà tombés sur le texte qui
 *  documentait la règle qu'ils gardaient : en U3.2 un grep du mot « klick »
 *  tombait sur la chaîne « nicht angeklickt » qui énonce la doctrine ; ici
 *  F14 tombait sur le commentaire de U4.1 qui documente `routeKm(a, b)`.
 *
 *  Le motif est le même que celui de mes deux erreurs de justification : on
 *  croit avoir vérifié parce qu'on a lu. */
const ohneKommentare = (t) => String(t)
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

const HAUS = "Hauptstr. 1, 60311 Frankfurt";
const BAU = "T4 Baustelle, 65760 Eschborn";

const mitEintrag = (km, quelle) => matrixSchreiben({},
  { art: MATRIX_ART.MA_BAU, von: HAUS, nach: BAU },
  { km, lage: distanzLage(quelle), quelle });

describe("U4.3 — un trou n'est jamais un nombre", () => {
  it("F1 · case absente : km null, unbekannt — et surtout PAS zéro", () => {
    const d = planungsDistanz({}, { art: MATRIX_ART.MA_BAU, von: HAUS, nach: BAU });
    expect(d.km).toBeNull();
    expect(d.km).not.toBe(0);            // le piege nomme par le contrat
    expect(d.lage).toBe(LAGE.UNBEKANNT);
    expect(d.bekannt).toBe(false);
  });

  it("F2 · les trois raisons de ne pas savoir ne se confondent pas", () => {
    // adresse absente : ne se resoudra PAS toute seule -> travail humain
    const sansAdresse = planungsDistanz({}, { art: MATRIX_ART.MA_BAU, von: "", nach: BAU });
    expect(sansAdresse.grund).toBe(DISTANZ_GRUND.ADRESSE_FEHLT);
    // case en file : se resoudra toute seule -> rien a faire, ne pas s'y fier
    const enFile = planungsDistanz({}, { art: MATRIX_ART.MA_BAU, von: HAUS, nach: BAU });
    expect(enFile.grund).toBe(DISTANZ_GRUND.NICHT_BERECHNET);
    expect(sansAdresse.grund).not.toBe(enFile.grund);
    // le chantier manquant est le meme cas que l'adresse manquante
    expect(planungsDistanz({}, { art: MATRIX_ART.MA_BAU, von: HAUS, nach: "" }).grund)
      .toBe(DISTANZ_GRUND.ADRESSE_FEHLT);
  });

  it("F3 · « wird berechnet » reste un TEXTE : il ne porte jamais de nombre", () => {
    for (const kr of [{ von: "", nach: BAU }, { von: HAUS, nach: BAU }]) {
      const a = distanzAnzeige(planungsDistanz({}, { art: MATRIX_ART.MA_BAU, ...kr }));
      expect(a.zahl).toBeNull();
      expect(typeof a.text).toBe("string");
      expect(a.text.length).toBeGreaterThan(0);
      expect(a.text).not.toMatch(/\d/);   // aucun chiffre dans un motif d'ignorance
    }
  });
});

describe("U4.3 — une distance devinée s'affiche, elle ne départage pas", () => {
  it("F4 · les trois voies d'entrée se rangent sur l'échelle de U0.3", () => {
    expect(distanzLage(DISTANZ_QUELLE.ROUTE)).toBe(LAGE.GEMESSEN);
    expect(distanzLage(DISTANZ_QUELLE.MANUELL)).toBe(LAGE.BERECHNET);
    expect(distanzLage(DISTANZ_QUELLE.LUFTLINIE)).toBe(LAGE.GESCHAETZT);
    // une source inconnue ne se promeut pas toute seule
    expect(distanzLage("osrm-v2")).toBe(LAGE.UNBEKANNT);
    expect(distanzLage(undefined)).toBe(LAGE.UNBEKANNT);
  });

  it("F5 · le repli `hav × 1.3` de routeKm ne peut pas classer un candidat", () => {
    const devine = planungsDistanz(mitEintrag(47.3, DISTANZ_QUELLE.LUFTLINIE),
      { art: MATRIX_ART.MA_BAU, von: HAUS, nach: BAU });
    const releve = planungsDistanz(mitEintrag(47.3, DISTANZ_QUELLE.ROUTE),
      { art: MATRIX_ART.MA_BAU, von: HAUS, nach: BAU });
    // MEME nombre, statut OPPOSE : c'est tout le defaut, en une assertion
    expect(devine.km).toBe(releve.km);
    expect(devine.rankfaehig).toBe(false);
    expect(releve.rankfaehig).toBe(true);
    expect(devine.rankfaehig).toBe(darfRanken(devine.lage));   // une seule regle
  });

  it("F6 · et les deux ne s'écrivent pas des mêmes caractères à l'écran", () => {
    const devine = distanzAnzeige(planungsDistanz(mitEintrag(47.3, DISTANZ_QUELLE.LUFTLINIE),
      { art: MATRIX_ART.MA_BAU, von: HAUS, nach: BAU }));
    const releve = distanzAnzeige(planungsDistanz(mitEintrag(47.3, DISTANZ_QUELLE.ROUTE),
      { art: MATRIX_ART.MA_BAU, von: HAUS, nach: BAU }));
    expect(devine.geschaetzt).toBe(true);
    expect(releve.geschaetzt).toBe(false);
    expect(devine.text).not.toBe(releve.text);
  });

  it("F7 · un cumul qui contient un trou LE DIT, et ne se compare pas", () => {
    const s = streckenSumme([
      { name: "A", km: 40, lage: LAGE.GEMESSEN },
      { name: "B", km: null, grund: DISTANZ_GRUND.NICHT_BERECHNET },
    ]);
    expect(s.betrag).toBe(40);            // pas 40 presente comme un total
    expect(s.vollstaendig).toBe(false);
    expect(s.vergleichbar).toBe(false);
    expect(s.fehlend.map((f) => f.name)).toEqual(["B"]);
    // et un cumul entierement devine s'additionne mais ne departage pas
    const g = streckenSumme([{ name: "A", km: 40, lage: LAGE.GESCHAETZT }]);
    expect(g.betrag).toBe(40);
    expect(g.vergleichbar).toBe(false);
  });
});

describe("U4.3 — le tiroir lit la matrice, et RIEN d'autre", () => {
  const ma = { id: "m1", name: "Ali Yilmaz", start: HAUS };
  const kontextMit = (distanzMatrix) => planungsKontext({
    stammdaten: { mitarbeiter: [ma] }, distanzMatrix,
  });
  const entwurf = {
    datum: new Date("2026-08-19"), tag: 2, baustelle: BAU,
    posten: [{ ma, funktion: "Monteur" }],
  };

  it("F8 · matrice câblée et vide : le tiroir DIT le trou au lieu de l'inventer", () => {
    const b = befund(kontextMit({}), entwurf);
    const it0 = b.d.find((x) => x.code === HINWEIS.KEINE_ENTFERNUNG);
    expect(it0).toBeTruthy();
    expect(it0.ebene).toBe(EBENE.D);       // Datenlage, pas avertissement
    expect(it0.wert).toBeNull();           // jamais rempli par un zero
    expect(it0.zahl).toBe(1);
    expect(it0.fix).toBeTruthy();          // un constat sans reparation est une plainte
    expect(b.erlaubt).toBe(true);          // la Datenlage ne bloque JAMAIS
  });

  it("F9 · matrice non câblée : le cockpit ne parle pas de ce qu'on ne lui a pas donné", () => {
    expect(befund(kontextMit(undefined), entwurf).d
      .some((x) => x.code === HINWEIS.KEINE_ENTFERNUNG)).toBe(false);
  });

  it("F10 · case connue : plus de constat — le trou se referme par le FAIT", () => {
    const b = befund(kontextMit(mitEintrag(47.3, DISTANZ_QUELLE.ROUTE)), entwurf);
    expect(b.d.some((x) => x.code === HINWEIS.KEINE_ENTFERNUNG)).toBe(false);
  });

  it("F11 · sans adresse : UN seul constat, pas deux pour le même manque", () => {
    const sans = { id: "m2", name: "Bea Kurz", start: "" };
    const b = befund(planungsKontext({ stammdaten: { mitarbeiter: [sans] }, distanzMatrix: {} }),
      { ...entwurf, posten: [{ ma: sans, funktion: "Monteur" }] });
    expect(b.d.filter((x) => x.code === HINWEIS.KEINE_ADRESSE)).toHaveLength(1);
    expect(b.d.some((x) => x.code === HINWEIS.KEINE_ENTFERNUNG)).toBe(false);
  });

  it("F12 · six hommes sans trajet font UNE ligne portant 6, pas six lignes", () => {
    const equipe = [1, 2, 3, 4, 5, 6].map((i) =>
      ({ id: `m${i}`, name: `Mann ${i}`, start: `Weg ${i}, 60311 Frankfurt` }));
    const b = befund(planungsKontext({ stammdaten: { mitarbeiter: equipe }, distanzMatrix: {} }),
      { ...entwurf, posten: equipe.map((m) => ({ ma: m, funktion: "Monteur" })) });
    const lignes = b.d.filter((x) => x.code === HINWEIS.KEINE_ENTFERNUNG);
    expect(lignes).toHaveLength(1);
    expect(lignes[0].zahl).toBe(6);
    // et le compte survit a la mise en forme : le tiroir doit pouvoir l'ecrire
    const sekt = befundAnsicht(b).find((s) => s.ebene === EBENE.D);
    expect(sekt.zeilen.flatMap((z) => z.punkte)
      .find((p) => p.code === HINWEIS.KEINE_ENTFERNUNG).zahl).toBe(6);
  });

  it("F13 · le contexte est une VALEUR : rien dedans ne peut partir lire le réseau", () => {
    const k = kontextMit({ "dist:ma_bau:x:y": { km: 5, lage: LAGE.GEMESSEN } });
    expect(Object.isFrozen(k)).toBe(true);
    for (const v of Object.values(k)) expect(typeof v).not.toBe("function");
    expect(typeof k.distanzMatrix.then).toBe("undefined");   // pas une promesse
  });
});

describe("U4.3 — la garde structurelle : zéro réseau dans le module", () => {
  // Le risque n°11 ne se voit PAS au banc fonctionnel : un appel reseau
  // rendrait les memes valeurs, en plus lent. On verifie donc la SOURCE.
  // Cette assertion vient du konzept (« le tiroir ne lit jamais le reseau
  // pendant qu'on planifie »), pas de l'implementation.
  const src = readFileSync(fileURLToPath(new URL("../logic.js", import.meta.url)), "utf8");

  // CE QUE CE BANC A CORRIGÉ SUR LUI-MÊME, ET POURQUOI ÇA COMPTE.
  // Écrit d'abord « le module n'importe RIEN de lib/geo.js », il est sorti
  // rouge — et il avait tort. `naehe`/`NAEHE_BONUS` sont une heuristique PLZ
  // purement synchrone, c'est le seul chemin du scoring de proximité, et il
  // est DÉJÀ conforme. L'invariant du konzept n'est pas « pas d'import de
  // geo.js », c'est « ZÉRO RÉSEAU pendant qu'on planifie ».
  // D'où la forme juste : une liste blanche de ce qui est sans réseau. Le
  // jour où quelqu'un ajoutera `routeKm` ou `geocode` à cette ligne d'import,
  // ce banc devient rouge — c'est exactement la porte qu'il garde.
  const OHNE_NETZ = ["naehe", "NAEHE_BONUS", "plzVon", "ortVon"];

  it("F14 · de lib/geo.js, le module n'importe que ce qui ne touche pas le réseau", () => {
    const zeilen = [...src.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*lib\/geo(?:Naehe)?\.js["']/g)];   // T40 B : geoNaehe.js = la proximité seule
    const namen = zeilen.flatMap((m) => m[1].split(",").map((s) => s.trim()).filter(Boolean));
    expect(namen.length).toBeGreaterThan(0);      // sinon l'assertion ne garde rien
    for (const n of namen) expect(OHNE_NETZ).toContain(n);

    // …et aucun APPEL aux primitives asynchrones, meme importees autrement.
    //
    // CORRECTION : cette assertion grepait le fichier ENTIER. Elle est tombee
    // sur le commentaire de U4.1 qui DOCUMENTE `routeKm(a, b)` — le texte qui
    // decrit le defaut declenchait la garde contre le defaut. Meme piege
    // qu'en U3.2, ou un grep du mot « klick » tombait sur la chaine
    // « nicht angeklickt » qui enonce la doctrine.
    //
    // Un grep sur du code confond CE QUI EST DIT avec CE QUI EST FAIT. F15
    // le savait deja (« hors commentaires ») ; F14 ne l'appliquait pas.
    for (const f of ["geocode", "routeKm", "distanceKm", "adressePruefen", "geoPause"])
      expect(ohneKommentare(src), `${f} appele dans le module`)
        .not.toMatch(new RegExp(`\\b${f}\\s*\\(`));
  });

  it("F15 · ni réseau, ni horloge, ni stockage — hors commentaires", () => {
    const code = ohneKommentare(src);
    expect(code).not.toMatch(/\bfetch\s*\(/);
    expect(code).not.toMatch(/\bXMLHttpRequest\b/);
    expect(code).not.toMatch(/\bsetTimeout\s*\(/);   // une file a horloge cachee
    expect(code).not.toMatch(/\bsGet\s*\(|\bsSet\s*\(/);
    expect(code).not.toMatch(/\blocalStorage\b/);
  });
});
