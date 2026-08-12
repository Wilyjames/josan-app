// ============================================================
//  12.08 · DÉFAUT n°97 — « NIEMAND UNTERGEBRACHT » SUR UNE MAISON DONT TROIS
//  PLACES SONT RÉSERVÉES.
//
//  Trouvé au premier écran de la famille Unterkunft — la seule des 150 qui
//  n'avait jamais été ouverte. Sur FINALTEST-UK-01 (12 places, une Zuordnung
//  de 3 `geplant` / 0 `tatsächlich`), un seul écran affichait :
//
//      KPI                  « 0/12 · 9 frei »            ← 0 + 9 ≠ 12
//      Optimierung          « 12 Plätze, niemand untergebracht »
//      Kostet für nichts    « 3/12 belegt »              ← dix lignes plus bas
//
//  Quatre nombres, et le lecteur ne peut pas savoir ce qui est vrai. Le pire
//  est « niemand » : trois places SONT engagées, la capacité est prise, et la
//  phrase invite à croire la maison libre.
//
//  `geplant` et `tatsächlich` sont deux faits différents, et le module les
//  garde exprès (`nichtGenutzt = geplant − tatsächlich`). On ne les fusionne
//  donc pas — on les NOMME. Le banc garde cette règle, pas les libellés.
//
//  C'est la même maladie que l'AUDIT G05 disait avoir « déracinée » en
//  créant `koepfeAm`. Elle avait survécu chez les consommateurs qui ne
//  l'appellent pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { kapazitaetsBilanz, auslastungsScore, verschwendung, koepfeAm,
  belegtIstGeplant } from "../logic.js";

const HEUTE = new Date("2026-08-12T12:00:00");
const UK = { id: "u1", name: "FINALTEST-UK-01", plaetze: 12, kostenMonat: 3000, status: "Aktiv" };
const zuo = (geplant, tatsaechlich) => [{ id: "z1", unterkunftId: "u1",
  baustelle: "BAU-1", von: "2026-08-11", bis: "", geplant, tatsaechlich, beendet: false }];

describe("n°97 · réservé n'est pas occupé, et les deux se disent", () => {
  it("① le bilan garde bien les deux faits séparés", () => {
    const b = kapazitaetsBilanz(UK, zuo(3, 0), HEUTE);
    expect(b.geplant).toBe(3);
    expect(b.tatsaechlich).toBe(0);
    expect(b.frei, "les 3 places réservées sont PRISES").toBe(9);
    expect(b.nichtGenutzt, "réservé mais vide — c'est ce qui coûte").toBe(3);
  });

  it("② le défaut, reproduit : 0 occupées + 9 libres ne font pas 12", () => {
    const b = kapazitaetsBilanz(UK, zuo(3, 0), HEUTE);
    expect(b.tatsaechlich + b.frei).not.toBe(b.kapazitaet);
    // …et c'est précisément pourquoi le KPI doit nommer le troisième nombre.
    expect(b.tatsaechlich + b.nichtGenutzt + b.frei).toBe(b.kapazitaet);
  });

  it("③ le statut ne dit plus « niemand » quand des places sont réservées", () => {
    const s = auslastungsScore(UK, zuo(3, 0), HEUTE);
    expect(s.stufe, "personne n'est encore là — l'alerte reste").toBe("kritisch_leer");
    expect(s.text).not.toContain("niemand untergebracht");
    expect(s.text).toContain("3 geplant");
    expect(s.text).toContain("noch niemand eingezogen");
  });

  it("④ une maison VRAIMENT vide garde sa phrase d'origine", () => {
    const s = auslastungsScore(UK, [], HEUTE);
    expect(s.text).toBe("12 Plätze, niemand untergebracht");
  });

  it("⑤ « belegt » ne nomme plus une réservation", () => {
    const f = verschwendung([UK], { datum: HEUTE, zuordnungen: zuo(3, 0) })
      .find((x) => x.typ === "unterbelegt");
    expect(f.text).toContain("3/12 geplant");
    expect(f.text, "trois personnes sur place, c'était faux").not.toContain("3/12 belegt");
  });

  it("⑥ …et quand ils sont vraiment là, le mot revient", () => {
    const f = verschwendung([UK], { datum: HEUTE, zuordnungen: zuo(3, 3) })
      .find((x) => x.typ === "unterbelegt");
    expect(f.text).toContain("3/12 belegt");
    expect(belegtIstGeplant(UK, HEUTE, zuo(3, 3))).toBe(false);
    expect(belegtIstGeplant(UK, HEUTE, zuo(3, 0))).toBe(true);
  });

  it("⑦ le nombre de têtes lui-même n'a pas bougé — on ne touche qu'aux mots", () => {
    expect(koepfeAm(UK, HEUTE, zuo(3, 0))).toBe(3);
    expect(koepfeAm(UK, HEUTE, zuo(3, 5)), "le réel l'emporte s'il dépasse").toBe(5);
  });

  it("⑧ occupation partielle : le statut nomme AUSSI le prévu", () => {
    const s = auslastungsScore(UK, zuo(8, 2), HEUTE);
    expect(s.text).toContain("2/12 belegt");
    expect(s.text).toContain("8 geplant");
  });

  it("⑨ prévu = réel : rien à ajouter, pas de bruit", () => {
    const s = auslastungsScore(UK, zuo(8, 8), HEUTE);
    expect(s.text).toContain("8/12 belegt");
    expect(s.text).not.toContain("geplant");
  });
});
