// ============================================================
//  22.08 · DÉFAUT n°331 — L'ÉCRAN OÙ L'ON CHOISIT LA VOITURE DONT ON REMET
//  LES CLÉS NE DISAIT RIEN D'UN TÜV DÉPASSÉ DE 21 JOURS.
//
//  MESURÉ À L'ÉCRAN (production, josan-cockpit.de, chunk `index-CyWAOw5y.js`,
//  profil 🚐 Fuhrpark, 22.08.2026) en jouant le TEST 70, clause « Un véhicule
//  au contrôle expiré est signalé PARTOUT où on peut le choisir ».
//
//  Différentiel joué sur P-TEST70-FZ : TÜV 11.09.26 (valable) → 01.08.26
//  (expiré depuis 21 jours). Écran « Übergabe-Protokolle », section
//  « ÜBERGABE / RÜCKGABE JE FAHRZEUG (45) », relue au DOM :
//
//    expiré : 🚗 P-TEST70-FZ · P-TEST70 Kampagnenwagen v2 | FREI |
//             📝 Protokoll unterschreiben | 📥 Papier-Protokoll hochladen |
//             🖨 Fahrzeug-QR
//    valide : 🚗 DA-AB 1130 · Ford Focus              | FREI |
//             📝 Protokoll unterschreiben | 📥 Papier-Protokoll hochladen |
//             🖨 Fahrzeug-QR
//
//  Caractère pour caractère la même ligne. Même chip « FREI », mêmes trois
//  boutons, tous actifs — et « 🖨 Fahrzeug-QR » imprime une étiquette qui
//  promet « Scannen: Übernahme / Rückgabe in der App » pour une voiture que
//  personne n'a le droit de conduire.
//
//  POURQUOI. Le refus EXISTE — `protokollAnlegen` lève
//  `fahrzeugNutzungssperre(fz)` — mais tout au bout du couloir : après avoir
//  choisi la voiture, saisi le kilométrage, le réservoir, l'état, coché les
//  deux clauses et signé au doigt. Deux écrans plus loin, sur la Zuordnung,
//  le MÊME motif est affiché À L'ENTRÉE depuis le n°289 :
//  « ⛔ TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden ».
//
//  FAMILLE (ii) — une valeur que personne ne lit : la ligne dispose de tout
//  l'objet `f`, `tuevBis` compris ; elle n'en lit que le Kennzeichen.
//
//  PÉRIMÈTRE DU CORRECTIF, et sa limite, dite : le motif s'affiche là où
//  CHOISIR c'est UTILISER (Fahrzeugliste, Zuordnung, Übergabe/Rückgabe, TÜV &
//  Wartung, Kraftstoff-Anfrage, Fahrgemeinschaft). Les surfaces de pure
//  écriture comptable — Fahrzeugpostfach, Kfz-Kosten, Versicherung,
//  Ereignisse, ADAC — ont été MESURÉES ce tick, ne signalent rien, et sont
//  laissées telles quelles : y choisir un véhicule ne met personne au volant.
//
//  Le refus n'est PAS transformé en blocage du bouton : une RÜCKGABE doit
//  rester possible sur une voiture au TÜV expiré — c'est même le seul geste
//  qui la sort de la circulation. La clause dit « signalé », pas « bloqué ».
//
//  ATTENDUS : le message de blocage est celui que la Zuordnung affiche déjà
//  à l'écran (relevé au DOM ce tick, mot pour mot) — jamais recopié de
//  l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fahrzeugNutzungssperre, tuevInfo } from "../logic.js";
// KETTE amont — le VRAI dépôt : c'est lui qui persiste le tuevBis que la
// ligne de choix doit lire, et lui qui refuse la remise des clés au bout.
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";

const VUE = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const AUJ = new Date("2026-08-22T09:00:00");
const MOTIF = "TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden (erst neuen TÜV eintragen)";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : la règle par la surface exportée du module.
// ════════════════════════════════════════════════════════════
describe("n°331 · UNIT — le motif du refus, et son exactitude au jour", () => {
  it("① 01.08.26 est expiré depuis 21 jours, et le motif est nommé", () => {
    const f = { id: "fz1", kennzeichen: "P-TEST70-FZ", tuevBis: "2026-08-01" };
    expect(tuevInfo(f.tuevBis, AUJ)).toEqual({ stufe: "abgelaufen", farbe: "rot", tage: -21 });
    expect(fahrzeugNutzungssperre(f, AUJ)).toBe(MOTIF);
  });

  it("② 11.09.26 est valable : aucun motif, et l'ampoule est orange", () => {
    const f = { id: "fz1", kennzeichen: "P-TEST70-FZ", tuevBis: "2026-09-11" };
    expect(tuevInfo(f.tuevBis, AUJ)).toEqual({ stufe: "bald", farbe: "orange", tage: 20 });
    expect(fahrzeugNutzungssperre(f, AUJ)).toBeNull();
  });

  it("③ une voiture sans date de TÜV n'est pas déclarée hors-la-loi", () => {
    expect(fahrzeugNutzungssperre({ id: "fz1", tuevBis: null }, AUJ)).toBeNull();
  });

  it("④ le jour de l'échéance, on roule encore", () => {
    expect(fahrzeugNutzungssperre({ id: "fz1", tuevBis: "2026-08-22" }, AUJ)).toBeNull();
    expect(fahrzeugNutzungssperre({ id: "fz1", tuevBis: "2026-08-21" }, AUJ)).toBe(MOTIF);
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : le VRAI dépôt, dans les deux sens.
//    amont : ce que le dépôt persiste  → ce que la ligne de choix doit dire
//    aval  : la ligne de choix         → le refus réel au bout du couloir
// ════════════════════════════════════════════════════════════
describe("n°331 · KETTE — de la fiche véhicule à la remise des clés", () => {
  const poseVehicule = (tuevBis) => fuhrparkRepository.speichern(
    { kennzeichen: "P-TEST70-FZ", name: "P-TEST70 Kampagnenwagen v2", typ: "auto",
      status: "werkstatt", tuevBis });

  it("⑤ AMONT — le dépôt garde le tuevBis, et la ligne de choix peut le lire", async () => {
    const fz = await poseVehicule("2026-08-01");
    const S = await fuhrparkRepository.uebersicht();
    const persiste = S.fahrzeuge.find((x) => x.id === fz.id);
    expect(persiste.tuevBis).toBe("2026-08-01");
    expect(fahrzeugNutzungssperre(persiste, AUJ),
      "la ligne dispose de tout ce qu'il faut pour parler").toBe(MOTIF);
  });

  it("⑥ AVAL — la remise des clés refuse, et donne exactement ce motif", async () => {
    const fz = await poseVehicule("2026-08-01");
    await fuhrparkRepository.fuehrerscheinSetzen("74mhuf0",
      { nummer: "P-TEST17-FS-0001", klasse: "B", gueltigBis: "2028-12-31" });
    await expect(fuhrparkRepository.protokollAnlegen({ fahrzeugId: fz.id, art: "uebernahme",
      maId: "74mhuf0", maName: "T4-MA-STORNO", km: 12000, tank: "voll",
      zustand: "in Ordnung", bedingungenOk: true, schaedenUebernahme: true,
      unterschriftId: "sig-p-test70", wer: "Fuhrpark-Manager" })).rejects.toThrow(MOTIF);
    const S = await fuhrparkRepository.uebersicht();
    expect(S.protokolle, "rien n'a été enregistré").toHaveLength(0);
  });

  it("⑦ AVAL — la RÜCKGABE reste possible : c'est ce geste qui la range", async () => {
    const fz = await poseVehicule("2026-08-01");
    const p = await fuhrparkRepository.protokollAnlegen({ fahrzeugId: fz.id, art: "rueckgabe",
      maId: "74mhuf0", maName: "T4-MA-STORNO", km: 12345, tank: "1/2",
      zustand: "in Ordnung", bedingungenOk: true,
      unterschriftId: "sig-p-test70-r", wer: "Fuhrpark-Manager" });
    expect(p.art).toBe("rueckgabe");
    expect(p.kennzeichen).toBe("P-TEST70-FZ");
    const S = await fuhrparkRepository.uebersicht();
    expect(S.protokolle).toHaveLength(1);
    expect(S.fahrzeuge.find((x) => x.id === fz.id).mitarbeiterId).toBeNull();
  });

  it("⑧ DIFFÉRENTIEL — TÜV rendu valable, la ligne se tait de nouveau", async () => {
    const fz = await poseVehicule("2026-08-01");
    let S = await fuhrparkRepository.uebersicht();
    expect(fahrzeugNutzungssperre(S.fahrzeuge.find((x) => x.id === fz.id), AUJ)).toBe(MOTIF);
    await fuhrparkRepository.speichern({ ...S.fahrzeuge.find((x) => x.id === fz.id),
      tuevBis: "2026-09-11" });
    S = await fuhrparkRepository.uebersicht();
    expect(fahrzeugNutzungssperre(S.fahrzeuge.find((x) => x.id === fz.id), AUJ)).toBeNull();
    expect(S.fahrzeuge.filter((x) => x.kennzeichen === "P-TEST70-FZ"),
      "on a modifié, pas dupliqué").toHaveLength(1);
  });

  it("⑨ L'ÉCRAN — la ligne de choix lit désormais la serrure", () => {
    const bloc = VUE.slice(VUE.indexOf("ÜBERGABE / RÜCKGABE JE FAHRZEUG"),
      VUE.indexOf("function PostfachTab"));
    expect(bloc, "la section existe toujours").toContain("Protokoll unterschreiben");
    expect(bloc, "et elle interroge la serrure").toContain("fahrzeugNutzungssperre(f)");
    expect(bloc, "et elle montre le motif, pas seulement une couleur").toContain("kf-abl");
  });
});
