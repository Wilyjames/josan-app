// ============================================================
//  16.08 · TEST 19 · DÉFAUT n°186 — « AUSFALL BEZAHLT » PROPOSAIT ENCORE
//  UN COVOITURAGE.
//
//  Le TEST 19 l'exige en toutes lettres : « Passe une Schicht en
//  Ausfallschicht bezahlt. Vérifie : le Lohn paie ; aucun matériel n'en
//  sort ; **aucun trajet ne s'y rattache** ; le Nachweis reste dû. »
//
//  Joué en production sur `P-TEST17-STORNO` (mercredi 19.08, DEUX
//  personnes), écran Fahrgemeinschaft, même jour, trois états :
//
//      planifiée            ->  « P-TEST17-STORNO (2 👷) »  proposé
//      Storniert            ->  aucune Baustelle            (liste vide)
//      Ausfallschicht bez.  ->  « P-TEST17-STORNO (2 👷) »  PROPOSÉ  ✗
//
//  La Schicht est payée — mais personne n'y va. Proposer de s'y rendre
//  ensemble n'a aucun sens, et le covoiturage remonte ensuite une économie
//  de kilomètres à la Statistik.
//
//  CAUSE, famille (ii) — une valeur lue À MOITIÉ. Le filtre comparait la
//  chaîne à UN seul statut (`clean(e.status) === "Storniert"`) là où la
//  règle métier existe déjà, écrite et testée : `niemandVorOrt`, qui couvre
//  Storniert ET les trois variantes d'Ausfall.
//
//  BALAYAGE DU MOTIF, pas du fichier. `=== "Storniert"` apparaît 26 fois
//  dans le code. Elles ne posent PAS toutes la même question — et le TEST 19
//  donne lui-même la clé du tri : « **le Nachweis reste dû** ». Le module LN
//  a donc RAISON de ne dispenser que sur Storniert, et n'a pas été touché.
//  Six occurrences seulement posent la question du TRAJET :
//    · baustellenMitBedarf        — le défaut mesuré
//    · les Einsätze du jour (FG)  — « non stornierts »
//    · les personnes d'une Baustelle (FG)
//    · fgAnalyse — les gens à grouper
//    · nochGeplantNamen — dont le commentaire dit « la cascade d'annulation
//      doit voir exactement la même chose » ; elle ne la voyait pas
//    · Kraftstoff — « storniert = storniert dans toute l'app », dit le
//      commentaire ; ce n'était vrai que pour un statut sur quatre.
// ============================================================
import { describe, it, expect } from "vitest";
import { niemandVorOrt, emptyBlock } from "../lib/woche.js";
import { baustellenMitBedarf, nochGeplantNamen } from "../modules/fahrgemeinschaft/logic.js";

const MONTAG = new Date(2026, 7, 17);
const PERDAY = () => Array.from({ length: 7 },
  () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));

/** La semaine mesurée : mercredi 19.08, deux personnes, statut variable. */
function woche(status) {
  const b = emptyBlock();
  b.titles[2] = "P-TEST17-STORNO";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", status };
  b.pers = [{ perDay: PERDAY() }, { perDay: PERDAY() }];
  b.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "T4-MA-STORNO", abgerechnet: "", auto: "" };
  b.pers[1].perDay[2] = { funktion: "100 SI", gemeldet: "T14-MA-B", abgerechnet: "", auto: "" };
  return [{ tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: [b] }];
}
const bedarf = (status) => baustellenMitBedarf({ weeks: woche(status), datumIso: "2026-08-19" });

describe("n°186 · UNIT — qui mérite un trajet", () => {
  it("① une Schicht planifiée : deux personnes, un covoiturage à proposer", () => {
    const r = bedarf("");
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ baustelle: "P-TEST17-STORNO", anzahl: 2 });
  });

  it("② Storniert : rien — c'était déjà juste avant le correctif", () => {
    expect(bedarf("Storniert")).toEqual([]);
  });

  it("③ ⭐ « Ausfallschicht bezahlt » : rien non plus — le cas mesuré", () => {
    expect(bedarf("Ausfallschicht bezahlt"),
      "payée ne veut pas dire qu'on s'y rend").toEqual([]);
  });

  it("④ ⭐ les deux autres Ausfall se taisent aussi", () => {
    expect(bedarf("Ausfallschicht unbezahlt")).toEqual([]);
    expect(bedarf("Ausfallschicht")).toEqual([]);
  });

  it("⑤ un statut qui n'empêche pas d'y aller garde son covoiturage", () => {
    for (const s of ["Problem", "Kritisch", "Erfolgreich"])
      expect(bedarf(s), `statut : ${s}`).toHaveLength(1);
  });

  it("⑥ le défaut d'origine, REJOUÉ : l'ancienne comparaison ne voyait qu'un statut", () => {
    const alteRegel = (st) => String(st || "").trim() === "Storniert";
    expect(alteRegel("Storniert")).toBe(true);
    expect(alteRegel("Ausfallschicht bezahlt"),
      "sans cette reproduction, le banc ne mesurerait rien").toBe(false);
    expect(niemandVorOrt("Ausfallschicht bezahlt"), "la règle, elle, le voit").toBe(true);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les lecteurs du même fait doivent s'accorder.
//  Sens 1 (statut → propositions) : ce que le plan dit gouverne l'offre.
//  Sens 2 (propositions → cascade) : `nochGeplantNamen`, qui sert à défaire
//    un covoiturage devenu sans objet, doit voir EXACTEMENT la même chose —
//    son propre commentaire l'exige.
// ------------------------------------------------------------
describe("n°186 · KETTE — l'offre et la cascade voient la même chose", () => {
  const eintraege = (status) => [
    { name: "T4-MA-STORNO", baustelle: "P-TEST17-STORNO", status },
    { name: "T14-MA-B", baustelle: "P-TEST17-STORNO", status },
  ];
  const fg = { baustelle: "P-TEST17-STORNO" };

  it("⑦ ⭐ sur chaque statut, proposer et maintenir disent la même chose", () => {
    for (const s of ["", "Storniert", "Ausfallschicht", "Ausfallschicht bezahlt",
      "Ausfallschicht unbezahlt", "Problem", "Erfolgreich"]) {
      const angeboten = bedarf(s).length > 0;
      const nochGeplant = nochGeplantNamen(fg, eintraege(s)).size > 0;
      expect(nochGeplant, `désaccord sur « ${s || "geplant"} » : `
        + `proposé=${angeboten}, encore prévu=${nochGeplant}`).toBe(angeboten);
    }
  });

  it("⑧ ⭐ une Schicht payée mais non tenue sort de la cascade", () => {
    expect(nochGeplantNamen(fg, eintraege("Ausfallschicht bezahlt")).size).toBe(0);
  });

  it("⑨ et une Schicht ordinaire y reste, avec ses deux noms", () => {
    expect(nochGeplantNamen(fg, eintraege("")).size).toBe(2);
  });
});
