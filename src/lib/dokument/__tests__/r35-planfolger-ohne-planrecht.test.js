// ============================================================
//  R3.5 · 28.10.2026 (coordination) — SANS DROIT D'ÉCRIRE LE PLAN, PAS DE
//  planFolger : ni passage, ni lecture du catalogue.
//  Bank (15 s, 1er et 2e démarrage) : qm relisait `state:dokumente` (8 Mo) à
//  CHAQUE démarrage pour un passage que la porte refuse — jamais retenu par
//  l'appareil, donc toujours repassé ; verwaltung et lohn au 1er démarrage.
//   ① table des droits lue, profil sans `plan.write` : la porte n'est PAS
//     touchée (ni têtes ni catalogue), rien n'est retenu (ROUGE SANS LE
//     CORRECTIF : passage complet) ;
//   ② avec `plan.write` : passage comme avant ;
//   ③ table pas encore lue : passage comme avant (on ne devine pas un refus) ;
//   ④ `darfPlanFolgen` suit la table de 20260912140000 : les profils sans
//     `plan.write` sont exactement statistiker, verwaltung, lohn,
//     projektmanager, unterkunft, fahrgemeinschaft, qm (et mitarbeiter).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const { MEM, setDemo } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { setSchreibRechteAktuell, ALLE_PROFILE } = await import("../../roles.js");
const { setRechteZeilen, DROLE_ZU_ROLLE } = await import("../../rechteSpeicher.js");
const { dokumentAblage } = await import("../ablage.js");
const { planFolgenAufGeraet, darfPlanFolgen } = await import("../planFolger.js");
const { _koepfeVergessen } = await import("../koepfe.js");
const { _einmalJeTabVergessen } = await import("../einmalJeTab.js");
const { demoData } = await import("../../demoData.js");

const data = demoData();
const PLAN_WRITE = ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzplaner", "einsatzleiter", "kraftstoff", "fuhrpark", "materialwirtschaft", "ln_manager"];
const DATEIEN = ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "ln_manager"];   // K4-LESEN-LOHN 29.10.2026 : `schreiben.dateien` wörtlich nach dem Prod-Abzug 85caef48e — eine gelesene Tabelle urteilt allein (roles.js schreibRollen), der Durchgang schreibt unter « dateien »
const tabelle = () => setRechteZeilen([...PLAN_WRITE.map((rolle) => ({ rolle, permission: "plan.write" })), ...DATEIEN.map((rolle) => ({ rolle, permission: "schreiben.dateien" })), { rolle: "qualitaetsmanagement", permission: "ansicht.lage" }]);
function gezaehlt() {
  const z = { n: 0 }; const a = {};
  for (const p of Reflect.ownKeys(dokumentAblage)) { const v = dokumentAblage[p]; a[p] = typeof v === "function" ? (...r) => { z.n += 1; return v.apply(dokumentAblage, r); } : v; }
  return { a, z };
}
const lagerNeu = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const kopf = () => ({ v: 1, am: "x", da: true });

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test", drole: "master" });
  _einmalJeTabVergessen(); _koepfeVergessen();
});

describe("R3.5 · planFolger seulement avec le droit d'écrire le plan", () => {
  it("① sans plan.write : porte non touchée, rien retenu", async () => {
    tabelle();
    const { a, z } = gezaehlt(); const lager = lagerNeu();
    const b = await planFolgenAufGeraet(data, { ablage: a, von: "T", wer: "qm|q@x", kopf, lager });
    expect(z.n).toBe(0);
    expect(b.ohneRecht).toBe(true);
    expect(b.ln.angelegt).toEqual([]);
    expect(lager.m.size).toBe(0);
  });

  it("② avec plan.write : passage comme avant", async () => {
    tabelle();
    const { a, z } = gezaehlt();
    const b = await planFolgenAufGeraet(data, { ablage: a, von: "T", wer: "lnb|l@x", kopf, lager: lagerNeu() });
    expect(z.n).toBeGreaterThan(0);
    expect(b.ln.angelegt.length).toBeGreaterThan(0);
  });

  it("③ table pas encore lue : passage comme avant", async () => {
    setRechteZeilen(null);
    const { a, z } = gezaehlt();
    await planFolgenAufGeraet(data, { ablage: a, von: "T", wer: "qm|q@x", kopf, lager: lagerNeu() });
    expect(z.n).toBeGreaterThan(0);
  });

  it("④ les profils sans plan.write", () => {
    tabelle();
    const ohne = ALLE_PROFILE.filter((p) => !darfPlanFolgen(p)).sort();
    expect(ohne).toEqual(["fahrgemeinschaft", "lohn", "mitarbeiter", "projektmanager", "qm", "statistiker", "unterkunft", "verwaltung"].filter((p) => ALLE_PROFILE.includes(p)).sort());
    expect(Object.keys(DROLE_ZU_ROLLE).length).toBeGreaterThan(10);
    expect(darfPlanFolgen(""), "profil inconnu : comme avant").toBe(true);
    setRechteZeilen(null);
  });

  it("⑥ le profil vient de `wer` : la coque le passe (drole|compte), le profil par défaut n'est pas posé", async () => {
    const fs = await import("node:fs"); const path = await import("node:path"); const process = (await import("node:process")).default;
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain('const wer=session.drole+"|"+(account?.email||"");');
    expect(APP).toContain("planFolgenAufGeraet(data,{ablage:dokumentAblage,von,wer})");
    tabelle();
    const { a, z } = gezaehlt();
    await planFolgenAufGeraet(data, { ablage: a, von: "T", wer: "einsatzleiter|e@x", kopf, lager: lagerNeu() });
    expect(z.n, "einsatzleiter a plan.write : il passe (ROUGE avec le profil par défaut de rechte.js)").toBeGreaterThan(0);
    setRechteZeilen(null);
  });
});
