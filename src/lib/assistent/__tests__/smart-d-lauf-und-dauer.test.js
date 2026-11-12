// ============================================================
//  BANC · SMART lot D partie 2 et lot I — LE LIVRE DES ORDRES, LE RETOUR EN
//  ARRIÈRE, ET LES ORDRES PERMANENTS.
//
//  07.10.2026, concept V2 §7.2 règles 3 à 5 et clause 384 réponse 3. Ce qui se
//  mesure : un compte rendu qui distingue « manqué » de « pas tenté », une
//  liste d'appareil qui n'écrase jamais ce qu'elle n'a pas lu, une boucle
//  fermée qui porte l'identifiant de la tâche, un retour en arrière qui ne
//  renvoie AUCUN message de lui-même, et une échéance qui revient sans jamais
//  s'exécuter seule.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesen } from "../grammatik.js";
import { zuAuftrag, TUER } from "../auftragKatalog.js";
import {
  auftragAusfuehren, rueckgaengigPlan, rueckgaengigAusfuehren,
  SCHRITT_STAND, LAUF_REFUS,
} from "../auftragLauf.js";
import { auftraegeLesen, STAND } from "../auftraege.js";
import {
  dauerauftragNeu, dauerauftragMerken, dauerauftragSetzen, dauerauftragGetan,
  dauerauftraegeLesen, dauerauftraegeLage, faellig, naechsterTermin,
  rhythmusLesen, uhrzeitLesen, DAUER_STAND, DAUER_REFUS,
} from "../dauerauftraege.js";

const WOERTER = {
  baustellen: ["Kandel"], kunden: ["Infrago"],
  personen: ["Alain Nguemnang"], funktionen: ["SA", "BÜP"],
};
const JETZT = "2026-10-07T09:00:00.000Z";
const AKTEUR = { name: "le propriétaire", rolle: "chefin" };
const lire = (t) => lesen(t, { woerter: WOERTER, jetzt: new Date(JETZT) });

/** Un appareil de banc : une mémoire, et rien d'autre. */
const speicher = (start = "[]") => {
  let wert = start;
  return {
    getItem: () => wert,
    setItem: (_k, v) => { wert = v; },
    lies: () => wert,
  };
};
/** Un appareil muet : il ne rend rien, et on ne doit RIEN écraser chez lui. */
const stummerSpeicher = () => ({ getItem: () => { throw new Error("kein Zugriff"); }, setItem: () => {} });

const tuerenMit = (namen, { faellt = null } = {}) => {
  const rufe = [];
  const t = {};
  for (const n of namen) {
    t[n] = async (args) => {
      rufe.push({ porte: n, args });
      if (faellt === n) throw new Error("Tür verweigert");
      return { id: `${n}-1` };
    };
  }
  //  AUDIT-2 S3 : l'hôte traduit le nom en adresse ; sans elle, l'étape se refuse.
  t.empfaengerFuer = async (name) => (name === "Alain Nguemnang" ? "ma:m1" : null);
  return { tueren: t, rufe };
};

describe("UNITÉ · ① le compte rendu dit ce qui est passé, et ce qui n'a pas été tenté", () => {
  it("un ordre entier passe : son étape part, et le journal reçoit la trace", async () => {
    const r = zuAuftrag(lire("Erinnere Alain Nguemnang an seine Bestätigung."), { tueren: [TUER.SENDE] });
    const { tueren, rufe } = tuerenMit([TUER.SENDE, TUER.LOG]);
    const sp = speicher();
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: AKTEUR, tueren, speicher: sp, frage: "Erinnere …", jetzt: JETZT });
    expect(lauf.ok).toBe(true);
    expect(lauf.bericht.map((b) => b.stand)).toEqual([SCHRITT_STAND.DURCH]);
    //  Une seule trace, et elle vient du livre des ordres, pas d'une étape.
    expect(rufe.map((x) => x.porte)).toEqual([TUER.SENDE, TUER.LOG]);
    expect(lauf.spur).toBe(true);
    expect(auftraegeLesen(sp)[0].stand).toBe(STAND.ERLEDIGT);
  });

  //  Une chaîne à deux gestes, construite ici parce qu'aucun des dix ordres
  //  n'en a deux aujourd'hui : ce qui se mesure est la RÈGLE, pas l'ordre.
  const zweiSchritte = {
    id: "banc-zwei", titel: "Zwei Schritte", stufe: "ausfuehren",
    schritte: [
      { porte: TUER.SENDE, args: { an: "Alain Nguemnang" }, text: "Erster Schritt" },
      { porte: TUER.GEH_ZU, args: { ziel: "plan" }, text: "Zweiter Schritt" },
    ],
  };

  it("une étape manquée arrête la chaîne, et la suivante est « pas tentée »", async () => {
    const { tueren } = tuerenMit([TUER.SENDE, TUER.GEH_ZU, TUER.LOG], { faellt: TUER.SENDE });
    const sp = speicher();
    const lauf = await auftragAusfuehren(zweiSchritte, { akteur: AKTEUR, tueren, speicher: sp, jetzt: JETZT });
    expect(lauf.ok).toBe(false);
    expect(lauf.bericht[0].stand).toBe(SCHRITT_STAND.GESCHEITERT);
    expect(lauf.bericht[1].stand).toBe(SCHRITT_STAND.NICHT_VERSUCHT);
    expect(lauf.bericht[1].refus).toBe(LAUF_REFUS.nicht_versucht);
    const eintrag = auftraegeLesen(sp)[0];
    expect(eintrag.stand).toBe(STAND.GESCHEITERT);
    expect(eintrag.grund).toBeTruthy();
  });

  it("une porte absente est un refus nommé, pas un silence", async () => {
    const r = zuAuftrag(lire("Erinnere Alain Nguemnang an seine Bestätigung."), { tueren: [TUER.SENDE, TUER.LOG] });
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: AKTEUR, tueren: {}, speicher: speicher(), jetzt: JETZT });
    expect(lauf.ok).toBe(false);
    expect(lauf.bericht[0].refus).toBe(LAUF_REFUS.ohne_tuer);
  });

  it("sans personne nommée, rien ne part : un rôle n'est pas un acteur", async () => {
    const r = zuAuftrag(lire("Erinnere Alain Nguemnang an seine Bestätigung."), { tueren: [TUER.SENDE, TUER.LOG] });
    const { tueren, rufe } = tuerenMit([TUER.SENDE, TUER.LOG]);
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: { rolle: "chefin" }, tueren, speicher: speicher(), jetzt: JETZT });
    expect(lauf.ok).toBe(false);
    expect(lauf.refus).toBe(LAUF_REFUS.ohne_akteur);
    expect(rufe).toEqual([]);
  });

  it("un appareil muet n'est pas écrasé, et le lauf le dit", async () => {
    const r = zuAuftrag(lire("Erinnere Alain Nguemnang an seine Bestätigung."), { tueren: [TUER.SENDE, TUER.LOG] });
    const { tueren } = tuerenMit([TUER.SENDE, TUER.LOG]);
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: AKTEUR, tueren, speicher: stummerSpeicher(), jetzt: JETZT });
    expect(lauf.gemerkt).toBe(false);
    expect(lauf.ok).toBe(true);
  });
});

describe("UNITÉ · ② la boucle fermée : la trace porte la tâche résolue", () => {
  it("l'identifiant de la tâche entre dans ref, à côté de celui de l'ordre", async () => {
    const r = zuAuftrag(lire("Erinnere Alain Nguemnang an seine Bestätigung."), { tueren: [TUER.SENDE, TUER.LOG] });
    const spuren = [];
    const tueren = {
      [TUER.SENDE]: async () => ({ id: "m-1" }),
      [TUER.LOG]: async (e) => { spuren.push(e); },
      empfaengerFuer: async (name) => (name === "Alain Nguemnang" ? "ma:m1" : null),   // AUDIT-2 S3
    };
    const lauf = await auftragAusfuehren(r.auftrag, {
      akteur: AKTEUR, tueren, speicher: speicher(), frage: "Erinnere …", aufgabe: "todo-42", jetzt: JETZT,
    });
    expect(lauf.spur).toBe(true);
    const letzte = spuren[spuren.length - 1];
    expect(letzte.ref.aufgabe).toBe("todo-42");
    expect(letzte.ref.auftrag).toBe(lauf.auftragId);
    expect(letzte.akteur).toBe("le propriétaire");
  });

  it("sans porte de journal, l'ordre passe mais la trace est dite absente", async () => {
    const r = zuAuftrag(lire("Zeig mir die offenen Abweichungen."), { tueren: [TUER.GEH_ZU] });
    const { tueren } = tuerenMit([TUER.GEH_ZU]);
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: AKTEUR, tueren, speicher: speicher(), jetzt: JETZT });
    expect(lauf.ok).toBe(true);
    expect(lauf.spur).toBe(false);
  });
});

describe("UNITÉ · ③ « Mach das rückgängig » ne renvoie jamais un message tout seul", () => {
  it("un message parti devient une PROPOSITION de second message", async () => {
    const r = zuAuftrag(lire("Erinnere Alain Nguemnang an seine Bestätigung."), { tueren: [TUER.SENDE, TUER.LOG] });
    const { tueren } = tuerenMit([TUER.SENDE, TUER.LOG]);
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: AKTEUR, tueren, speicher: speicher(), jetzt: JETZT });
    const plan = rueckgaengigPlan(lauf);
    const gegen = plan.find((p) => p.art === "gegenmeldung");
    expect(gegen).toBeTruthy();
    expect(gegen.refus).toBe(LAUF_REFUS.schon_gesendet);

    const { tueren: t2, rufe } = tuerenMit([TUER.SENDE, TUER.LOG]);
    const zurueck = await rueckgaengigAusfuehren(lauf, { tueren: t2 });
    expect(zurueck.vorschlaege).toHaveLength(1);
    expect(rufe).toEqual([]);
  });

  it("une veille posée se retire par sa porte, et dans l'ordre inverse", async () => {
    const r = zuAuftrag(lire("Sag mir Bescheid, wenn der Leistungsnachweis eintrifft."),
      { tueren: [TUER.VEILLE] });
    const { tueren } = tuerenMit([TUER.VEILLE]);
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: AKTEUR, tueren, speicher: speicher(), jetzt: JETZT });
    const plan = rueckgaengigPlan(lauf);
    expect(plan[0].art).toBe("widerruf");
    expect(plan[0].porte).toBe("veilleZuruecknehmen");

    const { tueren: t2, rufe } = tuerenMit(["veilleZuruecknehmen"]);
    const zurueck = await rueckgaengigAusfuehren(lauf, { tueren: t2 });
    expect(zurueck.ok).toBe(true);
    expect(rufe.map((x) => x.porte)).toEqual(["veilleZuruecknehmen"]);
  });

  it("une navigation n'a rien à défaire, et le dit", async () => {
    const r = zuAuftrag(lire("Zeig mir die offenen Abweichungen."), { tueren: [TUER.GEH_ZU] });
    const { tueren } = tuerenMit([TUER.GEH_ZU]);
    const lauf = await auftragAusfuehren(r.auftrag, { akteur: AKTEUR, tueren, speicher: speicher(), jetzt: JETZT });
    const zurueck = await rueckgaengigAusfuehren(lauf, { tueren: {} });
    expect(zurueck.bericht[0].refus).toBe(LAUF_REFUS.nichts_zu_widerrufen);
  });
});

describe("UNITÉ · ④ les ordres permanents reviennent, et attendent leur oui", () => {
  it("le rythme ne se devine pas : une heure fausse n'est pas un rythme", () => {
    expect(uhrzeitLesen("15")).toBe("15:00");
    expect(uhrzeitLesen("15:30")).toBe("15:30");
    expect(uhrzeitLesen("25:00")).toBeNull();
    expect(rhythmusLesen({ wochentag: 4, uhrzeit: "15" })).toEqual({ wochentag: 4, uhrzeit: "15:00" });
    expect(rhythmusLesen({ wochentag: 9, uhrzeit: "15" })).toBeNull();
    expect(rhythmusLesen({ uhrzeit: "15" })).toBeNull();
    expect(dauerauftragNeu({ satz: "x", rhythmus: null }).refus).toBe(DAUER_REFUS.ohne_rhythmus);
    expect(dauerauftragNeu({ satz: "", rhythmus: { taeglich: true, uhrzeit: "9" } }).refus).toBe(DAUER_REFUS.ohne_satz);
  });

  it("« jeden Freitag um 15 Uhr » tombe bien un vendredi, après l'heure dite", () => {
    const iso = naechsterTermin({ wochentag: 4, uhrzeit: "15:00" }, new Date("2026-10-07T09:00:00"));
    const d = new Date(iso);
    expect((d.getDay() + 6) % 7).toBe(4);
    expect(d.getHours()).toBe(15);
    //  Le même jour, mais après l'heure : c'est la semaine suivante.
    const spaeter = new Date(naechsterTermin({ wochentag: 4, uhrzeit: "15:00" }, new Date("2026-10-09T16:00:00")));
    expect(spaeter.getDate()).toBe(16);
  });

  it("un ordre permanent s'inscrit, revient quand il est dû, et compte ses oublis", () => {
    const sp = speicher();
    const neu = dauerauftragNeu({
      satz: "Bereite die Leistungsnachweise der Woche vor.",
      rhythmus: { wochentag: 4, uhrzeit: "15:00" }, person: AKTEUR, jetzt: "2026-10-07T09:00:00",
    });
    expect(dauerauftragMerken(sp, neu)).toHaveLength(1);
    expect(faellig(dauerauftraegeLesen(sp), new Date("2026-10-07T10:00:00"))).toEqual([]);
    const dran = faellig(dauerauftraegeLesen(sp), new Date("2026-10-09T15:30:00"));
    expect(dran).toHaveLength(1);
    expect(dran[0].verpasst).toBe(0);
    const spaet = faellig(dauerauftraegeLesen(sp), new Date("2026-10-30T15:30:00"));
    expect(spaet[0].verpasst).toBe(3);
  });

  it("le tour fait pose le suivant, et ne rattrape rien en silence", () => {
    const sp = speicher();
    dauerauftragMerken(sp, dauerauftragNeu({
      satz: "Bereite die Leistungsnachweise der Woche vor.",
      rhythmus: { wochentag: 4, uhrzeit: "15:00" }, person: AKTEUR, jetzt: "2026-10-07T09:00:00",
    }));
    const id = dauerauftraegeLesen(sp)[0].id;
    const r = dauerauftragGetan(sp, id, "2026-10-09T15:40:00");
    expect(r.auftrag.letzter).toBe("2026-10-09T15:40:00");
    expect(faellig(dauerauftraegeLesen(sp), new Date("2026-10-09T16:00:00"))).toEqual([]);
  });

  it("en pause, il ne revient pas ; repris, il repart de maintenant", () => {
    const sp = speicher();
    dauerauftragMerken(sp, dauerauftragNeu({
      satz: "Bereite die Leistungsnachweise der Woche vor.",
      rhythmus: { taeglich: true, uhrzeit: "08:00" }, person: AKTEUR, jetzt: "2026-10-07T09:00:00",
    }));
    const id = dauerauftraegeLesen(sp)[0].id;
    dauerauftragSetzen(sp, id, DAUER_STAND.PAUSIERT, "2026-10-07T10:00:00");
    expect(faellig(dauerauftraegeLesen(sp), new Date("2026-10-20T09:00:00"))).toEqual([]);
    dauerauftragSetzen(sp, id, DAUER_STAND.AKTIV, "2026-10-20T09:00:00");
    expect(faellig(dauerauftraegeLesen(sp), new Date("2026-10-20T09:30:00"))).toEqual([]);
    expect(faellig(dauerauftraegeLesen(sp), new Date("2026-10-21T08:30:00"))).toHaveLength(1);
  });

  it("une liste non lue ne dit pas « rien à faire »", () => {
    expect(dauerauftraegeLesen(stummerSpeicher())).toBeNull();
    expect(faellig(null, new Date())).toBeNull();
    expect(dauerauftraegeLage(null)).toBeNull();
    expect(dauerauftragSetzen(stummerSpeicher(), "x", DAUER_STAND.AKTIV).refus).toBe(DAUER_REFUS.ungelesen);
  });

  it("la Lage compte les trois états, et ce qui est dû", () => {
    const sp = speicher();
    dauerauftragMerken(sp, dauerauftragNeu({
      satz: "Bereite die Leistungsnachweise der Woche vor.",
      rhythmus: { taeglich: true, uhrzeit: "08:00" }, person: AKTEUR, jetzt: "2026-10-07T09:00:00",
    }));
    const lage = dauerauftraegeLage(dauerauftraegeLesen(sp), { jetzt: new Date("2026-10-08T09:00:00") });
    expect(lage.jeStand.aktiv).toBe(1);
    expect(lage.jeStand.pausiert).toBe(0);
    expect(lage.faellig).toHaveLength(1);
  });
});
