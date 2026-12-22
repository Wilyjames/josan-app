// ============================================================
//  PLANSPIEL · KONZEPT P4 — lesen/zeit1221.js (concept V2 ch. 13). Lecteur pur, données INVENTÉES ; les règles de la V2
//  (v2/zeit/zeitachse.js) injectées comme par l'hôte.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenZeit1221, bezugAus, horizonteAus, vierDaten, zeitumstellung, quellenAus, prognoseAus, prognoseZeile, naechsteAus, ZEIT_KONZEPT_SCHALTER, ZEIT_ORT, HORIZONTE_1221 } from "../zeit1221.js";
import { engagementsAus } from "../engagement1221.js";
import { quelleBewerten, fehlerMasse, naechsteWoche, HORIZONTE } from "../../../v2/zeit/zeitachse.js";

const posten = (o) => ({ iso: "2026-12-17", baustelle: "Probestrecke Nord", block: 0, von: "22:00", bis: "06:00", stunden: 8, funktion: "SAKRA", besetzt: true, bestaetigt: true, ...o });
const ENG = engagementsAus([posten({ bestaetigt: false }), posten({ iso: "2026-12-16", von: "07:00", bis: "15:00", baustelle: "Probestrecke Süd" })], { heute: "2026-12-16" });
// Exemple fictif 13.5 : Auftrag 100 h, Plan 96, durchgeführt 90, nachgewiesen 82
const STD = { "2026-11-30": { 1: 100, 2: 96, 4: 90, 5: 82 }, "2026-12-07": { 1: 100, 2: 100, 4: 95, 5: null }, "2026-12-14": { 1: 100, 2: 98, 4: null, 5: null } };

describe("ch. 13 · temps et qualité depuis le Planspiel", () => {
  it("clés littérales ; lieu existant ; null sans quellen", () => {
    expect(ZEIT_KONZEPT_SCHALTER).toBe("planspiel:konzept_zeit_1221");
    expect(ZEIT_ORT).toBe("ort.zeit");
    expect(lesenZeit1221(null)).toBe(null);
  });
  it("13.1 : six horizons, les mêmes que la V2, dans le même ordre ; la date de référence est écrite", () => {
    expect(HORIZONTE_1221.map((h) => h.key)).toEqual(HORIZONTE.map((h) => h.key));
    expect(bezugAus(null, "2026-12-16").text).toBe("Jetzt · Stand 16.12.2026");
    const v = bezugAus({ jetzt: false, art: "vergangenheit", text: "KW 49 · 30.11.–06.12.", montag: "2026-11-30" }, "2026-12-16");
    expect(v.wort).toBe("Vergangenheit"); expect(v.nurLesen).toBe(true); expect(v.text).toMatch(/Woche ab 30\.11\.2026/);
    expect(v.regel).toMatch(/heutigen Stand/);
    const H = horizonteAus({ engagement: { engagements: ENG }, heute: "2026-12-16" });
    expect(H.find((h) => h.key === "24h").gelesen).toMatch(/^2 Einsatzzusagen heute und morgen, davon 1 nicht bereit/);
    expect(H.find((h) => h.key === "30t").gelesen).toMatch(/nicht gelesen/);
  });
  it("13.2 : quatre dates ; « nicht gelesen » pour ce que l'app ne garde pas ; la nuit finit le lendemain", () => {
    const d = vierDaten(ENG.find((e) => e.baustelle === "Probestrecke Nord"), { gelesenAm: "16.12.2026, 09:15" });
    expect(d.wirkung).toBe("17.12.2026 · 22:00–06:00 (endet am 18.12.2026)");
    expect(d.meldung).toBe("nicht gelesen"); expect(d.eingang).toBe("16.12.2026, 09:15");
    expect(d.nacht).toMatch(/Europe\/Berlin/);
    expect(vierDaten(ENG[0], {}).eingang).toBe("nicht gelesen");
  });
  it("13.2 : la nuit du changement d'heure est signalée (dernier dimanche de mars et d'octobre)", () => {
    expect(zeitumstellung("2026-10-25")).toMatch(/Winterzeit/); expect(zeitumstellung("2026-03-29")).toMatch(/Sommerzeit/);
    expect(zeitumstellung("2026-10-24")).toBe(null);
    const [e] = engagementsAus([posten({ iso: "2026-10-24" })], { heute: "2026-10-01" });
    expect(vierDaten(e).umstellung).toMatch(/Zeitumstellung: Winterzeit/);
  });
  it("13.3 : l'état de chaque source par la règle de la V2 ; aucune pastille « aktuell » si une source critique manque ; « nicht erlaubt » ne dit rien de plus", () => {
    const Q = quellenAus([{ name: "wochenplan", titel: "Wochenplan", gelesen: true, vollstaendig: true, zeilen: 0, kritisch: true },
      { name: "durchfuehrung", titel: "Durchführung", gelesen: false, kritisch: true }, { name: "x", titel: "Geschützt", erlaubt: false, gelesen: true, umfang: "geheim" }],
    { bewerten: quelleBewerten, gelesenAm: "16.12.2026, 09:15" });
    expect(Q.eintraege[0].schluss).toBe("Nichts im tatsächlich abgefragten Umfang");
    expect(Q.eintraege[1].zustand).toBe("nicht gelesen");
    expect(Q.eintraege[2]).toMatchObject({ zustand: "nicht erlaubt", stand: null, umfang: null });
    expect(Q.gesamt.frisch).toBe(false); expect(Q.gesamt.text).toBe("Nicht aktuell: Durchführung");
  });
  it("13.4 / 13.5 : trois Ist nommés, jamais additionnés ; semaine sans Nachweis = « Ergebnis unvollständig » ; semaine pas close exclue", () => {
    const P = prognoseAus(STD, { heute: "2026-12-16", fehler: fehlerMasse });
    expect(P.wochen.map((w) => w.montag)).toEqual(["2026-11-30", "2026-12-07"]);
    const w = P.wochen[0];
    expect(w.abw).toEqual({ plan: -4, durch: -10, nachweis: -18 });
    expect(w.luecke).toBe(8);
    expect(P.wochen[1].stand).toBe("Ergebnis unvollständig");
    expect(prognoseZeile(w)).toMatch(/Woche ab 30\.11\.2026: Auftrag 100 Std\. · Plan 96 Std\. \(−4 Std\.\)/);
    expect(P.satz).toMatch(/nie addiert/);
    expect(P.fehler.auswertbar).toBe(2); expect(P.fehler.ausgegeben).toBe(2);
    expect(prognoseAus(null).ersterStart).toMatch(/Keine Prognose/);
  });
  it("13.6 : semaine suivante absente → hypothèse seulement ; lue → utilisable", () => {
    const n = naechsteAus("nicht_veroeffentlicht", { naechste: naechsteWoche, montag: "2026-12-21" });
    expect(n.verwendbar).toBe(false); expect(n.v2).toBe("hypothese"); expect(n.text).toMatch(/^Woche ab 21\.12\.2026: Woche nicht im Wochenplan hinterlegt/);
    expect(naechsteAus("gelesen", { naechste: naechsteWoche }).verwendbar).toBe(true);
  });
  it("le lecteur complet ; jamais de date ISO dans les textes ; aucun montant", () => {
    const r = lesenZeit1221({ engagement: { engagements: ENG, kw: "KW 51" }, stunden: STD, lesungen: [], naechsteStand: "leer", naechsteMontag: "2026-12-21", bewerten: quelleBewerten, fehler: fehlerMasse, naechste: naechsteWoche }, { heute: "2026-12-16" });
    expect(Object.keys(r.daten)).toHaveLength(ENG.length);
    const texte = JSON.stringify([r.bezug.text, r.horizonte.map((h) => h.gelesen), Object.values(r.daten), r.prognose.wochen.map(prognoseZeile), r.naechste.text]);
    expect(texte).not.toMatch(/\d{4}-\d{2}-\d{2}/); expect(texte).not.toMatch(/€|EUR\b/);
  });
});
