//  PLANSPIEL 1222 · MOTOR — la phrase des moteurs sur demande (monde inventé), et la place de l'alarme. Rien n'est lu ni écrit.
import { describe, it, expect } from "vitest";
import { werteLesen, zielSatz, planSatz, haltSatz, gehtSatz, montagVon } from "../werte.js";
import { kopfOrdnen } from "../kopf.js";
import { motorModell } from "../modell.js";
import { welt4Wochen } from "../../../../../v2/ziel/__tests__/_welt4wochen.js";
import * as invers from "../../../konzeptInverseModell1221.js";
import * as krise from "../../../konzeptKriseModell1221.js";
import { probe, JETZT } from "./_probe.js";
const KARTE = { "planspiel:konzept_inverse_1221": "an", "planspiel:konzept_krise_1221": "an", "planspiel:machbarkeit_1221": "an", "fix:ersatz_echte_personen_1222": "an" };
const w = welt4Wochen({ wochen: 1 }), stand = { weeks: w.wochen, sd: w.stammdaten, verf: null }, jetzt = Date.parse(`${w.von}T09:00:00Z`);
const modul = (s) => ({ stand: async () => s, invers: async () => invers, krise: async () => krise });

describe("une phrase, un nombre, ou la raison", () => {
  it("sur le plan chargé : les nombres des moteurs de la ville, la copie intacte", async () => {
    const vorher = JSON.stringify(stand), app = { machbarkeit: { fuer: (m) => ({ stand: "ok", kurz: { gelesen: true, posten: 4, luecken: 1 }, m }) } };
    const r = await werteLesen(app, { karte: KARTE, profil: "chefin", jetzt, module: modul(stand) });
    const z = invers.zielSuchen(stand, { heute: w.von }), f = invers.fragilitaet(stand, { heute: w.von, profil: "chefin" });
    expect(r.ziel).toContain(`${z.varianten.length} Weg`); expect(r.halt).toBe(haltSatz(f)); expect(r.halt).toMatch(new RegExp(`von ${f.geprueft} Personen`));
    expect(r.plan).toMatch(/^Engste Nacht: \d{2}\.\d{2}\.\d{4}\./); expect(r.geht).toBe("Diese Woche sind 4 Posten offen. Sicher ohne passende Person: 1."); expect(r.um).toMatch(/^\d{2}:\d{2}$/);
    expect(JSON.stringify(stand)).toBe(vorher); expect(JSON.stringify(r)).not.toMatch(/€|nicht gelesen/);
  });
  it("plan absent : la raison, jamais zéro ; clé éteinte : rien n'est calculé", async () => {
    const r = await werteLesen(null, { karte: KARTE, jetzt, module: modul(null) }); for (const k of ["ziel", "halt", "plan", "geht"]) { expect(r[k]).toMatch(/Wochenplan ist in dieser Sitzung nicht geladen/); expect(r[k]).not.toMatch(/\d/); }
    const nie = () => { throw new Error("chargé"); }, aus = await werteLesen(null, { karte: {}, jetzt, module: { stand: async () => stand, invers: nie, krise: nie } }); expect([aus.ziel, aus.halt, aus.plan, aus.geht]).toEqual([undefined, undefined, undefined, undefined]);
  });
  it("sans la recherche de remplaçants réels : aucun compte faux, la raison", async () => {
    const r = await werteLesen(null, { karte: { ...KARTE, "fix:ersatz_echte_personen_1222": "aus" }, jetzt, module: modul(stand) }); expect(r.halt).toBe("Noch keine Zahl: Die Suche nach Ersatz unter den echten Personen ist noch ausgeschaltet."); expect(r.ziel).toMatch(/Weg/);
  });
  it("ce qui n'est pas jugé n'est jamais compté", () => {
    expect(planSatz({ gelesen: true, ausgang: { datum: "23.12.2026" }, plaene: [{ haelt: true }, { haelt: false }, { fehlt: true, haelt: null }] })).toBe("Engste Nacht: 23.12.2026. 1 von 2 Plänen hält dort eine Absage aus.");
    expect(planSatz({ gelesen: true, ausgang: { datum: null }, plaene: [] })).toMatch(/keine Nachtschicht/); expect(haltSatz({ gelesen: true, doppelt: ["GEHEIM"], zeilen: [], geprueft: 3 })).not.toMatch(/GEHEIM|\d/); expect(haltSatz({ gelesen: true, doppelt: [], zeilen: [], geprueft: 3 }, 2)).toMatch(/2 Mal jemand zur gleichen Zeit doppelt/);
    for (const f of [zielSatz, planSatz, haltSatz]) expect(f(null)).toMatch(/^Noch keine Zahl/); expect(gehtSatz({ stand: "keineWoche" })).toMatch(/nicht geladen/); expect(montagVon("2026-12-27")).toBe("2026-12-21");
  });
  it("la tour : chacun des neuf dit quelque chose ; avant le calcul, il le dit aussi", () => {
    const karte = Object.fromEntries(["planspiel:v2_zeit_ort_1221", "concept:v2_propagation_1216", "planspiel:konzept_lernen_1221", "zwilling:autopilot_1214"].map((k) => [k, "an"]));
    const M = (werte) => motorModell({ ...probe(), karte: { ...KARTE, ...karte }, ansichten: ["finanzen"], werte }, { jetzt: JETZT, profil: "chefin" }).motoren;
    const m = M({ ziel: "Z 1", geht: "G 2", plan: "P 3", halt: "H 4", kosten: "K", um: "10:05" }); expect(m.zeilen.map((z) => z.gerade).every(Boolean)).toBe(true); expect(m.zeilen.map((z) => z.gerade).join(" ")).not.toMatch(/sobald du ihn/); expect(m.quelle).toMatch(/10:05 Uhr/);
    expect(M(null).zeilen[0].gerade).toBe("Wird gerade gerechnet."); expect(M(null).quelle).toBe(null);
  });
});

describe("la place de l'alarme", () => {
  //  de petits faux éléments (pas de DOM ici) ; le vrai rendu : banc Chromium
  const E = (klasse = "", hoch = 0) => { const a = new Set(), v = {}, k = new Set(klasse.split(" ")); const e = { offsetHeight: hoch, parentNode: null, firstChild: null, eltern: null, classList: { contains: (x) => k.has(x), add: (x) => k.add(x), remove: (x) => k.delete(x) },
    insertBefore: (x) => { x.parentNode = e; }, toggleAttribute: (n, an) => { if (an) a.add(n); else a.delete(n); }, hasAttribute: (n) => a.has(n), style: { setProperty: (n, w) => { v[n] = w; }, removeProperty: (n) => { delete v[n]; }, getPropertyValue: (n) => v[n] || "" }, closest: () => e.eltern }; return e; };
  const bau = (hoch = 160) => { const tor = E("ps1215-tor"), platz = E("ps1215-platz"), stadt = E("pl pl-in-app"); platz.eltern = tor; return { el: E("", hoch), platz, stadt, tor }; };
  it("en haut, dans la ville en plein écran, puis de retour : une seule place à la fois", () => {
    const { el, platz, stadt, tor } = bau(), stil = () => ({ display: "contents" });
    expect(kopfOrdnen(el, platz, stadt, { stil })).toBe("oben"); expect(el.parentNode).toBe(platz); expect(tor.style.getPropertyValue("--pm-kopf-h")).toBe("10rem");
    stadt.classList.add("pl-voll"); expect(kopfOrdnen(el, platz, stadt, { stil })).toBe("voll"); expect(el.parentNode).toBe(stadt); expect(stadt.hasAttribute("data-pm-kopf")).toBe(true); expect(tor.hasAttribute("data-pm-kopf")).toBe(false);
    stadt.classList.remove("pl-voll"); expect(kopfOrdnen(el, platz, stadt, { stil })).toBe("oben"); expect(el.parentNode).toBe(platz); expect(stadt.hasAttribute("data-pm-kopf")).toBe(false);
  });
  it("sans grille : dans le flux ; rien à montrer : aucune place prise", () => {
    const { el, platz, stadt, tor } = bau(0); expect(kopfOrdnen(el, platz, stadt, { stil: () => ({ display: "block" }) })).toBe("fluss"); expect(kopfOrdnen(el, platz, stadt, { stil: () => ({ display: "contents" }) })).toBe("oben"); expect(tor.hasAttribute("data-pm-kopf")).toBe(false);
  });
});
