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
//  est indexée par la CLEF de l'écran (`ln`, `ln-postfach`, `buero`,
//  `lohn-monat`…), pas par son nom affiché. `LESER["Leistungsnachweise"]` est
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
describe("③ « Leistungsnachweise » n'est pas une clef de lecteur ; `ln` l'est", () => {
  it("la table porte `ln`, et pas le libellé de l'écran", () => {
    const table = LESER_SRC.slice(LESER_SRC.indexOf("export const LESER = {"));
    expect(table, "la clef courte existe").toMatch(/\n {2}async ln\(/);
    expect(table, "le libellé, non").not.toMatch(/\n {2}(async )?"?Leistungsnachweise"?[(:]/);
  });
});

// ------------------------------------------------------------
//  ④ LA MESURE QUI TRANCHE, SUR LES 28 JOURS DE PREUVES
// ------------------------------------------------------------
describe("④ un nom, une colonne de verdicts", () => {
  it("les lecteurs nommés `ln` passent ; le seul nommé « Leistungsnachweise » est l'unique FAIL", () => {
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
    // Les autres sont TOUS sur `dokumentAblage.*` — hors du domaine de D2
    // (Lohn, Finanzen, Büro, LN, i18n) — et leur lecteur est bien nommé.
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
