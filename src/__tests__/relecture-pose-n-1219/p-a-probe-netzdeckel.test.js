// ============================================================
//  C2-RELECTURE-POSE-N (F49) — candidat P P-A @0e7fefbfbd (src/modules/planspiel1215/host/pupitre/probe.js).
//  BUG : la Probe d'un niveau d'Ablauf (probeAblauf) et d'une Kette (probeKetten) garde le plafond de la ligne Netz-Steuerung
//  (kappe : wirksam < stufe) alors que le lecteur unique (lib/vernetzung/stufe.js stufeFuer, étape 3) N'APPLIQUE PLUS ce plafond
//  dès que l'Ablauf a sa ligne propre (« eigen » ou « kette ») : la Probe annonce « rien ne change » pendant que le pupitre,
//  relu après le « Ja, übernehmen », montre l'Ablauf monté. Elle sous-estime l'effet du geste qu'elle doit expliquer (10.6).
//  `it.fails` : le bug existe. Version ROUGE (`it`) : ROUGE=1 npx vitest run <ce fichier>.
//  DONNÉES : le relevé GEN du commit candidat ; aucun nom.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { auspacken } from "./_aus-commit.js";

const SHA = "0e7fefbfbd";
const IT = process.env.ROUGE ? it : it.fails;
const P = "src/modules/planspiel1215";
let probe, regeln, lesen, GEN;

beforeAll(async () => {
  const f = auspacken(SHA, [`${P}/host/pupitre/probe.js`, `${P}/host/pupitre/regeln.js`, `${P}/lesen/pupitre.js`, `${P}/lesen/pupitre.gen.json`,
    "src/lib/schalterKarte.js", "src/lib/vernetzung/ketten.gen.js", "src/lib/vernetzung/stufe.js"]);
  probe = await import(f[`${P}/host/pupitre/probe.js`]);
  regeln = await import(f[`${P}/host/pupitre/regeln.js`]);
  lesen = await import(f[`${P}/lesen/pupitre.js`]);
  GEN = (await import(f[`${P}/lesen/pupitre.gen.json`], { with: { type: "json" } })).default;
}, 120_000);

const karte = () => ({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:kette_1217": "an",
  ...Object.fromEntries(lesen.DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) });
// un Ablauf réglable jusqu'à 4 (un de ses pas le permet), hors paie — même choix que le banc du candidat
const ziel = () => Object.keys(GEN.ablaeufe).sort().find((id) => { const x = GEN.ablaeufe[id]; return !x.p && x.d !== "lohn" && (x.s || []).some((s) => s[1] && s[2] >= 4); });
// sa ligne Netz-Steuerung : « mit Einspruch » (2 → Stufe 4), protégée (Schutz) → plafond 2
const NETZ = (id) => ({ stufen: [{ aktion: "alle", art: "ablauf", element: id, stufe: 2, schutz: "geld" }] });
const lese = (id, eigene = {}) => lesen.pupitreLesen({ gen: GEN, karte: karte(), ablaufStufen: { stufen: eigene, darf: true }, autopilot: { plan: 1 }, netzVerlauf: NETZ(id) });
const finde = (p, id) => p.domaenen.flatMap((d) => d.ablaeufe).find((a) => a.id === id);
const tut = (a) => Math.min(a.wirksam, a.deckel);   // ce que l'Ablauf FAIT (laeuftText, probe.js wirkt)

describe("P-A · Probe · plafond Netz d'une ligne propre", () => {
  it("le décor : avant, la ligne Netz plafonne l'Ablauf à 2 ; après « eigene Stufe 3 », le lecteur unique le montre à 3", () => {
    const id = ziel();
    const vor = finde(lese(id), id);
    expect([vor.stufe, vor.quelle, vor.wirksam, tut(vor)]).toEqual([4, "ablauf", 2, 2]);
    const nach = finde(lese(id, { [id]: { stufe: 3, quelle: "eigen" } }), id);
    expect([nach.stufe, nach.quelle, nach.wirksam, tut(nach)]).toEqual([3, "ablauf", 3, 3]);
  });

  IT("probeAblauf : la Probe doit annoncer ce que le pupitre montrera après le Ja (2 → 3), pas « rien ne change »", () => {
    const id = ziel();
    const vorPult = lese(id);
    const plan = regeln.einzelPlan(finde(vorPult, id), 3);
    expect(plan).toBeTruthy();
    const pr = probe.probeAblauf(vorPult, plan);
    const nach = finde(lese(id, { [id]: { stufe: 3, quelle: "eigen" } }), id);
    const z = pr.zeilen.find((x) => x.id === id);
    expect(z && z.nachher).toBe(tut(nach));   // candidat : la ligne manque (kappe = 2 → nachher 2 = vorher), la Probe dit « unverändert »
  });

  IT("probeKetten : même plafond gardé pour un Ablauf qui reçoit la Stufe de sa Kette", () => {
    const id = ziel();
    const k = Object.entries(probe.KETTEN || {}).find(([, gl]) => (gl || []).some((g) => g.id === id));
    const kid = k ? k[0] : "k-relecture";
    const ketten = k ? undefined : { [kid]: [{ id }] };
    const vorPult = lese(id);
    const pr = probe.probeKetten(vorPult, { ketten: [{ id: kid, titel: "K", von: null, nach: 3 }] }, ketten);
    const nach = finde(lese(id, { [id]: { stufe: 3, quelle: "kette" } }), id);
    expect(tut(nach)).toBe(3);
    const z = pr.zeilen.find((x) => x.id === id);
    expect(z && z.nachher).toBe(tut(nach));
  });
});
