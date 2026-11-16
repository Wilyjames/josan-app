// ============================================================
//  BLOC 27b — AUDIT GLOBAL, P13 : TRANSVERSAL — NOTIFICATIONS,
//  SYNCHRONISATION, CHATS (Wortlaut 85), DATENCENTER
//  50 scénarios clés : routage strict par profil/MA (jamais de clic
//  mort), priorités & accusés, actions DYNAMIQUES (chaque notification
//  propose sa Handlung), périodes, les QUATRE systèmes de chat côte à
//  côte, le Datencenter comme vitrine unique.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import {
  passtZuWho, zielErreichbar, wirdGeliefert, sicheresZiel, istOffen,
  gruppiere, vergleicheZuErledigen, aktionenFuer, filterePeriode, zaehleUngelesen,
} from "../modules/notifications/logic.js";
import { chatRepository } from "../modules/chat/repository.js";
import { direktKonvId } from "../modules/chat/logic.js";
import { kanalRepository } from "../modules/ln/kanalRepository.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { lnRepository } from "../modules/ln/repository.js";
import { sammleDokumente, wendeOverlayAn, zaehleNachKategorie } from "../modules/datencenter/logic.js";
import { emptyBlock } from "../lib/woche.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };

function macheWoche() {
  const b = emptyBlock();
  b.addr = "Speyer";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? ANNA.name : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A · ROUTAGE STRICT — chacun ne reçoit que le sien (10)
// ============================================================
describe("A · le routage strict des notifications", () => {
  it("A1 · le tronc commun (an:'dispo') matche tout profil Dispo", () => {
    expect(passtZuWho({ an: "dispo" }, { art: "dispo", drole: "lohn" })).toBe(true);
    expect(passtZuWho({ an: "dispo" }, { art: "dispo", drole: "kraftstoff" })).toBe(true);
  });
  it("A2 · une notif de DOMAINE n'atteint QUE son profil", () => {
    const n = { an: "dispo:lnb" };
    expect(passtZuWho(n, { art: "dispo", drole: "lnb" })).toBe(true);
    expect(passtZuWho(n, { art: "dispo", drole: "lohn" })).toBe(false);
  });
  it("A3 · 'ma:*' touche tous les Mitarbeiter", () => {
    expect(passtZuWho({ an: "ma:*" }, { art: "ma", id: ANNA.id })).toBe(true);
    expect(passtZuWho({ an: "ma:*" }, { art: "ma", id: BERND.id })).toBe(true);
  });
  it("A4 · 'ma:<id>' ne touche QUE lui", () => {
    const n = { an: "ma:" + ANNA.id };
    expect(passtZuWho(n, { art: "ma", id: ANNA.id })).toBe(true);
    expect(passtZuWho(n, { art: "ma", id: BERND.id })).toBe(false);
  });
  it("A5 · le tronc commun n'est livré QU'AUX profils qui peuvent ouvrir sa cible (fin des clics morts)", () => {
    const n = { an: "dispo", ziel: { view: "lohn" } };
    expect(wirdGeliefert(n, { art: "dispo", drole: "lohn" })).toBe(true);
    expect(wirdGeliefert(n, { art: "dispo", drole: "kraftstoff" })).toBe(false);
  });
  it("A6 · le DOMAINE ciblé est TOUJOURS livré — même si l'écran n'est pas le sien", () => {
    const n = { an: "dispo:statistiker", ziel: { view: "fuel" } };
    expect(wirdGeliefert(n, { art: "dispo", drole: "statistiker" })).toBe(true);
  });
  it("A7 · sicheresZiel replie sur un écran AUTORISÉ — jamais de no-op", () => {
    const n = { ziel: { view: "diagnose" } }; // réservé au master
    const z = sicheresZiel(n, { art: "dispo", drole: "lohn" });
    expect(z).toBeTruthy();
    expect(z.view).not.toBe("diagnose");
  });
  it("A8 · côté MA, la cible ne se réécrit jamais", () => {
    const n = { ziel: { tab: "plan" } };
    expect(sicheresZiel(n, { art: "ma", id: ANNA.id })).toEqual({ tab: "plan" });
  });
  it("A9 · sans cible : rien à ouvrir, donc jamais de clic mort", () => {
    expect(zielErreichbar({ ziel: null }, { art: "dispo", drole: "lohn" })).toBe(true);
  });
  it("A10 · le repository démo applique la règle : envoyé à lnb, invisible chez lohn", async () => {
    await notificationsRepository.sende({ an: "dispo:lnb", typ: "test_routage", id: "rt-1", titel: "X", text: "Y" });
    expect((await notificationsRepository.list({ art: "dispo", drole: "lnb" })).some((n) => n.id === "rt-1")).toBe(true);
    expect((await notificationsRepository.list({ art: "dispo", drole: "lohn" })).some((n) => n.id === "rt-1")).toBe(false);
  });
});

// ============================================================
//  B · PRIORITÉS, ACCUSÉS & LA CLOCHE (10)
// ============================================================
describe("B · priorités, accusés & la cloche", () => {
  it("B1 · KRITISCH reste « à traiter » jusqu'à l'ACCUSÉ — la lecture ne suffit pas", () => {
    expect(istOffen({ prioritaet: "kritisch", gelesen_am: "x" })).toBe(true);
    expect(istOffen({ prioritaet: "kritisch", bestaetigt_am: "x" })).toBe(false);
  });
  it("B2 · WICHTIG reste « à traiter » jusqu'à la lecture", () => {
    expect(istOffen({ prioritaet: "wichtig" })).toBe(true);
    expect(istOffen({ prioritaet: "wichtig", gelesen_am: "x" })).toBe(false);
  });
  it("B3 · INFO ne bloque jamais personne", () => {
    expect(istOffen({ prioritaet: "info" })).toBe(false);
  });
  it("B4 · la cloche a DEUX sections : à traiter, et le reste", () => {
    const g = gruppiere([
      { prioritaet: "kritisch", created_at: "2026-08-05" },
      { prioritaet: "info", created_at: "2026-08-04" },
    ]);
    expect(g.zuErledigen).toHaveLength(1);
    expect(g.infos).toHaveLength(1);
  });
  it("B5 · la DEADLINE la plus proche passe devant — sans deadline en dernier", () => {
    const l = [
      { id: "spät", prioritaet: "wichtig", deadline: "2026-08-20" },
      { id: "ohne", prioritaet: "wichtig" },
      { id: "bald", prioritaet: "wichtig", deadline: "2026-08-06" },
    ].sort(vergleicheZuErledigen);
    expect(l.map((x) => x.id)).toEqual(["bald", "spät", "ohne"]);
  });
  it("B6 · à deadline égale : kritisch avant wichtig", () => {
    const l = [
      { id: "w", prioritaet: "wichtig", deadline: "2026-08-06" },
      { id: "k", prioritaet: "kritisch", deadline: "2026-08-06" },
    ].sort(vergleicheZuErledigen);
    expect(l[0].id).toBe("k");
  });
  it("B7 · le badge compte non-lues + kritisch sans accusé", () => {
    expect(zaehleUngelesen([
      { prioritaet: "info" },                                   // non lue → compte
      { prioritaet: "kritisch", gelesen_am: "x" },              // lue mais pas accusée → compte
      { prioritaet: "wichtig", gelesen_am: "x" },               // lue → ne compte pas
    ])).toBe(2);
  });
  it("B8 · markGelesen : la wichtig sort du « à traiter »", async () => {
    await notificationsRepository.sende({ an: "dispo:lnb", typ: "t", id: "b8", titel: "X", text: "Y", prioritaet: "wichtig" });
    const who = { art: "dispo", drole: "lnb" };
    await notificationsRepository.markGelesen(who, "b8");
    const n = (await notificationsRepository.list(who)).find((x) => x.id === "b8");
    expect(istOffen(n)).toBe(false);
  });
  it("B9 · bestaetigen : la kritisch est enfin réglée", async () => {
    await notificationsRepository.sende({ an: "dispo:lnb", typ: "t", id: "b9", titel: "X", text: "Y", prioritaet: "kritisch" });
    const who = { art: "dispo", drole: "lnb" };
    await notificationsRepository.bestaetigen(who, "b9");
    const n = (await notificationsRepository.list(who)).find((x) => x.id === "b9");
    expect(istOffen(n)).toBe(false);
  });
  it("B10 · markAlleGelesen vide les non-lues d'un coup", async () => {
    const who = { art: "dispo", drole: "lnb" };
    await notificationsRepository.sende({ an: "dispo:lnb", typ: "t", id: "b10a", titel: "X", text: "Y", prioritaet: "wichtig" });
    await notificationsRepository.sende({ an: "dispo:lnb", typ: "t", id: "b10b", titel: "X", text: "Y", prioritaet: "wichtig" });
    await notificationsRepository.markAlleGelesen(who);
    const liste = await notificationsRepository.list(who);
    expect(liste.filter((n) => ["b10a", "b10b"].includes(n.id)).every((n) => n.gelesen_am)).toBe(true);
  });
});

// ============================================================
//  C · ACTIONS DYNAMIQUES — chaque notif propose sa Handlung (10)
// ============================================================
describe("C · les actions dynamiques (Wortlaut : « proposer une action à faire »)", () => {
  it("C1 · Schicht zugewiesen → Bestätigen (principal) + Ablehnen, sans quitter la cloche", () => {
    // 14.11.2026 · P3 P49 (couloir RAPPELS) — LE DÉCOR PORTE MAINTENANT SON `ziel`,
    // ET LES DEUX ASSERTIONS SONT GARDÉES MOT POUR MOT.
    //
    // Depuis K11.7, une cloche de Schicht SANS ziel du tout n'offre plus que
    // « Im Plan öffnen » : elle ne sait pas DE QUELLE Schicht elle parle, et
    // confirmer une Schicht inconnue n'a pas de sens. Ce décor-ci n'avait aucun
    // `ziel`, et il décrivait donc un objet que l'app NE PEUT PAS PRODUIRE :
    //   · le seul producteur, notifications/ereignisse.js#schichtZuweisungNotif
    //     (l.455-465), écrit TOUJOURS `ziel: { tab: "plan", ...ziel }` ;
    //   · la graine de démonstration mn01 (notifications/repository.js:153)
    //     porte elle aussi `ziel: { tab: "plan" }`.
    // Le décor reçoit donc le `ziel` que le producteur écrit — un ziel PARTIEL,
    // qui GARDE ses gestes (banc p49-schichtglocke-ohne-ziel.test.js, clause ③).
    // Rien n'est retiré ici : la frontière de K11.7 reste, et C1 reste C1.
    const a = aktionenFuer({ typ: "schicht_zuweisung", prioritaet: "wichtig", ziel: { tab: "plan" } });
    expect(a.find((x) => x.kind === "bestaetigen").prim).toBe(true);
    expect(a.some((x) => x.kind === "ablehnen")).toBe(true);
  });
  it("C2 · LN abgelehnt → « Korrigieren & neu hochladen » mène au bon endroit", () => {
    const a = aktionenFuer({ typ: "ln_abgelehnt" });
    const korr = a.find((x) => x.key === "korr");
    expect(korr.kind).toBe("nav");
    expect(korr.ziel).toMatchObject({ tab: "antr", bereich: "ln" });
  });
  it("C3 · Tankbeleg fehlt → « hochladen » au bon écran", () => {
    const a = aktionenFuer({ typ: "beleg_fehlt" });
    expect(a.find((x) => x.key === "up").ziel.bereich).toBe("kraftstoff");
  });
  it("C4 · Baustelle storniert → « Zur Kenntnis » (accusé)", () => {
    expect(aktionenFuer({ typ: "baustelle_storniert" }).some((x) => x.kind === "bestaetigen")).toBe(true);
  });
  it("C5 · type inconnu mais cible présente → au moins « Öffnen » (jamais zéro action)", () => {
    const a = aktionenFuer({ typ: "unbekannt", ziel: { view: "plan" } });
    expect(a.some((x) => x.key === "open" && x.kind === "nav")).toBe(true);
  });
  it("C6 · une KRITISCH non accusée porte TOUJOURS son accusé — ajouté en tête", () => {
    const a = aktionenFuer({ typ: "unbekannt", prioritaet: "kritisch" });
    expect(a[0].kind).toBe("bestaetigen");
  });
  it("C7 · toute notif encore à traiter propose « Erinnerung » (snooze)", () => {
    expect(aktionenFuer({ typ: "unbekannt", prioritaet: "wichtig" }).some((x) => x.kind === "snooze")).toBe(true);
  });
  it("C8 · Dispo : Bestätigung offen → « Erinnerung senden » vers l'écran unbest", () => {
    const a = aktionenFuer({ typ: "bestaetigung_offen" });
    expect(a.find((x) => x.key === "relance").ziel.view).toBe("unbest");
  });
  it("C9 · une Nachricht → « Antworten »", () => {
    expect(aktionenFuer({ typ: "nachricht" }).find((x) => x.key === "antw").ziel.view).toBe("msgs");
  });
  it("C10 · null/undefined : liste vide, jamais de crash", () => {
    expect(aktionenFuer(null)).toEqual([]);
    expect(aktionenFuer(undefined)).toEqual([]);
  });
});

// ============================================================
//  D · PÉRIODES (6)
// ============================================================
describe("D · les périodes de la cloche (Tag/Woche/Monat/alle)", () => {
  const NOW = new Date("2026-08-05T12:00:00");
  const liste = [
    { id: "heute", created_at: "2026-08-05T08:00:00" },
    { id: "vor3", created_at: "2026-08-02T08:00:00" },
    { id: "vor20", created_at: "2026-07-16T08:00:00" },
    { id: "vor60", created_at: "2026-06-06T08:00:00" },
  ];
  it("D1 · 'tag' = le jour calendaire", () => {
    expect(filterePeriode(liste, "tag", NOW).map((x) => x.id)).toEqual(["heute"]);
  });
  it("D2 · 'woche' = 7 jours glissants", () => {
    expect(filterePeriode(liste, "woche", NOW).map((x) => x.id)).toEqual(["heute", "vor3"]);
  });
  it("D3 · 'monat' = 31 jours glissants", () => {
    expect(filterePeriode(liste, "monat", NOW).map((x) => x.id)).toEqual(["heute", "vor3", "vor20"]);
  });
  it("D4 · 'alle' (et défaut) : tout", () => {
    expect(filterePeriode(liste, "alle", NOW)).toHaveLength(4);
    expect(filterePeriode(liste, null, NOW)).toHaveLength(4);
  });
  it("D5 · sans date : JAMAIS masquée (prudence)", () => {
    expect(filterePeriode([{ id: "x" }], "tag", NOW)).toHaveLength(1);
  });
  it("D6 · une date illisible ne masque pas non plus", () => {
    expect(filterePeriode([{ id: "x", created_at: "kaputt" }], "woche", NOW)).toHaveLength(1);
  });
});

// ============================================================
//  E · LES QUATRE SYSTÈMES DE CHAT — côte à côte (8)
// ============================================================
describe("E · les chats — Schicht, privé, Sakra-Kanal, transaction", () => {
  it("E1 · les quatre fils coexistent SANS se voir", async () => {
    await chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m1", text: "Schicht", vonId: ANNA.id, vonName: ANNA.name });
    const privat = direktKonvId(`s_${TAG}_b0_t0`, ANNA.name, BERND.name);
    await chatRepository.senden(privat, { id: "m2", text: "Privat", vonId: ANNA.id, vonName: ANNA.name });
    await kanalRepository.senden({ text: "Kanal", vonName: "LN-Management", vonRolle: "lnb" });
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Bahnhofstr. 1, Speyer", km: 100, betragGeschaetzt: 40 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "Kraftstoff" });
    const tx = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen[0].transaktion;
    await kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "ma", name: ANNA.name, text: "Tx" });
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t0`)).toHaveLength(1);
    expect(await chatRepository.nachrichten(privat)).toHaveLength(1);
    expect((await kanalRepository.list()).messages.some((m) => m.text === "Kanal")).toBe(true);
    expect((await kraftstoffRepository.leitstand()).chats.filter((c) => c.transaktionId === tx.id)).toHaveLength(1);
  });
  it("E2 · le fil privé est SYMÉTRIQUE : A→B et B→A, même conversation", () => {
    const k = `s_${TAG}_b0_t0`;
    expect(direktKonvId(k, ANNA.name, BERND.name)).toBe(direktKonvId(k, BERND.name, ANNA.name));
  });
  it("E3 · la pièce jointe voyage dans le message", async () => {
    await chatRepository.senden(`s_${TAG}_b0_t0`, {
      id: "m3", text: "Foto", vonId: ANNA.id, vonName: ANNA.name, dateiId: "f-1", dateiName: "zugang.jpg" });
    expect((await chatRepository.nachrichten(`s_${TAG}_b0_t0`))[0].dateiId).toBe("f-1");
  });
  it("E4 · SYNCHRO : deux systèmes écrivent au même instant — aucun ne perd", async () => {
    await Promise.all([
      chatRepository.senden(`s_${TAG}_b0_t0`, { id: "mA", text: "A", vonId: ANNA.id, vonName: ANNA.name }),
      kanalRepository.senden({ text: "B", vonName: "LNB", vonRolle: "lnb" }),
    ]);
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t0`)).toHaveLength(1);
    expect((await kanalRepository.list()).messages.some((m) => m.text === "B")).toBe(true);
  });
  it("E5 · SYNCHRO : deux messages du MÊME fil au même instant — les deux restent", async () => {
    await Promise.all([
      chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m1", text: "eins", vonId: ANNA.id, vonName: ANNA.name }),
      chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m2", text: "zwei", vonId: BERND.id, vonName: BERND.name }),
    ]);
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t0`)).toHaveLength(2);
  });
  it("E6 · l'ordre d'un fil se conserve", async () => {
    for (let i = 0; i < 5; i++)
      await chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m" + i, text: "T" + i, vonId: ANNA.id, vonName: ANNA.name });
    const msgs = await chatRepository.nachrichten(`s_${TAG}_b0_t0`);
    expect(msgs.map((m) => m.text)).toEqual(["T0", "T1", "T2", "T3", "T4"]);
  });
  it("E7 · un fil inconnu est simplement vide — pas d'erreur", async () => {
    expect(await chatRepository.nachrichten("gibt_es_nicht")).toEqual([]);
  });
  it("E8 · deux Schichten différents = deux salons étanches", async () => {
    await chatRepository.senden(`s_${TAG}_b0_t0`, { id: "m1", text: "Montag", vonId: ANNA.id, vonName: ANNA.name });
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t1`)).toHaveLength(0);
  });
});

// ============================================================
//  F · LE DATENCENTER — LA VITRINE UNIQUE (6)
// ============================================================
describe("F · le Datencenter — tous les documents, classés automatiquement", () => {
  it("F1 · le LN déposé apparaît, classé « ln »", async () => {
    const week = macheWoche();
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" });
    const dok = sammleDokumente({ weeks: [week], lnState: await lnRepository.list() });
    expect(dok.some((d) => d.dateiId === "f-ln" && d.kategorie === "ln")).toBe(true);
  });
  it("F2 · un document NEUF se distingue d'un document TRAITÉ (overlay)", async () => {
    const week = macheWoche();
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" });
    const dok = wendeOverlayAn(sammleDokumente({ weeks: [week], lnState: await lnRepository.list() }), {});
    const d = dok.find((x) => x.dateiId === "f-ln");
    expect(d.bearbStatus).toBeTruthy();
  });
  it("F3 · le comptage par catégorie tombe juste", async () => {
    const week = macheWoche();
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-1", fname: "A.jpg", wer: ANNA.name, quelle: "ma" });
    await lnRepository.einreichen({ key: `${TAG}|0|1`, fileId: "f-2", fname: "B.jpg", wer: ANNA.name, quelle: "ma" });
    const dok = sammleDokumente({ weeks: [week], lnState: await lnRepository.list() });
    const z = zaehleNachKategorie(dok);
    expect(z.ln).toBeGreaterThanOrEqual(2);
  });
  it("F4 · plusieurs SOURCES se rassemblent en un seul endroit", async () => {
    const week = macheWoche();
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" });
    const { fuhrparkRepository } = await import("../modules/fuhrpark/repository.js");
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 1", typ: "auto", tuevBis: "2027-01-01" });
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: fz.id, titel: "Schein", dateiId: "f-fz", dateiName: "schein.pdf", wer: "Fuhrpark" });
    const dok = sammleDokumente({ weeks: [week], lnState: await lnRepository.list(),
      fuhrpark: await fuhrparkRepository.uebersicht() });
    const kategorien = new Set(dok.map((d) => d.kategorie));
    expect(kategorien.has("ln")).toBe(true);
    expect(kategorien.has("fahrzeug")).toBe(true);
  });
  it("F5 · sans aucune source : vitrine vide, pas d'erreur", () => {
    expect(sammleDokumente({})).toEqual([]);
  });
  it("F6 · chaque document de la vitrine porte sa RÉFÉRENCE (dateiId + kategorie)", async () => {
    const week = macheWoche();
    await lnRepository.einreichen({ key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma" });
    const dok = sammleDokumente({ weeks: [week], lnState: await lnRepository.list() });
    expect(dok.every((d) => d.dateiId && d.kategorie)).toBe(true);
  });
});
