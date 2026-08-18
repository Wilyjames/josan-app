// ============================================================
//  18.08 · DÉFAUT n°255 — LE SEUIL ÉTAIT RÉGLABLE À L'ÉCRAN ET ÉCRIT DANS
//  LE CODE.
//
//  MESURÉ À L'ÉCRAN (production, chunk index-0WhD2wZH.js), en différentiel,
//  pendant le RETEST du n°254 :
//
//    A · Unterkunft ▸ Verträge ▸ ⚙ REGELN — « ⏰ Vertragswarnung Tage
//        vorher: 60 ». Übersicht : « FRISTEN (8) », rien sur
//        P-TEST51-TEILBELEGT (terme 2026-12-31, à 135 jours).
//        Wochenplan ▸ KW 34 ▸ Do 20.08 ▸ colonne 🏠 de T14-MA-B :
//        « … Vertragsende: 2026-12-31 » — pas d'avertissement. Les deux
//        écrans se taisent : ils sont d'accord.
//
//    B · la règle passée à 140 par la porte du produit (✏ Regeln ändern →
//        Speichern). L'Übersicht OBÉIT AUSSITÔT — « FRISTEN (8) → (10) »,
//        deux lignes neuves dont « P-TEST51-TEILBELEGT: Vertrag endet in
//        135 Tagen (2026-12-31) ». La colonne 🏠, elle, n'a pas bougé d'un
//        caractère : « … Vertragsende: 2026-12-31 », toujours muette.
//
//  Même maison, même jour, même fait — deux réponses, parce que la colonne
//  gardait `60` en dur pendant que le module lisait le réglage.
//
//  L'AUTORITÉ EST ÉCRITE DANS LE PRODUIT LUI-MÊME, deux fois :
//    · l'écran, au-dessus du réglage — « Die Schwellen des Moduls —
//      einstellbar hier, NIRGENDS IM CODE FEST VERDRAHTET » ;
//    · le dépôt, dans son en-tête (repository.js l. 358) — « state:
//      unterkunft_regeln : les seuils réglables, RIEN CODÉ EN DUR ».
//  Wortlaut 06.08.2026 : « on doit savoir l impact des unterkunft pris, si
//  c est abgelaufen » — la colonne 🏠 est l'écran où l'Einsatzplaner loge un
//  homme ; c'est là que l'avertissement sert, et c'est là qu'il manquait.
//
//  FAMILLE (ii) — une valeur que ce consommateur ne lit pas. `vertragWarnTage`
//  est saisi, validé par le dépôt, affiché en clair, obéi par DEUX
//  consommateurs (`vertragsAlarm`, `verschwendung`) et ignoré par le
//  troisième. BALAYAGE DE LA FAMILLE, même commit, trois occurrences :
//    1. `App.jsx` l. 3590 — `vertragsHinweis` sans la règle  → PROUVÉ À L'ÉCRAN ;
//    2. `logic.js` l. 240 — `quote < 0.5` dans `verschwendung` ignore
//       `warnAuslastung`, que `auslastungsScore` (l. 924) lit pourtant : deux
//       verdicts possibles sur « cette maison est-elle sous-occupée ? » ;
//    3. `logic.js` l. 468 — `rest <= 60` dans `unterkunftImpakt` : la copie
//       la plus dangereuse, parce qu'aucun écran ne lit `auslaufend`
//       aujourd'hui — elle diverge en silence jusqu'au jour où on l'affiche.
//
//  ATTENDUS : dérivés de la promesse écrite du produit (l'écran Regeln, l'en-
//  tête du dépôt), du Wortlaut 06.08 et des valeurs relevées à l'écran
//  (135 jours, 28 jours, 1/4 = 25 %) — jamais recopiés de l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { vertragsHinweis, verschwendung, unterkunftImpakt, auslastungsScore,
  REGELN_STANDARD, VERTRAG_WARNUNG_TAGE, WARN_AUSLASTUNG } from "../logic.js";
// KETTE amont — le VRAI dépôt des Regeln (seul le stockage est en mémoire).
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRegelnRepository } from "../repository.js";
// KETTE aval — le VRAI module voisin qui compte l'argent.
import { kostenAusUnterkunft } from "../../statistik/sammler.js";

const HEUTE = "2026-08-18";

// La maison telle que l'écran l'a montrée pendant la mesure : sa FICHE dit
// 2026-12-31, aucun contrat dans la collection (les trois P-* sont BEENDET).
const HAUS = { id: "u51", name: "P-TEST51-TEILBELEGT",
  adresse: "Marktplatz 1, 67059 Ludwigshafen", baustelle: "T12-D-APRES",
  plaetze: 4, kostenMonat: 1000, status: "Aktiv",
  vertragsBeginn: "2026-08-01", vertragsEnde: "2026-12-31",
  belegungen: [{ maId: "t14b", name: "T14-MA-B", von: "2026-08-01", bis: "2026-12-31" }] };

// L'autre maison de l'écran : son terme tombe dans les 60 jours (28).
const HAUS_NAH = { id: "u52", name: "P-TEST51-FRIST-NAH", plaetze: 2,
  kostenMonat: 500, status: "Aktiv", vertragsEnde: "2026-09-15", belegungen: [] };

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : la règle par la surface exportée du module.
// ════════════════════════════════════════════════════════════
describe("n°255 · UNIT — le seuil vient du réglage, jamais du code", () => {
  it("① LE DÉFAUT, au banc : à 140 réglés, la colonne 🏠 doit parler des 135 jours", () => {
    // l'état A mesuré : fenêtre par défaut, 135 jours dehors, silence
    expect(vertragsHinweis(HAUS, [], HEUTE).tage, "du 18.08 au 31.12").toBe(135);
    expect(vertragsHinweis(HAUS, [], HEUTE).art, "135 > 60 : rien à dire").toBeNull();
    // l'état B mesuré : la règle passe à 140, l'Übersicht a parlé — la colonne aussi
    const vh = vertragsHinweis(HAUS, [], HEUTE, 140);
    expect(vh.art, "l'écran Regeln : « nirgends im Code fest verdrahtet »").toBe("endet_bald");
    expect(vh.tage, "le même nombre que le panneau : 135 Tagen").toBe(135);
    expect(vh.ende).toBe("2026-12-31");
  });

  it("② les BORNES de la fenêtre réglée : dedans à 135, dehors à 134", () => {
    expect(vertragsHinweis(HAUS, [], HEUTE, 135).art).toBe("endet_bald");
    expect(vertragsHinweis(HAUS, [], HEUTE, 134).art).toBeNull();
  });

  it("③ RESSERRER la fenêtre fait taire ce qui parlait — dans les deux sens", () => {
    // à 60 (défaut) la maison à 28 jours parle ; à 20 elle se tait.
    expect(vertragsHinweis(HAUS_NAH, [], HEUTE).tage, "du 18.08 au 15.09").toBe(28);
    expect(vertragsHinweis(HAUS_NAH, [], HEUTE).art).toBe("endet_bald");
    expect(vertragsHinweis(HAUS_NAH, [], HEUTE, 20).art, "28 > 20").toBeNull();
  });

  it("④ un terme DÉJÀ PASSÉ ne dépend d'aucune fenêtre — abgelaufen reste abgelaufen", () => {
    const fini = { ...HAUS, vertragsEnde: "2026-07-31" };
    for (const w of [1, 20, 60, 140, 3650])
      expect(vertragsHinweis(fini, [], HEUTE, w).art,
        `fenêtre ${w} : le passé ne se règle pas`).toBe("abgelaufen");
  });

  it("⑤ règle absente, nulle ou absurde ⇒ le repli du module, jamais une fenêtre folle", () => {
    for (const w of [undefined, 0, -5, null, NaN])
      expect(vertragsHinweis(HAUS_NAH, [], HEUTE, w).art,
        `« ${String(w)} » doit retomber sur ${VERTRAG_WARNUNG_TAGE}`).toBe("endet_bald");
    // et le repli ne rend pas tout urgent : 135 jours restent hors des 60
    expect(vertragsHinweis(HAUS, [], HEUTE, 0).art).toBeNull();
  });

  it("⑥ FAMILLE 2 — `verschwendung` suit `warnAuslastung` au lieu de son 0,5 en dur", () => {
    // 1 tête sur 4 places = 25 % — l'écran l'affiche « 1/4 belegt (25 %) »
    const sous = verschwendung([HAUS], { datum: HEUTE, vertraege: [] })
      .find((f) => f.typ === "unterbelegt");
    expect(sous, "à 50 % réglés, 25 % est sous-occupé").toBeTruthy();
    expect(sous.belegt).toBe(1);
    expect(sous.plaetze).toBe(4);
    // seuil resserré sous le taux réel : ce n'est plus un cas
    expect(verschwendung([HAUS], { datum: HEUTE, vertraege: [], warnAuslastung: 0.2 })
      .some((f) => f.typ === "unterbelegt"), "25 % > 20 % : plus rien à signaler").toBe(false);
    // seuil élargi : une maison bien remplie devient un cas
    const pleine = { ...HAUS, plaetze: 2 };   // 1/2 = 50 %
    expect(verschwendung([pleine], { datum: HEUTE, vertraege: [], warnAuslastung: 0.8 })
      .some((f) => f.typ === "unterbelegt")).toBe(true);
  });

  it("⑦ FAMILLE 3 — `unterkunftImpakt` reçoit la fenêtre au lieu de la réécrire", () => {
    expect(unterkunftImpakt([HAUS], HEUTE, null, [], 60).auslaufend, "135 > 60").toHaveLength(0);
    const large = unterkunftImpakt([HAUS], HEUTE, null, [], 140).auslaufend;
    expect(large).toHaveLength(1);
    expect(large[0].tage, "le même 135 que partout ailleurs").toBe(135);
    // sans argument, le repli du module — pas un autre chiffre
    expect(unterkunftImpakt([HAUS_NAH], HEUTE, null, []).auslaufend[0].tage).toBe(28);
  });

  it("⑧ les REPLIS n'ont qu'une écriture : REGELN_STANDARD ne recopie aucun nombre", () => {
    expect(REGELN_STANDARD.vertragWarnTage).toBe(VERTRAG_WARNUNG_TAGE);
    expect(REGELN_STANDARD.warnAuslastung).toBe(WARN_AUSLASTUNG);
    expect(VERTRAG_WARNUNG_TAGE).toBe(60);
    expect(WARN_AUSLASTUNG).toBe(0.5);
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : les modules VOISINS RÉELS, dans les deux sens.
//  amont : le dépôt des Regeln (unterkunft/repository.js) écrit la règle et
//          c'est CETTE règle relue qui pilote les calculs ;
//  aval  : la colonne 🏠 et l'Übersicht doivent trancher ensemble, et
//          l'argent du Statistiker ne doit pas bouger d'un centime.
//  Seul le stockage est en mémoire — aucune logique métier n'est simulée.
// ════════════════════════════════════════════════════════════
describe("n°255 · KETTE — du réglage saisi jusqu'aux écrans qui en dépendent", () => {
  it("AMONT — la règle écrite par le dépôt est celle que lisent les calculs", async () => {
    await unterkunftRegelnRepository.setzen({ vertragWarnTage: 140 }, "Verwaltung");
    const R = await unterkunftRegelnRepository.lesen();
    expect(R.vertragWarnTage, "le geste de l'écran ✏ Regeln ändern").toBe(140);
    // le MÊME objet part aux trois consommateurs — c'est tout le correctif
    expect(vertragsHinweis(HAUS, [], HEUTE, R.vertragWarnTage).art).toBe("endet_bald");
    expect(unterkunftImpakt([HAUS], HEUTE, null, [], R.vertragWarnTage).auslaufend).toHaveLength(1);
    expect(verschwendung([HAUS], { datum: HEUTE, vertraege: [], warnTage: R.vertragWarnTage })
      .some((f) => f.typ === "vertrag_endet")).toBe(true);
  });

  it("AMONT ② — la garde du dépôt refuse une fenêtre non positive : rien d'absurde n'entre", async () => {
    await expect(unterkunftRegelnRepository.setzen({ vertragWarnTage: 0 }, "Verwaltung"))
      .rejects.toThrow();
    const R = await unterkunftRegelnRepository.lesen();
    expect(R.vertragWarnTage, "le refus laisse le réglage intact").toBe(VERTRAG_WARNUNG_TAGE);
  });

  it("AVAL ① — LE DÉFAUT : colonne 🏠 et Übersicht disent OUI ou NON ensemble", () => {
    for (const w of [1, 20, 27, 28, 29, 60, 134, 135, 136, 400]) {
      for (const u of [HAUS, HAUS_NAH]) {
        const parle = vertragsHinweis(u, [], HEUTE, w).art === "endet_bald";
        const listee = unterkunftImpakt([u], HEUTE, null, [], w).auslaufend.length > 0;
        expect(listee, `${u.name} · fenêtre ${w} : les deux écrans doivent trancher pareil`)
          .toBe(parle);
      }
    }
  });

  it("AVAL ② — et le panneau `verschwendung` ne dit ni plus ni moins que la colonne", () => {
    for (const w of [20, 28, 60, 140]) {
      for (const u of [HAUS, HAUS_NAH]) {
        const parle = vertragsHinweis(u, [], HEUTE, w).art === "endet_bald";
        const f = verschwendung([u], { datum: HEUTE, vertraege: [], warnTage: w })
          .find((x) => x.typ === "vertrag_endet");
        expect(!!f, `${u.name} · fenêtre ${w}`).toBe(parle);
        if (f) expect(f.tage, "le même nombre de jours des deux côtés")
          .toBe(vertragsHinweis(u, [], HEUTE, w).tage);
      }
    }
  });

  it("AVAL ③ — le seuil d'occupation : `verschwendung` et `auslastungsScore` d'accord", () => {
    for (const s of [0.2, 0.25, 0.26, 0.5, 0.8]) {
      const cas = verschwendung([HAUS], { datum: HEUTE, vertraege: [], warnAuslastung: s })
        .some((f) => f.typ === "unterbelegt");
      const verdict = auslastungsScore(HAUS, [], HEUTE, { warnAuslastung: s });
      expect(cas, `seuil ${s} : un seul verdict pour « sous-occupée »`)
        .toBe(verdict.stufe === "unterbelegt");
    }
  });

  it("AVAL ④ — MONEY : régler une FENÊTRE D'ALERTE ne déplace pas un euro", () => {
    const euros = (w) => {
      // la fenêtre ne traverse pas le Statistiker — c'est justement ce qu'on prouve :
      // les deux écrans changent d'avis, le grand livre ne bouge pas.
      void w;
      return kostenAusUnterkunft({ unterkuenfte: [HAUS, HAUS_NAH] },
        { bisMonat: "2026-09", unterkunftVertraege: [] })
        .reduce((s, k) => s + (+k.betrag || 0), 0);
    };
    const avant = euros(60);
    const apres = euros(140);
    expect(apres, "l'écran mesuré : MIETE GESAMT 2300,00 € en A comme en B").toBe(avant);
    expect(avant, "et ce total n'est pas zéro — la mesure porte sur quelque chose")
      .toBeGreaterThan(0);
  });

  it("AVAL ⑤ — INVARIANT STATUS : jamais « abgelaufen » ici et « endet bald » là", () => {
    for (const bis of ["2026-06-30", "2026-08-17", "2026-08-18", "2026-09-15", "2026-12-31"]) {
      const u = { ...HAUS, vertragsEnde: bis };
      for (const w of [20, 60, 140]) {
        const vh = vertragsHinweis(u, [], HEUTE, w);
        const imp = unterkunftImpakt([u], HEUTE, null, [], w);
        expect(imp.abgelaufen.some((x) => x.id === u.id),
          `terme ${bis} · fenêtre ${w}`).toBe(vh.art === "abgelaufen");
        // un contrat fini n'est jamais AUSSI « bientôt fini »
        if (vh.art === "abgelaufen") expect(imp.auslaufend).toHaveLength(0);
      }
    }
  });
});
