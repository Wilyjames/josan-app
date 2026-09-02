// ============================================================
//  AGENT R03 · 02.09.2026 — CE QUI RESTE A COUPER, VU PAR LA PORTE
//  QUI DECIDE DE FERMER LE MOIS.
//
//  CE QUI L'A FAIT NAITRE. Avant de clore un mois, le Lohn-Manager lit
//  le Pruefassistent : `lohnZeilenAus` (`src/modules/lohn/pruefassistent.js:40`)
//  lui construit deux chiffres, et `lohnAnomalien` (`pruefassistent.js:234`
//  et `:240`) en tire deux avertissements — « Vorschuss X genehmigt, aber
//  nicht abgezogen » et « Kraftstoff-Abzug X steht aus ». Le dossier R03
//  les revendique a sa rubrique A2 (un chiffre suivi de bout en bout) et
//  a sa rubrique A11 (chaque euro retenu a sa ligne).
//
//  Deux mesures, deux ecarts.
//
//  ① `pruefassistent.js:55` : `vorschussOffen: vor.reduce((s, v) => s +
//     (+v.betrag || 0), 0)`. C'est le montant ACCORDE de l'avance, pas ce
//     qui reste a prendre. Or `antraege/repository.js:372` garde le statut
//     « genehmigt » apres une coupe PARTIELLE — c'est meme sa raison
//     d'etre — et `LohnBereich.jsx:229` selectionne exactement
//     `status === "genehmigt"`. Une avance ecretee revient donc chaque
//     mois a l'ecran pour sa valeur d'origine.
//
//  ② `pruefassistent.js:49` : `kraftstoff.filter((k) =>
//     gleicherName(k.name, r.name) || (r.maId && k.mitarbeiterId === r.maId))`.
//     Les objets qui arrivent la sont les Lohnabzuege du module Kraftstoff
//     (`LohnBereich.jsx:234` → `useLohnabzuege().offen`), et
//     `kraftstoff/repository.js:793` les fabrique avec `maId` et `maName`.
//     Ni `k.name` ni `k.mitarbeiterId` n'existent sur ces objets.
//
//  CE QUI EST MESURE. Les deux champs que la porte publie, construits par
//  la fonction elle-meme a partir des objets que l'application lui donne —
//  jamais un objet invente pour l'occasion.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lohnZeilenAus, lohnAnomalien } from "../pruefassistent.js";

const MONAT = "2026-08";
const LOHNBEREICH = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
const ANTRAEGE_REPO = readFileSync(new URL("../../antraege/repository.js", import.meta.url), "utf8");
const KS_REPO = readFileSync(new URL("../../kraftstoff/repository.js", import.meta.url), "utf8");

const RES = {
  monat: MONAT,
  rows: [{ maId: "ma-1", name: "Max Mustermann", netMin: 480, brutto: 1000,
    zuschlagSum: 0, rows: [] }],
  summe: { brutto: 1000 },
};
const SD = { mitarbeiter: [{ id: "ma-1", name: "Max Mustermann", vertragStunden: 168 }] };

/** Un Lohnabzug carburant tel que le repository le fabrique VRAIMENT
 *  (`kraftstoff/repository.js:792-800`) : `maId` / `maName`, pas `name`. */
const LOHNABZUG = {
  id: "kz-1", maId: "ma-1", maName: "Max Mustermann",
  betrag: 57.4, monat: MONAT, grund: "Tankbeleg-Differenz",
  status: "vorgeschlagen", vorgeschlagenVon: "Kraftstoff", vorgeschlagenAm: "2026-08-20T09:00:00.000Z",
};

/** Une avance de 500 EUR dont 300 ont ete coupes en aout (le mois ne
 *  portait pas plus — `abzugKappung`). Le statut reste « genehmigt ». */
const VORSCHUSS_TEIL = {
  id: "v-1", typ: "vorschuss", name: "Max Mustermann", mitarbeiterId: "ma-1",
  betrag: 500, status: "genehmigt",
  abzuege: [{ monat: "2026-08", betrag: 300, am: "2026-08-15T08:00:00.000Z", gekappt: true }],
  abzugMonat: "2026-08", abzugBetrag: 300, abzugFaellig: "2026-09-15",
};

describe("R03 · A2 — l'avance a moitie coupee revient entiere a l'ecran", () => {
  // CHAINE — la coupe partielle garde bien le statut « genehmigt ».
  it("KETTE · une coupe partielle laisse le Vorschuss en statut genehmigt", () => {
    expect(ANTRAEGE_REPO).toContain('status: nachher.vollstaendig ? "abgezogen" : "genehmigt"');
  });

  // CHAINE — et c'est ce statut-la que le panneau du Lohn selectionne.
  it("KETTE · le panneau du Lohn prend tous les Vorschuesse « genehmigt »", () => {
    expect(LOHNBEREICH).toContain('a.typ === "vorschuss" && a.status === "genehmigt"');
  });

  it("SAIN · une avance jamais coupee est annoncee pour son montant entier", () => {
    const z = lohnZeilenAus({ res: RES, vorschuesse: [{ id: "v-0", typ: "vorschuss",
      name: "Max Mustermann", mitarbeiterId: "ma-1", betrag: 500, status: "genehmigt" }], sd: SD });
    expect(z[0].vorschussOffen).toBe(500);
  });

  // DEFAUT — 300 EUR deja pris, l'ecran en reclame encore 500.
  it.fails("une avance de 500 EUR deja coupee de 300 EUR n'en annonce plus que 200", () => {
    const z = lohnZeilenAus({ res: RES, vorschuesse: [VORSCHUSS_TEIL], sd: SD });
    // Mesure : `vorschussOffen` vaut 500 — le reduce lit `v.betrag`, jamais `v.abzuege`.
    expect(z[0].vorschussOffen, "300 EUR sont deja partis").toBe(200);
  });

  // DEFAUT — l'avertissement d'avant-cloture ment sur le montant.
  it.fails("l'avertissement d'avant-cloture nomme le RESTE, pas le montant accorde", () => {
    const z = lohnZeilenAus({ res: RES, vorschuesse: [VORSCHUSS_TEIL], sd: SD });
    const a = lohnAnomalien(z, null, "2026-09-01").find((x) => /Vorschuss/.test(x.text || ""));
    // Mesure : « Vorschuss 500,00 € genehmigt, aber nicht abgezogen ».
    expect(a && a.text, a && a.text).toContain("200,00");
  });
});

describe("R03 · A11 — la retenue carburant que le Pruefassistent ne voit pas", () => {
  // CHAINE — la forme reelle d'un Lohnabzug : maId / maName.
  it("KETTE · un Lohnabzug carburant porte `maId` et `maName`", () => {
    expect(KS_REPO).toContain("id: uid(), maId, maName: maName || null");
  });

  // CHAINE — et c'est bien cette liste que le panneau du Lohn transmet.
  it("KETTE · le panneau du Lohn passe les Lohnabzuege ouverts au Pruefassistent", () => {
    expect(LOHNBEREICH).toContain("kraftstoff: kraftstoffOffen");
    expect(LOHNBEREICH).toContain("const kraftstoffOffen = useMemo(() => (az.offen || [])");
  });

  it("SAIN · sans aucune retenue ouverte, le champ vaut zero", () => {
    const z = lohnZeilenAus({ res: RES, kraftstoff: [], sd: SD });
    expect(z[0].kraftstoffAbzugOffen).toBe(0);
  });

  // DEFAUT — le filtre lit `k.name` et `k.mitarbeiterId`, deux champs que
  // ces objets n'ont jamais eus : la somme est STRUCTURELLEMENT toujours 0.
  it.fails("une retenue carburant de 57,40 EUR en attente est comptee sur la ligne de l'homme", () => {
    const z = lohnZeilenAus({ res: RES, kraftstoff: [LOHNABZUG], sd: SD });
    // Mesure : `kraftstoffAbzugOffen` vaut 0 — gleicherName(undefined, "Max Mustermann")
    // est faux, et `k.mitarbeiterId` est undefined.
    expect(z[0].kraftstoffAbzugOffen).toBe(57.4);
  });

  // DEFAUT — l'avertissement « Kraftstoff-Abzug steht aus » ne peut donc
  // jamais naitre : la ligne 240 du Pruefassistent est morte.
  it.fails("le mois ne se declare pas pret avec une retenue carburant en attente", () => {
    const z = lohnZeilenAus({ res: RES, kraftstoff: [LOHNABZUG], sd: SD });
    const a = lohnAnomalien(z, null, "2026-09-01").find((x) => /Kraftstoff-Abzug/.test(x.text || ""));
    // Mesure : `a` est undefined — l'avertissement n'existe pas.
    expect(a, "57,40 EUR proposes, aucun avertissement").toBeTruthy();
  });
});
