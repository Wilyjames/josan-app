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
//  indéfini ? C'est une question de SENS — le propriétaire tranche. Ce qui se
//  mesure ici, et qui n'est pas une question, c'est que DEUX fonctions
//  du même fichier répondent différemment à la même question.
//
//  LA RÉPONSE — 02.09.2026, décision de le propriétaire, les 245 : « sans tête, la
//  carte n'affiche pas « je Kopf » : elle affiche le loyer entier avec le
//  mot « Miete » ou un tiret, jamais un ratio sur zéro. » Les deux fonctions
//  gardent donc chacune sa phrase — la facture d'un côté, le ratio indéfini
//  de l'autre — et c'est l'ÉCRAN qui cesse de les confondre.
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

  // ---- CE QUE LE PROPRIÉTAIRE A TRANCHÉ, ET CE QUI EST DONC RÉPARÉ ----
  //  02.09.2026 — décision de le propriétaire, les 245 : « sans tête, la carte
  //  n'affiche pas « je Kopf » : elle affiche le loyer entier avec le mot
  //  « Miete » ou un tiret, jamais un ratio sur zéro. » La question de SENS
  //  posée plus haut est donc répondue, et elle ne l'est PAS en changeant
  //  `kostenJeKopf` : la règle de logic.js l.215-219 (« sans occupant, le
  //  coût par tête vaut le loyer ENTIER : ça coûte, et personne n'y dort »)
  //  reste ce qu'elle est, écrite et verrouillée par
  //  src/__tests__/lauf500.familie05.test.js l.92-94 et
  //  src/__tests__/sollist.f01-komplett.test.js l.336-338. Ce qui est corrigé
  //  est l'ÉCRAN, seul fautif : il collait le mot « je Kopf » derrière ce
  //  montant sans jamais regarder le dénominateur.
  it("SOLL tenu — kostenJeKopf rend le loyer ENTIER quand il n'y a aucune tête", () => {
    // La règle de fond n'est pas touchée : sans occupant, ce n'est pas un
    // ratio qu'on lit, c'est la facture — « ça coûte, et personne n'y dort ».
    expect(kostenJeKopf(HAUS, JOUR, [], VERTRAG),
      "règle documentée : zéro tête ⇒ le loyer entier, jamais une division par zéro").toBe(800);
  });

  it("les deux lectures ne disent PAS la même chose, et c'est réglé", () => {
    // Deux questions distinctes, deux réponses justes : `kostenJeKopf` chiffre
    // ce que la maison coûte, `unterkunftImpakt` refuse un ratio sans
    // dénominateur. L'écran, lui, n'a droit qu'à la seconde phrase quand il
    // n'y a personne — c'est là que la décision du 02.09 s'applique.
    const impakt = unterkunftImpakt([HAUS], JOUR, [], VERTRAG);
    expect(kostenJeKopf(HAUS, JOUR, [], VERTRAG), "la facture, entière").toBe(800);
    expect(impakt.jeKopf, "le ratio, indéfini").toBeNull();
  });

  // ---- LA CHAÎNE : ce que l'écran en fait ----
  it("KETTE · la carte ne dit « je Kopf » qu'après avoir compté les têtes", () => {
    // La ligne de la carte, verbatim au moment de jouer (loi anti-simplification).
    const ligne = (HAEUSER_VUE.match(/.*kostenJeKopf\(.*je Kopf.*/) || [])[0] || "";
    expect(ligne, "la carte appelle bien kostenJeKopf").toContain("kostenJeKopf");
    // Sa SEULE garde était `miete > 0` : rien n'y parlait des têtes. Depuis la
    // décision du 02.09.2026, le chip compte d'abord, et le mot « je Kopf »
    // n'apparaît que derrière ce compte ; sans tête, un tiret.
    const garde = HAEUSER_VUE.slice(Math.max(0, HAEUSER_VUE.indexOf(ligne) - 400),
      HAEUSER_VUE.indexOf(ligne) + ligne.length);
    expect(garde,
      "une garde sur le nombre de têtes entoure le chip « je Kopf »")
      .toMatch(/koepfe|belegt\s*>|anzeige\.belegt\s*>|bilanz\.tatsaechlich\s*>/);
  });
});
