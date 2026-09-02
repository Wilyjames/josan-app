// ============================================================
//  n°267 — LE MOIS MAIGRISSAIT QUAND LES JUSTIFICATIFS RENTRAIENT
//
//  MESURÉ À L'ÉCRAN le 19.08 (chunk `index-BnEeSyBk.js`), profil ⛽ Kraftstoff
//  → « ⛽ Anfragen », panneau §4.3 « PRÉVISION DU MOIS ». Les QUATRE Anfragen
//  de la production sont toutes nées en août 2026 :
//
//    74mhuf0 · abgelehnt      · 14.08 · Vorschlag 6,98 € · freigegeben —
//    74mhuf0 · angenommen     · 14.08 · Vorschlag 6,98 € · freigegeben 6,98 €
//    3r9br6e · beleg_erhalten · 18.08 · Vorschlag 8,62 € · freigegeben 7,00 €
//    3r9br6e · abgelehnt      · 18.08 · Vorschlag 5,76 € · freigegeben —
//
//  L'écran annonçait « 6,98 € bisher diesen Monat » et « 11,39 € hochgerechnet
//  auf den Monat ». Les 7,00 € du 18.08 — de l'argent RÉELLEMENT sorti, dont
//  le Tankbeleg est arrivé — n'étaient nulle part.
//
//  CAUSE — FAMILLE (ii), UNE VALEUR QUE PERSONNE NE RELIT AU BON ENDROIT.
//  `LeitstandAnfragen.jsx` construisait la population sur
//  `a.status === "angenommen"` seul. Or « angenommen » n'est pas l'état de
//  l'argent : c'est une ÉTAPE de la file. Dès que le justificatif rentre,
//  l'Anfrage passe `beleg_erhalten`, puis `abgeschlossen` après la Prüfung —
//  et sortait de la population. Conséquence : plus les Tankbelege rentraient,
//  plus le carburant du mois paraissait petit, et l'`hochgerechnet auf den
//  Monat` rétrécissait avec lui. L'écriture était juste, la LECTURE fausse.
//
//  LA RÈGLE VIENT DU WORTLAUT, PAS DE L'IMPLÉMENTATION. 17.07, verbatim :
//  « chaque afrage accepter doit avoir son tankbeleg. chaque anfrage accepter
//  change dynamiquement le tableau de carburant correspondant » — le Beleg est
//  la SUITE d'une demande acceptée, jamais sa sortie. Et l'application avait
//  déjà nommé cette autorité : `GENEHMIGT_STATUS` (« l'argent est engagé »),
//  que lisent déjà `genehmigteJeSchicht`, `wocheDynamisch`, `besondereFahrten`,
//  `kraftstoffProBaustelle` et les cas de remboursement. On la lit ; on n'écrit
//  pas une quatrième liste (leçon S-078, qui avait déjà coûté un défaut).
//
//  BALAYAGE DE FAMILLE — le motif cherché n'est pas le fichier, c'est
//  « une surface qui TOTALISE de l'argent en filtrant sur un statut de FILE ».
//  Un seul cas dans tout `src/` hors tests (`LeitstandAnfragen.jsx` l. 256) :
//  les autres totaux du module passent déjà par `istGenehmigt`, et les
//  `status === "eingereicht"` restants sont des compteurs de file — ils
//  comptent la file exprès.
//
//  DEUX ÉTAGES :
//    UNIT  — `genehmigteDesMonats` par sa surface exportée : les quatre
//            statuts qui engagent, les deux qui n'engagent pas, le découpage
//            du mois, et le cœur du défaut — une demande qui AVANCE reste.
//    KETTE — les VRAIS modules voisins, dans les DEUX sens :
//            AMONT  la vraie chaîne de production `kraftstoffRepository`
//                   (`einreichen` → `annehmen` → `belegEinreichen` →
//                   `belegPruefen`) relue par `leitstand()`, le modèle de
//                   lecture que l'écran reçoit ;
//            AVAL   le vrai consommateur d'un AUTRE fichier —
//                   `kraftstoffPrognose` de `plausibilitaet.js` — sur
//                   `bisher`, `hochrechnung` et `teuerstes Fahrzeug`.
//
//  Les valeurs attendues viennent du Wortlaut et de la mesure d'écran du
//  19.08 — jamais de l'implémentation mesurée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { genehmigteDesMonats, GENEHMIGT_STATUS, istGenehmigt, periodenKey } from "../logic.js";
import { kraftstoffPrognose } from "../plausibilitaet.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const MOIS = "2026-08";
const nAnfrage = (o = {}) => ({ id: o.id || "a", status: "angenommen",
  createdAt: MOIS + "-14T02:52:47.103Z", betragFreigegeben: 6.98, ...o });

// Le mois de la production, tel que mesuré le 19.08 — l'ordre est celui de
// l'écran (la plus récente d'abord n'est pas garantie : la population ne
// dépend pas de l'ordre).
const PRODUKTION = [
  nAnfrage({ id: "p1", status: "abgelehnt", createdAt: MOIS + "-14T02:46:24.266Z",
    betragVorschlag: 6.98, betragFreigegeben: null, fahrzeugId: "imp-da-ab-1100" }),
  nAnfrage({ id: "p2", status: "angenommen", createdAt: MOIS + "-14T02:52:47.103Z",
    betragVorschlag: 6.98, betragFreigegeben: 6.98, fahrzeugId: "imp-da-ab-1100" }),
  nAnfrage({ id: "p3", status: "beleg_erhalten", createdAt: MOIS + "-18T01:52:28.093Z",
    betragVorschlag: 8.62, betragFreigegeben: 7, fahrzeugId: "imp-da-ab-1100" }),
  nAnfrage({ id: "p4", status: "abgelehnt", createdAt: MOIS + "-18T02:02:35.971Z",
    betragVorschlag: 5.76, betragFreigegeben: null, fahrzeugId: "imp-da-ab-3900" }),
];

// ------------------------------------------------------------
//  UNIT — la population par sa surface exportée
// ------------------------------------------------------------
describe("n°267 UNIT — la population de la prévision du mois", () => {
  it("les QUATRE statuts qui engagent l'argent sont dans le mois", () => {
    const liste = GENEHMIGT_STATUS.map((status, i) =>
      nAnfrage({ id: "g" + i, status }));
    expect(genehmigteDesMonats(liste, MOIS).map((a) => a.status))
      .toEqual(["angenommen", "ausgezahlt", "beleg_erhalten", "abgeschlossen"]);
  });

  it("le REFUS sort — une demande refusée ne coûte rien", () => {
    const liste = [nAnfrage({ id: "ok" }), nAnfrage({ id: "nein", status: "abgelehnt" })];
    expect(genehmigteDesMonats(liste, MOIS).map((a) => a.id)).toEqual(["ok"]);
  });

  it("ce qui ATTEND encore sort — « eingereicht » n'a rien engagé", () => {
    const liste = [nAnfrage({ id: "ok" }), nAnfrage({ id: "wartet", status: "eingereicht" })];
    expect(genehmigteDesMonats(liste, MOIS).map((a) => a.id)).toEqual(["ok"]);
  });

  it("LE CŒUR DU DÉFAUT — une demande qui AVANCE reste dans le mois", () => {
    // Wortlaut 17.07 : « chaque anfrage accepter doit avoir son tankbeleg » —
    // le justificatif est la SUITE de l'acceptation, pas une sortie.
    const chemin = ["angenommen", "beleg_erhalten", "abgeschlossen"];
    for (const status of chemin) {
      const trouve = genehmigteDesMonats([nAnfrage({ id: "x", status })], MOIS);
      expect(trouve.length, `« ${status} » doit rester compté`).toBe(1);
      expect(trouve[0].betragFreigegeben).toBe(6.98);
    }
  });

  // 02.09.2026, agents — la coupe du mois passe désormais par `periodenKey`,
  // la MÊME clé que `berichtAggregat` et que le `monthKey(heute)` de l'écran :
  // elle lit la date LOCALE. Les instants de bord (23h59 UTC) tombaient donc
  // dans le mois suivant à Berlin et faisaient dire au fixture le contraire de
  // ce qu'il voulait dire. On les prend en milieu de journée : la borne
  // mesurée reste « les autres mois restent dehors », sans dépendre du fuseau.
  it("le mois découpe sur le createdAt, et les autres mois restent dehors", () => {
    const liste = [
      nAnfrage({ id: "aout", createdAt: "2026-08-31T12:00:00.000Z" }),
      nAnfrage({ id: "juillet", createdAt: "2026-07-31T12:00:00.000Z" }),
      nAnfrage({ id: "septembre", createdAt: "2026-09-01T12:00:00.000Z" }),
    ];
    expect(genehmigteDesMonats(liste, MOIS).map((a) => a.id)).toEqual(["aout"]);
  });

  it("sans mois, sans liste, sans createdAt : rien, et surtout pas tout", () => {
    expect(genehmigteDesMonats(PRODUKTION, "")).toEqual([]);
    expect(genehmigteDesMonats(undefined, MOIS)).toEqual([]);
    expect(genehmigteDesMonats([null, nAnfrage({ id: "sans", createdAt: null })], MOIS))
      .toEqual([]);
  });

  it("la règle NE SE RÉÉCRIT PAS — même verdict que l'autorité du module", () => {
    // Garde anti-divergence : la population et `istGenehmigt` doivent dire la
    // même chose sur chaque statut connu. Le S-078 a été payé pour ça.
    for (const status of ["eingereicht", "angenommen", "abgelehnt", "ausgezahlt",
      "beleg_erhalten", "abgeschlossen", "inconnu"]) {
      const dedans = genehmigteDesMonats([nAnfrage({ status })], MOIS).length === 1;
      expect(dedans, `statut « ${status} »`).toBe(istGenehmigt(status));
    }
  });
});

// ------------------------------------------------------------
//  KETTE — les vrais voisins, dans les deux sens
// ------------------------------------------------------------
describe("n°267 KETTE — de la chaîne de production jusqu'à la prévision", () => {
  const JOUR = { tagImMonat: 19, tageImMonat: 31 };   // le 19.08.2026, mesuré

  /** AMONT — la VRAIE chaîne : le MA demande, le gestionnaire libère. */
  async function bisAngenommen(betrag, grund) {
    const a = await kraftstoffRepository.einreichen({
      maId: "T14-MA-B", maName: "T14-MA-B", name: "T14-MA-B", schichtId: null,
      besonderheit: true, besonderheitGrund: grund, betrag,
      startAdresse: "Hauptstr. 12, 67059 Ludwigshafen",
      zielAdresse: "Bahnhofstr. 5, 67346 Speyer",
    });
    const r = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: betrag,
      notiz: "P-N267 freigegeben", bearbeiter: "Kraftstoff-Manager",
    });
    return { anfrageId: a.id, transaktionId: r.transaktionId };
  }

  /** Ce que l'ÉCRAN reçoit, puis ce qu'il totalise. */
  async function monatDerScreen() {
    const lt = await kraftstoffRepository.leitstand();
    // 02.09.2026, agents — l'écran envoie un `monthKey(heute)` LOCAL
    // (lib/dates.js l. 128) ; la clé du mois se demande donc à `periodenKey`,
    // et non plus au texte de l'horodatage (qui, lui, est en UTC).
    const monat = periodenKey(lt.anfragen[0].createdAt, "monat");
    return genehmigteDesMonats(lt.anfragen, monat);
  }

  it("le justificatif qui rentre ne fait PAS maigrir le mois", async () => {
    const { anfrageId, transaktionId } = await bisAngenommen(7, "P-N267 Tankfuellung");

    const angenommen = await monatDerScreen();
    expect(angenommen.map((a) => a.id)).toEqual([anfrageId]);
    expect(kraftstoffPrognose(angenommen, JOUR).bisher).toBe(7);

    // le MA dépose son ticket : `beleg_erhalten`
    const { beleg } = await kraftstoffRepository.belegEinreichen({
      maId: "T14-MA-B", transaktionId, dateiId: "P-N267-ticket.pdf", belegBetrag: 7,
    });
    const mitBeleg = await monatDerScreen();
    expect(mitBeleg.map((a) => a.status)).toEqual(["beleg_erhalten"]);
    expect(kraftstoffPrognose(mitBeleg, JOUR).bisher,
      "7,00 € sont sortis — le ticket qui arrive ne les fait pas rentrer").toBe(7);

    // le gestionnaire tranche : `abgeschlossen`
    await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 7, bearbeiter: "Kraftstoff-Manager",
    });
    const abgeschlossen = await monatDerScreen();
    expect(abgeschlossen.map((a) => a.status)).toEqual(["abgeschlossen"]);
    expect(kraftstoffPrognose(abgeschlossen, JOUR).bisher,
      "une demande close reste une dépense du mois").toBe(7);
  });

  it("le REFUS, lui, ne coûte rien au mois — la contre-épreuve", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: "T4-MA-STORNO", maName: "T4-MA-STORNO", name: "T4-MA-STORNO",
      schichtId: null, besonderheit: true, besonderheitGrund: "P-N267 Ablehnung",
      betrag: 6.98, startAdresse: "Hauptstr. 12, 67059 Ludwigshafen",
      zielAdresse: "Bahnhofstr. 5, 67346 Speyer",
    });
    await kraftstoffRepository.ablehnen({
      anfrageId: a.id, grund: "P-N267 nicht beauftragt", bearbeiter: "Kraftstoff-Manager",
    });
    const monat = await monatDerScreen();
    expect(monat).toEqual([]);
    expect(kraftstoffPrognose(monat, JOUR).bisher).toBe(0);
  });

  it("AVAL — le mois de la production, tel qu'il doit s'afficher", () => {
    // 6,98 € (angenommen) + 7,00 € (beleg_erhalten) ; les deux refusées dehors.
    const monat = genehmigteDesMonats(PRODUKTION, MOIS);
    expect(monat.map((a) => a.id)).toEqual(["p2", "p3"]);

    const p = kraftstoffPrognose(monat, JOUR);
    expect(p.bisher, "6,98 + 7,00").toBe(13.98);
    expect(p.hochrechnung, "13,98 € en 19 jours sur 31").toBe(22.81);
    // les deux véhicules : seul celui des demandes engagées apparaît, et il
    // porte la somme des DEUX — le 3900 n'a que du refusé.
    expect(p.teuersteFahrzeuge).toEqual([{ name: "imp-da-ab-1100", betrag: 13.98 }]);
    // aucune Fahrgemeinschaft possible : deux jours différents.
    expect(p.fgPotenzial).toBe(0);
    expect(p.art).toBe("geschaetzt");
  });

  it("AVAL — l'ancienne lecture était bien plus PETITE que la dépense", () => {
    // Ce que l'écran disait le 19.08 (`status === "angenommen"` seul) …
    const ancienne = PRODUKTION.filter((a) => a.status === "angenommen");
    expect(kraftstoffPrognose(ancienne, JOUR).bisher).toBe(6.98);
    expect(kraftstoffPrognose(ancienne, JOUR).hochrechnung).toBe(11.39);
    // … et ce qui était réellement engagé : 7,00 € de plus.
    const juste = kraftstoffPrognose(genehmigteDesMonats(PRODUKTION, MOIS), JOUR);
    expect(juste.bisher - 6.98).toBeCloseTo(7, 2);
  });

  it("et surtout PAS tout : les refusées ne rejoignent jamais le total", () => {
    const tout = kraftstoffPrognose(PRODUKTION, JOUR);
    expect(tout.bisher, "6,98 + 6,98 + 7,00 + 5,76 — ce qu'il ne faut PAS afficher")
      .toBe(26.72);
    expect(kraftstoffPrognose(genehmigteDesMonats(PRODUKTION, MOIS), JOUR).bisher)
      .toBe(13.98);
  });
});
