// ============================================================
//  R3.4 (27.10.2026, décision de coordination, ECRAN-TEST KW45) — AU
//  CHARGEMENT, LE planFolger N'ÉCRIT QUE CE QUE LE PLAN A CHANGÉ.
//  Sur la vraie porte (démo, mémoire), en comptant les écritures de
//  `state:dokumente` (en production : un `dokument_setzen` chacune) :
//   ① la Disposition ouvre 3× sans changement du plan, alors que la dérivation
//     diffère des documents rangés (code changé) : 0 écriture
//     (ROUGE SANS LE CORRECTIF : une version par document à chaque ouverture) ;
//   ② le plan change (une Schicht, datée par sa porte) : exactement UNE
//     version par document touché, au nom et à l'heure du changement, jamais
//     au nom de qui regarde ; rouvrir : 0 ;
//   ③ un document manquant naît sous une id déterministe (deux sessions → la
//     même), au nom de qui a planifié ; UNE tentative par onglet, même quand
//     l'écriture échoue ;
//   ④ la Checkliste (période en instants UTC) suit un changement de son
//     DERNIER jour (ROUGE SANS `planPeriode` : ce jour tombait hors période).
//  DONNÉES : le plan de démonstration de la maison.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zaehler = { geschrieben: 0, kaputt: false };
vi.mock("../../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: (k, v, ...r) => {
    if (k === "state:dokumente") { zaehler.geschrieben += 1; if (zaehler.kaputt) throw new Error("57014 statement timeout"); }
    return echt.sSet(k, v, ...r);
  } };
});

const { MEM, setDemo } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { setSchreibRechteAktuell } = await import("../../roles.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { planFolgen, planPeriode } = await import("../planFolger.js");
const { isoDay, dayDate } = await import("../../dates.js");
const { _einmalJeTabVergessen } = await import("../einmalJeTab.js");
const { demoData } = await import("../../demoData.js");

const data = demoData();
const ZUSCHAUER = "Vera Viewer";
const oeffnen = async (d = data) => { zaehler.geschrieben = 0; const b = await planFolgen(d, { ablage: dokumentAblage, von: ZUSCHAUER }); return { b, n: zaehler.geschrieben }; };
const katalog = () => { const v = MEM[DOKUMENTE_KEY]; return Array.isArray(v) ? v : (typeof v === "string" ? JSON.parse(v) : []); };
const datiert = (d, am, von) => {
  const kopie = JSON.parse(JSON.stringify(d));
  for (const w of kopie.weeks) for (const b of (w.blocks || [])) for (const t of (b.days || [])) if (t) t.stand = { am, von };
  return kopie;
};
const PLAN_ALT = "2026-01-05T07:00:00.000Z";

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: ZUSCHAUER, drole: "master" });
  zaehler.kaputt = false;
  _einmalJeTabVergessen();
  expect((await oeffnen(datiert(data, PLAN_ALT, "Petra Plan"))).n).toBeGreaterThan(0);   // le catalogue, né du plan
  _einmalJeTabVergessen();
});

describe("R3.4 · planFolger : écrire seulement sur un changement réel du plan", () => {
  it("① 3 ouvertures, dérivation changée par le code, plan inchangé : 0 écriture", async () => {
    const plan = datiert(data, PLAN_ALT, "Petra Plan");
    // le code dérive autrement qu'au rangement : chaque document rangé diffère
    MEM[DOKUMENTE_KEY] = katalog().map((d) => ({ ...d, felder: { ...(d.felder || {}), __alteFassung: "1" } }));
    for (let i = 0; i < 3; i++) {
      _einmalJeTabVergessen();
      const r = await oeffnen(plan);
      expect(r.n, "ouverture " + (i + 1)).toBe(0);
      expect(r.b.gehalten).toBe(katalog().length);
    }
  });

  it("② plan changé : exactement 1 version par document touché, au nom du planificateur ; rouvrir : 0", async () => {
    const vorher = katalog();
    const plan = datiert(data, PLAN_ALT, "Petra Plan");
    const w = plan.weeks.find((x) => x && Array.isArray(x.blocks) && x.blocks.some((b) => b && Array.isArray(b.days) && b.days.some((d) => d && d.uhrzeit)));
    const b = w.blocks.find((x) => x && Array.isArray(x.days) && x.days.some((d) => d && d.uhrzeit));
    const i = b.days.findIndex((d) => d && d.uhrzeit);
    const AM = "2099-03-02T09:15:00.000Z";
    b.days[i] = { ...b.days[i], uhrzeit: "06:00 - 16:30", stand: { am: AM, von: "Otto Ordner" } };
    const r = await oeffnen(plan);
    const neu = katalog().filter((d) => !vorher.some((v) => v.id === d.id));
    expect(r.n).toBeGreaterThan(0);
    expect(neu).toHaveLength(r.n);
    const wurzeln = neu.map((d) => d.wurzel);
    expect(new Set(wurzeln).size, "une version par document").toBe(wurzeln.length);
    for (const d of neu) {
      expect(d).toMatchObject({ version: 2, erstelltVon: "Otto Ordner", erstelltAm: AM });
      expect(d.erstelltVon).not.toBe(ZUSCHAUER);
    }
    _einmalJeTabVergessen();
    expect((await oeffnen(plan)).n).toBe(0);
    _einmalJeTabVergessen();
    expect((await oeffnen(plan)).n).toBe(0);
  });

  it("③ un document manque : id déterministe, au nom du planificateur, une tentative par onglet même en échec", async () => {
    const plan = datiert(data, PLAN_ALT, "Petra Plan");
    const alle = katalog();
    const weg = alle.find((d) => /LN|LNW/i.test(String(d.vorlage))) || alle[0];
    expect(weg.erstelltVon).toBe("Petra Plan");
    MEM[DOKUMENTE_KEY] = alle.filter((d) => d !== weg);
    // l'écriture tombe (timeout) : une seule tentative dans cet onglet
    zaehler.kaputt = true;
    const a = await oeffnen(plan);
    expect(a.n).toBe(1);
    expect((await oeffnen(plan)).n, "même onglet, après l'échec").toBe(0);
    expect((await oeffnen(plan)).n).toBe(0);
    // un autre onglet : il naît, sous la MÊME id que la première naissance
    zaehler.kaputt = false;
    _einmalJeTabVergessen();
    const b = await oeffnen(plan);
    expect(b.n).toBe(1);
    const geboren = katalog().find((d) => !alle.some((x) => x.id === d.id) || d.id === weg.id);
    expect(geboren.id).toBe(weg.id);
    expect(geboren).toMatchObject({ version: 1, erstelltVon: "Petra Plan", erstelltAm: PLAN_ALT });
    // une seconde session au même moment pose la même id : rien ne double
    _einmalJeTabVergessen();
    MEM[DOKUMENTE_KEY] = alle.filter((d) => d !== weg);
    await oeffnen(plan);
    expect(katalog().filter((d) => d.id === weg.id)).toHaveLength(1);
  });

  it("④ Checkliste : un changement de son dernier jour la fait suivre", async () => {
    expect(planPeriode({ von: new Date(2026, 9, 29).toISOString(), bis: new Date(2026, 9, 30).toISOString() })).toEqual({ von: "2026-10-29", bis: "2026-10-30" });
    expect(planPeriode({ von: "2026-10-29", bis: "2026-10-30" })).toEqual({ von: "2026-10-29", bis: "2026-10-30" });
    const ck = katalog().find((d) => !/LN|LNW/i.test(String(d.vorlage)) && d.zeitraum && String(d.zeitraum.bis || "").includes("T"));
    expect(ck).toBeTruthy();
    const letzterTag = isoDay(new Date(ck.zeitraum.bis));
    MEM[DOKUMENTE_KEY] = katalog().map((d) => (d.id === ck.id ? { ...d, felder: { ...(d.felder || {}), __alteFassung: "1" } } : d));
    const plan = datiert(data, PLAN_ALT, "Petra Plan");
    const AM = "2099-04-01T10:00:00.000Z";
    for (const w of plan.weeks) for (const b of (w.blocks || [])) (b.days || []).forEach((t, i) => {
      if (t && isoDay(dayDate(w.monday, i)) === letzterTag) t.stand = { am: AM, von: "Otto Ordner" };
    });
    const r = await oeffnen(plan);
    expect(r.n).toBe(1);
    expect(katalog().find((d) => d.vorgaenger === ck.id)).toMatchObject({ version: 2, erstelltVon: "Otto Ordner", erstelltAm: AM });
  });
});
