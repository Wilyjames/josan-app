// C2-PS-INNEN-W2 · 22.12.2026 — banc du modèle « Kraftstoff » (données inventées).
import { describe, it, expect } from "vitest";
import { modell, MAHN_TAGE } from "../kraftstoff.js";
import { belegFehlt, belegFehltSeitTagen, MAHN_STUFEN } from "../../../../../../kraftstoff/logic.js";
import { haeltVertrag, reineQuelle, finde, gesten } from "./_vertragW2.js";

const HEUTE = "2026-12-22", JETZT = new Date("2026-12-22T11:00:00Z");
const O = { heute: HEUTE, rechte: ["fuel"], profil: "kraftstoff" };
const an = (id, status, x = {}) => ({ id, maId: "m1", name: "Anna Muster", status, fahrzeugId: "f1", kmBerechnet: 120, betragVorschlag: 30, createdAt: "2026-12-20T08:00:00Z", schichtInfo: { datum: "2026-12-21", baustelle: "BS Nord" }, bearbeitungNotiz: "geheim", ...x });
const tx = (tage, betrag = 30) => ({ transaktion: { id: "t", betrag, gesendetAm: new Date(JETZT - tage * 86400000).toISOString() }, betragFreigegeben: betrag });
const Q = (anfragen, x = {}, q = {}) => ({
  leitstand: { anfragen, rueckzahlungen: [], belegverluste: [], tankbelegPapierkorb: [], lohnabzuege: [{ id: "GEHEIM" }], ...x },
  fahrzeuge: [{ id: "f1", kennzeichen: "KS-XX 1", tuevBis: "2027-05-01" }, { id: "f2", kennzeichen: "KS-XX 2", tuevBis: "2026-12-20" }],
  schichten: [{ ma: "m1", datum: "2026-12-21", baustelle: "bs1", von: "07:00", bis: "15:00" }], baustellen: [{ id: "bs1", name: "BS Nord" }],
  mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }], ...q,
});
const m = (l, x, q, o) => { const r = modell({ gelesen: Q(l, x, q), ...O, ...o }); haeltVertrag(r); return r; };
const eine = (status, x, l, q) => finde(m([an("a", status, x)], l, q), "anfrage:a");

describe("Kraftstoff — le chemin d'une Anfrage", () => {
  it("une demande attend une décision : heures, conditions, gestes de la décision", () => {
    const o = eine("eingereicht", { schichtInfo: { datum: "2026-12-23", baustelle: "BS Nord" } }, {}, { schichten: [{ ma: "m1", datum: "2026-12-23", baustelle: "bs1", von: "07:00", bis: "15:00" }] });
    reineQuelle("kraftstoff.js");
    expect(o).toMatchObject({ stufe: "angefragt", art: "antrag", zustand: "offen", frist: "23.12.2026", stunden: 8, grund: "Wartet seit 2 Tagen auf die Entscheidung." });
    expect(gesten(o)).toEqual(["kraftstoff.annehmen", "kraftstoff.ablehnen"]);
    expect(o.fuenf.geplant).toBe("Fahrt am 23.12.2026, 120 km, Vorschlag 30,00 €.");
    expect(o.bedingungen.slice(0, 4).map((b) => b.zustand)).toEqual(["ok", "ok", "ok", "offen"]); expect(o.bedingungen.slice(4).every((b) => b.zustand === "ohne")).toBe(true);
  });
  it("TÜV fini avant le trajet et demande en double : dits avant la décision", () => {
    expect(eine("eingereicht", { fahrzeugId: "f2" })).toMatchObject({ zustand: "blockiert" });
    const r = m([an("a", "eingereicht"), an("b", "angenommen", tx(1))]);
    expect(finde(r, "anfrage:a").grund).toMatch(/dieselbe Schicht/); expect(gesten(finde(r, "anfrage:a"))[0]).toBe("kraftstoff.ablehnen");
  });
  it("le Beleg manque exactement quand l'app le dit", () => {
    expect(MAHN_TAGE).toEqual([MAHN_STUFEN[0].tage, MAHN_STUFEN[2].tage]);
    const faelle = [an("a", "angenommen", tx(5)), an("a", "angenommen", tx(20)), an("a", "angenommen", tx(5, 0)), an("a", "angenommen", { ...tx(1), schichtInfo: { datum: "2026-12-24" } }), an("a", "angenommen", { ...tx(5), belegVerlust: true }),
      an("a", "angenommen", { ...tx(5), fehlendesGeld: true }), an("a", "angenommen", { ...tx(5), rueckzahlungStatus: "offen" }), an("a", "beleg_erhalten", { ...tx(5), beleg: { status: "eingereicht" } }), an("a", "angenommen", { ...tx(5), beleg: { status: "fehlt" } }), an("a", "angenommen", {})];
    for (const a of faelle) {
      const o = finde(m([a]), "anfrage:a");
      expect(o.stufe === "beleg", JSON.stringify(a)).toBe(belegFehlt(a, JETZT));
      if (o.stufe === "beleg") expect(o.grund).toContain(`seit ${belegFehltSeitTagen(a, JETZT)} Tagen`);
    }
    expect(finde(m([faelle[1]]), "anfrage:a")).toMatchObject({ zustand: "blockiert", verantwortlich: "Anna Muster" });
  });
  it("chaque pas a ses gestes, aucun d'un autre pas", () => {
    expect(gesten(eine("angenommen", tx(5)))).toEqual(["kraftstoff.erinnern", "kraftstoff.belegStellvertretend", "kraftstoff.belegverlustErfassen", "kraftstoff.freigabeKorrigieren"]);
    expect(gesten(eine("beleg_erhalten", { ...tx(5), beleg: { status: "eingereicht", createdAt: "2026-12-21T08:00:00Z" } }))).toEqual(["kraftstoff.belegPruefen", "kraftstoff.belegTeilAnnehmen", "kraftstoff.belegAblehnen"]);
    expect(gesten(eine("abgeschlossen", { ...tx(5), beleg: { status: "geprueft", geprueftAm: "2026-12-22T08:00:00Z" } }))).toEqual(["kraftstoff.pruefungWiederOeffnen"]);
    expect(gesten(eine("abgelehnt"))).toEqual(["kraftstoff.anfrageWiederOeffnen"]);
    expect(gesten(eine("angenommen", { ...tx(5), belegVerlust: true }))).toEqual(["kraftstoff.belegverlustZuruecknehmen"]);
    const rz = eine("angenommen", { ...tx(5), rueckzahlungStatus: "offen" }, { rueckzahlungen: [{ id: "r", anfrageId: "a", status: "offen", betrag: 30, createdAt: "2026-12-20T08:00:00Z" }] });
    expect(rz).toMatchObject({ stufe: "rueckzahlung", zustand: "offen" }); expect(gesten(rz)).toEqual(["kraftstoff.rueckzahlungErledigen", "kraftstoff.vorschussFehlend"]);
    expect(eine("angenommen", { ...tx(5), beleg: { status: "fehlt", ablehnungen: [{ grund: "geheim" }] } }).grund).toMatch(/abgelehnt, ein neuer fehlt/);
  });
  it("un dossier clos rejoint les anciens la semaine d'après ; effacée : absente", () => {
    expect(m([an("a", "abgeschlossen", { schichtInfo: { datum: "2026-12-07" }, updatedAt: "2026-12-10T08:00:00Z" }), an("b", "storniert"), an("c", "eingereicht", { geloescht: true })]).objekte.filter((o) => o.id === "bestand:anfrage" || o.id.startsWith("anfrage:")).map((o) => [o.id, o.enthaelt, o.stufe])).toEqual([["bestand:anfrage", ["anfrage:a", "anfrage:b"], "fertig"]]);
  });
  it("corbeille de la semaine ; ni paie, ni texte libre", () => {
    const r = m([an("a", "angenommen", tx(5))], { tankbelegPapierkorb: [{ id: "p1", deletedAt: "2026-12-21T08:00:00Z" }, { id: "p2", deletedAt: "2026-11-01T08:00:00Z" }] });
    expect(gesten(finde(r, "papierkorb:p1"))).toEqual(["kraftstoff.tankbelegWiederherstellen"]); expect(finde(r, "papierkorb:p2")).toBeUndefined();
    expect(JSON.stringify(r)).not.toMatch(/geheim|lohn/i);
  });
  it("rien lu, sans droit, sans profil, un Mitarbeiter", () => {
    const leer = modell({ ...O }); haeltVertrag(leer);
    expect(leer.objekte).toEqual([]); expect(leer.nichtGelesen).toEqual(["Tankanfragen und Belege", "Fahrzeuge", "Schichten im Wochenplan", "Mitarbeiter"]);
    expect(modell({ gelesen: Q([]), ...O, rechte: ["plan"] }).verweigert).toBe(true);
    const zwei = [an("a", "eingereicht"), an("b", "eingereicht", { maId: "m2", name: "Bert Beispiel" })];
    expect(JSON.stringify(m(zwei, {}, {}, { profil: null }))).not.toMatch(/Anna M|Bert B/);
    const ich = m(zwei, {}, {}, { profil: "mitarbeiter", selbst: "m1" });
    expect(ich.objekte.map((o) => o.id)).toEqual(["anfrage:a"]); expect(ich.objekte[0].gesten).toEqual([]);
  });
  describe("ce que l'app sait du plein (C2-ANSCHLUSS-MITTEL)", () => {
    const beleg = { id: "b1", status: "geprueft", geprueftAm: "2026-12-21T09:00:00Z", tankstelle: "Probetank", kmStand: 84200, ocrTickets: [{ datum: "2026-12-21", kraftstoff: "Diesel", menge: 42.5 }, { kraftstoff: "AdBlue", menge: 9, unsicher: ["menge"] }] };
    const a = { ...tx(1), beleg, umwege: [{ adresse: "GEHEIM Weg 1", grund: "GEHEIM Werkzeug", km: 12.6 }, { adresse: "GEHEIM" }], besonderheit: true, besonderheitGrund: "GEHEIM Text", motiv: "werkstatt" };
    const namen = (o) => Object.fromEntries(o.bedingungen.map((x) => [x.id, x.name]));
    const zeile = (...z) => ({ buchung: { zeilen: z.map((x) => ({ beleg: "b1", ...x })), ganz: true } });
    it("station, articles, détours, compteur ; jamais l'adresse ni un Grund écrit à la main", () => {
      const r = m([an("a", "abgeschlossen", a)], {}, zeile({ status: "gesendet", gesendetAm: "2026-12-22T08:00:00Z" }));
      expect(namen(finde(r, "anfrage:a"))).toMatchObject({ tankstelle: "Getankt bei Probetank am 21.12.2026", artikel: "Auf dem Beleg: Diesel, 42,5 Liter", artikel1: "Auf dem Beleg: AdBlue, Menge nicht sicher gelesen", kmstand: "84.200 km auf dem Tacho beim Tanken",
        umweg: "12,6 km Umweg, Grund eingetragen", umweg1: "Umweg, Kilometer nicht eingetragen, Grund nicht eingetragen", sonderfahrt: "Sonderfahrt, Grund: Werkstatt", buchung: "Beleg: an die Buchhaltung übergeben am 22.12.2026" });
      expect(JSON.stringify(r)).not.toContain("GEHEIM");
    });
    it("la route, le véhicule, qui a libéré l'argent", () => {
      const z = (x) => Object.fromEntries(finde(m([an("a", "abgeschlossen", { ...a, fahrzeugId: "f1", ...x })], {}, zeile({ status: "gesendet" })), "anfrage:a").bedingungen.map((y) => [y.id, y.name]));
      const voll = z({ kmEinfach: 40.5, hinRueck: true, bearbeiter: "Test Büro", bearbeitetAm: "2026-12-20T09:00:00Z" });
      expect(voll).toMatchObject({ strecke: "Strecke: 40,5 km einfach, hin und zurück", entscheider: "Freigegeben am 20.12.2026 von Test Büro" }); expect(voll.wagen).toMatch(/^Fahrzeug: \S/);
      expect(z({ kmEinfach: null, bearbeiter: "wer@example.org", bearbeitetAm: "2026-12-20T09:00:00Z" })).toMatchObject({ strecke: "Strecke nicht eingetragen", entscheider: "Freigegeben am 20.12.2026, Name nicht eingetragen" }); expect(z({}).entscheider).toBe("Wer freigegeben hat, ist nicht eingetragen");
    });
    it("la comptabilité : refusée, tombée, coupée, absente et en erreur ne se confondent pas", () => {
      const w = (q) => namen(finde(m([an("a", "abgeschlossen", a)], {}, q), "anfrage:a")).buchung;
      expect(w({ buchung: { zu: true } })).toMatch(/nicht freigegeben/); expect(w({})).toMatch(/nicht gelesen/); expect(w({ buchung: { zeilen: [], ganz: false } })).toMatch(/nicht gelesen/);
      expect(w({ buchung: { zeilen: [], ganz: true } })).toBe("Beleg noch nicht an die Buchhaltung übergeben"); expect(w(zeile({ status: "fehler" }))).toMatch(/Fehler bei der Übergabe/);
      expect(w(zeile({ status: "verworfen" }))).toMatch(/geht nicht an die Buchhaltung/); expect(w(zeile({ status: "gesendet", zurueckgezogen: true, versucht: true }))).toMatch(/bitte in der Buchhaltung prüfen/);
      expect(w(zeile({ status: "gesendet", vorgefunden: true }))).toMatch(/lag schon in der Buchhaltung/);
    });
    it("un dossier clos des semaines passées garde ses faits dans son groupe", () => {
      const alt = "2026-11-10", r = m([an("a", "abgeschlossen", { ...a, schichtInfo: { datum: alt }, createdAt: `${alt}T08:00:00Z`, beleg: { ...beleg, geprueftAm: `${alt}T09:00:00Z` } })], {}, zeile({ status: "gesendet" }));
      expect(finde(r, "anfrage:a")).toBeUndefined();
      expect(finde(r, "bestand:anfrage").bedingungen.map((x) => x.name).join()).toMatch(/^Anna Muster, Fahrt am 10\.11\.2026: .*Getankt bei Probetank.*an die Buchhaltung übergeben/);
    });
  });
});
