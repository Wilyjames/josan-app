// ============================================================
//  PREUVE DE RÉPARATION · 03.09.2026 (soir) · K-1730 (R10).
//
//  LE CONSTAT : dans la cloche du constat négatif
//  (`durchfuehrungRepository.setzen(status:"nicht_durchgefuehrt")`), le mot
//  « Grund » restait HORS `tt()` au milieu d'une phrase par ailleurs
//  entièrement traduite — parce que la clef « Grund » est déjà prise au
//  catalogue par un autre sens (« Grund » → « Base », fr/en) et que la poser
//  naïvement aurait dit « Base : Krank gemeldet ».
//
//  LA RÉPARATION : une clef DÉSAMBIGUÏSÉE — « Grund: », les deux-points
//  compris. Deux propriétés, toutes deux mesurées ici :
//   ① la chaîne passe désormais par le catalogue (elle est traduisible) ;
//   ② tant que le catalogue ne porte pas la clef, le repli d'identité rend
//      EXACTEMENT la chaîne d'hier — le rendu allemand, figé par deux bancs
//      hors propriété (n°234, n°183), ne bouge pas d'un octet.
//  Les cinq traductions sont rendues par le couloir dans `i18n_manquant` :
//  le catalogue (src/i18n*.js) est posé par la session, jamais ici.
//
//  ① SE MESURE SANS LIRE LE CODE : `tt` est remplacé par un marqueur, et on
//  regarde la cloche RÉELLE que le magasin écrit. Un mot resté hors du
//  catalogue n'y porterait pas de marqueur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Le marqueur : chaque chaîne qui passe par le catalogue ressort entre
// crochets doubles, avec sa clef. Ce qui reste nu n'est pas traduisible.
vi.mock("../../../i18n.js", async (orig) => {
  const echt = await orig();
  return { ...echt, tt: (k) => `[[${k}]]` };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { durchfuehrungRepository } = await import("../repository.js");
const { notificationsRepository } = await import("../../notifications/repository.js");
const { grundLabel } = await import("../logic.js");

const TAG = "31.08-06.09.26";
const SCHICHT = "b0:t3:p0-k1730fix";
const MA = "MA-K1730-FIX";

const glocke = async () =>
  ((await notificationsRepository.list({ art: "ma", id: MA })) || [])
    .find((n) => n && n.id === `durchfuehrung:${TAG}:${SCHICHT}`);

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("K-1730 réparé · le motif de la cloche passe par une clef désambiguïsée", () => {
  it("① le mot « Grund: » de la cloche RÉELLE passe désormais par le catalogue, sous une clef qui ne collisionne pas", async () => {
    await durchfuehrungRepository.setzen({
      tag: TAG, name: "Marek Kowal", maId: MA, schichtKey: SCHICHT,
      status: "nicht_durchgefuehrt", grundId: "krank", baustelle: "P-K1730",
    });
    const n = await glocke();
    expect(n, "la cloche du constat négatif est bien partie").toBeTruthy();

    // La clef posée est « Grund: » — pas « Grund », qui rendrait « Base ».
    expect(n.text).toContain("[[Grund:]]");
    expect(n.text, "la clef ambiguë n'est PAS utilisée ici").not.toContain("[[Grund]]");
    // Et le motif lui-même (données, pas catalogue) reste nu à côté d'elle.
    expect(n.text).toContain(grundLabel("krank"));
    expect(n.text).toContain(`[[Grund:]] ${grundLabel("krank")}.`);

    // Contre-épreuve : plus AUCUN mot de la phrase n'échappe au catalogue —
    // hors le motif, le lieu et la date, qui sont des données.
    expect(n.text.replace(/\[\[[^\]]*\]\]/g, "").replace(grundLabel("krank"), "")
      .replace("P-K1730", "").replace(/[\s·—.()]/g, ""), "aucun reste allemand nu").toBe("");
  });

  it("② tant que le catalogue ne porte pas la clef, le repli d'identité rend la chaîne d'hier — le rendu allemand ne bouge pas", async () => {
    // `tt` réel (le module non mocké), langue allemande : une clef absente du
    // catalogue se rend elle-même. « Grund: » → « Grund: ».
    const { tt, ttFor, setActiveLang } = await vi.importActual("../../../i18n.js");
    setActiveLang("de");
    expect(tt("Grund:"), "repli d'identité, donc chaîne d'hier à l'octet près").toBe("Grund:");
    // Et la preuve que la collision est bien ÉVITÉE : l'autre clef, elle,
    // est traduite — les deux ne sont plus la même entrée.
    expect(ttFor("fr", "Grund")).toBe("Base");
    // 04.09.2026 (04 h 20) : la dette est payee — la clef desambiguisee a ses cinq langues (« Motif : »).
    expect(ttFor("fr", "Grund:"), "la clef désambiguïsée porte désormais sa traduction").toBe("Motif :");
  });
});
