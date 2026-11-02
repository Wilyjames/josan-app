// n390 — DAS AUTO GING, DIE PAPIERE BLIEBEN.
//
// Constat K-0069 (28.08, tick de MESURE, joué À L'ÉCRAN en production) :
// un véhicule supprimé depuis la Fahrzeugliste disparaît bien du tableau
// `fahrzeuge`, mais son Fahrzeugpostfach survit. Le corps même de l'écriture
// réseau (PATCH app_state, key=state:fuhrpark) produite par le clic
// « Löschen » portait encore l'entrée `dokumente` (id 409d8024-…,
// fahrzeugId 9b25cc23-…) alors que ce fahrzeugId avait disparu du tableau
// `fahrzeuge` DANS LA MÊME ÉCRITURE.
//
// La cascade de `loeschen()` filtrait zuordnungen, ereignisse, kfzKosten et
// versicherungen — jamais dokumente ni protokolle, qui portent pourtant
// eux aussi un `fahrzeugId` réel.
//
// Ce que le constat a EXCLU, et que ce banc fige pour que personne ne le
// réintroduise : `fahrzeugAnfragen` n'est PAS concerné. Une Anfrage est la
// demande d'UN Mitarbeiter ({id, maId, maName, grund, status}) : elle ne
// porte aucun fahrzeugId, donc rien n'y devient orphelin.
//
// RESSERRÉ LE 05.09.2026 — S46, voie (a) tranchée : une demande PEUT désormais
// nommer sa voiture (`fahrzeugId` OPTIONNEL). Ce que ce banc protège n'a pas
// bougé d'un cheveu — c'est même devenu la DISTINCTION que le champ crée :
// la demande GÉNÉRALE, celle qui ne nomme aucun véhicule, traverse la cascade
// intacte. Ce banc mesure donc exactement ce qu'il mesurait, et sa clause
// gagne la moitié neuve : la demande qui NOMME le véhicule supprimé n'est pas
// détruite non plus — elle est FERMÉE avec son motif (n°168/n°430), et son
// lien mort est coupé. C'est l'objet du banc
// `agenten-phase2-fuhrpark-s46-die-anfrage-nennt-ihr-fahrzeug`.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Le geste exact du tick de mesure : véhicule, document au Postfach. */
async function autoMitPapieren(kennzeichen) {
  const f = await fuhrparkRepository.speichern({ kennzeichen, typ: "auto" });
  const d = await fuhrparkRepository.fahrzeugDokumentAnlegen({
    fahrzeugId: f.id, art: "uebergabeprotokoll", titel: "r12-orphelin.pdf",
    dateiId: "file-1787906530164-81tyx5", dateiName: "r12-orphelin.pdf",
    wer: "Fuhrpark-Manager",
  });
  return { f, d };
}

describe("n390 — la cascade de suppression d'un véhicule", () => {
  it("emporte le Fahrzeugpostfach : plus aucun dokument orphelin", async () => {
    const { f, d } = await autoMitPapieren("P-R12 ORPHAN");
    expect((await fuhrparkRepository.uebersicht()).dokumente.some((x) => x.id === d.id)).toBe(true);

    await fuhrparkRepository.loeschen(f.id, null, { grund: "Banc: geprüfte Löschung" });

    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.some((x) => x.id === f.id)).toBe(false);
    expect(u.dokumente.some((x) => x.fahrzeugId === f.id)).toBe(false);
  });

  it("emporte les Übergabe-/Rücknahme-Protokolle du véhicule", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "P-R12 PROT", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("p-ma-1", {
      nummer: "B-P-R12", klasse: "B", gueltigBis: "2030-12-31",
    });
    // La signature au doigt est Pflicht (protokollFehler) : le banc la pose,
    // comme l'écran du téléphone la poserait.
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: f.id, maId: "p-ma-1", maName: "P-R12 Fahrer", art: "uebernahme",
      km: 12000, tank: "voll", zustand: "in Ordnung", bedingungenOk: true,
      schaedenUebernahme: true, unterschriftId: "sig-p-r12", wer: "P-R12 Fahrer",
    });
    expect((await fuhrparkRepository.uebersicht()).protokolle.some((p) => p.fahrzeugId === f.id)).toBe(true);

    await fuhrparkRepository.loeschen(f.id, null, { grund: "Banc: geprüfte Löschung" });

    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.some((x) => x.id === f.id)).toBe(false);
    expect(u.protokolle.some((p) => p.fahrzeugId === f.id)).toBe(false);
  });

  it("ne touche NI les papiers des autres voitures NI les Fahrzeug-Anfragen", async () => {
    const opfer = await autoMitPapieren("P-R12 OPFER");
    const nachbar = await autoMitPapieren("P-R12 NACHBAR");
    // Cette Anfrage-ci ne NOMME aucun véhicule : la suppression ne peut pas la
    // lire, et depuis S46 (05.09.2026) c'est exactement la distinction que le
    // `fahrzeugId` optionnel a créée — la demande générale reste OUVERTE.
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: "p-ma-2", maName: "P-R12 Bittsteller", grund: "Brauche ein Auto für Montag",
    });

    await fuhrparkRepository.loeschen(opfer.f.id, null, { grund: "Banc: geprüfte Löschung" });

    const u = await fuhrparkRepository.uebersicht();
    expect(u.dokumente.some((x) => x.id === opfer.d.id)).toBe(false);
    expect(u.dokumente.some((x) => x.id === nachbar.d.id)).toBe(true);
    expect(u.fahrzeugAnfragen.some((x) => x.id === a.id)).toBe(true);
    expect(u.fahrzeugAnfragen.find((x) => x.id === a.id).status,
      "et elle reste OUVERTE : personne n'a répondu à sa place").toBe("offen");
  });
});
