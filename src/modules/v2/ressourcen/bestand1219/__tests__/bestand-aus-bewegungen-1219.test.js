// K-BESTAND-BEWEGUNG (compte 3, 19.12.2026) — décision D11(b). Clé fix:bestand_aus_bewegungen_1219 (AUS), combinée à fix:bestand_ungelesen_1219.
// « Avant » = la réf git NOMMÉE reprise/pose-1218-n-essai (origin), résolue à l'exécution. Contre-épreuves : copies mutées (chaque bloc trouvé 1 fois).
// Données INVENTÉES. TZ=UTC et TZ=Europe/Berlin, sous wache. Aucun PGlite. L'outil artikelStand est REPRODUIT (logic.js importe la paie).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { materialAusApp } from "../../lesen/materialLesen.js";
import { bestandGemeinsam } from "../bestandGemeinsam.js";
import { V2_BESTAND_UNGELESEN_1219 } from "../ungelesen.js";
import { V2_BESTAND_AUS_BEWEGUNGEN_1219, AUS_BEWEGUNGEN_TEXT } from "../ausBewegungen.js";
import { schichtSegment } from "../../../kern/index.js";
import { basisOrdner } from "../../../../../__tests__/_basisDatei.js";   // C2-ROUGES-URGENT (21.12) : les copies d'avant hors de src/ (course ENOENT des parcours de src/)

const WURZEL = path.resolve(__dirname, "../../../../../..");
const REF = "origin/reprise/pose-1218-n-essai";
const git = (p) => execFileSync("git", ["show", `${REF}:${p}`], { cwd: WURZEL, encoding: "utf8" });
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const D = "src/modules/v2/ressourcen";
const DATEIEN = [`${D}/lesen/materialLesen.js`, `${D}/bestand1219/bestandGemeinsam.js`];
const KOPIEN_ORDNER = basisOrdner(WURZEL);
const schreiben = (rel, inhalt) => KOPIEN_ORDNER.datei(rel, inhalt);   // rel = la place d'avant (imports relatifs résolus depuis elle)
const einmal = (s, alt, neu) => { expect(s.split(alt).length - 1, `Block ${alt.slice(0, 40)} genau 1×`).toBe(1); return s.replace(alt, () => neu); };
const B = {}, M = {};
beforeAll(async () => {
  B.lesen = (await import(/* @vite-ignore */ schreiben(`${D}/lesen/_basis_bew_lesen_tmp.js`, git(DATEIEN[0])))).materialAusApp;
  B.gemeinsam = (await import(/* @vite-ignore */ schreiben(`${D}/bestand1219/_basis_bew_gem_tmp.js`, git(DATEIEN[1])))).bestandGemeinsam;
  // contre-épreuves : copies mutées de NOS sources
  const aus = lies(`${D}/bestand1219/ausBewegungen.js`);
  schreiben(`${D}/bestand1219/_mut_ohneschalter_tmp.js`, einmal(aus, "ungelesenAn && !bestandLesbar && stand && Number.isFinite(stand.imLager) && bewegungAn() &&", "ungelesenAn && !bestandLesbar && stand && Number.isFinite(stand.imLager) &&"));
  const lesen = lies(DATEIEN[0]).replace("../bestand1219/ausBewegungen.js", "../bestand1219/_mut_ohneschalter_tmp.js");
  M.stockOhneSchalter = (await import(/* @vite-ignore */ schreiben(`${D}/lesen/_mut_lesen1_tmp.js`, lesen))).materialAusApp;
  const lesen0 = einmal(lies(DATEIEN[0]), "&& !ausBew) ? null :", "&& !ausBew) ? 0 :");
  M.nullDurch0 = (await import(/* @vite-ignore */ schreiben(`${D}/lesen/_mut_lesen2_tmp.js`, lesen0))).materialAusApp;
  const gem = einmal(lies(DATEIEN[1]), "${bewQ(art)} — ${fehltMax} ${fehltMax === 1", "${\"\"} — ${fehltMax} ${fehltMax === 1");
  const gem2 = einmal(gem, "${bewQ(art)} — reicht", "${\"\"} — reicht");
  M.ohneLabel = (await import(/* @vite-ignore */ schreiben(`${D}/bestand1219/_mut_gem_tmp.js`, gem2))).bestandGemeinsam;
  const gem3 = einmal(lies(DATEIEN[1]), "bewegungAn() && art && art.imLagerQuelle", "art && art.imLagerQuelle");
  M.labelOhneSchalter = (await import(/* @vite-ignore */ schreiben(`${D}/bestand1219/_mut_gem3_tmp.js`, gem3))).bestandGemeinsam;
});
afterAll(() => KOPIEN_ORDNER.weg());
afterEach(() => schalterLeserSetzen(null));
const J = (x) => JSON.parse(JSON.stringify(x));
const setzen = (ung, bew) => schalterLeserSetzen(() => ({ ...(ung ? { [V2_BESTAND_UNGELESEN_1219]: "an" } : {}), ...(bew ? { [V2_BESTAND_AUS_BEWEGUNGEN_1219]: "an" } : {}) }));

// l'outil artikelStand : même règle que logic.js (bestandRoh = zahl || 0 ; Ausgabe +, Rückgabe − ; imLager = max(0, bestand − draußen))
const zahlWie = (m) => { if (m == null || m === "") return null; const x = String(m).replace(/,/g, ".").match(/-?\d+(\.\d+)?/); return x ? parseFloat(x[0]) : null; };
const artikelStand = (a, bew) => {
  const b = zahlWie(a && a.bestand) || 0; const je = {};
  for (const x of bew || []) if (x && x.artikelId === a.id) je[x.baustelle] = (je[x.baustelle] || 0) + (x.typ === "rueckgabe" ? -1 : 1) * (zahlWie(x.menge) || 0);
  let dr = 0; const jb = {}; for (const [k, v] of Object.entries(je)) if (v > 0) { jb[k] = v; dr += v; }
  return { bestand: b, draussen: dr, defekt: 0, imLager: Math.max(0, b - dr), jeBaustelle: jb };
};
const W = { artikelStand };
const BEW = [{ artikelId: "a-funk", typ: "ausgabe", baustelle: "Nord", menge: 1 }];
// 3 cas de données
const DATEN = {
  lesbar: { inventar: [{ id: "a-funk", name: "Funkgerät", bestand: 5 }], bewegungen: BEW },
  illesibleMitBewegung: { inventar: [{ id: "a-funk", name: "Funkgerät", bestand: "abc" }], bewegungen: BEW },
  illesibleOhneBewegung: { inventar: [{ id: "a-funk", name: "Funkgerät", bestand: null }], bewegungen: [] },
};
const KOMBIS = [["AUS", "AUS", false, false], ["AUS", "AN", false, true], ["AN", "AUS", true, false], ["AN", "AN", true, true]];
const NACHT = schichtSegment("2026-12-15", "22:00", "06:00");
const gemeinsam = (art, fn = bestandGemeinsam) => fn({ bedarfe: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, posten: [{ zeilenId: "z1", artikelId: "a-funk", name: "Funkgerät", menge: 1 }] }], artikel: art, reservierungen: [] });

describe("① 4 combinaisons de clés × 3 cas de données (lecteur)", () => {
  for (const [un, bn, ung, bew] of KOMBIS) for (const [dn, d] of Object.entries(DATEN)) {
    it(`ungelesen ${un} · bewegung ${bn} · ${dn}`, () => {
      setzen(ung, bew);
      const a = materialAusApp(d, W).artikel[0];
      const neu = ung && bew && dn === "illesibleMitBewegung";
      if (dn === "lesbar") { expect(a.imLager).toBe(4); expect("imLagerQuelle" in a).toBe(false); }
      else if (neu) { expect(a.imLager).toBe(0); expect(a.imLagerQuelle).toBe("bewegungen"); }
      else if (ung) { expect(a.imLager).toBe(null); expect("imLagerQuelle" in a).toBe(false); }
      else { expect(a.imLager).toBe(0); expect("imLagerQuelle" in a).toBe(false); }
    });
  }
});

describe("② texte à l'écran (vue commune)", () => {
  it("AN+AN, illisible + calculé : « aus Bewegungen berechnet » dans la phrase", () => {
    setzen(true, true);
    const r = gemeinsam(materialAusApp(DATEN.illesibleMitBewegung, W).artikel);
    expect(r.artikel[0].satz).toContain(`(${AUS_BEWEGUNGEN_TEXT})`);
    expect(AUS_BEWEGUNGEN_TEXT).toBe("aus Bewegungen berechnet");
  });
  it("AN+AN, illisible sans mouvement : « Bestand nicht gelesen », pas de libellé de calcul", () => {
    setzen(true, true);
    const r = gemeinsam(materialAusApp(DATEN.illesibleOhneBewegung, W).artikel);
    expect(r.artikel[0].satz).toContain("Bestand nicht gelesen"); expect(r.artikel[0].satz).not.toContain(AUS_BEWEGUNGEN_TEXT);
  });
  it("AN+AN, stock lisible : phrase inchangée (= avant)", () => {
    setzen(true, true);
    expect(J(gemeinsam(materialAusApp(DATEN.lesbar, W).artikel))).toEqual(J(gemeinsam(B.lesen(DATEN.lesbar, W).artikel, B.gemeinsam)));
  });
});

describe("③ AUS = octet identique à l'« avant » (réf nommée), quel que soit l'état de fix:bestand_ungelesen_1219", () => {
  for (const ung of [false, true]) for (const [dn, d] of Object.entries(DATEN)) {
    it(`ta clé AUS · ungelesen ${ung ? "AN" : "AUS"} · ${dn} : lecteur ET vue commune = avant`, () => {
      setzen(ung, false);
      expect(J(materialAusApp(d, W))).toEqual(J(B.lesen(d, W)));
      expect(J(gemeinsam(materialAusApp(d, W).artikel))).toEqual(J(gemeinsam(B.lesen(d, W).artikel, B.gemeinsam)));
    });
  }
  it("ta clé AN mais ungelesen AUS : aussi identique à l'avant (rien n'est « nicht gelesen » à nuancer)", () => {
    setzen(false, true);
    for (const d of Object.values(DATEN)) expect(J(materialAusApp(d, W))).toEqual(J(B.lesen(d, W)));
  });
  it("clé absente / carte cassée : identique", () => {
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); });
    for (const d of Object.values(DATEN)) expect(J(materialAusApp(d, W))).toEqual(J(B.lesen(d, W)));
  });
});

describe("④ contre-épreuves : le MÊME contrôle est VERT sur la vraie source et ROUGE sur la source mutée", () => {
  // chaque contrôle prend la fonction à éprouver (vraie ou mutée)
  const kontrollen = {
    label: (gem) => { setzen(true, true); expect(gemeinsam(materialAusApp(DATEN.illesibleMitBewegung, W).artikel, gem).artikel[0].satz).toContain(AUS_BEWEGUNGEN_TEXT); },
    stockBeiAus: (lesen) => { setzen(true, false); const a = lesen(DATEN.illesibleMitBewegung, W).artikel[0]; expect(a.imLager).toBe(null); expect("imLagerQuelle" in a).toBe(false); },
    labelBeiAus: (gem) => { setzen(true, false); expect(gemeinsam([{ id: "a-funk", name: "Funkgerät", imLager: 0, jeBaustelle: {}, imLagerQuelle: "bewegungen" }], gem).artikel[0].satz).not.toContain(AUS_BEWEGUNGEN_TEXT); },   // champ posé à la main : la vue elle-même garde la clé
    nichtGelesenNull: (lesen) => { setzen(true, true); expect(lesen(DATEN.illesibleOhneBewegung, W).artikel[0].imLager).toBe(null); },
  };
  const rot = (f) => { try { f(); } catch { return true; } return false; };
  it("① libellé « aus Bewegungen berechnet » absent : vrai = vert, muté = ROUGE", () => {
    expect(rot(() => kontrollen.label(bestandGemeinsam))).toBe(false); expect(rot(() => kontrollen.label(M.ohneLabel))).toBe(true);
  });
  it("② stock calculé montré quand ta clé est AUS : vrai = vert, muté = ROUGE (lecteur)", () => {
    expect(rot(() => kontrollen.stockBeiAus(materialAusApp))).toBe(false); expect(rot(() => kontrollen.stockBeiAus(M.stockOhneSchalter))).toBe(true);
  });
  it("②b libellé montré quand ta clé est AUS : vrai = vert, muté = ROUGE (vue commune)", () => {
    expect(rot(() => kontrollen.labelBeiAus(bestandGemeinsam))).toBe(false); expect(rot(() => kontrollen.labelBeiAus(M.labelOhneSchalter))).toBe(true);
  });
  it("③ « nicht gelesen » remplacé par 0 : vrai = vert, muté = ROUGE", () => {
    expect(rot(() => kontrollen.nichtGelesenNull(materialAusApp))).toBe(false); expect(rot(() => kontrollen.nichtGelesenNull(M.nullDurch0))).toBe(true);
  });
});

describe("⑤ fiche et règles", () => {
  it("fiche fix- complète ; clé fix: sans ligne plan.js ; aucun lookbehind", () => {
    const f = lies("docs/schalter/fix-bestand-aus-bewegungen-1219.md");
    expect(f.startsWith(`# ${V2_BESTAND_AUS_BEWEGUNGEN_1219} `)).toBe(true);
    for (const x of ["**Profil**", "Empfehlung: an", "## Rückweg", "## Standardwerte", "Lohn/Projekte : manuell, auf Wunsch des Chefs", "## Les 4 cas"]) expect(f).toContain(x);
    expect(V2_BESTAND_AUS_BEWEGUNGEN_1219.startsWith("fix:")).toBe(true);
    for (const q of [...DATEIEN, `${D}/bestand1219/ausBewegungen.js`]) expect(lies(q)).not.toMatch(/\(\?<[!=]/);
  });
});
