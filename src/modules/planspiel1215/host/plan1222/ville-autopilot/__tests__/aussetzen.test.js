//  PLANSPIEL 1222 · K7 — AU-6.9 après les testeurs : suspendu, pas seulement conseillé ; aucune seconde proposition sans mesure nouvelle ;
//  « Rückgängig » rend « wie der Bereich » ; un refus n'est pas une correction. AU-4.2l : une seule liste de ce qui attend.
import { describe, it, expect, vi } from "vitest";
import { autopilotModell } from "../modell.js";
import { aufstiegModell, seitAenderung, stufenVerlauf } from "../aufstieg.js";
import { treppeModell } from "../treppe.js";
import { zahlenAus } from "../zahlen.js";
import { stufeSetzen, autopilotLesen } from "../lesen.js";
import { autopilotOrt } from "../schalter.js";
import { laufModell, offeneNetz } from "../../motor/lauf.js";
import { probe, JETZT, vor } from "./_probe.js";

const NETZ = autopilotOrt("ap.netz"), ALLE = autopilotOrt("org.haende"), M = (q, ort = NETZ) => autopilotModell(q, { jetzt: JETZT, ort, gelesenAm: JETZT });
const seit = (o) => ({ an: true, zeilen: [{ id: "k_runter", am: vor(60), ausgesetzt: false, eigen: null, vorher: 4, ausgefuehrt: 0, korrigiert: 0, fehler: 0, ...o }] });
const mit = (o, stufe = 3) => { const q = probe(); q.seit = seit(o); q.autonomie.zeilen.find((z) => z.id === "k_runter").stufe = stufe; return q; };
const art = (q) => { const A = aufstiegModell(q.autonomie, { seit: seitAenderung(q, { jetzt: JETZT }) }); return [...A.zeilen, ...A.ausgesetzt].find((x) => x.id === "k_runter") || null; };

describe("AU-6.9 · la même mesure ne porte pas deux décisions", () => {
  it("juste après « Stufe 3 » : plus aucune proposition ; dit pourquoi", () => {
    const q = mit(); expect(art(q)).toBe(null); expect(M(q).haus.hinweise.join(" ")).toMatch(/1 Aktion wurde neu eingestellt: Ein anderer Vorschlag kommt erst nach neuen Messungen/);
    expect(treppeModell(q.autonomie, { q, jetzt: JETZT }).stufen.flatMap((s) => s.aktionen).find((x) => x.id === "k_runter")).toMatchObject({ urteil: "Am 22.12.2026 neu eingestellt", verlauf: "12 ausgeführt, 1 korrigiert, 2 Fehler in 28 Tagen" });
  });
  it("des erreurs NOUVELLES proposent de nouveau, avec leur propre compte", () => { expect(art(mit({ ausgefuehrt: 8, fehler: 2 }))).toMatchObject({ art: "runter", ziel: 2, verlauf: { ausgefuehrt: 8, fehler: 2 } }); });
  it("monter demande l'historique d'après le changement, pas celui d'avant", () => {
    const q = probe(); q.seit.zeilen[0].ausgefuehrt = 5; const A = () => aufstiegModell(q.autonomie, { seit: seitAenderung(q, { jetzt: JETZT }) }).zeilen.find((x) => x.id === "k_hoch4").art;
    expect(A()).toBe("unterwegs"); q.seit.zeilen[0].ausgefuehrt = 41; expect(A()).toBe("hoch");
  });
  it("sans la lecture du serveur : le journal dit quand, donc rien n'est proposé ; plus vieux que 28 jours : comme avant", () => {
    const q = probe(); q.seit = { fehlt: true }; expect(seitAenderung(q, { jetzt: JETZT }).get("k_hoch4").mess).toBe(null); expect(aufstiegModell(q.autonomie, { seit: seitAenderung(q, { jetzt: JETZT }) }).zeilen.some((x) => x.id === "k_hoch4")).toBe(false);
    q.regler.verlauf[0].am = "2026-11-01T08:00:00Z"; expect(seitAenderung(q, { jetzt: JETZT }).size).toBe(0);
  });
});
describe("AU-6.9 · suspendu par le serveur", () => {
  const q = mit({ ausgesetzt: true }, 2);
  it("dit, expliqué, à reprendre ; jamais « tout va bien »", () => {
    const w = M(q).wache, k = w.karten.find((x) => x.art === "ausgesetzt"); expect(k.titel).toBe("Schritt nach Nachweis schließen: ausgesetzt"); expect(k.was).toMatch(/Zweimal hintereinander nicht gelungen\. Seit 22\.12\.2026/); expect(k.folge).toBe("Vorher: Stufe 4, wie der Bereich.");
    expect(k.weiter).toEqual({ id: "k_runter", titel: "Schritt nach Nachweis schließen", von: 2, nach: null, darf: true }); expect(w.gut).toBe(false);
    expect(M(mit({ ausgesetzt: true, eigen: 5 }, 2)).wache.karten.find((x) => x.art === "ausgesetzt").weiter.nach).toBe(4);
  });
  it("le serveur ne sait pas encore : rien de suspendu ; lecture tombée : dit", () => { const a = probe(); a.seit = { fehlt: true }; expect(M(a).wache.unklar).toEqual([]); a.seit = null; expect(M(a).wache.unklar).toEqual(["Ob eine Aktion ausgesetzt ist"]); });
  it("la lecture absente du serveur n'est pas une panne", async () => { const l = { faelle: async () => null, regler: async () => null, seite: async () => null, seit: async () => ({ fehlt: true }) }; expect((await autopilotLesen({ leitung: true, leser: l })).seit).toEqual({ fehlt: true }); });
});
it("« Rückgängig » vers « wie der Bereich » : droit d'abord ; un serveur qui ne sait pas le dit", async () => {
  const folgtBereich = vi.fn(async () => ({ vorher: 3, stufe: 4, wie_bereich: true })), e = { id: "k", stufe: null, grund: "Rückgängig" };
  expect((await stufeSetzen(e, { darf: false, porten: { folgtBereich } })).ok).toBe(false); expect(folgtBereich).not.toHaveBeenCalled();
  expect(await stufeSetzen(e, { darf: true, porten: { folgtBereich } })).toEqual({ ok: true, vorher: 3, stufe: 4 });
  expect((await stufeSetzen(e, { darf: true, porten: { folgtBereich: async () => { throw { code: "PGRST202" }; } } })).text).toMatch(/kann das noch nicht/);
  expect((await stufeSetzen(e, { darf: true, porten: { folgtBereich: async () => { throw { code: "42501" }; } } })).text).toMatch(/Recht/);
  expect(stufenVerlauf({ verlauf: [{ art: "autonomie", ziel: "k", am: 1, vorher: { stufe: 3 }, nachher: { stufe: 4, wie_bereich: true } }] })[0]).toMatchObject({ nach: 4, wieBereich: true, ausgesetzt: false });
});
it("AU-6.9 · trois reprises et quatre refus : trois corrections, quatre propositions refusées", () => {
  const a = (id, status) => ({ id, ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status, erstellt_am: vor(400), entschieden_am: vor(300), rueckgaengig_am: status === "rueckgaengig" ? vor(200) : null });
  const q = { ...probe(), auftraege: [..."abc"].map((x) => a(`r${x}`, "rueckgaengig")).concat([..."abcd"].map((x) => a(`n${x}`, "abgelehnt"))) }, m = M(q, autopilotOrt("ap.plan"));
  expect(m.zahl).toMatchObject({ korrigiert: 3, abgelehnt: 4 }); expect(m.haus.antwort).toMatch(/3 von Menschen korrigiert, 4 Vorschläge abgelehnt/);
  const z = zahlenAus(q, { jetzt: JETZT, bereich: "planung" }); expect(z.zahlen.find((x) => x.k === "korrigiert").anzahl).toBe(3); expect(z.ausnahmen[0]).toBe("4 Vorschläge wurden abgelehnt. Er hatte dabei nichts ausgeführt.");
  expect(m.haus.objekte.filter((o) => o.stufe === "korrektur").reduce((n, o) => n + (Number((o.kurz.match(/^(\d+)-mal/) || [])[1]) || 1), 0)).toBe(7);
});
describe("AU-4.2l · une seule liste de ce qui attend", () => {
  const o = (ref, x = {}) => ({ ref, aktion: "starten", ablauf_id: "nachtrag", nr: 1, zustand: "vorgeschlagen", stufe: 1, erstellt_am: vor(30), ...x });
  it("« Vorschläge » et l'Autopilot disent le même nombre, avec la paie et les vieux de plus de 28 jours", () => {
    const q = probe(); q.leitung.offen = [...Array.from({ length: 5 }, (_, i) => o(`p${i}`, { nr: i + 1, erstellt_am: vor(40 * 1440 + i) })), o("l1", { schutz: "paie", ablauf_id: "x9" }), o("l2", { ablauf_id: "lohn_pruefung" })];
    const L = laufModell(q, { jetzt: JETZT }).schlaegtVor.length, S = M(q, ALLE).S.spuren.filter((s) => s.art === "offen").length; expect(S).toBe(L); expect(offeneNetz(q)).toMatchObject({ lohn: 2 }); expect(offeneNetz(q).liste.length).toBe(5);
  });
  it("la pièce compte les propositions, une par une ; un domaine vide dit où les autres attendent", () => {
    const q = probe(); q.leitung.offen = []; q.auftraege = Array.from({ length: 24 }, (_, i) => ({ id: `s${i}`, ablauf: "D1.abwesenheit.auMahnung", stufe: 2, status: "vorschlag", erstellt_am: vor(5) })); const leer = (o) => M(q, o).haus.achse.stufen[0].leer;
    expect(M(q, ALLE).haus.objekte.filter((x) => x.stufe === "vorschlag").length).toBe(24); expect(leer(NETZ)).toBe("Hier kein Vorschlag offen, in anderen Bereichen 24"); q.auftraege = []; expect(leer(NETZ)).toBe("Kein Vorschlag offen");
  });
  it("aussi quand seul le Verlauf est lu, et quand rien n'attend", () => { for (const f of [(q) => { q.leitung = null; }, (q) => { q.leitung.offen = []; }, () => {}]) { const q = probe(); f(q); expect(M(q, ALLE).S.spuren.filter((s) => s.art === "offen").length).toBe(laufModell(q, { jetzt: JETZT }).schlaegtVor.length); } });
});
