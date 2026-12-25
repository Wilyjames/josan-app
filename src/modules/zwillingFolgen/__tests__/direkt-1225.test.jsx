// 25.12.2026 — « Übernehmen » sans deuxième feuille : ce que l'appui dit, garde et reprend. Monde inventé.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { direktTun, direktZurueck, getanText } from "../direkt.js";
import { merken, getanVon, fuerBand, beanspruchen, _getanVergessen } from "../getan.js";
import { GetanBand } from "../GetanBand.jsx";
import { wegWort, Getan } from "../FolgenVorGeste.jsx";
import { wegePruefen, wegeTun } from "../ersatzLoesen.js";
import { ART } from "../../planspiel1215/host/plan1222/hand/_vertrag.js";

const p = { name: "Person p5", gesendet: true }, erg = { eingesetzt: [p], dazu: [], hinweise: [], nicht: [], ergebnisse: [{}] }, zeigen = () => {};
beforeEach(_getanVergessen);
describe("la réponse", () => {
  it("dit le geste, qui est entré et ce qui manque ; « Rückgängig » ne porte que l'Ersatz quand la demande a son propre retour", async () => {
    await direktTun({ id: "a", weg: {}, vorab: "Urlaub genehmigt" }, { tun: async () => erg, zeigen }); expect(getanVon("a")).toMatchObject({ text: "Urlaub genehmigt. Person p5 eingesetzt und informiert.", erg, knopf: "Ersatz zurücknehmen" });
    await direktTun({ id: "b", weg: {} }, { tun: async () => ({ ...erg, eingesetzt: [], ergebnisse: [], nicht: [["b", "Zu wenig Ruhe."]] }), zeigen }); expect(getanVon("b")).toMatchObject({ text: "Zu wenig Ruhe.", erg: null });
    await direktTun({ id: "c", weg: {} }, { tun: async () => { throw new Error("Kein Netz."); }, zeigen }); expect(getanVon("c").text).toBe("Kein Netz."); expect(getanVon("c").erg).toBeUndefined();
    expect(getanText({ dazu: ["Fahrzeug"] })).toBe("Fahrzeug eingetragen.");
  });
  it("le retour : revenu, ou la raison reste ; en panne, on peut rappuyer", async () => {
    const x = { art: "band", text: "Person p5 eingesetzt.", erg }; await direktZurueck("a", x, { zurueck: async () => [] }); expect(getanVon("a")).toMatchObject({ text: "Zurückgenommen.", weg: true });
    await direktZurueck("a", x, { zurueck: async () => ["Schon geändert."] }); expect(getanVon("a")).toMatchObject({ text: "Schon geändert.", weg: false }); await direktZurueck("a", x, { zurueck: async () => { throw new Error("Kein Netz."); } }); expect(getanVon("a").erg).toBe(erg);
  });
  it("une seule fois à l'écran : la ligne la porte tant qu'elle est là, le bandeau ensuite", () => {
    merken("a", { art: "band", text: "Person p5 eingesetzt.", erg }); const frei = beanspruchen("a"); expect(fuerBand()).toEqual([]); expect(renderToStaticMarkup(<GetanBand />)).toBe(""); frei(); const h = renderToStaticMarkup(<GetanBand />); expect(h).toContain("Person p5 eingesetzt."); expect(h).toContain("Rückgängig"); expect(h).toContain("Schließen");
    expect(renderToStaticMarkup(<Getan id="a" x={getanVon("a")} geste="krank" />)).toContain("Rückgängig");
  });
  it("le bouton dit qui vient, la phrase ce qui suit", () => { expect(wegWort({ namen: ["A", "B"], folgen: ["Bett für A"] })).toEqual({ nehmenText: "A und B einsetzen", dazu: "Bett für A." }); expect(wegWort({ namen: ["A", "B", "C"], folgen: [] })).toEqual({ nehmenText: "3 Personen einsetzen" }); expect(wegWort({ namen: [], folgen: [] })).toEqual({}); expect(wegWort(null)).toEqual({}); });
});
describe("le bouton ne promet que ce que l'app sait faire", () => {
  const S = "W|1|2", s = { id: S, personen: [{ id: "p5", name: "Person p5" }, { id: "p6", name: "Person p6" }] }, bg = (n) => ({ profil: "fahrgemeinschaft", ids: [S], wort: `${n} fährt mit`, aktion: { art: ART.mitfahren, werte: { name: n } } });
  const hand = (selbst) => async () => ({ porten: { fenster: () => ({ weeks: [] }) }, V: { KANAL: "k", VERSION: 1, wahlLesen: (x) => ({ ok: true, wahl: x }) }, U: { uebersetzen: async () => ({ aktionen: [], selbst }) } }), nein = (n) => ({ text: `${n} einplanen: Süd`, grund: "Kein freier Platz.", ziel: { weekTag: "W", bi: 1 } });
  const weg = { g: { schichten: [s], faelltAus: [], offen: [] }, namen: ["Person p5", "Person p6"], begleit: [bg("Person p5"), bg("Person p6")], folgen: [] };
  it("la personne sans place est dite d'avance, sa voiture aussi s'en va ; personne ne peut : la feuille", async () => {
    expect(await wegePruefen(weg, { hand: hand([]) })).toBe(weg); const x = await wegePruefen(weg, { hand: hand([nein("Person p6")]) }); expect(x.namen).toEqual(["Person p5"]); expect(x.folgen).toEqual(["Person p5 fährt mit", "Person p6 trägst du selbst ein: Kein freier Platz"]); expect(x.begleit).toHaveLength(1); expect(weg.g.schichten[0].personen).toHaveLength(2);
    expect(await wegePruefen(weg, { hand: hand([nein("Person p5"), nein("Person p6")]) })).toBe(null);
  });
  it("une solution sans personne neuve (un véhicule) s'exécute aussi", async () => {
    const ruf = [], H = { ART, STAND: { erledigt: "e" }, kannZurueck: () => true, handPlan: async (l) => l, handAusfuehren: async (l) => { ruf.push(...l.map((a) => a.art)); return { schritte: l.map((aktion) => ({ aktion, stand: "e" })) }; } }, U = { uebersetzen: async () => ({ selbst: [], aktionen: [{ art: ART.fahrzeug, objekt: { id: "f" }, werte: {} }] }) };
    const h = async () => ({ ...(await hand([])()), H, U }), r = await wegeTun([{ ding: "d", weg: { g: { schichten: [{ id: S, personen: [] }], offen: [], faelltAus: [] }, begleit: [] } }], { hand: h, senden: vi.fn() }); expect(ruf).toEqual([ART.fahrzeug]); expect(getanText(r)).toBe("Fahrzeug eingetragen."); expect(r.getan).toEqual(["d"]);
  });
});
