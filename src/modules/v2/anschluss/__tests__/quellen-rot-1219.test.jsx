// ============================================================
//  BANC R2 · croisement QUELLEN « rien d'inventé » (19.12.2026) + arbitrages COORD — sous echte AN :
//   ① Lage voll › Experte › « Objekte der Rechnung » : aucune Kennung (v2·…) en texte ;
//   ② Dokumentdeckung : aucun Einsatz bestimmbar (source non lue) → « nicht gemessen », jamais « 0 % · 0 von n » ;
//   ③ MZ, lecture en échec : « Eigene Aufgaben: nicht gelesen », jamais « Keine eigene Aufgabe offen » / « Geprüft: 0 … » / « 0 » ;
//   ④ « Quellen prüfen » : rien de lu → « nicht gelesen », jamais « · 0 » ;
//   Einsatzbereitschaft non mesurée → la ligne entière (pas de « 0 Std. Teilteams ») ; Vergleich sur liste vide → jamais
//   « Alle Schichten bereit », ni « 0 Std. », ni « 0 von 0 ».
//  AUS (clé echte) : le texte d'avant. Données inventées (_echtWelt.js), aucun nom.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { experte, kennzahlen } from "../../ansicht/lage/modell.js";
import { quellenPruefenDazu } from "../../ansicht/lagekopf/LageKopfDetails.jsx";
import { mzModell } from "../../ansicht/mz/modell.js";
import { echterVergleich, _laufLeeren } from "../echt.js";
import { echtStand } from "./_echtWelt.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); _laufLeeren(); });
const AN = { "concept:v2_echte_daten_1217": "an", "fix:v2_lage_null_1219": "an" };
const AUS = { "fix:v2_lage_null_1219": "an" };
const V = (id, quellen) => ({ id, kurz: "v2·512c", baustelle: "Nord", tag: "Mo 14.12.", zustand: "zu_bestaetigen", fehlend: [], quellen, segment: { von: 0, bis: 480 } });
const UNGELESEN = { Wochenplan: "gelesen", "Mitarbeiter-Dokumente": "nicht gelesen" };
const wert = (ks, key) => ks.find((k) => k.key === key);

describe("① Experte › Objekte : aucune Kennung", () => {
  it("AN : « Baustelle · Tag », sans v2·… ; AUS : comme avant", () => {
    karte(AN);
    const an = experte({ kopie: false, verdikte: [V("a", {}), { ...V("b", {}), baustelle: "" }] }).objekte;
    expect(an.join(" | ")).not.toMatch(/v2·/);
    expect(an).toEqual(["Nord · Mo 14.12.", "ein Einsatz · Mo 14.12."]);
    karte(AUS);
    expect(experte({ kopie: false, verdikte: [V("a", {})] }).objekte).toEqual(["v2·512c · Nord · Mo 14.12."]);
  });
});

describe("② Dokumentdeckung · Einsatzbereitschaft", () => {
  it("AN : rien de bestimmbar → « nicht gemessen », ligne entière ; Einsatzbereitschaft non mesurée → sans « 0 Std. »", () => {
    karte(AN);
    const ks = kennzahlen([V("a", UNGELESEN), V("b", UNGELESEN)]);
    expect(wert(ks, "dokument")).toMatchObject({ wert: "nicht gemessen", basis: "" });
    expect(wert(ks, "bereitschaft")).toMatchObject({ wert: "nicht gemessen", basis: "" });
  });
  it("AN : une source lue partout → le vrai chiffre reste", () => {
    karte(AN);
    const ks = kennzahlen([V("a", { Wochenplan: "gelesen" })]);
    expect(wert(ks, "dokument").wert).toMatch(/^100\s?%/);
    expect(wert(ks, "dokument").basis).toBe("1 von 1 Einsätzen bestimmbar");
  });
  it("AUS : le texte d'avant", () => {
    karte(AUS);
    const ks = kennzahlen([V("a", UNGELESEN)]);
    expect(wert(ks, "dokument").wert).toMatch(/^0\s?%/);
    expect(wert(ks, "bereitschaft").basis).toMatch(/Std\. Teilteams/);
  });
});

describe("③ MZ : lecture en échec", () => {
  it("gelesen false → « nicht gelesen », jamais « keine » ni « Geprüft: 0 »", () => {
    const m = mzModell({ profile: [], verdikte: [], echt: true, gelesen: false });
    expect(m.gelesen).toBe(false);
    expect(m.leer.text).toBe("Eigene Aufgaben: nicht gelesen");
    expect(m.leer.umfang).not.toMatch(/Geprüft: 0|kein Profil/);
    const ok = mzModell({ profile: ["einsatzleiter"], verdikte: [], echt: true, gelesen: true });
    expect("gelesen" in ok).toBe(false);   // lu : la forme d'avant, inchangée
    expect(ok.leer.text).toBe("Keine eigene Aufgabe offen");
  });
});

describe("④ « Quellen prüfen »", () => {
  it("rien de lu → « nicht gelesen » ; lu → le nombre", () => {
    const nicht = renderToStaticMarkup(quellenPruefenDazu([], null, { an: () => true, gelesen: false }));
    expect(nicht).toContain("Quellen prüfen · nicht gelesen");
    expect(nicht).not.toMatch(/· 0/);
    expect(renderToStaticMarkup(quellenPruefenDazu([], null, { an: () => true }))).toContain("Quellen prüfen · 0");
  });
});

describe("Vergleich sur liste vide", () => {
  it("semaine lue sans Schicht : jamais « Alle Schichten bereit », ni « 0 Std. », ni « 0 von 0 »", () => {
    karte(AN);
    const s = echtStand(); const w = { ...s.week, blocks: [] };
    const r = echterVergleich({ ...s, weeks: [w], week: w }, { heute: "2026-12-18" });
    const t = JSON.stringify(r.varianten.map(({ grund, stunden, gefordert, teams, posten }) => ({ grund, stunden, gefordert, teams, posten })));
    expect(t).not.toMatch(/Alle Schichten bereit|"0 Std\.|0 von 0/);
    expect(t).toMatch(/Keine Schicht gelesen/);
  });
  it("semaine réelle : les chiffres restent", () => {
    karte(AN);
    const r = echterVergleich(echtStand(), { heute: "2026-12-18" });
    expect(r.varianten[0].stunden).not.toBe("nicht gelesen");
  });
});

// ---- « 100 · MA-01 » (QUELLEN, arbitrage COORD) : la fonction dans son écriture officielle, « 100 SI », jamais le code nu ----
import { echteVerdikte } from "../echt.js";
import { readFileSync } from "node:fs";
describe("écriture officielle des fonctions", () => {
  it("Lage / Wochenplan : « Team 300 RV + 100 SI », jamais « Team 300 + 100 »", () => {
    karte(AN);
    const teams = echteVerdikte(echtStand(), { heute: "2026-12-18" }).map((v) => v.team).filter(Boolean);
    expect(teams.length).toBeGreaterThan(0);
    for (const t of teams) expect(t).toMatch(/^Team \d{3} [A-ZÄÖÜ]{2,}( \+ \d{3} [A-ZÄÖÜ]{2,})*$/);
    expect(readFileSync(new URL("../EchtAnsicht.jsx", import.meta.url), "utf8")).toContain("{funktionR2(p.funktion)} · {p.wer || tt(\"offen\")}");   // SELBST (19.12) : funktionR2 = funktionsLabel pour un code du catalogue, « eine Funktion » sinon (banc selbst-technisch-1219)
  });
});
