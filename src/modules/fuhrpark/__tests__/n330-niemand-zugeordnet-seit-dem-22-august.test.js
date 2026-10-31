// ============================================================
//  22.08 · DÉFAUT n°330 — LA CARTE DISAIT « PERSONNE » ET « DEPUIS LE 22.08 »
//  SUR LA MÊME LIGNE.
//
//  MESURÉ À L'ÉCRAN (production, josan-cockpit.de, chunk `index-CyWAOw5y.js`,
//  profil 🚐 Fuhrpark, 22.08.2026) en jouant le TEST 70. Geste : Auto ↔
//  Mitarbeiter ▸ « ➕ Neue Periode (von–bis) » sur P-TEST70-FZ, conducteur
//  T4-MA-STORNO, du 22.08.26 au 24.08.26 — une période BORNÉE, dont l'écran
//  annonce lui-même, avant l'enregistrement :
//
//      « Begrenzte Periode — ändert den aktuellen Fahrer nicht. »
//
//  La promesse est tenue côté données (le conducteur courant reste vide).
//  Mais la Fahrzeugliste, relue au DOM, disait alors :
//
//      🚗 P-TEST70-FZ · P-TEST70 Kampagnenwagen v2 | WERKSTATT |
//      TÜV 11.09.26 · 20 TAGE | ⛽ 9,5 l/100 km |
//      👤 niemand zugeordnet · seit 22.08.26
//
//  « Personne n'est affecté · depuis le 22.08.26 ». Une voiture libre, datée.
//  Et dans le même mouvement, l'homme que la période désigne pour aujourd'hui
//  — T4-MA-STORNO — n'est nommé nulle part sur cette carte.
//
//  POURQUOI. Le NOM venait de `f.mitarbeiterId` ; la DATE venait de
//  `mitarbeiterFuerFahrzeugAm(...)`, qui rend N'IMPORTE QUELLE période
//  couvrant le jour — y compris une période bornée qui, par construction, ne
//  rend personne conducteur courant. Deux autorités, une seule ligne. Le
//  suffixe « · seit … » était concaténé sans condition sur la branche du nom.
//
//  FAMILLE (ii) — une valeur que personne ne lit : la période trouvée porte
//  `mitarbeiterId` et `mitarbeiterName` juste à côté de `von` ; la carte ne
//  lisait que `von`.
//
//  PIRE CAS de la même racine, prouvé ici : quand le véhicule A un conducteur
//  courant ET qu'une période bornée d'un AUTRE homme couvre le jour, la carte
//  datait le premier avec la période du second.
//
//  ATTENDUS : dérivés de la règle que l'écran énonce lui-même dans les deux
//  sens (« Begrenzte Periode — ändert den aktuellen Fahrer nicht. » /
//  « Offene Periode = neuer aktueller Fahrer ») — jamais recopiés de
//  l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { laufendePeriodeDesFahrers, mitarbeiterFuerFahrzeugAm, historieVon } from "../logic.js";
// KETTE amont — le VRAI dépôt : c'est lui qui décide si une période déplace
// ou non le conducteur courant. La règle de la carte doit s'accorder à LUI.
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";

const JOUR = "2026-08-22";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : la règle par la surface exportée du module.
// ════════════════════════════════════════════════════════════
describe("n°330 · UNIT — le nom et la date viennent de la même période", () => {
  const BORNEE = { id: "z1", fahrzeugId: "fz1", mitarbeiterId: "74mhuf0",
    mitarbeiterName: "T4-MA-STORNO", von: "2026-08-22T00:00:00.000Z", bis: "2026-08-24T00:00:00.000Z" };

  it("① LE DÉFAUT, au banc : une période bornée couvrait bien le jour", () => {
    // l'ancienne source de la date — elle trouve, et elle a raison de trouver
    const z = mitarbeiterFuerFahrzeugAm([BORNEE], "fz1", JOUR);
    expect(z).not.toBeNull();
    expect(z.von.slice(0, 10)).toBe("2026-08-22");
    // ... mais elle désigne un homme que le véhicule n'a PAS pour conducteur
    expect(z.mitarbeiterId).toBe("74mhuf0");
  });

  it("② véhicule sans conducteur courant : il n'y a RIEN à dater", () => {
    const libre = { id: "fz1", kennzeichen: "P-TEST70-FZ", mitarbeiterId: null };
    expect(laufendePeriodeDesFahrers([BORNEE], libre, JOUR),
      "« niemand zugeordnet » ne se date pas").toBeNull();
  });

  it("③ conducteur courant : sa période à lui, et la bonne date", () => {
    const ouverte = { id: "z2", fahrzeugId: "fz1", mitarbeiterId: "74mhuf0",
      mitarbeiterName: "T4-MA-STORNO", von: "2026-08-16T00:00:00.000Z", bis: null };
    const pris = { id: "fz1", kennzeichen: "DA-AB 1100", mitarbeiterId: "74mhuf0" };
    const p = laufendePeriodeDesFahrers([ouverte], pris, JOUR);
    expect(p.mitarbeiterName).toBe("T4-MA-STORNO");
    expect(p.von.slice(0, 10)).toBe("2026-08-16");
  });

  it("④ PIRE CAS — on ne date jamais un homme avec la période d'un autre", () => {
    const autre = { id: "z3", fahrzeugId: "fz1", mitarbeiterId: "3r9br6e",
      mitarbeiterName: "T14-MA-B", von: "2026-08-22T00:00:00.000Z", bis: "2026-08-24T00:00:00.000Z" };
    const ouverte = { id: "z2", fahrzeugId: "fz1", mitarbeiterId: "74mhuf0",
      mitarbeiterName: "T4-MA-STORNO", von: "2026-08-16T00:00:00.000Z", bis: null };
    const pris = { id: "fz1", kennzeichen: "DA-AB 1100", mitarbeiterId: "74mhuf0" };
    // la plus récemment ouverte gagne chez l'ancienne fonction : c'est T14-MA-B
    expect(mitarbeiterFuerFahrzeugAm([ouverte, autre], "fz1", JOUR).mitarbeiterId).toBe("3r9br6e");
    // la nouvelle refuse de dater T4-MA-STORNO avec la période de T14-MA-B
    expect(laufendePeriodeDesFahrers([ouverte, autre], pris, JOUR)).toBeNull();
  });

  it("⑤ sans véhicule, sans jour, sans période : rien, jamais d'exception", () => {
    expect(laufendePeriodeDesFahrers([], { id: "fz1", mitarbeiterId: "x" }, JOUR)).toBeNull();
    expect(laufendePeriodeDesFahrers(null, { id: "fz1", mitarbeiterId: "x" }, JOUR)).toBeNull();
    expect(laufendePeriodeDesFahrers([BORNEE], null, JOUR)).toBeNull();
    expect(laufendePeriodeDesFahrers([BORNEE], { id: "fz1", mitarbeiterId: "74mhuf0" }, null)).toBeNull();
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : le VRAI dépôt, dans les deux sens.
//    amont  : geste « Neue Periode » du dépôt → état persisté
//    aval   : état persisté                   → règle de la carte
// ════════════════════════════════════════════════════════════
describe("n°330 · KETTE — ce que le dépôt promet, ce que la carte affiche", () => {
  const poseVehicule = () => fuhrparkRepository.speichern(
    { kennzeichen: "P-TEST70-FZ", name: "P-TEST70 Kampagnenwagen v2", typ: "auto",
      status: "werkstatt", tuevBis: "2028-12-31" });   // REP.1 (QCM 30.10) : angepasste Testdaten — die Zuteilung sperrt jetzt bei abgelaufenem TÜV, und diese Bank prüft die Periode, nicht den TÜV

  const permis = async (maId) => fuhrparkRepository.fuehrerscheinSetzen(maId,
    { nummer: "P-TEST17-FS-0001", klasse: "B", gueltigBis: "2028-12-31" });

  it("⑥ AMONT — une période BORNÉE ne déplace pas le conducteur courant", async () => {
    const fz = await poseVehicule();
    await permis("74mhuf0");
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: fz.id,
      mitarbeiterId: "74mhuf0", mitarbeiterName: "T4-MA-STORNO",
      von: "2026-08-22", bis: "2026-08-24", akteur: "Fuhrpark-Manager" });
    const S = await fuhrparkRepository.uebersicht();
    const apres = S.fahrzeuge.find((x) => x.id === fz.id);
    // la promesse écrite à l'écran, vérifiée chez le dépôt
    expect(apres.mitarbeiterId, "« ändert den aktuellen Fahrer nicht »").toBeFalsy();
    expect(historieVon(S.zuordnungen, fz.id)).toHaveLength(1);
  });

  it("⑦ AVAL — et la carte n'a alors AUCUNE date à écrire", async () => {
    const fz = await poseVehicule();
    await permis("74mhuf0");
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: fz.id,
      mitarbeiterId: "74mhuf0", mitarbeiterName: "T4-MA-STORNO",
      von: "2026-08-22", bis: "2026-08-24", akteur: "Fuhrpark-Manager" });
    const S = await fuhrparkRepository.uebersicht();
    const apres = S.fahrzeuge.find((x) => x.id === fz.id);
    // AVANT : la période était trouvée, et « · seit 22.08.26 » s'écrivait
    expect(mitarbeiterFuerFahrzeugAm(S.zuordnungen, fz.id, JOUR)).not.toBeNull();
    // APRÈS : plus de date sous « niemand zugeordnet »
    expect(laufendePeriodeDesFahrers(S.zuordnungen, apres, JOUR)).toBeNull();
  });

  it("⑧ AMONT → AVAL — une période OUVERTE nomme ET date le même homme", async () => {
    const fz = await poseVehicule();
    await permis("74mhuf0");
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: fz.id,
      mitarbeiterId: "74mhuf0", mitarbeiterName: "T4-MA-STORNO",
      von: "2026-08-16", bis: null, akteur: "Fuhrpark-Manager" });
    const S = await fuhrparkRepository.uebersicht();
    const apres = S.fahrzeuge.find((x) => x.id === fz.id);
    expect(apres.mitarbeiterId, "« Offene Periode = neuer aktueller Fahrer »").toBe("74mhuf0");
    const p = laufendePeriodeDesFahrers(S.zuordnungen, apres, JOUR);
    expect(p).not.toBeNull();
    expect(p.mitarbeiterId).toBe(apres.mitarbeiterId);
    expect(p.von.slice(0, 10)).toBe("2026-08-16");
  });

  it("⑨ AVAL — libérer le véhicule efface la date avec le nom", async () => {
    const fz = await poseVehicule();
    await permis("74mhuf0");
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: fz.id,
      mitarbeiterId: "74mhuf0", mitarbeiterName: "T4-MA-STORNO",
      von: "2026-08-16", bis: null, akteur: "Fuhrpark-Manager" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: null,
      mitarbeiterName: null, akteur: "Fuhrpark-Manager" });
    const S = await fuhrparkRepository.uebersicht();
    const apres = S.fahrzeuge.find((x) => x.id === fz.id);
    expect(apres.mitarbeiterId).toBeFalsy();
    expect(laufendePeriodeDesFahrers(S.zuordnungen, apres, JOUR),
      "un véhicule rendu n'est « à personne depuis » aucune date").toBeNull();
  });
});
