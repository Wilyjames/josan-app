// ============================================================
//  SIM5 · T10 — LES TROIS APPELANTS NOMMÉS DU VERLAUF, ET POURQUOI LA SPANNE
//  NE PASSE À AUCUN DES TROIS.
//
//  LE PAS M'EST ÉCRIT (24.10) : « Corrige LES TROIS appelants nommés —
//  lohn/buero.js l.810, abschluss/repository.js l.267,
//  verlauf/repository.js l.214 (l.199 avant 4dc514575c). Pour chacun : vérifie dans la source que la
//  fenêtre est réellement connue au site, puis fais passer la spanne en
//  REMPLACEMENT 1:1. Si la fenêtre n'est PAS sûrement connue pour l'un : NE le
//  change pas, dis-le avec preuve. »
//
//  VÉRIFIÉ À LA SOURCE AVANT D'AGIR, pour les trois. Aucune des trois fenêtres
//  n'est sûrement connue au site, et ce banc le MESURE au lieu de l'affirmer.
//  Les trois lignes restent donc entières. Même issue, et même forme, que le
//  banc OPT-01 de la ligne 266 de `VerlaufView.jsx` : quand le remplacement
//  1:1 ampute, on le prouve et on ne l'écrit pas.
//
//  LA DOCTRINE EST ÉCRITE DANS `verlauf.js` LUI-MÊME (l.1085) : « Seul celui
//  qui SAIT la période qu'il MONTRE la passe. » Les trois sites ne montrent
//  aucune période — deux COMPTENT à travers tout le temps, le troisième
//  CHERCHE un geste qui peut venir de n'importe quand.
//
//  ⚠ LE PIÈGE EST UN SEUL, ET IL VAUT POUR LES TROIS : la spanne borne sur le
//  jour où l'entrée a été ÉCRITE (`liveTagKey` = `ts.slice(0, 10)`, l.266),
//  jamais sur ce dont l'entrée PARLE. Partout où le critère de l'appelant
//  n'est pas le jour d'écriture, la borne ampute — et en silence, ce que la
//  campagne interdit.
//
//  ① + ② `lohn/buero.js:810` et `abschluss/repository.js:267`. Le mois y est
//     connu, c'est vrai — mais c'est le mois dont la paie PARLE, lu sur la
//     ligne (`exportMonat(e.ref)`, lohnexport.js:151), pas le jour où le
//     clic a eu lieu. Or la paie d'un mois ne peut pas sortir avant que le
//     mois soit fini : le DATEV de septembre part début OCTOBRE. Borner sur
//     septembre perd donc exactement les lignes qui comptent, et la cloche
//     annonce un nombre plus petit que la vérité.
//
//  ③ `verlauf/repository.js:214`. Aucune fenêtre n'est connue là, même pas
//     approximativement : la garde cherche la correction d'un clic ANTÉRIEUR
//     (« le clic qui revient PLUS TARD », l.98), qui peut dater de n'importe
//     quand. Et deux faits de la maison la rendent imbornable pour de bon :
//     une entrée au `ts` illisible dort dans `ohne-datum`, qui n'est DANS
//     AUCUNE spanne (en-tête l.1104) ; et l'horloge du poste RECULE pour de
//     vrai dans ce produit (l.750). Une garde qui rate sa cible écrit un
//     doublon dans un journal append-only : rien ne le dé-écrira.
//
//  CE BANC EST UNE DIGUE, PAS UN GEL. Il n'interdit pas de borner ces trois
//  lectures un jour : il fixe ce qu'il faudrait d'abord — pour ① et ②, un
//  index sur le mois DONT LA LIGNE PARLE (et non sur son jour d'écriture) ;
//  pour ③, une garde qui ne dépende pas d'une relecture datée.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { spanneWeit, liveTag, liveTagKey, EVENTLOG_TAG_PRAEFIX } from "../lib/verlauf.js";
import { glockenDateien, exportMonat } from "../modules/dateien/lohnexport.js";

const CR = String.fromCharCode(13), LF = String.fromCharCode(10);
const lies = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").split(CR + LF).join(LF);

/** La ligne d'un fichier, 1-indexée comme la consigne les nomme. */
const ligne = (src, n) => src.split(LF)[n - 1] || "";

// ------------------------------------------------------------
//  LA COUCHE DE LECTURE, ESPIONNÉE. `verlaufListe` descend sur `sGetPraefix`
//  (tout) ou sur `sGetBereich` (borné) selon qu'elle tient une spanne ou non
//  (`scheibenLesen`, verlauf.js:1135). On intercepte les DEUX pour voir
//  laquelle reçoit l'appel, et avec quelles bornes.
// ------------------------------------------------------------
const espion = { praefix: [], bereich: [] };

vi.mock("../lib/storage.js", async (importOriginal) => {
  const vrai = await importOriginal();
  return {
    ...vrai,
    sGet: async (_k, repli) => repli,
    frischGelesen: () => true,
    sGetPraefix: async (p) => {
      espion.praefix.push(p);
      return { zeilen: [], abgeschnitten: false };
    },
    sGetBereich: async (p, von, bis) => {
      espion.bereich.push({ praefix: p, von, bis });
      return { zeilen: [], abgeschnitten: false };
    },
  };
});

beforeEach(() => { espion.praefix = []; espion.bereich = []; });

describe("SIM5 · T10 — la spanne et les trois appelants nommés", () => {
  // ----------------------------------------------------------
  //  ⓞ L'ESPION DIT VRAI. Sans ce témoin, les trois clauses qui suivent ne
  //  prouveraient rien : il faut d'abord voir la couche de lecture recevoir
  //  « tout » dans un cas et une spanne BORNÉE dans l'autre.
  // ----------------------------------------------------------
  it("TÉMOIN — sans spanne la couche reçoit TOUT ; avec spanne elle reçoit des bornes", async () => {
    const { verlaufListe } = await import("../lib/verlauf.js");

    await verlaufListe("lohn");
    expect(espion.praefix, "sans spanne : lecture par préfixe, donc entière")
      .toContain(EVENTLOG_TAG_PRAEFIX);
    expect(espion.bereich, "sans spanne : aucune lecture bornée").toHaveLength(0);

    espion.praefix = []; espion.bereich = [];
    await verlaufListe("lohn", { von: "2026-09-01", bis: "2026-09-30" });
    expect(espion.praefix, "avec spanne : plus aucune lecture par préfixe")
      .not.toContain(EVENTLOG_TAG_PRAEFIX);
    expect(espion.bereich.find((a) => a.praefix === EVENTLOG_TAG_PRAEFIX),
      "avec spanne : la couche reçoit la plage élargie d'un jour")
      .toEqual({ praefix: EVENTLOG_TAG_PRAEFIX, von: "2026-08-31", bis: "2026-10-01" });
  });

  // ----------------------------------------------------------
  //  ① + ② LA CLOCHE DES DEUX CLÔTURES — le mois connu n'est pas le jour
  //  d'écriture, et c'est tout le sujet.
  // ----------------------------------------------------------
  describe("① lohn/buero.js:810 et ② abschluss/repository.js:267 — la cloche compte à travers le temps", () => {
    const MONAT = "2026-09";
    // Le DATEV de SEPTEMBRE, cliqué le 5 OCTOBRE. Rien d'exotique : c'est le
    // cas NORMAL, la paie d'un mois ne sortant pas avant la fin du mois.
    const DATEV_DE_SEPTEMBRE = {
      aktion: "export_datev", domaene: "lohn",
      ts: "2026-10-05T09:12:00.000Z",
      ref: { monat: MONAT, modul: "lohn", datei: "datev-2026-09.csv" },
    };

    it("le critère de la cloche est le mois DONT la ligne parle, pas le jour où elle fut écrite", () => {
      expect(exportMonat(DATEV_DE_SEPTEMBRE.ref), "la ligne parle de septembre").toBe(MONAT);
      expect(liveTag(DATEV_DE_SEPTEMBRE.ts), "mais elle a été écrite en octobre").toBe("2026-10-05");
    });

    it("PREUVE — borner sur le mois connu fait tomber la cloche de 1 à 0", () => {
      const weit = spanneWeit({ von: MONAT + "-01", bis: MONAT + "-30" });
      expect(weit, "la spanne qu'un remplacement 1:1 passerait").toEqual({
        von: "2026-08-31", bis: "2026-10-01",
      });

      const jour = liveTag(DATEV_DE_SEPTEMBRE.ts);
      const luParLaBorne = jour >= weit.von && jour <= weit.bis;
      expect(luParLaBorne, "la tranche du 5 octobre est HORS de la spanne de septembre").toBe(false);

      // Ce que la cloche dit aujourd'hui, et ce qu'elle dirait bornée.
      const entier = glockenDateien([], [DATEV_DE_SEPTEMBRE], MONAT, "baustelle");
      const borne = glockenDateien([], luParLaBorne ? [DATEV_DE_SEPTEMBRE] : [], MONAT, "baustelle");
      expect(entier, "lecture entière : la pièce est comptée").toBe(1);
      expect(borne, "lecture bornée : elle a disparu, sans un mot").toBe(0);
      expect(borne).toBeLessThan(entier);
    });

    it("et les deux clôtures passent le mois NU à `glockenDateien` : aucune spanne au site", () => {
      const buero = ligne(lies("../modules/lohn/buero.js"), 810);
      const absch = ligne(lies("../modules/abschluss/repository.js"), 267);
      for (const [nom, l] of [["lohn/buero.js:810", buero], ["abschluss/repository.js:267", absch]]) {
        expect(l, nom + " appelle bien le Verlauf").toContain("verlaufListe(");
        expect(l, nom + " ne passe QUE le domaine — la borne y amputerait")
          .toMatch(/verlaufListe\("lohn"\)/);
      }
    });
  });

  // ----------------------------------------------------------
  //  ③ LA GARDE DU DOUBLE CLIC — aucune fenêtre, même pas large.
  // ----------------------------------------------------------
  describe("③ verlauf/repository.js:214 — la garde cherche un geste de n'importe quand", () => {
    it("le site ne tient AUCUNE date : la relecture est nue, et c'est sa fonction", () => {
      const src = lies("../modules/verlauf/repository.js");
      // AUD-X-002 (04.11.2026) : la relecture reste SANS DATE (aucune spanne,
      // même fenêtre que verlaufListe) ; elle est seulement CIBLÉE sur l'aktion
      // que la garde cherche (verlaufListeGezielt → verlauf_gezielt).
      // M13, 04.12 : la ligne est passée de 199 à 214 (4dc514575c, M3 30.11, L8 C49/C53/C54 : cibles de cloche
      // ajoutées plus haut) ; son texte est inchangé, mot pour mot.
      expect(ligne(src, 214), "la ligne 214 relit le journal sans aucune date")
        .toMatch(/const log = await (verlaufListe\(\)|verlaufListeGezielt\(\{ aktionen: \["eintrag_richtiggestellt"\] \}\));/);
      expect(ligne(src, 214)).not.toMatch(/spanne|von:|bis:/);
      // La garde se cherche elle-même dans le passé : le commentaire de la
      // porte le dit mot pour mot, et c'est la raison pour laquelle aucune
      // borne ne lui convient.
      expect(src, "la porte dit elle-même qu'elle vise le clic D'APRÈS")
        .toContain("le clic qui revient PLUS TARD");
    });

    it("PREUVE A — un `ts` illisible dort dans `ohne-datum`, qui n'est DANS AUCUNE spanne", () => {
      expect(liveTag(undefined), "pas de date lisible : la tranche existe quand même").toBe("ohne-datum");
      expect(liveTagKey("pas-une-date")).toBe(EVENTLOG_TAG_PRAEFIX + "ohne-datum");
      // `sGetBereich` compare la QUEUE de la clef aux bornes (storage.js:1850).
      // Une queue qui commence par une lettre est toujours au-delà d'une borne
      // qui commence par un chiffre : aucune spanne ne peut la contenir.
      for (const [von, bis] of [["0000-01-01", "9999-12-31"], ["2026-08-31", "2026-10-01"]]) {
        expect("ohne-datum" >= von && "ohne-datum" <= bis,
          "aucune spanne " + von + "…" + bis + " ne ramène `ohne-datum`").toBe(false);
      }
    });

    it("PREUVE B — l'horloge RECULE dans ce produit, et le coussin d'un jour n'est pas là pour ça", () => {
      // Mesuré par la maison, pas supposé : `verlauf.js` (l.750) renvoie au
      // banc g1 Durchführung — « horloge au 06.10 à 22 h, entrées déjà
      // écrites au 07.10 à 18 h ». Donc la correction ÉCRITE après l'entrée
      // d'origine peut porter un `ts` ANTÉRIEUR d'elle, et dormir dans une
      // tranche plus VIEILLE. La seule borne qu'on pourrait croire sûre au
      // site est « depuis le jour de l'entrée d'origine » — voici ce qu'elle
      // vaut.
      expect(lies("../lib/verlauf.js"), "le fait est écrit au dépôt")
        .toContain("dès que l'horloge du poste recule");

      const origine = { id: "e1", ts: "2026-10-07T18:00:00.000Z" };
      const weit = spanneWeit({ von: liveTag(origine.ts), bis: "2026-12-31" });

      // CE QUI EST VRAI, ET JE NE LE GONFLE PAS : le recul MESURÉ (20 h) est
      // ABSORBÉ, parce que `spanneWeit` élargit d'un jour de chaque côté.
      expect(liveTag("2026-10-06T22:00:00.000Z") >= weit.von,
        "un recul de 20 h tombe dans le coussin d'un jour").toBe(true);

      // MAIS CE COUSSIN N'EST PAS UNE GARANTIE : il existe pour le décalage
      // UTC/local (en-tête l.1094 : « l'élargissement d'un jour [...] la clef
      // porte le jour UTC, le filtre lit le jour LOCAL »), pas pour l'horloge.
      // Rien ne borne de combien un poste peut reculer ; au-delà du jour, la
      // garde rate sa cible et le doublon part dans un journal append-only.
      expect(lies("../lib/verlauf.js"), "le coussin est justifié par le fuseau, pas par l'horloge")
        .toContain("la clef est en UTC, le filtre en");
      expect(liveTag("2026-10-04T09:00:00.000Z") < weit.von,
        "un recul de trois jours, lui, dort AVANT la borne — et n'est plus rattrapé").toBe(true);
    });
  });
});
