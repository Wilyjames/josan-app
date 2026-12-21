// ============================================================
//  LA PORTE DE CONFIRMATION — cahier §2 (25.07)
//
//  « Un Mitarbeiter ne doit être pris en compte que s'il a confirmé sa
//    Schicht. [...] ses heures ne doivent pas être calculées ; il ne doit pas
//    apparaître dans le Lohn, les statistiques, les bilans ou les
//    Leistungsnachweise ; il ne peut pas faire une Tank-Anfrage. »
//
//  Et les deux garde-fous qui vont avec :
//  · « Une ancienne confirmation ne doit jamais confirmer automatiquement
//      les futures planifications. »
//  · « Après la fin de la Schicht, le Mitarbeiter ne peut plus la confirmer
//      lui-même. Seul l'Einsatzleiter peut confirmer rétroactivement. »
// ============================================================
import { wKey } from "../logic.js"; // n°345 : le fabricant, pas un littéral
import { describe, it, expect, afterEach } from "vitest";
import {
  emptyBlock, weekEinsaetze, computeWeek, setBestaetigungsTor,
  BESTAETIGUNG_PFLICHT_AB, schnappschuss, fingerprint,
} from "../../../lib/woche.js";
import { wochenStatus, offeneVon, selbstAntwortErlaubt, schichtEnde, sKey } from "../logic.js"; import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; import { berlinInstant } from "../../../lib/dates.js";   // M9 (01.12) F4 ; e2 : + berlinInstant (hier : sans)

// Deux mondes : une semaine APRÈS le Stichtag (le régime s'applique), une
// semaine AVANT (le passé payé reste payé — on ne réécrit pas des salaires).
const MONTAG_NEU = new Date("2026-08-10T00:00:00.000Z").toISOString();
const MONTAG_ALT = new Date("2026-07-13T00:00:00.000Z").toISOString();

function mkWeek(monday, tag) {
  const b = emptyBlock();
  b.titles[0] = "Speyer Bf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-1" };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
  return { tag, monday, blocks: [b] };
}

// L'Einsatz vu PORTE DÉBRANCHÉE — pour construire des confirmations exactes.
function ohneTor(week) {
  setBestaetigungsTor(null);
  return weekEinsaetze(week)[0];
}
function conf2Fuer(week, e, status = "bestaetigt") {
  const snap = schnappschuss(e, week.monday);
  return { [wKey(week.tag, e.name)]: { ts: "2026-08-05T08:00:00Z", schichten: {
    [sKey(e)]: { st: status, ts: "2026-08-05T08:00:00Z", quelle: "app", v: fingerprint(snap), snap } } } };
}

afterEach(() => setBestaetigungsTor(null));

describe("La porte : sans confirmation, rien ne remonte", () => {
  it("porte débranchée (tests/outillage) : comportement historique intact", () => {
    const e = weekEinsaetze(mkWeek(MONTAG_NEU, "10.08-16.08"))[0];
    expect(e.wirk.zaehlt, "sans porte, la Schicht compte comme avant").toBe(true);
  });

  it("porte branchée, aucune réponse : ni heure, ni paie, ni carburant", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const e = weekEinsaetze(w)[0];
    expect(e.wirk.zaehlt, "① pas d'heure").toBe(false);
    expect(e.wirk.lohn, "② pas de paie").toBe(false);
    expect(e.wirk.fuel, "③ pas de Tank-Anfrage").toBe(false);
    expect(e.wirk.label).toBe("Nicht bestätigt");
    expect(e.unbestaetigt, "④ mais la Schicht reste désignée confirmable").toBe(true);
    expect(computeWeek(w).net, "⑤ la Wochenbilanz ne voit rien").toBe(0);
  });

  // Test final 09.08 · S-002. La barre du bas de la vue MA annonçait
  // « Diese Woche keine Einsätze » à quelqu'un dont la mission était affichée
  // juste au-dessus — et escamotait « Wochenplan bestätigen » dans le seul
  // état où il sert. Cause : elle testait `zaehlt` seul.
  it("une semaine dont la seule Schicht est NON confirmée n'est PAS une semaine vide", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const eins = weekEinsaetze(w);
    expect(eins.length, "la Schicht existe bel et bien").toBeGreaterThan(0);
    expect(eins.some((e) => e.wirk.zaehlt),
      "le piège : `zaehlt` seul dit « rien cette semaine »").toBe(false);
    expect(eins.some((e) => e.wirk.zaehlt || e.unbestaetigt),
      "l'idiome juste, celui de woche.js — il y a bien quelque chose à confirmer").toBe(true);
  });

  it("AVANT le Stichtag, le passé reste ce qu'il était — on ne réécrit pas des salaires versés", () => {
    const w = mkWeek(MONTAG_ALT, "13.07-19.07");
    setBestaetigungsTor({ conf: {}, conf2: {} });
    expect(weekEinsaetze(w)[0].wirk.zaehlt).toBe(true);
    expect(BESTAETIGUNG_PFLICHT_AB, "le Stichtag est daté, écrit, assumé").toBe("2026-08-04");
  });

  it("confirmée à la version courante : tout compte", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    const e0 = ohneTor(w);
    setBestaetigungsTor({ conf: {}, conf2: conf2Fuer(w, e0) });
    const e = weekEinsaetze(w)[0];
    expect(e.wirk.zaehlt).toBe(true);
    expect(e.wirk.fuel).toBe(true);
    expect(e.unbestaetigt).toBeUndefined();
  });

  it("confirmée PUIS déplacée : la règle verte reprend la main — à re-confirmer", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    const conf2 = conf2Fuer(w, ohneTor(w));
    // 22.10, ordre de Proprietaire (15 h 12) : l'Uhrzeit ne périme plus une
    // confirmation — la garde se déplace donc ici par sa Baustelle.
    w.blocks[0].titles[0] = "Worms Hbf"; // l'Einsatzleiter déplace la garde
    setBestaetigungsTor({ conf: {}, conf2 });
    expect(weekEinsaetze(w)[0].wirk.zaehlt,
      "un oui donné pour KL ne vaut pas pour Worms").toBe(false);
  });

  // Test final 09.08 · S-005. Le banc du dessus passait `conf: {}` — sans la
  // projection v1. Or dans l'app RÉELLE, chaque confirmation en écrit une, une
  // demi-seconde plus tard, donc avec un horodatage plus récent et SANS
  // empreinte. Le last-write-wins la choisissait, la règle verte était sautée,
  // et une Schicht déplacée continuait de compter pour la paie. Le banc ne
  // mentait pas : il ne posait pas la question.
  it("confirmée PUIS déplacée, AVEC la projection v1 que l'app écrit vraiment", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    const e0 = ohneTor(w);
    const conf2 = conf2Fuer(w, e0);
    // le v1 arrive APRÈS la décision qu'il projette — c'est le cas normal
    const conf = { [wKey(w.tag, e0.name)]: "2026-08-05T08:00:00.500Z|app" };
    // 22.10 : l'Uhrzeit ne périme plus (ordre de Proprietaire) — la Baustelle, si.
    w.blocks[0].titles[0] = "Worms Hbf";
    setBestaetigungsTor({ conf, conf2 });
    const e = weekEinsaetze(w)[0];
    expect(e.wirk.zaehlt, "la porte ne doit pas laisser passer une Schicht déplacée").toBe(false);
    expect(e.unbestaetigt, "elle reste confirmable").toBe(true);
  });

  it("un v1 plus récent qui dit AUTRE CHOSE l'emporte toujours — le LWW n'est pas cassé", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    const e0 = ohneTor(w);
    const conf2 = conf2Fuer(w, e0, "abgelehnt");
    const conf = { [wKey(w.tag, e0.name)]: "2026-08-06T09:00:00Z|whatsapp" };
    setBestaetigungsTor({ conf, conf2 });
    expect(weekEinsaetze(w)[0].wirk.zaehlt,
      "refus le 05, confirmation WhatsApp le 06 : c'est la dernière qui vaut").toBe(true);
  });

  it("refusée : ne compte évidemment pas", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    setBestaetigungsTor({ conf: {}, conf2: conf2Fuer(w, ohneTor(w), "abgelehnt") });
    expect(weekEinsaetze(w)[0].wirk.zaehlt).toBe(false);
  });

  it("Storniert reste Storniert — la porte ne maquille pas un autre statut", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    w.blocks[0].days[0].status = "Storniert";
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const e = weekEinsaetze(w)[0];
    expect(e.wirk.label).toBe("Storniert");
    expect(e.unbestaetigt, "un Storniert n'est pas « à confirmer »").toBeUndefined();
  });
});

describe("La vieille confirmation ne couvre jamais l'avenir", () => {
  it("une entrée v1 « semaine entière » SANS tri-état couvre sa semaine (données historiques)", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    setBestaetigungsTor({ conf: { [wKey(w.tag, "Max Muster")]: "2026-08-05T08:00:00Z" }, conf2: {} });
    expect(weekEinsaetze(w)[0].wirk.zaehlt).toBe(true);
  });

  it("mais dès qu'un tri-état existe, une Schicht AJOUTÉE APRÈS repart à zéro", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    const conf2 = conf2Fuer(w, ohneTor(w));
    // Le planificateur ajoute une DEUXIÈME journée après la confirmation.
    w.blocks[0].days[2] = { ...w.blocks[0].days[2], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-1" };
    w.blocks[0].pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
    setBestaetigungsTor({ conf: { [wKey(w.tag, "Max Muster")]: "2026-08-05T08:00:00Z" }, conf2 });
    const eins = weekEinsaetze(w);
    expect(eins.find((e) => e.tag === 0).wirk.zaehlt, "① la confirmée compte").toBe(true);
    expect(eins.find((e) => e.tag === 2).wirk.zaehlt, "② l'ajoutée ne compte PAS").toBe(false);
    // …et côté liste de Bestätigung, elle est OFFEN, à confirmer séparément.
    const map = wochenStatus(w, { [wKey(w.tag, "Max Muster")]: "2026-08-05T08:00:00Z" }, conf2);
    expect(map.get(eins.find((e) => e.tag === 2).id).st).toBe("offen");
  });

  it("PAS de deadlock : la Schicht bloquée par la porte reste dans la liste à confirmer", () => {
    const w = mkWeek(MONTAG_NEU, "10.08-16.08");
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const map = wochenStatus(w, {}, {});
    expect(map.size, "① elle apparaît dans wochenStatus").toBe(1);
    expect(offeneVon(w, "Max Muster", map), "② et dans les offene du MA").toHaveLength(1);
  });
});

describe("Après la fin de la Schicht, le MA ne se confirme plus lui-même", () => {
  const w = mkWeek(MONTAG_NEU, "10.08-16.08");
  const e = { tag: 0, von: "07:00", bis: "15:00" };

  it("avant la fin : le MA répond librement", () => {
    expect(selbstAntwortErlaubt(e, w.monday, new Date("2026-08-09T12:00:00Z"))).toBe(true);
  });
  it("après la fin : la main passe à l'Einsatzleitung", () => {
    expect(selbstAntwortErlaubt(e, w.monday, new Date("2026-08-11T00:00:00Z"))).toBe(false);
  });
  it("une garde de nuit finit LE LENDEMAIN — pas à minuit", () => {
    const nacht = { tag: 0, von: "22:00", bis: "06:00" };
    const ende = schichtEnde(nacht, w.monday);
    const tagsdrauf = new Date(ende.getTime() - 3600000); // 1 h avant la fin réelle
    expect(selbstAntwortErlaubt(nacht, w.monday, tagsdrauf)).toBe(true);
  });
  it("sans horaire, on ne bloque personne", () => {   // M9 (01.12) F4 : vrai sous AUS seulement (hier : sans condition)
    expect(selbstAntwortErlaubt({ tag: 0, von: "", bis: "" }, w.monday)).toBe(true);
    expect(schichtEnde({ tag: 0, von: "", bis: "" }, null)).toBeNull();
  });
  it("F4 (décision du 30.11) : sous bestaetigung:schicht_ohne_ende_1201, sans horaire = fini le surlendemain à 00:00, comme le serveur", () => {
    schalterLeserSetzen(() => ({ "bestaetigung:schicht_ohne_ende_1201": "an" }));
    try {
      const ende = berlinInstant(2026, 8, 12);   // M9 (01.12) e2 : lundi 10.08 (jour de Berlin) + 2, 00:00 BERLIN, comme le serveur (hier : setHours/setDate en heure locale — 2 h de trop sous UTC)
      expect(selbstAntwortErlaubt({ tag: 0, von: "", bis: "" }, w.monday, new Date(ende.getTime() - 3600000))).toBe(true);
      expect(selbstAntwortErlaubt({ tag: 0, von: "", bis: "" }, w.monday, new Date(ende.getTime() + 3600000))).toBe(false);
      expect(selbstAntwortErlaubt({ tag: 0, von: "", bis: "" }, w.monday)).toBe(false);   // des mois après : plus répondable
      expect(schichtEnde({ tag: 0, von: "", bis: "" }, null)).toBeNull();                // schichtEnde lui-même ne change pas
    } finally { schalterLeserSetzen(null); }
  });
});
