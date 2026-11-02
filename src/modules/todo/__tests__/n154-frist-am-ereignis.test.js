// ============================================================
//  DÉFAUT n°154 — L'ÉCHÉANCE QUI POURSUIVAIT L'OBSERVATEUR.
//
//  Les SEPT échéances de `autoTodos` étaient calculées depuis `now`.
//  Sonde exécutée avant toute correction, sur une Schicht du 19.08 :
//
//      radar le 14.08 -> échéance 15.08 · überfällig: false
//      radar le 20.08 -> échéance 21.08 · überfällig: false  (Schicht passée)
//      radar le 30.09 -> échéance 01.10 · überfällig: false  (six semaines après)
//
//  L'échéance suivait la date d'observation. Et comme une proposition NON
//  REPRISE n'est persistée nulle part — `vorschlagKey` n'est stocké qu'une
//  fois reprise — elle est re-dérivée à chaque rendu avec une échéance
//  neuve. `istUeberfaellig` ne pouvait donc JAMAIS être vrai pour elle :
//  jamais en retard, donc jamais d'escalade.
//
//  Ce n'était pas un oubli, c'était pire : LE MÉCANISME AVAIT L'AIR DE
//  MARCHER. L'échéance s'affichait, `istUeberfaellig` existait et était
//  câblée — elle ne pouvait simplement pas se déclencher. Un cadran resté au
//  vert parce qu'il n'était branché à rien.
//
//  ─────────────────────────────────────────────────────────────
//  ET UNE SECONDE ERREUR, LA MIENNE, QUE CE BANC FIGE AUSSI.
//
//  J'avais écrit au journal que corriger les sept « exige de changer les
//  producteurs, car les anomalies ne portent pas de date d'événement ».
//  C'était FAUX sur les sept : `lnOffen` portait déjà `dd` (un objet Date),
//  `dokAblauf` portait `ablaufAm`, les Anfragen portaient `createdAt`,
//  `rechnungOffen` était construite en itérant les jours du bloc, et
//  `ub.zeilen` contenait les Einsätze eux-mêmes. Les producteurs AVAIENT
//  les dates ; ils ne les transmettaient pas.
//
//  J'ai déclaré une contrainte sans l'exécuter — exactement ce que le défaut
//  lui-même faisait. Une lecture n'est pas une exécution, y compris quand ce
//  qu'on lit est sa propre justification.
//  ─────────────────────────────────────────────────────────────
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  l'échéance ne bouge plus quand on regarde plus tard.
//   F2  en retard, ça le RESTE — c'est ce que n°154 rendait impossible.
//   F3  les SEPT sont ancrées, pas deux : chacune déclare `fristAusEreignis`.
//   F4  sans date, le repli est DÉCLARÉ, jamais silencieux.
//   F5  un document périmé a une échéance PASSÉE, égale à sa péremption.
//   F6  les Schichten non confirmées s'ancrent sur la PLUS PROCHE, et
//       AVANT elle — confirmer après coup ne sert à rien.
//   F7  l'ancien appel par NOMBRE fonctionne encore (rétro-compatibilité).
// ============================================================
import { describe, it, expect } from "vitest";
import { autoTodos, fristAusEreignis } from "../logic.js";
import { istUeberfaellig } from "../../koordination/logic.js";

const SCHICHT = new Date("2026-08-19T00:00:00Z");
const jour = (iso) => new Date(iso + "T08:00:00Z");
const cle = (v) => v.vorschlagKey;

describe("n°154 — l'échéance vient de l'événement, pas de l'observateur", () => {
  it("F1 · l'échéance ne bouge plus quand on regarde plus tard", () => {
    const vus = ["2026-08-14", "2026-08-20", "2026-09-30"].map((d) =>
      autoTodos({ schichtUnbestaetigt: [{ name: "Anna", datum: SCHICHT }] }, jour(d))[0]);
    const fristen = new Set(vus.map((v) => v.deadline));
    expect(fristen.size, "trois observations, UNE seule echeance").toBe(1);
    expect([...fristen][0].slice(0, 10)).toBe("2026-08-18");
  });

  it("F2 · en retard, ça le RESTE", () => {
    // C'est LA propriete que n°154 rendait impossible : avant, `ueberfaellig`
    // etait faux meme six semaines apres la Schicht.
    const av = jour("2026-08-14"), ap = jour("2026-09-30");
    const anom = { schichtUnbestaetigt: [{ name: "Anna", datum: SCHICHT }] };
    expect(istUeberfaellig({ ...autoTodos(anom, av)[0], status: "offen" }, av)).toBe(false);
    expect(istUeberfaellig({ ...autoTodos(anom, ap)[0], status: "offen" }, ap),
      "six semaines apres la Schicht").toBe(true);
  });

  it("F3 · les SEPT sont ancrées, pas deux", () => {
    const now = jour("2026-09-30");
    const d = new Date("2026-08-19T00:00:00Z");
    const V = autoTodos({
      lnOffen: [{ baustelle: "T4", key: "k1", id: "k1", datum: d }],
      belegeFehlen: [{ id: "b1", mitarbeiter: "Anna", datum: d }],
      dokAblauf: [{ refId: "d1", maName: "Anna", typ: "BÜP", tage: 3, ablauf: "2026-08-19" }],
      rechnungOffen: [{ baustelle: "T4", key: "w|0", datum: d }],
      anfrageOffen: [{ id: "a1", mitarbeiter: "Anna", datum: d }],
      kostenAnomalie: [{ id: "k1", titel: "x", datum: d }],
      schichtUnbestaetigt: [{ name: "Anna", datum: d }],
    }, now);

    expect(V, "les sept familles produisent une proposition").toHaveLength(7);
    for (const v of V) {
      expect(v.fristAusEreignis, `${cle(v)} n'est pas ancree`).toBe(true);
      expect(v.deadline, `${cle(v)} sans echeance`).toBeTruthy();
      // ancree sur le 19.08 : l'echeance ne peut pas etre en octobre
      expect(v.deadline.slice(0, 7), `${cle(v)} a derive vers l'observateur`)
        .toBe("2026-08");
    }
  });

  it("F4 · sans date, le repli est DÉCLARÉ, jamais silencieux", () => {
    // Oublier la provenance coute la precision, jamais la verite : l'objet
    // dit qu'il a devine. Meme regle qu'en U4.1 pour les distances.
    const now = jour("2026-09-30");
    const V = autoTodos({ lnOffen: [{ baustelle: "T4", key: "k", id: "k" }] }, now);
    expect(V[0].deadline).toBeTruthy();
    expect(V[0].fristAusEreignis, "le repli doit se DIRE").toBe(false);

    // et la fonction elle-meme le dit
    expect(fristAusEreignis(null, 2, now).fristAusEreignis).toBe(false);
    expect(fristAusEreignis("2026-08-19", 2, now).fristAusEreignis).toBe(true);
    expect(fristAusEreignis("2026-08-19", 2, now).deadline.slice(0, 10)).toBe("2026-08-21");
  });

  it("F5 · un document périmé a une échéance passée, égale à sa péremption", () => {
    // Avant : `now + tage` — donc un document perime depuis six mois se
    // voyait reoctroyer une echeance FUTURE a chaque rendu.
    const now = jour("2026-09-30");
    const V = autoTodos({ dokAblauf: [
      { refId: "d1", maName: "Anna", typ: "BÜP", abgelaufen: true, ablauf: "2026-03-01" },
    ] }, now);
    expect(V[0].deadline.slice(0, 10)).toBe("2026-03-01");
    expect(istUeberfaellig({ ...V[0], status: "offen" }, now)).toBe(true);
    expect(V[0].prioritaet).toBe("kritisch");
  });

  it("F6 · les Schichten non confirmées s'ancrent sur la plus proche, et AVANT elle", () => {
    // Confirmer une Schicht n'a de sens qu'AVANT qu'elle ait lieu. Et c'est
    // la plus PROCHE qui fait mordre l'echeance, pas la plus lointaine.
    const V = autoTodos({ schichtUnbestaetigt: [
      { name: "Carla", datum: new Date("2026-08-25T00:00:00Z") },
      { name: "Anna", datum: new Date("2026-08-19T00:00:00Z") },   // la plus proche
      { name: "Bernd", datum: new Date("2026-08-22T00:00:00Z") },
    ] }, jour("2026-08-10"));
    expect(V).toHaveLength(1);                    // UNE proposition, pas trois
    expect(V[0].titel).toContain("3 Schicht(en)");
    expect(V[0].deadline.slice(0, 10), "la veille de la plus proche").toBe("2026-08-18");
  });

  it("F7 · l'ancien appel par NOMBRE fonctionne encore", () => {
    // `ub.badge || 0` etait la forme historique. On ne casse pas un appelant
    // qui ne serait pas encore passe a la liste — mais il n'a pas de date,
    // donc son echeance est DECLAREE comme devinee.
    const V = autoTodos({ schichtUnbestaetigt: 4 }, jour("2026-08-10"));
    expect(V).toHaveLength(1);
    expect(V[0].titel).toContain("4 Schicht(en)");
    expect(V[0].fristAusEreignis).toBe(false);
  });
});
