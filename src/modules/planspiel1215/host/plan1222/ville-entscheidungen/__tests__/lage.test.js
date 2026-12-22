// K10 · « Die Lage wiederherstellen » : options sur la semaine entière, certitude, dernier instant, coût de l'attente.
import { describe, it, expect, vi } from "vitest";
import { stand, gelesen, PERSONEN } from "./_woche.js";
import { dienstModell } from "../dienst.js";
import { weltMitNachweis, basisRechnen } from "../auftrag.js";
import { lageVorbereiten, mitAusfall } from "../lage.js";
import { lageGang } from "../lageGang.js";
import { lageBlock } from "../malenLage.js";

const KANN = { "100 SI": [0, 1], "150 SA": [2, 3] };
const NORD = ["Nord", 1, "07:00-15:00", [["100 SI", 0], ["150 SA", 2]]], ID = (i) => PERSONEN[i].id;
function lage(s, person, o = {}) {
  const h = { ...gelesen(s), ...o }, m = dienstModell(h.w, h.verdikte, h), welt = weltMitNachweis(h.w.l.welt), basis = basisRechnen(welt), z = m.zeilen.find((x) => x.baustelle === (o.ort || "Nord"));
  const f = lageVorbereiten(h, m, { einsatz: z.id, person: ID(person), rest: !!o.rest }, { welt, basis }); return { f, O: f.ok ? f.rechnen.map((r) => r()).filter(Boolean) : [], h, m };
}
describe("les options", () => {
  it("un remplaçant libre tient l'équipe entière ; la personne absente n'y est plus", () => {
    const { f, O } = lage(stand([NORD], KANN), 0), o = O.find((x) => x.art === "ersatz");
    expect(f.titel).toBe("Alba Probe fällt aus"); expect(o.titel).toBe("Ersatz einteilen: Bruno Probe"); expect(o.stufe).toBe("bereit"); expect(o.gehaltenText).toBe("16 Std. von 16 Std. gehalten");
    expect(o.posten.map((p) => p.wer).sort()).toEqual(["Bruno Probe", "Cleo Probe"]); for (const x of O) expect(x.posten.some((p) => p.id === ID(0))).toBe(false);
    expect(f.warten).toContain("das ganze Team mit 16 Std."); expect(f.bis).toContain("Anfahrt ist nicht eingerechnet");
  });
  it("le seul remplaçant travaille ailleurs à la même heure : il n'est pas compté deux fois, le renfort et le report restent sous condition", () => {
    const { O } = lage(stand([NORD, ["West", 1, "07:00-15:00", [["100 SI", 1], ["150 SA", 3]]]], KANN), 0), art = (a) => O.find((x) => x.art === a);
    expect(art("ersatz").zustand).toBe("nicht_moeglich"); expect(art("ersatz").stufe).toBe("unvereinbar"); expect(art("ersatz").gewissheit.satz).toContain("Es fehlt: 100 SI"); expect(art("anderer")).toBeUndefined();
    expect(art("verstaerkung").stufe).toBe("bedingt"); expect(art("verstaerkung").posten.map((p) => p.wer)).toContain("Verstärkung von außen"); expect(art("verstaerkung").bedingungen[0]).toContain("gültigem Nachweis für 100 SI");
    expect(art("termin").titel).toBe("Termin verschieben auf Mi 23.12.2026"); expect(art("termin").bedingungen[0]).toContain("Kunde"); expect(art("termin").stufe).toBe("bedingt");
  });
  it("reste de la semaine : tous ses Einsätze ensemble", () => {
    const { f, O } = lage(stand([NORD, ["Süd", 3, "07:00-15:00", [["100 SI", 0], ["150 SA", 2]]]], KANN), 0, { rest: true });
    expect(f.einsaetze).toHaveLength(2); expect(f.warten).toContain("2 ganze Teams mit zusammen 32 Std."); expect(O).toHaveLength(1); expect(O[0].gehalten).toBe(2);
  });
  it("reste de la semaine : le service déjà commencé n'empêche pas de sauver le suivant", () => {
    const s = stand([NORD, ["Süd", 3, "07:00-15:00", [["100 SI", 0], ["150 SA", 2]]]], KANN), h = gelesen(s), von = dienstModell(h.w, h.verdikte, h).zeilen.find((z) => z.baustelle === "Nord").von;
    const { f, O } = lage(s, 0, { rest: true, jetzt: von + 60 }); expect(f.abgelaufen).toBe(false); expect(f.einsaetze).toHaveLength(1); expect(f.einsaetze[0]).toContain("Süd"); expect(O[0].stufe).toBe("bereit");
  });
  it("service commencé : l'option n'est plus utile ; personne absente du plan : refus", () => {
    const s = stand([NORD], KANN), h = gelesen(s), von = dienstModell(h.w, h.verdikte, h).zeilen[0].von;
    expect(lage(s, 0, { jetzt: von + 60 }).f.abgelaufen).toBe(true); expect(lage(s, 4).f.ok).toBe(false);
  });
  it("un véhicule qui manque déjà est nommé : un remplaçant seul ne suffit pas", () => {
    const h = gelesen(stand([NORD], KANN)), m = dienstModell(h.w, h.verdikte, h), w0 = weltMitNachweis(h.w.l.welt), welt = { ...w0, engagements: w0.engagements.map((e) => ({ ...e, fahrzeug: {} })), fahrzeug: { fahrzeuge: [], belegt: [], quellen: {} } };
    const f = lageVorbereiten(h, m, { einsatz: m.zeilen[0].id, person: ID(0) }, { welt, basis: basisRechnen(welt) }), o = f.rechnen[0]();
    expect(f.vorher).toMatch(/^Schon ohne diesen Ausfall fehlt hier: Fahrzeug/); expect(o.zustand).toBe("nicht_moeglich"); expect(o.gehaltenText).toContain("Personen komplett"); expect(o.gewissheit.satz).toContain("Es fehlt: Fahrzeug");
  });
  it("le véhicule de la personne tombée passe à l'équipe : dit comme condition", () => {
    const h = gelesen(stand([NORD], KANN)), m = dienstModell(h.w, h.verdikte, h), w0 = weltMitNachweis(h.w.l.welt), z = m.zeilen[0], tag = { ...z.segment, von: z.segment.von - 600, bis: z.segment.bis + 600 };
    const welt = { ...w0, engagements: w0.engagements.map((e) => ({ ...e, fahrzeug: { fahrer: [{ personId: ID(0), fuehrerschein: "gueltig" }] } })), fahrzeug: { fahrzeuge: [{ id: "f1", typ: "fahrzeug", verfuegbar: [tag], eigenschaften: { sitze: 5 } }], belegt: [{ ressourceId: "f1", engagementId: "zuordnung", personId: ID(0), segment: tag }], quellen: {} } };
    const f = lageVorbereiten(h, m, { einsatz: z.id, person: ID(0) }, { welt, basis: basisRechnen(welt) }), o = f.rechnen[0]();
    expect(f.vorher).toBe(""); expect(o.zustand).toBe("zu_bestaetigen"); expect(o.stufe).toBe("bedingt"); expect(o.bedingungen[0]).toBe("Fahrzeug von Alba Probe an das Team übergeben, Führerschein der neuen Person prüfen");
    expect(mitAusfall(welt, ID(0), [z]).fahrzeug.belegt.map((b) => [b.personId || null, b.segment.bis - b.segment.von])).toEqual([[ID(0), 600], [null, 480], [ID(0), 600]]);
  });
  it("mitAusfall travaille sur une copie", () => { const h = gelesen(stand([NORD], KANN)), avant = JSON.stringify(h.w.l.welt); mitAusfall(h.w.l.welt, ID(0), dienstModell(h.w, h.verdikte, h).zeilen); expect(JSON.stringify(h.w.l.welt)).toBe(avant); });
});
describe("le déroulé", () => {
  it("jour, Einsatz, personne, puis une option par tour ; aucun identifiant dans la page", () => {
    const h = gelesen(stand([NORD], KANN)), s = { ...h, dienst: dienstModell(h.w, h.verdikte, h) }, L = [], neu = vi.fn(), g = lageGang({ spaeter: (f) => L.push(f), neu });
    expect(lageBlock(g.sicht(s), new Set())).toContain("Wähle, wer ausfällt"); g.tat(["einsatz", "0"]); expect(lageBlock(g.sicht(s), new Set())).toContain("Alba Probe"); g.tat(["person", "0"]); expect(L).toHaveLength(1);
    while (L.length) L.shift()(); const html = lageBlock(g.sicht(s), new Set()); expect(html).toContain("Was noch geht"); expect(html).toContain("Niemand ist umgeplant"); expect(html).not.toMatch(/undefined|NaN|\[object|probe-ma/);
    g.tat(["rest", "1"]); g.tat(["tag", "2026-12-22"]); while (L.length) L.shift()(); expect(g.A.fall).toBeNull(); expect(g.A.optionen).toEqual([]);
  });
});
