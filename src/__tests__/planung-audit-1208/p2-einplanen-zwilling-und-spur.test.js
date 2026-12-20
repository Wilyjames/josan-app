// AUDIT PLANUNG 08.12 · P2 — « ＋ einplanen » (Planungsassistent). Le corps RÉEL de `einplanen` (App.jsx)
// est rejoué avec un plan en mémoire. Rouge sur de68a37eea :
//  · en Zwilling (simulation), sans ligne ouverte, le geste poussait une ligne vide dans le VRAI plan
//    (`mut`), puis `setP` partait en simulation : « Verwerfen » ne retirait pas la ligne ;
//  · le Verlauf écrivait « vorschlag_angenommen » même quand `setP` refusait (porte, doublon, simulation) :
//    la trace disait une décision que le plan n'a pas.
import { describe, it, expect } from "vitest";
import { appAllein } from "../_quelle.js";
import { clean } from "../../lib/format.js";
import { leereZeile } from "../../modules/einsatzsteuerung/logic.js";

function koerper() {
  const src = appAllein();
  const start = "const einplanen=(bi,d,n)=>{";
  const a = src.indexOf(start); expect(a).toBeGreaterThan(0);
  const b = src.indexOf("\n  // ============================================================\n  //  W5 · 30.09.2026, clause 241 ④", a);
  expect(b).toBeGreaterThan(a);
  return src.slice(a + start.length, b).replace(/\};\s*$/, "");
}
function einplanen({ week, sim = null, setPAntwort = true, kontingent = { erlaubt: true } }) {
  let stand = JSON.parse(JSON.stringify(week));
  const spur = [], toasts = [];
  const f = new Function("bi", "d", "n", "nurLesen", "monatSperrt", "week", "mut", "setP", "clean", "leereZeile",
    "sim", "simAus", "toast", "tt", "logEreignis", "vorschlagFestschreiben", "drole", "isoDay", "strategie", "gewichte", "kontingentZelle", "data", "auditFix1208An", "akteurPerson", "verlaufAkteur", koerper());
  const mut = (fn) => { const w = JSON.parse(JSON.stringify(stand)); fn(w); stand = w; };
  const setP = () => setPAntwort;
  f(0, 0, "Anna A", false, () => false, week, mut, setP, clean, leereZeile, sim, { current: false },
    (t) => toasts.push(t), (x) => x, (e) => { spur.push(e); return Promise.resolve(); }, (x) => x, "dispo", () => "2026-12-08", "AUSGEWOGEN", {}, () => kontingent, { stammdaten: { mitarbeiter: [] } }, () => true, () => "Person", () => ({}));
  return { stand, spur, toasts };
}
const week = { tag: "07.12-13.12.26", monday: "2026-12-06T23:00:00.000Z", blocks: [{ titles: ["X"], days: [{}], pers: [] }] };

describe("P2 · einplanen respecte la simulation et ne trace que ce qui est posé", () => {
  it("Zwilling sans ligne ouverte : rien dans le vrai plan, et le geste le dit", () => {
    const r = einplanen({ week, sim: { aktionen: [] }, setPAntwort: false });
    expect(r.stand.blocks[0].pers.length).toBe(0);
    expect(r.toasts.join(" ")).toMatch(/Zwilling/);
    expect(r.spur).toEqual([]);
  });
  it("setP refuse : aucune ligne « vorschlag_angenommen » au Verlauf, et la ligne vide poussée repart", () => {
    const r = einplanen({ week, setPAntwort: false });
    expect(r.spur.filter((e) => e && e.aktion === "vorschlag_angenommen")).toEqual([]);
    expect(r.stand.blocks[0].pers.length, "un refus laissait une ligne vide dans le Kasten").toBe(0);
  });
  it("question Kontingent ouverte (Freigabe possible) : la ligne reste pour la réponse", () => {
    const r = einplanen({ week, setPAntwort: false, kontingent: { erlaubt: false, freigabeMoeglich: true } });
    expect(r.stand.blocks[0].pers.length).toBe(1);
  });
  it("setP accepte : la trace part, comme avant", () => {
    const r = einplanen({ week, setPAntwort: true });
    expect(r.stand.blocks[0].pers.length).toBe(1);
    expect(r.spur.filter((e) => e && e.aktion === "vorschlag_angenommen").length).toBe(1);
  });
});
