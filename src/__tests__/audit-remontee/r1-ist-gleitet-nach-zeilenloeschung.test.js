// ============================================================
//  AUDIT REMONTÉE (LAUF 4, 06.11.2026) · R1 — L'IST-ZEIT GLISSE SUR LE VOISIN
//  APRÈS « Zeile löschen ».  BLOQUANT PAIE.
//
//  Banc d'origine : C.aud-remontee, coord/audit-remontee b2c0fe229
//  (bancs/r1-ist-gleitet-nach-zeilenloeschung.test.js) — B payé 540 min (le
//  pointage de A) au lieu de 330. Repris ici, avec la correction de B.r1 :
//  Décision de A : `state:ist`, `state:anwesen` et `state:psaq` (clé
//  `${weekTag}_${bi}_${d}_${pi}`) se réindexent selon la règle de
//  conf2/durchfuehrung (lib/schichtSpeicher.js) : p<pi reste, p==pi part,
//  p>pi monte d'un cran.
//  Données inventées. Joué seul : TZ=Europe/Berlin npx vitest run <ce fichier>
// ============================================================
import "../_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd } from "../../lib/lohn.js";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { nachZeilenLoeschungReindexieren, ZEILE_EINSATZ_SPEICHER } from "../../lib/schichtSpeicher.js";
import { zeileEinsatzSpeicherNachziehen } from "../../lib/zeileEinsatzNachziehen.js";
import { nachDuplikationReindexieren, DUPLIKATION_PIPE_SPEICHER, DUPLIKATION_SCHICHT_SPEICHER } from "../../lib/baustelleCascade.js";

const MAS = [
  { id: "x-a", name: "Testa Alpha", vertrag: "vollzeit_168" },
  { id: "x-b", name: "Testb Beta", vertrag: "vollzeit_168" },
  { id: "x-c", name: "Testc Gamma", vertrag: "vollzeit_168" },
];
const SD = normSd({ mitarbeiter: MAS, loehne: { "x-a": { std: 20 }, "x-b": { std: 20 }, "x-c": { std: 20 } },
  zuschlaege: { feiertage: [], regeln: [] } });
const KONFIG = { nurBestaetigt: false };
const zelle = (name) => ({ gemeldet: name, status: "Erfolgreich" });
const TAG = "KW37-2026";
const woche = (namen) => ({
  tag: TAG, monday: new Date(2026, 8, 7).toISOString(),
  blocks: [{ titles: ["AUD-Baustelle-1"], days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }],
    pers: namen.map((n) => ({ perDay: [zelle(n)] })) }],
});
// A 10 h, B 6 h, C 4 h (bruts).
const IST = {
  [`${TAG}_0_0_0`]: { von: "06:00", bis: "16:00", st: "ok", ts: "2026-09-07T16:00:00Z" },
  [`${TAG}_0_0_1`]: { von: "07:00", bis: "13:00", st: "ok", ts: "2026-09-07T13:00:00Z" },
  [`${TAG}_0_0_2`]: { von: "07:00", bis: "11:00", st: "ok", ts: "2026-09-07T11:00:00Z" },
};
const paie = (data, ist) => {
  const einsaetze = allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }));
  const r = berechneLohnMonat({ einsaetze, sd: SD, konfig: KONFIG, ist, monat: "2026-09" });
  return Object.fromEntries(r.rows.map((A) => [A.name, A.netMin]));
};
const reindex = (speicher, bi, pi, weekTag = TAG) => nachZeilenLoeschungReindexieren({ weekTag, speicher }, bi, pi);

describe("R1 · Zeile löschen : l'Ist reste à son homme", () => {
  it("avant : chacun est payé sur SON pointage", () => {
    const p = paie({ weeks: [woche(["Testa Alpha", "Testb Beta", "Testc Gamma"])] }, IST);
    expect(p["Testa Alpha"]).toBeGreaterThan(p["Testb Beta"]);
    expect(p["Testb Beta"]).toBeGreaterThan(p["Testc Gamma"]);
  });

  it("① après la suppression de la ligne de A : B et C gardent leurs minutes, le pointage de A part", () => {
    const vorher = paie({ weeks: [woche(["Testa Alpha", "Testb Beta", "Testc Gamma"])] }, IST);
    const w = woche(["Testa Alpha", "Testb Beta", "Testc Gamma"]);
    w.blocks[0].pers.splice(0, 1);
    const r = reindex({ "state:durchfuehrung": {}, "state:ist": IST }, 0, 0);
    const istNachher = r.speicher["state:ist"];
    expect(istNachher).toEqual({ [`${TAG}_0_0_0`]: IST[`${TAG}_0_0_1`], [`${TAG}_0_0_1`]: IST[`${TAG}_0_0_2`] });
    expect(r.geaendert).toEqual(["state:ist"]);
    expect(r.zahl).toEqual({ verschoben: 2, entfernt: 1 });
    const nachher = paie({ weeks: [w] }, istNachher);
    expect(nachher["Testb Beta"], "B payé sur le pointage de A ?").toBe(vorher["Testb Beta"]);
    expect(nachher["Testc Gamma"], "C payé sur le pointage de B ?").toBe(vorher["Testc Gamma"]);
    expect(nachher["Testa Alpha"]).toBeUndefined();
  });

  it("② ligne du milieu : celle du dessus ne bouge pas, celle du dessous monte", () => {
    const vorher = paie({ weeks: [woche(["Testa Alpha", "Testb Beta", "Testc Gamma"])] }, IST);
    const w = woche(["Testa Alpha", "Testb Beta", "Testc Gamma"]);
    w.blocks[0].pers.splice(1, 1);
    const ist = reindex({ "state:ist": IST }, 0, 1).speicher["state:ist"];
    const nachher = paie({ weeks: [w] }, ist);
    expect(nachher["Testa Alpha"]).toBe(vorher["Testa Alpha"]);
    expect(nachher["Testc Gamma"]).toBe(vorher["Testc Gamma"]);
  });

  it("③ même règle pour state:anwesen et state:psaq ; autre Kasten, autre semaine, clé étrangère : intacts", () => {
    expect(ZEILE_EINSATZ_SPEICHER).toEqual(["state:ist", "state:anwesen", "state:psaq"]);
    const karte = {
      [`${TAG}_1_3_0`]: "A", [`${TAG}_1_3_1`]: "B", [`${TAG}_1_4_2`]: "C",
      [`${TAG}_0_3_2`]: "autre-kasten", "KW38-2026_1_3_2": "autre-semaine", [`${TAG}_1_x_2`]: "fremd",
      [`${TAG}0_1_3_2`]: "préfixe-voisin",
      [`${TAG}1_3_2`]: "semaine-sans-séparateur",
    };
    const erwartet = {
      [`${TAG}_1_3_0`]: "A", [`${TAG}_1_4_1`]: "C",
      [`${TAG}_0_3_2`]: "autre-kasten", "KW38-2026_1_3_2": "autre-semaine", [`${TAG}_1_x_2`]: "fremd",
      [`${TAG}0_1_3_2`]: "préfixe-voisin",
      [`${TAG}1_3_2`]: "semaine-sans-séparateur",
    };
    const r = reindex({ "state:anwesen": karte, "state:psaq": karte }, 1, 1);
    expect(r.speicher["state:anwesen"]).toEqual(erwartet);
    expect(r.speicher["state:psaq"]).toEqual(erwartet);
    expect(r.geaendert).toEqual(["state:anwesen", "state:psaq"]);
    // rien sous la ligne effacée : magasin rendu tel quel, non nommé
    const leer = { [`${TAG}_1_3_0`]: "A" };
    const r2 = reindex({ "state:ist": leer }, 1, 1);
    expect(r2.speicher["state:ist"]).toBe(leer);
    expect(r2.geaendert).toEqual([]);
  });

  it("④ l'écriture : lue DANS la file de la clé, écrite par magasin, une chute est nommée", async () => {
    const magasin = { "state:ist": { ...IST }, "state:anwesen": {}, "state:psaq": { [`${TAG}_0_0_2`]: { ts: "t" } } };
    const journal = [];
    const io = {
      sGet: async (k) => { journal.push("lire " + k); return magasin[k]; },
      sSet: async (k, v) => { if (k === "state:psaq") throw new Error("refus"); journal.push("écrire " + k); magasin[k] = v; },
      sSeriell: (k, fn) => { journal.push("file " + k); return fn(); },
    };
    const z = await zeileEinsatzSpeicherNachziehen(TAG, 0, 0, { ...io, planWarten: async () => { journal.push("plan écrit"); } });
    expect(journal[0], "v3 : le plan d'abord").toBe("plan écrit");
    expect(Object.keys(z.neu)).toEqual(["state:ist"]);
    expect(z.neu["state:ist"]).toEqual(magasin["state:ist"]);
    expect(magasin["state:ist"][`${TAG}_0_0_0`]).toEqual(IST[`${TAG}_0_0_1`]);
    expect(z.gefallen).toEqual(["state:psaq"]);
    expect(journal).not.toContain("écrire state:anwesen");   // inchangé : pas écrit
    expect(journal.indexOf("file state:ist")).toBeLessThan(journal.indexOf("lire state:ist"));
  });

  it("⑤ l'App appelle la réindexation dans delPersonenZeile, avant la porte des Bestätigungen, et nomme la chute", () => {
    const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const sp = APP.indexOf("mut(w=>{w.blocks[bi].pers.splice(pi,1);});");
    expect(sp).toBeGreaterThan(0);
    const corps = APP.slice(sp, sp + 4000);
    const ruf = corps.indexOf("zeileEinsatzSpeicherNachziehen(tagW,bi,pi)");
    expect(ruf).toBeGreaterThan(0);
    expect(ruf).toBeLessThan(corps.indexOf("bestaetigungRepository.zeileEntfernt("));
    expect(corps).toContain('setIst(zn["state:ist"],{nurAnzeige:true})');
    expect(corps).toContain('setAnwesen(zn["state:anwesen"],{nurAnzeige:true})');
    expect(corps).toContain('setPsaq(zn["state:psaq"],{nurAnzeige:true})');
    expect(corps).toContain('if(z.gefallen.length)throw new Error("zeile-reindex: "+z.gefallen.join(","));');
    expect(APP).toMatch(/function PlanEdit\(\{[^)]*setIst,setAnwesen,setPsaq,/);
  });

  it("⑥ ZF-06 bis · Kasten dupliqué en bi+1 : ist/anwesen/psaq des Kästen suivants avancent d'un rang, la copie part vide", () => {
    const karte = { [`${TAG}_0_1_0`]: "K0", [`${TAG}_1_1_0`]: "K1", [`${TAG}_2_3_4`]: "K2",
      "KW38-2026_1_1_0": "autre-semaine", [`${TAG}1_1_0`]: "semaine-sans-séparateur", [`${TAG}_x_1_0`]: "fremd" };
    const r = nachDuplikationReindexieren({ weekTag: TAG, speicher: { "state:ist": karte, "state:anwesen": karte, "state:psaq": karte } }, 0);
    const erwartet = { [`${TAG}_0_1_0`]: "K0", [`${TAG}_2_1_0`]: "K1", [`${TAG}_3_3_4`]: "K2",
      "KW38-2026_1_1_0": "autre-semaine", [`${TAG}1_1_0`]: "semaine-sans-séparateur", [`${TAG}_x_1_0`]: "fremd" };
    for (const k of ZEILE_EINSATZ_SPEICHER) expect(r[k]).toEqual(erwartet);
    // paie : B (Kasten 1) garde ses minutes quand le Kasten 0 est dupliqué devant lui
    const k = (titel, namen) => ({ titles: [titel], days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }], pers: namen.map((n) => ({ perDay: [zelle(n)] })) });
    const vor = { tag: TAG, monday: new Date(2026, 8, 7).toISOString(), blocks: [k("Nord", ["Testa Alpha"]), k("Süd", ["Testb Beta"])] };
    const ist = { [`${TAG}_1_0_0`]: IST[`${TAG}_0_0_1`] };
    const vorher = paie({ weeks: [vor] }, ist);
    const nach = { ...vor, blocks: [vor.blocks[0], k("Nord", ["Testc Gamma"]), vor.blocks[1]] };
    const nachher = paie({ weeks: [nach] }, nachDuplikationReindexieren({ weekTag: TAG, speicher: { "state:ist": ist } }, 0)["state:ist"]);
    expect(nachher["Testb Beta"]).toBe(vorher["Testb Beta"]);
  });

  it("⑦ l'App passe ist/anwesen/psaq à la réindexation de la duplication et rafraîchit l'écran", () => {
    const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toContain('...DUPLIKATION_SCHICHT_SPEICHER.filter(k=>k!=="state:conf2"),...ZEILE_EINSATZ_SPEICHER];');
    expect(APP).toContain('import { ZEILE_EINSATZ_SPEICHER } from "../lib/schichtSpeicher.js";');
    const a = APP.indexOf('if(neu["state:durchfuehrung"])setDurchfuehrung(neu["state:durchfuehrung"]);');
    expect(APP.slice(a, a + 400)).toContain('if(neu["state:ist"])setIst(neu["state:ist"],{nurAnzeige:true});if(neu["state:anwesen"])setAnwesen(neu["state:anwesen"],{nurAnzeige:true});if(neu["state:psaq"])setPsaq(neu["state:psaq"],{nurAnzeige:true});');
  });

  it("⑧ R5 (C.aud-remontee 3b479a4c0) · dupB(0) au milieu, liste de l'App : B garde ses 540 min", () => {
    const kasten = (titel, name) => ({ titles: [titel], days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }],
      pers: name ? [{ perDay: [{ gemeldet: name, status: "Erfolgreich" }] }] : [{ perDay: [{}] }] });
    const wo = (blocks) => ({ tag: TAG, monday: new Date(2026, 8, 7).toISOString(), blocks });
    const ist = { [`${TAG}_1_0_0`]: { von: "06:00", bis: "16:00", st: "ok", ts: "2026-09-07T16:00:00Z" } };
    expect(paie({ weeks: [wo([kasten("AUD-K0", "Testa Alpha"), kasten("AUD-K1", "Testb Beta")])] }, ist)["Testb Beta"]).toBe(540);
    // la liste EXACTE que dupB lit (App.jsx, réindexation de la duplication)
    const namen = ["state:hinweise", ...DUPLIKATION_PIPE_SPEICHER, ...DUPLIKATION_SCHICHT_SPEICHER.filter((k) => k !== "state:conf2"), ...ZEILE_EINSATZ_SPEICHER];
    const speicher = Object.fromEntries(namen.map((k) => [k, k === "state:ist" ? ist : {}]));
    const neu = nachDuplikationReindexieren({ weekTag: TAG, wi: 0, speicher }, 0);
    const nachher = wo([kasten("AUD-K0", "Testa Alpha"), kasten("AUD-K0 (Kopie)", null), kasten("AUD-K1", "Testb Beta")]);
    expect(paie({ weeks: [nachher] }, neu["state:ist"])["Testb Beta"], "B payé sans son pointage ?").toBe(540);
  });

  it("⑨ m1 (C.aud-plan) · l'écran suit SANS seconde écriture : `nurAnzeige` coupe le miroir des trois setters", () => {
    const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const ist = APP.slice(APP.indexOf("const setIst=(v,opt)=>{"), APP.indexOf("const setVerf="));
    expect(ist.indexOf("if(opt&&opt.nurAnzeige)return Promise.resolve(true);")).toBeGreaterThan(ist.indexOf("setIstS(n);"));
    expect(ist.indexOf("if(opt&&opt.nurAnzeige)return")).toBeLessThan(ist.indexOf("istDurchZeitbefund("));
    expect(APP).toContain('const setPsaq=(v,opt)=>{setPsaqS(v);if(opt&&opt.nurAnzeige)return;spiegelSchreiben("state:psaq",v);};');
    const aw = APP.slice(APP.indexOf("const setAnwesen=(v,opt)=>{"), APP.indexOf('return spiegelSchreiben("state:anwesen",v);};'));
    expect(aw).toContain("setAnwesenS(v);if(opt&&opt.nurAnzeige)return Promise.resolve(true);");
    expect(aw.indexOf("nurAnzeige")).toBeLessThan(aw.indexOf("anwesenDurchZeitbefund("));
    // plus aucun rafraîchissement d'écran qui réécrit (durchTor:false) dans les deux gestes
    expect(APP).not.toContain('setIst(zn["state:ist"],{durchTor:false})');
    expect(APP).not.toContain('setIst(neu["state:ist"],{durchTor:false})');
  });
});
