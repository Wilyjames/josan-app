// GF-19 · COCKPIT-TEST K23.9 (train 41) — « Ein Auftrag zur Bearbeitung braucht einen
// Verantwortlichen und einen Termin », derrière l'interrupteur AUS
// `read_from["koordination:frist_pflicht_auftrag"] = "an"`.
//
// Entscheid des Inhabers (30.10) : « obligatoire pour une tâche donnée à un autre service,
// facultative pour ses propres tâches ». Source réécrite : feat/qcm-g1 @d2702ad865.
//
// Les quatre promesses :
//   ① AUS (carte vide, le défaut) : la porte juge exactement comme aujourd'hui ;
//   ② EIN : une Aufgabe déléguée à un AUTRE service sans Termin est refusée, avec son mot ;
//   ③ EIN : ce qu'on se donne à soi-même, et les Vorschläge de la machine, restent libres ;
//   ④ la Vorlage d'un rapport porte la Frist SAISIE, jamais une date déduite.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { todoFehler, fristPflichtFuerAuftrag, berichtAufgabeVorlage, FRIST_PFLICHT_SCHALTER } from "../logic.js";

const ein = () => schalterLeserSetzen(() => ({ [FRIST_PFLICHT_SCHALTER]: "an" }));
// une Aufgabe déléguée par la Verwaltung au Material, sans Termin
const AUFTRAG = { titel: "Zaun prüfen", besitzerRolle: "material", quelle: "zugewiesen", zugewiesenVon: "verwaltung" };
const MOT = "Ein zugewiesener Auftrag braucht einen Termin (K23.9)";

afterEach(() => schalterLeserSetzen(null));

describe("GF-19 · l'interrupteur koordination:frist_pflicht_auftrag", () => {
  it("le nom de la clé est celui de la fiche", () => {
    expect(FRIST_PFLICHT_SCHALTER).toBe("koordination:frist_pflicht_auftrag");
  });

  it("① AUS : rien ne change — la porte accepte ce qu'elle acceptait, et refuse ce qu'elle refusait", () => {
    expect(fristPflichtFuerAuftrag(AUFTRAG)).toBe(false);
    expect(todoFehler(AUFTRAG)).toBe(null);
    expect(todoFehler({ ...AUFTRAG, deadline: "2026-11-20" })).toBe(null);
    // les refus d'avant tiennent, dans le même ordre
    expect(todoFehler({ ...AUFTRAG, titel: "  " })).toBe("Titel ist Pflicht");
    expect(todoFehler({ titel: "x" })).toBe("Empfänger (Rolle) wählen");
    expect(todoFehler({ ...AUFTRAG, besitzerRolle: "mond" })).toBe("Unbekannte Rolle");
    expect(todoFehler({ ...AUFTRAG, deadline: "pas-une-date" })).toBe("Bitte Datum wählen.");
    expect(todoFehler({ ...AUFTRAG, quelle: "mond" })).toBe("Unbekannte Quelle");
  });

  it("② EIN : une Aufgabe confiée à un AUTRE service sans Termin est refusée", () => {
    ein();
    expect(fristPflichtFuerAuftrag(AUFTRAG)).toBe(true);
    expect(todoFehler(AUFTRAG)).toBe(MOT);
    expect(todoFehler({ ...AUFTRAG, deadline: "2026-11-20" })).toBe(null);
    expect(todoFehler({ ...AUFTRAG, deadline: "" })).toBe(MOT);   // une date vide n'est pas une date
    expect(todoFehler({ ...AUFTRAG, deadline: "   " })).toBe("Bitte Datum wählen.");   // des espaces : le refus de date, plus ancien, passe avant — la porte ne dit pas deux choses
    // un destinataire NOMMÉ sans service : on ne peut pas affirmer que c'est le même service
    expect(fristPflichtFuerAuftrag({ quelle: "zugewiesen", zugewiesenVon: "verwaltung", besitzerId: "u1" })).toBe(true);
    // le refus de forme passe toujours en premier : la Frist ne masque pas un titre manquant
    expect(todoFehler({ ...AUFTRAG, titel: "" })).toBe("Titel ist Pflicht");
  });

  it("③ EIN : ce qu'on se donne à soi-même et les Vorschläge de la machine restent libres", () => {
    ein();
    // même service des deux côtés
    expect(fristPflichtFuerAuftrag({ ...AUFTRAG, besitzerRolle: "verwaltung" })).toBe(false);
    expect(todoFehler({ ...AUFTRAG, besitzerRolle: "verwaltung" })).toBe(null);
    // tâche qu'on se pose sans délégation
    expect(fristPflichtFuerAuftrag({ ...AUFTRAG, quelle: "selbst", zugewiesenVon: null })).toBe(false);
    // Vorschlag de la machine : il naît sans porteur et n'est confié par personne (K26.8)
    expect(fristPflichtFuerAuftrag({ quelle: "auto_vorschlag", besitzerRolle: "material" })).toBe(false);
    expect(todoFehler({ titel: "Vorschlag", besitzerRolle: "material", quelle: "auto_vorschlag" })).toBe(null);
    // une délégation dont personne n'est nommé comme auteur
    expect(fristPflichtFuerAuftrag({ ...AUFTRAG, zugewiesenVon: "  " })).toBe(false);
    expect(fristPflichtFuerAuftrag(null)).toBe(false);
  });

  it("④ la Vorlage d'un rapport porte la Frist SAISIE, et rien quand personne ne l'a dite", () => {
    const b = { id: "B1", titel: "Zaun offen", abteilung: "material" };
    expect(berichtAufgabeVorlage(b).deadline).toBeUndefined();
    expect(berichtAufgabeVorlage(b, null, { frist: "" }).deadline).toBeUndefined();
    expect(berichtAufgabeVorlage(b, null, { frist: "  " }).deadline).toBeUndefined();   // jamais une date déduite
    expect(berichtAufgabeVorlage(b, null, { frist: "2026-11-20" }).deadline).toBe("2026-11-20");
    // la Vorlage reste ce qu'elle était pour tout le reste
    const v = berichtAufgabeVorlage(b, null, { frist: "2026-11-20" });
    expect(v.quelle).toBe("zugewiesen");
    expect(v.refTabelle).toBe("berichte");
    expect(v.refId).toBe("B1");
    expect(v.besitzerRolle).toBe("material");
    // et sous EIN, cette Vorlage-là passe la porte ; sans date, elle est refusée
    ein();
    expect(todoFehler({ ...v, zugewiesenVon: "verwaltung" })).toBe(null);
    expect(todoFehler({ ...berichtAufgabeVorlage(b), zugewiesenVon: "verwaltung" })).toBe(MOT);
  });
});
