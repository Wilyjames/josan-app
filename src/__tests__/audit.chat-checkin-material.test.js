// ============================================================
//  AUDIT — CHAT par Schicht, CHECK-IN, MATERIAL-QR et FUHRPARK/DOCUMENTS.
//
//  Wortlaut : « le mitarbeiter doit avoir la possibilité de choisir un schicht
//  dans lequel il est planifié et ne tchatcher qu'avec les gens de son schicht
//  en particulier » · « envoyer un message groupe aux gens de son schicht du
//  jour ou même les écrire en privé » · bonus 17.07 : « check-in "je suis sur
//  place" au début du Schicht, sans GPS intrusif ».
//
//  Enjeu du chat : un salarié ne doit JAMAIS pouvoir lire la conversation
//  d'une équipe dont il ne fait pas partie. C'est une question de confiance,
//  pas de confort.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock } from "../lib/woche.js";
import {
  schichtKonvId, direktKonvId, schichtTeam, baustelleKonvId, baustelleTeam,
  baueChatNachricht, sortNachrichten, chatBilanz,
} from "../modules/chat/logic.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { materialRepository } from "../modules/material/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { laeuftAbListe, nichtPlanbar } from "../modules/verwaltung/logic.js";
import { tuevInfo, fahrzeugNutzungssperre } from "../modules/fuhrpark/logic.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const FREMD = { id: "ma-carla", name: "Carla Weiss" };

/** Une semaine : lundi = Anna + Bernd sur Speyer ; Carla n'y est PAS. */
function macheWoche() {
  const b = emptyBlock();
  b.titles[0] = "Speyer Bf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  b.pers = [
    { perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === 0 ? "150 SA" : "",
      gemeldet: d === 0 ? ANNA.name : "", abgerechnet: "", auto: "" })) },
    { perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === 0 ? "200 ARB" : "",
      gemeldet: d === 0 ? BERND.name : "", abgerechnet: "", auto: "" })) },
  ];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A) CHAT — cloisonné par Schicht
// ============================================================
describe("A) chat de Schicht : l'équipe, et personne d'autre", () => {
  it("① l'équipe d'un Schicht = exactement les personnes planifiées ce jour-là", () => {
    const week = macheWoche();
    const team = schichtTeam(week, 0, 0).map((x) => x.name || x);
    expect(team).toContain(ANNA.name);
    expect(team).toContain(BERND.name);
    expect(team, "wer nicht geplant ist, gehört nicht in den Schicht-Chat").not.toContain(FREMD.name);
  });

  it("② un jour sans planification n'a pas d'équipe (pas de salon fantôme)", () => {
    const week = macheWoche();
    expect(schichtTeam(week, 0, 3)).toHaveLength(0);
  });

  it("③ l'identifiant de conversation est stable et propre à ce Schicht", () => {
    const a = schichtKonvId(TAG, 0, 0);
    expect(schichtKonvId(TAG, 0, 0), "gleiche Schicht ⇒ gleicher Raum").toBe(a);
    expect(schichtKonvId(TAG, 0, 1)).not.toBe(a);
    expect(schichtKonvId(TAG, 1, 0)).not.toBe(a);
  });

  it("④ une conversation privée est la MÊME quel que soit celui qui l'ouvre", () => {
    const ab = direktKonvId("s1", ANNA.name, BERND.name);
    const ba = direktKonvId("s1", BERND.name, ANNA.name);
    expect(ab, "sonst entstehen zwei getrennte Fäden für dasselbe Gespräch").toBe(ba);
  });

  it("⑤ le salon de chantier couvre la semaine, pas un seul jour", () => {
    const week = macheWoche();
    expect(baustelleKonvId(TAG, 0)).not.toBe(schichtKonvId(TAG, 0, 0));
    const team = baustelleTeam(week, 0).map((x) => x.name || x);
    expect(team).toContain(ANNA.name);
    expect(team).toContain(BERND.name);
  });

  it("⑥ un message garde son auteur, son heure et sa pièce jointe", () => {
    const m = baueChatNachricht({
      id: "m1", text: "Treffpunkt 06:45", vonName: ANNA.name, vonId: ANNA.id,
      vonRolle: "ma", ts: "2026-07-20T05:00:00.000Z", dateiId: "f1", dateiName: "plan.pdf",
    });
    expect(m.text).toBe("Treffpunkt 06:45");
    expect(m.vonName).toBe(ANNA.name);
    expect(m.dateiId).toBe("f1");
    expect(m.ts).toBeTruthy();
  });

  it("⑦ les messages s'affichent dans l'ordre du temps", () => {
    const store = { messages: [
      baueChatNachricht({ id: "b", text: "zweite", ts: "2026-07-20T09:00:00.000Z", vonName: "X" }),
      baueChatNachricht({ id: "a", text: "erste", ts: "2026-07-20T08:00:00.000Z", vonName: "X" }),
    ] };
    expect(sortNachrichten(store).map((m) => m.text)).toEqual(["erste", "zweite"]);
  });

  it("⑧ le compteur de non-lus ignore mes PROPRES messages", () => {
    const store = { messages: [
      baueChatNachricht({ id: "a", text: "von mir", vonId: ANNA.id, ts: "2026-07-20T08:00:00.000Z" }),
      baueChatNachricht({ id: "b", text: "von anderem", vonId: BERND.id, ts: "2026-07-20T09:00:00.000Z" }),
    ] };
    const b = chatBilanz(store, ANNA.id);
    expect(b.gesamt).toBe(2);
    expect(b.ungelesen, "eigene Nachrichten sind nie ungelesen").toBeLessThan(2);
  });
});

// ============================================================
//  B) CHECK-IN — « je suis sur place », et la ponctualité
// ============================================================
describe("B) check-in : l'heure réelle alimente la note", () => {
  it("⑨ à l'heure → aucun retard enregistré", async () => {
    const start = new Date(Date.now() + 60000).toISOString(); // le Schicht commence dans 1 min
    const c = await sonstigeAntraegeRepository.checkinBuchen({
      zuweisungRef: "z1", mitarbeiterId: ANNA.id, startIso: start, baustelle: "Speyer Bf",
    });
    expect(c.minuten).toBeLessThanOrEqual(0);
    expect(c.stufe).toBe("puenktlich");
  });

  it("⑩ en retard → le retard est chiffré et noté (une fois)", async () => {
    const start = new Date(Date.now() - 45 * 60000).toISOString(); // commencé il y a 45 min
    const c = await sonstigeAntraegeRepository.checkinBuchen({
      zuweisungRef: "z2", mitarbeiterId: ANNA.id, startIso: start, baustelle: "Speyer Bf",
    });
    expect(c.minuten).toBeGreaterThan(30);
    expect(c.stufe).not.toBe("puenktlich");

    // 05.09.2026 — DÉCISION n°20 DE LE PROPRIÉTAIRE (S65), ≠ recommandation :
    // « Ponctualité : proposition puis décision humaine. » Le retard arrive
    // toujours entier — chiffré, une seule fois, jamais à la hausse — mais il
    // arrive comme PROPOSITION : la note ne bouge qu'après un OK humain.
    const n = await notationRepository.uebersicht();
    const puenkt = n.notenVorschlaege.filter((v) => v.quelle === "puenktlichkeit");
    expect(puenkt, "die Verspätung muss in der Note ankommen").toHaveLength(1);
    expect(puenkt[0].status).toBe("vorgeschlagen");
    expect(puenkt[0].delta, "ein Verzug darf die Note nicht anheben").toBeLessThanOrEqual(0);
    expect(n.bewertungEreignisse.filter((e) => e.quelle === "puenktlichkeit"),
      "…und keine Note ohne menschliche Entscheidung").toHaveLength(0);
  });

  it("⑪ le check-in est horodaté par le système — jamais antidaté par le MA", async () => {
    const vorher = Date.now();
    const c = await sonstigeAntraegeRepository.checkinBuchen({
      zuweisungRef: "z3", mitarbeiterId: ANNA.id, startIso: "2020-01-01T00:00:00.000Z",
    });
    expect(new Date(c.am).getTime()).toBeGreaterThanOrEqual(vorher - 1000);
  });
});

// ============================================================
//  C) MATERIAL — QR par unité, anti-double-retour
// ============================================================
describe("C) matériel : sortie, unité QR, retour contrôlé", () => {
  it("⑫ le stock diminue à la sortie et revient au retour accepté", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Handlampe", bestand: 5, kategorie: "Licht" });
    await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 2,
      wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id,
    });
    const r = await materialRepository.rueckgabeEinreichen({
      artikelId: art.id, baustelle: "Speyer Bf", menge: 2, maId: ANNA.id, maName: ANNA.name, fotoId: "f",
    });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Material" });
    const u = await materialRepository.uebersicht();
    const typen = u.bewegungen.filter((b) => b.artikelId === art.id).map((b) => b.typ);
    expect(typen).toContain("ausgabe");
    expect(typen).toContain("rueckgabe");
  });

  it("⑬ rendre plus que ce qui est sorti est refusé", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Warnweste", bestand: 10, kategorie: "PSA" });
    await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 1,
      wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id,
    });
    await expect(materialRepository.rueckgabeEinreichen({
      artikelId: art.id, baustelle: "Speyer Bf", menge: 5, maId: ANNA.id, maName: ANNA.name, fotoId: "f",
    })).rejects.toThrow();
  });

  it("⑭ le même retour ne peut pas être validé deux fois", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Kabeltrommel", bestand: 3, kategorie: "Strom" });
    await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 1,
      wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id,
    });
    const r = await materialRepository.rueckgabeEinreichen({
      artikelId: art.id, baustelle: "Speyer Bf", menge: 1, maId: ANNA.id, maName: ANNA.name, fotoId: "f",
    });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Material" });
    const zweite = await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Material" });
    const u = await materialRepository.uebersicht();
    expect(u.bewegungen.filter((b) => b.typ === "rueckgabe"),
      "eine zweite Freigabe darf keine zweite Rückbuchung erzeugen").toHaveLength(1);
    expect(zweite.status).toBe("akzeptiert"); // idempotent, pas d'erreur
  });
});

// ============================================================
//  D) FUHRPARK & DOCUMENTS — les verrous qui protègent l'exploitation
// ============================================================
describe("D) verrous : TÜV expiré, document expiré", () => {
  it("⑮ un véhicule au TÜV expiré ne peut pas recevoir de conducteur", async () => {
    const f = await fuhrparkRepository.speichern({
      kennzeichen: "GG-JS 99", typ: "auto", tuevBis: "2020-01-01",
    });
    const alle = await fuhrparkRepository.uebersicht();
    const fahrzeug = alle.fahrzeuge.find((x) => x.id === f.id);
    expect(tuevInfo(fahrzeug.tuevBis).stufe, "abgelaufener TÜV muss erkannt werden").toBe("abgelaufen");
    expect(fahrzeugNutzungssperre(fahrzeug), "…und eine Sperre auslösen").toBeTruthy();
  });

  it("⑯ un TÜV valable ne bloque rien", async () => {
    const inZukunft = new Date(Date.now() + 300 * 86400000).toISOString().slice(0, 10);
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 98", typ: "auto", tuevBis: inZukunft });
    const alle = await fuhrparkRepository.uebersicht();
    const fahrzeug = alle.fahrzeuge.find((x) => x.id === f.id);
    expect(fahrzeugNutzungssperre(fahrzeug)).toBeFalsy();
  });

  it("⑰ un document expiré rend le Mitarbeiter NON planifiable", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "Bahnärztliche Untersuchung", voraussetzungFuerFunktionen: ["150 SA"],
    });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "2020-01-01",
    });
    await verwaltungRepository.funktionenSetzen(ANNA.id, ["150 SA"]);
    const u = await verwaltungRepository.uebersicht();
    const gesperrt = nichtPlanbar([{ id: ANNA.id, name: ANNA.name }], u.maDokumente, u.dokumentTypen, u.maFunktionen);
    expect(gesperrt.some((x) => (x.id || x.mitarbeiterId) === ANNA.id),
      "ohne gültige Voraussetzung darf niemand eingeplant werden").toBe(true);
  });

  it("⑱ un document qui expire bientôt est signalé AVANT le jour J", async () => {
    const bald = new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10);
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "Sehtest", voraussetzungFuerFunktionen: ["150 SA"] });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: bald,
    });
    const u = await verwaltungRepository.uebersicht();
    const liste = laeuftAbListe(u.maDokumente, u.dokumentTypen, [{ id: ANNA.id, name: ANNA.name }]);
    expect(liste.length, "eine Warnung vor Ablauf ist der ganze Zweck").toBeGreaterThan(0);
    expect(liste[0].status).not.toBe("abgelaufen");
  });
});
