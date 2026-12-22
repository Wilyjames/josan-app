// PLANSPIEL · RECETTE 60 (22.12.2026) : D10, D14, D15 (fix:planspiel_werte_echt_1222), D16 (fix:zielsuche_satz_1222),
// D12 (fix:szenarien_ausfall_fahrt_1222). Données INVENTÉES. Bancs en UTC et en Europe/Berlin.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { kasten, woche, P, verfuegbar, quali, stand } from "../../../../__tests__/c2-echt-r-serie-1219/_welt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _laufLeeren } from "../../../v2/anschluss/echt.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../v2/anschluss/werkzeugTor.js";
import { wocheLesen, ausfall } from "../../../v2/ansicht/szenarienEcht/modell.js";
import { fahrtFolge, fahrtQuellen } from "../../../v2/ansicht/szenarienEcht/fahrt1222.js";
import { zielEcht } from "../../../v2/ansicht/inverse/reelWelt.js";
import { satzAusPlan } from "../../../v2/ansicht/inverse/satz1222.js";
import { fragilitaet, zielSuchen } from "../konzeptInverseModell1221.js";
import { kriseDurchspielen } from "../konzeptKriseModell1221.js";
import { engagementQuellen } from "../engagement1221.js";
import { lesenInnenAntraege } from "../../lesen/innen/antraege.js";

const WERTE = "fix:planspiel_werte_echt_1222", SATZ = "fix:zielsuche_satz_1222", FAHRT = "fix:szenarien_ausfall_fahrt_1222", FENSTER = "fix:szenarien_ausfall_fenster_1222", ERSATZ = "fix:ersatz_echte_personen_1222";
const H = "2026-12-14", NACHT = [[0, "22:00-06:00"]], ECHT = { "concept:v2_echte_daten_1217": "an" };
const an = (...k) => { const m = { ...ECHT, ...Object.fromEntries(k.map((x) => [x, "an"])) }; schalterLeserSetzen(() => m); _laufLeeren(); };
beforeEach(() => an());
afterEach(() => { schalterLeserSetzen(null); _laufLeeren(); _werkzeugeLeeren(); });

describe("D10 · Einzelpunkte avec la semaine d'avant", () => {
  const tag = [[1, "08:00-16:00"]];
  const zwei = () => stand({ weeks: [woche("KW51", [kasten("Nord", tag, [["SIPO", P(1)]])]), woche("KW52", [kasten("Süd", tag, [["SIPO", P(1)]])])], personen: [1], verf: verfuegbar("KW52", { 1: [1] }), qualis: [quali(1, "SIPO")] });
  const f = () => fragilitaet(zwei(), { heute: "2026-12-21", profil: "chefin" });
  it("AUS : la phrase d'hier « kann nicht rechnen »", () => { const r = f(); expect(r.zeilen).toEqual([]); expect(r.text).toMatch(/kann die Prüfung nicht rechnen/); });
  it("AN : l'Einzelpunkt de la semaine lue, seulement elle", () => { for (const k of [[WERTE], [WERTE, ERSATZ]]) { an(...k); const r = f(); expect(r.zeilen).toHaveLength(1); expect(r.zeilen[0]).toMatchObject({ anzahl: 1, wo: ["Süd"] }); } });
  it("AN : les affectations de l'autre semaine vont au moteur comme « belegt », rien n'est perdu", () => {
    an(WERTE); let p; fragilitaet(zwei(), { heute: "2026-12-21", profil: "chefin", rechnen: (w, plan) => { p = plan; return { zeilen: [] }; } });
    expect([p.zuteilungen.length, p.belegt.length]).toEqual([1, 1]);
  });
});

describe("D14 · un poste ouvert compte comme son voisin pourvu", () => {
  const stunden = (montag, uhr) => engagementQuellen({ weeks: [{ tag: "W", monday: `${montag}T11:00:00.000Z`, blocks: [kasten("Nord", [[5, uhr]], [["SIPO", P(1)], ["SIPO", null]])] }] }, montag, { kette: () => ({ fenster: { montag, bis: "2027-12-31" }, einsaetze: [] }) }).schichten.map((x) => x.stunden);
  it("AUS : brut", () => { const [a, b] = stunden("2026-12-14", "22:00-06:00"); expect(b).toBe(8); expect(a).toBeLessThan(8); });
  it("AN : égalité pour une nuit simple, les nuits du changement d'heure, un jour court et une Pause du plan", () => {
    an(WERTE);
    for (const [m, u] of [["2026-12-14", "22:00-06:00"], ["2027-03-22", "22:00-06:00"], ["2026-10-19", "22:00-06:00"], ["2026-12-14", "08:00-12:00"], ["2026-12-14", "08:00-18:00 P60"]]) { const h = stunden(m, u); expect(h).toHaveLength(2); expect(h[0]).toBeGreaterThan(0); expect(h[1]).toBe(h[0]); }
  });
});

describe("D15 · échange accepté", () => {
  const text = (o) => lesenInnenAntraege({ antraege: [{ id: "t1", typ: "tausch", status: "genehmigt", mitarbeiterId: "e01", zielMitarbeiterId: "e02", createdAt: "2026-12-14T08:00:00Z", ...o }] }, { profil: "chefin", heute: H, rechte: ["antr"] }).objekte[0].zustandText;
  it("AUS : « genehmigt »", () => { expect(text()).toBe("genehmigt"); });
  it("AN : à inscrire ; une fois au plan, « im Plan eingetragen » ; un autre Antrag garde son mot", () => { an(WERTE); expect(text()).toBe("genehmigt, noch im Plan einzutragen"); expect(text({ status: "umgesetzt" })).toBe("im Plan eingetragen"); expect(text({ typ: "gespraech" })).toBe("genehmigt"); });
});

describe("D16 · la phrase de « Ziel suchen » et de « Krise »", () => {
  const s = (blocks, frei = { 1: [0], 2: [0], 3: [0] }) => stand({ weeks: [woche("KW51", blocks)], personen: [1, 2, 3], verf: verfuegbar("KW51", frei), qualis: [1, 2, 3].map((n) => quali(n, "SIPO")) });
  const offen = () => s([kasten("Nord", NACHT, [["SIPO", P(1)], ["SIPO", P(2)]]), kasten("Süd", NACHT, [["SIPO", null]])]);
  const TECHNISCH = /\|\d|KW51-2026|neuer? Auftrag/i;
  it("AUS : la phrase du moteur, identifiant compris", () => { expect(zielEcht(offen(), { heute: H }).satz).toMatch(/KW51-2026\|/); });
  it("AN : Schichten et Baustellen, aucun identifiant, aucun « neuer Auftrag » — dans les trois écrans", () => {
    an(SATZ);
    for (const x of [offen(), s([kasten("Nord", NACHT, [["SIPO", P(1)]])]), s([kasten("Süd", NACHT, [["SIPO", null]])]), s([kasten("Nord", NACHT, [["SIPO", P(1)]]), kasten("Süd", NACHT, [["SAKRA", null]])])]) {
      for (const t of [zielEcht(x, { heute: H }).satz, zielSuchen(x, { heute: H, rolle: "chefin" }).satz, kriseDurchspielen(x, { heute: H, rolle: "chefin" }).satz]) { expect(t).not.toMatch(TECHNISCH); expect(t).toMatch(/Schicht/); expect(t).not.toMatch(/undefined|null|NaN/); }
    }
    expect(zielEcht(offen(), { heute: H }).satz).toMatch(/^1 Schicht voll besetzt, bleibt wie geplant \(Nord\)\. 1 Schicht mit offenen Posten \(Süd\): /);
    expect(zielEcht(s([kasten("Nord", NACHT, [["SIPO", P(1)]])]), { heute: H }).satz).toBe("1 Schicht voll besetzt, bleibt wie geplant (Nord). Kein Posten ist offen.");
  });
  it("AN : seule la phrase change", () => { const a = zielEcht(offen(), { heute: H }); an(SATZ); const b = zielEcht(offen(), { heute: H }); expect({ ...b, satz: 0 }).toEqual({ ...a, satz: 0 }); });
  it("recherche coupée : jamais « unmöglich » ; plus de trois Baustellen résumées", () => {
    const eng = ["A", "B", "C", "D"].map((b) => ({ engagementId: b.toLowerCase(), baustelle: b }));
    const t = satzAusPlan({ mandat: { geschuetzt: ["a", "b", "c", "d"], neue: ["a"] }, vollstaendig: false, referenz: { zustand: "nicht_moeglich" }, sparsam: null, maximum: null }, eng);
    expect(t).toMatch(/A, B, C und 1 weitere/); expect(t).not.toMatch(/nicht zu besetzen|nicht haltbar/);
  });
});

describe("D12 · le conducteur tombe", () => {
  const fuhrpark = { fahrzeuge: [{ id: "F1", kennzeichen: "XX-1", status: "verfuegbar", sitze: 5 }], zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "e01", von: H, bis: H }] };
  const s = (extra = { fuhrpark }) => stand({ weeks: [woche("KW51", [kasten("Nord", NACHT, [["SIPO", P(1)], ["SIPO", P(2)]])])], personen: [1, 2], verf: verfuegbar("KW51", { 1: [0], 2: [0] }), qualis: [quali(1, "SIPO"), quali(2, "SIPO")], ...extra });
  const zeile = (x, id = "e01", profil = "chefin") => ausfall(wocheLesen(x, { heute: H, profil }), id).zeilen[0];
  it("AUS : aucun champ de plus", () => { an(FENSTER); expect("fahrt" in zeile(s())).toBe(false); expect("fahrt" in wocheLesen(s(), { heute: H })).toBe(false); });
  it("AN : le véhicule, le jour, le reste de l'équipe ; permis non lu dit", () => { an(FENSTER, FAHRT); expect(zeile(s()).fahrt).toBe("Fahrzeug XX-1 ist am 14.12.2026 dieser Person zugeordnet: es braucht einen neuen Fahrer. In der Schicht bleiben: Person MA-02. Führerschein im Team: nicht gelesen."); });
  it("AN : permis lus → qui peut conduire, jamais de détail", () => {
    an(FENSTER, FAHRT); v2WerkzeugeSetzen({ fuehrerscheinStatus: (f) => ({ fahrbereit: !!(f && f.nummer) }) });
    expect(zeile(s({ fuhrpark, fuehrerscheine: { e02: { nummer: "GEHEIM-7" } } })).fahrt).toMatch(/Führerschein gültig: Person MA-02\.$/); expect(JSON.stringify(zeile(s({ fuhrpark, fuehrerscheine: { e02: { nummer: "GEHEIM-7" } } })))).not.toMatch(/GEHEIM/);
    expect(zeile(s({ fuhrpark, fuehrerscheine: {} })).fahrt).toMatch(/Niemand davon hat einen gültigen Führerschein/);
  });
  it("AN : pas conducteur → null ; Fuhrpark absent → « nicht gelesen » ; un Mitarbeiter ne lit aucun nom", () => {
    an(FENSTER, FAHRT); expect(zeile(s(), "e02").fahrt).toBe(null); expect(zeile(s({})).fahrt).toBe("Fahrzeug: nicht gelesen."); expect(zeile(s(), "e01", "ma").fahrt).not.toMatch(/MA-0/);
  });
  it("seul dans la Schicht ; Zuordnung d'un autre jour ignorée", () => {
    const q = fahrtQuellen({ fuhrpark }), o = { person: "e01", engagementId: "x", zuteilungen: [], tag: H, name: () => "?" };
    expect(fahrtFolge(q, o)).toMatch(/Sonst ist niemand/); expect(fahrtFolge(q, { ...o, tag: "2026-12-15" })).toBe(null);
  });
});
