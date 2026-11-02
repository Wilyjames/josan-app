// ============================================================
//  16.08 · TEST 15 · DÉFAUT n°175 — LE NOM DU CHANTIER ÉTAIT ENVOYÉ AU
//  GÉOCODEUR, ET IL RÉPONDAIT.
//
//  Joué en production, écran Unterkunft › 🏠 Unterkünfte, bouton
//  « 🌍 km berechnen » sur P-TEST49-Unterkunft (Bahnhofstr. 12, 67346
//  Speyer), chantier « T12-C » :
//
//      🌍 482.8 km
//
//  Or `stammdaten.baustellenAdr` est VIDE en production et T12-C n'a
//  AUCUNE adresse. Le seul intrant possible était donc la chaîne « T12-C ».
//  482,8 km, c'est à peu près Speyer→Hannover : le géocodeur a rendu un
//  point pour un code de chantier, l'app en a fait une distance, et l'a
//  écrite comme un fait — icône comprise, sans la moindre réserve. Cette
//  distance nourrit « qui a besoin d'un lit », puis les coûts.
//
//  CAUSE, famille (i) — une porte de trop, à l'envers : le repli
//  `baustellenAdr[b] || b` transforme « je n'ai pas l'adresse » en « prends
//  ça à la place ». Le manque était une information ; la devinette l'a
//  détruite.
//
//  ⚠ CE QUE CE BANC DOIT SURTOUT EMPÊCHER — LA RÉCIDIVE.
//  Cette famille a DÉJÀ été nommée le 09.08 (4b101e5, « Un nom de chantier
//  n'est pas une adresse », −3 843,4 km / 588,04 € inventés). Le correctif
//  d'alors n'a touché que `fahrgemeinschaft/logic.js` et son banc. Il
//  reposait sur une promesse écrite en toutes lettres dans son commentaire :
//  « sans adresse, `dist` rend `null` partout ». Son banc a mis cette
//  promesse dans un `dist` de test « comme un géocodeur honnête ».
//
//  L'appelant, lui, ne l'a jamais tenue : FgVorschlaege géocodait
//  `baustellenAdr[gewaehlt] || gewaehlt` — donc le NOM — rangeait le faux
//  point dans `koords`, et son `dist` rendait alors un vrai nombre. Le banc
//  vert de 09.08 prouvait la logique en supposant le voisin honnête ; le
//  voisin ne l'était pas. Les 588 € étaient ré-atteignables ce soir.
//
//  D'où le second étage ci-dessous : il ne simule que l'ENTRÉE-SORTIE (le
//  géocodeur, généreux comme le vrai — le repli Photon n'a même pas de
//  filtre pays) et rejoue la vraie chaîne de l'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { baustellenAdresse } from "../lib/baustellen-adresse.js";
import { bedarfJeBaustelle, maBedarfStufe } from "../modules/unterkunft/logic.js";
import { fgAnalyse } from "../modules/fahrgemeinschaft/logic.js";

const DA = "Bismarckstr. 5, 64293 Darmstadt";
const WEI = "Hauptstr. 10, 64331 Weiterstadt";
const FFM = "Mainzer Landstr. 1, 60311 Frankfurt";
const NAME = "T12-C";                       // un code de chantier, pas un lieu

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le seul point de passage autorisé.
// ------------------------------------------------------------
describe("n°175 · UNIT — l'adresse d'un chantier, ou rien", () => {
  it("① l'adresse enregistrée est rendue", () => {
    expect(baustellenAdresse({ [NAME]: FFM }, NAME)).toBe(FFM);
  });

  it("② ⭐ sans adresse, on rend \"\" — JAMAIS le nom", () => {
    expect(baustellenAdresse({}, NAME)).toBe("");
    expect(baustellenAdresse({ "Andere Baustelle": FFM }, NAME)).toBe("");
    expect(baustellenAdresse(null, NAME)).toBe("");
    expect(baustellenAdresse({ [NAME]: "" }, NAME)).toBe("");
    expect(baustellenAdresse({ [NAME]: "   " }, NAME),
      "trois espaces ne sont pas une adresse").toBe("");
  });

  it("③ une valeur qui n'est pas du texte ne devient pas une adresse", () => {
    expect(baustellenAdresse({ [NAME]: { strasse: FFM } }, NAME)).toBe("");
    expect(baustellenAdresse({ [NAME]: 42 }, NAME)).toBe("");
  });

  it("④ le carnet n'est pas fouillé pour un chantier vide", () => {
    expect(baustellenAdresse({ "": FFM }, "")).toBe("");
  });
});

// ------------------------------------------------------------
//  ÉTAGE 1bis — les quatre portes, dans le code source.
//  Le repli était RECOPIÉ d'un fichier à l'autre ; c'est ainsi qu'il a
//  survécu à sa propre réparation. On garde la porte fermée partout.
// ------------------------------------------------------------
describe("n°175 · UNIT — le repli ne revient nulle part", () => {
  const PORTEN = [
    ["src/modules/unterkunft/components/UnterkunftHaeuser.jsx", /\|\|\s*baustelle\b/],
    ["src/modules/unterkunft/components/UnterkunftZuordnungen.jsx", /baustellenAdr\[\s*b\s*\]\s*\|\|/],
    ["src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx", /baustellenAdr\[[^\]]*\]\s*\|\|/],
  ];
  for (const [datei, muster] of PORTEN) {
    it(`⑤ ${datei.split("/").pop()} ne comble plus le manque par le nom`, () => {
      const src = readFileSync(new URL(`../../${datei}`, import.meta.url), "utf8")
        .split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
      expect(muster.test(src),
        "le repli `|| <nom du chantier>` est de retour — relire n°175").toBe(false);
      expect(src.includes("baustellenAdresse("),
        "ce fichier doit passer par le point unique").toBe(true);
    });
  }

  it("⑥ ⭐ le bouton « km berechnen » REFUSE avant d'appeler le géocodeur", () => {
    const src = readFileSync(new URL("../../src/modules/unterkunft/components/UnterkunftHaeuser.jsx",
      import.meta.url), "utf8");
    const i = src.indexOf("const kmBerechnen");
    expect(i, "la fonction mesurée doit exister").toBeGreaterThan(0);
    const corps = koerperAb(src, i);
    const refus = corps.indexOf("keine Adresse hinterlegt");
    const appel = corps.indexOf("await distanceKm(");
    expect(refus, "le refus motivé doit exister").toBeGreaterThan(0);
    expect(appel, "l'appel au géocodeur doit exister").toBeGreaterThan(0);
    expect(refus, "refuser APRÈS l'appel, c'est avoir déjà interrogé le service avec un nom")
      .toBeLessThan(appel);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les vrais voisins, et un géocodeur GÉNÉREUX.
//
//  On ne simule que l'entrée-sortie. `geocodeGenereux` rend un point pour
//  TOUT ce qu'on lui donne, y compris « T12-C » — c'est le comportement
//  réel qui a produit 482,8 km. C'est précisément l'hypothèse que le banc
//  du 09.08 n'avait pas osé faire, et c'est pour ça qu'il est resté vert.
// ------------------------------------------------------------
const PUNKTE = {
  [DA]: { lat: 49.87, lon: 8.65 }, [WEI]: { lat: 49.90, lon: 8.59 },
  [FFM]: { lat: 50.11, lon: 8.66 },
};
// « T12-C » : ce que le géocodeur a bien voulu comprendre — quelque part.
const geocodeGenereux = (a) => PUNKTE[a] || { lat: 52.37, lon: 9.73 };
const hav = (A, B) => {                       // même formule que lib/geo
  const R = 6371, r = Math.PI / 180;
  const dLat = (B.lat - A.lat) * r, dLon = (B.lon - A.lon) * r;
  const s = Math.sin(dLat / 2) ** 2
    + Math.cos(A.lat * r) * Math.cos(B.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
};

/** La vraie chaîne de FgVorschlaege : on rassemble les adresses, on les
 *  géocode dans `koords`, et `dist` lit `koords`. Le seul paramètre est
 *  la façon de résoudre l'adresse du chantier. */
function schirmKette(zielAdresse) {
  const koords = {};
  const adressen = new Set(zielAdresse ? [zielAdresse] : []);
  for (const s of [DA, WEI]) adressen.add(s);
  for (const a of adressen) koords[a] = geocodeGenereux(a);
  const dist = (a, b) => {
    if (!a || !b) return null;
    if (a === b) return 0;
    const A = koords[a], B = koords[b];
    if (!A || !B) return null;
    return Math.round(hav(A, B) * 1.3 * 10) / 10;
  };
  return { koords, dist };
}

const MA = [{ id: "ma-a", name: "Anton", start: DA }, { id: "ma-b", name: "Bruno", start: WEI }];
const FZ = [{ id: "fz-a", kennzeichen: "DA-AB 1", typ: "auto", sitze: 4, status: "verfuegbar" }];
const ZUORD = [{ id: "z-a", fahrzeugId: "fz-a", mitarbeiterId: "ma-a", von: "2026-01-01", bis: "" }];
const FS = { "ma-a": { nummer: "B-100" } };
const EINTRAG = (name) => ({ name, von: "07:00", bis: "16:00" });

describe("n°175 · KETTE — Fahrgemeinschaft : la promesse du 09.08, enfin tenue", () => {
  const laufen = (zielAdresse) => {
    const { dist } = schirmKette(zielAdresse);
    return fgAnalyse({ datum: "2026-08-10", baustelle: NAME, baustellenAdr: zielAdresse,
      eintraege: [EINTRAG("Anton"), EINTRAG("Bruno")],
      mitarbeiter: MA, zuordnungen: ZUORD, fahrzeuge: FZ, fuehrerscheine: FS, dist });
  };

  it("⑦ le défaut d'origine, REJOUÉ : le NOM comme adresse fabrique une économie", () => {
    // sens calcul→résolution : ce que l'ancien appelant fournissait.
    const { koords, dist } = schirmKette(NAME);          // `baustellenAdr[b] || b`
    expect(koords[NAME], "le géocodeur répond au nom — c'est tout le problème").toBeTruthy();
    expect(dist(DA, NAME), "et la distance devient un nombre, donc un fait").not.toBeNull();
    const r = laufen(NAME);
    const erfunden = r.vorschlaege.filter((v) => v.kmErsparnis != null);
    expect(erfunden.length,
      "sans cette reproduction, le banc ne mesurerait rien").toBeGreaterThan(0);
  });

  it("⑧ ⭐ avec le point unique, plus AUCUN faux point n'entre dans le cache", () => {
    // sens résolution→calcul : ce que l'appelant fournit aujourd'hui.
    const ziel = baustellenAdresse({}, NAME);            // le carnet est vide
    const { koords, dist } = schirmKette(ziel);
    expect(Object.keys(koords), "le nom ne doit jamais être géocodé")
      .not.toContain(NAME);
    expect(dist(DA, ziel), "sans cible, pas de distance").toBeNull();
    for (const v of laufen(ziel).vorschlaege) {
      expect(v.kmErsparnis, "aucun kilomètre inventé").toBeNull();
      expect(v.betrag, "aucun euro inventé").toBeNull();
    }
  });

  it("⑨ et on GROUPE quand même — se taire n'est pas se retirer", () => {
    const r = laufen(baustellenAdresse({}, NAME));
    expect(r.vorschlaege.length + r.alleine.length + r.ohneFahrer.length).toBeGreaterThan(0);
  });

  it("⑩ dès que l'adresse existe, l'économie revient — rien n'a été cassé", () => {
    const ziel = baustellenAdresse({ [NAME]: FFM }, NAME);
    const chiffres = laufen(ziel).vorschlaege.filter((v) => v.kmErsparnis != null);
    expect(chiffres.length, "adresse connue → économie chiffrée").toBeGreaterThan(0);
  });
});

describe("n°175 · KETTE — Unterkunft : le besoin en lits dit « prüfen », pas « non »", () => {
  const personen = [{ name: "Anton", start: DA }, { name: "Bruno", start: WEI }];
  const lauf = (ziel) => bedarfJeBaustelle({ baustelle: NAME, von: "2026-08-10", bis: "",
    eintraege: personen, baustellenAdr: ziel, zuordnungen: [], unterkuenfte: [] });

  it("⑪ ⭐ sans adresse, les deux sont à PRÜFEN — aucun jugement inventé", () => {
    const r = lauf(baustellenAdresse({}, NAME));
    expect(r.pruefen.map((p) => p.name).sort()).toEqual(["Anton", "Bruno"]);
    expect(r.mitBedarf, "on n'affirme pas un besoin").toHaveLength(0);
    expect(r.ohneBedarf, "et surtout on n'affirme pas une absence de besoin").toHaveLength(0);
  });

  it("⑫ ⚠ ce que ce module risquait VRAIMENT — mesuré, pas supposé", () => {
    // Honnêteté : ici le repli `|| b` ne mentait PAS. `naehe` est textuelle —
    // elle cherche un code postal, sinon une ville — et « T12-C » n'a ni
    // l'un ni l'autre : elle rendait déjà « pruefen ». Fermer cette porte est
    // une prévention, pas une réparation. On l'écrit plutôt que de laisser
    // croire qu'on a corrigé un mensonge de plus.
    expect(maBedarfStufe(DA, ""), "vide → on ne sait pas").toBe("pruefen");
    expect(maBedarfStufe(DA, NAME), "un code de chantier ne dit rien à `naehe`").toBe("pruefen");

    // MAIS le hasard du nommage suffisait à faire trancher : il suffit que le
    // nom du chantier contienne cinq chiffres pour que `naehe` y lise un code
    // postal et rende un verdict — sur un nom, pas sur une adresse.
    expect(maBedarfStufe(DA, "Baustelle 60311 Nord"),
      "cinq chiffres dans un nom, et la question est tranchée").not.toBe("pruefen");
    // avec le point unique, ce hasard n'a plus de prise
    expect(maBedarfStufe(DA, baustellenAdresse({}, "Baustelle 60311 Nord"))).toBe("pruefen");
  });

  it("⑬ avec l'adresse, la question est tranchée — comme il se doit", () => {
    const r = lauf(baustellenAdresse({ [NAME]: FFM }, NAME));
    expect(r.pruefen, "adresse connue → plus personne en attente").toHaveLength(0);
    expect(r.mitBedarf.length + r.ohneBedarf.length).toBe(2);
  });
});
