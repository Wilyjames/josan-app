//  PLANSPIEL 1222 · MOTOR — l'écart suivi jusqu'à la mesure, les quatre règles d'un objectif, les organes et leurs traits. Données inventées.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { kreisModell } from "../kreis.js";
import { motorModell } from "../modell.js";
import { MotorTeile } from "../MotorTafel.jsx";
import { ORGANE } from "../organe.js";
import { probeStand, PROBE_ZEIT } from "../../stunde/_probe.js";
import { probe, JETZT } from "./_probe.js";
const F = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const T = Date.parse(PROBE_ZEIT) + 3600000, leer = { gelesen: true, da: [], laeuft: [], voraus: [] };
const fall = (o = {}) => ({ id: "x", titel: "Posten ohne Person", platz: { id: "g3" }, verantwortlich: ["Einsatzleitung"], schirm: { pfad: "/plan", name: "Wochenplan" }, ...o });
const glied = (nr, { stoer = leer, ziele = null, jetzt = T, um = (g) => g } = {}) => { const s = probeStand(); um(s.glieder[nr - 1]); return kreisModell({ stunde: s, stoerungen: stoer, ziele }, { jetzt }).zeilen[nr - 1]; };
const ziel = (warum, ja = true) => [{ id: "soll.glied.3", darf: { ja }, empfohlen: { text: "98 %", warum } }];

describe("gemessen → Ziel → Regel → Schritt → Kontrolle", () => {
  it("les sept maillons, avec les nombres de l'état commun, leur source et leur heure", () => {
    const s = probeStand(), k = kreisModell({ stunde: s, stoerungen: { ...leer, da: [fall()] } }, { jetzt: T }); expect(k.zeilen.map((z) => z.id)).toEqual(["g1", "g2", "g3", "g4", "g5", "g6", "g7"]);
    const z = k.zeilen[2], m = s.glieder[2].messung; expect(z.schritte.map((x) => x.id)).toEqual(["gemessen", "ziel", "regel", "schritt", "kontrolle"]);
    expect(z.schritte[0].text).toContain(`${F.format(m.ist)} Std.`); expect(z.schritte[0].quelle).toBe("Bestätigungen, 22.12.2026, 06:40 Uhr"); expect(z.schritte[1].text).toContain(`es fehlen ${F.format(m.abstandStunden)} Std.`);
    expect(z.schritte[3]).toMatchObject({ text: "Zuerst die Ursache lösen: Person in Regel. Danach: Posten ohne Person.", schirm: { pfad: "/plan" } }); expect(k.zeilen[3].schritte.at(-1).text).toMatch(/meist nach 14 Std\./); expect(z.schritte.at(-1).text).toMatch(/nicht gemessen/);
  });
  it("estimé : trait à part ; pas lu : jamais un nombre, jamais « erreicht »", () => {
    expect(glied(5).schritte[0]).toMatchObject({ linie: "gestrichelt" }); expect(glied(5).schritte[0].text).toMatch(/geschätzt/);
    const b = glied(7); expect(b).toMatchObject({ kurz: "nicht gelesen", ton: "ungelesen" }); expect(b.schritte[1].text).not.toMatch(/erreicht/); expect(b.schritte[0].linie).toBe("gepunktet");
    expect(kreisModell({}, { jetzt: T })).toMatchObject({ gelesen: false, zeilen: null }); expect(kreisModell({ stunde: { ...probeStand(), wirdGelesen: ["Wochenplan"] } }).satz).toBe("Wird gelesen: Wochenplan.");
    expect(glied(3, { stoer: { ...leer, voraus: [fall({ wann: "in 2 Tagen" })] } }).schritte.find((x) => x.id === "voraus")).toMatchObject({ linie: "gepunktet", quelle: "in 2 Tagen" });
  });
});
describe("dire vrai", () => {
  it("des heures encore en route : jamais « erreicht », jamais vert", () => {
    const z = glied(6, { um: (g) => { Object.assign(g.messung, { soll: 74.3, ist: 45, abstandStunden: 0 }); } }); expect(z.ton).toBe("wartet"); expect(z.schritte[1].text).toBe("74,3 Std., 29,3 Std. sind noch unterwegs.");
    expect(glied(4, { um: (g) => { Object.assign(g.messung, { soll: 74.3, ist: 74.3, abstandStunden: 0 }); } })).toMatchObject({ ton: "gut" });
  });
  it("la cause du goulot est dans une condition : le geste y mène", () => {
    const s = probeStand(); s.engpass = { ...s.engpass, nr: 3, ursachen: [{ regel: "fahrzeug_bedarf", text: "Fahrzeug benötigt", profil: "fuhrpark", stunden: 5 }] }; const z = kreisModell({ stunde: s, stoerungen: leer }, { jetzt: T }).zeilen[2];
    expect(z.schritte.find((x) => x.id === "schritt")).toMatchObject({ text: "Zuerst die Ursache lösen: Fahrzeug und Fahrer.", ort: { geh: "bed.fahrzeug" }, schirm: null }); expect(z.anpassen.text).toBe("Das Ziel bleibt. Erst den Schritt oben erledigen.");
  });
});
describe("un nouvel objectif : les quatre règles", () => {
  const vier = "Das Ziel wurde vier Wochen in Folge gehalten. Es darf etwas höher sein.";
  it("mesure trop vieille, sans heure ou estimée : pas d'objectif", () => {
    expect(glied(3, { ziele: ziel(vier), jetzt: T + 25 * 3600000 }).anpassen.text).toMatch(/älter als 24 Stunden/); expect(glied(3, { ziele: ziel(vier), um: (g) => { g.messung.istZeit = null; } }).anpassen.art).toBe("nein"); expect(glied(5).anpassen.text).toMatch(/nur geschätzt/);
  });
  it("un geste court déjà : attendre la mesure, pas de relance", () => { expect(glied(3, { stoer: { ...leer, laeuft: [fall()] }, ziele: ziel(vier) }).anpassen).toMatchObject({ art: "warten", text: "Warten: 1 Ablauf läuft hier schon. Erst messen, dann neu anstoßen." }); });
  it("quatre semaines tenues : proposé avec sa preuve ; jamais atteint : la cause ; valeur dérivée : rien", () => {
    expect(glied(3, { ziele: ziel(vier) }).anpassen).toMatchObject({ art: "vorschlag", darf: true }); expect(glied(3, { ziele: ziel("Das heutige Ziel wurde noch nie erreicht. Dieser Wert wurde schon gehalten.", false) }).anpassen).toMatchObject({ art: "vorschlag", darf: false });
    expect(glied(3, { ziele: ziel("Abgeleitet. Mit „Übernehmen“ gilt er als dein Ziel.") }).anpassen).toMatchObject({ art: "bleibt" });
    const k = readFileSync(new URL("../../regler/katalog.js", import.meta.url), "utf8"); expect(k).toContain("vier Wochen in Folge gehalten"); expect(k).toContain("noch nie erreicht");   // les mots que kreis.js reconnaît
  });
  it("Lohn : montré, jamais proposé", () => { const z = glied(6, { stoer: { ...leer, da: [fall({ platz: { id: "g6" } })] }, ziele: [{ ...ziel(vier)[0], id: "soll.glied.6" }] }); expect(z.anpassen.art).toBe("mensch"); expect(z.schritte.find((x) => x.id === "schritt").schirm).toBe(null); });
});
describe("à l'écran", () => {
  const M = (mehr = {}) => motorModell({ ...probe(), ansichten: ["ln", "plan"], stunde: probeStand(), ...mehr }, { jetzt: JETZT, profil: "chefin" }), html = (m, ort, teile) => renderToStaticMarkup(h(MotorTeile, { modell: m, ort, teile }));
  it("le maillon qui freine d'abord, la légende, aucun montant", () => { const t = html(M(), "zw.tuerme", ["kreis"]); expect(t).toContain('data-kreis="g3"'); for (const w of ["gemessen", "geschätzt", "Legende"]) expect(t).toContain(w); expect(t).not.toMatch(/€|undefined|NaN|<select/); });
  it("les sept organes : entrée, sortie, et un trait qui dit la vérité", () => {
    const o = M().organe.organe; expect(o).toHaveLength(7); expect(ORGANE.every((x) => x.ein && x.aus)).toBe(true); expect(o.every((x) => ["aktiv", "unvollstaendig"].includes(x.weg))).toBe(true);
    for (const x of o) if (x.weg === "aktiv") expect(x.bausteine.some((b) => b.an === false || ["teilweise", "allein"].includes(b.verbindung))).toBe(false); expect(M({ elemente: null }).organe.organe[0].weg).toBe("ungelesen");
    expect(html(M(), "zw.tuerme", ["organe"])).toContain("Anschluss unvollständig"); expect(html(M(), "org.sinne", ["organ"])).toMatch(/Bekommt.*Gibt weiter/);
  });
  it("un assistant là où il aide ; pas de lien vers un écran fermé au profil", () => { expect(html(M(), "g5", ["platz"])).toMatch(/Assistenten, die hier helfen[\s\S]*LN-Prüfscore/); expect(html(M(), "g2", ["platz"])).toContain("Planungsassistent"); expect(M({ ansichten: [] }).assistenten.every((a) => a.link === null)).toBe(true); });
});
