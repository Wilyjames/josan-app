// PLANSPIEL · ÜBUNG AUF DER KOPIE DIESER MINUTE (planspiel:uebung_minute_1222). Monde de banc INVENTÉ (_echtWelt.js).
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { echtStand } from "../../../v2/anschluss/__tests__/_echtWelt.js";
import * as M from "../../../v2/ansicht/szenarienEcht/modell.js";
import { aufgabenAus, auswerten, richtig, MAX_PRUEFEN } from "../../lesen/uebung1222.js";
import { uebungAn, UEBUNG_SCHALTER, UEBUNG_BRAUCHT } from "../uebungMinute1222.js";
import { UebungMinute } from "../UebungMinute1222.jsx";
import { WennSimulation } from "../WennSimulation1221.jsx";

const H = "2026-12-15";
const Z = (x) => ({ wo: "Probe Nord", wann: "Mi 23.12.2026, 22–6 Uhr", stunden: 8, zustand: "nicht_moeglich", ersatz: null, umbau: null, fehlt: "1 × 100 SI", ...x });
const JA = Z({ ersatz: "Ersatz möglich: Person B", zustand: "bereit", fehlt: "" }), OFFEN = Z({ ersatz: "Ersatz möglich: Person C (Verfügbarkeit nicht erfasst)", zustand: "zu_bestaetigen", fehlt: "" });
const P = [{ schluessel: "k1", name: "Person A" }, { schluessel: "k2", name: "Person B" }, { schluessel: "k3", name: "Person C" }];

describe("la clé", () => {
  it("AN seulement avec les deux correctifs du moteur ; erreur : AUS", () => {
    expect(UEBUNG_SCHALTER).toBe("planspiel:uebung_minute_1222"); expect(uebungAn(() => true)).toBe(true); expect(uebungAn()).toBe(false);
    for (const aus of [UEBUNG_SCHALTER, ...UEBUNG_BRAUCHT]) expect(uebungAn((k) => k !== aus)).toBe(false);
    expect(uebungAn(() => { throw new Error("x"); })).toBe(false);
  });
  it("AUS : l'onglet d'hier ; AN : le bloc à la fin, rien d'autre ne change", () => {
    const r = (p) => renderToStaticMarkup(createElement(WennSimulation, { stand: echtStand(), heute: H, profil: "chefin", ...p }));
    const aus = r({ uebung: () => false }), an = r({ uebung: () => true });
    expect(aus).not.toMatch(/uebung/i); expect(r({})).toBe(aus); expect(an).toContain("Übung starten");
    expect(an.replace(/<div data-planspiel-uebung="">.*?<\/div>/s, "")).toBe(aus);
  });
});

describe("les cas et la réponse", () => {
  it("la réponse juste est celle du moteur", () => { expect([richtig(JA), richtig(OFFEN), richtig(Z())]).toEqual(["ja", "bestaetigen", "nein"]); });
  it("le plus d'heures d'abord ; un cas que le moteur ne calcule pas n'est pas posé", () => {
    const r = aufgabenAus(P, (k) => ({ k1: { zeilen: [Z()] }, k2: { zeilen: [JA, OFFEN], nichtGelesen: ["schulungen"] }, k3: { zeilen: [], fehler: "doppelt" } }[k]));
    expect(r.aufgaben.map((a) => [a.name, a.stunden])).toEqual([["Person B", 16], ["Person A", 8]]); expect(r.grund).toBe(null);
  });
  it("un jour passé n'est pas posé ; aujourd'hui, oui", () => {
    const f = (k) => ({ zeilen: k === "k1" ? [Z({ wann: "Mo 21.12.2026, 7–15 Uhr" })] : [Z({ wann: "Mo 21.12.2026, 7–15 Uhr" }), Z({ wann: "Di 22.12.2026, 20–4:30 Uhr" })] });
    const r = aufgabenAus(P.slice(0, 2), f, { heute: "2026-12-22" }); expect(r.aufgaben.map((a) => [a.name, a.zeilen.length, a.stunden])).toEqual([["Person B", 1, 8]]);
  });
  it("aucun cas : la raison est dite", () => {
    expect(aufgabenAus([], () => null).grund).toBe("In dieser Woche ist niemand eingeplant."); expect(aufgabenAus(P, () => ({ zeilen: [] })).grund).toMatch(/Kein Ausfall/);
    expect(aufgabenAus(P, () => ({ zeilen: [], fehler: "Im Plan ist jemand doppelt eingeteilt." })).grund).toMatch(/doppelt/); expect(aufgabenAus(P, () => { throw new Error("x"); }).aufgaben).toEqual([]);
    const n = vi.fn(() => null); aufgabenAus(Array.from({ length: 60 }, (_, i) => ({ schluessel: i, name: `P${i}` })), n); expect(n).toHaveBeenCalledTimes(MAX_PRUEFEN);
  });
  it("juste, faux, sans réponse — avec le pourquoi", () => {
    const r = auswerten({ zeilen: [JA, OFFEN, Z()] }, { 0: "ja", 1: "nein" });
    expect(r).toMatchObject({ richtig: 1, von: 3 }); expect(r.zeilen.map((z) => z.ok)).toEqual([true, false, false]);
    expect(r.zeilen[1]).toMatchObject({ deine: "Nein, niemand passt", gerechnet: "Ja, aber noch zu bestätigen" }); expect(r.zeilen[2]).toMatchObject({ deine: "keine Antwort", warum: "Es fehlt: 1 × 100 SI" });
  });
  it("le vrai moteur sur la semaine de banc : chaque cas posé redonne sa sortie ; l'état lu ressort identique", () => {
    const stand = echtStand(), vorher = JSON.stringify(stand), w = M.wocheLesen(stand, { heute: H, profil: "chefin" }), f = (k) => M.ausfall(w, k, { fenster: () => true });
    const r = aufgabenAus(M.personenDerWoche(w), f); expect(r.aufgaben.length || r.grund).toBeTruthy();
    for (const a of r.aufgaben) expect(a.zeilen).toEqual(f(a.schluessel).zeilen);
    expect(JSON.stringify(stand)).toBe(vorher);
  });
});

describe("l'écran", () => {
  const a = { schluessel: "k1", name: "Person A", zeilen: [JA, Z()], nichtGelesen: ["schulungen"], stunden: 16 }, u = { zeit: "22.12.2026, um 10:45 Uhr", aufgaben: [a, a], grund: null, nr: 0, antworten: {}, geloest: false };
  const html = (x) => renderToStaticMarkup(createElement(UebungMinute, { woche: null, personen: () => [], ausfall: () => null, merk: { uebung: { ...u, ...x } } }));
  it("le cas : trois réponses par Schicht ; comparer seulement quand tout est répondu ; la solution n'est pas dans la page", () => {
    const h = html({}); expect(h.match(/data-uebung-antwort=/g)).toHaveLength(6); expect(h).toMatch(/data-uebung="loesen" disabled=""/); expect(h).toContain("Kopie vom 22.12.2026, um 10:45 Uhr. Der echte Plan bleibt, wie er ist."); expect(h).not.toMatch(/Person B|Es fehlt/);
    expect(html({ antworten: { 0: "ja", 1: "ja" } })).not.toMatch(/disabled/);
  });
  it("la solution, le score, le cas suivant ; aucun identifiant", () => {
    const h = html({ antworten: { 0: "ja", 1: "ja" }, geloest: true }); expect(h).toContain("1 von 2 richtig"); expect(h).toContain("Nächster Fall"); expect(h).toContain("Nicht gelesen: schulungen"); expect(h).not.toMatch(/k1/);
    expect(html({ nr: 1, antworten: { 0: "ja", 1: "ja" }, geloest: true })).not.toContain("Nächster Fall"); expect(html({ aufgaben: [], grund: "In dieser Woche ist niemand eingeplant." })).toContain("niemand eingeplant");
  });
  it("la source : aucun <select>, aucun px, aucune écriture, rien de la V2", () => {
    for (const p of ["../UebungMinute1222.jsx", "../uebungMinute1222.js", "../../lesen/uebung1222.js"]) { const s = fs.readFileSync(new URL(p, import.meta.url), "utf8"); expect(s).not.toMatch(/<select|\dpx|supabase|\.rpc\(|localStorage|sessionStorage|from "[^"]*\/v2\//); }
  });
});
