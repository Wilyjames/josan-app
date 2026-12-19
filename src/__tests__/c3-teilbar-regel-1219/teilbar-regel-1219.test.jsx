// ============================================================
//  c3 · K-TEILBAR-REGEL (19.12.2026) — concept §19.1 l. 1483 : « toute règle inconnue reste à vérifier ».
//
//  CE QUE LE BANC TIENT.
//   ① la clé fix:v2_teilbar_regel_1219 : lue « an » seulement ;
//   ② AUS à l'octet, mesuré dans le même passage (pas de BASIS figé) : verdicts réels identiques clé absente / « aus » / « AN » ;
//     clé AN : SEUL le motif de l'équipe partiellement couverte change — remis à la phrase d'avant, la sortie EST celle d'AUS
//     (états, heures, compteurs, tout le reste à l'octet) ;
//   ③ AN : équipe partiellement couverte → les deux lectures (« falls teilbar, sind 8 Std. von 16 Std. besetzbar ») ; équipe sans
//     aucun poste couvert, équipe complète, Teilbarkeit connue (explicite, équipes nommées) → aucun mot de plus ;
//   ④ teilbarkeit() : explicite, équipes, Leistungsart non lue, règle passée (avec et sans version), règle inconnue ; la table
//     livrée est VIDE et gelée (aucune règle inventée, D5/D13) ;
//   ⑤ la source : teilbarRegel.js sans import ; teilbarSchalter.js n'importe que la carte ; motor.js sans import neuf ;
//     sans lookbehind ; fiche complète.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { echteVerdikte, _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { personalPruefen } from "../../modules/v2/personal/motor.js";
import { teilbarkeit, TEILBAR_REGELN } from "../../modules/v2/personal/teilbarRegel.js";
import { teilbarRegelAn, TEILBAR_REGEL_SCHALTER } from "../../modules/v2/personal/teilbarSchalter.js";

const CLE = "fix:v2_teilbar_regel_1219";
const ECHT = "concept:v2_echte_daten_1217";
const H = "2026-12-15";
const WURZEL = path.resolve(__dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const ALT = (teil, std) => `Team nicht vollständig: ${teil} fehlt. Ohne diese Funktion kann das ganze Team nicht arbeiten (${std} betroffen).`;
const NEU = "Team nicht vollständig: 1 × 150 fehlt. Teilbarkeit zu prüfen (keine Regel für diese Leistung): als unteilbar gerechnet kann das ganze Team nicht arbeiten (16 Std. betroffen); falls teilbar, sind 8 Std. von 16 Std. besetzbar.";

/** Lundi 14.12 : un poste de Nord ouvert, seule la personne restante de Nord disponible → Nord en partie couverte, Süd vide. */
function welt() {
  const st = structuredClone(echtStand());
  const pd = st.weeks[0].blocks[0].pers[1].perDay[0];
  st.weeks[0].blocks[0].pers[1].perDay[0] = { funktion: pd.funktion };
  const bleibt = st.weeks[0].blocks[0].pers[0].perDay[0].maId;
  for (const id of Object.keys(st.verf)) if (id !== bleibt) st.verf[id]["2026-12-14"] = "nein";
  st.week = st.weeks[0];
  return st;
}
const verdikte = (karte, st = welt()) => { _readFromFuerBank({ [ECHT]: "an", ...karte }); try { _laufLeeren(); } catch { /* pas de cache */ } return echteVerdikte(st, { heute: H }); };

beforeEach(() => { _readFromFuerBank(null); try { _laufLeeren(); } catch { /* */ } });
afterAll(() => { _readFromFuerBank(null); try { _laufLeeren(); } catch { /* */ } });

describe("① la clé", () => {
  it("son nom ; lue « an » seulement", () => {
    expect(TEILBAR_REGEL_SCHALTER).toBe(CLE);
    for (const v of [undefined, "aus", "AN", "true", true, 1, "an "]) { _readFromFuerBank(v === undefined ? {} : { [CLE]: v }); expect(teilbarRegelAn(), String(v)).toBe(false); }
    _readFromFuerBank({ [CLE]: "an" }); expect(teilbarRegelAn()).toBe(true);
  });
});

describe("② AUS à l'octet", () => {
  it("verdicts réels : clé absente / « aus » / « AN » identiques", () => {
    const ref = JSON.stringify(verdikte({}));
    expect(ref).toContain(ALT("1 × 150", "16 Std."));
    for (const v of ["aus", "AN"]) expect(JSON.stringify(verdikte({ [CLE]: v })), v).toBe(ref);
  });
  it("AN : seul le motif de l'équipe partiellement couverte change ; remis à l'ancienne phrase, la sortie EST celle d'AUS", () => {
    const aus = JSON.stringify(verdikte({}));
    const an = JSON.stringify(verdikte({ [CLE]: "an" }));
    expect(an).not.toBe(aus);
    expect(an.split(NEU).length - 1).toBe(1);
    expect(an.split(NEU).join(ALT("1 × 150", "16 Std."))).toBe(aus);
  });
});

describe("③ AN : les deux lectures, seulement là où ça change le résultat", () => {
  it("Nord (un poste sur deux couvert) : les deux lectures ; Süd (aucun poste couvert) : la phrase d'avant ; états inchangés", () => {
    const v = verdikte({ [CLE]: "an" });
    const nord = v.find((x) => x.baustelle === "Nord" && x.zustand === "nicht_moeglich");
    const sued = v.find((x) => x.baustelle === "Süd" && x.zustand === "nicht_moeglich");
    expect(JSON.stringify(nord)).toContain(NEU);
    expect(JSON.stringify(sued)).toContain(ALT("1 × 100, 1 × 150", "16 Std."));
    expect(JSON.stringify(sued)).not.toContain("Teilbarkeit");
    expect(v.map((x) => x.zustand)).toEqual(verdikte({}).map((x) => x.zustand));
  });
  it("le monde sans manque : aucun mot de plus", () => {
    const st = structuredClone(echtStand());
    expect(JSON.stringify(verdikte({ [CLE]: "an" }, st))).toBe(JSON.stringify(verdikte({}, structuredClone(echtStand()))));
  });
  const SEG = { von: 29440000, bis: 29440480 };
  const bedarf = (extra = {}) => ({ engagementId: "E1", baustelle: "B", segment: SEG, posten: [{ funktion: "R", anzahl: 1 }, { funktion: "SI", anzahl: 1 }], ...extra });
  const person = (id, f) => ({ typ: "person", id, eigenschaften: { funktionen: { [f]: { gueltig: [{ von: 0, bis: 99999999 }], offen: [], abgelaufen: [], gesperrt: [] } } }, verfuegbar: [{ von: 0, bis: 99999999 }] });
  const motiv = (b) => JSON.stringify(personalPruefen({ bedarfe: [b], ressourcen: [person("p1", "R")], zuteilungen: [], quellen: {} }));
  it("moteur : `teilbarZuPruefen` + équipe en partie couverte → les deux lectures ; sans le drapeau → la phrase d'avant", () => {
    const mit = motiv(bedarf({ teilbarZuPruefen: true }));
    const ohne = motiv(bedarf());
    expect(ohne).toContain("Ohne diese Funktion kann das ganze Team nicht arbeiten (16 Std. betroffen).");
    expect(mit).toContain("Teilbarkeit zu prüfen (keine Regel für diese Leistung): als unteilbar gerechnet kann das ganze Team nicht arbeiten (16 Std. betroffen); falls teilbar, sind 8 Std. von 16 Std. besetzbar.");
    expect(mit.replace(/Teilbarkeit zu prüfen \(keine Regel für diese Leistung\): als unteilbar gerechnet kann das ganze Team nicht arbeiten \(16 Std\. betroffen\); falls teilbar, sind 8 Std\. von 16 Std\. besetzbar\./, "Ohne diese Funktion kann das ganze Team nicht arbeiten (16 Std. betroffen).")).toBe(ohne);
  });
  it("moteur : aucun poste couvert → même avec le drapeau, la phrase d'avant (les deux lectures donnent 0)", () => {
    const leer = (b) => JSON.stringify(personalPruefen({ bedarfe: [b], ressourcen: [], zuteilungen: [], quellen: {} }));
    expect(leer(bedarf({ teilbarZuPruefen: true }))).toBe(leer(bedarf()));
  });
});

describe("④ teilbarkeit()", () => {
  it("explicite, équipes nommées, Leistungsart non lue, règle inconnue", () => {
    expect(teilbarkeit({ teilbar: true })).toEqual({ teilbar: true, quelle: "explizit" });
    expect(teilbarkeit({ teilbar: false })).toEqual({ teilbar: false, quelle: "explizit" });
    expect(teilbarkeit({ posten: [{ funktion: "R", team: "A" }] })).toEqual({ teilbar: false, quelle: "Teams" });
    expect(teilbarkeit({ posten: [{ funktion: "R" }] })).toEqual({ teilbar: null, quelle: "zu_pruefen", grund: "Leistungsart nicht gelesen" });
    expect(teilbarkeit({ leistungsart: "Sicherung" })).toEqual({ teilbar: null, quelle: "zu_pruefen", grund: "keine Regel für diese Leistungsart" });
    expect(teilbarkeit(null)).toEqual({ teilbar: null, quelle: "zu_pruefen", grund: "Leistungsart nicht gelesen" });
  });
  it("une règle PASSÉE (banc) s'applique, la version d'abord ; la table livrée est VIDE et gelée", () => {
    const R = { Sicherung: false, "Sicherung@2": true };
    expect(teilbarkeit({ leistungsart: "Sicherung" }, R)).toEqual({ teilbar: false, quelle: "Regel" });
    expect(teilbarkeit({ leistungsart: "Sicherung", bedarfVersion: "2" }, R)).toEqual({ teilbar: true, quelle: "Regel" });
    expect(teilbarkeit({ leistungsart: "Sicherung", bedarfVersion: "3" }, R)).toEqual({ teilbar: false, quelle: "Regel" });
    expect(Object.keys(TEILBAR_REGELN)).toEqual([]);
    expect(Object.isFrozen(TEILBAR_REGELN)).toBe(true);
  });
});

describe("⑤ la source et la fiche", () => {
  const code = (p) => lies(p).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
  it("teilbarRegel.js sans import ; teilbarSchalter.js : la carte seulement ; motor.js sans import neuf ; sans lookbehind", () => {
    expect(code("src/modules/v2/personal/teilbarRegel.js")).not.toMatch(/^\s*import\b/m);
    expect([...code("src/modules/v2/personal/teilbarSchalter.js").matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1])).toEqual(["../../../lib/schalterKarte.js"]);
    expect(code("src/modules/v2/personal/motor.js")).not.toMatch(/teilbarRegel|teilbarSchalter|schalterKarte/);
    for (const p of ["src/modules/v2/personal/teilbarRegel.js", "src/modules/v2/personal/teilbarSchalter.js", "src/modules/v2/personal/motor.js", "src/modules/v2/szenario/gesamt.js"]) {
      const c = code(p);
      expect(c.includes("(?<!") || c.includes("(?<="), p).toBe(false);
      expect(c, p).not.toMatch(/supabase|from\s+["'][^"']*lohn/i);
    }
  });
  it("fiche : titre « # `clé` — », Profil, Rückweg, Standardwerte, Empfehlung, Lohn/Projekte", () => {
    const t = lies("docs/schalter/fix-v2-teilbar-regel-1219.md");
    expect(t.split("\n")[0]).toMatch(/^# `fix:v2_teilbar_regel_1219` — /);
    for (const m of ["**Profil**", "**Rückweg**", "Standardwerte", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(t, m).toContain(m);
  });
});
