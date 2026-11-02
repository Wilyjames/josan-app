// ============================================================
//  06.09.2026 · DÉCISIONS 33 ET 34 — LE COÛT CORRIGÉ VA AU MOIS DU CONTRÔLE,
//  ET LE CHANTIER PORTE LE NET, UNE SEULE FOIS.
//
//  DÉCISION 33 — « Beleg carburant contrôlé après la clôture du mois de
//  l'Anfrage (LNS-009) : le coût corrigé va au mois du contrôle. Un mois clos
//  ne bouge jamais ; la position du mois clos garde l'avance, la différence
//  contrôlée se date du jour de la Prüfung. »
//  DÉCISION 34 — « Coût carburant du chantier — brut ou net du remboursement de
//  l'homme (S11) : NET. Le chantier porte l'argent réellement sorti ; la
//  Belegdifferenz remboursée par l'homme diminue le coût du chantier, celle
//  proposée au Lohn aussi une fois retenue. »
//  (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, décisions 33 et 34.)
//
//  CE QUE LA RÉPARATION DU 05.09 AU SOIR AVAIT LAISSÉ. `kostenAusKraftstoff`
//  faisait descendre le montant CONTRÔLÉ à la place de l'avance — sur la MÊME
//  position, donc à la MÊME date, celle de l'Anfrage. Le bon total, au mauvais
//  mois : un Tankbeleg de septembre contrôlé le 03 octobre réécrivait septembre.
//  Or septembre est photographié (`monatsWache`, « ce montant est payé et il
//  reste ») : la rentabilité d'un mois clos se remettait à bouger à la lecture,
//  exactement le défaut que la décision 3 a fermé côté règles de Zuschlag.
//
//  CE QUE CE BANC TIENT :
//   ① deux mouvements, deux jours — l'avance à sa date, la Belegdifferenz au
//     jour de la Prüfung, nommée, dans sa propre position ;
//   ② au centime — la somme des deux est, exactement, le montant contrôlé
//     d'avant ; le chantier ne perd ni ne gagne un cent au changement ;
//   ③ le mois de l'Anfrage ne bouge JAMAIS, quelle que soit la date du
//     contrôle — c'est la phrase même de la décision 33 ;
//   ④ le NET, et une seule fois : l'écart n'est retranché qu'une fois, quel
//     que soit le chemin par lequel l'homme le rend (Rückzahlung au comptant ou
//     retenue de paie) — les deux chemins sont un seul euro, et le module
//     kraftstoff s'en garde déjà expressément.
//
//  À BLANC : logique pure, horloge PILOTÉE (les dates sont écrites dans la
//  matière, aucune lecture de `new Date()`), aucun magasin, aucun réseau,
//  aucun écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { kostenAusKraftstoff, baustellenMitEchtemKraftstoff } from "../sammler.js";
import { belegdifferenzFaelle, belegDifferenz } from "../../kraftstoff/logic.js";

const E2 = (x) => Math.round((+x || 0) * 100) / 100;
const BS = "BS-KETTE-NORD";
const MA = "ma-e33-nw01";

/** LE MONDE, à la minute : l'avance part le 28.09 (septembre), le ticket est
 *  contrôlé le 03.10 (octobre) — après la clôture de septembre. */
const ANFRAGE_TAG = "2026-09-28T06:00:00.000Z";
const PRUEF_TAG = "2026-10-03T11:20:00.000Z";
const VORSCHUSS = 100;
const BELEG = 75;

const welt = ({ geprueft = true, belegBetrag = BELEG, geprueftAm = PRUEF_TAG } = {}) => ({
  anfragen: [{ id: "a-e33", maId: MA, name: "P-E33-NW01", status: "angenommen",
    betragFreigegeben: VORSCHUSS, createdAt: ANFRAGE_TAG,
    schichtInfo: { baustelle: BS }, anr: "A-4713" }],
  transaktionen: [{ id: "t-e33", anfrageId: "a-e33", betrag: VORSCHUSS }],
  belege: [{ id: "bl-e33", transaktionId: "t-e33", betragGesendet: VORSCHUSS,
    belegBetrag, status: geprueft ? "geprueft" : "eingereicht",
    geprueftAm: geprueft ? geprueftAm : null }],
});

const vorschussPos = (k) => k.find((x) => x.quelle === "kraftstoff_anfrage");
const differenzPos = (k) => k.find((x) => x.quelle === "kraftstoff_belegdifferenz");
const summe = (k) => E2(k.reduce((s, x) => s + (+x.betrag || 0), 0));
const imMonat = (k, mk) => E2(k.filter((x) => String(x.datum || "").startsWith(mk))
  .reduce((s, x) => s + (+x.betrag || 0), 0));

describe("DÉCISIONS 33/34 ① · deux mouvements, deux jours", () => {
  it("l'avance garde SA date — celle de l'Anfrage, dans le mois qui l'a payée", () => {
    const v = vorschussPos(kostenAusKraftstoff(welt()));
    expect(v, "la position de l'avance existe toujours").toBeTruthy();
    expect(v.betrag, "100,00 € réellement sortis le 28.09").toBe(VORSCHUSS);
    expect(v.datum, "et datés du jour où ils sont sortis").toBe("2026-09-28");
    expect(v.baustelle).toBe(BS);
    expect(v.vorlaeufig, "le contrôle a eu lieu : ce n'est plus une valeur provisoire").toBe(false);
  });

  it("la Belegdifferenz est une position À ELLE, nommée, datée du jour de la Prüfung", () => {
    const d = differenzPos(kostenAusKraftstoff(welt()));
    expect(d, "décision 33 : « une position propre, nommée »").toBeTruthy();
    expect(d.bezeichnung, "elle se dit à qui la lit").toContain("Belegdifferenz");
    expect(d.bezeichnung, "…et elle nomme son chantier").toContain(BS);
    expect(d.datum, "LE JOUR DU CONTRÔLE, jamais celui de l'Anfrage").toBe("2026-10-03");
    expect(d.betrag, "75,00 − 100,00 : l'homme a dépensé moins que l'avance").toBe(-25);
    expect(d.baustelle, "elle pèse sur le MÊME chantier").toBe(BS);
    expect(d.kategorie, "…et sous le MÊME poste (kostenSpalte → kraftstoffCt)").toBe("kraftstoff");
  });

  it("les deux positions ne se confondent pas — deux identifiants, deux sources", () => {
    const k = kostenAusKraftstoff(welt());
    expect(k).toHaveLength(2);
    expect(new Set(k.map((x) => x.id)).size, "deux clés distinctes").toBe(2);
    expect(vorschussPos(k).id).toBe("kraftstoff:anfrage:a-e33");
    expect(differenzPos(k).id).toBe("kraftstoff:belegdifferenz:a-e33");
  });
});

describe("DÉCISIONS 33/34 ② · au centime", () => {
  it("avance + différence = le montant contrôlé, exactement", () => {
    const k = kostenAusKraftstoff(welt());
    expect(summe(k), "le chantier porte 75,00 € — ni 100,00 €, ni 50,00 €").toBe(BELEG);
    expect(E2(vorschussPos(k).betrag + differenzPos(k).betrag)).toBe(BELEG);
    // …et la position le DIT, pour qui lit le détail.
    expect(differenzPos(k).belegBetrag).toBe(BELEG);
    expect(differenzPos(k).belegDifferenz).toBe(-25);
    expect(differenzPos(k).belegDifferenz,
      "la MÊME formule que le module kraftstoff — jamais deux arithmétiques")
      .toBe(belegDifferenz(BELEG, VORSCHUSS));
  });

  it("un ticket PLUS CHER que l'avance monte le chantier, du même geste", () => {
    const k = kostenAusKraftstoff(welt({ belegBetrag: 118.4 }));
    expect(differenzPos(k).betrag, "l'homme a mis 18,40 € de sa poche").toBe(18.4);
    expect(summe(k)).toBe(118.4);
    expect(differenzPos(k).datum, "et cet euro-là aussi date du contrôle").toBe("2026-10-03");
  });

  it("un écart NUL ne fabrique aucune ligne — 0,00 € n'apprend rien", () => {
    const k = kostenAusKraftstoff(welt({ belegBetrag: VORSCHUSS }));
    expect(k).toHaveLength(1);
    expect(differenzPos(k)).toBeUndefined();
    expect(summe(k)).toBe(VORSCHUSS);
  });

  it("sans Prüfung, rien ne bouge : l'avance reste la meilleure valeur, et le dit", () => {
    const k = kostenAusKraftstoff(welt({ geprueft: false }));
    expect(k).toHaveLength(1);
    expect(vorschussPos(k).vorlaeufig).toBe(true);
    expect(vorschussPos(k).bezeichnung).toMatch(/\(Vorschuss\)$/);
    expect(summe(k)).toBe(VORSCHUSS);
  });
});

describe("DÉCISIONS 33/34 ③ · le mois de l'Anfrage ne bouge JAMAIS", () => {
  it("septembre garde ses 100,00 €, octobre reçoit les −25,00 €", () => {
    const k = kostenAusKraftstoff(welt());
    expect(imMonat(k, "2026-09"), "le mois clos garde l'avance — décision 33, mot pour mot")
      .toBe(VORSCHUSS);
    expect(imMonat(k, "2026-10"), "et la correction pèse sur le mois du contrôle").toBe(-25);
  });

  it("déplacer la Prüfung ne déplace QUE la correction — septembre est immobile", () => {
    for (const [ts, mois] of [
      ["2026-09-29T08:00:00.000Z", "2026-09"],
      ["2026-10-03T11:20:00.000Z", "2026-10"],
      ["2026-12-24T18:00:00.000Z", "2026-12"],
    ]) {
      const k = kostenAusKraftstoff(welt({ geprueftAm: ts }));
      expect(vorschussPos(k).datum, `contrôle le ${ts} — l'avance ne bouge pas`).toBe("2026-09-28");
      expect(vorschussPos(k).betrag, "…ni son montant").toBe(VORSCHUSS);
      expect(differenzPos(k).datum.slice(0, 7), "la correction suit le contrôle").toBe(mois);
      expect(summe(k), "et le total du chantier ne bouge pas non plus").toBe(BELEG);
    }
  });

  it("une Prüfung sans horodatage retombe sur le jour de l'Anfrage — jamais sur une date inventée", () => {
    const k = kostenAusKraftstoff(welt({ geprueftAm: null }));
    expect(differenzPos(k).datum, "visible plutôt qu'évaporée par un filtre de période")
      .toBe("2026-09-28");
    expect(summe(k)).toBe(BELEG);
  });

  it("plusieurs Belege : le contrôle s'achève au DERNIER, et c'est ce jour-là qui date l'écart", () => {
    const w = welt();
    w.belege = [
      { id: "bl-a", transaktionId: "t-e33", betragGesendet: VORSCHUSS, belegBetrag: 40,
        status: "geprueft", geprueftAm: "2026-10-01T09:00:00.000Z" },
      { id: "bl-b", transaktionId: "t-e33", betragGesendet: VORSCHUSS, belegBetrag: 35,
        status: "geprueft", geprueftAm: "2026-10-05T09:00:00.000Z" },
    ];
    const k = kostenAusKraftstoff(w);
    expect(differenzPos(k).datum).toBe("2026-10-05");
    expect(summe(k), "40 + 35 = 75,00 €").toBe(BELEG);
  });

  it("un seul Beleg encore en attente : rien ne descend, l'avance reste provisoire", () => {
    const w = welt();
    w.belege = [
      { id: "bl-a", transaktionId: "t-e33", betragGesendet: VORSCHUSS, belegBetrag: 40,
        status: "geprueft", geprueftAm: "2026-10-01T09:00:00.000Z" },
      { id: "bl-b", transaktionId: "t-e33", betragGesendet: VORSCHUSS, belegBetrag: null,
        status: "eingereicht", geprueftAm: null },
    ];
    const k = kostenAusKraftstoff(w);
    expect(k, "un mélange d'avance et de justificatif ne descend jamais").toHaveLength(1);
    expect(vorschussPos(k).vorlaeufig).toBe(true);
    expect(summe(k)).toBe(VORSCHUSS);
  });
});

describe("DÉCISIONS 33/34 ④ · le NET, et une seule fois", () => {
  it("l'écart est retranché UNE fois — pas une seconde quand la retenue est confirmée", () => {
    // L'écart vit sur le Kraftstoff-Konto de l'homme (décision n°7) ; il se
    // solde soit parce qu'il rend l'argent, soit par une retenue de paie —
    // jamais par les deux. Le chantier ne doit donc le voir qu'une fois.
    const k = kostenAusKraftstoff(welt());
    expect(summe(k), "avant la retenue").toBe(BELEG);
    // La même matière, vue du module kraftstoff : la dette existe une fois,
    // quel que soit l'état de la retenue de paie.
    const anfrage = { ...welt().anfragen[0], beleg: { ...welt().belege[0], verbuchtDifferenz: -25 } };
    for (const status of ["vorgeschlagen", "bestaetigt"]) {
      const faelle = belegdifferenzFaelle({ anfragen: [anfrage],
        bewegungen: [{ maId: MA, betrag: -25 }],
        lohnabzuege: [{ maId: MA, betrag: 25, status, createdAt: PRUEF_TAG }] });
      expect(faelle, `retenue « ${status} » : un seul cas`).toHaveLength(1);
      expect(faelle[0].betrag, "…et un seul écart de 25,00 €").toBe(25);
      // Le chantier, lui, ne change pas d'un centime selon l'état de la paie.
      expect(summe(kostenAusKraftstoff(welt())), `chantier inchangé sous « ${status} »`).toBe(BELEG);
    }
  });

  it("le chantier reste reconnu comme « à carburant RÉEL » — l'estimation se tait toujours", () => {
    // Le garde-fou anti-double-compte lit la position de l'AVANCE
    // (`quelle: "kraftstoff_anfrage"`) : la position neuve ne l'affaiblit pas.
    const echte = baustellenMitEchtemKraftstoff(kostenAusKraftstoff(welt()));
    expect(echte.has(BS)).toBe(true);
    expect(echte.size, "un seul chantier nommé dans ce monde").toBe(1);
  });

  it("une Besondere Fahrt reste pauschale, correction comprise", () => {
    const w = welt();
    w.anfragen = [{ ...w.anfragen[0], schichtInfo: null, besonderheit: true }];
    const k = kostenAusKraftstoff(w);
    expect(vorschussPos(k).baustelle, "elle sert la maison, pas un chantier").toBeNull();
    expect(differenzPos(k).baustelle, "…et sa correction non plus").toBeNull();
    expect(differenzPos(k).bezeichnung).toContain("Besondere Fahrt");
    expect(summe(k)).toBe(BELEG);
  });
});
