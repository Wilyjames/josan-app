// ============================================================
//  NETZ · LOT T3-bis (M40-T3B, 04.12 ; clé client netz:signal_einmal_kanaele_1204) — bancs unitaires.
//  ① décision M10 n° 75 : une sœur qui reprend la place d'une ligne repliée retirée n'est PAS une arrivée (pas de carte
//     « Neue Benachrichtigung ») ; une vraie arrivée en reste une. ROUGE sur la base 710b83d430 (ankunft.js d'hier).
//  ② décision M10 n° 76 : TodoEcke — l'objet n'est accepté que s'il est un identifiant (refus du nom, du texte libre,
//     d'un refId différent, du nom de chantier pour « Rechnung fehlt »).
//  ③ `gemeinsamerStand` étendu aux canaux accrochés : un canal non lu (todo de statut inconnu, fait « nicht gemessen »)
//     interdit de conclure « erledigt ».
//  ④ l'accroche du Tagesbericht (`einmalAufgabeZu`) : AUS = la réponse d'hier (même objet) ; AN = l'Aufgabe du même
//     fait ; la voie d'hier garde la priorité ; jamais un nom.
//  ⑤ l'accroche générique (`einmalKanalMarkieren`) : AUS = la même liste ; AN = une entrée par fait.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  SIGNAL_EINMAL_KANAELE_SCHALTER, SIGNAL_EINMAL_SCHALTER, einmalFalten, todoKennung, kanalKennung, kanalStand, gemeinsamerStand,
  einmalAufgabe, einmalAufgabeZu, einmalKanalMarkieren, einmalOhneAufgabe, einmalVorratZu,
} from "../signalEinmal.js";
import { neueAnkuenfte } from "../../../modules/notifications/ankunft.js";
import { aufgabeZurEntscheidung } from "../../entscheidungen.js";
import { TODOS } from "../../../modules/tagesbericht/__tests__/_signal-einmal-kanaele-daten.js";

const AN = (k) => k === SIGNAL_EINMAL_KANAELE_SCHALTER;
const AUS_LESER = [null, undefined, () => false, () => { throw new Error("Karte kaputt"); }, (k) => k === SIGNAL_EINMAL_SCHALTER];

describe("NETZ · T3-bis ① décision 75 : une sœur qui reprend la place n'est pas une arrivée", () => {
  // TÜV du même véhicule par deux adresses (forme fz-tuev de FuhrparkWaechter.jsx), une cloche d'un autre fait
  const tuevA = { id: "fz-tuev:fz-t3b-1:2027-01-31:30:dispo:fuhrpark", typ: "fz_tuev", prioritaet: "wichtig", titel: "TÜV-Termin planen", text: "T3B-AB 1", created_at: "2026-12-04T09:02:00.000Z", gelesen_am: null };
  const tuevB = { ...tuevA, id: "fz-tuev:fz-t3b-1:2027-01-31:30:dispo:chefin", created_at: "2026-12-04T09:01:00.000Z" };
  const andere = { id: "chat:t3b-1", typ: "chat", titel: "Nachricht", text: "x", created_at: "2026-12-04T09:00:00.000Z", gelesen_am: null };

  it("la ligne repliée est retirée, la sœur reprend sa place : AUCUNE carte (rouge sur la base)", () => {
    const l1 = einmalFalten([andere, tuevA, tuevB]);
    expect(l1).toHaveLength(2);
    expect(l1[1].id).toBe(tuevA.id);
    const r1 = neueAnkuenfte(null, l1);
    // la ligne montrée (tuevA) est retirée (lue ailleurs, zurückgezogen) : tuevB est seule, sans repli
    const l2 = einmalFalten([andere, tuevB]);
    expect(l2[1]).toBe(tuevB);
    expect(neueAnkuenfte(r1.gesehen, l2).neu).toEqual([]);
  });

  it("une sœur repliée dès son arrivée (pas montrée) ne fait pas de carte plus tard non plus", () => {
    const r0 = neueAnkuenfte(null, einmalFalten([andere, tuevA]));
    const r1 = neueAnkuenfte(r0.gesehen, einmalFalten([andere, tuevA, tuevB]));   // tuevB arrive, repliée sous tuevA
    expect(r1.neu).toEqual([]);
    expect(neueAnkuenfte(r1.gesehen, einmalFalten([andere, tuevB])).neu).toEqual([]);
  });

  it("une VRAIE arrivée reste une arrivée : nouvelle ligne montrée, autre fait, même cloche remplacée (nouvelle date)", () => {
    const r0 = neueAnkuenfte(null, einmalFalten([andere, tuevB]));
    const r1 = neueAnkuenfte(r0.gesehen, einmalFalten([andere, tuevB, tuevA]));   // tuevA plus récente : elle est montrée
    expect(r1.neu.map((n) => n.id)).toEqual([tuevA.id]);
    const autre = { ...andere, id: "chat:t3b-2", created_at: "2026-12-04T09:03:00.000Z" };
    expect(neueAnkuenfte(r1.gesehen, einmalFalten([andere, tuevB, tuevA, autre])).neu.map((n) => n.id)).toEqual([autre.id]);
    const ersetzt = { ...tuevB, created_at: "2026-12-04T09:09:00.000Z" };
    expect(neueAnkuenfte(r1.gesehen, einmalFalten([andere, ersetzt])).neu.map((n) => n.id)).toEqual([ersetzt.id]);
  });

  it("liste d'hier (clé T3 éteinte : aucune ligne `signalEinmal`) : la détection d'hier, inchangée", () => {
    const r0 = neueAnkuenfte(null, [andere, tuevA, tuevB]);
    expect(neueAnkuenfte(r0.gesehen, [andere, tuevB]).neu).toEqual([]);
    const r1 = neueAnkuenfte(null, [andere]);
    expect(neueAnkuenfte(r1.gesehen, [andere, tuevB]).neu.map((n) => n.id)).toEqual([tuevB.id]);
    expect(neueAnkuenfte(null, [tuevA]).neu).toEqual([]);   // la première liste ne compte pas
  });

  it("une clé `schluessel` mal formée ne casse rien (pas de tableau : ignorée)", () => {
    const kaputt = { ...tuevA, signalEinmal: { schluessel: "pas un tableau" } };
    expect(() => neueAnkuenfte(new Set(), [kaputt])).not.toThrow();
    expect(neueAnkuenfte(new Set(), [kaputt]).neu.map((n) => n.id)).toEqual([tuevA.id]);
  });
});

describe("NETZ · T3-bis ② décision 76 : TodoEcke, un identifiant seulement", () => {
  it("anfrage / beleg : l'objet = le refId de la tâche ; sinon refusé (nom, texte libre, autre refId, repli #)", () => {
    expect(todoKennung({ vorschlagKey: "auto:beleg:anf-1", refId: "anf-1" })).toBe("anf-1");
    expect(todoKennung({ vorschlagKey: "auto:anfrage:anf-2", refId: "anf-2" })).toBe("anf-2");
    expect(todoKennung({ vorschlagKey: "auto:beleg:anf-1" })).toBeNull();                          // pas de refId
    expect(todoKennung({ vorschlagKey: "auto:beleg:Beispiel", refId: null })).toBeNull();          // repli sur un nom
    expect(todoKennung({ vorschlagKey: "auto:anfrage:Mitarbeiter Beispiel", refId: null })).toBeNull();   // nom avec blanc
    expect(todoKennung({ vorschlagKey: "auto:beleg:anf-1", refId: "anf-9" })).toBeNull();          // autre refId
    expect(todoKennung({ vorschlagKey: "auto:beleg:#3", refId: "#3" })).toBeNull();                // repli sans référence
    expect(todoKennung({ vorschlagKey: "auto:beleg:" + "x".repeat(141), refId: "x".repeat(141) })).toBeNull();
  });
  it("re : la clé de bloc `<semaine>|<n>` seulement, jamais le nom du chantier", () => {
    expect(todoKennung({ vorschlagKey: "auto:re:48|0", refId: null })).toBe("48|0");
    expect(todoKennung({ quelle: "auto:re:2026-W49|12" })).toBe("2026-W49|12");
    for (const k of ["auto:re:Nord", "auto:re:Baustelle Nord", "auto:re:2026-12-01|nord", "auto:re:48|", "auto:re:|3"]) expect(todoKennung({ vorschlagKey: k }), k).toBeNull();
  });
  it("kanalKennung : todo → id commun (identifiant), file → id sauf « gesamt », hors des neuf → null", () => {
    expect(kanalKennung("todo", TODOS[0])).toBe("beleg_fehlt:anf-t3b-0001");
    expect(kanalKennung("todo", TODOS[1])).toBe("kraftstoff_offen:anf-t3b-0002");
    expect(kanalKennung("todo", TODOS[3])).toBeNull();
    expect(kanalKennung("todo", TODOS[4])).toBeNull();
    expect(kanalKennung("todo", { vorschlagKey: "auto:ln:1", refId: "1" })).toBeNull();
    expect(kanalKennung("tagesbericht", { regel: "beleg_fehlt", id: "beleg_fehlt:anf-1" })).toBe("beleg_fehlt:anf-1");
    expect(kanalKennung("file", { regel: "beleg_fehlt", id: "beleg_fehlt:gesamt" })).toBeNull();
    expect(kanalKennung("kompass", { regel: "ln_fehlt", id: "ln_fehlt:x" })).toBeNull();
    expect(kanalKennung("glocke", { typ: "kraftstoff_anfrage", id: "ks-anfrage:anf-1" })).toBe("kraftstoff_offen:anf-1");
    expect(kanalKennung("nirgends", { id: "x" })).toBeNull();
  });
});

describe("NETZ · T3-bis ③ gemeinsamerStand étendu aux canaux accrochés", () => {
  it("kanalStand : todo (statuts), file / Tagesbericht (mesuré = neu, nicht gemessen = non lu), Glocke, autres", () => {
    expect(["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend", "geprueft", "erledigt", "??", ""].map((status) => kanalStand("todo", { status })))
      .toEqual(["neu", "neu", "in_arbeit", "in_arbeit", "in_arbeit", "erledigt", "erledigt", null, null]);
    expect(kanalStand("tagesbericht", { id: "beleg_fehlt:a" })).toBe("neu");
    expect(kanalStand("file", { id: "beleg_fehlt:gesamt", nichtGemessen: true })).toBeNull();
    expect(kanalStand("glocke", { gelesen_am: "x" })).toBe("gesehen");
    expect(kanalStand("material", { stand: "in_arbeit" })).toBe("in_arbeit");
    expect(kanalStand("radar", {})).toBeNull();
    expect(kanalStand("todo", null)).toBeNull();
  });
  it("un canal accroché non lu interdit de conclure « erledigt » ; lus, le plus avancé", () => {
    const st = (paare) => gemeinsamerStand(paare.map(([kanal, e]) => ({ kanal, stand: kanalStand(kanal, e) })));
    expect(st([["glocke", { bestaetigt_am: "x" }], ["todo", { status: "??" }]])).toEqual({ stand: "in_arbeit", nichtGelesen: ["todo"], kanaele: ["glocke"] });
    expect(st([["todo", { status: "erledigt" }], ["tagesbericht", { nichtGemessen: true }]]).stand).toBe("in_arbeit");
    expect(st([["todo", { status: "erledigt" }], ["tagesbericht", { nichtGemessen: true }], ["glocke", { gelesen_am: "x" }]]).stand).toBe("gesehen");
    expect(st([["todo", { status: "erledigt" }], ["tagesbericht", { id: "x" }]]).stand).toBe("erledigt");
    expect(st([["todo", { status: "in_arbeit" }], ["glocke", {}]]).stand).toBe("in_arbeit");
  });
});

describe("NETZ · T3-bis ④ l'accroche du Tagesbericht", () => {
  it("AUS (absente, éteinte, lecteur en erreur, seule la clé T3) : la réponse d'hier, même objet, même null", () => {
    for (const an of AUS_LESER) {
      const f = einmalAufgabeZu(aufgabeZurEntscheidung, an);
      expect(f(TODOS, "beleg_fehlt:anf-t3b-0001")).toBeNull();
      expect(f(TODOS, "beleg_fehlt:anf-t3b-0003")).toBe(TODOS[2]);
      expect(f(null, "beleg_fehlt:anf-t3b-0001")).toBeNull();
    }
    expect(einmalAufgabeZu(null, AN)).toBeNull();
  });
  it("AN : l'Aufgabe de la TodoEcke du même fait ; la voie d'hier d'abord ; jamais un nom, jamais « gesamt »", () => {
    const f = einmalAufgabeZu(aufgabeZurEntscheidung, AN);
    expect(f(TODOS, "beleg_fehlt:anf-t3b-0001")).toBe(TODOS[0]);
    expect(f(TODOS, "kraftstoff_offen:anf-t3b-0002")).toBe(TODOS[1]);
    expect(f(TODOS, "beleg_fehlt:anf-t3b-0003")).toBe(TODOS[2]);
    expect(f(TODOS, "beleg_fehlt:anf-t3b-0004")).toBeNull();          // refId différent (n° 76)
    expect(f(TODOS, "beleg_fehlt:Mitarbeiter Beispiel")).toBeNull();  // un nom
    expect(f(TODOS, "beleg_fehlt:gesamt")).toBeNull();
    expect(f(TODOS, "kraftstoff_offen:anf-t3b-0001")).toBeNull();     // autre signal, même objet
    expect(f(TODOS, "ln_fehlt:anf-t3b-0001")).toBeNull();
    expect(f(null, "beleg_fehlt:anf-t3b-0001")).toBeNull();
    expect(einmalAufgabe(TODOS, "")).toBeNull();
  });
});

describe("NETZ · T3-bis ⑤ l'accroche générique d'un canal", () => {
  const liste = [
    { id: "v1", vorschlagKey: "auto:beleg:anf-1", refId: "anf-1" },
    { id: "v2", vorschlagKey: "auto:ln:x", refId: "x" },
    { id: "v3", vorschlagKey: "auto:beleg:anf-1", refId: "anf-1" },
    { id: "v4", vorschlagKey: "auto:beleg:Beispiel", refId: null },
  ];
  it("AUS : la même liste (même objet), quel que soit le lecteur", () => {
    for (const an of AUS_LESER) expect(einmalKanalMarkieren("todo", liste, an)).toBe(liste);
    expect(einmalKanalMarkieren("todo", null, AN)).toBeNull();
  });
  it("AN : une entrée par fait, copie marquée, doublon replié (ids), le reste tel quel, rien modifié en place", () => {
    const vorher = JSON.stringify(liste);
    const r = einmalKanalMarkieren("todo", liste, AN);
    expect(r.map((e) => e.id)).toEqual(["v1", "v2", "v4"]);
    expect(r[0]).not.toBe(liste[0]);
    expect(r[0].signalEinmal).toEqual({ id: "beleg_fehlt:anf-1", signal: "beleg_fehlt", kanal: "todo", ids: ["v1", "v3"] });
    expect(r[1]).toBe(liste[1]);
    expect(r[2]).toBe(liste[3]);
    expect(JSON.stringify(liste)).toBe(vorher);
    const radar = einmalKanalMarkieren("radar", [{ artikelId: "art-1", baustelle: "Nord", seit: "2026-11-20", key: "k1" }], AN);
    expect(radar[0].signalEinmal.id).toBe("material_rueckgabe_ueberfaellig:art-1:nord:2026-11-20");
  });
});

describe("NETZ · T3-bis ⑥ les accroches proposées (arbitrage M3) : Postfach réel, TodoEcke miroir", () => {
  it("Postfach Kraftstoff, forme RÉELLE (anf:/feh:) → l'id commun de la demande ; autres arts : null", () => {
    expect(kanalKennung("postfach", { art: "anfrage", id: "anf:anf-1" })).toBe("kraftstoff_offen:anf-1");
    expect(kanalKennung("postfach", { art: "beleg_fehlt", id: "feh:anf-1" })).toBe("beleg_fehlt:anf-1");
    expect(kanalKennung("postfach", { art: "beleg_pruefen", id: "bel:anf-1" })).toBeNull();
    expect(kanalKennung("postfach", { art: "anfrage", id: "x:anf-1" })).toBeNull();
    expect(kanalKennung("postfach", { art: "anfrage", id: "anf:mit blank" })).toBeNull();
    expect(kanalKennung("postfach", { art: "tankgeld", anfrageId: "anf-1" })).toBe("kraftstoff_offen:anf-1");   // forme du registre, gardée
  });
  it("TodoEcke : AUS = la même liste ; AN = sans le Vorschlag dont le fait a déjà une Aufgabe (file ou TodoEcke)", () => {
    const v = [
      { vorschlagKey: "auto:beleg:anf-1", refId: "anf-1" }, { vorschlagKey: "auto:anfrage:anf-2", refId: "anf-2" },
      { vorschlagKey: "auto:beleg:Beispiel", refId: null }, { vorschlagKey: "auto:ln:x", refId: "x" },
    ];
    const todos = [{ refTabelle: "entscheidungen", refId: "beleg_fehlt:anf-1", status: "offen" }, { refTabelle: "entscheidungen", refId: "beleg_fehlt:Beispiel" }];
    for (const an of AUS_LESER) expect(einmalOhneAufgabe(v, todos, an)).toBe(v);
    expect(einmalOhneAufgabe(v, todos, AN)).toEqual([v[1], v[2], v[3]]);
    expect(einmalOhneAufgabe(v, [{ vorschlagKey: "auto:anfrage:anf-2", refId: "anf-2" }], AN)).toEqual([v[0], v[2], v[3]]);
    expect(einmalOhneAufgabe(v, [], AN)).toBe(v);
    expect(einmalOhneAufgabe(v, null, AN)).toBe(v);
  });
});

describe("NETZ · T3-bis ⑦ l'accroche posée du Tagesbericht (einmalVorratZu, WochenVorrat.jsx)", () => {
  const fall = (id, extra = {}) => ({ id, regel: id.split(":")[0], text: "x", anzahl: 1, nichtGemessen: false, aufgabe: null, ...extra });
  const R = { zustand: "ok", anzahl: 4, funktionen: [{ funktion_id: "tank", themen: [{ thema_id: "t", faelle: [
    fall("beleg_fehlt:anf-t3b-0001"), fall("beleg_fehlt:anf-t3b-0004"), fall("beleg_fehlt:anf-t3b-0003", { aufgabe: { id: "alt", status: "offen", besitzerRolle: null } }),
    fall("beleg_fehlt:gesamt", { nichtGemessen: true, anzahl: null })] }] }] };
  const alt = () => R;
  it("AUS (toutes formes) ou Aufgaben non lues : la réserve d'hier, même objet", () => {
    for (const an of AUS_LESER) expect(einmalVorratZu(alt, an)({ todos: TODOS })).toBe(R);
    expect(einmalVorratZu(alt, AN)({ todos: null })).toBe(R);
    expect(einmalVorratZu(alt, AN)({ todos: [] })).toBe(R);
    expect(einmalVorratZu(null, AN)).toBeNull();
  });
  it("AN : le fait repris reçoit l'Aufgabe de la TodoEcke (forme courte) ; la voie d'hier, le nom, nicht gemessen : intacts ; rien en place", () => {
    const vorher = JSON.stringify(R);
    const r = einmalVorratZu(alt, AN)({ todos: TODOS });
    expect(r).not.toBe(R);
    const f = r.funktionen[0].themen[0].faelle;
    expect(f[0].aufgabe).toEqual({ id: "todo-t3b-1", status: "in_arbeit", besitzerRolle: "kraftstoff" });
    expect(f[1]).toBe(R.funktionen[0].themen[0].faelle[1]);
    expect(f[2]).toBe(R.funktionen[0].themen[0].faelle[2]);
    expect(f[3]).toBe(R.funktionen[0].themen[0].faelle[3]);
    expect(r.anzahl).toBe(R.anzahl);
    expect(JSON.stringify(R)).toBe(vorher);
  });
});
