// S6-PLANEN lot 4 — le Prüfassistent : gestes, questions, annonce, mémoire. Le mois inventé _lohn.js passe par les VRAIES fonctions du Lohn.
import { describe, it, expect } from "vitest";
import { lohnZeilenAus, lohnAnomalien, pruefPunkte, pruefGruppen, beifahrerKopf } from "../../../lohn/pruefassistent.js";
import { monate, SD, abschlussWelt } from "./_lohn.js";
import { pruefAntwort, PRUEF_BEISPIELE, offeneSchichten, gesteFuer, relaisInhalt, vorschau, gedaechtnisOrte, ohneOffene } from "../pruefung.js";

const HEUTE = "2026-12-27", M = monate();
const lesen = (res, v = [], k = []) => { const zeilen = lohnZeilenAus({ res, vorschuesse: v, kraftstoff: k, statusMap: M.statusMap, sd: SD }); return { zeilen, punkte: pruefPunkte(lohnAnomalien(zeilen, null, HEUTE), res) }; };
const { offenIm } = abschlussWelt(), jetzt = lesen(M.res, M.vorschuesse, M.kraftstoff), vor = lesen(M.vormonate[0].res);
const welt = { ...jetzt, kopf: beifahrerKopf(jetzt.punkte), res: M.res, monat: "2026-12", sd: SD, offen: offenIm("2026-12"), vergangen: [{ monat: "2026-11", res: M.vormonate[0].res, offen: offenIm("2026-11"), ...vor }] };
welt.orte = gedaechtnisOrte([{ monat: "2026-12", zeilen: jetzt.zeilen, res: M.res, offen: welt.offen }, ...welt.vergangen]);
const F = (q) => pruefAntwort(q, welt), texte = (q) => F(q).zeilen.map((z) => z.text);

describe("questions", () => {
  it("chaque exemple montré est compris", () => { for (const b of PRUEF_BEISPIELE) expect(F(b), b).toBeTruthy(); expect(F("Guten Morgen")).toBeNull(); });
  it("ce qui bloque, le même compte que la phrase de tête", () => { const a = F("Was blockiert den Abschluss?"); expect(a.zeilen.map((z) => z.text)).toEqual(welt.kopf.punkte.map((p) => `${p.anzahl} × ${p.satz}`)); expect(a.zeilen.length).toBeGreaterThan(2); });
  it("une personne", () => { expect(F("Was blockiert Adel?").titel).toBe("Adel Muster: 2 Punkte"); expect(F("Was blockiert Muster?").auswahl).toEqual(["Adel Muster", "Ion Muster"]); });
  it("Ist et Bestätigung : la liste, puis la demande avec les seules Schichten de chacun", () => {
    expect(texte("Welche Ist-Zeiten fehlen?")).toEqual(["Adel Muster · 03.12.2026 · Hanau"]);
    const b = F("Erinnere an die Bestätigung"); expect(b.titel).toBe("2 Schichten nicht bestätigt (2 Personen)"); expect(b.bitte.personen.map((p) => [p.maId, p.schichten.length])).toEqual([["ma2", 1], ["ma4", 1]]);
    expect(F("Erinnere Malik an die Bestätigung").bitte.personen.map((p) => p.name)).toEqual(["Malik Beispiel"]);
  });
  it("non lu se dit, jamais « rien ne manque »", () => { const z = lohnZeilenAus({ res: M.res, statusMap: null, sd: SD }); expect(offeneSchichten(z, "bestaetigung")).toBeNull(); expect(pruefAntwort("Welche Schichten sind nicht bestätigt?", { ...welt, zeilen: z, offen: abschlussWelt({ gelesen: false }).offenIm("2026-12") }).titel).toMatch(/nicht gelesen/); });
  it("Ist sous le plan, heures sup d'un chantier, un jour, bureau", () => {
    expect(texte("Wer hat Ist unter Plan ohne Grund?")).toEqual(["Adel Muster · 05.12.2026 · Hanau: 8 h geplant, 6 h Ist"]);
    expect(F("Wie viele Überstunden hat das Team Hanau?").titel).toBe("2 Überstunden bei 32 Stunden"); expect(texte("Wie viele Überstunden hat das Team Hanau?")).toEqual(["Stefan Beispiel: 2 h"]);
    expect(texte("Zeig mir den 3.12. von Stefan")).toEqual(["Hanau: 08:00-16:30, 10 h"]); expect(F("Was unterscheidet die Büro-Abrechnung?").titel).toMatch(/getrennt/);
  });
  it("simulation : les Schichten en cause sortent de la somme, le taux absent est nommé", () => {
    const o = ohneOffene({ res: M.res, zeilen: jetzt.zeilen, punkte: jetzt.punkte }), tot = M.res.rows.reduce((s, r) => s + r.brutto, 0);
    expect(o).toMatchObject({ brutto: tot - 160, schichten: 1, personen: ["Adel Muster"], ohneSatz: 1 }); expect(texte("Simuliere den Abschluss ohne die offenen Punkte").join()).toMatch(/noch nicht berechenbar/);
  });
  it("un autre mois : comparé s'il est lu, sinon « d'abord l'afficher »", () => { expect(F("Was war im November anders?").titel).toBe("November 2026 → Dezember 2026"); expect(texte("Was war im Vormonat anders?").join()).not.toMatch(/Vorschuss|Kraftstoff/); expect(pruefAntwort("Was war im Vormonat anders?", { ...welt, heute: HEUTE }).hinweis).toMatch(/läuft noch/); expect(F("Was war im August anders?").titel).toMatch(/nicht gelesen/); expect(F("Prüfe den September").titel).toMatch(/zuerst oben September wählen/); });
  it("aucune réponse ne porte le montant d'une personne", () => { const alles = JSON.stringify([...PRUEF_BEISPIELE, "Was blockiert Malik?", "Erkläre mir die Zuschläge von Stefan"].map(F)); expect(alles).not.toMatch(/123|45 €|Beispiel[^"]*€|Muster[^"]*€/); });
});
describe("gestes, annonce, mémoire", () => {
  const G = (typ) => pruefGruppen(jetzt.punkte, "ursache").find((g) => g.key === typ);
  it("un geste par cause ; le relais ne va ni à soi ni à la personne, et ne porte aucun montant", () => {
    expect(gesteFuer(G("nicht_bestaetigt"), { zeilen: jetzt.zeilen, profil: "lohn" })).toMatchObject({ bitte: { art: "bestaetigung" }, relais: ["einsatzleiter"] });
    expect(gesteFuer(G("kraftstoff_abzug_offen"), { profil: "lohn" }).relais).toEqual(["kraftstoff"]); expect(gesteFuer(G("kraftstoff_abzug_offen"), { profil: "kraftstoff" }).relais).toEqual([]);
    expect(gesteFuer(G("ohne_stundensatz"), { profil: "lohn" }).satz).toMatchObject({ name: "Ion Muster", offen: 1, ziel: { view: "loehne" } });
    expect(JSON.stringify(relaisInhalt(G("kraftstoff_abzug_offen"), "2026-12"))).not.toMatch(/€|45/);
  });
  it("à partir du 25 seulement, mois ouvert seulement ; les Schichten à venir ne comptent pas", () => {
    const o = { monat: "2026-12", offen: welt.offen, ...jetzt };
    expect(vorschau({ ...o, heute: "2026-12-24" })).toBeNull(); expect(vorschau({ ...o, heute: "2027-01-02" })).toBeNull(); expect(vorschau({ ...o, heute: HEUTE, abschluss: { status: "geschlossen" } })).toBeNull();
    const v = vorschau({ ...o, heute: "2026-12-25", punkte: [...jetzt.punkte, { typ: "zukunft_gezaehlt", name: "X", schwere: "hoch" }] });
    expect(v).toMatchObject({ ende: "31.12.2026", unbestaetigt: 2 }); expect(v.blockiert.map((b) => b.typ)).not.toContain("zukunft_gezaehlt");
  });
  it("la mémoire des chantiers et des clients compte des mois ; un seul mois n'en fait pas une", () => {
    expect(gedaechtnisOrte([{ monat: "2026-12", zeilen: jetzt.zeilen, res: M.res }])).toBeNull();
    expect(welt.orte.liste.map((x) => [x.art, x.name, x.typ, x.monate.length, x.von])).toEqual(expect.arrayContaining([["baustelle", "Hanau", "stunden_ohne_durchfuehrung", 2, 2], ["kunde", "Beispielnetz", "nicht_bestaetigt", 2, 2]]));
  });
});
