// ============================================================
//  LAUF 4 · D2 — `D-RUECKWEG-INCOMPLET` : UN SEUL GESTE, ET CE N'EST PAS
//  L'APP. LE LECTEUR DU GESTE EST NOMMÉ PAR SON ÉCRAN, PAS PAR SA CLEF.
//
//  LA FILE. `FILE-DES-DEFAUTS.md` (M4) me range UN geste
//  `D-RUECKWEG-INCOMPLET` : « `lnAnfrageRepository.erledigen` ne remet pas
//  l'état d'avant (`state:lnanfragen`) », porte citée
//  `src/modules/ln/anfrageRepository.js:57` (`anfordern`, qui déclare
//  `@rueckweg erledigen`). Mesuré le 29.11, geste
//  `2026-11-29|lnb|ohne-r2|lnAnfrageRepository.erledigen#kontrolle`.
//
//  CE QUE LA PORTE FAIT, ET C'EST LA DOCTRINE DE LA MAISON. `erledigen` ne
//  SUPPRIME pas la réclamation : elle l'inscrit close — `status: "erledigt"`,
//  `erledigtAm`, `erledigtGrund` — et trace `vorher: offen → nachher:
//  erledigt`. Ce que l'ÉCRAN relit est bien remis : `fuerMitarbeiter` ne rend
//  que les réclamations OUVERTES, et il n'en reste aucune. La réclamation qui
//  a eu lieu reste lisible, ce qui est exactement ce que la maison veut
//  ailleurs (la corbeille n°430 ; la décision reprise `gepruefetZurueck` ; la
//  clôture de semaine qui garde `wiedereroeffnetAm`).
//
//  ET LE CONTRÔLE DU BANC EST D'ACCORD — DANS SON PROPRE COMMENTAIRE.
//  `scripts/v10/lauf4/banc/pruefer.mjs`, contrôle RÜCKWEG : « L'état d'avant
//  se juge comme l'écran le relit … **La trace que le Rückweg garde exprès
//  (corbeille, n°430 ; la décision reprise, `gepruefetZurueck`) n'est pas un
//  écart.** Sans lecteur, on retombe sur le footprint du magasin, PLUS
//  STRICT. »
//
//  LA CAUSE, DONC : POURQUOI « SANS LECTEUR » ? Le geste en déclare un —
//  `{ profil: "lnb", schirm: "Leistungsnachweise", anker: "objekt" }`. Mais
//  le contrôle le retient par `LESER[l.schirm]`, et la table `LESER` du banc
//  est indexée par la CLEF de l'écran (`plan`, `bestaetigung`, `wochenplan`,
//  `durchfuehrung`, `buero`, `vorschuss`, `lohn-monat` — SEPT, mesurées
//  ci-dessous), pas par son nom affiché. `LESER["Leistungsnachweise"]` est
//  donc `undefined`, le lecteur est écarté, et le contrôle retombe sur la
//  règle stricte — où la trace voulue devient un écart.
//
//  LA MESURE QUI TRANCHE, sur les 28 jours de preuves : les gestes dont le
//  lecteur est nommé par sa CLEF (`ln`) rendent PASS et jamais FAIL ; le SEUL
//  nommé par son ÉCRAN (« Leistungsnachweise ») rend l'unique FAIL — et c'est
//  mon geste. Un nom, une colonne de verdicts : ce n'est pas une coïncidence
//  qu'on puisse plaider.
//
//  VERDICT : (C) bruit d'instrument. Le correctif est dans le `lesen` du
//  geste (sa clef d'écran au lieu de son libellé), ou dans le contrôle qui
//  devrait résoudre le libellé vers la clef — `banc/pruefer.mjs` et le
//  constructeur des gestes. **Ce sont les fichiers de K2 et de K4 : je n'y
//  touche pas.** Ce banc est l'essai qui les guidera, et il tient la preuve
//  que l'app, elle, remet ce que l'écran relit.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";

vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { lnAnfrageRepository } = await import("../../modules/ln/anfrageRepository.js");

/** LE BANC DU TRAIN TOURNE SOUS WINDOWS (règle de la coordination) : avec un
 *  `core.autocrlf`, une source arrive en CRLF et une comparaison qui porte un
 *  « \n » ne trouve rien. Un correctif vert seulement sous Linux ne passe pas,
 *  donc toute source lue ici est normalisée à l'entrée. */
const lireSource = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const PRUEFER = lireSource("../../../scripts/v10/lauf4/banc/pruefer.mjs");
const LESER_SRC = lireSource("../../../scripts/v10/lauf4/banc/leser.mjs");
// LE MODULE CHARGÉ, et non lu : un registre bâti par douze `Object.assign` ne
// se compte pas au texte. C'est la leçon de ce fichier, payée deux fois.
import { LESER } from "../../../scripts/v10/lauf4/banc/leser.mjs";
const PREUVES = new URL("../../../docs/AUTOPILOT/VT2609/LAUF-4/", import.meta.url);

const KEY = "23.11-29.11.26|6|box";
const MA = { id: "m07", name: "Lukas Brandt" };

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

const reclamer = () => lnAnfrageRepository.anfordern({ key: KEY, tag: "2026-11-29", bi: 6,
  titel: "VT2609-B06 · Fr 29.11.", anr: "A9001007", von: "2026-11-29", bis: "2026-11-29",
  empfaenger: [{ id: MA.id, name: MA.name }], wer: MA.name });

// ------------------------------------------------------------
//  ① L'APP REMET CE QUE L'ÉCRAN RELIT
// ------------------------------------------------------------
describe("① le retour de la réclamation remet ce que l'écran relit", () => {
  it("après `erledigen`, il ne reste AUCUNE réclamation ouverte pour l'homme", async () => {
    const vide = await lnAnfrageRepository.fuerMitarbeiter(MA.id, MA.name);
    expect(vide, "rien avant").toEqual([]);
    await reclamer();
    expect((await lnAnfrageRepository.fuerMitarbeiter(MA.id, MA.name)).length,
      "la réclamation est ouverte").toBe(1);
    expect(await lnAnfrageRepository.erledigen({ key: KEY, grund: "eingereicht" }))
      .toEqual({ geaendert: 1 });
    expect(await lnAnfrageRepository.fuerMitarbeiter(MA.id, MA.name),
      "et le retour la referme : l'écran relit ce qu'il relisait avant").toEqual([]);
  });

  it("et la trace reste lisible : close, datée, motivée", async () => {
    await reclamer();
    await lnAnfrageRepository.erledigen({ key: KEY, grund: "eingereicht" });
    const liste = await lnAnfrageRepository.list();
    expect(liste.length, "l'entrée n'est pas effacée").toBe(1);
    expect(liste[0].status).toBe("erledigt");
    expect(liste[0].erledigtGrund).toBe("eingereicht");
    expect(liste[0].erledigtAm, "et sa date").toBeTruthy();
  });
});

// ------------------------------------------------------------
//  ② LE CONTRÔLE DIT LUI-MÊME QUE CETTE TRACE N'EST PAS UN ÉCART
// ------------------------------------------------------------
describe("② la règle du contrôle RÜCKWEG, lue chez lui", () => {
  it("la trace gardée exprès n'est pas un écart — et sans lecteur, la règle durcit", () => {
    expect(PRUEFER).toContain("La trace que le Rückweg garde exprès");
    expect(PRUEFER).toContain("n'est pas un écart");
    expect(PRUEFER).toContain("Sans lecteur,\n    // on retombe sur le footprint du magasin, plus strict.");
  });

  it("et le lecteur n'est retenu que si `LESER` connaît son nom", () => {
    expect(PRUEFER).toContain("filter((l) => LESER[l.schirm]");
  });
});

// ------------------------------------------------------------
//  ③ LA TABLE DES LECTEURS EST INDEXÉE PAR LA CLEF, PAS PAR L'ÉCRAN
// ------------------------------------------------------------
// ============================================================
//  CE QUE CETTE SECTION A DÛ CORRIGER **DEUX FOIS**, ET LA SECONDE FOIS MA
//  RÉPARATION ÉTAIT UNE FAUSSE GARDE : VERTE, ET AFFIRMANT FAUX.
//
//  ① D'ABORD un scan SANS BORNE HAUTE : `LESER_SRC.slice(indexOf("export const
//     LESER = {"))` allait jusqu'à la FIN DU FICHIER, et ma clause « la table
//     porte `ln` » trouvait son `ln` 616 lignes après l'objet.
//     → UNE TRANCHE SANS BORNE HAUTE N'EST PAS UNE TRANCHE : C'EST LE FICHIER.
//
//  ② J'AI ALORS BORNÉ PAR APPARIEMENT D'ACCOLADES, ET C'ÉTAIT PIRE. `LESER`
//     n'est pas bâti d'un bloc : il est alimenté par DOUZE blocs —
//       export const LESER = {   l. 179   (SEPT clefs : exactement mes sept)
//       Object.assign(LESER, {   l. 355 · 632 · 733 · 764 · 808 · 861 · 897
//                                   · 943 · 979 · 1018 · 1224
//     et le `ln` que j'avais déclaré « dans un autre objet » est à la l. 862,
//     DANS le sixième `Object.assign`. Ma borne s'arrêtait à la l. 245 : elle
//     ne voyait QUE LE PREMIER DOUZIÈME. J'ai donc asserté SEPT clefs là où il
//     y en a SOIXANTE-QUATRE, et ma clause le « prouvait ».
//     → ET UNE TRANCHE BORNÉE AU PREMIER BLOC N'EST PAS LA POPULATION : C'EST
//       LE PARAGRAPHE. Les deux fautes sont la même, et LA SECONDE EST PLUS
//       DANGEREUSE PARCE QU'ELLE EST VERTE ET QU'ELLE A L'AIR RIGOUREUSE.
//
//  ③ LA MESURE QUI TRANCHE : ON CHARGE LE MODULE. Trois fenêtres ont compté ce
//     registre AU TEXTE et publié trois totaux faux — K2 sept, la coordination
//     dix, moi sept. Le vrai compte est 64, et il ne s'obtient qu'en chargeant.
//     → UNE STRUCTURE BÂTIE EN MORCEAUX NE SE COMPTE PAS AU TEXTE, ELLE SE
//       COMPTE EN CHARGEANT LE MODULE.
//
//  ET MON VERDICT REVIENT À SA CAUSE D'ORIGINE, celle du registre, que j'avais
//  « corrigée » à tort : **le lecteur `ln` EXISTE**, donc une résolution
//  titre→clef AURAIT sauvé cette lecture. `lnAnfrageRepository.anfordern` perd
//  son lecteur parce que le geste le nomme par le TITRE de l'écran
//  (« Leistungsnachweise ») quand la table l'indexe par sa CLEF (`ln`). La
//  fausse accusation reste une fausse accusation ; ma « cause plus profonde »
//  était fausse.
// ============================================================
describe("③ la table a SOIXANTE-QUATRE lecteurs, mesurés en CHARGEANT le module", () => {
  const clefs = Object.keys(LESER).sort();

  it("le compte réel est 64 — et `ln` EST un lecteur, contre ce que j'avais asserté", () => {
    expect(clefs.length, "soixante-quatre, pas sept").toBe(64);
    expect(clefs, "`ln` est bien une clef : ma clause d'avant disait le contraire").toContain("ln");
    expect(clefs, "et `ln-postfach` aussi").toContain("ln-postfach");
    expect(clefs, "`lohn-monat` également").toContain("lohn-monat");
  });

  it("mais le LIBELLÉ de l'écran n'en est pas une — et c'est ÇA qui porte le verdict", () => {
    expect(clefs, "le titre affiché n'est pas une clef").not.toContain("Leistungsnachweise");
    expect(LESER.Leistungsnachweise, "donc `LESER[l.schirm]` est undefined").toBeUndefined();
    expect(typeof LESER.ln, "alors que la clef de ce même écran a un lecteur").toBe("function");
  });

  it("LA BORNE EN ACTION : le texte seul ne voit que le premier douzième", () => {
    // les douze blocs qui alimentent la table
    const blocs = [...LESER_SRC.matchAll(/\n(?:export const LESER = \{|Object\.assign\(LESER, \{)/g)];
    expect(blocs.length, "douze blocs, pas un").toBe(12);

    // la borne par accolades depuis le PREMIER bloc : sept clefs sur soixante-quatre
    const i = LESER_SRC.indexOf("export const LESER = {");
    const j = LESER_SRC.indexOf("{", i);
    let d = 0, fin = -1;
    for (let k = j; k < LESER_SRC.length; k++) {
      if (LESER_SRC[k] === "{") d++;
      else if (LESER_SRC[k] === "}") { d--; if (d === 0) { fin = k; break; } }
    }
    const premierBloc = [...LESER_SRC.slice(i, fin + 1)
      .matchAll(/\n {2}(?:async\s+)?"?([\w-]+)"?\s*\(/g)].map((m) => m[1]).sort();
    expect(premierBloc, "le premier bloc en porte sept").toEqual(
      ["bestaetigung", "buero", "durchfuehrung", "lohn-monat", "plan", "vorschuss", "wochenplan"]);
    expect(premierBloc, "et `ln` n'y est PAS — d'où ma fausse garde").not.toContain("ln");
    expect(premierBloc.length / clefs.length, "soit un peu plus d'un dixième du vrai")
      .toBeLessThan(0.2);
    // ET LE MODULE CHARGÉ, LUI, LE VOIT : c'est la contre-épreuve de la borne.
    expect(Object.keys(LESER), "le chargement voit les douze blocs").toContain("ln");
  });
});

describe("④ un nom, une colonne de verdicts", () => {
  // DEUX FOIS CORRIGÉ, ET LE TITRE D'ORIGINE AVAIT RAISON. J'ai d'abord écrit
  // « les lecteurs nommés `ln` passent » (juste) ; puis, croyant corriger, que
  // `ln` « n'est pas mieux nommé, il est sans suite » (FAUX — `ln` est l'une
  // des 64 clefs, mesuré en chargeant le module). Le PASS de ces lectures vient
  // donc bien d'un lecteur RETENU, et mon « footprint strict » était une cause
  // inventée pour sauver une erreur.
  it("les lecteurs nommés `ln` sont RETENUS ; le seul mal nommé est le mien", () => {
    const parNom = {};
    for (const f of readdirSync(PREUVES).filter((x) => /^BEWEIS-BANC-.*\.jsonl$/.test(x))) {
      for (const ligne of readFileSync(new URL(f, PREUVES), "utf8").split("\n")) {
        if (!ligne.trim()) continue;
        let o; try { o = JSON.parse(ligne); } catch { continue; }
        const k = (o.kontrollen || []).find((x) => x.kontrolle === "RÜCKWEG");
        if (!k) continue;
        for (const l of o.lesen || []) {
          const c = parNom[l.schirm] || (parNom[l.schirm] = { PASS: 0, FAIL: 0 });
          if (k.verdict === "PASS") c.PASS++;
          if (k.verdict === "FAIL") c.FAIL++;
        }
      }
    }
    // MON geste, inchangé : son lecteur est nommé par le LIBELLÉ de l'écran,
    // la table n'a pas cette clef, donc zéro lecteur, donc FAIL.
    expect(parNom.Leistungsnachweise, "celui nommé par son écran").toEqual({ PASS: 0, FAIL: 1 });

    // 15.10.2026 — CE QUI A CHANGÉ AVEC LE SOCLE, ET IL FAUT LE DIRE PLUTÔT
    // QUE DE LE RATTRAPER. Cette clause affirmait « et c'est le SEUL FAIL du
    // contrôle RÜCKWEG sur les 28 jours ». C'ÉTAIT VRAI quand elle a été
    // écrite ; les preuves ont grandi depuis, et ce n'est plus vrai. Trois
    // FAIL de plus sont arrivés, et leurs lecteurs sont CORRECTEMENT nommés
    // (`ln`, `ma:heute`) : ma cause ne les explique donc PAS. Les rattraper
    // en relevant un chiffre attendu aurait caché une famille neuve.
    const echecs = [];
    for (const f of readdirSync(PREUVES).filter((x) => /^BEWEIS-BANC-.*\.jsonl$/.test(x))) {
      for (const ligne of readFileSync(new URL(f, PREUVES), "utf8").split("\n")) {
        if (!ligne.trim()) continue;
        let o; try { o = JSON.parse(ligne); } catch { continue; }
        const k = (o.kontrollen || []).find((x) => x.kontrolle === "RÜCKWEG");
        if (!k || k.verdict !== "FAIL") continue;
        for (const l of o.lesen || []) echecs.push({ tor: o.tor, lecteur: l.schirm });
      }
    }
    // Un seul FAIL porte un lecteur mal nommé, et c'est le mien.
    expect(echecs.filter((e) => !/^(ln|ma:|dispo:)/.test(e.lecteur)),
      "le mal-nommé est unique").toEqual([{ tor: "lnAnfrageRepository.anfordern", lecteur: "Leistungsnachweise" }]);
    // ET LE MÉCANISME, MESURÉ SUR LA VRAIE TABLE (module chargé, 64 clefs) :
    // les noms vus dans les preuves se partagent en deux, ceux qui SONT des
    // clefs — retenus — et ceux qui n'en sont pas — écartés en silence. Mon
    // « Leistungsnachweise » est du mauvais côté ; `ln` est du bon. C'est donc
    // bien « le geste nomme le TITRE là où la table indexe la CLEF », la cause
    // du registre, celle que j'avais eu tort de croire incomplète.
    const clefs = new Set(Object.keys(LESER));
    const nomsVus = [...new Set(Object.keys(parNom))];
    const retenus = nomsVus.filter((n) => clefs.has(n)).sort();
    const ecartes = nomsVus.filter((n) => !clefs.has(n)).sort();
    expect(retenus, "`ln` est RETENU : c'est une des 64 clefs").toContain("ln");
    expect(ecartes, "mon « Leistungsnachweise » est écarté, lui").toContain("Leistungsnachweise");
    // ET LE PARTAGE MESURÉ, SANS DIRECTION SUPPOSÉE — ma première version
    // affirmait « les retenus sont la majorité » et elle a été ROUGE : par NOM
    // DISTINCT, ce sont les ÉCARTÉS qui dominent (53 contre 40). Les deux faits
    // tiennent ensemble et ils ne disent pas la même chose : mon geste est dans
    // les écartés, `ln` dans les retenus, et la famille des noms sans lecteur
    // reste la plus nombreuse. C'est la deuxième fois dans cette clause qu'une
    // direction supposée devient rouge — le partage se compte, il ne se devine
    // pas.
    expect(retenus.length, "quarante noms vus ont un lecteur").toBe(40);
    expect(ecartes.length, "cinquante-trois n'en ont pas : écartés EN SILENCE").toBe(53);
    expect(retenus.length + ecartes.length, "et aucun nom n'est compté deux fois")
      .toBe(nomsVus.length);

    // Les autres FAIL sont TOUS sur `dokumentAblage.*` — hors du domaine de D2
    // (Lohn, Finanzen, Büro, LN, i18n).
    const autres = echecs.filter((e) => e.lecteur !== "Leistungsnachweise");
    expect(autres.length, "une famille neuve, et elle n'est pas à moi").toBeGreaterThan(0);
    for (const e of autres) {
      expect(e.tor, `FAIL hors de ma cause : ${e.tor}`).toMatch(/^dokumentAblage\./);
      expect(e.lecteur, "et son lecteur est correctement nommé").toMatch(/^(ln|ma:|dispo:)/);
    }
    // DONC : ma cause tient pour mon geste, et elle ne couvre pas ceux-là.
    // Qui tient `dokumentAblage` doit les mesurer ; D2 ne les prend pas.
  });
});
