// ============================================================
//  16.08 · TEST 30 · DÉFAUT n°198 — LA RELANCE GROUPÉE NE DISAIT
//  NI QUI, NI POUR QUEL CHANTIER, NI COMBIEN.
//
//  Le TEST 30 exige : « annonce, réception, réponse, délai, **trace** ».
//
//  MESURÉ EN PRODUCTION, à deux minutes d'intervalle, dans le MÊME Verlauf
//  (Leistungsnachweise > Verlauf, KW 34) — c'est le différentiel, pas une
//  lecture de code :
//
//      Sakra angeschrieben                     ma-4@example.invalid · 21:05:11
//      Sakra angeschrieben · P-TEST17-STORNO   ma-4@example.invalid · 21:03:32
//
//  Même acte, même auteur. La relance UNITAIRE nomme son chantier ; la relance
//  GROUPÉE (`⏰ Fehlende anmahnen`) ne nomme **rien**. Un contrôleur lisant ce
//  journal ne peut ni savoir ce qui a été relancé, ni le rapprocher d'un
//  chantier, ni compter les envois.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit, et le cas est
//  d'école : `anmahnen` enregistrait BIEN un `{anzahl: total}`… mais la vue ne
//  rend `anzahl` que sous la condition `v.aktion === "ln_abgelehnt"`. La donnée
//  était écrite, la porte d'affichage était fermée pour ce type d'action. Et
//  même affichée, un simple compte n'aurait pas suffi : ni chantier, ni
//  destinataire n'étaient enregistrés.
//
//  LA SŒUR AVAIT RAISON, encore : `sakraAnschreiben` (unitaire) trace
//  `{baustelle, sakra, anTeam, empfaenger}` depuis toujours. On aligne le
//  groupé sur elle — DECIDE étape 2.
//
//  DÉCISION DE FORME : **une seule ligne pour un seul geste**, mais qui NOMME
//  sa portée (`anzahl`, `baustellen`, `empfaenger`). L'alternative — une ligne
//  par chantier — aurait été conforme à la convention unitaire mais aurait noyé
//  le journal sous un geste unique. Zéro chaîne d'UI nouvelle (I6) : le rendu
//  compose des noms et un compte.
//
//  GARDE-FOU : une box sans destinataire (cas du n°197) n'entre PAS dans la
//  trace. On ne consigne pas un envoi qui n'a pas eu lieu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const strip = (s) => s.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
const HOOKS = strip(readFileSync(new URL("../hooks.js", import.meta.url), "utf8"));
const VUE = strip(readFileSync(new URL("../components/LnManagementView.jsx", import.meta.url), "utf8"));

/** L'agrégat de `anmahnen`, reproduit à l'identique : ce que le geste retient
 *  de ce qu'il a fait. `envoi` simule `sendMitteilung` (0 = personne). */
const sammeln = (offen, envoi) => {
  let total = 0; const orte = [], empf = [];
  for (const e of offen) {
    const n = envoi(e);
    if (!n) continue;
    total += n;
    if (e.title && !orte.includes(e.title)) orte.push(e.title);
    for (const z of e.ziele) if (!empf.includes(z)) empf.push(z);
  }
  return total ? { anzahl: total, sammel: true, baustellen: orte, empfaenger: empf } : null;
};

/** Le terrain mesuré en KW 34 : deux boxes pourvues, deux sans personne. */
const KW34 = [
  { title: "T18-BAU-KRANK", ziele: [] },
  { title: "Baustelle 4", ziele: [] },
  { title: "P-TEST17-STORNO", ziele: ["T4-MA-STORNO", "T14-MA-B"] },
  { title: "T18-BAU-NACH-KRANK", ziele: ["T14-MA-C"] },
];
const ENVOI = (e) => e.ziele.length;

/** Le rendu de la ligne de Verlauf, reproduit — `extra` de la vue. */
const zeile = (aktion, d) => [
  d.wer && `Sakra: ${d.wer}`,
  d.anzahl && aktion === "ln_abgelehnt" && `${d.anzahl}× abgelehnt`,
  d.sammel && d.anzahl && `${d.anzahl}×`,
  d.sammel && (d.baustellen || []).length && (d.baustellen || []).join(", "),
  d.sammel && (d.empfaenger || []).length && `→ ${(d.empfaenger || []).join(", ")}`,
].filter(Boolean).join(" · ");

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : ce que le geste groupé retient de lui-même.
// ------------------------------------------------------------
describe("n°198 · UNIT — une relance groupée se souvient de sa portée", () => {
  it("① ⭐ le cas mesuré : 3 envois, 2 chantiers, 3 destinataires", () => {
    const d = sammeln(KW34, ENVOI);
    expect(d.anzahl, "T4-MA-STORNO + T14-MA-B + T14-MA-C").toBe(3);
    expect(d.baustellen).toEqual(["P-TEST17-STORNO", "T18-BAU-NACH-KRANK"]);
    expect(d.empfaenger).toEqual(["T4-MA-STORNO", "T14-MA-B", "T14-MA-C"]);
  });

  it("② ⭐ GARDE-FOU : une box sans destinataire n'entre pas dans la trace", () => {
    const d = sammeln(KW34, ENVOI);
    expect(d.baustellen, "on ne consigne pas un envoi qui n'a pas eu lieu")
      .not.toContain("T18-BAU-KRANK");
    expect(d.baustellen).not.toContain("Baustelle 4");
  });

  it("③ ⭐ le défaut d'origine, REJOUÉ : l'ancien agrégat ne retenait qu'un compte", () => {
    let total = 0;
    for (const e of KW34) total += ENVOI(e);
    const ancien = { anzahl: total };
    expect(ancien.anzahl).toBe(3);
    expect(ancien.baustellen, "aucun chantier retenu").toBeUndefined();
    expect(ancien.empfaenger, "aucun destinataire retenu").toBeUndefined();
  });

  it("④ aucun envoi → aucune trace : on ne journalise pas un geste sans effet", () => {
    expect(sammeln(KW34, () => 0)).toBeNull();
    expect(sammeln([], ENVOI)).toBeNull();
  });

  it("⑤ un même chantier relancé deux fois ne se compte qu'une fois en portée", () => {
    const d = sammeln([
      { title: "A", ziele: ["X"] }, { title: "A", ziele: ["X"] },
    ], ENVOI);
    expect(d.anzahl, "deux envois ont bien eu lieu").toBe(2);
    expect(d.baustellen, "mais un seul chantier").toEqual(["A"]);
    expect(d.empfaenger, "et une seule personne").toEqual(["X"]);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : du geste au journal, et la porte d'affichage.
//  Sens 1 (geste → détails)   : ce que `anmahnen` enregistre.
//  Sens 2 (détails → ligne)   : ce que la vue en montre VRAIMENT — c'est là
//    qu'était le second verrou : `anzahl` n'était rendu que pour `ln_abgelehnt`.
// ------------------------------------------------------------
describe("n°198 · KETTE — la trace arrive jusqu'à l'écran", () => {
  it("⑥ ⭐ LA LIGNE SE LIT : elle nomme le compte, les chantiers, les gens", () => {
    const l = zeile("sakra_angeschrieben", sammeln(KW34, ENVOI));
    expect(l).toBe("3× · P-TEST17-STORNO, T18-BAU-NACH-KRANK · → T4-MA-STORNO, T14-MA-B, T14-MA-C");
  });

  it("⑦ ⭐ l'ANCIENNE ligne était VIDE — la mesure de production, reproduite", () => {
    // `{anzahl: 3}` sans `sammel` : la vue ne rendait `anzahl` que pour
    // `ln_abgelehnt`, donc la ligne groupée n'affichait rien du tout.
    expect(zeile("sakra_angeschrieben", { anzahl: 3 })).toBe("");
  });

  it("⑧ ⭐ la ligne UNITAIRE n'a pas changé — elle faisait déjà juste", () => {
    // Son chantier vient de `details.baustelle`, rendu à part (`bau`).
    const d = { baustelle: "P-TEST17-STORNO", sakra: null, anTeam: true,
      empfaenger: ["T4-MA-STORNO", "T14-MA-B"] };
    expect(zeile("sakra_angeschrieben", d), "aucun `extra` parasite ajouté").toBe("");
    expect(d.baustelle, "et son chantier reste porté par le champ dédié")
      .toBe("P-TEST17-STORNO");
  });

  it("⑨ ⭐ `ln_abgelehnt` garde son propre libellé — on n'a rien cassé à côté", () => {
    expect(zeile("ln_abgelehnt", { anzahl: 2 })).toBe("2× abgelehnt");
  });

  it("⑩ ⭐ le source enregistre bien la portée dans `anmahnen`", () => {
    expect(HOOKS.includes("details: { anzahl: total, sammel: true, baustellen: orte, empfaenger: empf }")).toBe(true);
    // Le garde-fou du n197 est toujours la, mais le n199 a renomme sa variable
    // en separant construire et ecrire. La LECON : ce banc mesurait une
    // ecriture au caractere pres — « measure by STRUCTURE, never by character
    // distance ». Sa preuve reelle est le cas ② (comportement), pas cette ligne.
    expect(/if \(!(n|add\.length)\) continue;/.test(HOOKS),
      "une entree sans destinataire est toujours sautee").toBe(true);
    expect(HOOKS.includes("details: { anzahl: total } });"),
      "et l ancienne forme a disparu").toBe(false);
  });

  it("⑪ ⭐ et la vue ouvre enfin la porte d'affichage", () => {
    expect(VUE.includes("d.sammel && d.anzahl && `${d.anzahl}×`")).toBe(true);
    expect(VUE.includes('d.sammel && (d.baustellen || []).length')).toBe(true);
    expect(VUE.includes('d.sammel && (d.empfaenger || []).length')).toBe(true);
  });
});
