// ============================================================
//  05.09.2026 · S63 — « AUSFALL (NICHT BEZAHLT) » N'EST PAS « STORNIERT ».
//
//  CE QUE LE SCÉNARIO EXIGE (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S63,
//  tableau d'impact, verbatim) :
//
//    | Wochenplan | statut du jour d'Ionuț | Kasten P-4103, Di 15.09 |
//      `Ausfall` (non payé), pas `Storniert` |
//
//  LE PRÉCÉDENT, ET CE QU'IL AVAIT LAISSÉ. Le S17 (« Der Ausfall, der
//  Storno und das Defizit ») avait déjà mesuré le défaut sur l'écran, mot
//  pour mot dans FEHLER-GESEHEN : « Les deux hommes du 22.09 recevaient la
//  MEME cloche : titel "Baustelle storniert" pour les deux — faux pour Ali,
//  dont la journée est PAYÉE — et les deux lignes se groupaient sous
//  "2x Baustelle storniert" (meldungenGruppieren groupe par titre). »
//  Il avait donc séparé le PAYÉ du reste. Il restait DEUX faits sous un
//  seul titre : la Baustelle annulée par le client, et le constat
//  « nicht durchgeführt » qui met la journée d'un homme en Ausfall NON payé.
//
//  ET LE GROUPEMENT PAR TITRE EST LA RAISON, pas le prétexte : la cloche
//  regroupe PAR TITRE. Un jour annulé par le client et un jour où l'homme
//  n'est pas venu se rangeaient sous la même ligne — alors que l'un est une
//  décision du client et l'autre un constat qui le concerne, lui, et qui
//  lui coûte une journée de paie.
//
//  LE REMÈDE N'AJOUTE AUCUN MOT MUET : le titre devient CELUI DU STATUT
//  (`stornoLabel` → `statusWirkung().label`, l'autorité déjà en place) dès
//  que le statut appartient à la famille Ausfall. Les trois clés — « Ausfall
//  · bezahlt », « Ausfall · unbezahlt », « Ausfall · Entscheidung offen » —
//  sont DÉJÀ au catalogue dans les cinq langues (⑥ le vérifie sur le
//  fichier réel, pas de mémoire).
// ============================================================
import { describe, it, expect } from "vitest";
import { baustelleStorniertNotif, stornoNotifikationen, stornoLabel } from "../modules/notifications/ereignisse.js";
import { statusLabel, STATUS, niemandVorOrt } from "../lib/woche.js";
import { statusWirkung } from "../lib/lohn.js";
import auto from "../i18n.auto.js";

const BAUSTELLE = "P-4103 Frankfurt Ost Gleis 7";
const ZIEL = { weekTag: "KW38", block: 0, tag: 1 };
const notif = (status, id = "ionut") => baustelleStorniertNotif(id, BAUSTELLE, status, ZIEL,
  "Kunde KD-NORD hat abgesagt");

describe("S63 · trois faits, trois titres — la cloche ne les confond plus", () => {
  it("① LE ROUGE : l'Ausfall NON PAYÉ portait le titre d'une Baustelle stornée", () => {
    expect(notif("Ausfallschicht unbezahlt").titel,
      "c'est le constat qui coûte une journée à l'homme, pas l'annulation du client")
      .toBe("Ausfall · unbezahlt");
    expect(notif("Storniert").titel).toBe("Baustelle storniert");
    expect(notif("Ausfallschicht bezahlt").titel, "le tri du S17 tient").toBe("Ausfall · bezahlt");
  });

  it("② les trois titres sont DEUX À DEUX distincts — c'est ce que le groupement lit", () => {
    const titres = ["Storniert", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"]
      .map((s) => notif(s).titel);
    expect(new Set(titres).size, "signature d'échec : « 2× Baustelle storniert »").toBe(3);
  });

  it("③ la décision encore ouverte se dit AUSSI, elle n'emprunte pas le mot d'un autre", () => {
    // Statut hérité (« Ausfallschicht » nu) : la décision n'est pas prise.
    // Le dire « Baustelle storniert » serait annoncer une décision.
    expect(notif("Ausfallschicht").titel).toBe("Ausfall · Entscheidung offen");
  });

  it("④ le titre vient de L'AUTORITÉ du statut, pas d'une table recopiée", () => {
    for (const s of ["Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Ausfallschicht"]) {
      expect(notif(s).titel, s).toBe(statusWirkung(s).label);
      expect(notif(s).titel, s).toBe(stornoLabel(s));
    }
    // …et le Wochenplan affiche EXACTEMENT le même mot pour le même statut.
    expect(statusLabel("Ausfallschicht unbezahlt")).toBe("Ausfall · unbezahlt");
    expect(statusLabel("Storniert")).toBe("Storniert");
  });

  it("⑤ KETTE — la porte réelle `stornoNotifikationen` porte la distinction", () => {
    const eins = (id, name) => ({ id, name, baustelle: BAUSTELLE });
    const maId = (n) => (n === "Ionuț Marinescu" ? "ionut" : "ayse");
    const [aus] = stornoNotifikationen([eins("p0", "Ionuț Marinescu")],
      "Ausfallschicht unbezahlt", maId, null, ZIEL);
    const [sto] = stornoNotifikationen([eins("p1", "Ayşe Demir")],
      "Storniert", maId, null, { ...ZIEL, block: 1 });
    expect(aus.titel).toBe("Ausfall · unbezahlt");
    expect(sto.titel).toBe("Baustelle storniert");
    // Le reste du payload ne bouge pas d'un octet : même famille, même
    // routage, identité déterministe du n°077 intacte.
    expect(aus.typ).toBe(sto.typ);
    expect(aus.prioritaet).toBe("wichtig");
    expect(aus.id).toBe("baustelle-storniert:ionut:KW38:0:1");
    expect(aus.text, "le texte plat, lui, disait déjà la vérité")
      .toContain("Ausfall · unbezahlt");
  });

  it("⑥ aucun mot muet : les trois titres sont déjà dans les cinq langues", () => {
    for (const l of ["fr", "en", "tr", "pl", "ro"]) {
      for (const t of ["Ausfall · bezahlt", "Ausfall · unbezahlt", "Ausfall · Entscheidung offen"]) {
        expect(auto[l] && auto[l][t], `${t} · ${l}`).toBeTruthy();
      }
    }
  });

  it("⑦ ce qui ne devait PAS changer n'a pas changé", () => {
    // Le catalogue des statuts du plan est intact — un banc KETTE lit ces
    // mots-là dans la source.
    expect(STATUS).toEqual(["", "Erfolgreich", "Ausfallschicht bezahlt",
      "Ausfallschicht unbezahlt", "Storniert", "Problem"]);
    // Et « personne n'est allé sur place » reste vrai pour TOUTE la famille :
    // distinguer les titres n'est pas distinguer les effets (n°185).
    expect(niemandVorOrt("Storniert")).toBe(true);
    expect(niemandVorOrt("Ausfallschicht unbezahlt")).toBe(true);
    expect(niemandVorOrt("Ausfallschicht bezahlt")).toBe(true);
    expect(niemandVorOrt("Erfolgreich")).toBe(false);
  });
});
