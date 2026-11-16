// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DES SONDERFÄLLE
//
//  ① Bahnübergangsposten ; ② Weichenbereich ; ③ lieu sans Sicherheitsraum ;
//  ④ l'ensemble (blocs activables, matériel) ; ⑤ chaque code a sa phrase,
//  chaque paramètre sa source. Données inventées. Les distances attendues
//  viennent de regeln.js (appelée, pas recopiée) ; une valeur est épinglée
//  à la main avec le procédé « formel » (v × t / 3,6).
// ============================================================
import { describe, it, expect } from "vitest";
import { annaeherungsstrecke } from "../regeln.js";
import { regelwerk } from "../regelwerk.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buepPlanung, kleinstarbeitsstelle, ohneSicherheitsraum, rangierbetrieb, sonderAuswerten, sonderMaterial, stromschiene, vAusPlan, weichenbereich, zwischenGleisen } from "../sonderfaelle.js";
import { gleisabstandPruefung, schutzabstand, selbstsicherung } from "../weitereProjektierungen.js";
import SonderDefault, { SonderAbschnitt } from "../components/SonderAbschnitt.jsx";
import { BUEP_MITTEL, PARAMETER_SONDER, SONDER_BLOECKE } from "../sonderfaelleDaten.js";
import { SONDER_TEXT } from "../hinweisTextSonder.js";

const codes = (r) => r.hinweise.map((h) => h.code);
const MODELL = { gleise: [{ name: "Gleis 1", vArbeitKmh: 80 }, { name: "Gleis 2", vArbeitKmh: 120 }, { name: "Gleis 3", vArbeitKmh: null }] };
const FORMEL = { haus: { asVerfahren: "formel" } };
const kFormel = () => { const werte = regelwerk({ asVerfahren: "formel" }).werte; return { werte, as: { asVerfahren: "formel", stufeKmh: werte.stufeKmh } }; };

describe("① Bahnübergangsposten", () => {
  const voll = { aktiv: true, vKmh: 80, schliesszeitS: 45, gleise: 2, beideRichtungen: true, sichtweiteM: 1200, posten: 2, mittel: ["signalfahne", "fernsprecher"] };

  it("la distance d'annonce vient de la vitesse et du temps de fermeture saisi", () => {
    const r = buepPlanung(voll, kFormel());
    expect(r.ergebnis.ankuendigungsstreckeM).toBe(1000); // 80 / 3,6 × 45
    expect(r.ergebnis.ankuendigungsstreckeM).toBe(annaeherungsstrecke(80, 45, { asVerfahren: "formel" }).meter);
    expect(r.ergebnis.annaeherungen).toBe(4);
    expect(r.ergebnis.sichtReicht).toBe(true);
    expect(codes(r)).toEqual(["buep_anordnung_massgebend"]);
  });

  it("sans temps de fermeture : rien n'est supposé, le résultat reste vide", () => {
    const r = buepPlanung({ ...voll, schliesszeitS: undefined }, kFormel());
    expect(r.ergebnis.ankuendigungsstreckeM).toBeNull();
    expect(codes(r)).toContain("buep_schliesszeit_fehlt");
    expect(PARAMETER_SONDER.buepSchliesszeitS.wert).toBeNull();
    expect(PARAMETER_SONDER.buepPosten.wert).toBeNull();
  });

  it("vue trop courte, postes et moyens absents, sens non dit : tout se dit", () => {
    const r = buepPlanung({ aktiv: true, vKmh: 80, schliesszeitS: 45, gleise: 1, sichtweiteM: 400 }, kFormel());
    expect(r.ergebnis.richtungenJeGleis).toBe(2);
    expect(r.ergebnis.annaeherungen).toBe(2);
    expect(r.ergebnis.sichtReicht).toBe(false);
    expect(r.hinweise.find((h) => h.code === "buep_sicht_reicht_nicht").fehltM).toBe(600);
    expect(codes(r)).toEqual(expect.arrayContaining(["buep_richtungen_offen", "buep_posten_fehlen", "buep_mittel_fehlen"]));
  });

  it("une voie à sens unique compte une approche ; une saisie hors bornes ne compte pas", () => {
    const r = buepPlanung({ ...voll, gleise: 1, beideRichtungen: false, schliesszeitS: 0.5, posten: 99 }, kFormel());
    expect(r.ergebnis.annaeherungen).toBe(1);
    expect(r.ergebnis.schliesszeitS).toBeNull();
    expect(r.ergebnis.posten).toBeNull();
    expect(r.hinweise.filter((h) => h.code === "sonder_wert_ausserhalb").map((h) => h.parameter)).toEqual(["buepSchliesszeitS", "buepPosten"]);
  });

  it("sans vitesse ni voies : deux Hinweise, aucune distance", () => {
    const r = buepPlanung({ aktiv: true, schliesszeitS: 30 }, kFormel());
    expect(codes(r)).toEqual(expect.arrayContaining(["buep_geschwindigkeit_fehlt", "buep_gleise_fehlen"]));
    expect(r.ergebnis.ankuendigungsstreckeM).toBeNull();
    expect(r.ergebnis.annaeherungen).toBeNull();
  });
});

describe("② Weichenbereich", () => {
  const e = { aktiv: true, raeumzeitS: 10, zweige: [{ name: "Stammgleis", vKmh: 160 }, { name: "Zweiggleis W 12", vKmh: 60 }] };

  it("une Annäherungsstrecke par branche, la plus grande vitesse décide", () => {
    const r = weichenbereich(e, kFormel(), MODELL);
    expect(r.ergebnis.fristS).toBe(35); // 10 s + 25 s de la maison
    expect(r.ergebnis.zweige.map((z) => z.annaeherungsstreckeM)).toEqual([annaeherungsstrecke(160, 35, { asVerfahren: "formel" }).meter, annaeherungsstrecke(60, 35, { asVerfahren: "formel" }).meter]);
    expect(r.ergebnis.zweige[0].annaeherungsstreckeM).toBe(1560); // 160 / 3,6 × 35 = 1555,6 → 1560
    expect(r.ergebnis.massgebendVKmh).toBe(160);
    expect(r.ergebnis.massgebendM).toBe(1560);
    expect(r.ergebnis.zweige.map((z) => z.massgebend)).toEqual([true, false]);
  });

  it("une branche plus rapide que le plan lu se signale", () => {
    const r = weichenbereich(e, kFormel(), MODELL);
    expect(r.hinweise.find((h) => h.code === "weiche_v_ueber_plan")).toMatchObject({ vPlanKmh: 120, vKmh: 160 });
    expect(codes(weichenbereich({ ...e, zweige: [{ name: "A", vKmh: 100 }, { name: "B", vKmh: 40 }] }, kFormel(), MODELL))).not.toContain("weiche_v_ueber_plan");
  });

  it("une seule branche, une vitesse absente, pas de Räumzeit : rien n'est supposé", () => {
    const r = weichenbereich({ aktiv: true, zweige: [{ name: "Stammgleis" }] }, kFormel(), null);
    expect(codes(r)).toEqual(expect.arrayContaining(["weiche_fahrwege_pruefen", "weiche_raeumzeit_fehlt", "weiche_zweige_fehlen", "weiche_geschwindigkeit_fehlt"]));
    expect(r.ergebnis.massgebendM).toBeNull();
    expect(r.ergebnis.zweige[0].annaeherungsstreckeM).toBeNull();
  });

  it("avec le tableau officiel (procédé par défaut), la valeur est celle de regeln.js", () => {
    const r = sonderAuswerten(MODELL, null, { weiche: e }, {});
    expect(r.bloecke[0].ergebnis.zweige[0].annaeherungsstreckeM).toBe(annaeherungsstrecke(160, 35, { asVerfahren: "tabelle" }).meter);
  });
});

describe("③ lieu sans Sicherheitsraum latéral", () => {
  const e = { aktiv: true, ort: "bruecke", raeumort: "Widerlager Seite Süd", vKmh: 90, raeumzeitRegelS: 5, raeumzeitS: 20, wegM: 35 };

  it("l'allongement de la Räumzeit se voit sur la Frist et sur l'Annäherungsstrecke", () => {
    const r = ohneSicherheitsraum(e, kFormel(), MODELL);
    expect(r.ergebnis.fristRegelS).toBe(30);
    expect(r.ergebnis.fristS).toBe(45);
    expect(r.ergebnis.annaeherungsstreckeRegelM).toBe(750); // 90 / 3,6 × 30
    expect(r.ergebnis.annaeherungsstreckeM).toBe(1130); // 90 / 3,6 × 45 = 1125 → 1130
    expect(r.ergebnis.mehrM).toBe(380);
    expect(r.ergebnis.vHerkunft).toBe("eingabe");
    expect(codes(r)).toEqual([]);
  });

  it("au-delà des bornes de la DGUV Regel (20 s postes, 30 s ATWS), le procédé est exclu", () => {
    expect(codes(ohneSicherheitsraum({ ...e, raeumzeitS: 25 }, kFormel(), MODELL))).toEqual(["ohne_raum_raeumzeit_ueber_sipo"]);
    const r = ohneSicherheitsraum({ ...e, raeumzeitS: 40 }, kFormel(), MODELL);
    expect(r.hinweise).toEqual([{ code: "ohne_raum_raeumzeit_ueber_atws", maxS: 30 }]);
  });

  it("sans vitesse saisie, celle du plan lu sert et c'est dit ; sans Räumzeit, rien", () => {
    const r = ohneSicherheitsraum({ aktiv: true, ort: "bahnsteig" }, kFormel(), MODELL);
    expect(r.ergebnis.vKmh).toBe(120);
    expect(r.ergebnis.vHerkunft).toBe("plan");
    expect(r.ergebnis.annaeherungsstreckeM).toBeNull();
    expect(codes(r)).toEqual(["ohne_raum_raeumort_fehlt", "ohne_raum_regel_raeumzeit_fehlt", "ohne_raum_raeumzeit_fehlt"]);
    expect(codes(ohneSicherheitsraum({ aktiv: true }, kFormel(), null))).toEqual(expect.arrayContaining(["ohne_raum_ort_fehlt", "ohne_raum_geschwindigkeit_fehlt"]));
    expect(codes(ohneSicherheitsraum({ ...e, raeumzeitS: 3 }, kFormel(), MODELL))).toEqual(["ohne_raum_raeumzeit_kuerzer"]);
  });
});

describe("④ l'ensemble", () => {
  const sonder = {
    buep: { aktiv: true, vKmh: 80, schliesszeitS: 45, gleise: 2, beideRichtungen: true, sichtweiteM: 1200, posten: 3, mittel: ["signalfahne", "warnkleidung"] },
    weiche: { aktiv: false, zweige: [] },
    ohneRaum: { aktiv: true, ort: "stuetzmauer", raeumort: "Nische km 12,4", raeumzeitRegelS: 5, raeumzeitS: 15 },
  };

  it("seuls les blocs activés sortent, dans l'ordre, avec sources et Hinweise marqués", () => {
    const r = sonderAuswerten(MODELL, null, sonder, FORMEL);
    expect(r.bloecke.map((b) => b.id)).toEqual(["buep", "ohneRaum"]);
    for (const b of r.bloecke) { expect(b.quellen.length).toBeGreaterThan(0); expect(b.titel).toBeTruthy(); }
    expect(r.hinweise).toEqual([{ code: "buep_anordnung_massgebend", block: "buep" }]);
    expect(r.bloecke[1].ergebnis.annaeherungsstreckeM).toBe(annaeherungsstrecke(120, 40, { asVerfahren: "formel" }).meter);
  });

  it("rien d'actif, option absente ou abîmée : liste vide, pas d'erreur", () => {
    for (const s of [undefined, null, "x", {}, { buep: null }, { buep: { aktiv: "ja" } }]) {
      expect(sonderAuswerten(null, null, s).bloecke).toEqual([]);
      expect(sonderMaterial(null, null, s)).toEqual([]);
    }
  });

  it("les réglages du plan calculé passent avant ceux de la maison", () => {
    const plan = { regelwerk: { werte: { ...regelwerk().werte, asVerfahren: "formel", sicherheitszuschlagS: 15 } } };
    const r = sonderAuswerten(MODELL, plan, { ohneRaum: sonder.ohneRaum }, {});
    expect(r.bloecke[0].ergebnis.fristS).toBe(30);
  });

  it("matériel : un poste par poste saisi, une pièce de chaque moyen coché par poste", () => {
    expect(sonderMaterial(MODELL, null, sonder, FORMEL)).toEqual([
      { artikel: "Bahnübergangsposten", menge: 3, einheit: "Person" },
      { artikel: "Signalfahne rot-weiß", menge: 3, einheit: "Stück" },
      { artikel: "Warnkleidung", menge: 3, einheit: "Stück" },
    ]);
    expect(sonderMaterial(MODELL, null, { buep: { ...sonder.buep, posten: undefined } }, FORMEL)).toEqual([]);
  });

  it("vAusPlan : la plus grande vitesse de travail du plan, ou null", () => {
    expect(vAusPlan(MODELL)).toBe(120);
    expect(vAusPlan(null)).toBeNull();
    expect(vAusPlan({ gleise: [{ vArbeitKmh: null }] })).toBeNull();
  });
});

describe("⑥ entre deux voies (calcul de weitereProjektierungen.js, appelé)", () => {
  it("l'entraxe moins les deux Gefahrenbereiche, contre la largeur exigée", () => {
    const p = gleisabstandPruefung(4, 80, 120);
    const r = zwischenGleisen({ aktiv: true, gleisabstandM: 4, vEinsKmh: 80, vZweiKmh: 120 }, kFormel());
    expect(r.ergebnis.zwischenraumM).toBe(p.zwischenraumM);
    expect(r.ergebnis.aufenthalt).toBe(p.aufenthaltZwischenGleisen);
    expect(r.ergebnis.erforderlichM).toBe(0.8);
    expect(codes(r)).toEqual(p.aufenthaltZwischenGleisen ? [] : ["zwischen_kein_aufenthalt"]);
    const weit = zwischenGleisen({ gleisabstandM: 12, vEinsKmh: 80, vZweiKmh: 80 }, kFormel());
    expect(weit.ergebnis.aufenthalt).toBe(true);
    expect(codes(weit)).toEqual([]);
    expect(codes(zwischenGleisen({ gleisabstandM: 3.5, vEinsKmh: 160, vZweiKmh: 160 }, kFormel()))).toEqual(["zwischen_kein_aufenthalt"]);
  });

  it("saisies absentes ou vitesse hors tableau : dit, rien de supposé", () => {
    const r = zwischenGleisen({}, kFormel());
    expect(codes(r)).toEqual(["zwischen_gleisabstand_fehlt", "zwischen_geschwindigkeit_fehlt"]);
    expect(r.ergebnis.zwischenraumM).toBeNull();
    expect(codes(zwischenGleisen({ gleisabstandM: 4, vEinsKmh: 80, vZweiKmh: 400 }, kFormel()))).toEqual(["zwischen_nicht_berechenbar"]);
  });
});

describe("⑦ Kleinstarbeitsstelle (calcul de weitereProjektierungen.js, appelé)", () => {
  const e = { aktiv: true, versicherte: 2, vKmh: 100, raeumzeitS: 5, sichtweiteM: 2000, kurzUndGering: true };

  it("toutes les conditions remplies : admis, avec la distance de selbstsicherung()", () => {
    const r = kleinstarbeitsstelle(e, kFormel(), MODELL);
    const s = selbstsicherung({ versicherte: 2, vKmh: 100, raeumzeitS: 5, sichtweiteM: 2000 }, { werte: regelwerk().werte });
    expect(r.ergebnis.annaeherungsstreckeM).toBe(s.annaeherungsstreckeM);
    expect(r.ergebnis.fristS).toBe(s.fristS);
    expect(r.ergebnis.bedingungen.map((b) => b.erfuellt)).toEqual([true, true, true, true, true]);
    expect(r.ergebnis.zulaessig).toBe(true);
    expect(codes(r)).toEqual([]);
  });

  it("quatre Versicherte, Räumzeit de 8 s, vue trop courte : exclu, chaque condition dite", () => {
    const r = kleinstarbeitsstelle({ ...e, versicherte: 4, raeumzeitS: 8, sichtweiteM: 50 }, kFormel(), MODELL);
    expect(r.ergebnis.zulaessig).toBe(false);
    expect(codes(r)).toEqual(["selbst_kleingruppe_mehr_als_drei", "selbst_kleingruppe_raeumzeit_ueber_5", "selbst_sichtweite_reicht_nicht"]);
    expect(r.ergebnis.bedingungen.filter((b) => b.erfuellt === false).map((b) => b.id)).toEqual(["hoechstens_drei", "raeumzeit", "sicht"]);
  });

  it("ampleur non dite ou vue non saisie : ouvert, pas admis ; saisies absentes : dit", () => {
    const r = kleinstarbeitsstelle({ ...e, kurzUndGering: undefined, sichtweiteM: undefined }, kFormel(), MODELL);
    expect(r.ergebnis.zulaessig).toBeNull();
    expect(codes(r)).toEqual(["selbst_umfang_offen", "selbst_sichtweite_fehlt"]);
    expect(kleinstarbeitsstelle({ ...e, kurzUndGering: false }, kFormel(), MODELL).ergebnis.zulaessig).toBe(false);
    expect(codes(kleinstarbeitsstelle({ kurzUndGering: true }, kFormel(), null))).toEqual(["selbst_versicherte_fehlen"]);
    expect(codes(kleinstarbeitsstelle({ kurzUndGering: true, versicherte: 2 }, kFormel(), null))).toEqual(["selbst_raeumzeit_fehlt"]);
    expect(codes(kleinstarbeitsstelle({ kurzUndGering: true, versicherte: 2, raeumzeitS: 5 }, kFormel(), null))).toEqual(["selbst_geschwindigkeit_fehlt"]);
    const plan = kleinstarbeitsstelle({ kurzUndGering: true, versicherte: 2, raeumzeitS: 5, sichtweiteM: 3000 }, kFormel(), MODELL);
    expect(plan.ergebnis.vHerkunft).toBe("plan");
    expect(plan.ergebnis.vKmh).toBe(120);
  });
});

describe("⑨ Stromschiene", () => {
  it("sous tension : Schutzabstand de schutzabstand(), couvertures comptées à l'élément entier", () => {
    const r = stromschiene({ aktiv: true, nennspannungV: 750, abgeschaltet: false, abdeckungLaengeM: 25, abdeckungElementM: 2 });
    expect(r.ergebnis.schutzabstandM).toBe(schutzabstand(0.75).abstandM);
    expect(r.ergebnis.schutzabstandM).toBe(1);
    expect(r.ergebnis.abdeckungen).toBe(13);
    expect(codes(r)).toEqual(["strom_betreiber_massgebend", "strom_unter_spannung"]);
    expect(stromschiene({ nennspannungV: 750, abgeschaltet: false, abdeckungLaengeM: 24, abdeckungElementM: 2 }).ergebnis.abdeckungen).toBe(12);
  });

  it("rien n'est supposé : tension, coupure, longueur d'élément absentes se disent", () => {
    const r = stromschiene({ aktiv: true, abdeckungLaengeM: 10 });
    expect(r.ergebnis).toMatchObject({ nennspannungV: null, schutzabstandM: null, abgeschaltet: null, abdeckungen: null });
    expect(codes(r)).toEqual(["strom_betreiber_massgebend", "strom_spannung_fehlt", "strom_abschaltung_offen", "strom_element_fehlt"]);
    expect(codes(stromschiene({ nennspannungV: 1200, abgeschaltet: false }))).toEqual(["strom_betreiber_massgebend", "strom_unter_spannung", "strom_abdeckung_fehlt"]);
    expect(codes(stromschiene({ nennspannungV: 1200, abgeschaltet: true }))).toEqual(["strom_betreiber_massgebend"]);
    expect(stromschiene({ nennspannungV: 15000 }).hinweise.find((h) => h.code === "sonder_wert_ausserhalb").parameter).toBe("stromschieneNennspannungV");
    expect(PARAMETER_SONDER.stromschieneNennspannungV.wert).toBeNull();
  });

  it("matériel : les couvertures s'ajoutent à la liste", () => {
    expect(sonderMaterial(null, null, { stromschiene: { aktiv: true, nennspannungV: 750, abgeschaltet: false, abdeckungLaengeM: 25, abdeckungElementM: 2 } })).toEqual([{ artikel: "Stromschienenabdeckung", menge: 13, einheit: "Stück" }]);
  });
});

describe("⑩ Rangierbetrieb", () => {
  it("vitesse saisie, Frist de la maison, distance par la formule du module", () => {
    const r = rangierbetrieb({ aktiv: true, vKmh: 25, raeumzeitS: 5, ankuendigungDurch: "Weichenwärter Stellwerk Nord", sichtweiteM: 300 }, kFormel());
    expect(r.ergebnis.fristS).toBe(30);
    expect(r.ergebnis.annaeherungsstreckeM).toBe(annaeherungsstrecke(25, 30, { asVerfahren: "formel" }).meter);
    expect(r.ergebnis.annaeherungsstreckeM).toBe(210); // 25 / 3,6 × 30 = 208,3 → 210
    expect(r.ergebnis.sichtReicht).toBe(true);
    expect(codes(r)).toEqual(["rangier_oertlich_massgebend"]);
  });

  it("sans annonce : la vue doit couvrir ; vue courte avec annonce : cela se dit autrement", () => {
    expect(codes(rangierbetrieb({ vKmh: 25, raeumzeitS: 5 }, kFormel()))).toEqual(["rangier_oertlich_massgebend", "rangier_ankuendigung_fehlt", "rangier_sichtweite_fehlt"]);
    const kurz = rangierbetrieb({ vKmh: 25, raeumzeitS: 5, sichtweiteM: 100 }, kFormel());
    expect(kurz.hinweise.at(-1)).toEqual({ code: "rangier_sicht_reicht_nicht", fehltM: 110 });
    expect(codes(rangierbetrieb({ vKmh: 25, raeumzeitS: 5, sichtweiteM: 100, ankuendigungDurch: "Rangierleiter" }, kFormel()))).toEqual(["rangier_oertlich_massgebend", "rangier_sicht_kurz_ankuendigung_noetig"]);
  });

  it("rien n'est supposé : pas de vitesse par défaut, pas de Räumzeit par défaut", () => {
    const r = rangierbetrieb({ aktiv: true }, kFormel());
    expect(r.ergebnis.annaeherungsstreckeM).toBeNull();
    expect(codes(r)).toEqual(expect.arrayContaining(["rangier_geschwindigkeit_fehlt", "rangier_raeumzeit_fehlt", "rangier_ankuendigung_fehlt"]));
    expect(PARAMETER_SONDER.rangierVKmh.wert).toBeNull();
    expect(rangierbetrieb({ vKmh: 160, raeumzeitS: 5 }, kFormel()).hinweise.some((h) => h.code === "sonder_wert_ausserhalb")).toBe(true);
  });
});

describe("⑧ la section à l'écran", () => {
  const sonder = {
    buep: { aktiv: true, vKmh: 80, schliesszeitS: 45, gleise: 2, beideRichtungen: true, sichtweiteM: 400, posten: 2, mittel: ["signalfahne"] },
    weiche: { aktiv: true, raeumzeitS: 10, zweige: [{ name: "Stammgleis", vKmh: 160 }, { name: "Zweiggleis W 12", vKmh: 60 }] },
    ohneRaum: { aktiv: true, ort: "bruecke", raeumort: "Widerlager", vKmh: 90, raeumzeitRegelS: 5, raeumzeitS: 20 },
    zwischenGleisen: { aktiv: true, gleisabstandM: 4, vEinsKmh: 160, vZweiKmh: 160 },
    selbstsicherung: { aktiv: true, versicherte: 2, vKmh: 100, raeumzeitS: 5, sichtweiteM: 2000, kurzUndGering: true },
    rangier: { aktiv: true, vKmh: 25, raeumzeitS: 5, sichtweiteM: 100 },
    stromschiene: { aktiv: true, nennspannungV: 750, abgeschaltet: false, abdeckungLaengeM: 25, abdeckungElementM: 2 },
  };
  const html = (p) => renderToStaticMarkup(createElement(SonderAbschnitt, p));

  it("tous les blocs actifs : saisies, résultats, Hinweise, sources, matériel", () => {
    const t = html({ modell: MODELL, plan: null, optionen: { sonder }, setzen: () => true, haus: { asVerfahren: "formel" }, nurLesen: false });
    expect(SonderDefault).toBe(SonderAbschnitt);
    expect(t).toContain("SONDERFÄLLE");
    for (const anker of ["projektierung-sonder", "projektierung-sonder-buep-aktiv", "projektierung-sonder-buep-strecke", "projektierung-sonder-weiche-tabelle", "projektierung-sonder-weiche-zweig-2",
      "projektierung-sonder-ohneraum-tabelle", "projektierung-sonder-zwischen-raum", "projektierung-sonder-selbst-bedingungen", "projektierung-sonder-strom-abdeckungen", "projektierung-sonder-rangier-strecke", "projektierung-sonder-buep-quellen", "projektierung-sonder-material",
      "projektierung-sonder-hinweis-buep_sicht_reicht_nicht", "projektierung-sonder-hinweis-zwischen_kein_aufenthalt"]) expect(t, anker).toContain(`data-anker="${anker}"`);
    expect(t).toContain("1000 m");
    expect(t).toContain("§ 11 Abs. 19");
    expect(t).not.toMatch(/undefined|NaN/);
  });

  it("sans props, verrouillé ou option abîmée : la section se monte, rien d'actif, rien de saisissable", () => {
    expect(html({})).toContain("projektierung-sonder-buep-aktiv");
    expect(html({})).not.toContain("projektierung-sonder-buep-eingaben");
    expect(html({ optionen: { sonder: "x" } })).not.toContain("projektierung-sonder-weiche-tabelle");
    const fest = html({ modell: MODELL, optionen: { sonder }, setzen: () => true, nurLesen: true });
    expect(fest).not.toContain("projektierung-sonder-weiche-zweig-2");
    expect(fest).not.toMatch(/<input(?![^>]*disabled)[^>]*>/);
  });
});

describe("⑤ phrases et sources", () => {
  it("chaque code levé a sa phrase allemande", () => {
    const k = kFormel();
    const alle = [
      buepPlanung({}, k), buepPlanung({ vKmh: 80, schliesszeitS: 45, gleise: 1, sichtweiteM: 10, posten: 99 }, k), buepPlanung({ vKmh: 500, schliesszeitS: 45 }, k),
      weichenbereich({}, k, null), weichenbereich({ raeumzeitS: 10, zweige: [{ name: "A", vKmh: 500 }, { name: "B", vKmh: 200 }] }, k, MODELL),
      ohneSicherheitsraum({}, k, null), ohneSicherheitsraum({ vKmh: 500, raeumzeitRegelS: 5, raeumzeitS: 25 }, k, null), ohneSicherheitsraum({ vKmh: 80, raeumzeitRegelS: 50, raeumzeitS: 40 }, k, null),
      zwischenGleisen({}, k), zwischenGleisen({ gleisabstandM: 3.5, vEinsKmh: 160, vZweiKmh: 160 }, k), zwischenGleisen({ gleisabstandM: 4, vEinsKmh: 80, vZweiKmh: 400 }, k),
      rangierbetrieb({}, k), rangierbetrieb({ vKmh: 25, raeumzeitS: 5 }, k), rangierbetrieb({ vKmh: 25, raeumzeitS: 5, sichtweiteM: 1 }, k), rangierbetrieb({ vKmh: 25, raeumzeitS: 5, sichtweiteM: 1, ankuendigungDurch: "x" }, k),
      stromschiene({}), stromschiene({ nennspannungV: 750, abgeschaltet: false }), stromschiene({ nennspannungV: 9, abdeckungLaengeM: 5, abdeckungElementM: 99 }),
      kleinstarbeitsstelle({}, k, null), kleinstarbeitsstelle({ versicherte: 5, vKmh: 230, raeumzeitS: 9, sichtweiteM: 1, kurzUndGering: false }, k, null),
      kleinstarbeitsstelle({ versicherte: 2, vKmh: 100, raeumzeitS: 5 }, k, null), kleinstarbeitsstelle({ versicherte: 2, vKmh: 900, raeumzeitS: 5 }, k, null),
    ].flatMap((r) => r.hinweise);
    expect(alle.length).toBeGreaterThan(15);
    for (const h of alle) {
      const t = SONDER_TEXT[h.code];
      expect(t, h.code).toBeDefined();
      const satz = typeof t === "function" ? t(h) : t;
      expect(satz, h.code).toMatch(/\.$/);
      expect(satz).not.toMatch(/undefined|null|NaN/);
    }
  });

  it("chaque paramètre et chaque bloc porte une source ; les moyens ont un article", () => {
    for (const p of Object.values(PARAMETER_SONDER)) expect(p.quelle).toBeTruthy();
    for (const b of SONDER_BLOECKE) for (const q of b.quellen) expect(q).toBeTruthy();
    for (const m of BUEP_MITTEL) expect(m.artikel).toBeTruthy();
  });
});
