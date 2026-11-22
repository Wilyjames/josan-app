// ============================================================
//  22.11.2026 · M8 nuit, n°723 (coord/zf-mineurs, part LNW de ZF-m3, mesuré par E2) — LA PAUSE DÉCLARÉE SUR LE LNW.
//  Défaut (1b24a72e31) : src/lib/lnw.js#lnwZeile écrit toujours la pause de la RÈGLE (60 sur 21:00–09:45), même
//  quand l'Ist libéré « ok » porte une pause DÉCLARÉE (45) ; ni pauseQuelle ni signal d'écart.
//  Clé client read_from["zeit:lnw_pause_deklariert_1122"] (fiche docs/schalter/zeit-lnw-pause-deklariert-1122.md).
//   · AUS (absente ou toute autre valeur que « an ») : la ligne d'aujourd'hui, OCTET POUR OCTET (empreinte md5 de
//     dix cas inventés, relevée sur 1b24a72e31) ;
//   · AN : la pause déclarée de l'Ist « ok », jamais sous le minimum légal (ArbZG § 4), pauseQuelle + signal ;
//   · témoins : un Ist NON « ok » ne change rien (ligne entière identique) ; sans pause déclarée, rien ne change ;
//     un Kunde qui ne relie pas son LN aux Ist-Zeiten, rien ne change.
//  DONNÉES INVENTÉES. Aucun montant.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { lnwZeile } from "../../lib/lnw.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { arbzgArbeitsMinuten } from "../../lib/arbzg.js";

const KEY = "zeit:lnw_pause_deklariert_1122";
const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [KEY]: wert }));
afterEach(() => schalterLeserSetzen(null));

const HEUTE = "2026-11-22";
const KUNDE = { name: "Prüfkunde (erfunden)", lnwMitIstzeiten: true };
const OHNE_IST = { name: "Planfolge-Kunde (erfunden)" };
const E = (id, von, bis, extra = {}) => ({ id, datum: "2026-11-10", name: `Erfunden ${id}`, von, bis, funktion: "100 SI", status: "", ...extra });
const zeile = (e, rec, kunde = KUNDE) => lnwZeile(e, { kunde, ist: rec === undefined ? null : { [e.id]: rec }, heute: HEUTE });

// dix cas inventés : nuit / jour, Ist ok avec et sans pause, Ist non ok, pause invalide, Kunde sans Ist, Helfer, sans heures
const FAELLE = [
  [E("n1", "21:00", "09:45"), { von: "21:00", bis: "09:45", st: "ok", pause: 45 }],
  [E("n2", "07:00", "15:00"), { von: "07:00", bis: "15:00", st: "ok", pause: 15 }],
  [E("n3", "21:00", "09:45"), { von: "21:00", bis: "09:45", st: "ok" }],
  [E("n4", "21:00", "09:45"), { von: "21:00", bis: "09:45", st: "offen", pause: 45 }],
  [E("n5", "06:00", "18:00"), { von: "06:00", bis: "18:00", abgleich: "abweichung", pause: 0 }],
  [E("n6", "07:00", "15:00"), { von: "07:00", bis: "15:00", st: "ok", pause: "abc" }],
  [E("n7", "21:00", "09:45"), { von: "21:00", bis: "09:45", st: "ok", pause: 45 }, OHNE_IST],
  [E("n8", "07:00", "15:00", { funktion: "200 ARB" }), { von: "07:00", bis: "15:00", st: "ok", pause: 10 }],
  [E("n9", "", ""), undefined],
  [E("n10", "22:00", "06:30"), { von: "22:00", bis: "06:30", abgleich: "ok", pause: 20 }],
];
// M3 dsqm : la pause déclarée n'entre qu'à partir du 01.12.2026 (LNW_PAUSE_DEKLARIERT_AB) ; les cas AN se jouent en décembre
const DEZ = "2026-12-08";
const dez = ([e, ...rest]) => [{ ...e, datum: DEZ }, ...rest];
const abdruck = () => createHash("md5").update(JSON.stringify(FAELLE.map(([e, r, k]) => zeile(e, r, k)))).digest("hex");
const MD5_1B24 = "2530597c14fe5febe107972f8c5e9c6d";

describe("n°723 · AUS = la ligne d'aujourd'hui, octet pour octet", () => {
  it("clé absente : l'empreinte des dix cas est celle de 1b24a72e31", () => { karte(undefined); expect(abdruck()).toBe(MD5_1B24); });
  it("toute autre valeur que « an » (aus, ein, AN, true) : la même empreinte", () => {
    for (const w of ["aus", "ein", "AN", true, ""]) { karte(w); expect(abdruck(), String(w)).toBe(MD5_1B24); }
  });
  it("AUS, Ist ok avec pause déclarée 45 : le LNW porte la règle (60), sans pauseQuelle ni signal", () => {
    karte(undefined);
    const r = zeile(...FAELLE[0]);
    expect(r.zeile.pause).toBe("60");
    expect("pauseQuelle" in r.zeile).toBe(false);
    expect(r.offen.some((o) => o.feld.startsWith("pause_"))).toBe(false);
  });
});

describe("n°723 · AN = la pause déclarée de l'Ist « ok », jamais sous le minimum légal, et l'écart se dit", () => {
  it("Ist ok, pause déclarée 45 sur 21:00–09:45 : le LNW porte 45 (règle 60), pauseQuelle « erklaert », écart vrai", () => {
    karte("an");
    const z = zeile(...dez(FAELLE[0])).zeile;
    expect(z.pause).toBe("45");
    expect(z.pauseQuelle).toBe("erklaert");
    expect(z.pauseRegel).toBe("60");
    expect(z.pauseAbweichung).toBe(true);
  });
  it("… le signal : une entrée NON obligatoire « Pause prüfen » (nom, date, les deux nombres) ; rien ne se bloque", () => {
    karte("an");
    const r = zeile(...dez(FAELLE[0]));
    const s = r.offen.filter((o) => o.feld === "pause_n1");
    expect(s).toHaveLength(1);
    expect(s[0].pflicht).toBe(false);
    expect(s[0].label).toBe("Pause prüfen — Erfunden n1, 08.12.2026: im Nachweis 45 Min., Pausenregel 60 Min.");
    expect(s[0].grund).toMatch(/erklärte Pause, die von der Pausenregel abweicht/);
    karte(undefined); const aus = zeile(...dez(FAELLE[0]));
    expect(r.blockiert).toBe(aus.blockiert);
  });
  it("… les heures du LNW suivent la pause déclarée (net = brut − 45, et non − 60)", () => {
    karte(undefined); const aus = zeile(...dez(FAELLE[0])).zeile.stunden.svs;
    karte("an"); const an = zeile(...dez(FAELLE[0])).zeile.stunden.svs;
    expect(aus).toBe((765 - 60) / 60);
    expect(an).toBe((765 - 45) / 60);
  });
  it("plancher légal : 15 min déclarées sur 8 h brut → 30 (pauseQuelle « mindest ») ; égal à la règle, mais signalé", () => {
    karte("an");
    const r = zeile(...dez(FAELLE[1]));
    expect(r.zeile.pause).toBe("30");
    expect(r.zeile.pauseQuelle).toBe("mindest");
    expect(r.zeile.pauseAbweichung).toBe(false);
    const s = r.offen.find((o) => o.feld === "pause_n2");
    expect(s && s.pflicht).toBe(false);
    expect(s.grund).toMatch(/erklärte Pause \(15 Min\.\) liegt unter dem gesetzlichen Mindestmaß.*\(30 Min\.\)/);
  });
  it("plancher légal : 20 min déclarées sur 8 h 30 de nuit → 30 ; sur 12 h 45 → 45 (jamais en dessous)", () => {
    karte("an");
    expect(zeile(...dez(FAELLE[9])).zeile.pause).toBe("30");
    const z = zeile(E("n11", "21:00", "09:45", { datum: DEZ }), { von: "21:00", bis: "09:45", st: "ok", pause: 20 }).zeile;
    expect(z.pause).toBe("45"); expect(z.pauseQuelle).toBe("mindest"); expect(z.pauseAbweichung).toBe(true);
  });
  it("une pause déclarée plus longue que la règle passe aussi (75 sur 12 h 45), signalée", () => {
    karte("an");
    const r = zeile(E("n12", "21:00", "09:45", { datum: DEZ }), { von: "21:00", bis: "09:45", st: "ok", pause: 75 });
    expect(r.zeile.pause).toBe("75"); expect(r.zeile.pauseQuelle).toBe("erklaert");
    expect(r.offen.some((o) => o.feld === "pause_n12")).toBe(true);
  });
  it("une pause déclarée égale à la règle : même pause, pauseQuelle « erklaert », aucun signal", () => {
    karte("an");
    const r = zeile(E("n13", "21:00", "09:45", { datum: DEZ }), { von: "21:00", bis: "09:45", st: "ok", pause: 60 });
    expect(r.zeile.pause).toBe("60"); expect(r.zeile.pauseQuelle).toBe("erklaert"); expect(r.zeile.pauseAbweichung).toBe(false);
    expect(r.offen.some((o) => o.feld.startsWith("pause_"))).toBe(false);
  });
  it("le plancher est la loi : > 6 h → 30, > 9 h → 45 ; les mêmes seuils que lib/arbzg.js sous la marche paie de 10 h", async () => {
    const { arbzgMindestPause } = await import("../../lib/lnwPauseDeklariert.js");
    expect([0, 360, 361, 540, 541, 600, 765].map(arbzgMindestPause)).toEqual([0, 0, 30, 30, 45, 45, 45]);
    for (let b = 0; b < 600; b++) expect(b - arbzgMindestPause(b), String(b)).toBe(arbzgArbeitsMinuten(b));
  });
});

describe("n°723 · témoins (verts avant comme après) : ce qui ne change pas sous AN", () => {
  const gleich = (fall0) => { const fall = dez(fall0); karte(undefined); const aus = JSON.stringify(zeile(...fall)); karte("an"); const an = JSON.stringify(zeile(...fall)); return [an, aus]; };
  it("Ist NON « ok » (offen) portant une pause 45 : ligne entière identique à AUS (la règle, 60)", () => {
    const [an, aus] = gleich(FAELLE[3]); expect(an).toBe(aus); expect(JSON.parse(an).zeile.pause).toBe("60");
  });
  it("Ist NON « ok » (abweichung) portant une pause 0 : ligne entière identique à AUS", () => { const [an, aus] = gleich(FAELLE[4]); expect(an).toBe(aus); });
  it("Ist ok SANS pause déclarée, ou pause illisible : identique", () => {
    for (const f of [FAELLE[2], FAELLE[5]]) { const [an, aus] = gleich(f); expect(an).toBe(aus); }
  });
  it("Kunde qui ne relie pas son LN aux Ist-Zeiten (plan seul) : identique", () => { const [an, aus] = gleich(FAELLE[6]); expect(an).toBe(aus); });
  it("Helfer (hors du papier) et Schicht sans heures : identiques", () => {
    for (const f of [FAELLE[7], FAELLE[8]]) { const [an, aus] = gleich(f); expect(an).toBe(aus); }
  });
});

describe("M3 dsqm · la borne du 01.12.2026 : novembre (clos) AN = AUS ; décembre AN = la pause déclarée", () => {
  it("novembre : sous AN, l'empreinte des dix cas (datés du 10.11.2026) reste celle de 1b24a72e31", () => { karte("an"); expect(abdruck()).toBe(MD5_1B24); });
  it("novembre : Ist ok 45 / 15 / 20 / 75 → la règle, sans pauseQuelle ni signal ; décembre : 45 / 30 / 45 / 75", () => {
    karte("an");
    const faelle = [["21:00", "09:45", 45, "45"], ["07:00", "15:00", 15, "30"], ["21:00", "09:45", 20, "45"], ["21:00", "09:45", 75, "75"]];
    for (const [von, bis, p, dezErw] of faelle) {
      const e = E(`b${p}`, von, bis), rec = { von, bis, st: "ok", pause: p };
      const nov = zeile(e, rec);
      karte(undefined); const aus = zeile(e, rec); karte("an");
      expect(JSON.stringify(nov), `novembre ${von}–${bis} pause ${p}`).toBe(JSON.stringify(aus));
      expect(zeile({ ...e, datum: DEZ }, rec).zeile.pause, `décembre ${von}–${bis} pause ${p}`).toBe(dezErw);
    }
  });
  it("la borne exacte : 30.11.2026 → la règle ; 01.12.2026 → la pause déclarée", () => {
    karte("an");
    const rec = { von: "21:00", bis: "09:45", st: "ok", pause: 45 };
    expect(zeile(E("g1", "21:00", "09:45", { datum: "2026-11-30" }), rec).zeile.pause).toBe("60");
    expect(zeile(E("g2", "21:00", "09:45", { datum: "2026-12-01" }), rec).zeile.pause).toBe("45");
  });
});
