// ============================================================
//  26.10.2026 · perf WP2 — LE PLAN SE COMPARE AU CATALOGUE LU UNE FOIS.
//
//  Mesuré au staging (Disposition, 240 s sans un geste) : 104 lectures de
//  `state:dokumente` (36,5 Mo), dont 100 par `nachfuehren` depuis
//  `planFolgen` — tout le catalogue lu et normalisé PAR brouillon.
//
//  CE QUE CE BANC TIENT, sur la vraie porte (démo, mémoire) :
//   ① un passage sur un catalogue à jour lit `state:dokumente` UNE fois et
//     n'écrit rien, quel que soit le nombre de grappes ;
//   ② le bilan est celui d'avant (même compte que la porte seule) ;
//   ③ un brouillon qui a changé passe par la porte : version neuve, une
//     lecture de plus pour lui seul, la version signée reste telle quelle ;
//   ④ la garde refuse AVANT toute lecture ;
//   ⑤ le comparatif et la porte disent la même chose ;
//   ⑥ la signature : même contenu → même signature, un refus → null.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zaehler = { gelesen: 0, geschrieben: 0 };
vi.mock("../../storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sGet: (k, fb) => { if (k === "state:dokumente") zaehler.gelesen += 1; return echt.sGet(k, fb); },
    sSet: (k, v) => { if (k === "state:dokumente") zaehler.geschrieben += 1; return echt.sSet(k, v); },
  };
});

const { MEM, setDemo } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { setSchreibRechteAktuell } = await import("../../roles.js");
const { dokumentAblage, DOKUMENTE_KEY, NACHFUEHREN_ABGLEICH, nachfuehrenUnveraendert } = await import("../ablage.js");
const { planFolgen, planFolgerSignatur, planAbleiten } = await import("../planFolger.js");
const { checklisteGrappen } = await import("../../checkliste.js");
const { demoData } = await import("../../demoData.js");
const { _einmalJeTabVergessen } = await import("../einmalJeTab.js");

const data = demoData();
const auftraegeZahl = () => checklisteGrappen({ weeks: data.weeks })
  .map((g) => planAbleiten(data, g)).reduce((n, a) => n + a.ln.length + a.checklisten.length, 0);
const null0 = () => { zaehler.gelesen = 0; zaehler.geschrieben = 0; };
const summe = (b) => ({
  angelegt: b.ln.angelegt.length + b.checkliste.angelegt.length,
  neu: b.ln.neue_version.length + b.checkliste.neue_version.length,
  gleich: b.ln.unveraendert + b.checkliste.unveraendert,
  refus: b.ln.refus.length + b.checkliste.refus.length,
});

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(null);
  _einmalJeTabVergessen();   // R3.4 · 27.10.2026 : chaque cas est une session neuve (la naissance du plan : une fois par onglet)
  null0();
});

describe("perf WP2 · planFolgen lit le catalogue une fois", () => {
  it("① + ② un catalogue à jour : UNE lecture, AUCUNE écriture, tout « unveraendert »", async () => {
    const n = auftraegeZahl();
    expect(n).toBeGreaterThan(3);
    const b1 = await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
    expect(summe(b1).angelegt).toBeGreaterThan(0);
    // la naissance : chaque fiche neuve passe par la porte (sa lecture, son
    // écriture), plus la lecture unique du cliché — jamais deux par brouillon.
    expect(zaehler.geschrieben).toBe(summe(b1).angelegt + summe(b1).neu);
    expect(zaehler.gelesen).toBeLessThanOrEqual(1 + zaehler.geschrieben);
    null0();
    const b2 = await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
    expect(zaehler.gelesen).toBe(1);
    expect(zaehler.geschrieben).toBe(0);
    expect(summe(b2)).toEqual({ angelegt: 0, neu: 0, gleich: n, refus: 0 });
    expect(b2.grappen).toBe(b1.grappen);
    expect(b2.uebersprungen).toEqual(b1.uebersprungen);
  });

  it("② le bilan est celui de la porte seule (sans comparatif)", async () => {
    await planFolgen(data, { ablage: dokumentAblage });
    const nurTor = { nachfuehren: (...a) => dokumentAblage.nachfuehren(...a) };
    null0();
    const ohne = await planFolgen(data, { ablage: nurTor });
    expect(zaehler.gelesen).toBe(auftraegeZahl());   // l'ancien coût : une lecture par brouillon
    const mit = await planFolgen(data, { ablage: dokumentAblage });
    expect(mit).toEqual(ohne);
  });

  it("③ un brouillon changé passe par la porte : version neuve, la précédente intacte", async () => {
    await planFolgen(data, { ablage: dokumentAblage });
    const liste = MEM[DOKUMENTE_KEY];
    const opfer = liste.find((d) => d.version === 1);
    opfer.felder = { ...(opfer.felder || {}), __perfTest: "anders" };
    // R3.4 · 27.10.2026 (décision de coordination) : la fiche diffère, mais le
    // plan n'a pas bougé depuis elle → rien n'est écrit (une lecture, le cliché).
    null0();
    const sansPlan = await planFolgen(data, { ablage: dokumentAblage });
    expect([zaehler.gelesen, zaehler.geschrieben, summe(sansPlan).neu, sansPlan.gehalten]).toEqual([1, 0, 0, 1]);
    // le plan change APRÈS la fiche (chaque Schicht datée par sa porte) : le
    // plan la remet, par une version neuve, au nom de qui a planifié.
    const geplant = JSON.parse(JSON.stringify(data));
    for (const w of geplant.weeks) for (const bl of (w.blocks || [])) for (const t of (bl.days || [])) if (t) t.stand = { am: "2099-01-01T08:00:00.000Z", von: "Petra Plan" };
    null0();
    const b = await planFolgen(geplant, { ablage: dokumentAblage });
    expect(summe(b).neu).toBe(1);
    expect(zaehler.geschrieben).toBe(1);
    expect(zaehler.gelesen).toBe(2);   // le cliché + la relecture de la porte
    const nachher = MEM[DOKUMENTE_KEY];
    expect(nachher.find((d) => d.id === opfer.id).felder.__perfTest).toBe("anders");
    expect(nachher.find((d) => d.vorgaenger === opfer.id && d.version === 2)).toMatchObject({ erstelltVon: "Petra Plan", erstelltAm: "2099-01-01T08:00:00.000Z" });
    null0();
    await planFolgen(geplant, { ablage: dokumentAblage });
    expect([zaehler.gelesen, zaehler.geschrieben]).toEqual([1, 0]);
  });

  it("④ sans droit : refus AVANT lecture, bilan de refus comme avant", async () => {
    setSchreibRechteAktuell({ dateien: ["chefin"] });
    setVerlaufAkteur({ name: "Anna Muster", drole: "teamleiter" });
    const b = await planFolgen(data, { ablage: dokumentAblage });
    expect(zaehler.gelesen).toBe(0);
    expect(zaehler.geschrieben).toBe(0);
    expect(summe(b).refus).toBe(auftraegeZahl());
    expect(b.ln.refus.concat(b.checkliste.refus).every((r) => r.code === "keine_berechtigung")).toBe(true);
    expect(await dokumentAblage[NACHFUEHREN_ABGLEICH]()).toBeNull();
  });

  it("⑤ le comparatif dit ce que dit la porte, brouillon par brouillon", async () => {
    await planFolgen(data, { ablage: dokumentAblage });
    const liste = await dokumentAblage.liste();
    for (const g of checklisteGrappen({ weeks: data.weeks })) {
      const ab = planAbleiten(data, g);
      for (const v of ab.ln) {
        const a = { ...v.entwurf, baustellen: ab.baustellen };
        expect(nachfuehrenUnveraendert(liste, a)).not.toBeNull();
        expect(nachfuehrenUnveraendert(liste, { ...a, felder: { ...(a.felder || {}), x: 1 } })).toBeNull();
      }
    }
    expect(nachfuehrenUnveraendert(liste, { vorlage: "gibt-es-nicht", baustellen: ["x"] })).toBeNull();
    expect(nachfuehrenUnveraendert(liste, {})).toBeNull();
  });

  it("⑥ la signature : contenu égal → égale, plan changé ou catalogue relu autrement → autre, refus → null", async () => {
    const kopie = JSON.parse(JSON.stringify({ weeks: data.weeks, stammdaten: data.stammdaten }));
    const s1 = planFolgerSignatur(data, { ablage: dokumentAblage, wer: "master" });
    expect(s1).toBeTruthy();
    expect(planFolgerSignatur(kopie, { ablage: dokumentAblage, wer: "master" })).toBe(s1);
    expect(planFolgerSignatur(kopie, { ablage: dokumentAblage, wer: "chefin" })).not.toBe(s1);
    const anders = JSON.parse(JSON.stringify(kopie));
    anders.weeks[0].__x = 1;
    expect(planFolgerSignatur(anders, { ablage: dokumentAblage, wer: "master" })).not.toBe(s1);
    const stand = { [Symbol.for("josan.dokumentAblage.katalogStand")]: () => ({ da: true, v: 7 }) };
    const stand2 = { [Symbol.for("josan.dokumentAblage.katalogStand")]: () => ({ da: true, v: 8 }) };
    expect(planFolgerSignatur(kopie, { ablage: stand })).not.toBe(planFolgerSignatur(kopie, { ablage: stand2 }));
    const refus = { nichtGemessen: false, ln: { refus: [{ code: "fehler" }] }, checkliste: { refus: [] } };
    expect(planFolgerSignatur(kopie, { ablage: stand, bilanz: refus })).toBeNull();
    expect(planFolgerSignatur({ weeks: [] }, {})).toBeNull();
  });

  it("⑦ l'hôte saute un passage dont la signature n'a pas bougé", async () => {
    const fs = await import("node:fs");
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).toMatch(/const sig=planFolgerSignatur\(data,\{ablage:dokumentAblage,wer\}\);if\(sig&&planFolgerSigRef\.current===sig\)return;/);
    expect(app).toMatch(/planFolgerSigRef\.current=planFolgerSignatur\(data,\{ablage:dokumentAblage,wer,bilanz:b\}\);/);
  });
});
