// ============================================================
//  18.08 · DÉFAUT n°253 — LE CONTRAT D'UNE UNTERKUNFT AVAIT DEUX AUTORITÉS.
//
//  MESURÉ À L'ÉCRAN (production, chunk index-C3RR-e-o.js), sans rien écrire :
//
//      VERTRÄGE: FRIST IM BLICK          0
//      …quinze centimètres plus bas…
//      VERTRAG ENDET  P-TEST51-FRIST-NAH: Vertrag endet in 28 Tagen (2026-09-15)
//      …et l'onglet 📄…
//      VERTRÄGE (0)   « Noch kein Vertrag hinterlegt. »
//      …pendant que les QUATRE fiches portent « 📄 Vertrag <von> → <bis> ».
//
//  Puis un contrat RÉEL créé par l'écran sur P-TEST49 (2026-08-18 → 2026-09-30,
//  1,00 €). La même carte affichait alors :
//
//      1,00 €/MONAT · 1,00 € JE KOPF        ← venu du CONTRAT
//      📄 Vertrag 2027-02-01 → 2027-03-31   ← venu de la FICHE
//
//  Un loyer et une période qui ne parlent pas du même engagement, sur la même
//  carte. Le KPI comptait `1`, le panneau imprimait DEUX « Vertrag endet ».
//
//  FAMILLE (ii) — une valeur que personne ne lit : `v.bis` de la collection
//  était écrit par l'écran, lu par le seul KPI, et ignoré par tout ce qui
//  compte l'argent (`monatsKostenAm`, `monateVon` donc le Soll de chaque mois,
//  `unterkunftImpakt`, `verschwendung`, et jusqu'au Statistiker).
//
//  DÉCISION : un fait, une autorité — le Vertrag fait foi, `u.vertragsEnde`
//  devient le repli legacy, exactement comme `u.kostenMonat` depuis le n°100.
//  MOTIF (ordre 2, convention déjà tranchée par l'application) : l'onglet 📄
//  déclare lui-même que le contrat « macht das Soll des Monats », et
//  `repository.planErzeugen` fabriquait DÉJÀ un proxy `{vertragsEnde: v.bis}`
//  pour faire lire le contrat à `monateVon`.
//
//  ATTENDUS : dérivés du Wortlaut (Konzept Unterkunft 07.08 — « une
//  Unterkunft → … → une période → un coût ») et de la règle déjà écrite au
//  n°100, jamais recopiés de l'implémentation.
// ============================================================
import { describe, it, expect } from "vitest";
import { vertragsEndeAm, vertragsZeitraum, monatsKostenAm, monateVon, zahlungsStand,
  unterkunftImpakt, verschwendung } from "../logic.js";
// KETTE — le vrai module voisin, celui vers qui les loyers montent
// (« die Mieten steigen automatisch zu den Kosten des Statistikers auf »).
import { kostenAusUnterkunft } from "../../statistik/sammler.js";

const HEUTE = "2026-08-18";

// La maison telle que l'écran l'a montrée : sa FICHE dit 2027, son CONTRAT
// dit 2026. C'est exactement le cas joué en production.
const HAUS = { id: "u49", name: "P-TEST49-Unterkunft", plaetze: 4, kostenMonat: 0,
  status: "Aktiv", vertragsBeginn: "2027-02-01", vertragsEnde: "2027-03-31" };

const VERTRAG = [{ id: "v253", unterkunftId: "u49", partner: "P-N253-VERMIETER",
  von: "2026-08-01", bis: "2026-09-30", betrag: 1, nebenkosten: 0, status: "Aktiv" }];

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : la règle du module par sa surface exportée.
// ════════════════════════════════════════════════════════════
describe("n°253 · UNIT — le terme du contrat a UNE autorité", () => {
  it("① le contrat fait foi, et il se NOMME comme tel", () => {
    const t = vertragsEndeAm(HAUS, VERTRAG, HEUTE);
    expect(t.ende, "le bis du contrat, pas le 2027 de la fiche").toBe("2026-09-30");
    expect(t.quelle).toBe("vertrag");
  });

  it("② sans contrat, la fiche reste lue — aucune base ancienne ne perd son terme", () => {
    const t = vertragsEndeAm(HAUS, [], HEUTE);
    expect(t.ende).toBe("2027-03-31");
    expect(t.quelle).toBe("fiche");
  });

  it("③ « bis » vide = OFFEN : un contrat sans terme n'en invente pas un", () => {
    const offen = [{ ...VERTRAG[0], bis: "" }];
    const t = vertragsEndeAm(HAUS, offen, HEUTE);
    expect(t.ende, "l'écran écrit « bis (leer = offen) » — on l'honore").toBe(null);
    expect(t.quelle).toBe("vertrag");
  });

  it("④ un contrat BEENDET ne dicte plus le terme — la fiche reprend la parole", () => {
    const fini = [{ ...VERTRAG[0], status: "Beendet" }];
    expect(vertragsEndeAm(HAUS, fini, HEUTE)).toEqual({ ende: "2027-03-31", quelle: "fiche" });
  });

  it("④bis la PÉRIODE affichée est celle du contrat, pas celle de la fiche", () => {
    // Le re-jeu en production a montré que corriger les calculs ne suffit
    // pas : la puce « 📄 Vertrag » de la carte recopiait encore la fiche,
    // sous un loyer venu du contrat. Une carte qui affiche le prix d'un
    // engagement et la période d'un autre trompe son lecteur.
    expect(vertragsZeitraum(HAUS, VERTRAG, HEUTE))
      .toEqual({ von: "2026-08-01", bis: "2026-09-30", quelle: "vertrag" });
    expect(vertragsZeitraum(HAUS, [], HEUTE),
      "sans contrat : la fiche, inchangée")
      .toEqual({ von: "2027-02-01", bis: "2027-03-31", quelle: "fiche" });
    // …et « bis » vide reste « offen » côté affichage aussi.
    expect(vertragsZeitraum(HAUS, [{ ...VERTRAG[0], bis: "" }], HEUTE).bis).toBe(null);
  });

  it("⑤ deux contrats : celui qui COUVRE le jour l'emporte", () => {
    const deux = [{ ...VERTRAG[0], id: "vieux", von: "2025-01-01", bis: "2025-12-31" },
      VERTRAG[0]];
    expect(vertragsEndeAm(HAUS, deux, HEUTE).ende).toBe("2026-09-30");
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1b — les CONSOMMATEURS suivent l'autorité (le cas du défaut).
// ════════════════════════════════════════════════════════════
describe("n°253 · UNIT — ce qui compte l'argent suit le contrat", () => {
  it("⑥ le mois qui suit le terme du CONTRAT ne coûte plus rien", () => {
    // Après le 30.09 le contrat est fini. La fiche dirait « jusqu'en 2027-03 »
    // et laisserait courir le loyer legacy : c'est le défaut.
    // `vertragsBeginn` ramené à 2026 : sinon le n°150 (« une miete avant le
    // contrat ») rend 0 avant même qu'on parle du terme, et la mesure ne
    // prouverait rien de ce qu'elle prétend prouver.
    const legacy = { ...HAUS, kostenMonat: 800, vertragsBeginn: "2026-08-01" };
    expect(monatsKostenAm(legacy, VERTRAG, "2026-08-18"), "sous contrat : 1 €").toBe(1);
    expect(monatsKostenAm(legacy, VERTRAG, "2026-10-15"),
      "contrat terminé le 30.09 — plus rien n'est dû").toBe(0);
    expect(monatsKostenAm(legacy, [], "2026-10-15"),
      "sans contrat, la fiche (2027-03-31) laisse courir le legacy").toBe(800);
  });

  it("⑦ les mois de vie s'arrêtent au terme du CONTRAT", () => {
    const bewohnt = { ...HAUS, vertragsBeginn: "2026-08-01" };
    expect(monateVon(bewohnt, "2026-12", VERTRAG),
      "le contrat s'arrête au 30.09 : pas d'octobre").toEqual(["2026-08", "2026-09"]);
    expect(monateVon(bewohnt, "2026-12"),
      "sans contrat : la fiche va jusqu'en 2027, donc jusqu'à bisMonat")
      .toEqual(["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]);
  });

  it("⑧ le Soll réclamé mois par mois s'arrête avec le contrat", () => {
    const bewohnt = { ...HAUS, vertragsBeginn: "2026-08-01" };
    const stand = zahlungsStand(bewohnt, "2026-12", [], VERTRAG);
    expect(stand.zeilen.map((z) => z.monat)).toEqual(["2026-08", "2026-09"]);
    expect(stand.summeOffen, "deux mois à 1 € — et pas cinq").toBe(2);
  });

  it("⑨ l'Impakt signale l'échéance du CONTRAT (43 jours), pas celle de la fiche", () => {
    const i = unterkunftImpakt([HAUS], HEUTE, null, VERTRAG);
    expect(i.auslaufend).toHaveLength(1);
    expect(i.auslaufend[0].tage, "18.08 → 30.09").toBe(43);
    expect(i.abgelaufen, "il court encore").toHaveLength(0);
    // …et la fiche seule ne voit rien : 2027-03-31 est à plus de 60 jours.
    expect(unterkunftImpakt([HAUS], HEUTE, null, []).auslaufend).toHaveLength(0);
  });

  it("⑩ un contrat EXPIRÉ rend la maison « abgelaufen » — la fiche le cachait", () => {
    const i = unterkunftImpakt([HAUS], "2026-11-01", null, VERTRAG);
    expect(i.abgelaufen).toHaveLength(1);
    expect(i.abgelaufen[0].ende).toBe("2026-09-30");
  });

  it("⑪ le panneau ne dit PAS deux fois la même échéance", () => {
    // Quand la collection répond, `vertragsAlarm` (Übersicht) l'annonce déjà.
    const avec = verschwendung([HAUS], { datum: HEUTE, vertraege: VERTRAG });
    expect(avec.some((f) => f.typ === "vertrag_endet"),
      "cédé à vertragsAlarm — sinon doublon dans le même panneau").toBe(false);
    // Sans contrat saisi, ce bloc reste la SEULE voix : il doit parler.
    const fiche = { ...HAUS, vertragsEnde: "2026-09-15", kostenMonat: 500 };
    const sans = verschwendung([fiche], { datum: HEUTE, vertraege: [] })
      .find((f) => f.typ === "vertrag_endet");
    expect(sans, "une maison sans contrat garde son avertissement").toBeTruthy();
    expect(sans.tage, "18.08 → 15.09").toBe(28);
    expect(sans.text).toContain("Vertrag endet in 28 Tagen (15.09.2026)");   // 04.11.2026 · AUD-D12-005 : la date s'affiche TT.MM.JJJJ (PROMPT §5.3)
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : le module VOISIN RÉEL, dans les deux sens.
//  Rien n'est simulé : `statistik/sammler.js` est le vrai consommateur.
// ════════════════════════════════════════════════════════════
describe("n°253 · KETTE — unterkunft → statistik, et retour", () => {
  const bewohnt = { ...HAUS, vertragsBeginn: "2026-08-01" };

  // Le collecteur date ses positions par `datum` (« YYYY-MM-01 »), pas par
  // un champ `monat` : c'est SA forme, on la lit telle qu'elle est.
  const monateVonKosten = (kosten) =>
    [...new Set(kosten.map((k) => String(k.datum).slice(0, 7)))].sort();

  it("⑫ AVAL : le Statistiker ne facture plus les mois d'après le contrat", () => {
    const kosten = kostenAusUnterkunft({ unterkuenfte: [bewohnt] },
      { bisMonat: "2026-12", unterkunftVertraege: VERTRAG });
    expect(monateVonKosten(kosten),
      "le contrat s'arrête au 30.09 : octobre à décembre n'existent pas").toEqual(["2026-08", "2026-09"]);
    for (const k of kosten) expect(k.betrag).toBe(1);
  });

  it("⑬ AVAL : la borne vient bien du contrat, pas de la fiche", () => {
    // Même maison, contrat RACCOURCI d'un mois : le Statistiker doit suivre.
    const kurz = [{ ...VERTRAG[0], bis: "2026-08-31" }];
    const kosten = kostenAusUnterkunft({ unterkuenfte: [bewohnt] },
      { bisMonat: "2026-12", unterkunftVertraege: kurz });
    expect(monateVonKosten(kosten)).toEqual(["2026-08"]);
  });

  it("⑭ AMONT : ce que la logique Unterkunft réclame, le Statistiker le chiffre pareil", () => {
    // La charnière, prouvée aux DEUX bouts avec la MÊME valeur citée.
    const stand = zahlungsStand(bewohnt, "2026-12", [], VERTRAG);
    const kosten = kostenAusUnterkunft({ unterkuenfte: [bewohnt] },
      { bisMonat: "2026-12", unterkunftVertraege: VERTRAG });
    const somme = kosten.reduce((s, k) => s + k.betrag, 0);
    expect(stand.summeOffen, "amont : 2 mois × 1 €").toBe(2);
    expect(somme, "aval : la MÊME somme, au centime").toBe(stand.summeOffen);
  });

  it("⑭bis une dette ne s'efface pas parce qu'on la regarde plus tard", () => {
    // Le sondage unique au 15 du DERNIER mois rendait 0 € dès que le contrat
    // était fini — et les mois réellement dus disparaissaient de l'écran.
    const stand = zahlungsStand(bewohnt, "2027-06", [], VERTRAG);
    expect(stand.zeilen.map((z) => z.monat),
      "regardé en juin 2027, août et septembre 2026 sont toujours dus")
      .toEqual(["2026-08", "2026-09"]);
    expect(stand.summeOffen).toBe(2);
  });

  it("⑮ AMONT : sans contrat, les deux bouts retombent ensemble sur la fiche", () => {
    // Le repli legacy doit rester SYMÉTRIQUE — sinon on déplace le défaut.
    const legacy = { ...bewohnt, kostenMonat: 800, vertragsEnde: "2026-10-31" };
    const stand = zahlungsStand(legacy, "2026-12", [], []);
    const kosten = kostenAusUnterkunft({ unterkuenfte: [legacy] }, { bisMonat: "2026-12" });
    expect(stand.zeilen.map((z) => z.monat)).toEqual(["2026-08", "2026-09", "2026-10"]);
    expect(monateVonKosten(kosten)).toEqual(["2026-08", "2026-09", "2026-10"]);
    expect(kosten.reduce((s, k) => s + k.betrag, 0)).toBe(stand.summeOffen);
  });
});
