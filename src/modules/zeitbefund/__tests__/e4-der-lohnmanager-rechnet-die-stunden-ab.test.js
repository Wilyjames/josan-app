import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  Wortlaut 222 : « le lohn manager doit egalement avoir la possibilite de reajuster les heures de tout le monde. il doitavoir ce que le systeme propose et ce que lui il abrechnen aufinal..mais quand il s eloigne de ce que le systeme propose..il doit pouvoir s expliquer sous l oeil attentif du geschaftfuhrer , teamleiter et l admin »
//  Wortlaut 223 : « parcek le lohnmanager peut avoir des infos sur le terrain qui ne sont pas erfass par le systeme..pour quelque raison que ce soit il peut ajouter ou retirer des heures,,aux mitarbeiter..mais ca doit etre streng geregelt..il doit obligatoirement s expliquer.. »
//  Wortlaut 219 : le concept de professionnalisation, update 16 (phase E).
//
//  E4 · ÉTAGE UNITÉ — LES RÈGLES PURES DU DÉCOMPTE.
//  30.09.2026.
//
//  CE QUE CET ÉTAGE MESURE, ET CE QU'IL NE MESURE PAS. Il ne touche aucun
//  magasin : il interroge les fonctions pures de `abrechnung.js`, une par
//  une, sur des mondes inventés. L'étage CHAÎNE, dans le fichier voisin, joue
//  les mêmes règles à travers les portes et mesure ce qui est ÉCRIT — parce
//  qu'une règle juste que rien n'appelle ne protège personne
//  ([[declencheur-manquant]]).
//
//  LES QUATRE ÉTATS QU'IL SÉPARE, ET QUI SONT TOUT LE SUJET :
//   · une proposition mesurée et un décompte : l'écart se chiffre ;
//   · un décompte SANS proposition : l'écart vaut le décompte entier, et il
//     le DIT (`vorschlagFehlt`) — c'est le motif « Einsatz nicht erfasst » ;
//   · aucun décompte : `null`, il n'y a rien à comparer ;
//   · un taux inconnu : les minutes se disent, les euros valent `null`.
//  Aucun de ces quatre ne se replie sur un autre, et surtout aucun ne se
//  replie sur zéro ([[ein-unbekanntes-als-tatsache-zeigen]]).
//
//  DONNÉES INVENTÉES ET DITES TELLES : noms de fantaisie, chantier
//  « E4-PRÜFSTAND », semaine du 21.09.2026. Rien de personnel n'entre ici.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ABRECHNUNG_ART, ABRECHNUNG_KATEGORIEN, ABRECHNUNG_KATEGORIE_IDS,
  ABRECHNUNG_ROLLEN, BLICK_ROLLEN, BLICK_ZIELE,
  ABRECHNUNG_FALSCHE_ROLLE, ABRECHNUNG_OHNE_KATEGORIE,
  ABRECHNUNG_KATEGORIE_UNBEKANNT, ABRECHNUNG_OHNE_TEXT,
  ABRECHNUNG_OHNE_MINUTEN, ABRECHNUNG_MINUTEN_UNGUELTIG,
  abrechnungFehler, abrechnungRolleFehler, blickRolleFehler,
  abrechnungVon, abweichungVon, artVon, blickStand, doppelwert,
  entscheidungsQuelleAbrechnung, istMitAbrechnung, letzteAbrechnung,
  minutenZahl, ungeseheneAbrechnungen, vorschlagVon,
} from "../abrechnung.js";
import { KORREKTUR_KATEGORIEN, GESEHEN_ROLLEN } from "../logic.js";
import { istEinsatz } from "../../../lib/lohn.js";

const MONTAG = "2026-09-21";
const NORA = "Nora Falkenbach";
const SATZ = 1850;   // 18,50 € de l'heure, en centimes — inventé

/** Un Zeitbefund de banc. Rien n'y est posé par défaut : ce que l'appel ne
 *  nomme pas vaut `null`, exactement comme `leererZeitbefund` le veut. */
const zb = ({ ist = null, plan = null, korrekturen = [], tag = MONTAG,
  name = NORA, maId = "ma-e4-erfunden" } = {}) => ({
  id: `zb|${tag}|${name}`, sid: "sid-e4-erfunden", tag,
  person: { name, maId }, plan, ist, korrekturen,
  abrechnung: null,
});

const abrEintrag = ({ minuten = 480, vorschlagMinuten = 420,
  kategorie = "schicht_vor_ort_geaendert", text = "Vor Ort eine Stunde länger",
  id = "abr-1", version = 1, satz = SATZ, gesehenVon = null,
  zurueckgenommen = null, beleg = null } = {}) => ({
  id, art: ABRECHNUNG_ART, kategorie, text, beleg, feld: "abrechnung",
  minuten, vorschlagMinuten, satzCentProStunde: satz,
  abweichungMinuten: minuten - vorschlagMinuten,
  abweichungCent: Math.round(((minuten - vorschlagMinuten) * satz) / 60),
  version, akteur: "Lohn (erfunden)", rolle: "lohn",
  ts: "2026-09-30T09:00:00.000Z", gesehen: null, gesehenVon, zurueckgenommen,
});

// ============================================================
//  ① LES QUATRE MOTIFS — CEUX DU CONCEPT, ET PAS D'AUTRES.
// ============================================================
describe("E4 ① les quatre motifs de l'update 16, et la liste commune qui les porte", () => {
  it("les quatre identifiants sont exactement ceux que le concept énumère", () => {
    expect(ABRECHNUNG_KATEGORIE_IDS).toEqual([
      "einsatz_nicht_erfasst", "schicht_vor_ort_geaendert",
      "fehler_im_plan", "sonstiges",
    ]);
  });

  it("les libellés viennent du catalogue commun — jamais d'une seconde liste", () => {
    // La preuve que rien n'est recopié : chaque libellé rendu ici se retrouve
    // au mot près dans `KORREKTUR_KATEGORIEN`. Une copie divergerait au
    // premier correctif, et personne ne le verrait (doctrine S-072).
    expect(ABRECHNUNG_KATEGORIEN.length).toBe(4);
    for (const k of ABRECHNUNG_KATEGORIEN) {
      const im = KORREKTUR_KATEGORIEN.find((x) => x.id === k.id);
      expect(im, `${k.id} manque au catalogue commun`).toBeTruthy();
      expect(k.label).toBe(im.label);
    }
    expect(ABRECHNUNG_KATEGORIEN.map((k) => k.label)).toEqual([
      "Einsatz nicht erfasst", "Schicht vor Ort verlängert oder verkürzt",
      "Fehler im Plan", "Sonstiges",
    ]);
  });

  it("`sonstiges` n'a PAS été dédoublé : un mot, un identifiant", () => {
    const n = KORREKTUR_KATEGORIEN.filter((k) => k.id === "sonstiges").length;
    expect(n, "deux entrées pour « Sonstiges »").toBe(1);
  });

  it("les six motifs d'avant l'update 16 sont tous restés", () => {
    for (const id of ["tippfehler", "falsche_person", "zeit_falsch",
      "nachgemeldet", "abwesenheit_falsch", "sonstiges"]) {
      expect(KORREKTUR_KATEGORIEN.some((k) => k.id === id), id).toBe(true);
    }
  });
});

// ============================================================
//  ② LES DEUX CERCLES DE PROFILS — CEUX QUI DÉCOMPTENT, CEUX QUI REGARDENT.
// ============================================================
describe("E4 ② trois corrigent, trois regardent, et ce ne sont pas les mêmes", () => {
  it("« Corrigent : Lohnbuchhaltung, Geschäftsführung, Administrator »", () => {
    expect([...ABRECHNUNG_ROLLEN].sort()).toEqual(["chefin", "lohn", "master"]);
    for (const r of ["lohn", "chefin", "master"])
      expect(abrechnungRolleFehler(r), r).toBe("");
  });

  it("l'Einsatzleitung, le Teamleiter et le LN-Management sont REFUSÉS, et le refus dit pourquoi", () => {
    // Ils entrent bien dans le domaine `zeitbefund` (clause 226) : ils
    // saisissent des heures. Ils ne décomptent pas une paie, et la règle
    // RESSERRE la garde de domaine au lieu de l'élargir.
    for (const r of ["einsatzleiter", "teamleiter", "lnb", "verwaltung", ""]) {
      expect(abrechnungRolleFehler(r), r).toBe(ABRECHNUNG_FALSCHE_ROLLE);
    }
    expect(ABRECHNUNG_FALSCHE_ROLLE).toMatch(/Lohnbuchhaltung/);
    expect(ABRECHNUNG_FALSCHE_ROLLE).toMatch(/Administrator/);
  });

  it("les trois regards sont ceux de la clause 222, repris de la clause 226", () => {
    expect([...BLICK_ROLLEN].sort()).toEqual(["chefin", "master", "teamleiter"]);
    expect([...BLICK_ROLLEN]).toEqual([...GESEHEN_ROLLEN]);
    for (const r of BLICK_ROLLEN) expect(blickRolleFehler(r), r).toBe("");
    expect(blickRolleFehler("lohn")).toMatch(/gesehen/);
  });

  it("les destinataires de la cloche sont DÉRIVÉS des trois rôles", () => {
    expect(BLICK_ZIELE).toEqual(["dispo:chefin", "dispo:teamleiter", "dispo:master"]);
    expect(BLICK_ZIELE.length).toBe(BLICK_ROLLEN.length);
  });
});

// ============================================================
//  ③ LA RÈGLE STRICTE — SANS MOTIF, LA PORTE REFUSE (clause 223).
// ============================================================
describe("E4 ③ « ca doit etre streng geregelt..il doit obligatoirement s expliquer »", () => {
  it("sans catégorie : refusé, et le refus nomme ce qui manque", () => {
    expect(abrechnungFehler({ kategorie: "", text: "x", minuten: 60 }))
      .toBe(ABRECHNUNG_OHNE_KATEGORIE);
    expect(ABRECHNUNG_OHNE_KATEGORIE).toMatch(/Pflicht/);
  });

  it("une catégorie hors des quatre : refusée — même si le catalogue commun la connaît", () => {
    // `tippfehler` est une catégorie valide POUR UNE NOTE. Elle ne l'est pas
    // pour un décompte : le concept ferme la liste à quatre, et une faute de
    // frappe n'est pas un fait du terrain.
    expect(abrechnungFehler({ kategorie: "tippfehler", text: "x", minuten: 60 }))
      .toBe(ABRECHNUNG_KATEGORIE_UNBEKANNT);
  });

  it("sans texte : refusé — « la catégorie dit quoi, le texte dit le fait »", () => {
    expect(abrechnungFehler({ kategorie: "fehler_im_plan", text: "   ", minuten: 60 }))
      .toBe(ABRECHNUNG_OHNE_TEXT);
  });

  it("sans minutes : refusé — et un champ VIDE n'est pas zéro", () => {
    expect(abrechnungFehler({ kategorie: "fehler_im_plan", text: "x", minuten: null }))
      .toBe(ABRECHNUNG_OHNE_MINUTEN);
    expect(abrechnungFehler({ kategorie: "fehler_im_plan", text: "x", minuten: "" }))
      .toBe(ABRECHNUNG_OHNE_MINUTEN);
  });

  it("des minutes impossibles : refusées, et la borne est dite", () => {
    for (const v of [-1, 1441, 7.5, "abc", NaN, Infinity]) {
      expect(abrechnungFehler({ kategorie: "fehler_im_plan", text: "x", minuten: v }),
        String(v)).toBe(ABRECHNUNG_MINUTEN_UNGUELTIG);
    }
  });

  it("ZÉRO PASSE, et c'est la clause 223 : on peut RETIRER toutes les heures", () => {
    expect(abrechnungFehler({ kategorie: "einsatz_nicht_erfasst",
      text: "War an dem Tag gar nicht da", minuten: 0 })).toBe("");
    expect(minutenZahl(0)).toBe(0);
    expect(minutenZahl(null)).toBe(null);
    expect(minutenZahl("")).toBe(null);
  });

  it("un décompte complet passe, dans les quatre catégories", () => {
    for (const id of ABRECHNUNG_KATEGORIE_IDS) {
      expect(abrechnungFehler({ kategorie: id, text: "Fakt vom Einsatzort",
        minuten: 465 }), id).toBe("");
    }
  });
});

// ============================================================
//  ④ LA PROPOSITION DU SYSTÈME — ET LE TROISIÈME SILENCE.
// ============================================================
describe("E4 ④ ce que le système propose, et quand il ne propose rien", () => {
  it("un relevé TRANCHÉ l'emporte sur le plan, comme `istEinsatz` le décide depuis toujours", () => {
    const v = vorschlagVon(zb({
      plan: { von: "07:00", bis: "15:00", netto: 450 },
      ist: { von: "07:00", bis: "16:00", abgleich: "ok" },
    }));
    expect(v.herkunft).toBe("ist");
    // 9 h brutes moins 45 min de pause (la règle de la maison) = 495.
    expect(v.minuten).toBe(495);
    expect(v.von).toBe("07:00");
  });

  it("un relevé NON tranché ne l'emporte pas : le plan reste la proposition", () => {
    const v = vorschlagVon(zb({
      plan: { von: "07:00", bis: "15:00", netto: 450 },
      ist: { von: "07:00", bis: "16:00", abgleich: "offen" },
    }));
    expect(v.herkunft).toBe("plan");
    expect(v.minuten).toBe(450);
  });

  it("ni relevé ni plan : `null`, et JAMAIS zéro", () => {
    const v = vorschlagVon(zb());
    expect(v).toEqual({ minuten: null, herkunft: null, von: null, bis: null });
  });

  it("un Zeitbefund absent ne fabrique pas de proposition", () => {
    expect(vorschlagVon(null).minuten).toBe(null);
    expect(vorschlagVon(undefined).herkunft).toBe(null);
  });
});

// ============================================================
//  ⑤ L'ÉCART, EN MINUTES ET EN EUROS.
// ============================================================
describe("E4 ⑤ l'écart se chiffre, et ce qu'on ignore se dit", () => {
  it("plus d'heures : minutes et euros positifs, arrondis UNE fois", () => {
    const a = abweichungVon({ vorschlagMinuten: 420, abrechnungMinuten: 480,
      satzCentProStunde: SATZ });
    expect(a.minuten).toBe(60);
    expect(a.richtung).toBe("mehr");
    expect(a.euroCent).toBe(1850);
    expect(a.vorschlagFehlt).toBe(false);
    expect(a.satzBekannt).toBe(true);
  });

  it("moins d'heures : l'écart est négatif, des deux côtés (clause 223)", () => {
    const a = abweichungVon({ vorschlagMinuten: 480, abrechnungMinuten: 0,
      satzCentProStunde: SATZ });
    expect(a.minuten).toBe(-480);
    expect(a.richtung).toBe("weniger");
    expect(a.euroCent).toBe(-14800);
  });

  it("le même nombre des deux côtés : écart nul, et il se DIT « gleich »", () => {
    const a = abweichungVon({ vorschlagMinuten: 450, abrechnungMinuten: 450,
      satzCentProStunde: SATZ });
    expect(a.minuten).toBe(0);
    expect(a.richtung).toBe("gleich");
    expect(a.euroCent).toBe(0);
  });

  it("SANS PROPOSITION, l'écart vaut le décompte ENTIER — et il le dit", () => {
    // C'est le motif « Einsatz nicht erfasst » : le système ne savait rien de
    // cette journée. Répondre « écart nul » aurait caché exactement le cas
    // que la clause 223 décrit.
    const a = abweichungVon({ vorschlagMinuten: null, abrechnungMinuten: 300,
      satzCentProStunde: SATZ });
    expect(a.minuten).toBe(300);
    expect(a.vorschlagFehlt).toBe(true);
    expect(a.euroCent).toBe(9250);
  });

  it("taux inconnu : les minutes se disent, les euros valent `null`", () => {
    const a = abweichungVon({ vorschlagMinuten: 420, abrechnungMinuten: 480 });
    expect(a.minuten).toBe(60);
    expect(a.satzBekannt).toBe(false);
    expect(a.euroCent, "un 0,00 € se lirait « ça ne coûte rien »").toBe(null);
  });

  it("sans décompte, il n'y a rien à comparer : `null`, et pas un écart nul", () => {
    expect(abweichungVon({ vorschlagMinuten: 420, abrechnungMinuten: null })).toBe(null);
    expect(abweichungVon({})).toBe(null);
  });
});

// ============================================================
//  ⑥ LA LISTE APPEND-ONLY — LE DERNIER QUI TIENNE.
// ============================================================
describe("E4 ⑥ une correction ne s'écrase pas, et une reprise n'efface pas", () => {
  it("une note d'avant l'update 16 reste une note, pas un décompte", () => {
    expect(artVon({ id: "k1", kategorie: "tippfehler", text: "x" })).toBe("notiz");
    expect(artVon(abrEintrag())).toBe(ABRECHNUNG_ART);
    expect(artVon(null)).toBe("notiz");
  });

  it("le décompte en vigueur est le DERNIER non repris", () => {
    const liste = [
      { id: "k0", kategorie: "tippfehler", text: "note" },
      abrEintrag({ id: "a1", minuten: 400, version: 1 }),
      abrEintrag({ id: "a2", minuten: 480, version: 2 }),
    ];
    expect(letzteAbrechnung(liste).id).toBe("a2");
  });

  it("une reprise rend la main au précédent — et n'efface rien", () => {
    const liste = [
      abrEintrag({ id: "a1", minuten: 400, version: 1 }),
      abrEintrag({ id: "a2", minuten: 480, version: 2,
        zurueckgenommen: { von: "GF", rolle: "chefin", ts: "2026-09-30T10:00:00.000Z",
          grund: "Zahl war falsch abgetippt" } }),
    ];
    expect(letzteAbrechnung(liste).id).toBe("a1");
    expect(liste.length, "la reprise n'a pas retiré la ligne").toBe(2);
  });

  it("tout repris : plus de décompte du tout, et `null` n'est pas zéro", () => {
    const liste = [abrEintrag({ id: "a1",
      zurueckgenommen: { von: "GF", rolle: "chefin", ts: "x", grund: "y" } })];
    expect(letzteAbrechnung(liste)).toBe(null);
    expect(abrechnungVon(zb({ korrekturen: liste }))).toBe(null);
  });

  it("une liste absente n'est pas une liste vide", () => {
    expect(letzteAbrechnung(null)).toBe(null);
    expect(letzteAbrechnung(undefined)).toBe(null);
  });
});

// ============================================================
//  ⑦ LA DOUBLE VALEUR — LES DEUX NOMBRES, CÔTE À CÔTE.
// ============================================================
describe("E4 ⑦ « ce que le systeme propose ET ce que lui il abrechnen aufinal »", () => {
  const monde = zb({
    plan: { von: "07:00", bis: "15:00", netto: 420 },
    korrekturen: [abrEintrag({ minuten: 480, vorschlagMinuten: 420 })],
  });

  it("la proposition reste lisible APRÈS le décompte — elle n'est pas réécrite", () => {
    const d = doppelwert(monde);
    expect(d.vorschlag.minuten).toBe(420);
    expect(d.vorschlag.herkunft).toBe("plan");
    expect(d.abrechnung.minuten).toBe(480);
  });

  it("c'est le décompte qui commande — `massgeblich` le nomme", () => {
    expect(doppelwert(monde).massgeblich).toEqual({ minuten: 480, quelle: "abrechnung" });
  });

  it("sans décompte, c'est la proposition qui commande, et sa source est dite", () => {
    const d = doppelwert(zb({ plan: { von: "07:00", bis: "15:00", netto: 420 } }));
    expect(d.massgeblich).toEqual({ minuten: 420, quelle: "plan" });
    expect(d.abweichung).toBe(null);
    expect(d.blick).toBe(null);
  });

  it("LA PROPOSITION COMPARÉE EST CELLE DU JOUR DU DÉCOMPTE, pas celle d'aujourd'hui", () => {
    // Quelqu'un saisit le relevé APRÈS coup. Si l'écart se recalculait sur la
    // nouvelle proposition, le texte du Lohn-Manager ne collerait plus à son
    // nombre : il aurait expliqué un écart qui n'est plus celui qu'on lit.
    const apres = zb({
      plan: { von: "07:00", bis: "15:00", netto: 420 },
      ist: { von: "06:00", bis: "16:00", abgleich: "ok" },
      korrekturen: [abrEintrag({ minuten: 480, vorschlagMinuten: 420 })],
    });
    const d = doppelwert(apres);
    expect(d.vorschlag.herkunft, "la proposition d'aujourd'hui a changé").toBe("ist");
    expect(d.abweichung.minuten, "l'écart expliqué, lui, n'a pas bougé").toBe(60);
  });

  it("le taux ENREGISTRÉ fait foi sur celui d'aujourd'hui", () => {
    const d = doppelwert(monde, { satzCentProStunde: 9999 });
    expect(d.abweichung.euroCent).toBe(1850);
  });

  it("sans taux nulle part, l'euro reste inconnu et la minute se dit", () => {
    const sansSatz = zb({
      plan: { von: "07:00", bis: "15:00", netto: 420 },
      korrekturen: [abrEintrag({ satz: null })],
    });
    const d = doppelwert(sansSatz);
    expect(d.abweichung.minuten).toBe(60);
    expect(d.abweichung.euroCent).toBe(null);
  });
});

// ============================================================
//  ⑧ LES TROIS REGARDS.
// ============================================================
describe("E4 ⑧ « sous l oeil attentif du geschaftfuhrer , teamleiter et l admin »", () => {
  it("aucun regard posé : les trois sont ouverts, et rien n'est complet", () => {
    const s = blickStand(abrEintrag());
    expect(s.gesehen).toEqual([]);
    expect([...s.offen].sort()).toEqual(["chefin", "master", "teamleiter"]);
    expect(s.vollstaendig).toBe(false);
  });

  it("un regard sur trois : les deux autres restent NOMMÉS", () => {
    const s = blickStand(abrEintrag({ gesehenVon: {
      chefin: { von: "GF (erfunden)", rolle: "chefin", ts: "2026-09-30T11:00:00.000Z",
        kommentar: "Einverstanden" } } }));
    expect(s.gesehen.map((g) => g.rolle)).toEqual(["chefin"]);
    expect(s.gesehen[0].kommentar).toBe("Einverstanden");
    expect([...s.offen].sort()).toEqual(["master", "teamleiter"]);
    expect(s.vollstaendig).toBe(false);
  });

  it("les trois : complet — et pas avant", () => {
    const s = blickStand(abrEintrag({ gesehenVon: {
      chefin: { von: "GF", ts: "t1" },
      teamleiter: { von: "TL", ts: "t2" },
      master: { von: "Admin", ts: "t3" },
    } }));
    expect(s.offen).toEqual([]);
    expect(s.vollstaendig).toBe(true);
  });

  it("une marque vide ne compte pas pour un regard", () => {
    const s = blickStand(abrEintrag({ gesehenVon: { chefin: { von: "", ts: "" } } }));
    expect(s.gesehen).toEqual([]);
    expect(s.offen.length).toBe(3);
  });

  it("LE COMMENTAIRE EST FACULTATIF : « gesehen » sans un mot reste un regard", () => {
    const s = blickStand(abrEintrag({ gesehenVon: {
      teamleiter: { von: "TL", ts: "t2", kommentar: "" } } }));
    expect(s.gesehen.length).toBe(1);
    expect(s.gesehen[0].kommentar).toBe(null);
  });
});

// ============================================================
//  ⑨ CE QUE LA CLÔTURE LISTE, ET CE QUE LA FILE PORTE.
// ============================================================
describe("E4 ⑨ « la clôture du mois liste les écarts non vus »", () => {
  const vu = { chefin: { von: "GF", ts: "t" }, teamleiter: { von: "TL", ts: "t" },
    master: { von: "Ad", ts: "t" } };

  it("un décompte que les trois ont vu ne figure PAS dans la liste", () => {
    const l = ungeseheneAbrechnungen([
      zb({ korrekturen: [abrEintrag({ gesehenVon: vu })] }),
    ]);
    expect(l).toEqual([]);
  });

  it("un décompte vu par DEUX sur trois y figure, et nomme celui qui manque", () => {
    const l = ungeseheneAbrechnungen([
      zb({ plan: { von: "07:00", bis: "15:00", netto: 420, baustelle: "E4-PRÜFSTAND" },
        korrekturen: [abrEintrag({ gesehenVon: {
          chefin: vu.chefin, teamleiter: vu.teamleiter } })] }),
    ]);
    expect(l.length).toBe(1);
    expect(l[0].offen).toEqual(["master"]);
    expect(l[0].person.name).toBe(NORA);
    expect(l[0].baustelle).toBe("E4-PRÜFSTAND");
    expect(l[0].abweichung.minuten).toBe(60);
  });

  it("le mois filtre, et il filtre sur le jour du Befund", () => {
    const monde = [
      zb({ tag: "2026-09-21", korrekturen: [abrEintrag({ id: "a-sept" })] }),
      zb({ tag: "2026-10-05", korrekturen: [abrEintrag({ id: "a-okt" })] }),
    ];
    expect(ungeseheneAbrechnungen(monde, { monat: "2026-09" }).length).toBe(1);
    expect(ungeseheneAbrechnungen(monde, { monat: "2026-10" })[0].abrechnungId)
      .toBe("a-okt");
    expect(ungeseheneAbrechnungen(monde).length, "sans mois : tout").toBe(2);
  });

  it("UNE LISTE NON LUE N'EST PAS UNE LISTE VIDE", () => {
    expect(ungeseheneAbrechnungen(null)).toBe(null);
    expect(entscheidungsQuelleAbrechnung(null)).toBe(null);
    expect(ungeseheneAbrechnungen([])).toEqual([]);
  });

  it("la source de la file nomme la PERSONNE, pas le chantier", () => {
    // `objektLesen` (lib/entscheidungen.js) lit ses noms dans l'ordre `title`,
    // `baustelle`, `name`. Un chantier posé sans `title` s'afficherait à la
    // place de l'homme dont on parle.
    const q = entscheidungsQuelleAbrechnung([
      zb({ plan: { von: "07:00", bis: "15:00", netto: 420, baustelle: "E4-PRÜFSTAND" },
        korrekturen: [abrEintrag()] }),
    ]);
    expect(q[0].title).toBe(NORA);
    expect(q[0].baustelle).toBe("E4-PRÜFSTAND");
    expect(q[0].tag).toBe(MONTAG);
    expect(q[0].grund).toBe("Vor Ort eine Stunde länger");
  });
});

// ============================================================
//  ⑩ LE POINT DE LECTURE UNIQUE — ET LA PAIE QUI SUIT.
// ============================================================
describe("E4 ⑩ le décompte commande la paie, la proposition reste lisible", () => {
  const einsatz = { name: NORA, von: "07:00", bis: "15:00", net: 420,
    status: "geplant", funktion: "100 SI" };

  it("sans décompte, `istMitAbrechnung` rend la branche telle quelle", () => {
    const ist = { von: "07:00", bis: "15:00", abgleich: "ok", quelle: null };
    expect(istMitAbrechnung(ist, null)).toBe(ist);
    expect(istMitAbrechnung(null, null)).toBe(null);
  });

  it("avec décompte, la proposition part sous `vorschlag`, intacte", () => {
    const ist = { von: "07:00", bis: "15:00", abgleich: "ok", quelle: null };
    const r = istMitAbrechnung(ist, { minuten: 480 });
    expect(r.vorschlag).toBe(ist);
    expect(r.abrechnung.minuten).toBe(480);
    expect(r.von, "les bornes de la proposition ne bougent pas").toBe("07:00");
  });

  it("SANS RELEVÉ DU TOUT, le squelette ne porte QUE des champs vides", () => {
    // « Einsatz nicht erfasst » : le décompte crée des heures là où le système
    // n'en avait aucune. Le squelette ne doit fabriquer ni horaire ni zéro.
    const r = istMitAbrechnung(null, { minuten: 300 });
    expect(r.vorschlag, "et la proposition reste NULLE, pas vide").toBe(null);
    expect(r.von).toBe(null);
    expect(r.bis).toBe(null);
    expect(r.abgleich).toBe(null);
    expect(r.abrechnung.minuten).toBe(300);
  });

  it("`istEinsatz` retient le décompte, et il le DIT", () => {
    const r = istEinsatz(einsatz, istMitAbrechnung(
      { von: "07:00", bis: "15:00", abgleich: "ok" }, { minuten: 480 }));
    expect(r.e.net).toBe(480);
    expect(r.ist).toBe(true);
    expect(r.abrechnung).toBe(true);
  });

  it("UN DÉCOMPTE À ZÉRO EST RETENU — c'est la clause 223, et pas un oubli", () => {
    const r = istEinsatz(einsatz, istMitAbrechnung(
      { von: "07:00", bis: "15:00", abgleich: "ok" }, { minuten: 0 }));
    expect(r.e.net, "un test `> 0` aurait avalé ce zéro en silence").toBe(0);
    expect(r.abrechnung).toBe(true);
  });

  it("le décompte passe DEVANT un relevé tranché, et devant le plan", () => {
    // Relevé 07:00–16:00 = 495 min nettes ; le décompte dit 400.
    const r = istEinsatz(einsatz, istMitAbrechnung(
      { von: "07:00", bis: "16:00", abgleich: "ok" }, { minuten: 400 }));
    expect(r.e.net).toBe(400);
  });

  it("sans décompte, `istEinsatz` se comporte EXACTEMENT comme avant", () => {
    expect(istEinsatz(einsatz, { von: "07:00", bis: "16:00", abgleich: "ok" }).e.net)
      .toBe(495);
    expect(istEinsatz(einsatz, { von: "07:00", bis: "16:00", abgleich: "offen" }).ist)
      .toBe(false);
    expect(istEinsatz(einsatz, null).e.net).toBe(420);
  });

  it("un décompte SANS minutes ne détourne rien : la règle d'hier reprend", () => {
    const r = istEinsatz(einsatz, istMitAbrechnung(
      { von: "07:00", bis: "16:00", abgleich: "ok" }, { minuten: null }));
    expect(r.e.net).toBe(495);
    expect(r.abrechnung).toBeUndefined();
  });
});
