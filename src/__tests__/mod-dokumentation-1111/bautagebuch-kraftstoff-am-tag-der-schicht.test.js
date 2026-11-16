// ============================================================
//  mod-dokumentation 4 (11.11.2026) — UN PLEIN DEMANDÉ LE LUNDI POUR LA
//  SCHICHT DU VENDREDI PARAISSAIT SOUS LES DEUX JOURS.
//
//  S110-7 a réglé la LIGNE de la Schicht (« quand un Vorgang nomme sa
//  Schicht, lui seul décide ; le repli par le jour ne sert qu'à ceux qui
//  n'en nomment aucune »). La phrase « Begleitend » du JOUR, juste dessous,
//  gardait le OU : le jour de la demande, OU le jour de la Schicht nommée.
//  Le même Vorgang se lisait donc lundi ET vendredi.
// ============================================================
import { describe, it, expect } from "vitest";
import { bautagebuch } from "../../modules/dokumentation/buecher/einsatzleitung.js";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";
import { KW37, elWelt } from "./_welt.js";

const WOCHE = periodeSpanne({ art: "woche", datum: "2026-09-11" });
const JETZT = new Date(2026, 8, 25, 12);
const weeks = () => [KW37([{ titel: "Musterbahnhof", schichten: [{ d: 0, name: "Mia Muster" }, { d: 4, name: "Mia Muster" }] }])];
/** Les phrases « Begleitend » du livre, avec le jour (sous-titre) qui les précède. */
function begleitendJeTag(buch) {
  const out = {}; let tag = "";
  for (const b of buch.objekte[0].bloecke) {
    if (b.typ === "abschnitt") tag = b.titel;
    else if (b.typ === "text" && /^Begleitend:/.test(b.text)) out[tag] = b.text;
  }
  return out;
}

describe("Bautagebuch — le Kraftstoff du jour suit la Schicht nommée", () => {
  it("demandé lundi pour la Schicht de vendredi : sous vendredi seulement", () => {
    const anfrage = { id: "a1", ts: "2026-09-07T06:30:00", name: "Mia Muster", status: "genehmigt", schichtId: "07.09-13.09.26_0_4_0" };
    const { buch } = bautagebuch(elWelt(weeks(), { fuelreq: { anfragen: [anfrage] } }), { spanne: WOCHE, jetzt: JETZT });
    const t = begleitendJeTag(buch);
    expect(t["Freitag, 11.09.2026"]).toContain("Kraftstoff: 1 Vorgang");
    expect(t["Montag, 07.09.2026"]).toBeUndefined();
  });

  it("sans Schicht nommée : le jour de la demande, comme avant", () => {
    const anfrage = { id: "a2", ts: "2026-09-07T06:30:00", name: "Mia Muster", status: "genehmigt", schichtInfo: { baustelle: "Musterbahnhof" } };
    const t = begleitendJeTag(bautagebuch(elWelt(weeks(), { fuelreq: { anfragen: [anfrage] } }), { spanne: WOCHE, jetzt: JETZT }).buch);
    expect(t["Montag, 07.09.2026"]).toContain("Kraftstoff: 1 Vorgang");
    expect(t["Freitag, 11.09.2026"]).toBeUndefined();
  });

  it("une Schicht nommée que le plan ne connaît plus : le jour de la demande (rien ne disparaît)", () => {
    const anfrage = { id: "a3", ts: "2026-09-07T06:30:00", name: "Mia Muster", status: "genehmigt", schichtId: "07.09-13.09.26_0_2_3" };
    const t = begleitendJeTag(bautagebuch(elWelt(weeks(), { fuelreq: { anfragen: [anfrage] } }), { spanne: WOCHE, jetzt: JETZT }).buch);
    expect(t["Montag, 07.09.2026"]).toContain("Kraftstoff: 1 Vorgang");
  });
});
