// ============================================================
//  l-revue-b (11.11.2026) — « ALS GESENDET MARKIEREN » NE FIGEAIT PAS LE
//  CONTENU.
//
//  CE QUE LA PERSONNE FAISAIT. Le manager envoie le Leistungsnachweis HORS de
//  l'app — par courriel depuis sa boîte, ou sur papier — puis le marque dans
//  l'app : le bouton « Als gesendet markieren », dont l'infobulle dit mot pour
//  mot « Für ein Dokument, das außerhalb der App verschickt wurde (E-Mail,
//  Papier) » (`DokumentAnsicht.jsx` l.1153). Il s'aperçoit ensuite d'une
//  erreur dans une cellule et la corrige.
//
//  CE QUI SE PASSAIT. `korrigieren` branche sur `istVerteilt(dok)` : distribué
//  → version NEUVE chaînée ; non distribué → réécriture EN PLACE. Or ce geste
//  passe par `zustand(id, Z_GESENDET)`, et `zustandSetzen` ne pose AUCUNE
//  marque `verteilt`. La correction se posait donc en place : la feuille que le
//  destinataire a déjà en main et la version rangée dans la maison diffèrent,
//  **sous le même numéro de version**.
//
//  LA RÈGLE DE LA MAISON, ÉCRITE TROIS FOIS :
//   · concept LN digital §3.3 / §6.1, cité dans `korrigieren` lui-même :
//     « Toute correction après cet envoi produit une version suivante, même
//     sans signature. Les destinataires voient quelle version remplace
//     laquelle ; un PDF déjà transmis reste retrouvable tel qu'il est parti. »
//   · `ablage.js` l.1222, qui tranche ce qui fige et ce qui ne fige pas :
//     « `versenden` et `teilen` figent, eux : la pièce a quitté la maison. »
//     Un document déclaré parti par courriel ou sur papier a quitté la maison
//     tout autant — c'est même la seule chose que ce bouton affirme.
//   · `DOKUMENT_UEBERGAENGE` refuse déjà de revenir d'« abgelehnt » : une
//     décision close ne se réécrit pas.
//
//  ROUGE AVANT : ① et ② (aucune version suivante, la pièce partie réécrite).
//  ③ est le témoin qui garde l'autre moitié : un BROUILLON, lui, se corrige
//  toujours en place — ce correctif ne fige pas ce qui n'est pas parti.
//
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { return liste; },
    async sende(n) { return n; },
  },
}));

const { MEM, setDemo, sGet } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { Z_GESENDET, Z_ENTWURF } = await import("../objekt.js");
const { istVerteilt } = await import("../vertrauen.js");
const { LNW_VORLAGE_ID } = await import("../../lnwVordruck.js");
const { LNW_INFRAGO } = await import("../../kunden.js");
await import("jspdf");
await import("jspdf-autotable");

//  Un VRAI modèle de Leistungsnachweis : `korrigieren` ne s'applique qu'à eux
//  (`istLnwVorlage`, korrektur.js — « ni la Checkliste ni la Kontrolle ne
//  reviennent au LN-Manager »), et c'est la porte de ce banc.
const VORLAGE = LNW_VORLAGE_ID(LNW_INFRAGO);
const GABARIT = {
  id: VORLAGE, version: "1", titel: "Leistungsnachweis",
  kopf: [{ feld: "akte", label: "AKTE" }],
  abschnitte: [{ art: "felder", titel: "A", felder: [{ feld: "bemerkung", label: "Bemerkung" }] }],
  unterschriften: [{ label: "Ort, Datum" }],
};
const KORREKTUR = [{ art: "feld", feld: "bemerkung", wert: "korrigiert" }];

const alle = async () => await sGet(DOKUMENTE_KEY, []);
const dok = async () => (await alle())[0];

async function entwurf() {
  const e = await dokumentAblage.entwurfAnlegen({
    vorlage: VORLAGE, vorlageVersion: "1", akte: "AKTE-GES", baustelle: "28.09-04.10.26|0",
    zeitraum: { von: "2026-09-28", bis: "2026-10-04" },
    felder: { akte: { wert: "AKTE-GES", schicht: "plan", herkunft: "Aktenregister" },
      bemerkung: { wert: "ursprünglich", schicht: "plan", herkunft: "Wochenplan" } },
    von: "Clara Muster",
  });
  expect(e.refus, JSON.stringify(e.refus || {})).toBeFalsy();
  return e.dokument;
}

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Clara Muster", drole: "disposition" });
});

//  `schalter: true` : l'interrupteur `schon_unterwegs_streng` passé À LA MAIN
//  (A.chef-lib, 11.11.2026 — cf. schonUnterwegsStreng.js). Éteint, le critère
//  reste `istVerteilt` ; c'est le bloc du bas qui le mesure.
describe("korrigieren · INTERRUPTEUR ALLUMÉ : une pièce déclarée partie hors de l'app ne se réécrit pas", () => {
  it("① après « Als gesendet markieren », la correction fait la version SUIVANTE", async () => {
    const e = await entwurf();
    const z = await dokumentAblage.zustand(e.id, Z_GESENDET, { von: "Clara Muster", grund: "Dokument versenden" });
    expect(z.refus, JSON.stringify(z.refus || {})).toBeFalsy();

    const parti = await dok();
    expect(parti.zustand).toBe(Z_GESENDET);
    // LE TÉMOIN DU TROU : ce geste ne pose aucune marque de distribution.
    // C'est un fait du modèle, pas une erreur ; c'est pour cela que
    // `korrigieren` ne peut pas se fier à elle seule.
    expect(istVerteilt(parti), "ce geste ne pose pas la marque `verteilt`").toBe(false);
    const alteVersion = parti.version;

    const k = await dokumentAblage.korrigieren(parti.id, GABARIT, {
      aenderungen: KORREKTUR, von: "Clara Muster", grund: "Tippfehler in der Menge", schalter: true,
    });
    expect(k.refus, JSON.stringify(k.refus || {})).toBeFalsy();
    expect(k.neueVersion, "← rouge avant : la pièce partie était réécrite en place").toBe(true);
    expect(k.vorgaenger).toBe(parti.id);

    // LA PIÈCE PARTIE N'A PAS BOUGÉ : c'est elle que le destinataire a en main.
    const liste = await alle();
    expect(liste.length, "deux versions, chaînées").toBe(2);
    const alt = liste.find((d) => d.id === parti.id);
    expect(alt.felder.bemerkung.wert, "la version partie garde sa valeur").toBe("ursprünglich");
    expect(alt.version).toBe(alteVersion);
    expect(alt.zustand, "et son état").toBe(Z_GESENDET);

    // LA SUITE PORTE LA CORRECTION, et elle est vierge de ce qu'une version
    // neuve doit être vierge (`neueVersion`, objekt.js).
    const neu = liste.find((d) => d.id === k.dokument.id);
    expect(neu.felder.bemerkung.wert).toBe("korrigiert");
    expect(neu.vorgaenger).toBe(parti.id);
    expect(neu.version).not.toBe(alteVersion);
    expect(neu.zustand).toBe(Z_ENTWURF);
    expect(istVerteilt(neu)).toBe(false);
  });

  it("② UNE FASSUNG N'A QU'UNE SUITE, ici aussi : la seconde correction est refusée NOMMÉE", async () => {
    const e = await entwurf();
    await dokumentAblage.zustand(e.id, Z_GESENDET, { von: "Clara Muster" });
    const parti = await dok();

    const un = await dokumentAblage.korrigieren(parti.id, GABARIT, { aenderungen: KORREKTUR, von: "Clara Muster", schalter: true });
    expect(un.neueVersion).toBe(true);
    const deux = await dokumentAblage.korrigieren(parti.id, GABARIT, {
      aenderungen: [{ art: "feld", feld: "bemerkung", wert: "noch anders" }], von: "Clara Muster", schalter: true,
    });
    expect(deux.refus, "la chaîne ne bifurque pas").toBeTruthy();
    expect(deux.refus.code).toBe("schon_nachfolger");
    expect(deux.refus.nachfolger).toBe(un.dokument.id);
    // Et rien n'a été rangé : la pièce partie est toujours intacte.
    const alt = (await alle()).find((d) => d.id === parti.id);
    expect(alt.felder.bemerkung.wert).toBe("ursprünglich");
  });

  it("③ TÉMOIN — un BROUILLON se corrige toujours EN PLACE", async () => {
    const e = await entwurf();
    const k = await dokumentAblage.korrigieren(e.id, GABARIT, { aenderungen: KORREKTUR, von: "Clara Muster" });
    expect(k.refus, JSON.stringify(k.refus || {})).toBeFalsy();
    expect(k.neueVersion, "rien n'est parti : aucune version neuve").toBeFalsy();
    const liste = await alle();
    expect(liste.length, "une seule pièce").toBe(1);
    expect(liste[0].felder.bemerkung.wert).toBe("korrigiert");
    expect(liste[0].id).toBe(e.id);
  });
});

// ============================================================
//  L'INTERRUPTEUR ÉTEINT — c'est le Standard et l'état de Prod. Le critère
//  redevient celui d'avant n°39 : la seule marque de distribution. Une pièce
//  seulement DÉCLARÉE partie se corrige donc en place, comme aujourd'hui ;
//  une pièce DISTRIBUÉE fait toujours la version suivante, parce que cette
//  lecture-là ne dépend pas de l'interrupteur (A.chef-lib, 11.11.2026).
// ============================================================
describe("korrigieren · INTERRUPTEUR ÉTEINT : le critère reste la marque de distribution", () => {
  it("« Als gesendet markieren » puis correction : EN PLACE, comme avant n°39", async () => {
    const e = await entwurf();
    await dokumentAblage.zustand(e.id, Z_GESENDET, { von: "Clara Muster" });
    const parti = await dok();
    expect(istVerteilt(parti)).toBe(false);
    const k = await dokumentAblage.korrigieren(parti.id, GABARIT, {
      aenderungen: KORREKTUR, von: "Clara Muster", schalter: false,
    });
    expect(k.refus, JSON.stringify(k.refus || {})).toBeFalsy();
    expect(k.neueVersion, "éteint : aucune version neuve").toBeFalsy();
    const liste = await alle();
    expect(liste.length, "une seule pièce").toBe(1);
    expect(liste[0].felder.bemerkung.wert).toBe("korrigiert");
  });

  it("éteint aussi sans personne pour passer l'interrupteur : la carte est absente en banc", async () => {
    const e = await entwurf();
    await dokumentAblage.zustand(e.id, Z_GESENDET, { von: "Clara Muster" });
    const k = await dokumentAblage.korrigieren((await dok()).id, GABARIT, {
      aenderungen: KORREKTUR, von: "Clara Muster",
    });
    expect(k.refus).toBeFalsy();
    expect(k.neueVersion, "au moindre doute : ÉTEINT").toBeFalsy();
    expect((await alle()).length).toBe(1);
  });

  it("mais une pièce DISTRIBUÉE fait la version suivante, interrupteur ou non", async () => {
    const e = await entwurf();
    const ex = await dokumentAblage.exportieren(e.id, GABARIT, { von: "Clara Muster" });
    expect(ex.refus, JSON.stringify(ex.refus || {})).toBeFalsy();
    const g = await dokumentAblage.geteilt((await dok()).id, { von: "Clara Muster" });
    expect(g.refus, JSON.stringify(g.refus || {})).toBeFalsy();
    expect(istVerteilt(await dok()), "la marque est posée").toBe(true);
    const k = await dokumentAblage.korrigieren((await dok()).id, GABARIT, {
      aenderungen: KORREKTUR, von: "Clara Muster", schalter: false,
    });
    expect(k.refus, JSON.stringify(k.refus || {})).toBeFalsy();
    expect(k.neueVersion, "cette lecture-là ne dépend pas de l'interrupteur").toBe(true);
    expect((await alle()).length).toBe(2);
  }, 60000);
});
