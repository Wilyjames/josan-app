// ============================================================
//  R20 · COORDINATION — LA PORTE D'ECRITURE DES AUFGABEN ET DES ZIELE.
//
//  Ce qui a fait naitre ce banc : `koordination/repository.js` se nomme
//  lui-meme « point de passage unique des todos, ziele et berichte ». Un
//  point de passage unique est une PORTE : ce qui entre est verifie, ce qui
//  est deja la n'est pas ecrase par distraction. Le fichier a deja paye ce
//  prix une fois — l'en-tete de `todoSpeichern` dit, pour les sous-taches :
//  « preserves quand l'appelant ne les renvoie pas (une edition du titre
//  n'efface pas la checklist) ». La lecon a ete apprise pour QUATRE champs
//  (mitwirkende, unteraufgaben, besitzerName, dateien) et pour eux seuls.
//
//  Ce qui est MESURE ici, sonde executee le 02.09.2026 sur le backend kv en
//  memoire (le meme code que la production, `setDemo(true)`) :
//
//    tache creee  : quelle=zugewiesen · zugewiesenVon=teamleiter ·
//                   status=in_arbeit · organisationStatus=akzeptiert ·
//                   deadline=2026-06-20 · organisationDeadline=2026-06-18
//    on re-enregistre { id, besitzerRolle, titel } (correction du titre)
//    tache relue  : {"quelle":"selbst","status":"offen",
//                    "zugewiesenVon":null,"organisationStatus":null,
//                    "organisationDeadline":null,"deadline":null}
//
//  Six faits effaces par une correction de titre. La delegation du
//  Teamleiter (A3 : le cycle de vie, TEST 79 : la delegation tracee) n'a
//  jamais ete revoquee — elle a disparu. Et personne ne l'a su : aucune
//  entree au statusVerlauf, la tache passe de « in Bearbeitung » a
//  « offen » en silence (A13, la trace).
//
//  Le meme geste sur un Ziel : un objectif ATTEINT redevient « offen ».
//
//  Et la porte laisse passer ce qu'elle est censee garder : `todoFehler`
//  verifie le titre, le destinataire, le role et la priorite — jamais le
//  STATUT ni la SOURCE, alors que `todoStatus` les refuse une fois la tache
//  nee (« Unbekannter Status »). Une tache creee avec status="quatsch"
//  s'ecrit, et `todoZusammenfassung` la compte gesamt:1, offen:0 —
//  elle existe et n'est nulle part.
//
//  Rien ici n'est suppose : chaque chiffre ci-dessus sort de la sonde.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { koordinationRepository } from "../repository.js";
import { todoZusammenfassung } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R20 · la porte d'ecriture ne garde que la moitie de ce qu'on lui confie", () => {
  it.fails("une correction de titre ne doit pas effacer la delegation (quelle, zugewiesenVon, status, deadline)", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "DATEV-Export Vormonat",
      quelle: "zugewiesen", zugewiesenVon: "teamleiter",
      deadline: "2026-06-20T00:00:00.000Z", status: "in_arbeit",
      organisationStatus: "akzeptiert", organisationDeadline: "2026-06-18T00:00:00.000Z",
    });
    // L'ecran corrige une faute de frappe dans le titre. Rien d'autre.
    const nach = await koordinationRepository.todoSpeichern({
      id: t.id, besitzerRolle: "lohn", titel: "DATEV-Export Vormonat (korrigiert)",
    });
    expect(nach.quelle).toBe("zugewiesen");
    expect(nach.zugewiesenVon).toBe("teamleiter");
    expect(nach.status).toBe("in_arbeit");
    expect(nach.organisationStatus).toBe("akzeptiert");
    expect(nach.deadline).toBe("2026-06-20T00:00:00.000Z");
    expect(nach.organisationDeadline).toBe("2026-06-18T00:00:00.000Z");
  });

  it.fails("un objectif ATTEINT ne doit pas redevenir offen quand on corrige son titre", async () => {
    const z = await koordinationRepository.zielSpeichern({
      periode: "tag", datum: "2026-06-15",
      titel: "Alle Schicht-Bestaetigungen bis 12 Uhr", rolle: "einsatzleiter",
    });
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht" });
    const nach = await koordinationRepository.zielSpeichern({
      id: z.id, periode: "tag", datum: "2026-06-15",
      titel: "Alle Schicht-Bestaetigungen bis 12 Uhr (korrigiert)",
    });
    expect(nach.status).toBe("erreicht");
    expect(nach.rolle).toBe("einsatzleiter");
  });

  it.fails("un statut de Ziel inconnu doit etre refuse comme l'est celui d'une Aufgabe", async () => {
    const z = await koordinationRepository.zielSpeichern({
      periode: "tag", datum: "2026-06-15", titel: "Ziel",
    });
    await expect(koordinationRepository.zielStatus({ id: z.id, status: "bananen" }))
      .rejects.toThrow();
  });

  it.fails("une Aufgabe ne doit pas naitre avec un statut inconnu — sinon elle existe et n'est nulle part", async () => {
    await expect(koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "Aufgabe", status: "quatsch",
    })).rejects.toThrow();
  });

  it.fails("supprimer une Aufgabe qui n'existe pas doit se dire, pas repondre succes", async () => {
    await expect(koordinationRepository.todoLoeschen("id-qui-n-existe-pas"))
      .rejects.toThrow();
  });

  // ---------- Ce qui est SAIN et que ce banc protege ----------
  it("cinq ecritures simultanees atterrissent toutes les cinq (file serielle du magasin)", async () => {
    await Promise.all([1, 2, 3, 4, 5].map((n) =>
      koordinationRepository.todoSpeichern({
        besitzerRolle: "material", titel: "Aufgabe " + n, quelle: "selbst",
      })));
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos).toHaveLength(5);
  });

  it("todoStatus refuse un statut inconnu et chaine deux changements dans le Verlauf", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "Aufgabe", quelle: "selbst",
    });
    await expect(koordinationRepository.todoStatus({ id: t.id, status: "quatsch" }))
      .rejects.toThrow(/Status/);
    await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit", wer: "lohn" });
    const fertig = await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", wer: "lohn" });
    expect(fertig.statusVerlauf).toHaveLength(2);
    expect(fertig.statusVerlauf[0]).toMatchObject({ von: "offen", nach: "in_arbeit", wer: "lohn" });
    expect(fertig.statusVerlauf[1]).toMatchObject({ von: "in_arbeit", nach: "erledigt", wer: "lohn" });
    expect(fertig.erledigtAm).toBeTruthy();
  });

  it("une Aufgabe nee avec un statut valide se compte : gesamt 1, offen 1", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "Aufgabe", quelle: "selbst", status: "zugewiesen",
    });
    expect(todoZusammenfassung([t])).toMatchObject({ gesamt: 1, offen: 1 });
  });
});
