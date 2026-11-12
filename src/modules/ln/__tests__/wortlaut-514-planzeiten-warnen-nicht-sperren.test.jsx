// ============================================================
//  WORTLAUT 514 (08.10.2026) — LA MARQUE « GEPLANT » SUR LES LIGNES D'UN
//  LEISTUNGSNACHWEIS NE BLOQUE PLUS L'ENVOI ; ELLE AVERTIT, ET LE MESSAGE DIT
//  QUOI FAIRE.
//
//  « tjrs presque la meme notification a chaque fois... je ne comprend pas ce
//  qe ca veut dire » puis « corrige ca blok bcp » (le propriétaire, CEO, 08.10.2026).
//
//  Trois choses se mesurent, la porte pure ET l'écran rendu :
//   ① la porte `lnwDarfZumKunden` rend « warnen » avec le compte pour un
//     document à lignes geplant, « frei » sans, et JAMAIS `ok: false` ;
//   ② l'écran montre le message qui dit quoi faire, le bouton reste actif et
//     porte le compte, et l'ancienne phrase de refus n'apparaît nulle part ;
//   ③ la phrase du Änderungsdatum est discrète quand aucune modification
//     n'est connue, et rouge (lnwv-warn-zeile) seulement quand le plan a
//     vraiment changé après la préparation.
//
//  DONNÉES INVENTÉES : « Musterstrecke 514 », personnes « Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnwVorbereitung from "../components/LnwVorbereitung.jsx";
import { lnwDarfZumKunden, lnwVorbereiten, planzeitenHinweis, PLANZEITEN_TEXT, LNW_REFUS } from "../../../lib/lnw.js";
import { STAND_TEXT } from "../../../lib/lnwStand.js";
import { kundeEntscheidung } from "../../../lib/kunden.js";

const T1 = "2026-10-06T09:00:00.000Z";
const T2 = "2026-10-06T10:00:00.000Z";
const ALT = "Ein so markierter Entwurf geht nicht an den Auftraggeber";

const einsatz = (name, funktion, tag) => ({
  id: "E514-" + tag, name, funktion, zweitfunktion: "", status: "", weekTag: "05.10-11.10.26", block: 0, tag, sid: "s514-" + tag,
  datum: "2026-10-0" + (5 + tag), von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00",
  baustelle: "Musterstrecke 514", kunde: "InfraGO", anr: "A-MUSTER-514",
});
const EINSAETZE = [einsatz("Zora Musterfall", "150 SA", 0), einsatz("Milo Musterfall", "150 SA", 1)];
const SD = { mitarbeiter: [{ id: "ma-1", name: "Zora Musterfall", tel: "" }, { id: "ma-2", name: "Milo Musterfall", tel: "" }], kundenStammdaten: [{ name: "InfraGO", lnwMitIstzeiten: true }] }; /* 26.10.2026 — la marque « geplant » n'existe que si le Kunde relie son LN à l'Ist (`lnwMitIstzeiten`) ; sans ce réglage les heures du plan SONT celles du LN. */
const KOPF = { baustelle: "Musterstrecke 514" };
const dokument = (erstelltAm) => ({
  id: "dok-514", vorlage: "LNW-INFRAGO", version: 1, zustand: "Entwurf", erstelltAm, erstelltVon: "LN Muster",
  zeitraum: { von: "2026-10-05", bis: "2026-10-06" }, felder: {}, tabellen: { blatt1: [] },
});
const props = (extra = {}) => ({
  stammdaten: SD, kundeName: "InfraGO", ist: null, kopf: KOPF, einsaetze: EINSAETZE,
  dokumente: [], darfSchreiben: true, sakra: "Zora Musterfall",
  onEntwurfAnlegen: () => null, onSenden: () => null, ...extra,
});
const stand = (am) => EINSAETZE.map((e) => ({ sid: e.sid, datum: e.datum, stand: am ? { am, von: "Planer Muster" } : null, inhalt: true }));
const zone = (html, anker) => {
  const m = html.match(new RegExp(`<(p|div|span)[^>]*data-anker="${anker.replace(".", "\\.")}"[\\s\\S]*?</\\1>`));
  return m ? m[0] : "";
};
const knopf = (html) => {
  const m = html.match(/<button[^>]*data-testid="lnwv-senden-2026-10-05"[^>]*>[\s\S]*?<\/button>/);
  return m ? m[0] : "";
};

describe("514 ① · la porte avertit avec le compte, elle ne refuse jamais", () => {
  it("des lignes geplant : ok, stufe « warnen », le compte, et l'avertissement composé", () => {
    // Le Kunde tel que l'écran le tranche (le nom « InfraGO » décide du gabarit).
    const kunde = kundeEntscheidung(SD, "InfraGO").kunde;
    const v = lnwVorbereiten({ kunde, einsaetze: EINSAETZE, kopf: KOPF }).vorbereitungen[0];
    expect(v.zeilen.filter((z) => z.geplant).length).toBe(2);
    const p = v.zumKunden;
    expect(p.ok).toBe(true);
    expect(p.stufe).toBe("warnen");
    expect(p.warnung).toBe(true);
    expect(p.betroffen).toBe(2);
    expect(p.hinweis.kurz).toBe("2 Zeilen tragen noch Planzeiten.");
    expect(p.grund).toBe("");
    // La marque reste sur la ligne, pour le lecteur du document.
    expect(v.zeilen.every((z) => /geplant/.test(z.marke || ""))).toBe(true);
  });

  it("sans ligne geplant : « frei », zéro, pas d'avertissement", () => {
    const p = lnwDarfZumKunden([{ geplant: false }, { geplant: false }]);
    expect(p).toMatchObject({ ok: true, stufe: "frei", warnung: false, betroffen: 0, hinweis: null });
    expect(lnwDarfZumKunden(null).stufe).toBe("frei");
  });

  it("aucune porte ne porte plus le motif de refus : ni LNW_REFUS ni les textes", () => {
    expect(LNW_REFUS.nicht_zum_auftraggeber).toBeUndefined();
    for (const satz of Object.values(PLANZEITEN_TEXT)) expect(satz).not.toContain("nicht an den Auftraggeber");
  });

  it("le message dit quoi faire, avec le nombre posé à côté des mots (jamais dans la clé)", () => {
    const h = planzeitenHinweis(9);
    expect(h.lang).toBe("9 Zeilen tragen noch Planzeiten. Sobald die Sakra die Ist-Zeiten bestätigt hat, stehen sie im Nachweis. Du kannst ihn trotzdem senden.");
    expect(h.knopf).toBe("9 Zeilen mit Planzeiten");
    expect(h.frage).toBe("9 Zeilen tragen noch Planzeiten. Trotzdem senden?");
    expect(planzeitenHinweis(1).kurz).toBe("1 Zeile trägt noch Planzeiten.");
    expect(planzeitenHinweis(1).knopf).toBe("1 Zeile mit Planzeiten");
    for (const satz of Object.values(PLANZEITEN_TEXT)) expect(satz).not.toMatch(/\d/);
  });
});

describe("514 ② · l'écran avertit, compte, et laisse le bouton actif", () => {
  it("une Vorbereitung déposée à lignes geplant : le message nouveau, le bouton actif avec le compte, pas de refus", () => {
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props({ planStaende: stand(T1), dokumente: [dokument(T2)] })));
    const warn = zone(html, "lnw.planzeiten");
    expect(warn).toContain('data-betroffen="2"');
    expect(warn).toContain("2 Zeilen tragen noch Planzeiten.");
    expect(warn).toContain("Du kannst ihn trotzdem senden.");
    expect(html).not.toContain(ALT);
    expect(html).not.toContain("freigegebenen Ist-Zeit");
    const b = knopf(html);
    expect(b).not.toBe("");
    expect(b).not.toContain("disabled");
    expect(b).toContain("An den Sakra senden");
    expect(b).toContain("2 Zeilen mit Planzeiten");
    expect(b).toContain('data-planzeiten="2"');
    // La pastille est ambre (une information), jamais rouge.
    expect(html).toMatch(/wchip amber[^<]*>geplant</);
  });

  it("sans ligne geplant : ni message ni suffixe sur le bouton", () => {
    const ist = Object.fromEntries(EINSAETZE.map((e) => [e.id, { st: "ok", von: "07:00", bis: "15:00" }]));
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props({ planStaende: stand(T1), dokumente: [dokument(T2)], ist })));
    expect(html).not.toContain('data-anker="lnw.planzeiten"');
    expect(html).not.toContain("Zeilen mit Planzeiten");
    expect(knopf(html)).toContain("An den Sakra senden");
  });
});

describe("514 ③ · la phrase du Änderungsdatum : discrète si rien n'est connu, rouge si le plan a changé", () => {
  it("aucune date sur les Schichten : une information à l'encre atténuée, pas une alerte", () => {
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props({ planStaende: stand(null), dokumente: [dokument(T1)] })));
    const z = zone(html, "lnw.plan-ohne-datum");
    expect(z).toContain(STAND_TEXT.planOhneDatum);
    expect(STAND_TEXT.planOhneDatum).toBe("Änderungsdatum der Schichten unbekannt.");
    expect(z).not.toContain("lnwv-fehlt");
    expect(z).not.toContain("lnwv-warn-zeile");
    expect(html).not.toContain("lnw.quelle-veraltet");
  });

  it("le plan a changé APRÈS la préparation : l'alerte reste, en lnwv-warn-zeile", () => {
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props({ planStaende: stand(T2), dokumente: [dokument(T1)] })));
    const v = zone(html, "lnw.quelle-veraltet");
    expect(v).toContain("lnwv-warn-zeile");
    expect(v).toContain(STAND_TEXT.veraltet);
    expect(html).not.toContain("lnw.plan-ohne-datum");
  });
});
