// ============================================================
//  PUPITRE · PROBE (clé planspiel:pupitre_probe_1218 ; fenêtre P, lot P-A) — banc.
//   ① AUS : le Steuerpult (réglages, moteur, Stopp) rend la même chose qu'avant ; les hôtes gardent leur nombre de lignes ;
//   ② Ablauf / Bereich / Kette / Stopp : règle actuelle, modification, données lues, ce qui change Ablauf par Ablauf et pas par
//      pas (laeuftText existant, plafond du code), Aufträge ouverts, et la limite écrite en toutes lettres ;
//   ③ aucun nouveau moteur : probe.js n'importe ni rejeu, ni réseau, ni React ; aucune écriture.
//  DONNÉES INVENTÉES (relevé du catalogue GEN, aucun nom).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import Pupitre from "../Pupitre.jsx";
import { pupitreLesen, DOMAENEN } from "../../../lesen/pupitre.js";
import { pupitreGen as d1Pupitre } from "../../../lesen/katalogD1Schalter1222.js";
const GEN = d1Pupitre();   // fix:planspiel_katalog_d1_1222 (C2-ROUGES p14) : le Steuerpult que la ville lit — clé absente = celui de la prod, à l'octet
import { einzelPlan, bereichPlan } from "../regeln.js";
import { kettenZeilen, kettePlan } from "../motor.js";
import { PROBE_SCHALTER, PROBE_GRENZE, probeAn, probeAblauf, probeBereich, probeKetten, probeStopp } from "../probe.js";
import { ProbeBlick } from "../Probe.jsx";

vi.setConfig({ testTimeout: 120000 });
const WURZEL = path.resolve(__dirname, "../../../../../..");
afterEach(() => schalterLeserSetzen(null));
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
// un Ablauf réglable jusqu'à 4 (un de ses pas le permet), hors paie : le premier du relevé, par id
const ZIEL = Object.keys(GEN.ablaeufe).sort().find((id) => { const x = GEN.ablaeufe[id]; return !x.p && x.d !== "lohn" && (x.s || []).some((s) => s[1] && s[2] >= 4); });
const AUFTRAEGE = [{ ablauf: ZIEL, status: "wartet_ja" }, { ablauf: ZIEL, status: "einspruch_frist" }, { ablauf: ZIEL, status: "ausgefuehrt" }];
const pult = () => pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: {}, darf: true }, autopilot: { plan: 2, verw: 1 }, auftraege: AUFTRAEGE });
const alle = (p) => p.domaenen.flatMap((d) => d.ablaeufe);
const html = () => r(h(Pupitre, { start: pult(), profil: "chefin", regelnAn: () => true, motorAn: () => true, stoppAn: () => true, stoppPorten: { stoppLesen: async () => ({ gestoppt: {}, darf: true }) }, porten: {}, motorPorten: {} }));

describe("① AUS : à l'identique", () => {
  it("la clé : seul « an » allume", () => {
    expect(PROBE_SCHALTER).toBe("planspiel:pupitre_probe_1218");
    expect(probeAn(() => false)).toBe(false);
    expect(probeAn(() => { throw new Error("x"); })).toBe(false);
    expect(probeAn((k) => k === PROBE_SCHALTER)).toBe(true);
  });
  it.each([["aus"], ["AN"], ["true"], [""]])("valeur %s : le Steuerpult rendu = clé absente", (v) => {
    schalterLeserSetzen(() => ({})); const ohne = html();
    schalterLeserSetzen(() => ({ [PROBE_SCHALTER]: v })); expect(html()).toBe(ohne);
    expect(ohne).not.toContain("Probe vor dem Übernehmen");
  });
  it("les hôtes : même nombre de lignes qu'à la base fdd0b7c3a4", () => {
    for (const f of ["PultRegler.jsx", "MotorPult.jsx", "StoppLeiste.jsx"].map((x) => `src/modules/planspiel1215/host/pupitre/${x}`)) {
      let basis; try { basis = execFileSync("git", ["show", `fdd0b7c3a4:${f}`], { cwd: WURZEL, encoding: "utf8" }); } catch { continue; }
      expect(fs.readFileSync(path.join(WURZEL, f), "utf8").split("\n").length, f).toBe(basis.split("\n").length);
    }
  });
});

describe("② ce que montre la Probe", () => {
  it("un Ablauf : règle, modification, pas par pas, Aufträge, limites", () => {
    const p = pult();
    const a = alle(p).find((x) => x.id === ZIEL);
    expect(a.wirksam).toBeLessThan(4);
    const pr = probeAblauf(p, einzelPlan(a, 4));
    expect(pr.regel).toContain(a.titel);
    expect(pr.aenderung).toBe(`${a.titel}: Stufe 4 · Allein mit Einspruch (eigene Einstellung)`);
    expect(pr.daten).toEqual(["Stufen je Ablauf: gelesen", "Selbstständigkeit der Bereiche: gelesen", "Aufträge des Zwillings: gelesen", "Netz-Steuerung: nicht gelesen"]);
    expect(pr.zeilen).toHaveLength(1);
    const z = pr.zeilen[0];
    expect([z.vorher, z.nachher]).toEqual([a.wirksam, 4]);
    expect(z.nachherText).toBe("Handelt allein, mit Einspruchsfrist und Rückgängig");
    expect(z.schritte.every((x) => x.nachher <= x.deckel)).toBe(true);
    expect(pr.offen).toBe(2);   // wartet_ja + einspruch_frist ; « ausgefuehrt » n'est plus ouvert
    expect(pr.grenzen[0]).toBe(PROBE_GRENZE);
    expect(PROBE_GRENZE).toBe("Kein Nachspielen: für diese Abläufe gibt es noch keinen Verlauf der letzten vier Wochen.");
    expect(pr.schreibt).toBe(false);
  });
  it("un pas borné par son code : « gedeckelt », jamais au-dessus", () => {
    const p = pult();
    const a = alle(p).find((x) => !x.paie && x.schritte.some((s) => !s.ohneGeste && s.deckel < 4) && x.wirksam < 4);
    const z = probeAblauf(p, einzelPlan(a, Math.min(4, Math.max(...a.schritte.map((s) => s.deckel))))).zeilen[0];
    for (const s of z.schritte) expect(s.nachher).toBeLessThanOrEqual(s.deckel);
  });
  it("un Bereich : seuls les Abläufe qui tiennent leur Stufe du Bereich suivent", () => {
    const p = pult();
    const g = p.domaenen.find((d) => d.id === "plan");
    const pr = probeBereich(p, bereichPlan(g, 4));
    expect(pr.aenderung).toBe("Planung: Selbstständigkeit 4 · Allein mit Einspruch");
    expect(pr.zeilen.length + pr.unveraendert).toBe(g.ablaeufe.filter((a) => !a.paie).length);
    expect(pr.zeilen.every((z) => z.nachher === Math.min(4, 5) || z.schritte.length)).toBe(true);
  });
  it("une Kette : ses membres, sans la paie ni les Abläufe « eigen »", () => {
    const p = pult();
    const k = kettenZeilen(p).find((x) => x.glieder >= 2);
    const pr = probeKetten(p, kettePlan(k, 3));
    expect(pr.aenderung).toBe(`${k.titel}: Stufe 3 · Nach Ja`);
    expect(pr.zeilen.length + pr.unveraendert).toBe(k.glieder);
    expect(pr.zeilen.every((z) => !alle(p).find((a) => a.id === z.id).paie)).toBe(true);
    // un membre réglé « eigen » ne bouge pas
    const id = pr.zeilen[0] ? pr.zeilen[0].id : null;
    if (id) {
      const p2 = pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: { [id]: { stufe: 1, quelle: "eigen" } }, darf: true }, autopilot: { plan: 2 }, auftraege: [] });
      expect(probeKetten(p2, kettePlan(kettenZeilen(p2).find((x) => x.id === k.id), 3)).zeilen.find((z) => z.id === id)).toBeUndefined();
    }
  });
  it("un Stopp : tout le Bereich à 0, les Aufträge en attente le disent ; redémarrer : l'état d'avant", () => {
    const p = pult();
    const s = probeStopp(p, "plan", "stopp");
    expect(s.zeilen.length).toBeGreaterThan(0);
    expect(s.zeilen.every((z) => z.nachher === 0 && z.nachherText.startsWith("Gestoppt"))).toBe(true);
    expect(s.grenzen).toContain("Aufträge, die noch auf Ja oder auf das Ende der Einspruchsfrist warten, werden nicht ausgeführt, solange der Stopp gilt.");
    const st = probeStopp(p, "plan", "start");
    expect(st.zeilen).toEqual([]);
    expect(st.grenzen[1]).toBe("Der Bereich läuft wieder genau so, wie er vor dem Stopp eingestellt war.");
    expect(probeStopp(p, "lohn")).toBeNull();
  });
  it("le bloc : allemand, sans <select>, Std. jamais h, « nicht gemessen » si non lu", () => {
    const p = pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: null, autopilot: null, auftraege: null });
    const a = alle(p).find((x) => !x.paie);
    const pr = probeAblauf(p, { bereiche: [], ablaeufe: [{ id: a.id, nach: 3 }] });
    const out = r(h(ProbeBlick, { probe: pr }));
    expect(out).toContain("Probe vor dem Übernehmen");
    expect(out).toContain("nicht gelesen");
    expect(out).toContain(PROBE_GRENZE);
    expect(out).not.toMatch(/<select|\d\s?h\b/);
  });
});

describe("③ aucun nouveau moteur, aucune écriture", () => {
  it("probe.js : ni rejeu, ni réseau, ni React ; seulement le relevé et les textes existants", () => {
    const src = fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/pupitre/probe.js"), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const imp = [...src.matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
    expect(imp).toEqual(["../../../../lib/schalterKarte.js", "../../lesen/pupitre.js", "../../../../lib/vernetzung/ketten.gen.js"]);
    expect(src).not.toMatch(/rpc\(|fetch\(|supabase|rejeu[A-Z]|stufeFuer/);
  });
});
