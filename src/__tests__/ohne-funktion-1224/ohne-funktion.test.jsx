// ============================================================
//  24.12.2026 · UNE SCHICHT SANS PERSONNE ET SANS FONCTION EST UN POSTE OUVERT (ronde de la production, point 1).
//  ① la source (wochenVorschlag.js) la voit ; ② « Zu tun » la compte et la dit « Funktion fehlt », sans « vorschlagen » ;
//  ③ le brouillon ne la touche pas ; ④ la carte avant « Plan senden » et Josan ne disent jamais « der beste » à côté d'elle.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { offenePosten, schichtenOhneFunktion, zuTun, ZU_TUN } from "../../lib/planung/wochenVorschlag.js";
import { zuTunGruppieren } from "../../lib/planung/zuTunGruppen.js";
import { ohneFunktionSicht } from "../../modules/einsatzsteuerung/besterPlan/sicht.js";
import { BesterPlanZeile } from "../../modules/einsatzsteuerung/besterPlan/BesterPlanVorSenden.jsx";
import { besterPlanAntwortAus } from "../../modules/einsatzsteuerung/besterPlan/josan.js";
import { wochePruefen } from "../../modules/einsatzsteuerung/wochePruefen.js";
import { WochePruefenErgebnis } from "../../modules/einsatzsteuerung/components/WochePruefen.jsx";
import { machbarkeitJeKw } from "../../modules/zwillingRegler/q3/vorausO2.js";
import { abdeckungsLage } from "../../modules/zwillingRegler/q3/abdeckung.js";
import { engagementQuellen } from "../../modules/planspiel1215/host/engagement1221.js";

const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const zelle = (funktion = "", name = "") => ({ funktion, gemeldet: name, abgerechnet: name });
// lundi 21.12.2026 (un titre sur un jour en fait un jour actif : il n'est posé que là) ; Kasten 0 : jeudi, une ligne avec fonction sans nom (poste ouvert d'hier) ; Kasten 1 : vendredi, des lignes vides ; Kasten 2 : samedi, aucune ligne ;
// Kasten 3 : dimanche, quelqu'un est là sans fonction (pas un trou) ; Kasten 4 : samedi storniert (pas une Schicht)
const week = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [
  { titles: tage((d) => (d === 3 ? "Ort Eins" : "")), days: tage((d) => (d === 3 ? { uhrzeit: "07:00-15:00" } : {})), pers: [{ perDay: tage((d) => (d === 3 ? zelle("200 HELFER") : zelle())) }] },
  { titles: tage((d) => (d === 4 ? "Ort Zwei" : "")), days: tage((d) => (d === 4 ? { uhrzeit: "14:00-22:30" } : {})), pers: [{ perDay: tage(() => zelle()) }, { perDay: tage(() => zelle()) }] },
  { titles: tage((d) => (d === 5 ? "Ort Drei" : "")), days: tage((d) => (d === 5 ? { uhrzeit: "20:00-06:00" } : {})), pers: [] },
  { titles: tage((d) => (d === 6 ? "Ort Vier" : "")), days: tage((d) => (d === 6 ? { uhrzeit: "06:00-14:30" } : {})), pers: [{ perDay: tage((d) => (d === 6 ? zelle("", "Ida Beispiel") : zelle())) }] },
  { titles: tage((d) => (d === 5 ? "Ort Fünf" : "")), days: tage((d) => (d === 5 ? { uhrzeit: "06:00-14:30", status: "Storniert" } : {})), pers: [] },
] };

describe("Schicht ohne Person und ohne Funktion · die Quelle", () => {
  it("① zwei Schichten, mit Tag, Ort und Uhrzeit; wer da ist oder storniert, zählt nicht", () => {
    const l = schichtenOhneFunktion(week);
    expect(l.map((p) => [p.bi, p.d, p.datum, p.baustelle, p.uhrzeit, p.funktion, p.ohneFunktion])).toEqual([[1, 4, "2026-12-25", "Ort Zwei", "14:00-22:30", "", true], [2, 5, "2026-12-26", "Ort Drei", "20:00-06:00", "", true]]);
    expect(schichtenOhneFunktion(week, { tage: [5] }).map((p) => p.bi)).toEqual([2]);
    expect(schichtenOhneFunktion(week, { kaesten: [0, 1] }).map((p) => p.bi)).toEqual([1]);
    expect(schichtenOhneFunktion(null)).toEqual([]);
  });
  it("③ der Entwurf sieht sie nicht (ohne Funktion kann er niemanden vorschlagen); mit der Option stehen sie in der Reihe", () => {
    expect(offenePosten(week).map((p) => [p.bi, p.d, p.funktion])).toEqual([[0, 3, "200 HELFER"]]);
    expect(offenePosten(week, { ohneFunktion: true }).map((p) => [p.bi, p.d, !!p.ohneFunktion])).toEqual([[0, 3, false], [1, 4, true], [2, 5, true]]);
  });
  it("② « Zu tun » zählt 3 offene Posten; die Gruppe sagt « Funktion fehlt », nicht eine Funktion « — »", () => {
    const z = zuTun({ week });
    expect(z.zahl.offen).toBe(3);
    const g = zuTunGruppieren(z.punkte, { offenArt: ZU_TUN.OFFEN });
    expect(g.offen).toBe(3);
    expect(g.tage.map((t) => [t.d, t.offen, t.zeilen.map((x) => [x.bi, x.anzahl, x.ohneFunktion || 0, x.funktionen.length])])).toEqual([[3, 1, [[0, 1, 0, 1]]], [4, 1, [[1, 1, 1, 0]]], [5, 1, [[2, 1, 1, 0]]]]);
  });
});

describe("Schicht ohne Person und ohne Funktion · die Karte und Josan", () => {
  const ohne = ohneFunktionSicht(schichtenOhneFunktion(week), { heute: "2026-12-24" });
  it("④ die Worte: ab heute, mit Tag, Uhrzeit und Ort; Vergangenes zählt nicht", () => {
    expect(ohne).toEqual({ zahl: 2, satz: "2 Schichten haben ab heute niemanden und keine Funktion. Erst die Funktion eintragen, dann kann die App sie besetzen.", zeilen: ["Fr 25.12. · 14:00-22:30 · Ort Zwei", "Sa 26.12. · 20:00-06:00 · Ort Drei"] });
    expect(ohneFunktionSicht(schichtenOhneFunktion(week), { heute: "2026-12-26" }).satz).toMatch(/^1 Schicht hat ab heute/);
    expect(ohneFunktionSicht(schichtenOhneFunktion(week), { heute: "2026-12-27" })).toBeNull();
  });
  it("④ die Karte sagt nie « der beste », wenn solche Schichten da sind; neben einem besseren Plan sagt sie « nicht mitgerechnet »", () => {
    const bester = renderToStaticMarkup(h(BesterPlanZeile, { sicht: { art: "bester", satz: "Dein Plan ist der beste, der heute geht." }, ohne }));
    expect(bester).toContain('data-art="ohne"'); expect(bester).not.toContain("der beste"); expect(bester).toContain("Funktion fehlt"); expect(bester).toContain("Fr 25.12. · 14:00-22:30 · Ort Zwei");
    expect(renderToStaticMarkup(h(BesterPlanZeile, { sicht: null, ohne }))).toContain('data-art="ohne"');
    expect(renderToStaticMarkup(h(BesterPlanZeile, { sicht: { art: "bester", satz: "Dein Plan ist der beste, der heute geht." } }))).toContain("der beste");
    const besser = renderToStaticMarkup(h(BesterPlanZeile, { sicht: { art: "besser", zahl: "+8 Std.", titel: "1 Person springt ein", zeilen: [], klaeren: [] }, ohne }));
    expect(besser).toContain("Nicht mitgerechnet: 2 Schichten ohne Person und ohne Funktion.");
  });
  it("④ Josan: dieselben Worte, und der Weg zum Wochenplan", () => {
    const stand = { weeks: [week], sd: { mitarbeiter: [] }, fuhrpark: { fahrzeuge: [] } }, jetzt = Date.parse("2026-12-24T10:00:00Z");
    const f = besterPlanAntwortAus({ V: { gelesen: true, lage: { danach: { minutenOffen: 480 } }, optionen: [] }, stand }, { jetzt });
    expect(f.saetze[0].text).toBe("Funktion fehlt: 2 Schichten ohne Person und ohne Funktion.");
    expect(f.saetze.filter((x) => x.block === "bester_plan_funktion").map((x) => x.text)).toEqual([ohne.satz, ...ohne.zeilen]);
    expect(JSON.stringify(f.saetze)).not.toMatch(/schon der beste/);
    expect(f.gesten.map((g) => g.text)).toEqual(["Funktion im Wochenplan eintragen"]);
  });
});


describe("Schicht ohne Person und ohne Funktion · die Motoren", () => {
  const sd = { mitarbeiter: [] };
  it("⑤ « Diese Woche prüfen »: die Schichten stehen neben dem Urteil, nie « kein Posten offen »", () => {
    const r = wochePruefen({ week, weeks: [week], sd });
    expect(r.gelesen).toBe(true);
    expect(r.ohneFunktion).toEqual([{ block: 1, baustelle: "Ort Zwei", iso: "2026-12-25", tag: 4, uhrzeit: "14:00-22:30" }, { block: 2, baustelle: "Ort Drei", iso: "2026-12-26", tag: 5, uhrzeit: "20:00-06:00" }]);
    const leer = renderToStaticMarkup(h(WochePruefenErgebnis, { ergebnis: { gelesen: true, zeilen: [], posten: 0, luecken: 0, ohneFunktion: r.ohneFunktion } }));
    expect(leer).toContain("zwilling.woche.ohne-funktion"); expect(leer).toContain("Schichten ohne Person und ohne Funktion"); expect(leer).not.toContain("kein Posten offen");
    expect(renderToStaticMarkup(h(WochePruefenErgebnis, { ergebnis: { gelesen: true, zeilen: [], posten: 0, luecken: 0, ohneFunktion: [] } }))).toContain("kein Posten offen");
  });
  it("⑥ die Vorschau je KW ist nicht grün, wenn solche Schichten da sind", () => {
    const pruefen = () => ({ gelesen: true, posten: 0, luecken: 0, zeilen: [], ohneFunktion: [{}, {}] });
    const m = machbarkeitJeKw({ wochen: [week], q: {}, pruefen });
    expect(m.wochen[0].ton).toBe("warn"); expect(m.wochen[0].ohneFunktion).toBe(2);
    expect(machbarkeitJeKw({ wochen: [week], q: {}, pruefen: () => ({ gelesen: true, posten: 0, luecken: 0, zeilen: [] }) }).wochen[0].ton).toBe("ok");
  });
  it("⑦ Abdeckung und Planspiel zählen sie als offene Posten", () => {
    expect(abdeckungsLage(null, { week }).offen).toBe(3);
    const q = engagementQuellen({ weeks: [week] }, "2026-12-24", { kette: () => ({ einsaetze: [], kette: null, kw: null, fenster: { montag: "2026-12-21", vorschau: true } }), einsaetze: () => [], echt: () => false });
    const offen = q.schichten.filter((s) => !s.besetzt).map((s) => [s.baustelle, s.funktion, s.stunden]);
    expect(offen).toContainEqual(["Ort Zwei", "", 8.5]); expect(offen).toContainEqual(["Ort Drei", "", 10]);
  });
});
