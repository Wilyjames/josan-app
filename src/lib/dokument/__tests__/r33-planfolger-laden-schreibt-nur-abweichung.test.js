// ============================================================
//  R3.3 · PERF P2 (27.10.2026, décision de coordination b) — LE FILET DU
//  CHARGEMENT (Wortlaut 516) N'ÉCRIT QU'UN ÉCART RÉEL.
//  La dérivation part au chargement de toute session de la Disposition et
//  après chaque écriture du plan de la session. Sur la vraie porte (démo,
//  mémoire), en comptant les écritures de `state:dokumente` :
//   ① charger avec un catalogue à jour : 0 écriture ;
//   ② changer de semaine (la fenêtre s'hydrate : semaines en plus, ordre
//     différent) : 0 écriture ;
//   ③ charger avec un écart réel (un document dérivé manque) : 1 écriture ;
//     recharger : 0 ;
//   ④ un plan changé (une Schicht) : ses documents suivent ; recharger : 0.
//  DONNÉES : le plan de démonstration de la maison.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zaehler = { geschrieben: 0 };
vi.mock("../../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: (k, v, ...r) => { if (k === "state:dokumente") zaehler.geschrieben += 1; return echt.sSet(k, v, ...r); } };
});

const { MEM, setDemo } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { setSchreibRechteAktuell } = await import("../../roles.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { planFolgen } = await import("../planFolger.js");
const { emptyBlock } = await import("../../woche.js");
const { demoData } = await import("../../demoData.js");
const { today0, weekTagFor } = await import("../../dates.js");
const { _einmalJeTabVergessen } = await import("../einmalJeTab.js");

const data = demoData();
const laden = async (d = data) => { zaehler.geschrieben = 0; _einmalJeTabVergessen(); /* R3.4 : un chargement = un onglet neuf */ const b = await planFolgen(d, { ablage: dokumentAblage, von: "Test" }); return { b, n: zaehler.geschrieben }; };
const katalog = () => { const v = MEM[DOKUMENTE_KEY]; return Array.isArray(v) ? v : (typeof v === "string" ? JSON.parse(v) : []); };

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test master", drole: "master" });
  const erst = await laden();            // le catalogue d'aujourd'hui : dérivé une fois
  expect(erst.b.ln.refus).toEqual([]);
  expect(erst.n).toBeGreaterThan(0);
});

describe("R3.3 P2 · planFolger au chargement : seul un écart réel s'écrit", () => {
  it("① charger avec un catalogue à jour : 0 écriture", async () => {
    expect((await laden()).n).toBe(0);
    expect((await laden()).n).toBe(0);
  });

  it("② changer de semaine (fenêtre hydratée, autre ordre) : 0 écriture", async () => {
    const fern = today0(); fern.setDate(fern.getDate() - ((fern.getDay() + 6) % 7) + 28);   // M8 nuit 1121 : quatre semaines après le lundi courant — toujours hors du plan de démo (semaine passée, courante, suivante) ; « 07.12 » en dur y entrait du 30.11 au 20.12
    const leer = { tag: weekTagFor(fern), monday: fern.toISOString(), blocks: [emptyBlock()] };
    expect(data.weeks.some((w) => w.tag === leer.tag)).toBe(false);
    const a = await laden({ ...data, weeks: [...data.weeks, leer] }); expect(a.n, "hydratée " + JSON.stringify({ ln: a.b.ln.neue_version, ck: a.b.checkliste.neue_version, la: a.b.ln.angelegt, ca: a.b.checkliste.angelegt })).toBe(0);
    const r = await laden({ ...data, weeks: [...data.weeks].reverse() }); expect(r.n, "ordre " + JSON.stringify({ ln: r.b.ln.neue_version, ck: r.b.checkliste.neue_version, la: r.b.ln.angelegt, ca: r.b.checkliste.angelegt })).toBe(0);
  });

  it("③ un écart réel (un document dérivé manque) : 1 écriture ; recharger : 0", async () => {
    const vorher = katalog();
    const weg = vorher.find((d) => d && d.vorlage && /LN|LNW/i.test(String(d.vorlage))) || vorher[0];
    MEM[DOKUMENTE_KEY] = vorher.filter((d) => d !== weg);
    const r = await laden();
    expect(r.n).toBe(1);
    expect(r.b.ln.angelegt.length + r.b.checkliste.angelegt.length).toBe(1);
    expect((await laden()).n).toBe(0);
  });

  it("④ un plan changé : ses documents suivent ; recharger : 0", async () => {
    const weeks = JSON.parse(JSON.stringify(data.weeks));
    const w = weeks.find((x) => x && Array.isArray(x.blocks) && x.blocks.some((b) => b && Array.isArray(b.days) && b.days.some((d) => d && d.uhrzeit)));
    const b = w.blocks.find((x) => x && Array.isArray(x.days) && x.days.some((d) => d && d.uhrzeit));
    const i = b.days.findIndex((d) => d && d.uhrzeit);
    // R3.4 · 27.10.2026 : un vrai changement du plan porte sa date (writeWeek, planStandStempeln) ;
    // sans elle, la dérivation seule n'écrit plus rien.
    b.days[i] = { ...b.days[i], uhrzeit: "06:00 - 16:30", stand: { am: "2099-01-01T08:00:00.000Z", von: "Petra Plan" } };
    const geaendert = { ...data, weeks };
    const r = await laden(geaendert);
    expect(r.n).toBeGreaterThan(0);
    expect((await laden(geaendert)).n).toBe(0);
  });
});
