// AUDIT PLAN 11.11 — F-PLAN-06 et F-PLAN-07 (rouges sur la prod 32i @c15b37dde7).
// F-PLAN-06 · planFolger.js:251 + 461-464 — une naissance REFUSÉE (réseau)
//   consomme `einmalJeTab("planfolger-geburt|…")` ; le passage suivant la rend
//   « gehalten » sans rien appeler, le bilan est « propre et sans écriture »,
//   et la signature appareil est rangée : même après rechargement, le LN et
//   la Checkliste ne naissent plus tant que le plan ne bouge pas.
// F-PLAN-07 · planFolger.js:445 — la signature appareil ignore `anlass` : un
//   passage « laden » (qui par règle ne crée jamais de version) range la
//   signature, et le passage « plan » sur le même contenu est sauté.
// Monde de démonstration (fictif).
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { dokumentAblage } from "../../lib/dokument/ablage.js";
import { planFolgenAufGeraet } from "../../lib/dokument/planFolger.js";
import { _koepfeVergessen } from "../../lib/dokument/koepfe.js";
import { _einmalJeTabVergessen } from "../../lib/dokument/einmalJeTab.js";
import { demoData } from "../../lib/demoData.js";

const lagerNeu = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const kopf = () => ({ v: 7, am: "2026-10-28T08:00:00Z", da: true });

describe("F-PLAN-06/07 planFolgenAufGeraet", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Dispo (fiktiv)", drole: "master" }); _einmalJeTabVergessen(); _koepfeVergessen(); });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); _einmalJeTabVergessen(); });

  it("F-PLAN-06 : après un refus réseau, la naissance est retentée (au plus tard au rechargement)", async () => {
    const data = demoData(); const lager = lagerNeu();
    let kaputt = true, n = 0;
    const a = {}; for (const p of Reflect.ownKeys(dokumentAblage)) { const v = dokumentAblage[p]; a[p] = typeof v === "function" ? v.bind(dokumentAblage) : v; }
    a.nachfuehren = async (...r) => { n++; if (kaputt) return { refus: { code: "netz" } }; return dokumentAblage.nachfuehren(...r); };
    const lauf = () => { n = 0; _koepfeVergessen(); return planFolgenAufGeraet(data, { ablage: a, von: "T", wer: "master|a", anlass: "laden", kopf, lager, darf: () => true }); };
    const b1 = await lauf();
    expect(b1.ln.refus.length + b1.checkliste.refus.length).toBeGreaterThan(0);   // le réseau tombe : refus
    kaputt = false;
    await lauf();                        // même onglet, réseau revenu
    const n2 = n;
    _einmalJeTabVergessen();             // rechargement
    const b3 = await lauf();
    expect(n2 + n, "aucun nouvel essai de naissance").toBeGreaterThan(0);   // prod : 0 et 0
    expect(b3.geraetUebersprungen).not.toBe(true);
  });

  it("F-PLAN-07 : un passage « laden » ne fait pas sauter le passage « plan » du même contenu", async () => {
    const data = demoData(); const lager = lagerNeu(); const aufrufe = [];
    const ablage = { nachfuehren: async (x) => { aufrufe.push(x.nurGeburt ? "laden" : "plan"); return { art: "unveraendert", gehalten: true }; } };
    await planFolgenAufGeraet(data, { ablage, von: "T", wer: "master|a", anlass: "laden", kopf, lager, darf: () => true });
    expect(aufrufe.length).toBeGreaterThan(0);
    aufrufe.length = 0;
    const b2 = await planFolgenAufGeraet(data, { ablage, von: "T", wer: "master|a", anlass: "plan", kopf, lager, darf: () => true });
    expect(b2.geraetUebersprungen).not.toBe(true);   // prod : true, 0 appel
  });
});
