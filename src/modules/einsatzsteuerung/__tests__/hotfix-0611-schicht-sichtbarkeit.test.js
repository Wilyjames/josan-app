// ============================================================
//  06.11.2026 · ORDRE DE WILFRID (hotfix prod, PRIORITÉ 1) — LE BANC.
//
//  « Quand on envoie les Schichten par Excel, les Mitarbeiter les voient déjà
//  dans leur app, et peuvent même bestätigen des Schichten DU PASSÉ. Ça ne
//  doit pas être le cas. » — « Un Mitarbeiter ne voit SA planification (et une
//  Schicht ajoutée) QUE lorsque l'Einsatzleiter clique Plan senden. Aucune
//  exception. » — « Le Zwilling ne s'arrête QUE quand on désactive la
//  fonction, PAS quand on sort du Baustellekasten. » — (20:15) « pas pour
//  confirmer tout le mois mais toute la semaine ; s'il y a un update, il ne
//  bestätigt QUE l'update ».
//
//  Remplace : 98aaa386f (24.10, « semaine commencée → visible ») et
//  60e28611c (24.10, « il navigue, mais il ne confirme pas encore »).
//
//  A · visibilité   B · pas de Bestätigung non envoyée   C · Zwilling
//  D · « toute la semaine » d'un geste, puis seulement l'update
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { weltFuerMa, zelleSichtbar, schichtFreigegeben, planSendenLage } from "../planSenden.js";
import { wKey, faelligeVon, offeneVon } from "../../bestaetigung/logic.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { naechsteAktion } from "../../ma/maPlanLogik.js";
import {
  zwillingBlaseLesen, zwillingBlaseSetzen, zwillingBlaseVergessen, ZWILLING_SPEICHER,
} from "../zwillingBlase.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ANNA = "Anna Muster";
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: ANNA }, { id: "ma-bernd", name: "Bernd Beispiel" }] };

//  Une semaine de trois jours planifiés pour Anna (lun, mar, mer) et un pour Bernd.
const woche = (tag, monday, stand = {}) => ({
  tag, monday,
  blocks: [{
    titles: Array(7).fill("Baustelle Muster"),
    days: Array(7).fill(null).map((_, d) => ({
      sid: `s${d}`, uhrzeit: d < 3 ? "07:00-15:00" : "",
      ...(stand[d] ? { stand: { am: stand[d], von: "dispo" } } : {}),
    })),
    pers: [
      { perDay: Array(7).fill(null).map((_, d) => (d < 3 ? { gemeldet: ANNA, funktion: "SAS" } : {})) },
      { perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { gemeldet: "Bernd Beispiel" } : {})) },
    ],
  }],
});
const VERGANGEN = woche("19.10-25.10.26", "2026-10-18T22:00:00.000Z");
const LAUFEND = woche("02.11-08.11.26", "2026-11-01T23:00:00.000Z");
const ZUKUNFT = woche("09.11-15.11.26", "2026-11-08T23:00:00.000Z");
const HEUTE = "2026-11-04";   //  mercredi de la semaine en cours
const welt = (...weeks) => ({ stammdaten: STAMM, weeks });
const annaZellen = (w) => w.blocks[0].pers[0].perDay;
const gesendet = (w, am = "2026-11-01T18:00:00.000Z") => ({ [wKey(w.tag, ANNA)]: am });

describe("A · aucune Schicht visible pour le Mitarbeiter sans state:wa — toute semaine", () => {
  it("non envoyée : passée, en cours, à venir → ses cases sont vides", () => {
    const m = weltFuerMa(welt(VERGANGEN, LAUFEND, ZUKUNFT), ANNA, {}, HEUTE);
    for (const w of m.weeks) {
      expect(annaZellen(w).slice(0, 3), w.tag).toEqual([{}, {}, {}]);
      expect(weekEinsaetze(w).filter((e) => e.name === ANNA), w.tag).toEqual([]);
    }
  });
  it("les cases des AUTRES ne sont pas touchées (seules les siennes tombent)", () => {
    const m = weltFuerMa(welt(LAUFEND), ANNA, {}, HEUTE);
    expect(m.weeks[0].blocks[0].pers[1].perDay[0].gemeldet).toBe("Bernd Beispiel");
  });
  it("envoyée → visible, et le monde n'est pas copié", () => {
    const ws = { ...gesendet(VERGANGEN), ...gesendet(LAUFEND), ...gesendet(ZUKUNFT) };
    const W = welt(VERGANGEN, LAUFEND, ZUKUNFT);
    expect(weltFuerMa(W, ANNA, ws, HEUTE)).toBe(W);
  });
  it("le grain est la semaine ET le nom : l'envoi d'une autre semaine ou d'un autre homme n'ouvre rien", () => {
    const ws = { ...gesendet(ZUKUNFT), [wKey(LAUFEND.tag, "Bernd Beispiel")]: "2026-11-01T18:00:00.000Z" };
    const m = weltFuerMa(welt(LAUFEND), ANNA, ws, HEUTE);
    expect(annaZellen(m.weeks[0]).slice(0, 3)).toEqual([{}, {}, {}]);
  });
  it("sa case comme remplaçant (« abgerechnet als ») tombe aussi sans envoi", () => {
    const w = woche(LAUFEND.tag, LAUFEND.monday);
    w.blocks[0].pers[1].perDay[0] = { gemeldet: "Bernd Beispiel", abgerechnet: ANNA };
    const m = weltFuerMa(welt(w), ANNA, {}, HEUTE);
    expect(m.weeks[0].blocks[0].pers[1].perDay[0]).toEqual({});
  });
  it("une graphie différente du même nom (espaces, casse) est la même clé", () => {
    const ws = { [wKey(LAUFEND.tag, "  anna   MUSTER ")]: "2026-11-01T18:00:00.000Z" };
    expect(weltFuerMa(welt(LAUFEND), ANNA, ws, HEUTE).weeks[0]).toBe(LAUFEND);
  });
  it("import Excel sans envoi → invisible, et Plan senden le compte comme « offen »", () => {
    //  Un import écrit la semaine (stand.am posé), rien n'est envoyé.
    const importiert = woche(ZUKUNFT.tag, ZUKUNFT.monday, { 0: "2026-11-04T09:00:00.000Z", 1: "2026-11-04T09:00:00.000Z" });
    expect(annaZellen(weltFuerMa(welt(importiert), ANNA, {}, HEUTE).weeks[0]).slice(0, 3)).toEqual([{}, {}, {}]);
    expect(planSendenLage({ week: importiert, waState: {}, stammdaten: STAMM }).offen).toContain(ANNA);
  });
  it("Schicht AJOUTÉE après l'envoi → invisible jusqu'au renvoi ; le bouton la compte (veraltet)", () => {
    const envoi = "2026-11-03T18:00:00.000Z";
    //  jeudi (d=3) ajouté le 04.11 à 10:00, APRÈS l'envoi du 03.11
    const w = woche(LAUFEND.tag, LAUFEND.monday, { 3: "2026-11-04T10:00:00.000Z" });
    w.blocks[0].days[3].uhrzeit = "07:00-15:00";
    w.blocks[0].pers[0].perDay[3] = { gemeldet: ANNA, funktion: "SAS" };
    const ws = gesendet(w, envoi);
    const m = weltFuerMa(welt(w), ANNA, ws, HEUTE);
    expect(annaZellen(m.weeks[0])[3], "la Schicht ajoutée n'existe pas pour lui").toEqual({});
    expect(annaZellen(m.weeks[0])[0].gemeldet, "ce qui a été envoyé reste").toBe(ANNA);
    const lage = planSendenLage({ week: w, waState: ws, stammdaten: STAMM });
    expect(lage.zuSenden, "Plan senden le renverra").toContain(ANNA);
    //  Plan senden repasse : la Schicht apparaît
    const ws2 = gesendet(w, "2026-11-04T11:00:00.000Z");
    expect(annaZellen(weltFuerMa(welt(w), ANNA, ws2, HEUTE).weeks[0])[3].gemeldet).toBe(ANNA);
  });
  it("un jour DÉJÀ PASSÉ d'une semaine envoyée reste visible même corrigé après l'envoi", () => {
    //  lundi (d=0) corrigé le 04.11 (ex. LN) : le jour travaillé ne s'efface pas
    const w = woche(LAUFEND.tag, LAUFEND.monday, { 0: "2026-11-04T10:00:00.000Z" });
    const ws = gesendet(w, "2026-11-01T18:00:00.000Z");
    expect(annaZellen(weltFuerMa(welt(w), ANNA, ws, HEUTE).weeks[0])[0].gemeldet).toBe(ANNA);
    expect(zelleSichtbar({ week: w, block: w.blocks[0], d: 0, zellName: ANNA, waState: ws, heute: HEUTE })).toBe(true);
    //  … mais le même changement sur aujourd'hui (d=2) la cache
    const w2 = woche(LAUFEND.tag, LAUFEND.monday, { 2: "2026-11-04T10:00:00.000Z" });
    expect(zelleSichtbar({ week: w2, block: w2.blocks[0], d: 2, zellName: ANNA, waState: ws, heute: HEUTE })).toBe(false);
  });
  it("une Schicht datée AVANT l'envoi reste visible (égalité comprise)", () => {
    const w = woche(LAUFEND.tag, LAUFEND.monday, { 2: "2026-11-01T18:00:00.000Z", 1: "2026-11-01T17:00:00.000Z" });
    const ws = gesendet(w, "2026-11-01T18:00:00.000Z");
    expect(weltFuerMa(welt(w), ANNA, ws, HEUTE).weeks[0]).toBe(w);
  });
  it("la cloche et le board relancent par le même juge, qui ne lit plus le jour", () => {
    for (const w of [VERGANGEN, LAUFEND, ZUKUNFT]) {
      expect(schichtFreigegeben({ tag: w.tag, monday: w.monday, name: ANNA, waState: {}, heute: HEUTE })).toBe(false);
      expect(schichtFreigegeben({ tag: w.tag, monday: w.monday, name: ANNA, waState: gesendet(w), heute: HEUTE })).toBe(true);
    }
  });
  it("le portail lit TOUT par weltFuerMa (plan, Bestätigung, .ics, chat)", () => {
    const APP = lies("../../../legacy/App.jsx");
    expect(APP).toContain("const data=useMemo(()=>weltFuerMa(weltRoh,name,waState),[weltRoh,name,waState]);");
  });
});

describe("B · aucune Bestätigung d'une Schicht non envoyée — passé compris", () => {
  const AM = new Date("2026-11-04T08:00:00.000Z");
  it("semaine non envoyée : rien à confirmer, passée comme à venir", () => {
    for (const w of [VERGANGEN, LAUFEND, ZUKUNFT]) {
      const sicht = weltFuerMa(welt(w), ANNA, {}, HEUTE).weeks[0];
      expect(offeneVon(sicht, ANNA, new Map()), w.tag).toEqual([]);
      expect(faelligeVon(sicht, ANNA, new Map(), AM), w.tag).toEqual([]);
    }
  });
  it("Schicht ajoutée non renvoyée : jamais dans la liste du geste", () => {
    const w = woche(ZUKUNFT.tag, ZUKUNFT.monday, { 3: "2026-11-04T10:00:00.000Z" });
    w.blocks[0].days[3].uhrzeit = "07:00-15:00";
    w.blocks[0].pers[0].perDay[3] = { gemeldet: ANNA };
    const sicht = weltFuerMa(welt(w), ANNA, gesendet(w, "2026-11-03T18:00:00.000Z"), HEUTE).weeks[0];
    expect(faelligeVon(sicht, ANNA, new Map(), AM).map((e) => e.tag)).toEqual([0, 1, 2]);
  });
});

describe("D · « toute la semaine bestätigen » d'un geste, puis SEULEMENT l'update", () => {
  const AM = new Date("2026-11-04T08:00:00.000Z");
  it("semaine envoyée : un geste propose TOUT ce qui attend", () => {
    const sicht = weltFuerMa(welt(ZUKUNFT), ANNA, gesendet(ZUKUNFT), HEUTE).weeks[0];
    const f = faelligeVon(sicht, ANNA, new Map(), AM);
    expect(f.length).toBe(3);
    const akt = naechsteAktion({ faellige: f.length, freigegeben: true, schichten: 3 });
    expect(akt.art).toBe("bestaetigen");
    expect(akt.knopf).toBe("Alle 3 bestätigen");
  });
  it("après un update (Schicht ajoutée puis renvoyée) : seul l'update est proposé", () => {
    const w = woche(ZUKUNFT.tag, ZUKUNFT.monday, { 3: "2026-11-04T10:00:00.000Z" });
    w.blocks[0].days[3].uhrzeit = "07:00-15:00";
    w.blocks[0].pers[0].perDay[3] = { gemeldet: ANNA };
    const sicht = weltFuerMa(welt(w), ANNA, gesendet(w, "2026-11-04T11:00:00.000Z"), HEUTE).weeks[0];
    const eig = weekEinsaetze(sicht).filter((e) => e.name === ANNA);
    //  les trois premières étaient confirmées avant l'update
    const status = new Map(eig.filter((e) => e.tag < 3).map((e) => [e.id, { st: "bestaetigt" }]));
    const f = faelligeVon(sicht, ANNA, status, AM);
    expect(f.map((e) => e.tag)).toEqual([3]);
    expect(naechsteAktion({ faellige: f.length, freigegeben: true, schichten: 4 }).knopf).toBe("Schicht bestätigen");
  });
  it("le geste est ATTEIGNABLE dans la vue du Mitarbeiter : « Deine Woche » porte wocheOk", () => {
    const APP = lies("../../../legacy/App.jsx");
    //  sammeln={false} (03.11) ne coupe que le doublon : le geste vit dans « Deine Woche »
    expect(APP).toMatch(/kopf=\{tt\("Deine Woche"\)\}[^]*?onAktion=\{akt\.art==="bestaetigen"\?wocheOk/);
    expect(APP).toContain("const n=await best.wocheBestaetigen();");
    const HOOK = lies("../../bestaetigung/hooks.js");
    expect(HOOK).toMatch(/const faellige = faelligOhne\(faelligeVon\(week, name, statusMap\)\)/);
  });
});

describe("C · le Zwilling ne s'arrête QUE quand on le désactive", () => {
  const speicher = new Map();
  beforeEach(() => {
    speicher.clear();
    globalThis.localStorage = {
      getItem: (k) => (speicher.has(k) ? speicher.get(k) : null),
      setItem: (k, v) => { speicher.set(k, String(v)); },
      removeItem: (k) => { speicher.delete(k); },
    };
    zwillingBlaseVergessen();
  });
  const BLASE = { tag: "09.11-15.11.26", kaesten: [2], d: null, seit: { "2|0|1": { name: ANNA, maId: "ma-anna", uhrzeit: "07:00", funktion: "SAS" } }, zahl: 0 };

  it("activer, sortir (l'écran se démonte, la page se recharge), rentrer → toujours actif", () => {
    zwillingBlaseSetzen(BLASE);
    zwillingBlaseVergessen();   //  ce que fait un démontage + rechargement : la mémoire du composant est perdue
    expect(zwillingBlaseLesen()).toEqual(BLASE);
    expect(JSON.parse(speicher.get(ZWILLING_SPEICHER)).kaesten).toEqual([2]);
  });
  it("les cloches retenues se comptent toujours (mise à jour fonctionnelle, forme useState)", () => {
    zwillingBlaseSetzen(BLASE);
    zwillingBlaseSetzen((s) => (s ? { ...s, zahl: (s.zahl || 0) + 1 } : s));
    zwillingBlaseVergessen();
    expect(zwillingBlaseLesen().zahl).toBe(1);
  });
  it("désactiver (« Zwilling fertig ») → arrêté, aussi après rechargement", () => {
    zwillingBlaseSetzen(BLASE);
    zwillingBlaseSetzen(null);
    zwillingBlaseVergessen();
    expect(zwillingBlaseLesen()).toBe(null);
    expect(speicher.has(ZWILLING_SPEICHER)).toBe(false);
  });
  it("un stockage illisible n'invente pas de Zwilling", () => {
    speicher.set(ZWILLING_SPEICHER, "{pas du json");
    expect(zwillingBlaseLesen()).toBe(null);
  });
  it("App : la bulle vit dans le magasin, et seul « Zwilling fertig » l'éteint", () => {
    const APP = lies("../../../legacy/App.jsx");
    expect(APP).toContain("const[zwillingBlase,setZwillingBlase]=useZwillingBlase();");
    expect(APP).not.toMatch(/const\[zwillingBlase,setZwillingBlase\]=useState\(/);
    expect((APP.match(/setZwillingBlase\(null\)/g) || []).length, "un seul geste éteint").toBe(1);
    expect(APP).toMatch(/const zwillingFertig=\(\)=>\{const bl=zwillingBlase;setZwillingBlase\(null\);/);
  });
  it("le panneau retrouve le brouillon d'un Zwilling actif quand il se remonte", () => {
    const P = lies("../components/PlanungsPanel.jsx");
    expect(P).toMatch(/const \[entwurf, setEntwurf\] = useState\(zwillingStart\);/);
    expect(P).toMatch(/const bl = zwillingBlaseLesen\(\);/);
  });
});
