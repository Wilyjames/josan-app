// P076-F1 / 046-2 / P086-1 — la Lage (et la QM-Übersicht) disaient pour toujours « Mitarbeiter nicht planbar —
// nicht gemessen », « Nachweis läuft vor einer geplanten Schicht ab — nicht gemessen » et « Auffälligkeit in den
// Dokumenten des Datencenters — nicht gemessen » : la coque (`menueWelt`) ne posait jamais ces trois sources.
// Attendu : mesurées comme au GF-Cockpit, pour les profils qui en ont la règle ; absentes tant que rien n'est lu.
import { describe, it, expect, beforeEach } from "vitest";
import { APP, zeile, klammerAb, ausfuehren, jsxAusfuehren } from "./_app.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { nichtPlanbar } from "../../modules/verwaltung/logic.js";
import { radarQuellenFuerSchale } from "../../modules/verwaltung/radarSchale.js";
import { brauchtQuelle, entscheidungenFuer } from "../../lib/entscheidungen.js";

const JETZT = new Date("2026-11-11T09:00:00");
const MA = [{ id: "ma-erfunden-1", name: "Erfunden, Eins" }];   // monde inventé
async function welt() {
  const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Erfundener Pflichtnachweis", kategorie: "medizinisch", pflicht: true, akteur: "Bank" });
  await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA[0].id, typId: typ.id, ausgestelltAm: "2026-08-01", ablaufAm: "2028-08-01" });   // déposé, pas contrôlé → nicht planbar
  return verwaltungRepository.uebersicht();
}
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("LOT C · P076-F1 / 046-2 — `radarQuellenFuerSchale` mesure comme le GF-Cockpit", () => {
  it("une personne bloquée : maNichtPlanbar = le compte de la Verwaltung ; la règle sort dans la Lage", async () => {
    const u = await welt();
    const sd = { mitarbeiter: MA };
    expect(nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, JETZT, sd)).toHaveLength(1);
    const q = radarQuellenFuerSchale({ drole: "qm", verwaltung: { ...u, laedt: false }, stammdaten: sd, weeks: [], qualis: [], jetzt: JETZT });
    expect(q.maNichtPlanbar).toBe(1);
    // la règle de la Lage lit cette source : mesurée, elle ne dit plus la même chose que « rien de lu »
    const regel = (w) => JSON.stringify(entscheidungenFuer("qm", w).filter((e) => e && e.regel === "ma_nicht_planbar"));
    expect(regel({ ...q })).toBe(regel({ maNichtPlanbar: 1 }));
    expect(regel({ ...q })).not.toBe(regel({}));
  });
  it("rien de lu = clé absente (« nicht gemessen »), jamais 0", async () => {
    const u = await welt();
    const sd = { mitarbeiter: MA };
    expect(radarQuellenFuerSchale({ drole: "qm", verwaltung: { ...u, laedt: true }, stammdaten: sd, qualis: [] })).toEqual({});
    expect(radarQuellenFuerSchale({ drole: "qm", verwaltung: { laedt: false, maDokumente: null, dokumentTypen: null }, stammdaten: sd })).toEqual({});
    expect(radarQuellenFuerSchale({ drole: "qm", verwaltung: { ...u, laedt: false }, stammdaten: null })).toEqual({});
    expect("nachweisLaeuftAb" in radarQuellenFuerSchale({ drole: "qm", verwaltung: { ...u, laedt: false }, stammdaten: sd, weeks: [], qualis: null, jetzt: JETZT })).toBe(false);
  });
  it("un profil sans la règle ne reçoit pas la source", async () => {
    const u = await welt();
    for (const p of ["qm", "master", "material", "kraftstoff", "lohn"]) {
      const q = radarQuellenFuerSchale({ drole: p, verwaltung: { ...u, laedt: false }, stammdaten: { mitarbeiter: MA }, weeks: [], qualis: [], jetzt: JETZT });
      expect("maNichtPlanbar" in q, p).toBe(brauchtQuelle(p, ["maNichtPlanbar"]));
    }
  });
});

describe("LOT C · P076-F1 / 046-2 / P086-1 — la coque pose les trois sources dans `menueWelt`", () => {
  it("`radarMenue` est calculé sur la Verwaltung, les Stammdaten, toutes les semaines et les Nachweise de l'hôte", () => {
    const z = zeile("const radarMenue=useMemo(");
    const a = z.indexOf("const radarMenue=useMemo(");
    const code = z.slice(a, a + "const radarMenue=useMemo".length) + klammerAb(z, a + "const radarMenue=useMemo".length) + ";";
    const rufe = []; const vw = { laedt: false, maDokumente: [], dokumentTypen: [], maFunktionen: [] }; const sd = {}, weeks = [], qualis = [];
    const r = ausfuehren(`${code}\nreturn radarMenue;`, { useMemo: (f, dep) => { rufe.push(dep.length); return f(); }, drole: "qm", vwSchale: vw, data: { stammdaten: sd, weeks }, props: { qualis },
      radarQuellenFuerSchale: (o) => ({ gesehen: o }) });
    expect(r.gesehen).toMatchObject({ drole: "qm", verwaltung: vw, stammdaten: sd, weeks, qualis });
    expect(rufe[0]).toBeGreaterThanOrEqual(7);   // la mémoire suit la Verwaltung (laedt compris), les Stammdaten, les semaines, les Nachweise
  });
  it("`menueWelt` porte maNichtPlanbar / nachweisLaeuftAb (radarMenue) et dokumentAuffaelligkeiten", async () => {
    const o = await jsxAusfuehren(`({${zeile("...matMenue,pflichtVorEinsatz:pflichtMenue,").trim()}${APP.find((l) => l.startsWith("    unterkunftFehlt:ukFehltMenue,")).trim()}})`,
      { matMenue: {}, pflichtMenue: 0, radarMenue: { maNichtPlanbar: 2, nachweisLaeuftAb: [] }, ukFehltMenue: 0, dokVeilleSchale: ["x"] });
    expect(o).toMatchObject({ maNichtPlanbar: 2, nachweisLaeuftAb: [], dokumentAuffaelligkeiten: ["x"] });
    expect(zeile("koSchale.gelesen,koSchale.entscheidungen,qmMenue,minuteTick,c2Menue]);")).toContain("dokVeilleSchale,radarMenue,koSchale.gelesen");
  });
  it("la veille des documents n'est lue que pour les profils qui en ont la règle", () => {
    const z = zeile("const dokVeilleSchale=useDokumentAuffaelligkeiten(");
    const a = z.indexOf("const dokVeilleSchale=");
    const code = z.slice(a, z.indexOf(";", a) + 1);
    const hole = (drole) => ausfuehren(`${code}\nreturn dokVeilleSchale;`, { data: { weeks: ["w"] }, drole, brauchtQuelle, useDokumentAuffaelligkeiten: (weeks, opt) => ({ weeks, opt }) });
    for (const p of ["material", "master", "qm", "kraftstoff"]) expect(hole(p)).toEqual({ weeks: ["w"], opt: { aktiv: brauchtQuelle(p, ["dokumentAuffaelligkeiten"]) } });
    expect(brauchtQuelle("material", ["dokumentAuffaelligkeiten"])).toBe(true);
  });
});
