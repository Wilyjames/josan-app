// VAGUE 4 · G2 ① bis (30.11.2026) — « MEINEN STANDORT SENDEN » (MaPlan, repli de MQ2.plan) LIT LE VERDICT DE setMsgs.
// Constat (base m3/train56 @359a3b112b) : le geste de MaPlan.jsx (vers la l.756) écrivait la ligne du chat sans lire le
// verdict, puis sonnait la cloche « notfall » et disait « Standort an die Einsatzleitung gesendet » même quand
// state:msgs était refusé — une alerte vers une Meldung qui n'est pas en base. maDesign2 (planGesten.js `standortSenden`,
// PR-ma-c-04) le lisait déjà : refusé → ni cloche, « Standort NICHT gespeichert — bitte erneut senden oder 112 anrufen ».
// Harnais : le VRAI gestionnaire `onClick` du bouton, tiré de MaPlan.jsx et exécuté (géolocalisation simulée). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../../modules/ma/MaPlan.jsx", import.meta.url), "utf8");
const KOPF = '<button className="btn-ghost sm" {...gesperrt} onClick={';
const ENDE = '}><MaIcon n="standort"/>';
function geste() {
  const i = SRC.indexOf(KOPF); expect(i).toBeGreaterThan(0);
  const j = SRC.indexOf(ENDE, i); expect(j).toBeGreaterThan(i);
  return SRC.slice(i + KOPF.length, j);
}
async function klick(verdikt) {
  const w = { toasts: [], glocken: [], msgs: [] };
  let fertig; const da = new Promise((r) => { fertig = r; });
  const navigator = { geolocation: { getCurrentPosition: (ok) => { Promise.resolve(ok({ coords: { latitude: 1, longitude: 2 } })).then(fertig, fertig); } } };
  const setMsgs = (f) => { w.msgs = f(w.msgs); return typeof verdikt === "function" ? verdikt() : Promise.resolve(verdikt); };
  const fn = new Function("nurLesen", "sperrHinweis", "navigator", "toast", "tt", "uid", "me", "name", "setMsgs", "maMeldungSenden", "notificationsRepository",
    `return (${geste()});`)(false, () => {}, navigator, (...a) => w.toasts.push(a), (s) => s, () => "m-erfunden", { id: "ma-e" }, "Erik Erfunden", setMsgs,
    async (_repo, art, m) => { w.glocken.push({ art, ...m }); return true; }, {});
  fn(); await da;
  return w;
}

describe("G2 ① bis — « Meinen Standort senden » (MaPlan) lit le verdict de setMsgs", () => {
  it("écriture acceptée : la cloche « notfall » part, « Standort an die Einsatzleitung gesendet »", async () => {
    const w = await klick(true);
    expect(w.glocken.map((g) => g.art)).toEqual(["notfall"]);
    expect(w.toasts.at(-1)[0]).toBe("Standort an die Einsatzleitung gesendet");
  });
  it("écriture refusée : ni cloche, ni « gesendet » ; le refus avec le rappel 112 (texte de maDesign2)", async () => {
    const w = await klick(false);
    expect(w.glocken).toHaveLength(0);                                                       // ROUGE sur la base
    expect(w.toasts.some((t) => /gesendet/.test(t[0]))).toBe(false);                         // ROUGE sur la base
    expect(w.toasts.at(-1)).toEqual(["Standort NICHT gespeichert — bitte erneut senden oder 112 anrufen", "err"]);
  });
  it("écriture qui lève : traitée comme un refus (pas de cloche)", async () => {
    const w = await klick(() => Promise.reject(new Error("x")));
    expect(w.glocken).toHaveLength(0);
    expect(w.toasts.at(-1)[1]).toBe("err");
  });
  it("même texte de refus que maDesign2 (une seule phrase pour le même geste)", () => {
    const md2 = readFileSync(new URL("../../modules/maDesign2/plan/planGesten.js", import.meta.url), "utf8");
    const satz = "Standort NICHT gespeichert — bitte erneut senden oder 112 anrufen";
    expect(md2).toContain(satz);
    expect(geste()).toContain(satz);
  });
});
