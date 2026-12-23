// ============================================================
//  VT10F · G8 · §5 DU CONTRAT — NEGATIVE RIGHTS, LE BALAYAGE.
//
//  Règle du contrat : « chaque chemin d'écriture important a ≥ 1 mauvais
//  acteur refusé à la frontière repository (pas seulement bouton caché). »
//
//  Ce banc appelle chaque porte DIRECTEMENT — jamais un écran, jamais un
//  bouton désactivé — avec un acteur qui n'a PAS le droit du domaine, et
//  vérifie deux choses à chaque fois : (a) la porte REFUSE (elle jette),
//  (b) RIEN n'a été écrit (le magasin lu avant/après est identique, ou —
//  quand la garde est la toute première ligne du corps de la fonction,
//  comme ici partout — aucune lecture n'a même eu lieu). Six repositories
//  balayés, un domaine chacun (§3 du contrat nomme les modules) :
//    · kraftstoff/repository.js   → domaine "kraftstoff"
//    · material/repository.js     → domaine "material"
//    · fuhrpark/repository.js     → domaine "fuhrpark"
//    · abschluss/repository.js    → domaine "abschluss"
//    · lohn/repository.js         → domaine "lohn"
//    · verwaltung/repository.js   → domaine "einsatz_freigabe"
//  `src/lib/storage.js` — le septième nommé par le contrat — a SA propre
//  garde négative dans `vt10f-g8-offline-account-isolation.test.js` (§5) :
//  la file P8 refuse de rejouer sous un compte qui n'est pas le sien.
//
//  Monde À BLANC (`weltBauen`, §1 du contrat).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltBauen } from "../welt/welt.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { lohnRepository } from "../../../modules/lohn/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { sGet } from "../../../lib/storage.js";

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 27, 9, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 60000);

afterAll(() => vi.useRealTimers());

/** L'état complet d'une clef, en JSON — pour prouver qu'un refus n'a
 *  RIEN changé (pas une lecture partielle, l'objet entier). */
const instantane = async (key) => JSON.stringify(await sGet(key, null));

describe("§5 · NEGATIVE RIGHTS — six repositories, six mauvais acteurs, six refus à la porte", () => {
  it("kraftstoff · `ablehnen` — un Statistiker ne décide pas d'une Kraftstoff-Anfrage", async () => {
    const avant = await instantane("state:fuelreq");
    await expect(kraftstoffRepository.ablehnen({
      anfrageId: "vt10f-g8-inexistant", grund: "test", bearbeiter: "VT10F-G8-Statistiker",
      rolle: "statistiker",
    })).rejects.toThrow(/Kein Schreibrecht/);
    expect(await instantane("state:fuelreq"), "aucune mutation pendant le refus").toBe(avant);
  });

  it("material · `bewegungMengeKorrigieren` — un Kraftstoff-Manager ne corrige pas une Menge du Lager", async () => {
    const avant = await instantane("state:material");
    await expect(materialRepository.bewegungMengeKorrigieren(
      "vt10f-g8-inexistant", 10, "test", "VT10F-G8-Kraftstoff", { rolle: "kraftstoff" },
    )).rejects.toThrow(/Materialverwaltung/);
    expect(await instantane("state:material"), "aucune mutation pendant le refus").toBe(avant);
  });

  it("fuhrpark · `speichern` — un Statistiker ne crée/modifie pas de Fahrzeug", async () => {
    const avant = await instantane("state:fuhrpark");
    await expect(fuhrparkRepository.speichern({
      kennzeichen: "VT10F-G8-1", typ: "PKW", rolle: "statistiker",
    })).rejects.toThrow();
    expect(await instantane("state:fuhrpark"), "aucune mutation pendant le refus").toBe(avant);
  });

  it("abschluss · `schliessen` — un Teamleiter ne clôture pas un mois", async () => {
    const avant = await instantane("state:abschluss");
    await expect(abschlussRepository.schliessen({
      monat: "2026-09", schnappschuss: {}, akteur: "VT10F-G8-Teamleiter", rolle: "teamleiter",
    })).rejects.toThrow(/^Nur .+ schließen einen Monat$/);
    expect(await instantane("state:abschluss"), "aucune mutation pendant le refus").toBe(avant);
  });

  it("lohn · `freigeben` — une Verwaltung ne libère pas un salaire", async () => {
    const avant = await instantane("state:lohn");
    await expect(lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: "t01", akteur: "VT10F-G8-Verwaltung", drole: "verwaltung",
    })).rejects.toThrow();
    expect(await instantane("state:lohn"), "aucune mutation pendant le refus").toBe(avant);
  });

  it("verwaltung · `einsatzFreigabeZurueckziehen` — un Material-Profil ne reprend pas une Einsatz-Freigabe", async () => {
    const avant = await instantane("state:verwaltung");
    await expect(verwaltungRepository.einsatzFreigabeZurueckziehen({
      antragId: "vt10f-g8-inexistant", grund: "test", akteur: "VT10F-G8-Material", drole: "material",
    })).rejects.toThrow(/Keine Berechtigung/);
    expect(await instantane("state:verwaltung"), "aucune mutation pendant le refus").toBe(avant);
  });

  it("LE DOUTE NE REFUSE JAMAIS — un appel SANS rôle (machine, rejeu, semis) garde son ancien comportement", async () => {
    // Contrepoint volontaire (doctrine S71/S19 déjà mesurée ailleurs) : ces
    // portes refusent un rôle CONNU et non autorisé, jamais l'ABSENCE de
    // rôle — sinon tout rejeu d'outbox ou tout semis casserait. On le vérifie
    // UNE fois ici pour que le balayage ne soit pas lu comme "toute écriture
    // sans acteur échoue".
    await expect(kraftstoffRepository.ablehnen({
      anfrageId: "vt10f-g8-inexistant-2", grund: "test", bearbeiter: "Maschine",
    })).rejects.toThrow(/Anfrage nicht gefunden/); // passe le droit, tombe sur l'existence
  });
});
