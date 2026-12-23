// stammdaten:adress_vorschlag_1223 — les adresses déjà écrites ailleurs, proposées une par une. Personnes et lieux INVENTÉS ; aucun réseau, aucune base.
import { readFileSync } from "node:fs";
import { describe, it, expect, afterEach } from "vitest"; import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; import { fehlendeStrecken, geoTakt, matrixSchreiben, DISTANZ_QUELLE } from "../../einsatzsteuerung/logic.js";
import { ADRESS_VORSCHLAG_1223, adressVorschlagAn, adressVorschlaege, adresseNorm, einsaetzeAus, herkunft, personenDer, wahlAusPunkt } from "../adressVorschlaege.js";
import AdressVorschlaege from "../AdressVorschlaege.jsx"; import { entfernungenMessen, folgeSatz } from "../adressEntfernungen.js"; import BaustellenAdressenPanel from "../BaustellenAdressenPanel.jsx";
const zeile = (name, einsaetze = 1, status = "fehlt") => ({ name, einsaetze, status }), A1 = "Übungsstraße 1, 12345 Musterort", tank = (baustelle, zielAdresse, datum, mehr = []) => ({ zielAdresse, schichtInfo: { datum }, baustellen: [{ baustelle, primaer: true }, ...mehr] });
afterEach(() => schalterLeserSetzen(null));

describe("la clé", () => {
  it("AUS par défaut, AN seulement sur « an » ; AUS : le panneau ne montre rien de plus", () => {
    for (const w of [undefined, "aus", "AN", true]) { schalterLeserSetzen(() => ({ [ADRESS_VORSCHLAG_1223]: w })); expect(adressVorschlagAn()).toBe(false); }
    const P = () => renderToStaticMarkup(<BaustellenAdressenPanel weeks={[]} stammdaten={{ baustellenAdrFelder: {}, baustellenAdr: { "Musterort Bf": "" } }} mutiereStammdaten={async () => {}} drole="chefin" />);
    schalterLeserSetzen(null); const aus = P(); expect(aus).not.toContain("adress-vorschlag"); schalterLeserSetzen(() => ({ [ADRESS_VORSCHLAG_1223]: "an" })); const an = P(); expect(an).toContain("Bekannte Adressen suchen"); expect(an.replace(/<section.*?<\/section>/s, "")).toBe(aus);
  });
});
describe("rassembler", () => {
  it("groupe les écritures de la même adresse, la plus fréquente d'abord, avec sa source et sa date", () => {
    const [v] = adressVorschlaege({ zeilen: [zeile("Musterort Bf")], anfragen: [tank("Musterort Bf", A1, "2026-12-01"), tank("MUSTERORT  BF", "Übungsstr. 1 12345 Musterort, Deutschland", "2026-12-12"), tank("Musterort Bf", "Gleisweg 3, 12345 Musterort", "2026-12-20")] });
    expect(v.wahl.map((w) => [w.text, w.n, w.zuletzt])).toEqual([[A1, 2, "2026-12-12"], ["Gleisweg 3, 12345 Musterort", 1, "2026-12-20"]]); expect(herkunft(v.wahl[0])).toBe("aus 2 Tankanfragen, zuletzt 12.12.2026"); expect(herkunft(v.wahl[1])).toBe("aus einer Tankanfrage, zuletzt 20.12.2026");
    expect(adresseNorm("Hauptstraße 5")).toBe(adresseNorm("Hauptstr. 5"));
  });
  it("jamais un nom, jamais sans PLZ et Ort, jamais une Baustelle qui a déjà son adresse ; plusieurs Baustellen : la principale, sinon rien", () => {
    const l = adressVorschlaege({ zeilen: [zeile("A"), zeile("B"), zeile("C", 1, "vollstaendig")], anfragen: [tank("A", "Musterort Bf", ""), tank("A", "Gleisweg 3", ""), tank("C", A1, ""), { zielAdresse: A1, baustellen: [{ baustelle: "A" }, { baustelle: "B" }] }] }); expect(l).toEqual([]);
    const m = adressVorschlaege({ zeilen: [zeile("A"), zeile("B")], anfragen: [tank("A", A1, "", [{ baustelle: "B" }])] }); expect(m.map((x) => x.name)).toEqual(["A"]);
  });
  it("la même adresse sur plusieurs Baustellen est signalée et passe après", () => {
    const [v] = adressVorschlaege({ zeilen: [zeile("A", 9), zeile("B")], anfragen: [tank("A", "Lagerweg 9, 54321 Beispielstadt", ""), tank("A", "Lagerweg 9, 54321 Beispielstadt", ""), tank("B", "Lagerweg 9, 54321 Beispielstadt", ""), tank("A", A1, "")] });
    expect(v.name).toBe("A"); expect(v.wahl[0].text).toBe(A1); expect(herkunft(v.wahl[1])).toBe("aus 2 Tankanfragen. Achtung: dieselbe Adresse steht auch bei einer anderen Baustelle");
  });
  it("le Kasten et le Treffpunkt de la semaine ; un lien de carte se propose à lire, un autre lien non", () => {
    const w = { monday: "2026-12-21", blocks: [{ addr: A1 }] }, e = einsaetzeAus([w], () => [{ baustelle: "A", block: 0, tag: 2, maId: "m1", tp: "Treffpunkt: Tor 2, 12345 Musterort https://maps.app.goo.gl/abc" }, { baustelle: "A", block: 0, tag: 3, maId: "m2", tp: "https://example.org/x" }]);
    expect(e[0].datum).toBe("2026-12-23"); const [v] = adressVorschlaege({ zeilen: [zeile("A")], einsaetze: e, anfragen: null });
    expect(v.links).toEqual(["https://maps.app.goo.gl/abc"]); expect(v.wahl.map((x) => [x.text, x.quellen[0].art])).toEqual([["Tor 2, 12345 Musterort", "treffpunkt"], [A1, "wochenplan"]]);
    expect(wahlAusPunkt({ strasse: "Übungsstraße", hausnummer: "1", plz: "12345", ort: "Musterort" }).text).toBe(A1); expect(wahlAusPunkt({ ort: "Musterort" })).toBe(null);
  });
});
describe("les distances après le oui", () => {
  const leute = [{ id: "m1", start: "Startweg 1, 11111 Astadt" }, { id: "m2", start: "Startweg 2, 22222 Bestadt" }, { id: "m3" }], werk = (matrix, holen) => { const geschrieben = []; return { geschrieben, T: { lesen: async () => matrix, schreiben: async (p) => { geschrieben.push(...p); }, fehlende: fehlendeStrecken, takt: geoTakt, holen, LUFTLINIE: DISTANZ_QUELLE.LUFTLINIE, warten: async () => {} } }; };
  it("seulement les personnes déjà planifiées là, avec adresse de départ", () => { const P = personenDer(" musterort bf", { einsaetze: [{ baustelle: "Musterort Bf", maId: "m1" }, { baustelle: "Musterort Bf", maId: "m3" }, { baustelle: "B", maId: "m2" }], mitarbeiter: leute }); expect(P.mit.map((m) => m.id)).toEqual(["m1"]); expect(P.ohne).toBe(1); });
  it("mesure une fois chaque trajet, garde la source, ne redemande pas ce qui est connu", async () => {
    let n = 0; const holen = async () => (n++ ? { km: 30, quelle: DISTANZ_QUELLE.LUFTLINIE, lage: "geschaetzt" } : { km: 12.5, quelle: DISTANZ_QUELLE.ROUTE, lage: "gemessen" }), a = werk({}, holen);
    const b = await entfernungenMessen({ adresse: A1, personen: leute.slice(0, 2), T: a.T }); expect(b).toEqual({ gemessen: 1, geschaetzt: 1, unbekannt: 0, offen: 0 }); expect(n).toBe(2); expect(a.geschrieben.map((p) => [p.kriterien.nach, p.eintrag.km, p.eintrag.quelle])).toEqual([[A1, 12.5, DISTANZ_QUELLE.ROUTE], [A1, 30, DISTANZ_QUELLE.LUFTLINIE]]);
    const voll = a.geschrieben.reduce((m, p) => matrixSchreiben(m, p.kriterien, p.eintrag), {}), c = werk(voll, holen); await entfernungenMessen({ adresse: A1, personen: leute.slice(0, 2), T: c.T }); expect(n).toBe(2); expect(c.geschrieben).toEqual([]);
  });
  it("une panne du réseau n'écrit rien et se dit ; l'écran quitté arrête, ce qui est mesuré est gardé", async () => {
    const a = werk({}, async () => ({ fehler: "netz" })), b = await entfernungenMessen({ adresse: A1, personen: leute.slice(0, 2), T: a.T }); expect(b).toEqual({ gemessen: 0, geschaetzt: 0, unbekannt: 0, offen: 2 }); expect(a.geschrieben).toEqual([]);
    let lebt = true; const c = werk({}, async () => { lebt = false; return { km: 5, quelle: DISTANZ_QUELLE.ROUTE, lage: "gemessen" }; }); const d = await entfernungenMessen({ adresse: A1, personen: leute.slice(0, 2), T: c.T, weiter: () => lebt }); expect(d).toEqual({ gemessen: 1, geschaetzt: 0, unbekannt: 0, offen: 1 }); expect(c.geschrieben).toHaveLength(1);
  });
  it("la ligne dit la suite", () => {
    expect(folgeSatz({ phase: "fertig", bilanz: { gemessen: 1, geschaetzt: 2, unbekannt: 0, offen: 0 }, ohne: 1 })).toBe("Gespeichert. 1 Entfernung gemessen, 2 geschätzt (Luftlinie). 1 Person hat keine Startadresse im Stammblatt.");
    expect(folgeSatz({ phase: "fertig", nurAdresse: "recht" })).toMatch(/misst die Disposition/); expect(folgeSatz({ phase: "misst", stand: { gemessen: 2, geschaetzt: 0, unbekannt: 1, alle: 7 } })).toBe("Gespeichert. Entfernungen: 3 von 7 gemessen …");
  });
});
it("sans droit rien ne s'affiche ; pas de <select>, pas de px, aucune lecture à l'ouverture", () => {
  let gelesen = 0; const H = (darf) => renderToStaticMarkup(<AdressVorschlaege zeilen={[zeile("A")]} darf={darf} lesen={async () => { gelesen++; return []; }} />); expect(H(false)).toBe(""); expect(H(true)).toContain("1 Baustelle hat keine Adresse."); expect(gelesen).toBe(0);
  const q = readFileSync("src/modules/stammdaten/AdressVorschlaege.jsx", "utf8"); expect(q).not.toMatch(/<select|\d+px/);
});
