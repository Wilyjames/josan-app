//  PLANSPIEL 1222 · MOTOR — M.9 (Autopilot) et les neuf moteurs de la tour. Données inventées.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { motorModell, motorZeilen } from "../modell.js";
import { MOTOREN } from "../motoren.js";
import { stadtGehen } from "../stadt.js";
import { MotorTeile } from "../MotorTafel.jsx";
import { MOTOR_ORTE } from "../ort.js";
import FICHE from "../../../../lesen/fiche.gen.json";
import { probe, JETZT, vor } from "./_probe.js";
const M = (mehr = {}, profil = "chefin") => motorModell({ ...probe(), ansichten: ["finanzen"], ...mehr }, { jetzt: JETZT, profil });
const KEYS = Object.fromEntries(MOTOREN.flatMap((m) => m.schluessel).map((k) => [k, "an"]));

describe("M.9 — l'Autopilot", () => {
  it("fait, pourquoi, résultat : seulement ce que le moteur a exécuté, 28 jours, sans paie ni nom", () => {
    const a = M().autopilot; expect(a.taten.map((t) => t.id)).toEqual(["netz:pt_000000000001", "auftrag:a4", "auftrag:a3", "netz:pt_2", "netz:pt_3"]);
    expect(a.taten[0]).toMatchObject({ warum: "Der Schritt war noch offen. Jemand hat vorher Ja gesagt.", ergebnisText: "Ausgeführt." }); expect(a.taten[1]).toMatchObject({ ergebnis: "fehler", warum: "Er durfte es selbst machen." });
    expect(a.satz).toBe("In 28 Tagen hat der Zwilling 2 Schritte selbst gemacht, 3 nach einem Ja, 1 davon nicht gelungen."); expect(a.wochen.reduce((n, w) => n + w.anzahl, 0)).toBe(5); expect(JSON.stringify(a)).not.toMatch(/GEHEIM|azkKorrektur/);
  });
  it("au-delà de 28 jours : rien ; rien lu : null, jamais zéro", () => {
    expect(M({ auftraege: [], netzVerlauf: { aktionen: [{ ...probe().netzVerlauf.aktionen[0], erledigt_am: vor(60 * 24 * 29) }] } }).autopilot.satz).toMatch(/nichts selbst gemacht/);
    const a = M({ auftraege: null, netzVerlauf: null, autonomie: null }).autopilot; expect([a.taten, a.wochen, a.vorschlaege, a.bereiche]).toEqual([null, null, null, null]); expect(a.satz).toMatch(/nicht gelesen/);
  });
  it("la montée proposée porte sa preuve ; argent et Lohn : jamais", () => {
    const a = M().autopilot; expect(a.vorschlaege).toEqual([{ id: "k2", titel: "Aktion k2", heute: "Er schlägt vor", dann: "Er fragt dich", beleg: "In 28 Tagen 12 Mal ausgeführt, 1 Mal korrigiert, 0 Fehler." }]);
    const z = probe().autonomie.zeilen[1]; expect(M({ autonomie: { zeilen: [{ ...z, d: "geld" }, { ...z, id: "x", m: "rechnung" }, { ...z, id: "y", m: "lohn" }] } }).autopilot.vorschlaege).toEqual([]);
  });
  it("les huit domaines réglables : leur mot, l'argent sans bouton", () => {
    const b = M({ autopilotStufen: { plan: 4, ln: 3, geld: 1, netz: 9 } }).autopilot.bereiche; expect(b.map((x) => x.id)).toEqual(["ap.plan", "ap.ln", "ap.res", "ap.terrain", "ap.komm", "ap.verw", "ap.netz", "ap.geld"]);
    expect(b[0]).toMatchObject({ name: "Planung", wort: "Er macht es, du kannst widersprechen" }); expect(b[6].wort).toBe("nicht gelesen"); expect(b[7].fest).toBe(true);
    const t = renderToStaticMarkup(h(MotorTeile, { ort: "zw.tuerme", teile: ["autopilot"], modell: M({ autopilotStufen: { plan: 4, geld: 1 } }) })); expect(t).toMatch(/data-bereich="ap.geld"(?:(?!<\/li>).)*Geld bleibt/); expect(t).not.toMatch(/data-bereich="ap.geld"(?:(?!<\/li>).)*<button/);
  });
});

describe("les cinq phrases de la ville", () => {
  it("un nombre lu chacune ; pas lu : dit, jamais 0 ; chaque lieu existe", () => {
    const z = motorZeilen(M()); expect(z.map((x) => x.id)).toEqual(["da", "getan", "vor", "einspruch", "voraus"]); expect(z.every((x) => Number.isInteger(x.zahl) && FICHE.elemente[x.ort])).toBe(true); expect(z[1].text).toBe("Vom Zwilling in 24 Stunden selbst gemacht: 3");
    expect(motorZeilen(motorModell({}, { jetzt: JETZT })).every((x) => x.zahl === null && /nicht gelesen$/.test(x.text))).toBe(true); expect(motorZeilen(null)).toEqual([]);
  });
});

describe("les neuf moteurs", () => {
  it("neuf, un nom simple chacun, un état et un bouton ; un lieu demandé existe dans la ville", () => {
    const z = M({ karte: KEYS }).motoren.zeilen; expect(z).toHaveLength(9); expect(z.every((x) => x.ziel && x.knopf && x.wort)).toBe(true); expect(MOTOR_ORTE["zw.tuerme"].slice(0, 2)).toEqual(["alarm", "motoren"]);
    for (const m of MOTOREN) { expect(m.name).not.toMatch(/Simulation|Propagation|Resilienz|Optimierung|Autopilot/); if (m.ziel.geh) expect(FICHE.elemente[m.ziel.geh], m.ziel.geh).toBeTruthy(); }
    expect(z.filter((x) => x.zustand === "laeuft").map((x) => x.id)).toEqual(["kommt", "gelernt", "selbst"]);
  });
  it("clé éteinte, carte non lue, autre profil : dit, sans bouton", () => {
    const je = (q, p) => Object.fromEntries(M(q, p).motoren.zeilen.map((x) => [x.id, x])); const aus = je({ karte: {} }); expect(aus.ziel).toMatchObject({ zustand: "aus", ziel: null }); expect(je({ karte: null }).ziel.zustand).toBe("ungelesen");
    expect(je({ karte: KEYS }, "teamleiter").kosten).toMatchObject({ zustand: "gesperrt", ziel: null }); expect(je({ karte: KEYS, ansichten: [] }).kosten.ziel).toBe(null);
  });
  it("« Folgen » : le compte de la propagation si elle est posée, jamais une simulation", () => {
    const g = (folgen, dossiers = null) => M({ karte: KEYS, folgen, dossiers }).motoren.zeilen.find((x) => x.id === "folgen").gerade; expect(g({ dossiers: [{}, {}] })).toBe("2 Ereignisse haben gerade Folgen."); expect(g({ dossiers: [{}], simuliert: true })).toBe("Noch keine Zahl: nicht gelesen."); expect(g(null, [])).toBe("Gerade ist kein Ablauf offen.");
  });
  it("zéro n'est pas « läuft »", () => { const z = M({ karte: KEYS, auftraege: [], netzVerlauf: { aktionen: [] } }).motoren.zeilen.find((x) => x.id === "selbst"); expect(z).toMatchObject({ zustand: "bereit", gerade: "In 28 Tagen noch nichts selbst gemacht." }); });
  it("une partie qui se charge est attendue, puis montrée", () => {
    const e = { scrollIntoView: vi.fn(), querySelector: () => null }; let n = 0; const wurzel = { querySelector: () => (++n > 2 ? e : null), querySelectorAll: () => [] };
    expect(stadtGehen({ geh: "rk.stoerung", dann: "x" }, { wurzel, seite: { innen: () => true }, uhr: (f) => f() })).toBe(true); expect(n).toBe(3); expect(e.scrollIntoView).toHaveBeenCalledTimes(1);
  });
  it("le bouton : par le pont de la ville ; une partie absente ne ment pas", () => {
    const klick = vi.fn(), wurzel = { querySelector: () => null, querySelectorAll: () => [{ textContent: "Zurück", click: () => { throw new Error("x"); } }, { textContent: " Stadt ", click: klick }] };
    const seite = { innen: vi.fn((id) => id !== "zu"), oeffne: vi.fn(), frage: vi.fn() }, o = { wurzel, seite };
    expect(stadtGehen({ geh: "ort.zeit" }, o)).toBe(true); expect(klick).not.toHaveBeenCalled(); expect(stadtGehen({ geh: "zu" }, o)).toBe(true); expect(seite.oeffne).toHaveBeenCalledWith("zu");
    expect(stadtGehen({ frage: "laeuft" }, o)).toBe(true); expect(seite.frage).toHaveBeenCalledWith("laeuft", true); expect(stadtGehen({ fiche: "ap.plan", reiter: "stellen" }, o)).toBe(true); expect(seite.oeffne).toHaveBeenLastCalledWith("ap.plan", "stellen"); expect(klick).toHaveBeenCalledTimes(3);
    expect(stadtGehen({ teil: ".x" }, o)).toBe(false); expect(stadtGehen({ geh: "x" }, { wurzel, seite: null })).toBe(false); expect(stadtGehen(null)).toBe(false);
  });
});
