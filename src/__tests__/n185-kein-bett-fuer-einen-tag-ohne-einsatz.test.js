// ============================================================
//  16.08 · TEST 17 · DÉFAUT n°185 — LE BESOIN EN LITS COMPTAIT UNE
//  JOURNÉE ANNULÉE.
//
//  Joué en production, écran `Unterkunft › 🏗 Baustellen`, bloc
//  « BEDARF JE BAUSTELLE ». Mesure DIFFÉRENTIELLE (P5) sur la même ligne,
//  dans les deux états de la Schicht `P-TEST17-STORNO` (mercredi 19.08,
//  deux personnes) :
//
//      Schicht planifiée : P-TEST17-STORNO  2  0  2  0  13  ADRESSEN PRÜFEN
//      Schicht STORNIERT : P-TEST17-STORNO  2  0  2  0  13  ADRESSEN PRÜFEN
//
//  Mot pour mot identique, et le compteur de chantiers reste à (13) dans
//  les deux cas. Deux personnes annoncées comme ayant besoin d'un lit pour
//  une journée qui n'a pas lieu — et c'est sur ce tableau qu'on réserve.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `planEintraege`
//  (UnterkunftBereich) parcourt semaines → blocs → jours → personnes et ne
//  regarde JAMAIS `b.days[d].status`. Même geste que le n°182 sur le
//  matériel : une boucle maison sur le plan, aveugle au statut.
//
//  LE CHOIX DE LA RÈGLE EST LE CŒUR DU CORRECTIF.
//  `statusWirkung(...).zaehlt` ne convient PAS : il rend **true** pour
//  « Ausfallschicht bezahlt ». La Schicht est payée — mais personne n'a
//  dormi là-bas. Le module Matériel avait déjà tranché cette question
//  exacte, et l'avait écrit : « vaut pour TOUS les Ausfall, y compris
//  BEZAHLT : la Schicht est payée, mais personne n'est allé sur le
//  chantier ».
//
//  La règle vit désormais dans `woche.js` sous son nom métier,
//  `niemandVorOrt`, et `keinMaterialAusgang` y délègue — même question,
//  même réponse, une seule définition. C'est la CINQUIÈME fois de la
//  campagne que deux lecteurs de la même donnée divergeaient (n°177, n°180,
//  n°182, n°183, celui-ci) ; cette fois la déduplication est faite.
// ============================================================
import { describe, it, expect } from "vitest";
import { niemandVorOrt } from "../lib/woche.js";
import { keinMaterialAusgang, stornoMaterial, materialVerlauf } from "../modules/material/logic.js";
import { bedarfJeBaustelle } from "../modules/unterkunft/logic.js";

const MONTAG = new Date(2026, 7, 17);

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : « personne n'est allé sur place ».
// ------------------------------------------------------------
describe("n°185 · UNIT — la règle, et ce qu'elle refuse de confondre", () => {
  it("① un jour ordinaire : quelqu'un y va", () => {
    expect(niemandVorOrt("")).toBe(false);
    expect(niemandVorOrt("Erfolgreich")).toBe(false);
    expect(niemandVorOrt("Problem")).toBe(false);
  });

  it("② ⭐ Storniert et TOUS les Ausfall : personne n'y va", () => {
    for (const s of ["Storniert", "Ausfallschicht", "Ausfallschicht unbezahlt",
      "Ausfallschicht bezahlt"])
      expect(niemandVorOrt(s), `statut : ${s}`).toBe(true);
  });

  it("③ ⭐ le piège : « Ausfall BEZAHLT » compte pour la paie, pas pour un lit", () => {
    // C'est là que `statusWirkung().zaehlt` aurait donné la mauvaise réponse.
    expect(niemandVorOrt("Ausfallschicht bezahlt"),
      "payée ne veut pas dire présente").toBe(true);
  });

  it("④ un statut inconnu ne bloque rien — on n'invente pas d'absence", () => {
    expect(niemandVorOrt("Irgendwas")).toBe(false);
    expect(niemandVorOrt(null)).toBe(false);
    expect(niemandVorOrt(undefined)).toBe(false);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les deux modules qui posent la MÊME question.
//  Sens 1 (règle → lits) : le besoin ne compte plus une journée annulée.
//  Sens 2 (règle → matériel) : la délégation n'a rien changé au voisin.
// ------------------------------------------------------------
describe("n°185 · KETTE — un lit et une caisse posent la même question", () => {
  /** La boucle de `planEintraege`, telle qu'elle vit dans UnterkunftBereich. */
  const planEintraege = (status) => {
    const b = {
      titles: ["", "", "P-TEST17-STORNO", "", "", "", ""],
      days: Array.from({ length: 7 }, (_, d) => ({ status: d === 2 ? status : "" })),
      pers: [
        { perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: "T4-MA-STORNO" } : {})) },
        { perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: "T14-MA-B" } : {})) },
      ],
    };
    const je = {};
    for (let d = 0; d < 7; d++) {
      const titel = (b.titles && b.titles[d]) || "";
      if (!titel) continue;
      if (niemandVorOrt((b.days && b.days[d] && b.days[d].status) || "")) continue;
      for (const p of b.pers) {
        const pd = p.perDay && p.perDay[d];
        const name = pd && (pd.abgerechnet || pd.gemeldet);
        if (!name) continue;
        (je[titel] = je[titel] || new Map()).set(name, { name, start: "" });
      }
    }
    return Object.fromEntries(Object.entries(je).map(([k, m]) => [k, [...m.values()]]));
  };

  const bedarf = (status) => bedarfJeBaustelle({
    baustelle: "P-TEST17-STORNO", von: "2026-08-19", bis: "",
    eintraege: planEintraege(status)["P-TEST17-STORNO"] || [],
    baustellenAdr: "", zuordnungen: [], unterkuenfte: [],
  });

  it("⑤ le défaut d'origine, REJOUÉ : sans la garde, l'annulée compte deux personnes", () => {
    const b = { titles: ["", "", "P-TEST17-STORNO", "", "", "", ""],
      days: [{}, {}, { status: "Storniert" }, {}, {}, {}, {}],
      pers: [{ perDay: [{}, {}, { gemeldet: "A" }, {}, {}, {}, {}] },
        { perDay: [{}, {}, { gemeldet: "B" }, {}, {}, {}, {}] }] };
    const ohneGarde = [];
    for (const p of b.pers) { const pd = p.perDay[2]; if (pd && pd.gemeldet) ohneGarde.push(pd.gemeldet); }
    expect(ohneGarde, "sans cette reproduction, le banc ne mesurerait rien").toHaveLength(2);
  });

  it("⑥ ⭐ Schicht planifiée : deux personnes, deux lits à examiner", () => {
    const r = bedarf("");
    expect(r.geplant).toBe(2);
    expect(r.pruefen.map((p) => p.name).sort()).toEqual(["T14-MA-B", "T4-MA-STORNO"]);
  });

  it("⑦ ⭐ Schicht STORNIERT : plus personne — c'est le cas mesuré à l'écran", () => {
    const r = bedarf("Storniert");
    expect(r.geplant).toBe(0);
    expect(r.pruefen).toHaveLength(0);
    expect(r.mitBedarf).toHaveLength(0);
  });

  it("⑧ ⭐ « Ausfallschicht bezahlt » ne réserve pas de lit non plus", () => {
    expect(bedarf("Ausfallschicht bezahlt").geplant,
      "payée, mais personne n'a dormi là-bas").toBe(0);
  });

  it("⑨ ⭐ la délégation n'a RIEN changé au module Matériel", () => {
    // keinMaterialAusgang délègue maintenant à niemandVorOrt : même réponse
    // sur tous les statuts, sinon le n°182 régresserait en silence.
    for (const s of ["", "Storniert", "Ausfallschicht", "Ausfallschicht bezahlt",
      "Ausfallschicht unbezahlt", "Problem", "Erfolgreich", null])
      expect(keinMaterialAusgang(s), `statut : ${s}`).toBe(niemandVorOrt(s));
  });

  it("⑩ et le tri du matériel tient toujours, bout à bout", () => {
    const woche = [{ tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: [{
      titles: ["", "", "P-TEST17-STORNO", "", "", "", ""],
      days: Array.from({ length: 7 }, (_, d) => ({ status: d === 2 ? "Storniert" : "" })),
      pers: [],
      mat: [{ tag: 2, name: "P-TEST17-MATERIAL", menge: "3", einheit: "Stück" }],
    }] }];
    const v = materialVerlauf(woche);
    expect(stornoMaterial(v), "la sortie annulée reste listée").toHaveLength(1);
  });
});
