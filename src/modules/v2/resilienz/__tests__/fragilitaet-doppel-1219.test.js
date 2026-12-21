// ============================================================
//  c3/fragilitaet-doppel-1219 (19.12.2026) — entfernen / besteZuteilung et une double affectation DÉJÀ présente dans le
//  plan réel. Constat de K-SZENARIEN-ECHT : sur le monde de banc inventé (_echtWelt.js : MA-01 deux fois le lundi soir,
//  Nord + Süd), retirer MA-04, MA-05 ou MA-06 levait « Resilienz: Doppelbelegung im Ergebnis (Programmfehler) » : le reste
//  figé du plan (`fest`) portait la double affectation, ce n'était pas une faute du calcul.
//
//  CE QUE LE BANC TIENT (aucune base figée : tout est montré par le comportement, AUS contre AN).
//   ① la clé fix:fragilitaet_doppel_1219 : lue « an » seulement ;
//   ② AUS = hier : la double affectation existante lève, comme avant ; aucun champ ajouté ;
//   ③ AN : plus de levée ; le calcul se fait sans la personne retirée ; la double affectation existante est rendue en
//     CONSTAT (personne + jour, aucun id) ; pour les personnes que AUS calculait déjà, AN = AUS au champ ajouté près ;
//   ④ sans double affectation dans le plan : AN = AUS (au champ vide près), pour chaque personne retirée ;
//   ⑤ la règle de comptage : un conflit qui touche une affectation NOUVELLE se voit toujours (« plus que fest seul ») ;
//   ⑥ la source : marquée, sans lookbehind, sans paie.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { lauf, _laufLeeren } from "../../anschluss/echt.js";
import { entfernen, bestehendeDoppelbelegung } from "../fragilitaet.js";
import { besteZuteilung } from "../ersatz.js";
import { zuteilungKonflikte } from "../../kern/index.js";
import { FRAGILITAET_DOPPEL, fragilitaetDoppelAn } from "../doppelSchalter.js";

const CLE = "fix:fragilitaet_doppel_1219";
const ECHT = "concept:v2_echte_daten_1217";
const H = "2026-12-15";
const FEHLER = "Resilienz: Doppelbelegung im Ergebnis (Programmfehler)";
const PERSONEN = ["e01", "e02", "e03", "e04", "e05", "e06"];

/** L'entrée réelle (lecture anschluss) du monde de banc ; `ohneDoppel` : MA-04 prend la place de MA-01 à Süd le lundi. */
function eingabe({ ohneDoppel = false } = {}) {
  const st = echtStand();
  if (ohneDoppel) { st.weeks[0].blocks[1].pers[0].perDay[0] = { funktion: "SIPO", gemeldet: "MA-04", maId: "e04" }; st.week = st.weeks[0]; }
  _laufLeeren();
  return lauf(st, { heute: H }).a.eingabe;
}
const welt = (e) => ({ bedarfe: e.bedarfe, ressourcen: e.ressourcen, quellen: e.quellen });
const raus = (e, id) => entfernen(welt(e), { zuteilungen: e.zuteilungen }, { ohne: [id] });
const karte = (extra = {}) => _readFromFuerBank({ [ECHT]: "an", ...extra });
const ohneFeld = (r) => { const { bestehendeDoppelbelegung: _weg, ...rest } = r; return rest; };

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("① la clé", () => {
  it("son nom ; lue « an » seulement", () => {
    expect(FRAGILITAET_DOPPEL).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(fragilitaetDoppelAn(), JSON.stringify(k)).toBe(false);
    }
    _readFromFuerBank({ [CLE]: "an" }); expect(fragilitaetDoppelAn()).toBe(true);
  });
});

describe("② AUS = hier", () => {
  it("le plan réel a une double affectation (MA-01, lundi soir) : elle est bien dans l'entrée", () => {
    karte();
    const e = eingabe();
    expect(zuteilungKonflikte(e.zuteilungen).map((k) => k.ressourceId)).toEqual(["e01"]);
  });
  for (const v of [undefined, "aus", "AN"]) {
    it(`clé ${v === undefined ? "absente" : `« ${v} »`} : retirer MA-04/05/06 lève comme hier ; MA-01/02/03 se calculent, sans champ ajouté`, () => {
      karte(v === undefined ? {} : { [CLE]: v });
      const e = eingabe();
      for (const id of ["e04", "e05", "e06"]) expect(() => raus(e, id), id).toThrow(FEHLER);
      for (const id of ["e01", "e02", "e03"]) expect(raus(e, id), id).not.toHaveProperty("bestehendeDoppelbelegung");
    });
  }
  it("besteZuteilung directe, `fest` portant la double affectation : lève (AUS)", () => {
    karte();
    const e = eingabe();
    const doppel = e.zuteilungen.filter((z) => z.ressourceId === "e01");
    const andere = [...new Set(e.zuteilungen.filter((z) => !doppel.includes(z)).map((z) => z.engagementId))];
    expect(() => besteZuteilung(welt(e), { engagements: andere.slice(0, 1), fest: doppel })).toThrow(FEHLER);
  });
});

describe("③ AN : la double affectation existante devient un constat", () => {
  it("retirer chacune des 6 personnes : plus aucune levée ; le constat dit la personne et le jour, sans id", () => {
    karte({ [CLE]: "an" });
    const e = eingabe();
    for (const id of PERSONEN) {
      const r = raus(e, id);
      expect(r.ohne, id).toEqual([id]);
      expect(r.bestehendeDoppelbelegung, id).toEqual([{ person: "MA-01", tag: "Mo 14.12.", text: "Bereits doppelt eingeteilt: MA-01 (Mo 14.12.)" }]);
      expect(JSON.stringify(r.bestehendeDoppelbelegung), id).not.toMatch(/\be0\d\b|KW51-2026\||v2·|v2-/);
    }
  });
  it("MA-04 retiré : son engagement (Ost, mercredi) est calculé sans lui", () => {
    karte({ [CLE]: "an" });
    const e = eingabe();
    const r = raus(e, "e04");
    expect(r.betroffen.length).toBeGreaterThan(0);
    for (const b of r.betroffen) {
      expect(b.direkt.map((d) => d.ressourceId)).toEqual(["e04"]);
      for (const z of (b.ersatz ? b.ersatz.zuteilungen : [])) expect(z.ressourceId).not.toBe("e04");
    }
  });
  it("MA-01/02/03 (que AUS calculait déjà) : AN = AUS, au champ ajouté près", () => {
    karte(); const e0 = eingabe(); const aus = Object.fromEntries(["e01", "e02", "e03"].map((id) => [id, raus(e0, id)]));
    karte({ [CLE]: "an" }); const e1 = eingabe();
    for (const id of ["e01", "e02", "e03"]) expect(ohneFeld(raus(e1, id)), id).toEqual(aus[id]);
  });
});

describe("④ sans double affectation : AN = AUS", () => {
  it("chaque personne retirée : même résultat ; le constat AN est vide", () => {
    karte(); const e0 = eingabe({ ohneDoppel: true });
    expect(zuteilungKonflikte(e0.zuteilungen)).toEqual([]);
    const aus = Object.fromEntries(PERSONEN.map((id) => [id, raus(e0, id)]));
    karte({ [CLE]: "an" }); const e1 = eingabe({ ohneDoppel: true });
    for (const id of PERSONEN) {
      const r = raus(e1, id);
      expect(r.bestehendeDoppelbelegung, id).toEqual([]);
      expect(ohneFeld(r), id).toEqual(aus[id]);
    }
  });
});

describe("⑤ la règle de comptage", () => {
  const seg = (a, b) => ({ von: a, bis: b });
  const z = (r, e, s) => ({ ressourceId: r, engagementId: e, segment: s, rolle: "100" });
  it("paires (nouveau,nouveau) + (nouveau,fest) + (fest,fest) : « plus que fest seul » ⇔ un conflit touche le nouveau", () => {
    const fest = [z("p1", "A", seg(0, 60)), z("p1", "B", seg(30, 90))];             // la double affectation existante
    expect(zuteilungKonflikte(fest)).toHaveLength(1);
    const sauber = [z("p2", "C", seg(0, 60))];
    expect(zuteilungKonflikte([...sauber, ...fest])).toHaveLength(1);                 // = fest seul : toléré sous AN
    const neuGegenFest = [z("p1", "C", seg(40, 50))];
    expect(zuteilungKonflikte([...neuGegenFest, ...fest]).length).toBeGreaterThan(1);  // touche le nouveau : lève toujours
    const neuGegenNeu = [z("p3", "C", seg(0, 60)), z("p3", "D", seg(10, 20))];
    expect(zuteilungKonflikte([...neuGegenNeu, ...fest]).length).toBeGreaterThan(1);
  });
  it("bestehendeDoppelbelegung : un `anzeige` qui est l'id (personne sans Kürzel), une clé name:, un UUID → « Person ohne Namen »", () => {
    const fest = [z("3f2c9a10-0000-4000-8000-000000000001", "A", seg(29954700, 29955180)), z("3f2c9a10-0000-4000-8000-000000000001", "B", seg(29954700, 29955180))];
    for (const anzeige of ["3f2c9a10-0000-4000-8000-000000000001", "name:echte person", "3F2C9A10-1111-4000-8000-000000000009"]) {
      const r = bestehendeDoppelbelegung({ ressourcen: [{ id: "3f2c9a10-0000-4000-8000-000000000001", eigenschaften: { anzeige } }] }, fest);
      expect(r.map((x) => x.person), anzeige).toEqual(["Person ohne Namen"]);
      expect(JSON.stringify(r)).not.toMatch(/3f2c9a10|name:/i);
    }
  });
  it("bestehendeDoppelbelegung : personne sans nom → « Person ohne Namen », jamais l'id", () => {
    const fest = [z("p1", "A", seg(29954700, 29955180)), z("p1", "B", seg(29954700, 29955180))];
    expect(bestehendeDoppelbelegung({ ressourcen: [] }, fest)).toEqual([{ person: "Person ohne Namen", tag: "Mo 14.12.", text: "Bereits doppelt eingeteilt: Person ohne Namen (Mo 14.12.)" }]);
  });
});

describe("⑥ la source", () => {
  const R = path.resolve(__dirname, "..");
  it("ersatz.js : la seule règle changée est marquée ; aucun lookbehind ; aucune paie", () => {
    for (const n of ["ersatz.js", "fragilitaet.js", "doppelSchalter.js"]) {
      const s = fs.readFileSync(path.join(R, n), "utf8");
      expect(s.includes("(?<!") || s.includes("(?<="), n).toBe(false);
      expect(s, n).not.toMatch(/lohn|woche\.js|pglite/i);
    }
    const e = fs.readFileSync(path.join(R, "ersatz.js"), "utf8");
    expect(e.split("\n").filter((l) => l.includes("FRAGILITAET-DOPPEL")).length).toBe(4);
    expect(e).toContain(`throw new Error("${FEHLER}")`);
  });
});
