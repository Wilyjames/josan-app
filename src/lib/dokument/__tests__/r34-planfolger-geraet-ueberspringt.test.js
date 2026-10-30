// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — LE PASSAGE DU planFolger AU CHARGEMENT
//  EST RETENU PAR L'APPAREIL (`planFolgenAufGeraet`).
//  Boot-bank (fenêtre de repos 15 s) : chaque ouverture de la Disposition qui
//  écrit les documents relisait `state:dokumente` en entier (8 Mo) pour un
//  passage qui ne change rien.
//   ① deuxième ouverture, même plan, même version du catalogue : la porte des
//     documents n'est PAS touchée (ROUGE SANS LE CORRECTIF : relue) ;
//   ② version du catalogue changée, plan changé, autre profil, règle
//     changée : on repasse ;
//   ③ un passage qui a écrit n'est pas retenu ; le suivant (sans écriture)
//     l'est ;
//   ④ version inconnue (null, erreur) : on passe toujours, rien n'est retenu ;
//   ⑤ un refus ou un catalogue qui bouge PENDANT le passage : non retenu ;
//   ⑥ la coque appelle `planFolgenAufGeraet` avec `wer`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const { MEM, setDemo } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { setSchreibRechteAktuell } = await import("../../roles.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { planFolgenAufGeraet, PLANFOLGER_REGEL } = await import("../planFolger.js");
const { _einmalJeTabVergessen } = await import("../einmalJeTab.js");
const { _koepfeVergessen } = await import("../koepfe.js");
const { demoData } = await import("../../demoData.js");

const data = demoData();

function lagerNeu() {
  const m = new Map();
  return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
}
/** La porte réelle, chaque appel compté (lecture du catalogue comprise). */
function gezaehlt(echt = dokumentAblage, ersatz = {}) {
  const z = { n: 0 };
  const a = {};
  for (const p of Reflect.ownKeys(echt)) {
    const v = p in ersatz ? ersatz[p] : echt[p];
    a[p] = typeof v === "function" ? (...r) => { z.n += 1; return v.apply(echt, r); } : v;
  }
  return { a, z };
}
let version;
const kopf = () => ({ key: "state:dokumente", da: true, v: version, am: "2026-10-28T08:00:00Z" });

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test master", drole: "master" });
  _einmalJeTabVergessen();
  version = 7;
});

const oeffne = async (lager, { d = data, wer = "master|a@b", k = kopf, ablage } = {}) => {
  const g = ablage ? { a: ablage, z: { n: 0 } } : gezaehlt();
  _einmalJeTabVergessen();
  _koepfeVergessen();   // R3.5 · 28.10.2026 : chaque ouverture = un chargement de page (la lecture partagée des têtes naît vide)
  const b = await planFolgenAufGeraet(d, { ablage: g.a, von: "Test", wer, kopf: k, lager });
  return { b, n: g.z.n };
};
const schreibt = (b) => b.ln.angelegt.length + b.ln.neue_version.length + b.checkliste.angelegt.length + b.checkliste.neue_version.length;

describe("R3.4 · planFolger : passage retenu par l'appareil", () => {
  it("① + ③ : le catalogue naît (non retenu), se confirme (retenu), puis n'est plus lu", async () => {
    const lager = lagerNeu();
    const r1 = await oeffne(lager);
    expect(schreibt(r1.b), "le catalogue naît").toBeGreaterThan(0);
    expect(lager.m.size, "un passage qui écrit n'est pas retenu").toBe(0);
    const r2 = await oeffne(lager);
    expect(schreibt(r2.b)).toBe(0);
    expect(r2.n).toBeGreaterThan(0);
    expect(lager.m.size).toBe(1);
    expect([...lager.m.values()][0].startsWith(PLANFOLGER_REGEL + "|")).toBe(true);
    const r3 = await oeffne(lager);
    expect(r3.n, "la porte des documents n'est pas touchée").toBe(0);
    expect(r3.b.geraetUebersprungen).toBe(true);
    expect(schreibt(r3.b)).toBe(0);
  });

  it("② version du catalogue, plan, profil ou règle changés : on repasse", async () => {
    const lager = lagerNeu();
    await oeffne(lager); await oeffne(lager);
    expect((await oeffne(lager)).n).toBe(0);
    version = 8;
    expect((await oeffne(lager)).n, "version du catalogue").toBeGreaterThan(0);
    expect((await oeffne(lager)).n).toBe(0);
    const anders = JSON.parse(JSON.stringify(data));
    anders.stammdaten = { ...(anders.stammdaten || {}), __neu: 1 };
    expect((await oeffne(lager, { d: anders })).n, "plan/Stammdaten").toBeGreaterThan(0);
    expect((await oeffne(lager, { wer: "lnb|c@d" })).n, "autre profil").toBeGreaterThan(0);
    for (const [k, v] of lager.m) lager.m.set(k, v.replace(PLANFOLGER_REGEL, "r33-alt"));
    expect((await oeffne(lager)).n, "règle changée").toBeGreaterThan(0);
  });

  it("④ version inconnue : on passe toujours, rien n'est retenu", async () => {
    const lager = lagerNeu();
    for (const k of [() => null, () => { throw new Error("hors ligne"); }, async () => ({ da: false, v: null, am: null })]) {
      await oeffne(lager, { k }); const r = await oeffne(lager, { k });
      expect(r.n).toBeGreaterThan(0);
      expect(lager.m.size).toBe(0);
    }
    expect((await oeffne(lagerNeu(), { k: kopf })).n, "sans stockage (null)").toBeGreaterThan(0);
    await oeffne(null); expect((await oeffne(null)).n).toBeGreaterThan(0);
  });

  it("⑤ refus, ou catalogue qui bouge pendant le passage : non retenu (et l'ancien effacé)", async () => {
    const lager = lagerNeu();
    await oeffne(lager); await oeffne(lager);
    expect(lager.m.size).toBe(1);
    version = 9;
    let aufrufe = 0;
    const wandert = () => ({ da: true, v: version + (aufrufe++ ? 1 : 0), am: "x" });
    await oeffne(lager, { k: wandert });
    expect(lager.m.size, "le catalogue a bougé pendant le passage").toBe(0);
    const { a: kaputt } = gezaehlt(dokumentAblage, { nachfuehren: async () => { throw new Error("57014"); } });
    await oeffne(lager); await oeffne(lager);
    expect(lager.m.size).toBe(1);
    MEM[DOKUMENTE_KEY] = [];                       // un document manque : il faut écrire, et la porte refuse
    version = 11;
    const r = await oeffne(lager, { ablage: kaputt });
    expect(r.b.ln.refus.length + r.b.checkliste.refus.length).toBeGreaterThan(0);
    expect(lager.m.size, "refus : non retenu").toBe(0);
  });

  it("⑥ la coque appelle planFolgenAufGeraet avec wer", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain("const b=await planFolgenAufGeraet(data,{ablage:dokumentAblage,von,wer,anlass});");   // K4 · DOK-BOOT 30.10.2026 : + anlass
    expect(APP).not.toContain("await planFolgen(data,{ablage:dokumentAblage,von})");
  });
});
