import { describe, it, expect } from "vitest";
import { probe, JETZT, vor } from "./_probe.js";
import { autopilotModell, RAEUME } from "../modell.js";
import { spurenVon, jeTag, signalName, TAGE } from "../spuren.js";
import { aufstiegModell, aufstiegVon } from "../aufstieg.js";
import { autopilotOrt, villeAutopilotAn, villeAutopilotBildAn } from "../schalter.js";
import { vertragFehler } from "../../../../lesen/innen/modell1222/_vertrag.js";

const NETZ = autopilotOrt("ap.netz"), ALLE = autopilotOrt("org.haende"), PLAN = autopilotOrt("ap.plan");
const bau = (ort, q = probe(), o = {}) => autopilotModell(q, { jetzt: JETZT, ort, ...o });
const raum = (m, r) => m.haus.objekte.filter((o) => o.stufe === r);

describe("K7 · clé et lieux", () => {
  it("les dessins : clé à part, exactement « an »", () => { expect(villeAutopilotBildAn((k) => k === "planspiel:ville_autopilot_bild_1222")).toBe(true); expect(villeAutopilotBildAn(() => "an")).toBe(false); expect(villeAutopilotBildAn((k) => k === "planspiel:ville_autopilot_1222")).toBe(false); });
  it("exactement « an » ; les huit bâtiments ap.* et les lieux communs, rien d'autre", () => {
    expect(villeAutopilotAn(() => false)).toBe(false); expect(villeAutopilotAn(() => { throw new Error("x"); })).toBe(false);
    expect(["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"].map((d) => autopilotOrt(`ap.${d}`).bereich)).toEqual(["ablaeufe", "planung", "terrain", "leistung", "geld", "ressourcen", "konformitaet", "kommunikation"]);
    expect(autopilotOrt("ap.lohn")).toBe(null); expect(autopilotOrt("bau.x")).toBe(null); expect(ALLE.bereich).toBe(null);
  });
});
describe("K7 · ce qu'il a fait, pourquoi, avec quel résultat", () => {
  it("tient le contrat des intérieurs, six pièces dans l'ordre du travail", () => {
    for (const o of [NETZ, ALLE, PLAN, autopilotOrt("ap.geld")]) expect(vertragFehler(bau(o).haus)).toEqual([]);
    expect(RAEUME.map((r) => r.name)).toEqual(["Vorschlag", "Einspruch", "Ausführung", "Ergebnis", "Korrektur", "Nächste Stufe"]);
  });
  it("un envoi n'est pas un résultat : trois rappels d'un même cas encore ouvert = trois actions, un cas, zéro preuve", () => {
    const o = raum(bau(NETZ), "ausfuehrung").filter((x) => x.zustand === "offen"); expect(o.length).toBe(2);   // palier 1 (deux fois) et palier 2
    const zwei = o.find((x) => /2-mal/.test(x.kurz)); expect(zwei.unter).toBe("Erinnern (zuständige Person), Schritt 2, 2-mal in 1 Fall"); expect(zwei.fragen[2].antwort).toEqual(["Schritt ist noch offen, Frist 21.12.2026.", "0 von 2 mit Nachweis."]);
    expect(bau(NETZ).zahl).toMatchObject({ getan: 6, faelle: 3, geprueft: 3, aussteht: 3, korrigiert: 1, fehler: 1, wartet: 2, hinfaellig: 1 });
  });
  it("le résultat vient du Vorgang relu, aussi par son Vorschlag ; l'occasion porte le nom du signal d'aujourd'hui", () => {
    const o = raum(bau(NETZ), "ergebnis"); const t = o.find((x) => /starten/.test(x.unter));
    expect(t.fragen[1].antwort[0]).toBe("Das Signal „Neue Tankanfrage“ kam an."); expect(t.fragen[2].antwort[0]).toBe("Der Anlass ist weggefallen.");
    expect(signalName("regel:gibt_es_nicht")).toBe(null); expect(o.some((x) => /davon 1 nach einem Ja|1-mal ausgeführt, davon 1/.test(x.fragen[0].antwort[0]))).toBe(true);
  });
  it("le chemin d'une exécution : Anlass, Stufe, Frist, Ausführung, Ergebnis ; un garde-fou arrête à la porte", () => {
    expect(raum(bau(NETZ), "ergebnis")[0].weg.map((w) => w.name)).toEqual(["Anlass", "Stufe", "Ausführung", "Ergebnis"]);
    const s = raum(bau(NETZ), "vorschlag")[0]; expect(s.zustand).toBe("blockiert"); expect(s.grund).toBe("Schutz: geht zum Kunden"); expect(s.weg[1].zustand).toBe("nein");
    expect(raum(bau(NETZ), "einspruch")[0].kurz).toBe("noch 2 Std."); 
  });
  it("les autres domaines : leurs ordres ; jamais un brouillon, un motif libre ni un nom", () => {
    const m = bau(PLAN), t = JSON.stringify([m, bau(ALLE)]); expect(t).not.toMatch(/GEHEIM/); expect(m.zahl).toMatchObject({ getan: 1, korrigiert: 1, fehler: 1, wartet: 1 });
    expect(raum(m, "ausfuehrung")[0].grund).toBe("Für diesen Schritt kann die App noch nichts selbst ausführen.");
    expect(raum(m, "korrektur")[0].grund).toBe("Von einem Menschen zurückgenommen");
  });
  it("Lohn : compté, jamais montré", () => { const m = bau(ALLE); expect(m.haus.hinweise.join(" ")).toMatch(/2 Schritte betreffen den Lohn/); expect(m.haus.objekte.some((o) => /lohn/i.test(o.id + o.name))).toBe(false); });
  it("28 jours de Berlin ; la somme des jours = les actions ; un jour choisi ne garde que lui (et ce qui attend)", () => {
    const m = bau(NETZ); expect(m.tage.length).toBe(TAGE); expect(m.tage[27].text).toBe("22.12.2026"); expect(m.tage.reduce((n, t) => n + t.getan, 0)).toBe(m.zahl.getan);
    const d = bau(NETZ, probe(), { tag: "2026-12-22" }); expect(d.zahl).toMatchObject({ getan: 1, korrigiert: 0, wartet: 2 }); expect(d.haus.antwort).toMatch(/^1 Aktion am 22\.12\.2026 ausgeführt\./);
    expect(jeTag(null, JETZT)).toBe(null);
  });
  it("minuit à Berlin : 23:30Z compte pour le lendemain", () => { const q = { auftraege: [{ id: "n", ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status: "ausgefuehrt", ausgefuehrt_am: "2026-12-20T23:30:00Z", erstellt_am: "2026-12-20T20:00:00Z" }] }; expect(jeTag(spurenVon(q, { jetzt: JETZT }).spuren, JETZT).find((t) => t.getan).tag).toBe("2026-12-21"); });
  it("rien lu : dit « nicht gelesen », jamais 0", () => {
    const m = bau(NETZ, {}); expect(m.zahl).toBe(null); expect(m.tage).toBe(null); expect(m.haus.antwort).toBe("Noch nichts gelesen."); expect(m.haus.achse.stufen.every((s) => s.leer === "nicht gelesen")).toBe(true);
    expect(m.haus.nichtGelesen.length).toBe(3); expect(vertragFehler(m.haus)).toEqual([]);
  });
});
describe("K7 · montée de niveau", () => {
  const m = () => aufstiegModell(probe().autonomie, { bereich: "ablaeufe" });
  it("un niveau à la fois, seulement après l'historique mesuré ; des erreurs proposent un niveau de moins", () => {
    expect(m().zeilen.map((x) => [x.id, x.art, x.stufe, x.ziel])).toEqual([["k_hoch", "hoch", 2, 3], ["k_hoch4", "hoch", 3, 4], ["k_runter", "runter", 4, 3], ["k_weg", "unterwegs", 2, 3]]);
    expect(m().zahl).toMatchObject({ hoch: 2, runter: 1, unterwegs: 1, ungemessen: 1, ruhig: 2 });
  });
  it("Lohn et Geld : jamais proposés, même avec 40 exécutions sans faute", () => {
    const g = aufstiegModell(probe().autonomie, { bereich: "geld" }); expect(g.zeilen).toEqual([]); expect(g.zahl.fest).toBe(1);
    expect(aufstiegModell(probe().autonomie).zeilen.some((x) => /geld|lohn/.test(x.id))).toBe(false); expect(bau(autopilotOrt("ap.geld")).haus.hinweise.join(" ")).toMatch(/Die Stufen bleiben, wie sie sind/);
  });
  it("la limite de la ligne est respectée ; sans mesure, rien n'est promis", () => {
    const z = { id: "x", art: "aktion", d: "ln", stufe: 2, grenze: 2, verlauf: { ausgefuehrt: 40, korrigiert: 0, fehler: 0, erlaubt: 4 } }; expect(aufstiegVon(z).art).toBe("ruhig"); expect(aufstiegVon({ ...z, grenze: 4, verlauf: null }).art).toBe("ungemessen");
  });
  it("les mêmes seuils que le serveur (zwilling_autonomie_verlauf)", () => {
    const srv = (a, k, f) => (a >= 30 && (k + f) * 20 <= a + k + f && f === 0 ? 4 : a >= 10 && (k + f) * 10 <= a + k + f ? 3 : 2);
    for (let a = 0; a <= 45; a += 1) for (let k = 0; k < 5; k += 1) for (let f = 0; f < 3; f += 1) { if (!(a + k + f)) continue;
      const v = { ausgefuehrt: a, korrigiert: k, fehler: f, erlaubt: srv(a, k, f) };
      for (const stufe of [2, 3]) { const x = aufstiegVon({ id: "x", art: "aktion", d: "ln", stufe, grenze: 4, verlauf: v }); if (x.art === "hoch") expect(x.bedingungen.every((b) => b.zustand === "ok"), `${a}/${k}/${f} ab ${stufe}`).toBe(true); if (v.erlaubt > stufe) expect(x.art).toBe("hoch"); } }
  });
  it("qui a changé le niveau en dernier : lu dans le journal du serveur", () => { const o = raum(bau(NETZ), "stufe").find((x) => x.id === "stufe:k_hoch4"); expect(o.fragen[2].antwort).toEqual(["10.12.2026: Stufe 2 → 3"]); });
});
void vor;
