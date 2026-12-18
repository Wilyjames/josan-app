// V2 · PERSONAL · banc d'ÉGALITÉ AN/AUS de la clé concept:v2_perf_1219 (compte 2, F13, concept 16.4).
// AN : `personalPruefen({ schnell: true })` = recherche suchenSchnell.js + jugements mis en mémoire (urteilGedaechtnis)
// + affectations rangées par personne. AUS : le moteur d'avant. Exigence : la MÊME sortie à l'octet (JSON entier :
// verdicts, motifs dans l'ordre, affectations, knoten, vollstaendig), sur 200 mondes :
//   · 120 mondes tirés au hasard (graine fixe) qui couvrent CHAQUE branche du juge (titre gültig/offen/abgelaufen/fehlt/
//     gesperrt, registre non lu, sperren, nein, unsicher, verfuegbar, baustellen, fiktiv, plan hors demande, plan sur la
//     demande, zweitfunktion, teilbar, équipes nommées, protégés), la moitié avec une petite borne `grenzeKnoten`
//     (arrêt à la borne : même nœud d'arrêt, même meilleure solution partielle) ;
//   · 60 variantes de kriseWelt (sites, SI partagés, protégés), dont 20 à borne petite ;
//   · 20 grosseWelt (semaines de l'app passées par le vrai chemin de lecture), dont 2 de taille réelle et 6 à borne petite.
// Puis : clé AUS (carte vide, carte « aus ») → `suchenSchnell` jamais appelé (même chemin) et gesamtPruefen identique.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";

const aufrufe = { n: 0 };
vi.mock("../suchenSchnell.js", async (orig) => {
  const m = await orig();
  return { ...m, suchenSchnell: (...a) => { aufrufe.n += 1; return m.suchenSchnell(...a); } };
});

const { personalPruefen } = await import("../motor.js");
const { IMMER, NACHT, GELESEN, seg, person, bedarf } = await import("./_welt.js");
const { kriseWelt } = await import("../../ansicht/kriseWelt.js");
const { grosseWelt } = await import("../../anschluss/mess/grosseWelt.js");
const { lauf, _laufLeeren } = await import("../../anschluss/echt.js");
const { gesamtPruefen, personalBedarf } = await import("../../szenario/gesamt.js");
const { schalterLeserSetzen } = await import("../../../../lib/schalterKarte.js");
const { V2_PERF_SCHALTER } = await import("../perfSchalter.js");

function zufall(seed) {   // mulberry32 (déterministe)
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const H = 3600000;
const TAGE = ["2026-12-14", "2026-12-15", "2026-12-16"];
const UHR = [["22:00", "06:00"], ["06:00", "14:00"], ["14:00", "22:00"], ["18:00", "02:00"]];
const FUNK = ["SI", "SA", "R", "BAE"];
const SITES = ["A", "B", "C", "D"];

/** Un monde du moteur tiré au hasard : toutes les branches de `kandidatPruefen` et de la pose du plan. */
function zufallsWelt(seed) {
  const r = zufall(seed);
  const w = (p) => r() < p;
  const pick = (l) => l[Math.floor(r() * l.length)];
  const segs = Array.from({ length: 2 + Math.floor(r() * 4) }, () => seg(pick(TAGE), ...pick(UHR)));
  const bedarfe = [];
  const nE = 2 + Math.floor(r() * 5);
  for (let i = 0; i < nE; i++) {
    const posten = Array.from({ length: 1 + Math.floor(r() * 3) }, (_, j) => [pick(FUNK), 1 + Math.floor(r() * 2), w(0.3) ? `t${j % 2}` : undefined]);
    bedarfe.push(bedarf(`E${i}`, posten, pick(segs), { baustelle: pick(SITES), ...(w(0.3) ? { geschuetzt: true } : {}), ...(w(0.15) ? { teilbar: true } : {}) }));
  }
  if (w(0.2)) bedarfe.push(bedarfe[0]);   // doublon de Bedarf
  const ressourcen = [];
  const nP = 3 + Math.floor(r() * 7);
  for (let i = 0; i < nP; i++) {
    const id = `P${String(i).padStart(2, "0")}`;
    const fs = FUNK.filter(() => w(0.45));
    const p = person(id, fs);
    const e = p.eigenschaften;
    for (const f of fs) {
      const q = e.funktionen[f];
      const s0 = pick(segs);
      const art = Math.floor(r() * 6);
      if (art === 1) { q.gueltig = [{ von: s0.von - 48 * H, bis: s0.von + H }]; q.abgelaufen = [{ von: s0.von + H, bis: s0.bis + 48 * H }]; }
      else if (art === 2) { q.gueltig = []; q.offen = IMMER; if (w(0.5)) q.fehlt = IMMER; }
      else if (art === 3) { q.gueltig = [{ von: s0.von - 48 * H, bis: s0.von + 2 * H }]; q.offen = [{ von: s0.von + 2 * H, bis: s0.bis + 48 * H }]; q.abgelaufen = [{ von: s0.von + 2 * H, bis: s0.bis + 48 * H }]; }
      else if (art === 4) q.gesperrt = [{ von: s0.von, bis: s0.von + H }];
      else if (art === 5) q.gueltig = [{ von: s0.von - 10 * H, bis: s0.von + 3 * H }];
    }
    if (w(0.08)) e.funktionen = null;
    if (w(0.15)) e.sperren = [{ von: pick(segs).von - H, bis: pick(segs).von + H }];
    if (w(0.15)) e.nein = [{ von: pick(segs).von - H, bis: pick(segs).von + H }];
    if (w(0.2)) e.unsicher = [{ von: pick(segs).von - H, bis: pick(segs).von + H }];
    if (w(0.15)) p.verfuegbar = [{ von: pick(segs).von - H, bis: pick(segs).bis + H }];
    if (w(0.3)) e.baustellen = SITES.filter(() => w(0.5));
    if (w(0.1)) e.fiktiv = true;
    ressourcen.push(p);
    if (w(0.05)) ressourcen.push(p);   // personne doublée
  }
  const zuteilungen = [];
  for (const p of ressourcen) {
    if (w(0.2)) { const s0 = pick(segs); zuteilungen.push({ ressourceId: p.id, engagementId: `X${zuteilungen.length}`, segment: { von: s0.von + (w(0.5) ? 0 : 9 * H), bis: s0.bis + (w(0.5) ? 0 : 9 * H) }, rolle: "SI" }); }
    if (w(0.25)) { const b = pick(bedarfe); const f = pick(b.posten).funktion; zuteilungen.push({ ressourceId: p.id, engagementId: b.engagementId, segment: { ...b.segment }, rolle: f, ...(w(0.15) ? { zweitfunktion: true } : {}) }); }
  }
  const quellen = w(0.85) ? { ...GELESEN } : { ...GELESEN, Qualifikationen: "nicht gelesen" };
  return { bedarfe, ressourcen, zuteilungen, quellen, ...(w(0.2) ? { regeln: { ruheMinuten: pick([0, 480, 660, 720]) } } : {}) };
}

/** kriseWelt mélangée : sites, SI partagés, protégés, une ou deux équipes de plus. */
function kriseVariante(seed) {
  const r = zufall(seed);
  const k = kriseWelt();
  const sites = ["A", "B", "C", "D", "E"];
  const extra = Math.floor(r() * 3);
  const engagements = [...k.engagements, ...Array.from({ length: extra }, (_, i) => ({ ...k.engagements[0], engagementId: sites[3 + i], baustelle: sites[3 + i], geschuetzt: r() < 0.5 }))]
    .map((e) => ({ ...e, ...(r() < 0.3 ? { geschuetzt: !e.geschuetzt } : {}) }));
  const ressourcen = k.personal.ressourcen.map((p) => ({ ...p, eigenschaften: { ...p.eigenschaften, baustellen: sites.slice(0, 3 + extra).filter(() => r() < 0.6) } }));
  for (let i = 0; i < Math.floor(r() * 4); i++) ressourcen.push(person(`Z${i}`, r() < 0.5 ? ["R"] : ["SI", "R"], { baustellen: sites.filter(() => r() < 0.5) }));
  return { ...k.personal, ressourcen, bedarfe: engagements.map(personalBedarf) };
}

/** grosseWelt passée par le vrai chemin de lecture (clé AUS) → l'entrée exacte que gesamtPruefen donne au moteur. */
function grosseEingabe(o) {
  _laufLeeren();
  const stand = grosseWelt(o);
  const { welt } = lauf(stand, { heute: "2026-12-15" });
  return { ...welt.personal, bedarfe: welt.engagements.map(personalBedarf) };
}

const gleich = (eingabe, extra = {}) => {
  const aus = personalPruefen({ ...eingabe, ...extra });
  const an = personalPruefen({ ...eingabe, ...extra, schnell: true });
  expect(an.suche).toEqual(aus.suche);
  expect(JSON.stringify(an)).toBe(JSON.stringify(aus));
  return aus.suche;
};

describe("F13 · concept:v2_perf_1219 — égalité AN/AUS à l'octet (200 mondes)", () => {
  beforeEach(() => { schalterLeserSetzen(() => ({})); });
  afterAll(() => { schalterLeserSetzen(null); });
  const stat = { abgebrochen: 0, voll: 0 };

  it("120 mondes du moteur, toutes branches du juge ; la moitié à petite borne", () => {
    for (let i = 0; i < 120; i++) {
      const s = gleich(zufallsWelt(19000 + i), i % 2 ? { grenzeKnoten: 1 + (i * 7) % 60 } : {});
      s.vollstaendig ? stat.voll++ : stat.abgebrochen++;
    }
  });
  it("60 variantes de kriseWelt, dont 20 à petite borne", () => {
    for (let i = 0; i < 60; i++) {
      const s = gleich(kriseVariante(1219 + i), i % 3 === 0 ? { grenzeKnoten: 2 + i } : {});
      s.vollstaendig ? stat.voll++ : stat.abgebrochen++;
    }
  });
  it("20 grosseWelt (vrai chemin de lecture), 2 de taille réelle, 6 à petite borne", () => {
    for (let i = 0; i < 20; i++) {
      const gross = i < 2;
      const e = grosseEingabe({ kaesten: gross ? 30 : 4 + (i % 7), personen: gross ? 90 : 10 + 3 * (i % 7), seed: 1217 + i, offen: 0.04 + (i % 5) * 0.03, doppelt: 0.02 + (i % 4) * 0.02 });
      const s = gleich(e, i >= 14 ? { grenzeKnoten: 50 + 100 * i } : {});
      s.vollstaendig ? stat.voll++ : stat.abgebrochen++;
    }
  }, 120000);
  it("les deux issues sont couvertes : recherche complète ET arrêt à la borne", () => {
    expect(stat.voll).toBeGreaterThan(20);
    expect(stat.abgebrochen).toBeGreaterThan(20);
  });
});

describe("F13 · clé AUS : même chemin, même résultat", () => {
  afterAll(() => { schalterLeserSetzen(null); });
  it("carte vide, carte illisible, « aus » : suchenSchnell n'est jamais appelé et gesamtPruefen ne change pas", () => {
    const welt = kriseWelt();
    const karten = [() => ({}), () => { throw new Error("x"); }, () => ({ [V2_PERF_SCHALTER]: "aus" }), () => ({ [V2_PERF_SCHALTER]: "AN" })];
    schalterLeserSetzen(() => ({}));
    const referenz = JSON.stringify(gesamtPruefen(kriseWelt()));
    for (const k of karten) {
      schalterLeserSetzen(k); aufrufe.n = 0;
      expect(JSON.stringify(gesamtPruefen(welt))).toBe(referenz);
      expect(aufrufe.n).toBe(0);
    }
  });
  it("clé « an » : gesamtPruefen passe par suchenSchnell et rend la même sortie", () => {
    schalterLeserSetzen(() => ({}));
    const referenz = JSON.stringify(gesamtPruefen(kriseWelt()));
    schalterLeserSetzen(() => ({ [V2_PERF_SCHALTER]: "an" })); aufrufe.n = 0;
    expect(JSON.stringify(gesamtPruefen(kriseWelt()))).toBe(referenz);
    expect(aufrufe.n).toBe(1);
  });
});
