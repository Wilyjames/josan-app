// ============================================================
//  05.09.2026 · DÉCISION 15 DE WILFRID — LA MOITIÉ QUI MANQUAIT.
//
//  docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, ligne 15 :
//      « Antrag qui chevauche un congé approuvé (S36) : RÜCKFRAGE — décision
//        suspendue, l'homme est interrogé. (reco) »
//
//  CE QUI AVAIT ÉTÉ FAIT CE MATIN (vagues coupées à 10 h 55) : la règle pure
//  `ueberschneidungVerdikt` (antraege/logic.js), son mot
//  `RUECKFRAGE_UEBERSCHNEIDUNG`, et l'écran de décision qui l'applique
//  (App.jsx, `setStatus`). Mesuré par le banc S25.
//
//  CE QUI MANQUAIT, ET QUE CE BANC TIENT. Poser un état ne suffit pas : il
//  faut que quelqu'un puisse encore LE VOIR et LE REPRENDRE, et que l'homme
//  interrogé comprenne ce qu'on lui dit. Trois trous, tous mesurés ici :
//
//   ① `antragStatusMeldung` — le bâtisseur du message envoyé au Mitarbeiter —
//     ne connaissait QUE cinq états. Le sixième tombait dans le repli et
//     l'homme lisait « ℹ Urlaub — rueckfrage » : le mot-machine, dans une
//     langue qui n'est celle de personne. C'est le n°219 (« un acte annonce
//     SON nom ») reproduit sur l'état neuf.
//   ② l'écran des Anträge n'avait AUCUN groupe `rueckfrage` : la demande
//     suspendue disparaissait de la vue de celui qui venait de la suspendre.
//     Une décision qui fait disparaître son objet n'est pas une Rückfrage.
//   ③ les boutons de décision ne s'affichaient que pour `eingereicht` et
//     `in_pruefung` : même retrouvée, la demande n'aurait plus jamais pu être
//     tranchée. « Décision suspendue » serait devenu un refus déguisé.
//
//  AUCUNE CLEF i18N N'EST CRÉÉE : « Rückfrage » existe déjà dans les cinq
//  langues (src/i18n.auto.js) — elle n'était pas appelée.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { antragStatusMeldung, abwesenheitUeberschneidung,
  ueberschneidungZeitraum, ueberschneidungWort } from "../../abwesenheit/logic.js";
import { ueberschneidungVerdikt, RUECKFRAGE_UEBERSCHNEIDUNG } from "../logic.js";
import I18N from "../../../i18n.auto.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const ENTSCHEIDUNGEN = readFileSync(
  new URL("../../../../docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md", import.meta.url), "utf8");
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

// Le terrain de S25/S36 : Barbu pose 14→18.09, on l'accorde ; il repose
// 17→19.09.
const ERSTER = { id: "a-1", typ: "urlaub", name: "Barbu", von: "2026-09-14",
  bis: "2026-09-18", status: "genehmigt" };
const ZWEITER = { typ: "urlaub", name: "Barbu", von: "2026-09-17", bis: "2026-09-19" };

describe("DÉCISION 15 ① l'homme interrogé lit un mot, pas un état-machine", () => {
  it("la décision est bien celle-là, et elle est écrite", () => {
    expect(ENTSCHEIDUNGEN)
      .toMatch(/Antrag qui chevauche un congé approuvé \(S36\)[^|]*\|\s*\*\*Rückfrage\*\*/);
  });

  it("`antragStatusMeldung` connaît le sixième état — il ne tombe plus dans le repli", () => {
    const m = antragStatusMeldung("rueckfrage");
    expect(m.label, "le mot-machine n'arrive JAMAIS chez le Mitarbeiter").not.toBe("rueckfrage");
    expect(m.label).toBe("Rückfrage");
    expect(m.zeichen, "et son signe n'est pas celui de l'inconnu (ℹ)").not.toBe("ℹ");
  });

  it("… et ce libellé est une clef traduite dans les CINQ langues — aucune n'est créée ici", () => {
    const clef = antragStatusMeldung("rueckfrage").label;
    for (const l of SPRACHEN) {
      expect(I18N[l] && I18N[l][clef], `« ${clef} » manque en ${l}`).toBeTruthy();
      expect(I18N[l][clef], `« ${clef} » non traduit en ${l}`).not.toBe(clef);
    }
  });

  it("les SIX états rendent une clef traduite — la garde vaut pour toute la famille", () => {
    // La vraie clause n'est pas « le libellé diffère du statut » (« genehmigt »
    // est les deux à la fois, et c'est bien) : c'est que le libellé soit un mot
    // que l'homme LIT DANS SA LANGUE. « rueckfrage » n'en était pas un.
    for (const st of ["eingereicht", "in_pruefung", "genehmigt", "abgelehnt", "storniert", "rueckfrage"]) {
      const { label } = antragStatusMeldung(st);
      for (const l of SPRACHEN) {
        expect(I18N[l] && I18N[l][label], `l'état ${st} arrive en ${l} comme « ${label} », non traduit`)
          .toBeTruthy();
      }
    }
    // …et un état VRAIMENT inconnu se montre tel quel, jamais déguisé en refus.
    expect(antragStatusMeldung("wasauchimmer")).toEqual({ zeichen: "ℹ", label: "wasauchimmer" });
  });

  it("la question part AVEC le message : une Rückfrage sans son objet est une attente vide", () => {
    const k = abwesenheitUeberschneidung([ERSTER], ZWEITER);
    expect(k, "le conflit du terrain S25 est bien lu").toBeTruthy();
    const frage = ueberschneidungZeitraum(k) + " — " + ueberschneidungWort(k)
      + " · " + RUECKFRAGE_UEBERSCHNEIDUNG;
    expect(frage, "la période en conflit est NOMMÉE").toMatch(/17\.09|2026-09-17/);
    expect(frage, "et l'homme sait ce qu'on lui demande")
      .toContain("welcher Zeitraum gilt?");
    expect(APP, "l'écran assemble bien la question avant de la poser")
      .toContain("RUECKFRAGE_UEBERSCHNEIDUNG");
    expect(APP, "et il la joint au message du Mitarbeiter, pas seulement au journal")
      .toContain('status==="rueckfrage"&&grund');
  });
});

describe("DÉCISION 15 ② la demande suspendue reste VISIBLE et REPRENABLE", () => {
  /** Le tableau des groupes de l'écran Anträge, lu dans le source. */
  const gruppen = () => {
    const m = APP.match(/const groups=\[(.*?)\];/);
    expect(m, "l'écran des Anträge déclare toujours ses groupes").toBeTruthy();
    return [...m[1].matchAll(/\["([a-z_]+)","([^"]+)"\]/g)].map((x) => [x[1], x[2]]);
  };

  it("un groupe porte l'état `rueckfrage` — la demande ne disparaît plus de l'écran", () => {
    const g = gruppen();
    const zeile = g.find(([st]) => st === "rueckfrage");
    expect(zeile, "sans ce groupe, suspendre = perdre").toBeTruthy();
    expect(zeile[1], "et il porte le mot de la maison, traduit chez le lecteur").toBe("Rückfrage");
  });

  it("… et il se lit AVANT les décisions finies : c'est un état de travail, pas une archive", () => {
    const ord = gruppen().map(([st]) => st);
    expect(ord.indexOf("rueckfrage")).toBeGreaterThan(ord.indexOf("in_pruefung"));
    expect(ord.indexOf("rueckfrage")).toBeLessThan(ord.indexOf("genehmigt"));
  });

  it("les boutons de décision restent offerts sur une Rückfrage — sinon la suspension est définitive", () => {
    expect(APP, "la branche qui porte Genehmigen / Ablehnen s'ouvre aussi à l'état suspendu")
      .toContain('{(st==="eingereicht"||st==="in_pruefung"||st==="rueckfrage")?(darfEntscheiden(a.typ)?');
  });

  it("… et celui qui reprend voit d'abord ce que l'absence toucherait", () => {
    expect(APP, "le panneau d'impact suit la même famille d'états")
      .toContain('(st==="eingereicht"||st==="in_pruefung"||st==="rueckfrage")&&(()=>{');
  });

  it("le Mitarbeiter, chez lui, lit « Rückfrage » et non le mot-machine", () => {
    expect(APP, "la seule pastille d'état qui affichait un mot-machine")
      .toContain('tt(a.status==="rueckfrage"?"Rückfrage":a.status)');
  });
});

describe("DÉCISION 15 ③ la règle pure n'a pas bougé d'un cran", () => {
  it("seule une absence EN VIGUEUR suspend, et seulement un ACCORD", () => {
    expect(ueberschneidungVerdikt("genehmigt", { inKraft: true })).toEqual({ status: "rueckfrage" });
    expect(ueberschneidungVerdikt("genehmigt", { inKraft: false }),
      "deux demandes ouvertes qui se suspendraient ne seraient plus tranchables").toBeNull();
    for (const st of ["abgelehnt", "in_pruefung", "storniert", "eingereicht", "rueckfrage"]) {
      expect(ueberschneidungVerdikt(st, { inKraft: true }), `une décision « ${st} » ne crée aucune absence`).toBeNull();
    }
  });

  it("le doute ne suspend jamais : sans conflit lu, la décision suit son cours", () => {
    expect(ueberschneidungVerdikt("genehmigt", null)).toBeNull();
    expect(ueberschneidungVerdikt("genehmigt", undefined)).toBeNull();
    expect(ueberschneidungVerdikt(null, { inKraft: true })).toBeNull();
  });

  it("… et ce n'est JAMAIS un refus : la décision 15 ne connaît que la suspension", () => {
    const v = ueberschneidungVerdikt("genehmigt", { inKraft: true });
    expect(v.status).toBe("rueckfrage");
    expect(v.status).not.toBe("abgelehnt");
  });
});
