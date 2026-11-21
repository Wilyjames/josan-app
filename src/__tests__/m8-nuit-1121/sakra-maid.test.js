// ============================================================
//  NUIT 21.11.2026 (M8.ma, relève 3) — n°148 · LE RÔLE SAKRA ET « LN fehlt » JUGÉS AU NOM.
//
//  Deux fiches au même nom, deux personnes (m1 Sicherungsposten, m2 Sakra).
//   · « Suis-je le Sakra de ce Kasten ? » : `sakraOf` (woche.js:1101) rend le NOM du Sakra, et les
//     écrans comparent ce nom au mien (MaPlan.jsx sakraHeute et darfLn ; Plan.jsx lnZeile et binSakra) :
//     m1 reçoit les gestes du Sakra (LN déposer, vue Sakra) sur le Kasten de m2.
//   · « LN fehlt » : `lnOffenFuerMa` → `lnEintraege` → `sakraSchichten` (ln/logic.js) juge la
//     responsabilité au nom : m1 voit « LN fehlt » pour la Schicht de m2. `lnZiel` (ma/lnZiel.js) mène
//     au Kasten trouvé par le nom.
//  DÉCIDÉ (M3 yh6f, OUI CODER n°148) : maId, AUS = nom. Clé NEUVE `ma:sakra_maid_1121`, AUS.
//  Règle : celle du Plan (`istMeineSchicht`). Sans maId de session : le nom, comme aujourd'hui.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { lnOffenFuerMa } from "../../modules/ln/logic.js";
import { lnZiel } from "../../modules/ma/lnZiel.js";
import { sakraOf, weekEinsaetze } from "../../lib/woche.js";
import { _readFromFuerBank } from "../../data/backendFlag.js"; import { sakraMaIdAktiv } from "../../lib/sakraMaId.js";

const KLE = "ma:sakra_maid_1121";
const NAME = "Max Probe";
const lies = (p) => { try { return fs.readFileSync(path.resolve(process.cwd(), p), "utf8"); } catch { return ""; } };
const lade = () => import("../../lib/sakraMaId.js").catch(() => ({}));
const leer = () => Array.from({ length: 7 }, () => ({}));
const HEUTE = new Date("2026-10-10T10:00:00.000Z");   // la semaine du 28.09 est passée
/** Kasten 0 « Nord » (lundi) : m1 seul, Sicherungsposten — équipe sans Sakra, m1 répond du LN.
 *  Kasten 1 « Süd » (mardi) : m2 Sakra (150 SA) et m1 Sicherungsposten — le LN est à m2. */
function welt() {
  const kasten = (titel, d, pers) => { const t = leer(); t[d] = { uhrzeit: "07:00-16:00", kunde: "Kunde Erfunden" };
    const ti = leer().map(() => ""); ti[d] = titel;
    return { titles: ti, days: t, pers: pers.map((pd) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? pd : {})) })) }; };
  return { weeks: [{ tag: "28.09-04.10.26", monday: new Date("2026-09-28T00:00:00.000Z").toISOString(),
    blocks: [kasten("Baustelle Nord", 0, [{ gemeldet: NAME, maId: "m1", funktion: "100 SI" }]),
      kasten("Baustelle Süd", 1, [{ gemeldet: NAME, maId: "m2", funktion: "150 SA" }, { gemeldet: NAME, maId: "m1", funktion: "100 SI" }])] }],
    stammdaten: { mitarbeiter: [{ id: "m1", name: NAME }, { id: "m2", name: NAME }] } };
}
// Complément (bus pvbk / le05) : ln/logic.js est PUR (graphe T40) — la clé se lit dans ln/hooks.js `useMaLnOffen`, qui ne passe
// le maId que clé « an ». `offen` rejoue exactement cette décision (le banc ci-dessous vérifie que hooks.js la porte).
const offen = (maId) => lnOffenFuerMa({ data: welt(), name: NAME, maId: sakraMaIdAktiv(maId) ? maId : "", heute: HEUTE }).map((f) => f.baustelle).sort();

afterEach(() => _readFromFuerBank(null));

describe("NUIT 21.11 · n°148 — deux homonymes = deux personnes (clé an)", () => {
  it("« LN fehlt » : m1 = Nord seulement, m2 = Süd seulement", () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(offen("m1")).toEqual(["Baustelle Nord"]);
    expect(offen("m2")).toEqual(["Baustelle Süd"]);
  });
  it("sans maId de session : le nom, comme aujourd'hui", () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(offen(undefined)).toEqual(["Baustelle Nord", "Baustelle Süd"]);
  });
  it("le Sakra du Kasten Süd est m2 : m1 ne l'est pas, m2 l'est", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const { sakraBinIch } = await lade();
    expect(typeof sakraBinIch).toBe("function");
    const w = welt(); const week = w.weeks[0]; const all = weekEinsaetze(week);
    const sak = sakraOf(week, 1, 1, w.stammdaten, all);
    expect(sakraBinIch(sak, { eins: all, block: 1, tag: 1 }, NAME, "m1")).toBe(false);
    expect(sakraBinIch(sak, { eins: all, block: 1, tag: 1 }, NAME, "m2")).toBe(true);
    expect(sakraBinIch(null, { eins: all, block: 0, tag: 0 }, NAME, "m1")).toBe(false);
  });
  it("l'équipe du Sakra m2 (Anwesenheit) garde son collègue homonyme m1", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const { istIchZelle } = await lade();
    const all = weekEinsaetze(welt().weeks[0]);
    const team = all.filter((x) => x.block === 1 && x.tag === 1 && !istIchZelle(x, NAME, "m2"));
    expect(team.map((x) => x.maId)).toEqual(["m1"]);
  });
  it("lnZiel mène au Kasten de l'entrée (déjà celle de la personne), pas au premier homonyme du jour", () => {
    _readFromFuerBank({ [KLE]: "an" });
    const w = welt();
    const f = lnOffenFuerMa({ data: w, name: NAME, maId: "m1", heute: HEUTE })[0];
    expect(lnZiel(w.weeks, f, NAME, "m1")).toEqual({ wi: 0, block: 0, tag: 0 });
  });
  it("les écrans passent par le juge maId : MaPlan (4 : sakraHeute, « Du bist Sakra », gestes du jour, darfLn), Plan (3) + l'équipe du Sakra dans les deux, — App.jsx N'EST PAS touché (complément : zahlfeld-reste fige ses deux appels useMaLnOffen)", () => {
    const ma = lies("src/modules/ma/MaPlan.jsx"), pl = lies("src/modules/maDesign2/plan/Plan.jsx"), app = lies("src/legacy/App.jsx");
    expect((ma.match(/sakraBinIch\(sak,/g) || []).length).toBe(4);
    expect((pl.match(/sakraBinIch\(sak,/g) || []).length).toBe(3);   // lnZeile, « Sakra: <Name> », binSakra
    expect((ma.match(/istIchZelle\(x,/g) || []).length).toBe(1); expect((pl.match(/istIchZelle\(x,/g) || []).length).toBe(1);   // l'équipe du Sakra (Anwesenheit)
    // Complément (le05) : la tête de la ligne « gestes du jour » garde son texte d'avant (bancs aud-d07-g2-003 et g2-app-quelle) ;
    // le juge maId est dans le corps, en premier. Une seule occurrence, et c'est celle-là.
    expect((ma.match(/gleicherName\(sak\.name,\s*name\)/g) || []).length).toBe(1);
    expect(ma).toContain('{isToday&&sak&&gleicherName(sak.name,name)&&!abwT&&bst.st!=="abgelehnt"&&(()=>{ if(!sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id))return null;');
    expect(pl).not.toMatch(/gleicherName\(sak\.name,\s*name\)/);
    // Complément (pvbk) : le compteur « LN fehlt » d'App (MaGrosseWarnung, portail MA) reste AU NOM, même clé « an » — le banc
    // src/__tests__/audit-perf-20261104/zahlfeld-reste.test.js fige ces deux appels, et les bancs ne se touchent pas. Écart déclaré à M3.
    expect(app).toContain("const lnFehlt=useMaLnOffen({data,name,antraege})||[];");
    expect(app).toContain("const maLnOffen=useMaLnOffen({data,name,antraege});");
  });
});

describe("NUIT 21.11 · n°148 — clé AUS : le nom, comme aujourd'hui (témoin des cartes)", () => {
  it.each([["absente", undefined], ["vide", ""], ["« aus »", "aus"], ["« ein »", "ein"], ["true", true], ["« AN »", "AN"]])(
    "carte %s : m1 voit « LN fehlt » pour Nord ET Süd, et passe pour le Sakra de Süd", async (_n, wert) => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      expect(offen("m1")).toEqual(["Baustelle Nord", "Baustelle Süd"]);
      const { sakraBinIch } = await lade();
      expect(typeof sakraBinIch).toBe("function");
      const w = welt(); const week = w.weeks[0]; const all = weekEinsaetze(week);
      expect(sakraBinIch(sakraOf(week, 1, 1, w.stammdaten, all), { eins: all, block: 1, tag: 1 }, NAME, "m1")).toBe(true);
    });

  it("la clé se lit `schalterAn(CLÉ) === true` dans un try/catch, et elle a sa fiche", () => {
    const src = lies("src/lib/sakraMaId.js");
    expect(src).toMatch(/try \{ return schalterAn\(SAKRA_MAID\) === true; \} catch \{ return false; \}/);
    expect(src).toContain(`"${KLE}"`);
    expect(lies("docs/schalter/ma-sakra-maid-1121.md")).toContain(KLE);
  });
});

describe("NUIT 21.11 · n°148 complément — ln/logic.js reste pur ; la clé se lit dans ln/hooks.js", () => {
  it("ln/logic.js n'importe ni sakraMaId.js ni backendFlag ; il lit sakraMaIdRein.js (qui n'importe que format.js)", () => {
    const lg = lies("src/modules/ln/logic.js"), rein = lies("src/lib/sakraMaIdRein.js");
    expect(lg).not.toMatch(/lib\/sakraMaId\.js/);
    expect(lg).toContain('import { meineZelleImTeam, lnZustaendigPerson } from "../../lib/sakraMaIdRein.js";');
    expect([...rein.matchAll(/from "([^"]+)"/g)].map((m) => m[1])).toEqual(["./format.js"]);
  });
  it("useMaLnOffen ne passe le maId que clé « an » (sakraMaIdAktiv)", () => {
    expect(lies("src/modules/ln/hooks.js")).toContain('lnOffenFuerMa({ data, name, lnState: q.data || {}, antraege, maId: sakraMaIdAktiv(maId) ? maId : "" })');
  });
  it("istMeineZelle (pur) = istMeineSchicht (Plan) sur les mêmes cas", async () => {
    const { istMeineZelle } = await import("../../lib/sakraMaIdRein.js");
    const { istMeineSchicht } = await import("../../modules/einsatzsteuerung/meineSchicht.js");
    const faelle = [[{ name: NAME, maId: "m1" }, "m1"], [{ name: NAME, maId: "m2" }, "m1"], [{ name: NAME }, "m1"], [{ name: "Anders" }, "m1"],
      [{ name: NAME, maId: "m1" }, ""], [{ name: "Anders", maId: "m1" }, "m1"], [null, "m1"]];
    for (const [e, id] of faelle) expect(istMeineZelle(e, id, NAME)).toBe(istMeineSchicht(e, { id }, NAME));
  });
});
