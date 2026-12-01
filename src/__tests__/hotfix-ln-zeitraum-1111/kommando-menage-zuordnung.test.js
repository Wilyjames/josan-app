// ============================================================
//  HOTFIX LN-ZEITRAUM · 11.11.2026 — SUR COMMANDE, MÉNAGE, LONGUE PÉRIODE.
//
//   ① interrupteur `ln:auf_kommando` EIN : le Wochenplan ne fait plus rien
//     NAÎTRE (chaque appel porte `keineGeburt`, et la porte rend « rien ») ;
//     AUS (défaut) : les appels sont EXACTEMENT ceux d'avant ;
//   ② la commande (porte `nachfuehren` sans `keineGeburt`) crée UNE pièce pour
//     la période réglée ;
//   ③ l'inventaire du ménage compte et liste, et n'efface rien ;
//   ④ Tankbeleg, Rechnungs-Nr. et LN s'affectent sur tout le Leistungszeitraum
//     (6 semaines, deux mois, deux années) — le Tankbeleg du jour 40 va au LN
//     de SA période.
// ============================================================
import "../_tz-berlin.js";   // M9 (01.12) rouges-base-5 : fuseau de Berlin posé par le banc (hier : rouge sous TZ=UTC)
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { lnZeitraumBaustelleSetzen } from "../../lib/lnZeitraumSchalter.js";   // P3 P74 (T41)
import { welt, plus } from "./_welt.js";
import { planFolgen, planAbleiten, planFolgerAufKommando } from "../../lib/dokument/planFolger.js";
import { checklisteGrappen } from "../../lib/checkliste.js";
import { mitLnZeitraum, menageInventar, lnZeitraumPerioden, periodeFuerTag, SCHALTER_AUF_KOMMANDO, SCHALTER_MENAGE } from "../../lib/lnZeitraum.js";
import { tankbelegImLeistungszeitraum, rechnungImLeistungszeitraum, lnImLeistungszeitraum, zieleImLeistungszeitraum } from "../../modules/ln/leistungszeitraumZuordnung.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

function doublure() {
  const rufe = [];
  return {
    rufe,
    nachfuehren: async (args) => { rufe.push(args); return args.keineGeburt ? { art: "unveraendert", gehalten: true, keineGeburt: true, dokument: null } : { art: "angelegt", dokument: { id: "dok-" + rufe.length } }; },
    entwurfAnlegen: async () => { throw new Error("entwurfAnlegen darf hier nicht laufen"); },
    freigeben: async () => { throw new Error("freigeben darf hier nicht laufen"); },
  };
}
const nurFiktiv = (data) => ({ ...data, weeks: data.weeks });


// 14.11.2026 · TRAIN 41 · P3 P74 — RÉÉCRITURE DÉCLARÉE : le réglage par Baustelle n'est lu que sous
// ln:zeitraum_baustelle (AUS par défaut) ; ces cas le forcent AN. Le cas AUS : t41-ln-a-1114/p74-zeitraum-aus.
beforeEach(() => lnZeitraumBaustelleSetzen(true));
afterEach(() => lnZeitraumBaustelleSetzen(null));

describe("① l'interrupteur « sur commande »", () => {
  const data = nurFiktiv(welt({ start: "2026-11-02", tage: 7 }));
  it("AUS (défaut, rien de réglé dans app_config) : l'interrupteur se lit éteint", async () => {
    expect(await planFolgerAufKommando()).toBe(false);
    expect(SCHALTER_AUF_KOMMANDO).toBe("ln:auf_kommando");
    expect(SCHALTER_MENAGE).toBe("ln:menage");
  });
  it("AUS : les appels à la porte sont les MÊMES qu'avant (aucune clé neuve)", async () => {
    const a = doublure(), b = doublure();
    const ba = await planFolgen(data, { ablage: a, von: "Disposition" });
    const bb = await planFolgen(data, { ablage: b, von: "Disposition", aufKommando: false });
    expect(a.rufe.length).toBeGreaterThan(0);
    expect(JSON.stringify(a.rufe)).toBe(JSON.stringify(b.rufe));
    expect(a.rufe.some((r) => "keineGeburt" in r)).toBe(false);
    expect(ba.ln.angelegt.length).toBeGreaterThan(0);
    expect(bb.ohneKommando).toBe(0);
  });
  it("EIN : le Wochenplan ne fait rien naître — ni LN, ni Checkliste", async () => {
    const d = doublure();
    const bilanz = await planFolgen(data, { ablage: d, von: "Disposition", aufKommando: true });
    expect(d.rufe.length).toBeGreaterThan(0);
    expect(d.rufe.every((r) => r.keineGeburt === true)).toBe(true);
    expect(bilanz.ln.angelegt).toEqual([]);
    expect(bilanz.checkliste.angelegt).toEqual([]);
    expect(bilanz.ohneKommando).toBe(d.rufe.length);
  });
  it("la porte réelle : `keineGeburt` rend « rien » AVANT toute naissance (ablage.js)", () => {
    const src = lies("src/lib/dokument/ablage.js");
    const i = src.indexOf("if (!letzte && arguments[0] && arguments[0].keineGeburt === true) return");
    const j = src.indexOf("const dok = neuesDokument({", i);
    expect(i).toBeGreaterThan(0);
    expect(j).toBeGreaterThan(i);
  });
  it("l'Akte ne fait pas non plus naître sa Checkliste quand l'interrupteur est EIN", () => {
    const src = lies("src/modules/phasec/PhaseCSchirme.jsx");
    const i = src.indexOf("const checklisteMitAkte = async");
    expect(src.slice(i, i + 400)).toMatch(/planFolgerAufKommando\(\)\) return;/);
  });
});

describe("② la commande crée UNE pièce pour la période réglée", () => {
  it("7 jours réglés « Woche » : la commande (sans keineGeburt) range 1 LN et 1 Checkliste", async () => {
    const w = welt({ start: "2026-11-02", tage: 7, anr: (i) => `A-92${i}` });
    const data = { ...w, stammdaten: mitLnZeitraum(w.stammdaten, "Fiktivhausen Bf", { art: "woche" }) };
    const d = doublure();
    const bilanz = await planFolgen(data, { ablage: d, von: "Disposition", aufKommando: false });
    const fikt = d.rufe.filter((r) => (r.baustellen || []).some((k) => String(k).includes("|")) && /07:00|Fiktiv/.test(JSON.stringify(r)) || /Fiktivhausen/.test(JSON.stringify(r)));
    const lns = fikt.filter((r) => r.grund && /Leistungsnachweis/.test(r.grund));
    const ckl = fikt.filter((r) => r.grund && /Checkliste/.test(r.grund));
    expect(lns).toHaveLength(1);
    expect(ckl).toHaveLength(1);
    expect(lns[0].zeitraum).toMatchObject({ von: "2026-11-02", bis: "2026-11-08", art: "gewaehlt" });
    expect(bilanz.ln.refus).toEqual([]);
  });
});

describe("③ le ménage : un inventaire, en lecture", () => {
  const dok = (id, extra = {}) => ({ id, wurzel: id, version: 1, vorlage: "lnw-fwd", zustand: "Entwurf", erstelltVon: "Wochenplan", unterschriften: [], entscheidungen: [], felder: { a: { wert: "x", schicht: "plan" } }, ...extra });
  const liste = [
    dok("d1"), dok("d2", { zustand: "zu ergänzen" }),
    dok("d3", { unterschriften: [{ von: "Fiktiv Eins" }] }),
    dok("d4", { zustand: "gesendet" }),
    dok("d5", { felder: { a: { wert: "von Hand", schicht: null } } }),
    dok("d6"), // cité par une affectation
    dok("d7", { erstelltVon: "Fiktiv Zwei" }), // né d'un geste, pas du plan
    dok("d8", { erstelltVon: "Fiktiv Zwei" }), // né du plan, nommé par le Verlauf
  ];
  it("compte les pièces automatiques jamais utilisées, avec leur taille et leurs ids", () => {
    const vorher = JSON.stringify(liste);
    const inv = menageInventar(liste, { zugeordneteIds: ["d6"], autoIds: ["d8"] });
    expect(inv.gesamt).toBe(8);
    expect(inv.automatisch).toBe(7);
    expect(inv.unbenutzt.ids.sort()).toEqual(["d1", "d2", "d8"]);
    expect(inv.unbenutzt.bytes).toBeGreaterThan(0);
    expect(inv.benutzt.anzahl).toBe(4);
    expect(JSON.stringify(liste)).toBe(vorher); // rien n'est touché
  });
  it("l'outil d'inventaire ne contient aucune écriture ni DELETE", () => {
    const src = lies("scripts/ln-menage-inventar.mjs");
    expect(src).not.toMatch(/\bdelete\b|sSet\(|\.from\(|fetch\(|writeFile|unlink/i);
  });
});

describe("④ affecter sur tout le Leistungszeitraum", () => {
  // 50 jours, du 01.12.2026 au 19.01.2027 : six semaines du Wochenplan, deux
  // mois, deux années.
  const w = welt({ start: "2026-12-01", tage: 50 });
  const gruppe = checklisteGrappen({ weeks: w.weeks }).find((g) => /fiktivhausen/i.test(g.baustelle || ""));
  const von = "2026-12-01", bis = "2027-01-19";

  it("les cibles couvrent TOUTES les semaines de la Baustelle, d'une année à l'autre", () => {
    const ziele = zieleImLeistungszeitraum(w.weeks, gruppe, { von, bis });
    expect(ziele.length).toBe(w.weeks.length);
    expect(ziele.flatMap((z) => z.isoTage)).toHaveLength(50);
    expect(ziele[0].isoTage[0]).toBe("2026-12-01");
    expect(ziele[ziele.length - 1].isoTage.slice(-1)[0]).toBe("2027-01-19");
  });
  it("le Tankbeleg du jour 40 va au LN de SA période, et sa Zuordnung porte toute la période", async () => {
    const tag40 = plus(von, 39); // 2027-01-09
    const sd = mitLnZeitraum(w.stammdaten, "Fiktivhausen Bf", { art: "monat" });
    const perioden = lnZeitraumPerioden({ tage: Array.from({ length: 50 }, (_, i) => plus(von, i)), einstellung: { art: "monat" } });
    const p = periodeFuerTag(perioden, tag40);
    expect([p.von, p.bis]).toEqual(["2027-01-01", "2027-01-31"]);
    // Le LN de cette période existe dans la fassung du plan.
    const ab = planAbleiten({ ...w, stammdaten: sd }, gruppe);
    expect(ab.ln.some((v) => v.entwurf.zeitraum.von === p.von && v.entwurf.zeitraum.bis === p.bis)).toBe(true);
    // L'affectation passe la porte multi-cibles d'aujourd'hui, avec les bornes de la période.
    const gerufen = [];
    const repo = { tankbelegMehrfachZuordnen: async (a) => { gerufen.push(a); return { rec: { ziele: a.ziele, zr_von: a.zrVon, zr_bis: a.zrBis } }; } };
    const r = await tankbelegImLeistungszeitraum({ repo, belegId: "beleg-fikt-40", weeks: w.weeks, gruppe, von: p.von, bis: p.bis, akteur: "LN-Management" });
    expect(r.refus).toBeUndefined();
    expect(gerufen).toHaveLength(1);
    expect(gerufen[0]).toMatchObject({ belegId: "beleg-fikt-40", modus: "zeitraum", zrVon: "2027-01-01", zrBis: "2027-01-31" });
    const kastenDes40 = w.weeks.find((x) => r.ziele.some((z) => z.weekTag === x.tag && z.isoTage.includes(tag40)));
    expect(kastenDes40).toBeTruthy();
    // Et sur les DEUX mois / deux années d'un coup :
    const r2 = await tankbelegImLeistungszeitraum({ repo, belegId: "beleg-fikt-40", weeks: w.weeks, gruppe, von, bis });
    expect(r2.ziele).toHaveLength(w.weeks.length);
    expect(r2.monate).toEqual(["2026-12", "2027-01"]);
  });
  it("la Rechnungs-Nr. couvre les six semaines, et le plan de CHAQUE semaine reçoit la Nr.", async () => {
    const gerufen = [], plan = [];
    const repo = { zeitraumZuordnen: async (a) => { gerufen.push(a); return { zuordnung: {} }; } };
    const r = await rechnungImLeistungszeitraum({ repo, imPlanSetzen: async (box, nr, an) => { plan.push([box.key, nr, an]); }, nr: "RE-FIKT-1", betrag: 1000, weeks: w.weeks, gruppe, von, bis, akteur: "LN-Management" });
    expect(gerufen[0].keys).toHaveLength(w.weeks.length);
    expect([gerufen[0].von, gerufen[0].bis]).toEqual([von, bis]);
    expect(plan).toHaveLength(w.weeks.length);
    expect(r.plan.every((x) => x.ok)).toBe(true);
  });
  it("un LN (papier ou vorbereitet) se rattache à la box de chaque semaine de la période", async () => {
    const gerufen = [];
    const repo = { boxManuellZuordnen: async (a) => { gerufen.push(a); return { rec: { von: a.von, bis: a.bis, tage: a.tage } }; } };
    const r = await lnImLeistungszeitraum({ repo, weeks: w.weeks, gruppe, von, bis, akteur: "LN-Management", lnId: "ln-fikt" });
    expect(gerufen).toHaveLength(w.weeks.length);
    expect(gerufen.every((a) => a.von === von && a.bis === bis)).toBe(true);
    expect(r.boxen).toHaveLength(w.weeks.length);
  });
  it("aucune règle « même jour » ou « même mois » : un Zeitraum vide ou inversé est seul refusé", async () => {
    const repo = { tankbelegMehrfachZuordnen: async () => ({}) };
    expect((await tankbelegImLeistungszeitraum({ repo, belegId: "b", weeks: w.weeks, gruppe, von: bis, bis: von })).refus.code).toBe("zeitraum");
    expect((await tankbelegImLeistungszeitraum({ repo, belegId: "b", weeks: w.weeks, gruppe, von: "2027-03-01", bis: "2027-03-31" })).refus.code).toBe("keine_baustelle");
  });
});

describe("③b le nettoyage par l'app : interrupteur AUS, confirmation, archivage (jamais d'effacement)", async () => {
  const { menageArchivieren } = await import("../../lib/dokument/menage.js");
  const liste = [
    { id: "m1", zustand: "Entwurf", erstelltVon: "Wochenplan", unterschriften: [], entscheidungen: [] },
    { id: "m2", zustand: "unterschrieben", erstelltVon: "Wochenplan", unterschriften: [{ von: "Fiktiv Eins" }], entscheidungen: [] },
  ];
  const porte = () => { const rufe = []; return { rufe, archivieren: async (id, o) => { rufe.push([id, o.grund]); return { dokument: { id } }; }, loeschen: async () => { throw new Error("nie löschen"); } }; };
  it("AUS (défaut) : rien", async () => {
    const p = porte();
    const r = await menageArchivieren({ ablage: p, dokumente: liste, ids: ["m1"], bestaetigt: true });
    expect(r.refus.code).toBe("schalter_aus");
    expect(p.rufe).toEqual([]);
  });
  it("EIN sans confirmation explicite : rien", async () => {
    const p = porte();
    const r = await menageArchivieren({ ablage: p, dokumente: liste, ids: ["m1"], bestaetigt: "ja", schalter: true });
    expect(r.refus.code).toBe("ohne_bestaetigung");
    expect(p.rufe).toEqual([]);
  });
  it("EIN + confirmation : seule la pièce inutilisée est ARCHIVÉE ; la signée n'est pas touchée", async () => {
    const p = porte();
    const r = await menageArchivieren({ ablage: p, dokumente: liste, ids: ["m1", "m2"], bestaetigt: true, schalter: true });
    expect(r.archiviert).toEqual(["m1"]);
    expect(r.uebersprungen).toEqual([{ id: "m2", grund: "nicht_unbenutzt" }]);
    expect(p.rufe.map((x) => x[0])).toEqual(["m1"]);
  });
});
