// ============================================================
//  18.08 · DÉFAUT n°254 — LA COLONNE 🏠 DE L'EINSATZTABELLE LISAIT ENCORE
//  L'ANCIENNE SOURCE.
//
//  MESURÉ À L'ÉCRAN (production, chunk index-BzHGVGly.js), sans rien écrire —
//  Wochenplan KW 34, Kasten P-TEST17-STORNO du Donnerstag 20.08, les DEUX
//  hommes (T4-MA-STORNO, T14-MA-B) portaient dans le `title` de leur select :
//
//      🏠 P-TEST51-TEILBELEGT · Marktplatz 1, 67059 Ludwigshafen
//         · Zeitraum: 2026-08-01 – 2026-12-31 · Baustelle: T12-D-APRES
//         · Vertragsende: 2026-12-31
//         · ⚠ Unterkunft gehört zu einer anderen Baustelle
//
//  Ce « 2026-12-31 » sort du champ de la FICHE (`u.vertragsEnde`). Le n°253 a
//  tranché la veille que ce champ n'est plus qu'un REPLI : le Vertrag fait foi.
//  La colonne 🏠 était le DERNIER lecteur du champ nu dans toute l'application
//  (balayage : `grep vertragsEnde src/` hors module et hors tests → ces trois
//  lignes seulement, App.jsx l. 3575/3576/3581).
//
//  FAMILLE (ii) — une valeur que ce consommateur ne lit pas : `v.bis` de la
//  collection était écrit par l'écran Verträge, lu par le module entier depuis
//  le n°253, et ignoré par la seule colonne que l'Einsatzplaner a sous les yeux
//  quand il loge un homme.
//
//  CE QUE ÇA COÛTE, DANS LES DEUX SENS :
//    · faux positif  — une maison dont la fiche porte un vieux terme et dont le
//      contrat court encore serait annoncée « ⚠ Vertrag abgelaufen » ;
//    · faux négatif  — une maison dont le contrat est fini mais dont la fiche
//      dit 2027 se tait, et l'homme est logé sous un contrat qui n'existe plus.
//  Le second est le grave : le Wortlaut 06.08.2026 demande mot pour mot
//  « on doit savoir l impact des unterkunft pris , SI C EST ABGELAUFEN ».
//
//  DÉCISION : la colonne passe par l'autorité unique. L'arithmétique du terme
//  (« abgelaufen » / « endet in N Tagen ») devient elle-même commune —
//  `vertragsHinweis` — pour qu'un consommateur ne puisse plus répondre autre
//  chose que les autres sur le même jour. MOTIF (ordre 2) : c'est la
//  convention que l'application s'est déjà donnée au n°100 (le montant) puis
//  au n°253 (la période) ; la troisième moitié de la même décision.
//
//  ATTENDUS : dérivés du Wortlaut (45bis « la colonne 🏠 dit TOUT » ; 06.08
//  « si c'est abgelaufen ») et de la règle écrite au n°253 — jamais recopiés de
//  l'implémentation.
// ============================================================
import { describe, it, expect } from "vitest";
import { vertragsHinweis, vertragsEndeAm, maUnterkunftAm,
  unterkunftImpakt, verschwendung, VERTRAG_WARNUNG_TAGE } from "../logic.js";
// KETTE — le vrai module voisin : ce que la colonne annonce comme fini doit
// cesser de coûter chez le Statistiker. Rien n'est simulé.
import { kostenAusUnterkunft } from "../../statistik/sammler.js";

const HEUTE = "2026-08-18";

// La maison telle que l'écran l'a montrée ce matin : sa FICHE dit 2026-12-31.
const HAUS = { id: "u51", name: "P-TEST51-TEILBELEGT",
  adresse: "Marktplatz 1, 67059 Ludwigshafen", baustelle: "T12-D-APRES",
  plaetze: 4, kostenMonat: 1000, status: "Aktiv",
  vertragsBeginn: "2026-08-01", vertragsEnde: "2026-12-31",
  belegungen: [{ maId: "t4", name: "T4-MA-STORNO", von: "2026-08-01", bis: "2026-12-31" },
    { maId: "t14b", name: "T14-MA-B", von: "2026-08-01", bis: "2026-12-31" }] };

// Un contrat RÉEL qui contredit la fiche : il est déjà fini le 18.08.
const VERTRAG_FINI = [{ id: "v254a", unterkunftId: "u51", partner: "P-N254-VERMIETER",
  von: "2026-06-01", bis: "2026-07-31", betrag: 1, nebenkosten: 0, status: "Aktiv" }];

// Un contrat qui court encore, mais qui tombe dans la fenêtre d'alerte.
const VERTRAG_NAH = [{ id: "v254b", unterkunftId: "u51", partner: "P-N254-VERMIETER",
  von: "2026-08-01", bis: "2026-09-15", betrag: 1, nebenkosten: 0, status: "Aktiv" }];

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : la règle par la surface exportée du module.
// ════════════════════════════════════════════════════════════
describe("n°254 · UNIT — le terme annoncé par la colonne 🏠", () => {
  it("① LE FAUX NÉGATIF : contrat fini, fiche à 2026-12-31 → la colonne doit dire ABGELAUFEN", () => {
    const vh = vertragsHinweis(HAUS, VERTRAG_FINI, HEUTE);
    expect(vh.ende, "le bis du contrat, pas le 2026-12-31 de la fiche").toBe("2026-07-31");
    expect(vh.quelle).toBe("vertrag");
    expect(vh.art, "Wortlaut 06.08 : « on doit savoir … si c est abgelaufen »").toBe("abgelaufen");
    expect(vh.tage).toBeLessThan(0);
  });

  it("② LE FAUX POSITIF : fiche périmée, contrat vivant → la colonne se TAIT", () => {
    const ficheVieille = { ...HAUS, vertragsEnde: "2026-01-31" };
    const vivant = [{ ...VERTRAG_NAH[0], bis: "2027-12-31" }];
    const vh = vertragsHinweis(ficheVieille, vivant, HEUTE);
    expect(vh.ende).toBe("2027-12-31");
    expect(vh.art, "aucune alerte sur un engagement qui court").toBeNull();
  });

  it("③ l'échéance proche se compte en JOURS, et le compte est juste", () => {
    const vh = vertragsHinweis(HAUS, VERTRAG_NAH, HEUTE);
    expect(vh.ende).toBe("2026-09-15");
    expect(vh.art).toBe("endet_bald");
    expect(vh.tage, "du 18.08 au 15.09 il y a 28 jours").toBe(28);
  });

  it("④ SANS contrat, la fiche reste lue — aucune base ancienne ne perd son terme", () => {
    const vh = vertragsHinweis(HAUS, [], HEUTE);
    expect(vh.ende, "l'état A mesuré à l'écran ce matin").toBe("2026-12-31");
    expect(vh.quelle).toBe("fiche");
    expect(vh.art, "135 jours > 60 : rien à signaler").toBeNull();
    expect(vh.tage).toBe(135);
  });

  it("⑤ sans terme du tout — ni contrat, ni fiche — la colonne n'invente rien", () => {
    const sansTerme = { ...HAUS, vertragsEnde: "" };
    const vh = vertragsHinweis(sansTerme, [], HEUTE);
    expect(vh.ende).toBeNull();
    expect(vh.art).toBeNull();
    expect(vh.tage).toBeNull();
  });

  it("⑥ les BORNES exactes : le jour même n'est pas encore abgelaufen, la veille l'est", () => {
    const bis = (d) => [{ ...VERTRAG_NAH[0], bis: d }];
    expect(vertragsHinweis(HAUS, bis(HEUTE), HEUTE).art).toBe("endet_bald");
    expect(vertragsHinweis(HAUS, bis(HEUTE), HEUTE).tage).toBe(0);
    expect(vertragsHinweis(HAUS, bis("2026-08-17"), HEUTE).art).toBe("abgelaufen");
  });

  it("⑦ la fenêtre d'alerte est CELLE DU MODULE, pas un seuil réinventé", () => {
    expect(VERTRAG_WARNUNG_TAGE).toBe(60);
    // dernier jour dedans / premier jour dehors
    const dans = [{ ...VERTRAG_NAH[0], bis: "2026-10-17" }];   // 18.08 + 60
    const dehors = [{ ...VERTRAG_NAH[0], bis: "2026-10-18" }]; // 18.08 + 61
    expect(vertragsHinweis(HAUS, dans, HEUTE).tage).toBe(60);
    expect(vertragsHinweis(HAUS, dans, HEUTE).art).toBe("endet_bald");
    expect(vertragsHinweis(HAUS, dehors, HEUTE).art).toBeNull();
  });

  it("⑧ un contrat BEENDET ne fait plus foi — la fiche reprend la parole", () => {
    const beendet = [{ ...VERTRAG_FINI[0], status: "Beendet" }];
    const vh = vertragsHinweis(HAUS, beendet, HEUTE);
    expect(vh.quelle).toBe("fiche");
    expect(vh.ende).toBe("2026-12-31");
  });

  it("⑨ le contrat d'UNE AUTRE maison ne déborde jamais sur celle-ci", () => {
    const ailleurs = [{ ...VERTRAG_FINI[0], unterkunftId: "u-autre" }];
    expect(vertragsHinweis(HAUS, ailleurs, HEUTE).quelle).toBe("fiche");
    expect(vertragsHinweis(HAUS, ailleurs, HEUTE).ende).toBe("2026-12-31");
  });

  it("⑩ `vertragsHinweis` ne s'écarte JAMAIS de `vertragsEndeAm` — une seule autorité", () => {
    for (const v of [[], VERTRAG_FINI, VERTRAG_NAH]) {
      expect(vertragsHinweis(HAUS, v, HEUTE).ende).toBe(vertragsEndeAm(HAUS, v, HEUTE).ende);
      expect(vertragsHinweis(HAUS, v, HEUTE).quelle).toBe(vertragsEndeAm(HAUS, v, HEUTE).quelle);
    }
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : les modules VOISINS RÉELS, dans les deux sens.
//  amont  : le plan → `maUnterkunftAm` → l'objet que la colonne affiche ;
//  aval   : le même fait chez `unterkunftImpakt` (Übersicht), chez
//           `verschwendung` (panneau d'optimisation) et jusqu'à l'argent du
//           Statistiker. Rien n'est simulé.
// ════════════════════════════════════════════════════════════
describe("n°254 · KETTE — la colonne 🏠 et ceux qui disent le même fait", () => {
  it("AMONT — le chemin RÉEL du plan : maUnterkunftAm → la maison → son terme", () => {
    // Exactement ce que fait la colonne : le nom du Mitarbeiter du jour.
    const uh = maUnterkunftAm([HAUS], "T4-MA-STORNO", "2026-08-20");
    expect(uh, "l'homme du Kasten du Do 20.08 dort bien là").toBeTruthy();
    expect(uh.unterkunft.name).toBe("P-TEST51-TEILBELEGT");
    // et c'est CET objet-là qui part au calcul du terme
    const vh = vertragsHinweis(uh.unterkunft, VERTRAG_FINI, HEUTE);
    expect(vh.art).toBe("abgelaufen");
    expect(vh.ende).toBe("2026-07-31");
  });

  it("AVAL ① — ce que la colonne annonce ABGELAUFEN, l'Übersicht le liste abgelaufen", () => {
    const imp = unterkunftImpakt([HAUS], HEUTE, null, VERTRAG_FINI);
    expect(imp.abgelaufen.map((x) => x.name)).toContain("P-TEST51-TEILBELEGT");
    expect(imp.abgelaufen[0].ende).toBe(vertragsHinweis(HAUS, VERTRAG_FINI, HEUTE).ende);
    expect(imp.auslaufend.map((x) => x.name)).not.toContain("P-TEST51-TEILBELEGT");
  });

  it("AVAL ② — et l'échéance PROCHE se dit avec le même nombre de jours des deux côtés", () => {
    const vh = vertragsHinweis(HAUS, VERTRAG_NAH, HEUTE);
    const imp = unterkunftImpakt([HAUS], HEUTE, null, VERTRAG_NAH);
    const ligne = imp.auslaufend.find((x) => x.id === "u51");
    expect(ligne, "l'Übersicht voit la même échéance").toBeTruthy();
    expect(ligne.tage, "28 jours dans la colonne = 28 jours dans l'Übersicht").toBe(vh.tage);
    expect(imp.abgelaufen).toHaveLength(0);
  });

  it("AVAL ③ — INVARIANT STATUS : jamais abgelaufen ici et intact là, sur 5 termes différents", () => {
    for (const bis of ["2026-06-30", "2026-08-17", "2026-08-18", "2026-09-15", "2027-12-31"]) {
      const v = [{ ...VERTRAG_NAH[0], bis }];
      const vh = vertragsHinweis(HAUS, v, HEUTE);
      const imp = unterkunftImpakt([HAUS], HEUTE, null, v);
      const finiLaBas = imp.abgelaufen.some((x) => x.id === "u51");
      expect(finiLaBas, `terme ${bis} : les deux écrans doivent trancher pareil`)
        .toBe(vh.art === "abgelaufen");
    }
  });

  it("AVAL ④ — `verschwendung` ne répète PAS l'échéance quand le contrat parle (n°253)", () => {
    const f = verschwendung([HAUS], { datum: HEUTE, vertraege: VERTRAG_NAH });
    expect(f.filter((x) => x.typ === "vertrag_endet"),
      "sinon le même contrat s'annonce deux fois dans le même panneau").toHaveLength(0);
    // …mais la voix des maisons SANS contrat reste entière
    const sansContrat = { ...HAUS, vertragsEnde: "2026-09-15" };
    const f2 = verschwendung([sansContrat], { datum: HEUTE, vertraege: [] });
    const dit = f2.find((x) => x.typ === "vertrag_endet");
    expect(dit, "la fiche garde la parole quand rien d'autre ne parle").toBeTruthy();
    expect(dit.tage).toBe(vertragsHinweis(sansContrat, [], HEUTE).tage);
  });

  it("AVAL ⑤ — MONEY : le terme que la colonne annonce est celui où le loyer s'arrête", () => {
    const kosten = kostenAusUnterkunft({ unterkuenfte: [HAUS] },
      { bisMonat: "2026-09", unterkunftVertraege: VERTRAG_FINI });
    const dits = [...new Set(kosten.map((k) => String(k.datum).slice(0, 7)))].sort();
    const fin = vertragsHinweis(HAUS, VERTRAG_FINI, HEUTE).ende.slice(0, 7);
    expect(fin).toBe("2026-07");
    // aucun mois facturé APRÈS le terme que la colonne affiche
    expect(dits.filter((m) => m > fin), "un loyer après la fin du contrat").toEqual([]);
    // et les mois de l'engagement sont bien payés — le terme ne mange rien
    expect(dits, "juin et juillet, les deux mois du contrat").toEqual(["2026-06", "2026-07"]);
  });
});
