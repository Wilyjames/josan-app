// ============================================================
//  LOHN-EINSTELLUNGEN · Tranche 1 (14.11.2026, M3.lohnein) — DIE BÄNKE.
//  ① Katalog ⊇ Tabelle 1 des Inventars (T1-1 … T1-24), Standard = Konstante des Codes.
//  ② Die 7 Entscheidungen des Inhabers (14.11, vorher « offen ») — réécrit P1 P49 (déclaré).
//  ③ Regel : Wert am Datum, Verlauf, Prüfung (Monat, Grund, Grenzen, geschlossener Monat).
//  ④ Append-only.
//  ⑤ Vorschau : Vergleich zweier Ergebnisse von berechneLohnMonat.
//  ⑥ AUS : Schalter, Porte verweigert vor jedem Lesen, Reiter fehlt ; die Rechnung
//     ist mit und ohne Versionen Byte für Byte gleich (Tranche 1 ändert nichts).
//  ⑦ Recht : Standard Administrator + Lohnbuchhaltung ; Geschäftsführung, Teamleiter nicht.
//  ⑧ Schirm (erster Rendu) : jede Katalogzeile steht, kein « Ändern » ohne Anbindung.
//  Keine Namen echter Personen, keine echten Beträge.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ZUSCHLAG_DEF, LN_VMA, MINDEST_TAG_MINUTEN, normSd, netMinutes } from "../../../../lib/lohn.js";
import { NZ_MAX_6H, NZ_MAX_STUNDEN, FZ_GANZE_SCHICHT } from "../../../../lib/lnOptimierung.js";
import { berechneLohnMonat } from "../../logic.js";
import { LOHN_EINSTELLUNGEN, ENTSCHEIDUNG, eintragFuer } from "../katalog.js";
import { versionAm, einstellungAm, verlaufVon, versionPruefen, nurAngefuegt, vorschauVergleich, wertLesen, FEHLER } from "../regel.js";
import { lohnEinstellungenAn, darfLohnEinstellungen, lohnEinstellungenRepository, AUS_TEXT } from "../repository.js";
import LohnEinstellungen from "../LohnEinstellungen.jsx"; import { ersterOffenerMonat } from "../regel.js";

describe("① Katalog ⊇ Tabelle 1, Standard = heute", () => {
  it("jede Zeile T1-1 … T1-24 hat mindestens einen Eintrag", () => {
    const abgedeckt = new Set(LOHN_EINSTELLUNGEN.flatMap((e) => e.inventar.split(",").map((x) => x.trim())));
    for (let i = 1; i <= 24; i++) expect(abgedeckt.has(`T1-${i}`), `T1-${i}`).toBe(true);
  });
  it("ids eindeutig, Arten bekannt, Schlüssel eindeutig", () => {
    expect(new Set(LOHN_EINSTELLUNGEN.map((e) => e.id)).size).toBe(LOHN_EINSTELLUNGEN.length);
    for (const e of LOHN_EINSTELLUNGEN) expect(["editor", "einstellung", "entschieden", "code"]).toContain(e.art);   // P1 P49 : « offen » → « entschieden »
    const s = LOHN_EINSTELLUNGEN.filter((e) => e.art === "einstellung").map((e) => e.schluessel);
    expect(new Set(s).size).toBe(s.length);
  });
  it("die Standards sind die Konstanten des Codes", () => {
    // P1 P49 (14.11) : A8 (plafond NZ), refusé par le propriétaire → lecture seule (« code »), aucune clé réglable
    expect(eintragFuer("nz.max6h")).toBe(null); expect(eintragFuer("nz.maxStunden")).toBe(null);
    for (const id of ["A8-nz-6h", "A8-nz-stunden"]) { const e = LOHN_EINSTELLUNGEN.find((x) => x.id === id); expect(e.art, id).toBe("code"); expect(e.schluessel, id).toBeUndefined(); }
    expect(LOHN_EINSTELLUNGEN.find((x) => x.id === "A8-nz-6h").standard).toBe(NZ_MAX_6H ? "an" : "aus"); expect(LOHN_EINSTELLUNGEN.find((x) => x.id === "A8-nz-stunden").standard).toBe(`${NZ_MAX_STUNDEN} h`);
    expect(eintragFuer("fz.ganzeSchicht").wert).toBe(FZ_GANZE_SCHICHT);
    expect(eintragFuer("mindest.tagMinuten").wert).toBe(MINDEST_TAG_MINUTEN);
    expect(eintragFuer("vma.ln.satz").wert).toBe(LN_VMA.satz);
    expect(eintragFuer("vma.ln.schwelle").wert).toBe(LN_VMA.schwelle);
    const fei = ZUSCHLAG_DEF.regeln.find((r) => r.id === "z-fei");
    expect(LOHN_EINSTELLUNGEN.find((e) => e.id === "A1-feiertag").standard).toContain(`${fei.proz} %`);
  });
  it("ohne Version : einstellungAm rend den Standard", () => {
    for (const e of LOHN_EINSTELLUNGEN.filter((x) => x.art === "einstellung")) expect(einstellungAm([], e.schluessel, "2027-01-15")).toBe(e.wert);
  });
  it("keine Ziffernfolge eines Betrags ohne Konstante : der Katalog importiert, er schreibt nicht ab", () => {
    const src = readFileSync(new URL("../katalog.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/wert:\s*\d/);
  });
});

describe("② Entscheidungen des Inhabers (14.11) — réécrit P1 P49", () => {
  it("die 7 Entscheidungen stehen, und jede Zeile mit `entscheidung` verweist auf eine davon", () => {
    expect(Object.keys(ENTSCHEIDUNG).length).toBe(7);
    for (const e of LOHN_EINSTELLUNGEN.filter((x) => x.entscheidung != null)) expect(ENTSCHEIDUNG[e.entscheidung], e.id).toBeTruthy();
    for (const n of [1, 2, 3, 4, 5, 6, 7]) expect(LOHN_EINSTELLUNGEN.some((e) => e.entscheidung === n), String(n)).toBe(true);
  });
  it("FZ 125/100, Vertragsart/Werkstudent, Pausen : « entschieden », lesend, ohne Schlüssel (der Lohn bleibt)", () => {
    for (const id of ["A3-fz-abweichung", "A7-vertrag", "A10-werkstudent", "B1-pausen"]) {
      const e = LOHN_EINSTELLUNGEN.find((x) => x.id === id);
      expect(e.art, id).toBe("entschieden");
      expect(e.schluessel, id).toBeUndefined();
    }
  });
  it("Stichtage, Bundesland, Minijob-Grenze, Hinweisgrenzen : Einstellung mit Bestätigung ; angebunden nur, was die Rechnung liest (P1 P49)", () => {
    for (const id of ["A5-basis-ab", "A6-ausfall-ab", "A11-pause-ab", "A12-land", "F1-minijob", "F2-mindestlohn", "F3-midijob", "G4-pfaendung"]) {
      const e = LOHN_EINSTELLUNGEN.find((x) => x.id === id);
      expect(e.art, id).toBe("einstellung");
      expect(e.bestaetigen, id).toBe(true);
      expect(!!e.angebunden, id).toBe(["A5-basis-ab", "A6-ausfall-ab", "A11-pause-ab", "F1-minijob"].includes(id));
    }
  });
  it("Mindestlohn, Midijob, Pfändungsfreigrenze : nur Hinweis, ohne erfundenen Betrag (Standard « nicht gesetzt »)", () => {
    for (const id of ["F2-mindestlohn", "F3-midijob", "G4-pfaendung"]) {
      const e = LOHN_EINSTELLUNGEN.find((x) => x.id === id);
      expect(e.nurHinweis, id).toBe(true);
      expect(e.wert, id).toBeNull();
      expect(e.standard, id).toBe("nicht gesetzt");
    }
  });
  it("Minijob-Grenze und Bundesland : Standard = der Code von heute", async () => {
    const { MINIJOB_GRENZE_EUR } = await import("../../../../lib/lnOptimierung.js");
    expect(eintragFuer("minijob.grenze").wert).toBe(MINIJOB_GRENZE_EUR);
    expect(eintragFuer("feiertage.bundesland").wert).toBe("HE");
    expect(eintragFuer("feiertage.bundesland").optionen.length).toBe(16);
  });
  it("eine entschiedene Zeile ist nicht prüfbar : versionPruefen verweigert", () => {
    expect(versionPruefen({ schluessel: "A3-fz-abweichung", wert: 100, gueltigAb: "2027-01", grund: "x" }).fehler).toEqual([FEHLER.UNBEKANNT]);
  });
});

describe("②b P1 P49 : jede Einstellung ist erklärt (Pflicht des Inhabers 3.7)", () => {
  it("jede Zeile hat eine Erklärung in ganzen Sätzen", () => {
    for (const e of LOHN_EINSTELLUNGEN) {
      expect(typeof e.erklaerung, e.id).toBe("string");
      expect(e.erklaerung.trim().length, e.id).toBeGreaterThan(30);
      expect(e.erklaerung.trim().endsWith("."), e.id).toBe(true);
    }
  });
  it("ohne Bestätigung : verweigert ; mit Bestätigung : geprüft wie sonst (Probe-Eintrag angebunden)", () => {
    const probe = { ...eintragFuer("minijob.grenze"), angebunden: true };
    expect(versionPruefen({ schluessel: "minijob.grenze", wert: 650, gueltigAb: "2027-01", grund: "Gesetz" }, { eintrag: probe }).fehler).toEqual([FEHLER.BESTAETIGUNG]);
    expect(versionPruefen({ schluessel: "minijob.grenze", wert: 650, gueltigAb: "2027-01", grund: "Gesetz", bestaetigt: true }, { eintrag: probe }).version.wert).toBe(650);
  });
  it("Typ datum und liste werden gelesen", () => {
    const d = eintragFuer("stichtag.zuschlagBasisAb"), l = eintragFuer("feiertage.bundesland");
    expect(wertLesen(d, "2027-02-01")).toEqual({ wert: "2027-02-01" });
    expect(wertLesen(d, "01.02.2027").fehler).toBe(FEHLER.WERT);
    expect(wertLesen(l, "BY")).toEqual({ wert: "BY" });
    expect(wertLesen(l, "XX").fehler).toBe(FEHLER.WERT);
  });
});

const PROBE = { ...eintragFuer("mindest.tagMinuten"), angebunden: true };
const V = (wert, gueltigAb, ts = "2026-11-14T05:00:00Z") => ({ id: `v-${gueltigAb}-${ts}`, schluessel: "mindest.tagMinuten", wert, gueltigAb, grund: "Probe", ts });

describe("③ Regel", () => {
  const liste = [V(420, "2027-01"), V(450, "2027-03"), V(460, "2027-03", "2026-11-14T06:00:00Z")];
  it("Wert am Datum : letzte Version ≤ Monat, sonst Standard", () => {
    expect(einstellungAm(liste, "mindest.tagMinuten", "2026-12-31")).toBe(MINDEST_TAG_MINUTEN);
    expect(einstellungAm(liste, "mindest.tagMinuten", "2027-01-01")).toBe(420);
    expect(einstellungAm(liste, "mindest.tagMinuten", "2027-02")).toBe(420);
    expect(einstellungAm(liste, "mindest.tagMinuten", "2027-03-31")).toBe(460);
    expect(versionAm(liste, "mindest.tagMinuten", "kein Datum")).toBe(null);
  });
  it("Verlauf : neueste zuerst", () => {
    expect(verlaufVon(liste, "mindest.tagMinuten").map((v) => v.wert)).toEqual([460, 450, 420]);
  });
  it("angebunden ist nur, was der Rechnung wirklich ankommt (P1 P49 : A9) ; sonst Speichern unmöglich", () => {
    expect(LOHN_EINSTELLUNGEN.filter((e) => e.angebunden).map((e) => e.id).sort()).toEqual(["A11-pause-ab", "A14-mindest", "A15-ln-vma-satz", "A15-ln-vma-schwelle", "A20-up-teilzeit", "A5-basis-ab", "A6-ausfall-ab", "A9-fz-schicht", "F1-minijob", "H0-urlaub-regel", "H1-urlaub-teilzeit", "H1-urlaub-vollzeit", "H2-urlaub-untergrenze", "H3-urlaub-rundung", "H4-urlaub-minijob"]);   // repose sur hf/1125e : UNION des deux inventaires — ceux de 1125d et ceux de P1 P54
    expect(versionPruefen({ schluessel: "hinweis.mindestlohn", wert: 14, gueltigAb: "2027-01", grund: "x" }).fehler).toEqual([FEHLER.NICHT_EINSTELLBAR]);
  });
  const pr = (eingabe, ctx = {}) => versionPruefen({ schluessel: "mindest.tagMinuten", ...eingabe }, { eintrag: PROBE, ...ctx });
  it("gültige Version", () => {
    expect(pr({ wert: "420", gueltigAb: "2027-01", grund: " Probe " })).toEqual({ version: { schluessel: "mindest.tagMinuten", wert: 420, gueltigAb: "2027-01", grund: "Probe" } });
  });
  it("Monat, Grund, Wert, Grenzen", () => {
    expect(pr({ wert: 420, gueltigAb: "2027-13", grund: "x" }).fehler).toContain(FEHLER.MONAT);
    expect(pr({ wert: 420, gueltigAb: "2027-01", grund: "  " }).fehler).toContain(FEHLER.GRUND);
    expect(pr({ wert: "abc", gueltigAb: "2027-01", grund: "x" }).fehler).toContain(FEHLER.WERT);
    expect(pr({ wert: 420.5, gueltigAb: "2027-01", grund: "x" }).fehler).toContain(FEHLER.WERT);
    expect(pr({ wert: -1, gueltigAb: "2027-01", grund: "x" }).fehler[0]).toMatch(FEHLER.UNTER);
    expect(pr({ wert: 601, gueltigAb: "2027-01", grund: "x" }).fehler[0]).toMatch(FEHLER.UEBER);
  });
  it("geschlossener Monat (gleich oder später) und vor dem ersten offenen : verweigert", () => {
    expect(pr({ wert: 420, gueltigAb: "2026-10", grund: "x" }, { abschluesse: { "2026-10": { status: "geschlossen" } } }).fehler[0]).toMatch(FEHLER.GESCHLOSSEN);
    expect(pr({ wert: 420, gueltigAb: "2026-09", grund: "x" }, { abschluesse: { "2026-10": { status: "geschlossen" } } }).fehler[0]).toMatch(FEHLER.GESCHLOSSEN);
    expect(pr({ wert: 420, gueltigAb: "2026-11", grund: "x" }, { abschluesse: { "2026-10": { status: "geschlossen" } } }).version).toBeTruthy();
    expect(pr({ wert: 420, gueltigAb: "2026-10", grund: "x" }, { ersterOffen: "2026-11" }).fehler).toContain(FEHLER.VOR_OFFEN);
  });
  it("derselbe Wert wie schon gültig : verweigert (kein Leerlauf im Verlauf)", () => {
    expect(pr({ wert: MINDEST_TAG_MINUTEN, gueltigAb: "2027-01", grund: "x" }).fehler).toContain(FEHLER.GLEICH);
    expect(pr({ wert: 420, gueltigAb: "2027-02", grund: "x" }, { versionen: [V(420, "2027-01")] }).fehler).toContain(FEHLER.GLEICH);
  });
  it("Schalter lesen", () => {
    expect(wertLesen({ typ: "schalter" }, "an")).toEqual({ wert: true });
    expect(wertLesen({ typ: "schalter" }, "aus")).toEqual({ wert: false });
    expect(wertLesen({ typ: "schalter" }, "")).toEqual({ fehler: FEHLER.WERT });
  });
});

describe("④ Append-only", () => {
  const a = [V(420, "2027-01")];
  it("genau eine angefügte Version : ja", () => expect(nurAngefuegt(a, [...a, V(450, "2027-02")])).toBe(true));
  it("geändert, entfernt, zwei angefügt : nein", () => {
    expect(nurAngefuegt(a, [{ ...a[0], wert: 1 }, V(450, "2027-02")])).toBe(false);
    expect(nurAngefuegt(a, [])).toBe(false);
    expect(nurAngefuegt(a, [...a, V(1, "2027-02"), V(2, "2027-03")])).toBe(false);
  });
});

describe("⑤ Vorschau", () => {
  const r = (name, brutto, extra = {}) => ({ name, brutto, zuschlaege: {}, ...extra });
  it("Betroffene, Summe, je Lohnart", () => {
    const vorher = { rows: [r("MA Eins", 100, { mindest: 10, mindestLohnart: 1006 }), r("MA Zwei", 50), r("MA Drei", 70, { zuschlaege: { Nacht: { eur: 5, lohnart: 8100 } } })] };
    const nachher = { rows: [r("MA Eins", 95, { mindest: 5, mindestLohnart: 1006 }), r("MA Zwei", 50), r("MA Drei", 72.5, { zuschlaege: { Nacht: { eur: 7.5, lohnart: 8100 } } })] };
    expect(vorschauVergleich(vorher, nachher)).toEqual({ betroffen: 2, summeDelta: -2.5, jeLohnart: [{ lohnart: 1006, delta: -5 }, { lohnart: 8100, delta: 2.5 }],
      personen: [{ name: "MA Drei", delta: 2.5 }, { name: "MA Eins", delta: -5 }] });
  });
  it("gleiches Ergebnis : niemand betroffen", () => {
    const x = { rows: [r("MA Eins", 100)] };
    expect(vorschauVergleich(x, x)).toEqual({ betroffen: 0, summeDelta: 0, jeLohnart: [], personen: [] });
  });
});

describe("⑥ AUS", () => {
  it("nur « ein » schaltet ein", () => {
    expect(lohnEinstellungenAn({})).toBe(false);
    expect(lohnEinstellungenAn({ "lohn:einstellungen": "aus" })).toBe(false);
    expect(lohnEinstellungenAn({ "lohn:einstellungen": "EIN" })).toBe(false);
    expect(lohnEinstellungenAn({ "lohn:einstellungen": "ein" })).toBe(true);
    expect(lohnEinstellungenAn(null)).toBe(false);
  });
  it("die Porte verweigert unter AUS, bevor sie liest ; alle() rend leer", async () => {
    const storage = await import("../../../../lib/storage.js");
    const spy = vi.spyOn(storage, "sGet");
    await expect(lohnEinstellungenRepository.setzen({ schluessel: "mindest.tagMinuten", wert: 420, gueltigAb: "2027-01", grund: "x" })).rejects.toThrow(AUS_TEXT);
    expect(await lohnEinstellungenRepository.alle()).toEqual([]);
    expect(spy).not.toHaveBeenCalledWith("state:lohneinstellungen", expect.anything());
    spy.mockRestore();
  });
  it("LohnBereich : Reiter und Schirm nur hinter dem Schalter", () => {
    const LB = readFileSync(new URL("../../components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(LB).toMatch(/\{lohnEinstellungenAn\(readFromKarte\(\)\) && <button className=\{seg === "einstellungen"/);
    expect(LB).toMatch(/\{seg === "einstellungen" && lohnEinstellungenAn\(readFromKarte\(\)\) && <LohnEinstellungen /);
    expect((LB.match(/"einstellungen"/g) || []).length).toBe(3);
  });
  it("die Rechnung ist mit und ohne Versionen gleich (Tranche 1 rechnet nichts um)", () => {
    const sd = normSd({ mitarbeiter: [{ id: "a", name: "MA Eins", vertrag: "vollzeit_168" }], loehne: { a: { std: 20 } } });
    const E = (iso, von, bis, i) => { const d = new Date(iso + "T00:00:00"); return { id: "e" + i, name: "MA Eins", date: d, von, bis, uhrzeit: `${von}-${bis}`, net: netMinutes(von, bis, d, `${von}-${bis}`), funktion: "100 SI", status: "", baustelle: "B1" }; };
    const es = [E("2026-11-11", "08:00", "12:00", 1), E("2026-11-13", "22:00", "06:00", 2), E("2026-11-15", "08:00", "18:00", 3)];
    const K = { nurBestaetigt: false, rundung: "none" };
    const ohne = berechneLohnMonat({ einsaetze: es, sd, konfig: K, monat: "2026-11" });
    const mit = berechneLohnMonat({ einsaetze: es, sd: { ...sd, lohnEinstellungen: [V(0, "2026-11"), { ...V(true, "2026-11"), schluessel: "nz.max6h" }] }, konfig: K, monat: "2026-11" });
    expect(ohne.summe.brutto).toBeGreaterThan(0);
    expect(JSON.stringify(mit)).toBe(JSON.stringify(ohne));
  });
});

describe("⑦ Recht", () => {
  it("Standard : Administrator (master) und Lohnbuchhaltung (lohn)", () => {
    expect(["master", "lohn", "chefin", "teamleiter", "einsatzleiter", "verwaltung", "qm"].filter((r) => darfLohnEinstellungen(r)).sort()).toEqual(["lohn", "master"]);   // ROLLEN-VRAIS-DROITS : le standard, lu par le droit lui-même
    expect(darfLohnEinstellungen("master")).toBe(true);
    expect(darfLohnEinstellungen("lohn")).toBe(true);
    for (const r of ["chefin", "teamleiter", "einsatzleiter", "verwaltung", "qm", "", null]) expect(darfLohnEinstellungen(r), String(r)).toBe(false);
  });
});

describe("⑧ Schirm, erster Rendu", () => {
  const gelesen = () => { const c = new QueryClient(); c.setQueryData(["lohn-einstellungen"], []); return c; };   // P7-LOHN 23.12 : « Ändern » erst, wenn die Versionen GELESEN sind
  const html = (drole) => renderToStaticMarkup(createElement(QueryClientProvider, { client: gelesen() }, createElement(LohnEinstellungen, { sd: {}, drole, onSeg: () => {} })));
  it("jede Katalogzeile steht, mit ihrer Quelle", () => {
    const h = html("lohn");
    expect((h.match(/data-einstellung="/g) || []).length).toBe(LOHN_EINSTELLUNGEN.length);
    expect((h.match(/data-testid="entscheidung"/g) || []).length).toBe(LOHN_EINSTELLUNGEN.filter((e) => e.entscheidung != null).length);   // P1 P49
    expect((h.match(/data-testid="einstellung-erklaerung"/g) || []).length).toBe(LOHN_EINSTELLUNGEN.length);   // P1 P49
    expect(h).not.toContain("Entscheidung offen");   // P1 P49 : die 7 Punkte sind entschieden
    expect(h).toContain("Code fest");
    expect(h).toContain("Anbindung folgt");
  });
  it("noch nicht gelesen : kein « Ändern », und keine Zeile behauptet « Standard »", () => {
    const h = renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(LohnEinstellungen, { sd: {}, drole: "lohn", onSeg: () => {} })));
    expect(h).not.toMatch(/>Ändern</);
    expect(h).toContain("wird gelesen");
  });
  it("« Ändern » nur an einer angebundenen Zeile (P1 P49 : A9) und nur mit dem Recht", () => {
    for (const r of ["master", "lohn"]) expect((html(r).match(/>Ändern</g) || []).length, r).toBe(LOHN_EINSTELLUNGEN.filter((e) => e.angebunden).length);   // P1 P49 : les réglages reliés au calcul — P1 P54 (c) : comptés sur le catalogue (l'inventaire est épinglé au ③), plus à la main
    //  Repose sur hf/1125e : 1125d figeait ce compte à 9 en toutes lettres. On GARDE sa borne, en plus du compte sur le catalogue — 9 d'avant + les deux lignes H1.
    expect(LOHN_EINSTELLUNGEN.filter((e) => e.angebunden).length, "le compte des réglages reliés au calcul").toBe(15);
    expect(html("chefin")).not.toMatch(/>Ändern</);
  });
  it("erster offener Monat", () => {
    expect(ersterOffenerMonat({}, "2026-11")).toBe("2025-11");
    expect(ersterOffenerMonat({ "2026-09": { status: "geschlossen" } }, "2026-11")).toBe("2026-10");
    expect(ersterOffenerMonat({ "2026-11": { status: "geschlossen" } }, "2026-11")).toBe(null);
  });
});
