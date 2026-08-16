// ============================================================
//  16.08 · TEST 17 · DÉFAUT n°182 — LE BESOIN D'UNE SCHICHT ANNULÉE
//  ALARMAIT ENCORE SUR LE STOCK.
//
//  Joué en production, écran Material, KW 34. Chantier `P-TEST17-STORNO`,
//  mercredi 19.08, une position `P-TEST17-MATERIAL · 3`. Mesure
//  DIFFÉRENTIELLE — la même ligne, dans les deux états de la Schicht :
//
//      Schicht planifiée : « Der aktuelle Lagerbestand reicht für die
//                            folgenden Planungen nicht vollständig aus. »
//                          P-TEST17-MATERIAL · geplant 3
//      Schicht STORNIERT : mot pour mot la MÊME chose.
//
//  Seul le compteur voisin réagissait : « MATERIAL-AUSGANG ANNULLIERT »
//  passait de (2) à (3). La pénurie, elle, réclamait toujours 3 pièces pour
//  un chantier qui n'a pas lieu — et c'est sur cette liste qu'on commande.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `materialVerlauf`
//  pose `dayStatus` sur CHAQUE ligne, et la maison a même écrit la fonction
//  qui la juge : `keinMaterialAusgang` — « vaut pour TOUS les Ausfall, y
//  compris BEZAHLT : la Schicht est payée, mais personne n'est allé sur le
//  chantier, donc aucun matériel n'en sort ».
//
//  TROIS lecteurs l'appliquaient déjà :
//    · `stornoMaterial`         — la liste des sorties annulées
//    · la pré-saisie d'Ausgabe  — « Bloc 23 : un jour storniert/Ausfall ne
//                                  pré-remplit aucune Ausgabe »
//    · le radar de sortie       — « ne propose jamais de sortir du matériel
//                                  pour une prestation qui ne s'exécute pas »
//  `materialEngpass` était le quatrième, et le seul à ne pas la lire.
//
//  C'est la TROISIÈME fois de la campagne que deux lecteurs de la même
//  donnée divergent : n°177 (ruheVerstoesse triait, arbzgMap non), n°180
//  (maPlanbar jugeait par type, laeuftAbListe non), et celui-ci.
// ============================================================
import { describe, it, expect } from "vitest";
import { materialVerlauf, materialEngpass, stornoMaterial, keinMaterialAusgang }
  from "../modules/material/logic.js";

const MONTAG = new Date(2026, 7, 17);            // KW 34
const NOW = new Date(2026, 7, 16);

/** La semaine mesurée : un chantier, un jour, une position de 3 pièces.
 *  `status` est le seul réglage — c'est la variable du défaut. */
function woche(status) {
  return [{
    tag: "17.08-23.08.26", monday: MONTAG.toISOString(),
    blocks: [{
      titles: ["", "", "P-TEST17-STORNO", "", "", "", ""],
      days: Array.from({ length: 7 }, (_, d) => ({
        uhrzeit: d === 2 ? "07:00-15:00" : "", kunde: "", anr: "", status: d === 2 ? status : "",
      })),
      pers: [],
      mat: [{ tag: 2, name: "P-TEST17-MATERIAL", menge: "3", einheit: "Stück", status: "", standort: "" }],
    }],
  }];
}

const engpass = (status) => materialEngpass([], [], woche(status), { now: NOW });
const meins = (liste) => liste.filter((x) => x.name === "P-TEST17-MATERIAL");

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la pénurie lit-elle enfin le statut du jour ?
// ------------------------------------------------------------
describe("n°182 · UNIT — un besoin qui n'aura pas lieu n'est pas un besoin", () => {
  it("① une Schicht planifiée réclame bien son matériel — inchangé", () => {
    const r = meins(engpass(""));
    expect(r, "sans cela, le correctif aurait éteint la vraie alerte").toHaveLength(1);
    expect(r[0].benoetigt).toBe(3);
    expect(r[0].baustelle).toBe("P-TEST17-STORNO");
  });

  it("② ⭐ une Schicht STORNIERT ne réclame plus rien", () => {
    expect(meins(engpass("Storniert")), "c'est le cas mesuré à l'écran").toEqual([]);
  });

  it("③ ⭐ les Ausfall non plus — « la Schicht est payée, personne n'y est allé »", () => {
    for (const s of ["Ausfallschicht unbezahlt", "Ausfallschicht bezahlt"])
      expect(meins(engpass(s)), `statut : ${s}`).toEqual([]);
  });

  it("④ un statut qui n'empêche PAS la sortie garde son besoin", () => {
    // « Problem » / « Kritisch » : la Schicht a lieu, le matériel part.
    for (const s of ["Problem", "Kritisch", "Erfolgreich"])
      expect(meins(engpass(s)), `statut : ${s}`).toHaveLength(1);
  });

  it("⑤ le défaut d'origine, REJOUÉ : sans le filtre, les deux états sont identiques", () => {
    const brut = (status) => materialVerlauf(woche(status))
      .filter((v) => v.name === "P-TEST17-MATERIAL");
    expect(brut("").length, "la source rend la ligne dans les deux cas…").toBe(1);
    expect(brut("Storniert").length, "…c'est au lecteur de trancher").toBe(1);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la source, et ses DEUX consommateurs.
//  Sens 1 (source -> lecteurs) : `dayStatus` est posé et doit être lu.
//  Sens 2 (lecteurs entre eux) : la même ligne appartient à l'un OU à
//    l'autre — jamais aux deux, jamais à aucun.
// ------------------------------------------------------------
describe("n°182 · KETTE — la source pose le statut, les deux lecteurs se le partagent", () => {
  it("⑥ ⭐ `materialVerlauf` porte le statut du jour sur la ligne", () => {
    const v = materialVerlauf(woche("Storniert"))[0];
    expect(v.dayStatus, "c'est la valeur que le lecteur ignorait").toBe("Storniert");
    expect(materialVerlauf(woche(""))[0].dayStatus).toBe("");
  });

  it("⑦ ⭐ annulée : elle sort de la pénurie ET entre dans les sorties annulées", () => {
    const verlauf = materialVerlauf(woche("Storniert"));
    expect(meins(stornoMaterial(verlauf)), "le voisin doit la retenir").toHaveLength(1);
    expect(meins(engpass("Storniert")), "et la pénurie la lâcher").toEqual([]);
  });

  it("⑧ ⭐ planifiée : l'inverse, exactement", () => {
    const verlauf = materialVerlauf(woche(""));
    expect(meins(stornoMaterial(verlauf))).toEqual([]);
    expect(meins(engpass(""))).toHaveLength(1);
  });

  it("⑨ ⭐ jamais aux deux, jamais à aucun — l'invariant du partage", () => {
    for (const s of ["", "Storniert", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt",
      "Problem", "Erfolgreich"]) {
      const hier = meins(engpass(s)).length;
      const dort = meins(stornoMaterial(materialVerlauf(woche(s)))).length;
      expect(hier + dort, `la ligne doit appartenir à exactement un des deux (statut « ${s || "geplant"} »)`)
        .toBe(1);
    }
  });

  it("⑩ la règle vient de la fonction que la maison a écrite pour ça", () => {
    // pas d'une re-implémentation locale : une seule définition de
    // « aucun matériel n'en sort ».
    expect(keinMaterialAusgang("Storniert")).toBe(true);
    expect(keinMaterialAusgang("Ausfallschicht bezahlt")).toBe(true);
    expect(keinMaterialAusgang("")).toBe(false);
    expect(keinMaterialAusgang("Problem")).toBe(false);
  });
});
