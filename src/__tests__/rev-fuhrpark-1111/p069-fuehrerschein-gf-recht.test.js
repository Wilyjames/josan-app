// REPRIS (rev-fuhrpark 11.11.2026, vert) — ROUGE VOULU à l origine : la Geschäftsführung remplit le formulaire Führerschein (✎ offert) et le serveur refuse seulement à la fin — à verdir par la correction dans src/modules/fuhrpark/repository.js (fuehrerscheinSetzen) et src/modules/fuhrpark/components/FuhrparkBereich.jsx (FuehrerscheinPanel)
//
// Parcours 069 (Geschäftsführung · Fuhrpark › Führerscheine), joué en local
// (monde de banc PGlite, toutes les migrations) : ✎ sur un Mitarbeiter →
// Führerschein-Nr., Gültig bis → « Speichern » →
//   « Führerschein nicht gespeichert (Dokumente & Befähigungen): Keine
//     Berechtigung — Führerscheine pflegt der Fuhrpark » (403).
// Le profil porte `schreiben.fuhrpark` (il crée, modifie, attribue des
// véhicules) mais PAS `sonder.fuehrerschein_pflegen` (migration
// 20261028010000 : semé depuis `fuhrpark.write`, que la Geschäftsführung n'a
// pas). Le client ne juge que la porte générale (`fuhrparkRechtFehler`) :
// le formulaire s'ouvre, se remplit, et la saisie se perd au refus du serveur.
// En démo / poste seul (même règle « écrite ici », repository.js:1926), le
// permis s'écrit même sans le droit : les deux chemins disent deux choses.
//
// Attendu : la porte du dépôt demande `sonder.fuehrerschein_pflegen` AVANT
// d'écrire (comme le serveur), et l'écran ne présente pas ✎ sans ce droit.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { hatRecht } from "../../lib/rechte.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = "pfs069";
const ZEILEN = [
  // tel que le monde de banc les porte (role_permissions, 11.11.2026)
  ...["administrator", "fuhrpark", "geschaeftsfuehrung"].map((rolle) => ({ rolle, permission: "schreiben.fuhrpark" })),
  ...["administrator", "fuhrpark"].map((rolle) => ({ rolle, permission: "fuhrpark.write" })),
  ...["administrator", "fuhrpark"].map((rolle) => ({ rolle, permission: "sonder.fuehrerschein_pflegen" })),
  ...["administrator", "geschaeftsfuehrung", "verwaltung"].map((rolle) => ({ rolle, permission: "verwaltung.write" })),
];

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "P-GF Banc", rolle: "Geschäftsführung" });
  setRechteZeilen(ZEILEN);
  await sSet(FUHRPARK_KEY, { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [],
    versicherungen: [], fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [] });
});
afterEach(() => setRechteZeilen([]));

describe("Parcours 069 · Führerschein — la Geschäftsführung sans « Führerscheine pflegen »", () => {
  it("prémisse : chefin n'a pas sonder.fuehrerschein_pflegen, le Fuhrpark l'a", () => {
    expect(hatRecht("sonder.fuehrerschein_pflegen", "chefin")).toBe(false);
    expect(hatRecht("sonder.fuehrerschein_pflegen", "fuhrpark")).toBe(true);
  });

  it("le dépôt refuse AVANT d'écrire, avec la phrase du serveur, et ne pose aucun permis", async () => {
    await expect(fuhrparkRepository.fuehrerscheinSetzen(MA, { rolle: "chefin", nummer: "B0691111", klasse: "B", gueltigBis: "2030-01-01" }))
      .rejects.toThrow(/Führerscheine pflegt der Fuhrpark/);
    const S = await sGet(FUHRPARK_KEY, null);
    expect((S.fuehrerscheine || {})[MA]).toBeUndefined();
    const V = await sGet("state:verwaltung", null);
    expect(JSON.stringify(V || {})).not.toContain("B0691111");
  });

  it("témoin vert : le Fuhrpark pose le permis", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(MA, { rolle: "fuhrpark", nummer: "B0691112", klasse: "B", gueltigBis: "2030-01-01" });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.fuehrerscheine[MA].nummer).toBe("B0691112");
  });

  // REPRIS (rev-fuhrpark) : DECISIONS-1111 n° 30 — la migration 20261111308000 donne le droit à la Geschäftsführung ;
  // la porte du client lit la table : une fois la ligne posée, elle laisse passer, comme le serveur.
  it("après 20261111308000 : la Geschäftsführung pose le permis", async () => {
    setRechteZeilen([...ZEILEN, { rolle: "geschaeftsfuehrung", permission: "sonder.fuehrerschein_pflegen" }]);
    await fuhrparkRepository.fuehrerscheinSetzen(MA, { rolle: "chefin", nummer: "B0691113", klasse: "B", gueltigBis: "2030-01-01" });
    expect((await sGet(FUHRPARK_KEY, null)).fuehrerscheine[MA].nummer).toBe("B0691113");
  });
});
