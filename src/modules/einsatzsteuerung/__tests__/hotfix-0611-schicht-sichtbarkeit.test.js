// ============================================================
//  06.11.2026 · ORDRE DE PROPRIETAIRE (hotfix prod, PRIORITÉ 1) — LE BANC.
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
//  Décision de Proprietaire du 06.11 sur le passé (variante b) : une semaine
//  ENTIÈREMENT PASSÉE jamais envoyée reste visible en lecture seule, jamais
//  bestätigbar ; la règle stricte vaut à partir de la semaine en cours.
//  D (06.11) : UN bouton « Wochenplan bestätigen » ; après un update, il ne
//  confirme QUE l'update (remplace 0b60cc9f6, 03.11, « Ansehen »).
//
//  A · visibilité   B · pas de Bestätigung non envoyée   C · Zwilling
//  D · « Wochenplan bestätigen », puis seulement l'update
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
//  Horloge qui AVANCE (shouldAdvanceTime) : le banc compare deux horodatages séparés de 5 ms.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"], shouldAdvanceTime: true, advanceTimeDelta: 1 });
apresTout(() => { viHorloge.useRealTimers(); });
import { readFileSync } from "node:fs";
import { weltFuerMa, zelleSichtbar, zelleBestaetigbar, schichtFreigegeben, planSendenLage } from "../planSenden.js";
import { wKey, faelligeVon, offeneVon } from "../../bestaetigung/logic.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { naechsteAktion } from "../../ma/maPlanLogik.js";
import { wochenplanListe, wochenplanBestaetigen } from "../../bestaetigung/wochenplanBestaetigen.js";
import { wochenStatus, sKey, schnappschuss } from "../../bestaetigung/logic.js";
import { bestaetigungRepository, CONF2_KEY } from "../../bestaetigung/repository.js";
import { wocheBestaetigen as wocheBefehl, schichtBestaetigen } from "../../bestaetigung/befehle.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import {
  zwillingBlaseLesen, zwillingBlaseSetzen, zwillingBlaseVergessen, ZWILLING_SPEICHER,
} from "../zwillingBlase.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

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
  it("non envoyée : en cours et à venir → ses cases sont vides", () => {
    const m = weltFuerMa(welt(LAUFEND, ZUKUNFT), ANNA, {}, HEUTE);
    for (const w of m.weeks) {
      expect(annaZellen(w).slice(0, 3), w.tag).toEqual([{}, {}, {}]);
      expect(weekEinsaetze(w).filter((e) => e.name === ANNA), w.tag).toEqual([]);
    }
  });
  it("(b) semaine ENTIÈREMENT passée jamais envoyée → visible (lecture seule)", () => {
    const m = weltFuerMa(welt(VERGANGEN), ANNA, {}, HEUTE);
    expect(m.weeks[0].tag).toBe(VERGANGEN.tag);   // 07.11 : la semaine porte désormais nurLesenIds
    expect(annaZellen(m.weeks[0])[0].gemeldet).toBe(ANNA);
  });
  it("(b) la frontière est le dimanche de la semaine : le dimanche même, elle est encore « en cours »", () => {
    const dimanche = "2026-11-08", lundi = "2026-11-09";
    expect(annaZellen(weltFuerMa(welt(LAUFEND), ANNA, {}, dimanche).weeks[0])[0]).toEqual({});
    expect(annaZellen(weltFuerMa(welt(LAUFEND), ANNA, {}, lundi).weeks[0])[0].gemeldet).toBe(ANNA);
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
  it("la case écrite avec une autre graphie que le compte (casse, espaces) tombe aussi", () => {
    const w = woche(LAUFEND.tag, LAUFEND.monday);
    w.blocks[0].pers[0].perDay[1] = { gemeldet: "anna   MUSTER", funktion: "SAS" };
    expect(annaZellen(weltFuerMa(welt(w), ANNA, {}, HEUTE).weeks[0])[1]).toEqual({});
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
  //  07.11.2026 (hotfix intérimaire, Proprietaire) : une Schicht d'une semaine envoyée ne disparaît plus ;
  //  datée après l'envoi, elle se VOIT mais n'est pas confirmable avant le renvoi. La copie envoyée
  //  (lot B « Plan senden ») rendra à nouveau invisible la seule modification.
  it("Schicht AJOUTÉE après l'envoi → visible mais NON confirmable jusqu'au renvoi ; le bouton la compte (veraltet)", () => {
    const envoi = "2026-11-03T18:00:00.000Z";
    //  jeudi (d=3) ajouté le 04.11 à 10:00, APRÈS l'envoi du 03.11
    const w = woche(LAUFEND.tag, LAUFEND.monday, { 3: "2026-11-04T10:00:00.000Z" });
    w.blocks[0].days[3].uhrzeit = "07:00-15:00";
    w.blocks[0].pers[0].perDay[3] = { gemeldet: ANNA, funktion: "SAS" };
    const ws = gesendet(w, envoi);
    const m = weltFuerMa(welt(w), ANNA, ws, HEUTE);
    expect(annaZellen(m.weeks[0])[3].gemeldet, "visible (hotfix 07.11)").toBe(ANNA);
    expect(offeneVon(m.weeks[0], ANNA, new Map()).map((e) => e.tag), "mais pas à confirmer").not.toContain(3);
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
    //  … et le même changement sur aujourd'hui (d=2) : visible (07.11), mais plus confirmable
    const w2 = woche(LAUFEND.tag, LAUFEND.monday, { 2: "2026-11-04T10:00:00.000Z" });
    expect(zelleSichtbar({ week: w2, block: w2.blocks[0], d: 2, zellName: ANNA, waState: ws, heute: HEUTE })).toBe(true);
    expect(zelleBestaetigbar({ week: w2, block: w2.blocks[0], d: 2, zellName: ANNA, waState: ws, heute: HEUTE })).toBe(false);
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
    const APP = quelle();
    expect(APP).toContain("const data=useMemo(()=>weltFuerMa(weltRoh,name,waState,undefined,(!viewAs&&maId)||null");   // M3 konto-fix 1208 (B4) : + la maId de la session (homonymes)
    expect(APP).toContain("),[weltRoh,name,waState,viewAs,maId]);");
  });
});

describe("B · aucune Bestätigung d'une Schicht non envoyée — passé compris", () => {
  const AM = new Date("2026-11-04T08:00:00.000Z");
  it("semaine non envoyée en cours ou à venir : rien à confirmer", () => {
    for (const w of [LAUFEND, ZUKUNFT]) {
      const sicht = weltFuerMa(welt(w), ANNA, {}, HEUTE).weeks[0];
      expect(offeneVon(sicht, ANNA, new Map()), w.tag).toEqual([]);
      expect(faelligeVon(sicht, ANNA, new Map(), AM), w.tag).toEqual([]);
    }
  });
  it("(b) semaine passée non envoyée : visible, JAMAIS bestätigbar", () => {
    const sicht = weltFuerMa(welt(VERGANGEN), ANNA, {}, HEUTE).weeks[0];
    expect(annaZellen(sicht).filter((z) => z && z.gemeldet === ANNA).length, "elle se voit").toBe(3);
    expect(offeneVon(sicht, ANNA, new Map()).length, "rien à confirmer (07.11)").toBe(0);
    expect(schichtFreigegeben({ tag: VERGANGEN.tag, monday: VERGANGEN.monday, name: ANNA, waState: {}, heute: HEUTE }),
      "la porte de la semaine reste fermée").toBe(false);
    const l = wochenplanListe(sicht, ANNA, new Map(), { now: AM });
    expect(l.faellige.length + l.aktualisiert.length, "le bouton n'a rien à prendre").toBe(0);
    expect(naechsteAktion({ faellige: 0, freigegeben: false, schichten: 3, vorbei: 3 }).knopf).toBe(null);
  });
  it("Schicht ajoutée non renvoyée : jamais dans la liste du geste", () => {
    const w = woche(ZUKUNFT.tag, ZUKUNFT.monday, { 3: "2026-11-04T10:00:00.000Z" });
    w.blocks[0].days[3].uhrzeit = "07:00-15:00";
    w.blocks[0].pers[0].perDay[3] = { gemeldet: ANNA };
    const sicht = weltFuerMa(welt(w), ANNA, gesendet(w, "2026-11-03T18:00:00.000Z"), HEUTE).weeks[0];
    expect(faelligeVon(sicht, ANNA, new Map(), AM).map((e) => e.tag)).toEqual([0, 1, 2]);
  });
});

describe("D · UN bouton « Wochenplan bestätigen », puis SEULEMENT l'update", () => {
  const AM = new Date("2026-11-04T08:00:00.000Z");
  it("le libellé est toujours « Wochenplan bestätigen » — semaine à confirmer comme update", () => {
    expect(naechsteAktion({ faellige: 3, freigegeben: true, schichten: 3 })).toMatchObject({ art: "bestaetigen", knopf: "Wochenplan bestätigen" });
    expect(naechsteAktion({ faellige: 1, freigegeben: true, schichten: 1 }).knopf).toBe("Wochenplan bestätigen");
    expect(naechsteAktion({ geaenderte: 1, freigegeben: true, schichten: 3 }))
      .toMatchObject({ art: "bestaetigen", update: true, text: "1 Schicht wurde geändert", knopf: "Wochenplan bestätigen" });
    expect(naechsteAktion({ geaenderte: 2, freigegeben: false, schichten: 3 })).toMatchObject({ art: "gesperrt", knopf: null });
  });
  it("une Schicht « geändert » déjà FINIE n'est pas reprise par le bouton (pas de Bestätigung dans le passé)", () => {
    const sicht = weltFuerMa(welt(LAUFEND), ANNA, gesendet(LAUFEND), HEUTE).weeks[0];
    const eig = weekEinsaetze(sicht).filter((e) => e.name === ANNA);
    const status = new Map(eig.map((e) => [e.id, { st: "geaendert" }]));
    //  mercredi 04.11 à 20:00 Berlin : lundi, mardi, mercredi sont finis
    const l = wochenplanListe(sicht, ANNA, status, { now: new Date("2026-11-04T19:00:00.000Z") });
    expect(l.aktualisiert).toEqual([]);
    const l2 = wochenplanListe(sicht, ANNA, status, { now: new Date("2026-11-01T19:00:00.000Z") });
    expect(l2.aktualisiert.map((e) => e.tag)).toEqual([0, 1, 2]);
  });
  it("semaine envoyée : le bouton prend tout ce qui attend", () => {
    const sicht = weltFuerMa(welt(ZUKUNFT), ANNA, gesendet(ZUKUNFT), HEUTE).weeks[0];
    expect(wochenplanListe(sicht, ANNA, new Map(), { now: AM }).faellige.length).toBe(3);
  });
  it("le geste est ATTEIGNABLE dans la vue du Mitarbeiter : « Deine Woche » porte wocheOk", () => {
    const APP = quelle();
    expect(APP).toMatch(/kopf=\{tt\("Deine Woche"\)\}[^]*?onAktion=\{akt\.art==="bestaetigen"\?wocheOk/);
    expect(APP).toContain("const n=await best.wocheBestaetigen();");
    const HOOK = lies("../../bestaetigung/hooks.js");
    expect(HOOK).toMatch(/const liste = wochenplanListe\(week, (?:name|wer), statusMap, \{ ausser(?:, conf2: daten\.conf2)? \}\);/);   // R7' : conf2 ; D5 (39) : `wer` = le nom seul sous mae:client AUS (maId sous EIN)
    expect(HOOK).toMatch(/\bn = await wochenplanBestaetigen\(\{ liste,/); expect(HOOK).toMatch(/catch \(err\) \{ const gehalten = wocheGehalten\(err, week, [^;]+\);[^\n]*? if \(vorher\) queryClient\.setQueryData\(qk, vorher\)/);   // n°97 (21.11) : la semaine GARDÉE en file est jugée d'abord ; le retour d'affichage suit, comme avant
  });
});

describe("D · banc de bout en bout : confirmée → update renvoyé → un clic → seul l'update", () => {
  //  Le magasin réel (KV en mémoire) et les VRAIES commandes que le hook appelle.
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  const W = () => {
    const w = woche("16.11-22.11.27", "2027-11-15T23:00:00.000Z");
    return w;
  };
  const klick = async (week) => {
    const d = await bestaetigungRepository.list(week.tag);
    const statusMap = wochenStatus(week, d.conf, d.conf2);
    const liste = wochenplanListe(week, ANNA, statusMap);
    return wochenplanBestaetigen({ liste,
      woche: (faellige) => wocheBefehl({ week, name: ANNA, faellige: faellige
        .map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday), maId: e.maId || null })) }),
      einzeln: (e) => schichtBestaetigen({ week, einsatz: e, name: e.name, status: "bestaetigt", grund: null }) });
  };
  const eintraege = async (week) => ((await sGet(CONF2_KEY, {}))[wKey(week.tag, ANNA)] || {}).schichten || {};
  const status = async (week) => {
    const d = await bestaetigungRepository.list(week.tag);
    const m = wochenStatus(week, d.conf, d.conf2);
    return weekEinsaetze(week).filter((e) => e.name === ANNA).map((e) => [e.tag, (m.get(e.id) || { st: "offen" }).st]);
  };

  it("premier clic : la semaine ; après un update (changée + ajoutée, renvoyées) : seulement l'update", async () => {
    const w = W();
    expect(await klick(w)).toBe(3);
    expect(await status(w)).toEqual([[0, "bestaetigt"], [1, "bestaetigt"], [2, "bestaetigt"]]);
    const vorher = await eintraege(w);
    await new Promise((r) => setTimeout(r, 5));   //  une autre milliseconde : l'horodatage trahirait une réécriture
    //  UPDATE : mardi change de Baustelle (l'heure seule ne périme plus une
    //  confirmation, ordre du 22.10), jeudi est ajouté — puis Plan senden
    w.blocks[0].titles[1] = "Baustelle Nord";
    w.blocks[0].days[3] = { ...w.blocks[0].days[3], uhrzeit: "07:00-15:00" };
    w.blocks[0].pers[0].perDay[3] = { gemeldet: ANNA, funktion: "SAS" };
    expect(await status(w)).toEqual([[0, "bestaetigt"], [1, "geaendert"], [2, "bestaetigt"], [3, "offen"]]);
    const akt = naechsteAktion({ faellige: 1, geaenderte: 1, freigegeben: true, schichten: 4 });
    expect(akt.knopf).toBe("Wochenplan bestätigen");
    expect(await klick(w), "le même bouton ne prend que les deux Schichten de l'update").toBe(2);
    expect(await status(w)).toEqual([[0, "bestaetigt"], [1, "bestaetigt"], [2, "bestaetigt"], [3, "bestaetigt"]]);
    const nachher = await eintraege(w);
    const k = (d) => sKey(weekEinsaetze(w).find((e) => e.name === ANNA && e.tag === d));
    expect(nachher[k(0)], "lundi : non réécrit, horodatage compris").toEqual(vorher[k(0)]);
    expect(nachher[k(2)], "mercredi : non réécrit, horodatage compris").toEqual(vorher[k(2)]);
    expect(nachher[k(1)].ts).not.toBe(vorher[k(1)].ts);
    expect(await klick(w), "plus rien à confirmer").toBe(0);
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
    const APP = quelle();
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
