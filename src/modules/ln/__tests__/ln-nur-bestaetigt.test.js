// ============================================================
//  07.11.2026 · LOT « ln-nur-bestaetigt » — décision de le propriétaire (B w1zj) :
//  un Leistungsnachweis n'est demandé QUE pour une Schicht gearbeitet ET
//  bestätigt — passée, ou du jour APRÈS Schichtende. Les autres se listent
//  « nicht möglich » avec leur raison. DONNÉES INVENTÉES (« Berta Muster »).
//
//  ① future → refusée            ② non bestätigt → refusée
//  ③ du jour avant la fin → refusée, après la fin → acceptée
//  ④ bestätigt et passée → acceptée
//  ⑤ Ausfallschicht → refusée (règle de le propriétaire, à confirmer par lui)
//  ⑥ Nachtschicht : finit le lendemain
//  ⑦ « nicht möglich » : chaque refus avec sa raison lisible ; une pièce déjà
//     déposée reste dans la liste des Nachweise, pas dans « nicht möglich »
//  ⑧ le premier dépôt sur une Schicht refusée est refusé par le hook
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { setBestaetigungsTor, BESTAETIGUNG_PFLICHT_AB } from "../../../lib/woche.js";
import * as L from "../logic.js";

const MONTAG = new Date(2026, 10, 2);   // lundi 02.11.2026
const tag = (x = {}) => ({ uhrzeit: "07:00-15:30", kunde: "Muster Bahn", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", ...x });
const woche = (days) => ({
  tag: "02.11-08.11.26", monday: MONTAG.toISOString(),
  blocks: [{ titles: days.map((d) => (d ? "Musterstrecke" : "")), days: days.map((d) => d || {}),
    pers: [{ perDay: days.map((d) => (d ? { gemeldet: "Berta Muster", funktion: "150 SA" } : {})) }] }],
});
const NAME = "Berta Muster";
const JETZT = new Date(2026, 10, 4, 12, 0);   // mercredi 04.11.2026, midi
const tage = (l) => l.map((e) => (e.dd ? e.dd.getDate() : Number(String(e.datum).slice(8, 10)))).sort((a, b) => a - b);

afterEach(() => setBestaetigungsTor(null));

describe("ln-nur-bestaetigt · un LN seulement pour une Schicht gearbeitet ET bestätigt", () => {
  // lun 02 · mar 03 · mer 04 (aujourd'hui) · jeu 05 (future)
  const W = () => woche([tag(), tag(), tag(), tag(), null, null, null]);

  it("① une Schicht future est refusée (zukunft)", () => {
    const l = L.lnEintraege({ weeks: [W()] }, NAME, {}, { heute: JETZT });
    expect(tage(l)).not.toContain(5);
    expect(L.lnNichtMoeglich({ weeks: [W()] }, NAME, {}, { heute: JETZT }).find((n) => n.datum === "2026-11-05").grund).toBe("zukunft");
  });

  it("② une Schicht non bestätigt est refusée (nicht_bestaetigt), et revient dès qu'elle est confirmée", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: BESTAETIGUNG_PFLICHT_AB });   // la porte : personne n'a confirmé
    const l = L.lnEintraege({ weeks: [W()] }, NAME, {}, { heute: JETZT });
    expect(tage(l)).toEqual([]);
    const nm = L.lnNichtMoeglich({ weeks: [W()] }, NAME, {}, { heute: JETZT });
    expect(nm.filter((n) => n.grund === "nicht_bestaetigt").map((n) => n.datum)).toEqual(["2026-11-02", "2026-11-03"]);
    // le temps parle d'abord : le 04 n'est pas fini, le 05 est à venir
    expect(nm.find((n) => n.datum === "2026-11-04").grund).toBe("vor_schichtende");
    expect(nm.find((n) => n.datum === "2026-11-05").grund).toBe("zukunft");
    setBestaetigungsTor(null);
    expect(tage(L.lnEintraege({ weeks: [W()] }, NAME, {}, { heute: JETZT }))).toEqual([2, 3]);
  });

  it("③ le jour même : refusée avant Schichtende, acceptée après", () => {
    expect(tage(L.lnEintraege({ weeks: [W()] }, NAME, {}, { heute: JETZT }))).not.toContain(4);
    expect(L.lnNichtMoeglich({ weeks: [W()] }, NAME, {}, { heute: JETZT }).find((n) => n.datum === "2026-11-04").grund).toBe("vor_schichtende");
    expect(tage(L.lnEintraege({ weeks: [W()] }, NAME, {}, { heute: new Date(2026, 10, 4, 15, 29) }))).not.toContain(4);
    expect(tage(L.lnEintraege({ weeks: [W()] }, NAME, {}, { heute: new Date(2026, 10, 4, 15, 30) }))).toContain(4);
  });

  it("④ bestätigt et passée : acceptée", () => {
    expect(tage(L.lnEintraege({ weeks: [W()] }, NAME, {}, { heute: JETZT }))).toEqual([2, 3]);
    expect(L.istLnPflichtig({ weeks: [W()] }, NAME, { jetzt: JETZT })).toBe(true);
    // rien de passé ni de fini : le Bereich LN ne s'ouvre pas pour rien
    expect(L.istLnPflichtig({ weeks: [W()] }, NAME, { jetzt: new Date(2026, 10, 1, 12, 0) })).toBe(false);
  });

  it("⑤ une Ausfallschicht (bezahlt, unbezahlt, offen) est refusée : pas travaillée", () => {
    for (const st of ["Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Ausfallschicht"]) {
      const w = woche([tag({ status: st }), null, null, null, null, null, null]);
      expect(tage(L.lnEintraege({ weeks: [w] }, NAME, {}, { heute: JETZT })), st).toEqual([]);
      expect(L.lnNichtMoeglich({ weeks: [w] }, NAME, {}, { heute: JETZT })[0].grund, st).toBe("ausfall");
    }
    // Storniert : ni demandée, ni listée (hors du circuit, comme avant)
    const s = woche([tag({ status: "Storniert" }), null, null, null, null, null, null]);
    expect(L.lnEintraege({ weeks: [s] }, NAME, {}, { heute: JETZT })).toEqual([]);
    expect(L.lnNichtMoeglich({ weeks: [s] }, NAME, {}, { heute: JETZT })).toEqual([]);
  });

  it("⑥ une Nachtschicht finit le lendemain", () => {
    const e = { uhrzeit: "22:00-06:00", status: "", wirk: { zaehlt: true } };
    const d = new Date(2026, 10, 3);
    expect(L.lnSchichtEnde(e, d).getTime()).toBe(new Date(2026, 10, 4, 6, 0).getTime());
    expect(L.lnGrund(e, { datum: d, jetzt: new Date(2026, 10, 4, 5, 59) })).toBe("vor_schichtende");
    expect(L.lnGrund(e, { datum: d, jetzt: new Date(2026, 10, 4, 6, 0) })).toBe(null);
  });

  it("⑦ « nicht möglich » : une raison lisible par refus ; une pièce déjà déposée n'y est pas", () => {
    const nm = L.lnNichtMoeglich({ weeks: [W()] }, NAME, {}, { heute: JETZT });
    for (const n of nm) expect(n.text, n.grund).toBe(L.LN_GRUND[n.grund]);
    expect(nm.map((n) => n.datum)).toEqual(["2026-11-04", "2026-11-05"]);
    const key = "02.11-08.11.26|0|3";
    const st = { [key]: { st: "hochgeladen", fileId: "f1" } };
    expect(tage(L.lnEintraege({ weeks: [W()] }, NAME, st, { heute: JETZT }))).toContain(5);
    expect(L.lnNichtMoeglich({ weeks: [W()] }, NAME, st, { heute: JETZT }).map((n) => n.datum)).toEqual(["2026-11-04"]);
  });

  it("⑧ le premier dépôt sur une Schicht refusée est refusé ; l'écran liste « Nicht möglich »", () => {
    const hooks = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
    expect(hooks).toContain('if (eintrag && eintrag.grund && !eintrag.rec) throw new Error(LN_GRUND[eintrag.grund] || "Leistungsnachweis nicht möglich");');
    const schirm = readFileSync(new URL("../components/SakraLnBereich.jsx", import.meta.url), "utf8");
    expect(schirm).toContain('data-anker="ln-sakra.nicht-moeglich"');
    expect(schirm).toContain('{tt("Nicht möglich")}');
  });
});
