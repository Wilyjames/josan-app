// ============================================================
//  14.08 · DÉFAUT n°146 — UN GROUPE DE NOTIFICATIONS S'ANNONÇAIT
//  AVEC SA CLÉ MACHINE.
//
//  MESURÉ EN PRODUCTION, TEST 45, dans la cloche du profil Master :
//
//      ZU ERLEDIGEN (7)
//        · Material-Übergabe nur teilweise angenommen        ← lisible
//        · 2× material_uebergabe_abgelehnt                   ← la clé machine
//        · 2× kraftstoff_anfrage                             ← la clé machine
//        · Lohn-Klärung: T4-MA-STORNO · T11-BAU-NACHTRAG …   ← lisible
//
//  Une notification SEULE s'affiche en allemand. À partir de DEUX, le titre
//  humain est jeté et remplacé par l'identifiant technique. Le libellé se
//  dégrade à mesure que le problème grossit : lisible à une, illisible à
//  dix — exactement l'inverse de ce qu'il faudrait.
//
//  CAUSE, famille (ii) — UNE VALEUR QUE PERSONNE NE LIT.
//  `meldungenGruppieren` tient dans `g.meldungen` toutes les notifications
//  du groupe, chacune avec son `titel` allemand. La branche « une seule »
//  s'en sert (`clean(g.meldungen[0].titel)`), une ligne plus bas. La branche
//  « plusieurs » l'ignorait et concaténait `clean(g.typ)`.
//  Et `NotificationCenter` rend `tt(g.titel)` : la chaîne composée n'existe
//  dans aucun dictionnaire, elle sort donc telle quelle dans les six langues.
//
//  POURQUOI ÇA A SURVÉCU — LE BANC S'ÉTAIT FABRIQUÉ SA DONNÉE.
//  `optimierung.nachtrag-aktionen-diagnose.test.js` alimente
//  `typ: "Tankbeleg fehlt"` — une PHRASE ALLEMANDE. Le format rendait donc
//  « 10× Tankbeleg fehlt — 4 Baustelle(n), 500,00 € », impeccable, et le
//  test n'assertait que « contient 10× ». Or en production un `typ` n'est
//  JAMAIS une phrase : `ereignisse.js` n'écrit que des clés snake_case.
//  Le banc prouvait le format et jamais la donnée.
//
//  SOURCE DU SOLL : le commentaire de `meldungenGruppieren` lui-même —
//  « Le titre dit le nombre et l'étendue — 10 Tankbelege fehlen auf 4
//  Baustellen ». Une phrase allemande, pas une clé. Le code contredisait
//  sa propre intention écrite trois lignes plus haut.
// ============================================================
import { describe, it, expect } from "vitest";
import { meldungenGruppieren } from "../lib/aktionen.js";
import {
  materialUebergabeAnnahmeNotif, materialAusgegebenNotif,
  materialRueckgabePruefungNotif,
} from "../modules/notifications/ereignisse.js";

/** Une notification telle que la cloche la façonne — cf. `alsMeldung`
 *  dans NotificationCenter.jsx : `typ: n.typ || n.titel`, `titel: n.titel`. */
const alsMeldung = (n, i) => ({ id: "n" + i, typ: n.typ, titel: n.titel, baustelle: n.baustelle });

/** VRAIES notifications de production — construites par les vrais
 *  constructeurs, jamais inventées. C'est tout l'enjeu de ce banc. */
const refus = (i) => alsMeldung(materialUebergabeAnnahmeNotif({
  artikel: "P-TEST40-Kegel", annahme: "abgelehnt", menge: 0, mengeAbgelehnt: 4,
  baustelle: "T12-C", maName: "Alex Nguefack", notiz: "Material defekt" }), i);

const SNAKE = /[a-z]+_[a-z_]+/;

describe("n°146 · un groupe parle allemand, pas machine", () => {
  it("① deux notifications du même type ne rendent pas leur clé technique", () => {
    const [g] = meldungenGruppieren([refus(1), refus(2)]);
    expect(g.anzahl).toBe(2);
    expect(g.titel, "la clé snake_case a disparu du titre").not.toMatch(SNAKE);
    expect(g.titel).toContain("2×");
    expect(g.titel).toContain("Material-Übergabe abgelehnt");
  });

  it("② le titre ne se dégrade pas quand le nombre grandit", () => {
    // Le défaut d'origine : lisible à 1, illisible à partir de 2.
    for (const n of [1, 2, 5, 10]) {
      const [g] = meldungenGruppieren(Array.from({ length: n }, (_, i) => refus(i)));
      expect(g.titel, `${n} notification(s)`).toContain("Material-Übergabe abgelehnt");
      expect(g.titel, `${n} notification(s)`).not.toMatch(SNAKE);
    }
  });

  it("③ l'étendue reste dite — on résume, on ne cache pas", () => {
    const [g] = meldungenGruppieren([
      { ...refus(1), baustelle: "T12-C" }, { ...refus(2), baustelle: "T12-B" }]);
    expect(g.titel).toContain("2 Baustelle(n)");
  });

  it("④ LA FAMILLE : aucun constructeur de notification ne peut rendre "
    + "un groupe illisible", () => {
    // On passe les vraies notifications du domaine matériel dans le
    // groupeur, en plusieurs exemplaires. Aucune ne doit ressortir en clé.
    const echantillon = [
      materialUebergabeAnnahmeNotif({ artikel: "X", annahme: "voll", menge: 4 }),
      materialUebergabeAnnahmeNotif({ artikel: "X", annahme: "teilweise", menge: 2, mengeAbgelehnt: 2, notiz: "g" }),
      materialUebergabeAnnahmeNotif({ artikel: "X", annahme: "abgelehnt", mengeAbgelehnt: 4, notiz: "g" }),
      materialAusgegebenNotif("ma-1", { artikel: "X", menge: 2, baustelle: "B" }),
      materialRueckgabePruefungNotif({ artikel: "X", menge: 2, baustelle: "B", maName: "A" }),
    ];
    const fautifs = [];
    for (const n of echantillon) {
      const [g] = meldungenGruppieren([alsMeldung(n, 1), alsMeldung(n, 2)]);
      if (SNAKE.test(g.titel)) fautifs.push(`${n.typ} → « ${g.titel} »`);
    }
    expect(fautifs, "un groupe doit se lire, quel que soit son type").toEqual([]);
  });

  it("⑤ un `typ` déjà lisible et sans titre reste le dernier recours", () => {
    // Compatibilité : les appelants qui n'envoient pas de `titel` (diagnose,
    // qualité des fichiers) ne perdent rien.
    const [g] = meldungenGruppieren([
      { id: "a", typ: "Tankbeleg fehlt", baustelle: "Speyer" },
      { id: "b", typ: "Tankbeleg fehlt", baustelle: "Worms" }]);
    expect(g.titel).toContain("2× Tankbeleg fehlt");
    expect(g.titel).toContain("2 Baustelle(n)");
  });

  it("⑥ une notification seule garde son propre titre, inchangé", () => {
    const [g] = meldungenGruppieren([refus(1)]);
    expect(g.titel).toBe("Material-Übergabe abgelehnt");
  });
});
