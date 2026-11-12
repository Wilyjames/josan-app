// ============================================================
//  R19 · RECETTES ET STATISTIQUE — A4 (les déclencheurs) / A11 (l'argent)
//  « LE PANNEAU RÈGLE « AUFTEILEN », LE MOTEUR RÉPARTIT « PRO_KOPF_TAG ». »
//
//  CE QUI L'A FAIT NAÎTRE — la lecture de trois fichiers qui se répondent :
//
//   1. `KostenInventar.jsx:59` offre à CHAQUE catégorie les SEPT modes du
//      catalogue : `{KOSTEN_WIRKUNG.map((w) => <option value={w}>…)}`.
//      « aufteilen » (✂ « Auf mehrere Baustellen verteilen (%) ») en fait
//      partie, et le réglage part au repository sans autre garde.
//   2. `logic.js:213 wirkungFuer()` relit ce réglage et rend bien "aufteilen"
//      pour la position — le réglage est donc LU.
//   3. `logic.js:507`, le moteur, n'ouvre la porte de la ventilation en % que
//      sur le champ BRUT de la position :
//
//         if (kp.verteilungsregel === "aufteilen" && Array.isArray(kp.aufteilung) …)
//
//      Aucune branche ne lit la règle EFFECTIVE. Une position dont la règle
//      « aufteilen » vient du MODÈLE tombe donc dans le `else` : elle rejoint
//      `pauschalTageCt` (logic.js:562) et se dilue au prorata des Einsatztage
//      sur TOUS les chantiers.
//
//  C'est exactement le défaut que l'AUDIT 06.08 (JOSAN-P1-024) dit avoir
//  réparé dix lignes plus bas — « on lisait `kp.verteilungsregel`, le champ
//  BRUT » — mais la correction n'a été portée que sur le choix du POOL, jamais
//  sur la porte de la ventilation en pourcentages.
//
//  CE QUI EST MESURÉ ICI : où l'euro atterrit, et ce que la trace en dit.
//  Rien n'est supposé : chaque assertion lit le retour du moteur.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  verteileKostenPositionen, wirkungFuer, kostenmodell, kostenVorschlag,
  aufteilungFehler, eigeneKostenFehler,
} from "../logic.js";

const ANKER = new Date("2026-07-20T10:00:00");

/** Une ligne de rentabilité vide, telle que `baustellenBasis` la fabrique. */
const zeile = (name, extra = {}) => [name, {
  baustelle: name, kunde: "", anr: "",
  lohnCt: 0, kraftstoffCt: 0, materialCt: 0, sonstigeCt: 0, pauschalCt: 0,
  erloesCt: 0, anzahl: 0, tage: 0, _tage: new Set(), ...extra,
}];

const MODELL_AUFTEILEN = { kostenmodell: { frei: "aufteilen" } };

describe("R19 · le mode « aufteilen » réglé par catégorie", () => {
  // ---------- ce qui est SAIN : le réglage est bien lu ----------
  it("le réglage du panneau ARRIVE jusqu'à la règle effective", () => {
    const modell = kostenmodell(MODELL_AUFTEILEN);
    expect(modell.frei).toBe("aufteilen");
    // Une position sans Baustelle propre et sans verteilungsregel : c'est le
    // modèle qui tranche, et il tranche « aufteilen ».
    expect(wirkungFuer({ kategorie: "frei" }, modell)).toBe("aufteilen");
  });

  it("…et le Vorschlag affiché au Statistiker le dit aussi", () => {
    const v = kostenVorschlag({ kategorie: "frei" }, kostenmodell(MODELL_AUFTEILEN));
    expect(v.wirkung).toBe("aufteilen");
    expect(v.label).toContain("%");
  });

  // ---------- le défaut ----------
  // ---------- ① et ② : la mesure visait un ÉTAT QUI N'EXISTE PAS ----------
  //  02.09.2026 — décision de le propriétaire, les 245. Reprise de ces deux mesures :
  //  elles fabriquaient à la main une position portant `aufteilung: […]` SANS
  //  `verteilungsregel: "aufteilen"`. Aucun écrivain de l'app ne produit cette
  //  forme, et trois portes le verrouillent :
  //    · `repository.js` (eigeneKostenSpeichern) n'écrit `aufteilung` QUE si
  //      `k.verteilungsregel === "aufteilen"` — sinon `null` ;
  //    · `StatistikBereich.jsx` ne rend le bloc de pourcentages que sous
  //      `form.verteilungsregel === "aufteilen"`, et le brouillon part à
  //      « direkt » ;
  //    · `hooks.js ausVerwaltung` recopie les deux champs ENSEMBLE, et la
  //      Verwaltung n'écrit jamais d'`aufteilung`.
  //  Les deux gardes ci-dessous fixent donc le comportement JUSTE sur la forme
  //  de donnée réelle : les pourcentages atteignent les chantiers au centime,
  //  et le pool pauschal ne reçoit rien. Le mode « aufteilen » réglé au niveau
  //  d'une CATÉGORIE reste sans pourcentages à appliquer — c'est ce que ③
  //  et ④ mesurent encore.
  it("① 1 000 € ventilés 70/30 rejoignent les deux chantiers, au centime", () => {
    const bs = new Map([zeile("BAU-A", { tage: 10 }), zeile("BAU-B", { tage: 10 })]);
    const kp = {
      id: "k1", kategorie: "frei", betrag: 1000, datum: "2026-07-10",
      verteilungsregel: "aufteilen",
      aufteilung: [{ baustelle: "BAU-A", prozent: 70 }, { baustelle: "BAU-B", prozent: 30 }],
    };
    verteileKostenPositionen({
      bs, kostenPositionen: [kp], decisions: {},
      periode: "jahr", ankerIso: ANKER, einstellungen: MODELL_AUFTEILEN,
    });
    // 700,00 € sur BAU-A et 300,00 € sur BAU-B — et rien qui se perde en route.
    expect(bs.get("BAU-A").sonstigeCt).toBe(70000);
    expect(bs.get("BAU-B").sonstigeCt).toBe(30000);
  });

  it("② …et le pool pauschal ne reçoit rien : le coût est déjà attribué", () => {
    const bs = new Map([zeile("BAU-A", { tage: 10 }), zeile("BAU-B", { tage: 10 })]);
    const kp = {
      id: "k1", kategorie: "frei", betrag: 1000, datum: "2026-07-10",
      verteilungsregel: "aufteilen",
      aufteilung: [{ baustelle: "BAU-A", prozent: 70 }, { baustelle: "BAU-B", prozent: 30 }],
    };
    const res = verteileKostenPositionen({
      bs, kostenPositionen: [kp], decisions: {},
      periode: "jahr", ankerIso: ANKER, einstellungen: MODELL_AUFTEILEN,
    });
    // Une ventilation directe ne laisse rien au pool, et n'ouvre aucune file.
    expect(res.pauschalTageCt).toBe(0);
    expect(res.pauschalCt).toBe(0);
    expect(res.offenCt).toBe(0);
  });

  it("③ la trace ment sur la clé employée : elle annonce « pro_kopf_tag »", () => {
    const bs = new Map([zeile("BAU-A", { tage: 10 })]);
    const res = verteileKostenPositionen({
      bs,
      kostenPositionen: [{ id: "k2", kategorie: "frei", betrag: 500, datum: "2026-07-10" }],
      decisions: {}, periode: "jahr", ankerIso: ANKER, einstellungen: MODELL_AUFTEILEN,
    });
    // `pauschalItems[].schluessel` est ce que le bandeau et le journal
    // affichent. Réglé « aufteilen », il écrit « pro_kopf_tag » : le lecteur
    // croit relire son réglage, il relit celui du repli.
    expect(res.pauschalItems[0].schluessel).not.toBe("pro_kopf_tag");
  });

  it("④ des pourcentages faux ne sont pas refusés quand la règle vient du modèle", () => {
    // `aufteilungFehler` sortait d'emblée sur `x.verteilungsregel !== "aufteilen"` :
    // une position dont la règle vient du MODÈLE échappait à la garde n°84 —
    // 60 + 20 passait sans un mot. Elle lit désormais la règle EFFECTIVE.
    const kp = {
      id: "k3", kategorie: "frei", kategorieFrei: "Kran", betrag: 1000, datum: "2026-07-10",
      aufteilung: [{ baustelle: "BAU-A", prozent: 60 }, { baustelle: "BAU-B", prozent: 20 }],
    };
    const modell = kostenmodell(MODELL_AUFTEILEN);
    const f = aufteilungFehler(kp, modell);
    expect(f, "la garde n°84 doit parler, quelle que soit la porte d'où vient la règle").toBeTruthy();
    expect(f).toContain("80");
    expect(f).toContain("100");
    // …et la porte de saisie porte la même règle que la garde.
    expect(eigeneKostenFehler(kp, modell)).toContain("100 %");
    // Le montant, lui, part en pauschal — et la trace nomme le réglage choisi,
    // plus « pro_kopf_tag » (défaut ③).
    const bs = new Map([zeile("BAU-A", { tage: 5 }), zeile("BAU-B", { tage: 5 })]);
    const res = verteileKostenPositionen({
      bs, kostenPositionen: [kp], decisions: {},
      periode: "jahr", ankerIso: ANKER, einstellungen: MODELL_AUFTEILEN,
    });
    expect(res.pauschalItems[0].schluessel).toBe("aufteilen");
  });
});
