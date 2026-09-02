// ============================================================
//  R13 · UNTERKUNFT — « 800,00 € JE KOPF » SUR UNE MAISON OÙ PERSONNE
//  NE DORT : UN RATIO SANS DÉNOMINATEUR.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R13 porte la fin ouverte
//  RETEST-QUEUE l.231 (« NEUVE — 800,00 € JE KOPF sur une maison où
//  personne ne dort : un ratio sans dénominateur ») et la rubrique A11
//  la reprend mot pour mot : « JE KOPF a un dénominateur ». Le tick
//  relit le code de ce jour, sans rien écrire en production.
//
//  CE QUI EST MESURÉ, jamais supposé. Deux lectures du MÊME fait —
//  « combien coûte cette maison par tête ce mois-ci » — cohabitent
//  dans le module et ne répondent pas la même chose quand il n'y a
//  aucune tête :
//
//    · src/modules/unterkunft/logic.js l.215-218
//        export function kostenJeKopf(u, datum, zuordnungen, vertraege) {
//          const n = koepfeAm(u, datum, zuordnungen);
//          const k = monatsKostenAm(u, vertraege, datum);
//          return n ? R2(k / n) : k;      ← ZÉRO TÊTE ⇒ LE LOYER ENTIER
//        }
//
//    · src/modules/unterkunft/logic.js l.491 (unterkunftImpakt)
//        jeKopf: koepfe > 0 ? r2(gesamtMiete / koepfe) : null
//
//  La seconde refuse de diviser par zéro et rend `null`. La première
//  rend le loyer ENTIER — et la carte de l'écran l'imprime avec le mot
//  « je Kopf » collé derrière, sans jamais regarder s'il y a une tête :
//
//    src/modules/unterkunft/components/UnterkunftHaeuser.jsx l.270-271
//      {miete > 0 && <span className="wchip blue">
//        {euro(miete)}/{tt("Monat")} · {euro(kostenJeKopf(...))} {tt("je Kopf")}</span>}
//
//  SCÉNARIO. Une maison P-* de 4 places, contrat 800,00 €/Monat ouvert,
//  AUCUNE occupation et AUCUNE Zuordnung le 2026-09-02. La carte écrit
//  « 800,00 €/Monat · 800,00 € je Kopf ». Le KPI de l'Übersicht, sur le
//  même écran, ne dit rien du tout (jeKopf = null). Le lecteur voit un
//  coût par personne là où il n'y a personne : le chiffre invite à
//  croire qu'une tête est logée pour 800 €, alors que la phrase vraie
//  est « 800 € payés pour zéro tête ».
//
//  RÈGLE DE FOND : la maison est-elle « 800 € pour personne » (un
//  Leerstand, ce que `verschwendung` sait déjà dire) ou un `je Kopf`
//  indéfini ? C'est une question de SENS — Wilfrid tranche. Ce qui se
//  mesure ici, et qui n'est pas une question, c'est que DEUX fonctions
//  du même fichier répondent différemment à la même question.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kostenJeKopf, unterkunftImpakt, monatsKostenAm, koepfeAm,
  verschwendung } from "../logic.js";

const HAEUSER_VUE = readFileSync(
  new URL("../components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");

const JOUR = "2026-09-02";
// Une maison P-* : quatre places, personne dedans, un contrat ouvert.
const HAUS = { id: "p-r13-leer", name: "P-R13-LEER", plaetze: 4,
  baustelle: "P-R13-BAU", belegungen: [], zahlungen: [] };
const VERTRAG = [{ id: "p-r13-v1", unterkunftId: "p-r13-leer", partner: "P-R13-Vermieter",
  von: "2026-01-01", bis: "", betrag: 800, nebenkosten: 0, status: "Aktiv" }];

describe("R13 · je Kopf sur une maison vide", () => {
  it("LE FAIT MESURÉ — la maison coûte 800 € et n'abrite aucune tête", () => {
    expect(monatsKostenAm(HAUS, VERTRAG, JOUR), "le contrat fait le prix").toBe(800);
    expect(koepfeAm(HAUS, JOUR, []), "personne ne dort ici").toBe(0);
  });

  it("SAIN — l'autre autorité du même fait REFUSE de diviser par zéro", () => {
    const impakt = unterkunftImpakt([HAUS], JOUR, [], VERTRAG);
    expect(impakt.koepfe, "aucune tête").toBe(0);
    expect(impakt.jeKopf, "pas de ratio sans dénominateur").toBeNull();
    expect(impakt.leerKosten, "et la vacance, elle, est chiffrée").toBe(800);
  });

  it("SAIN — le panneau du repérage, lui, dit la phrase juste", () => {
    const f = verschwendung([HAUS], { datum: JOUR, vertraege: VERTRAG, zuordnungen: [] })
      .find((x) => x.typ === "leer");
    expect(f, "une maison qui coûte et n'abrite personne est un `leer`").toBeTruthy();
    expect(f.text).toContain("für niemanden");
    expect(f.text, "et il ne prononce JAMAIS « je Kopf » ici").not.toContain("je Kopf");
  });

  // ---- LE DÉFAUT ----
  it.fails("kostenJeKopf rend le loyer ENTIER quand il n'y a aucune tête", () => {
    // Zéro tête : il n'existe pas de coût par tête. La seule réponse honnête
    // est celle que `unterkunftImpakt` donne déjà — `null`.
    expect(kostenJeKopf(HAUS, JOUR, [], VERTRAG),
      "0 tête ⇒ pas de je Kopf ; aujourd'hui la fonction rend 800").toBeNull();
  });

  it.fails("les deux autorités du même fait se contredisent sur zéro tête", () => {
    const impakt = unterkunftImpakt([HAUS], JOUR, [], VERTRAG);
    expect(kostenJeKopf(HAUS, JOUR, [], VERTRAG),
      "un fait, une réponse — 800 d'un côté, null de l'autre").toBe(impakt.jeKopf);
  });

  // ---- LA CHAÎNE : ce que l'écran en fait ----
  it.fails("KETTE · la carte imprime « je Kopf » sans regarder s'il y a une tête", () => {
    // La ligne de la carte, verbatim au moment de jouer (loi anti-simplification).
    const ligne = (HAEUSER_VUE.match(/.*kostenJeKopf\(.*je Kopf.*/) || [])[0] || "";
    expect(ligne, "la carte appelle bien kostenJeKopf").toContain("kostenJeKopf");
    // Sa SEULE garde est `miete > 0` (l.270) : rien ne parle des têtes.
    const garde = HAEUSER_VUE.slice(Math.max(0, HAEUSER_VUE.indexOf(ligne) - 400),
      HAEUSER_VUE.indexOf(ligne) + ligne.length);
    expect(garde,
      "aucune garde sur le nombre de têtes autour du chip « je Kopf »")
      .toMatch(/koepfe|belegt\s*>|anzeige\.belegt\s*>|bilanz\.tatsaechlich\s*>/);
  });
});
