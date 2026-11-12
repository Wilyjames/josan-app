// Groupe 3 · 1 (ketten H-2, haute) — le bouton 🔁 n'existait que si l'occupant de la cellule est absent.
// Après l'étape 1 de la chaîne, l'occupant est le REMPLAÇANT : les étapes 2 à 6 n'étaient plus
// atteignables depuis le plan. Attendu : le bouton reste tant qu'un dossier de chaîne est ouvert pour
// cette Schicht, et il rouvre CE dossier (avec la personne absente d'origine).
import { describe, it, expect } from "vitest";
import { zeile, block, ausfuehren, jsxAusfuehren } from "./_app.js";
import { ketteId } from "../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../lib/ketten/abwesenheit.js";

const week = { tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(),
  blocks: [{ titles: ["", "", "Teststelle"], addr: "", pers: [{ perDay: [{}, {}, { gemeldet: "Testperson Ersatz", funktion: "100 SI" }] }] }] };
const KTX = { weekTag: week.tag, block: 0, tag: 2, pi: 0, abwesender: "Testperson Krank", baustelle: "Teststelle", datum: "2026-11-11", funktion: "100 SI" };
const dossier = (stand, kontext = KTX) => ({ id: "k1", kontext, stand });

function ketteOffenFuer(liste) {
  const z = zeile("const ketteOffenFuer=(bi,pi,d)=>{");
  const code = z.slice(z.indexOf("const kettenOffenQ="), z.indexOf("/* ketten H-2"));
  return ausfuehren(`${code}\nreturn ketteOffenFuer;`, { useQuery: () => ({ data: liste }), kettenRepository: { liste: async () => liste }, ersatzKette: null, week });
}
async function knopf({ a, liste, nurLesen = false }) {
  const z = zeile('data-anker="kette.oeffnen"');
  const i = z.indexOf('&&!nurLesen&&<button type="button" className="wchip" data-anker="kette.oeffnen"');
  const start = z.lastIndexOf("{", i);
  const jsx = z.slice(start + 1, z.indexOf("</button>", i) + 9);
  const gesetzt = [];
  const el = await jsxAusfuehren(jsx, { a, nurLesen, bi: 0, pi: 0, d: 2, tt: (x) => x, ketteOffenFuer: ketteOffenFuer(liste), setErsatzKette: (x) => gesetzt.push(x) });
  return { el, gesetzt };
}

describe("LOT C · groupe 3 n°1 — la chaîne de remplacement reste atteignable depuis le plan", () => {
  it("occupant NON absent, dossier ouvert (teilweise) pour cette Schicht → le bouton est là et rouvre ce dossier", async () => {
    const { el, gesetzt } = await knopf({ a: "", liste: [dossier("teilweise")] });
    expect(el && el.typ).toBe("button");
    el.props.onClick();
    expect(gesetzt).toEqual([{ bi: 0, pi: 0, d: 2, kontext: KTX }]);
  });
  it("occupant non absent, aucun dossier ouvert (erledigt / abgebrochen / autre Schicht) → pas de bouton", async () => {
    for (const liste of [[], [dossier("erledigt")], [dossier("abgebrochen")], [dossier("teilweise", { ...KTX, tag: 3 })], [dossier("teilweise", { ...KTX, weekTag: "autre" })]])
      expect((await knopf({ a: "", liste })).el).toBeFalsy();
  });
  it("occupant absent → le bouton, comme avant (le contexte se construit sur la cellule)", async () => {
    const { el, gesetzt } = await knopf({ a: "Krank", liste: [] });
    expect(el.typ).toBe("button");
    el.props.onClick();
    expect(gesetzt).toEqual([{ bi: 0, pi: 0, d: 2, kontext: null }]);
  });
  it("lecture seule → jamais de bouton", async () => {
    expect((await knopf({ a: "Krank", liste: [dossier("teilweise")], nurLesen: true })).el).toBeFalsy();
  });
  it("la fenêtre s'ouvre sur le dossier d'origine : même identité de chaîne, la personne absente d'origine", () => {
    const code = block("{ersatzKette&&(()=>{const b=week.blocks[ersatzKette.bi];", "datum:isoDay(dd),funktion:clean(pd.funktion)};");
    const kontext = (ersatzKette) => ausfuehren(`${code.slice(code.indexOf("const b="))}\nreturn kontext;`, { ersatzKette, week,
      dayDate: () => new Date(2026, 10, 11), effektiveZelle: (z) => ({ name: z.gemeldet }), clean: (s) => String(s || "").trim(), isoDay: () => "2026-11-11" });
    const ouvert = kontext({ bi: 0, pi: 0, d: 2, kontext: KTX });
    expect(ouvert.abwesender).toBe("Testperson Krank");
    expect(ketteId(KETTE_ABWESENHEIT, ouvert)).toBe(ketteId(KETTE_ABWESENHEIT, KTX));
    // sans dossier : le contexte de la cellule, comme avant
    expect(kontext({ bi: 0, pi: 0, d: 2, kontext: null }).abwesender).toBe("Testperson Ersatz");
  });
});
