// ============================================================
//  NETZ · « Einstufung » (M9, 02.12, lot netz-schutz-erweitert) — lecture et écriture, avec le mini-rendu des bancs mod-1111.
//   ① replié : aucune lecture ; ouvert : UNE lecture (netz_schutz_einstufung), les éléments dans l'ordre du serveur ;
//   ② une catégorie de garde-fou : UN appel (version lue, bestaetigt = false), puis « Eingestuft: Geld » ;
//   ③ « frei » : AUCUN appel avant la confirmation ; la question dit « automatisch » ; « Abbrechen » n'écrit rien ;
//      « Ja » écrit avec bestaetigt = true ;
//   ④ refus du serveur (PT409, 42501, 55000) : dit en mots, la ligne reste ouverte ;
//   ⑤ relecture M3 : un élément « frei » se DESCEND vers un garde-fou sans confirmation (UN appel, sa version lue).
//  Le choix (JosanWahl) est remplacé ici par une souche qui rend ses props (le mini-rendu n'ouvre pas de feuille).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", { name: p.name, value: p.value, onChange: p.onChange }, p.children) };   // enfants : les <option> offertes (⑤)
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzSchutzEinstufung, { EINSTUFUNG_TEXT } from "../components/NetzSchutzEinstufung.jsx";

const DATEN = { an: true, anzahl_offen: 2, offen: [
  { art: "ablauf", element: "banc_ablauf", version: 0, schutz_jetzt: null },
  { art: "signal", element: "regel:banc", version: 0, schutz_jetzt: null }] };
beforeEach(() => { zuruecksetzen(); });
const knopf = (r, text) => r.finde((k) => k.tag === "button" && r.text(k) === text);
async function offen(repo) {
  const el = createElement(NetzSchutzEinstufung, { repo, startOffen: true });
  zeichnen(el); await ruhe(); zeichnen(el); await ruhe();
  return { el, r: zeichnen(el) };
}
const waehlen = (r, schluessel, wert) => r.finde((k) => k.tag === "josan-wahl" && k.props.name === `einstufung-${schluessel}`)[0].props.onChange({ target: { value: wert } });

describe("NETZ · Einstufung — lecture et écriture", () => {
  it("① replié : aucune lecture ; ouvert : une lecture, les éléments du serveur", async () => {
    const lesen = vi.fn(async () => DATEN);
    const zu = createElement(NetzSchutzEinstufung, { repo: { lesen, einstufen: vi.fn() } });
    zeichnen(zu); await ruhe(); zeichnen(zu);
    expect(lesen).not.toHaveBeenCalled();
    zuruecksetzen();
    const { r } = await offen({ lesen, einstufen: vi.fn() });
    expect(lesen).toHaveBeenCalledTimes(1);
    expect(r.finde((k) => k.props && k.props["data-einstufung-element"]).map((k) => k.props["data-einstufung-element"])).toEqual(["ablauf:banc_ablauf", "signal:regel:banc"]);
  });

  it("② garde-fou : un appel versionné, sans confirmation ; « Eingestuft: Geld »", async () => {
    const einstufen = vi.fn(async (a) => ({ art: a.art, element: a.element, kategorie: a.kategorie, version: 1, schutz_jetzt: "geld" }));
    const { el, r } = await offen({ lesen: async () => DATEN, einstufen });
    waehlen(r, "signal:regel:banc", "geld");
    let r2 = zeichnen(el);
    r2.finde((k) => k.props && k.props["data-einstufung-speichern"] === "signal:regel:banc")[0].props.onClick();
    await ruhe(); r2 = zeichnen(el);
    expect(einstufen).toHaveBeenCalledTimes(1);
    expect(einstufen).toHaveBeenCalledWith({ art: "signal", element: "regel:banc", kategorie: "geld", version: 0, bestaetigt: false });
    expect(r2.allesText()).toContain("Eingestuft: Geld");
    expect(r2.allesText()).toContain("Einstufung (1 offen)");
  });

  it("③ « frei » : la question d'abord ; Abbrechen n'écrit rien ; Ja écrit avec bestaetigt = true", async () => {
    const einstufen = vi.fn(async (a) => ({ art: a.art, element: a.element, kategorie: a.kategorie, version: 1, schutz_jetzt: null }));
    const { el, r } = await offen({ lesen: async () => DATEN, einstufen });
    waehlen(r, "ablauf:banc_ablauf", "frei");
    let r2 = zeichnen(el);
    r2.finde((k) => k.props && k.props["data-einstufung-speichern"] === "ablauf:banc_ablauf")[0].props.onClick();
    r2 = zeichnen(el);
    expect(einstufen).not.toHaveBeenCalled();
    expect(r2.allesText()).toContain(EINSTUFUNG_TEXT.frei_frage);
    expect(EINSTUFUNG_TEXT.frei_frage).toContain("automatisch");
    knopf(r2, EINSTUFUNG_TEXT.abbrechen)[0].props.onClick();
    r2 = zeichnen(el);
    expect(r2.allesText()).not.toContain(EINSTUFUNG_TEXT.frei_frage);
    expect(einstufen).not.toHaveBeenCalled();
    r2.finde((k) => k.props && k.props["data-einstufung-speichern"] === "ablauf:banc_ablauf")[0].props.onClick();
    r2 = zeichnen(el);
    knopf(r2, EINSTUFUNG_TEXT.frei_ja)[0].props.onClick();
    await ruhe(); r2 = zeichnen(el);
    expect(einstufen).toHaveBeenCalledTimes(1);
    expect(einstufen).toHaveBeenCalledWith({ art: "ablauf", element: "banc_ablauf", kategorie: "frei", version: 0, bestaetigt: true });
    expect(r2.allesText()).toContain("Eingestuft: frei (automatisch)");
  });

  it("④ refus du serveur : dit en mots, la ligne reste ouverte", async () => {
    for (const [code, text] of [["PT409", "inzwischen geändert"], ["42501", "Nur die Geschäftsführung"], ["55000", "ausgeschaltet"]]) {
      zuruecksetzen();
      const einstufen = vi.fn(async () => ({ fehler: "x", code }));
      const { el, r } = await offen({ lesen: async () => DATEN, einstufen });
      waehlen(r, "signal:regel:banc", "kunde");
      let r2 = zeichnen(el);
      r2.finde((k) => k.props && k.props["data-einstufung-speichern"] === "signal:regel:banc")[0].props.onClick();
      await ruhe(); r2 = zeichnen(el);
      expect(r2.finde((k) => k.props && k.props.className === "tb-fehler").map((k) => r2.text(k)).join(""), code).toContain(text);
      expect(r2.finde((k) => k.props && k.props["data-einstufung-speichern"] === "signal:regel:banc").length).toBe(1);
    }
  });

  it("⑤ descendre de « frei » : aucune question, un appel avec la version lue ; « frei » n'est pas proposé", async () => {
    const einstufen = vi.fn(async (a) => ({ art: a.art, element: a.element, kategorie: a.kategorie, version: 4, schutz_jetzt: "geld" }));
    const lesen = async () => ({ an: true, anzahl_offen: 0, anzahl_frei: 1, offen: [{ art: "signal", element: "kalender:monatlich", version: 3, kategorie: "frei", schutz_jetzt: null }] });
    const { el, r } = await offen({ lesen, einstufen });
    expect(r.allesText()).toContain(EINSTUFUNG_TEXT.frei);
    expect(r.allesText()).toContain("Einstufung (0 offen · 1 frei)");
    const optionen = r.finde((k) => k.tag === "option").map((k) => k.props.value);
    expect(optionen).toEqual(["", "paie", "plan", "person", "signatur", "kunde", "geld", "unumkehrbar"]);
    waehlen(r, "signal:kalender:monatlich", "geld");
    let r2 = zeichnen(el);
    r2.finde((k) => k.props && k.props["data-einstufung-speichern"] === "signal:kalender:monatlich")[0].props.onClick();
    await ruhe(); r2 = zeichnen(el);
    expect(r2.allesText()).not.toContain(EINSTUFUNG_TEXT.frei_frage);
    expect(einstufen).toHaveBeenCalledTimes(1);
    expect(einstufen).toHaveBeenCalledWith({ art: "signal", element: "kalender:monatlich", kategorie: "geld", version: 3, bestaetigt: false });
    expect(r2.allesText()).toContain("Eingestuft: Geld");
  });
});
