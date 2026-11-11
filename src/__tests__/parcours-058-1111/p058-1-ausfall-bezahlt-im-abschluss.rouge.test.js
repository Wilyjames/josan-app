// ROUGE VOULU : Monatsabschluss « Alle Stunden bestätigt » compte les Ausfallschichten BEZAHLT (aucune confirmation exigée, déjà payées) comme « nicht bestätigt » — à verdir par la correction dans src/modules/abschluss/logic.js (l.138-143, `unbestaetigt`)
//
// PARCOURS 058 (Lohnbuchhaltung · Lohn) — mesuré au navigateur, monde de banc local, Lohn › Lohn (automatisch), novembre 2026 :
//   bandeau du Prüfassistent  « ✋ 27 Schichten nicht bestätigt — nicht bezahlt »  (lohn/logic.js bestaetigungsStandImMonat)
//   Monatsabschluss, même écran « Alle Stunden bestätigt · 31 offen »             (abschluss/logic.js abschlussPruefung)
// L'écart (4) = les 4 Ausfallschichten « Ausfall · bezahlt » du mois : la porte (lib/woche.js l.888-896, S-073) leur pose
// zusagePflicht=false et ne les marque JAMAIS `unbestaetigt` ; le Lohn-Monat les PAIE (150,00 € chacune). Le Monatsabschluss,
// lui, relit `statusMap` (st:"offen") et les compte « nicht bestätigt » avec la phrase « … werden nicht bezahlt … sie fehlen
// im Lohn dieses Monats » — fausse pour elles — et le mois ne se déclare pas « bereit » tant qu'une Schicht ANNULÉE n'est pas confirmée.
// Monde inventé, aucun nom réel.
import { describe, it, expect } from "vitest";
import { abschlussPruefung } from "../../modules/abschluss/logic.js";
import { bestaetigungsStandImMonat } from "../../modules/lohn/logic.js";

const ausfallBezahlt = (id, tag) => ({
  id, name: "Erfunden Eins", date: new Date(2026, 10, 2 + tag), wi: 0, weekTag: "02.11-08.11.26", block: 0, tag,
  wirk: { zaehlt: true, lohn: true, zuschl: false, fuel: false, pending: false, label: "Ausfall · bezahlt" },
  zusagePflicht: false, unbestaetigt: false,
});
const normal = (id, tag, bestaetigt) => ({
  id, name: "Erfunden Zwei", date: new Date(2026, 10, 2 + tag), wi: 0, weekTag: "02.11-08.11.26", block: 1, tag,
  wirk: bestaetigt ? { zaehlt: true, lohn: true, zuschl: true, fuel: true, pending: false, label: "" } : { zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: true, label: "nicht bestätigt" },
  zusagePflicht: true, unbestaetigt: !bestaetigt,
});
const punkt = (r) => r.punkte.find((p) => p.id === "bestaetigt");

describe("PARCOURS 058 · ① l'Ausfall bezahlt n'attend aucune confirmation — le Monatsabschluss ne le compte pas « offen »", () => {
  it("une seule Ausfallschicht bezahlt, statut « offen » dans la carte : 0 point ouvert (comme le bandeau du même écran)", () => {
    const e = [ausfallBezahlt("a1", 3)];
    const statusMap = new Map([["a1", { st: "offen", ts: null }]]);
    expect(bestaetigungsStandImMonat({ einsaetze: e, monat: "2026-11" }).unbestaetigt).toBe(0);
    expect(punkt(abschlussPruefung({ einsaetze: e, statusMap, monat: "2026-11", nurBestaetigt: true })).offen).toBe(0);
  });
  it("le monde du parcours en petit : 2 non confirmées + 1 confirmée + 2 Ausfall bezahlt → les deux compteurs disent 2", () => {
    const e = [normal("n1", 0, false), normal("n2", 1, false), normal("n3", 2, true), ausfallBezahlt("a1", 3), ausfallBezahlt("a2", 4)];
    const statusMap = new Map([["n1", { st: "offen" }], ["n2", { st: "offen" }], ["n3", { st: "bestaetigt" }], ["a1", { st: "offen" }], ["a2", { st: "offen" }]]);
    const bandeau = bestaetigungsStandImMonat({ einsaetze: e, monat: "2026-11" }).unbestaetigt;
    const abschluss = punkt(abschlussPruefung({ einsaetze: e, statusMap, monat: "2026-11", nurBestaetigt: true })).offen;
    expect(bandeau).toBe(2);
    expect(abschluss).toBe(bandeau);
  });
  it("garde-fou : une Schicht normale non confirmée reste comptée (le point garde son sens)", () => {
    const e = [normal("n1", 0, false)];
    expect(punkt(abschlussPruefung({ einsaetze: e, statusMap: new Map([["n1", { st: "offen" }]]), monat: "2026-11", nurBestaetigt: true })).offen).toBe(1);
  });
});
