// ============================================================
//  01.10.2026 — CLAUSE 305 : LES SOURCES DU MENU QUE PERSONNE NE PRODUISAIT.
//
//  LE PROPRIÉTAIRE, mot pour mot : « les menus n'ont pas de notification ».
//
//  LA MÉCANIQUE, parce que tout le reste en découle. La file des décisions lit
//  ses sources dans le monde que la coque lui donne. Pour une source ABSENTE,
//  `roheFile` rend UNE entrée « nicht gemessen » ; `zaehlerFuerMenue` écrit
//  alors `null` pour la cible, et l'entrée du menu porte un TIRET au lieu d'un
//  chiffre. Pour une source qui vaut ZÉRO, elle ne rend RIEN : le menu se taît,
//  et cela veut dire « j'ai regardé, il n'y a rien ». Les deux états sont donc
//  distincts et disent deux choses différentes — c'est pour cela que la règle
//  de la maison est `undefined` tant que rien n'est lu, et jamais zéro.
//
//  TROIS SOURCES DE MA RÉGION étaient lues par trois règles et produites par
//  personne : `kraftstoffOffen`, `belegeFehlen`, `unterkunftFehlt`.
//
//  ET UN QUATRIÈME DÉFAUT, trouvé en écrivant celui-ci, qui appartient à la
//  coque : le producteur de `abwesenheitOffen`, posé hier pour cette même
//  clause, compare `e.datum` à une date. `weekEinsaetze` NE PRODUIT PAS ce
//  champ. Le dernier cas de ce banc le tient par le contrat partagé.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »), chantier
//  « Musterstadt ».
// ============================================================
import { describe, it, expect } from "vitest";
import { kraftstoffOffenZahl, belegeFehlenZahl } from "../../kraftstoff/logic.js";
import { unterkunftFehltListe, UNTERKUNFT_FALL_STUFEN, UNTERKUNFT_UNKLAR_STUFEN } from "../menue.js";
import { maHausStatus } from "../logic.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { entscheidungen, zaehlerFuerMenue } from "../../../lib/entscheidungen.js";
import { weltFuerKoordination } from "../../koordination/sichten.js";

const JETZT = "2026-10-01T08:00:00.000Z";

// ------------------------------------------------------------
//  ① CE QUE LA FILE FAIT D'UNE SOURCE ABSENTE : le fait qui fonde tout.
// ------------------------------------------------------------
describe("Une source absente n'est pas un zéro, et la file le dit", () => {
  it("absente : UNE entrée « nicht gemessen », et le compteur du menu vaut `null`", () => {
    const welt = weltFuerKoordination({ jetzt: JETZT });
    const e = entscheidungen(welt).find((x) => x.regel === "unterkunft_fehlt");
    expect(e, "la règle rend bien une entrée sans sa source").toBeTruthy();
    expect(e.nichtGemessen).toBe(true);
    expect(e.anzahl).toBeNull();
    // Et c'est exactement le tiret permanent du menu.
    expect(zaehlerFuerMenue("unterkunft", welt).unterkunft).toBeNull();
  });

  it("une liste VIDE est un silence mesuré : aucune entrée du tout", () => {
    const welt = weltFuerKoordination({ jetzt: JETZT, unterkunftFehlt: [] });
    expect(entscheidungen(welt).some((x) => x.regel === "unterkunft_fehlt")).toBe(false);
  });

  it("`undefined` est RETIRÉ du monde, donc il vaut « rien n'a été lu »", () => {
    expect("unterkunftFehlt" in weltFuerKoordination({ unterkunftFehlt: undefined })).toBe(false);
    expect("unterkunftFehlt" in weltFuerKoordination({ unterkunftFehlt: [] })).toBe(true);
  });
});

// ------------------------------------------------------------
//  ② LES DEUX SOURCES DU KRAFTSTOFF.
// ------------------------------------------------------------
describe("kraftstoffOffen : les demandes qui attendent une décision", () => {
  const A = (o) => ({ id: "a" + Math.random().toString(36).slice(2), ...o });

  it("liste non lue : `undefined`, et surtout pas zéro", () => {
    for (const rien of [undefined, null, "", 0, {}])
      expect(kraftstoffOffenZahl(rien), String(rien)).toBeUndefined();
  });

  it("liste lue et vide : ZÉRO, parce qu'on a regardé", () => {
    expect(kraftstoffOffenZahl([])).toBe(0);
  });

  it("elle compte les « eingereicht » et rien d'autre", () => {
    const n = kraftstoffOffenZahl([
      A({ status: "eingereicht" }), A({ status: "eingereicht" }),
      A({ status: "genehmigt" }), A({ status: "abgelehnt" }),
      A({ status: "ausgezahlt" }), A({}), null,
    ]);
    expect(n).toBe(2);
  });
});

describe("belegeFehlen : les pleins sans leur pièce", () => {
  const plein = (beleg, extra = {}) => ({ id: "t" + Math.random().toString(36).slice(2),
    transaktion: { gesendetAm: "2026-09-28T10:00:00.000Z" }, beleg, ...extra });

  it("liste non lue : `undefined`", () => {
    expect(belegeFehlenZahl(null)).toBeUndefined();
    expect(belegeFehlenZahl(undefined)).toBeUndefined();
  });

  it("elle lit `belegFehlt`, donc elle hérite de ses DEUX gardes", () => {
    const n = belegeFehlenZahl([
      plein(null),                             // aucun Beleg : il manque
      plein({ status: "fehlt" }),              // annoncé manquant
      plein({ status: "geprueft" }),           // arrivé
      plein(null, { belegVerlust: { am: "2026-09-20" } }), // perte enregistrée : la chasse est close
      { id: "x", beleg: null },                // sans transaction : aucun plein, donc aucune pièce due
    ]);
    expect(n).toBe(2);
  });

  it("l'état de la DEMANDE ne cache pas une pièce qui manque", () => {
    // Les deux écrans divergeaient : `DiagnoseView` ajoutait
    // `status !== "eingereicht"`. Le texte de la règle parle du PLEIN, pas de
    // l'avancement de sa demande.
    expect(belegeFehlenZahl([plein(null, { status: "eingereicht" })])).toBe(1);
  });
});

// ------------------------------------------------------------
//  ③ LA SOURCE DE L'UNTERKUNFT.
// ------------------------------------------------------------
describe("unterkunftFehlt : les hommes de la semaine sans lit, nommés", () => {
  const LOIN = "90402 Nürnberg";          // domicile loin du chantier
  const PRES = "68159 Mannheim";
  const CHANTIER = "68159 Mannheim Hbf";  // même code postal que PRES

  const semaine = (baustelle = "Musterstadt", addr = CHANTIER, jours = [0]) => ({
    tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
    blocks: [{
      addr, titles: Object.fromEntries(jours.map((d) => [d, baustelle])),
      days: Object.fromEntries(jours.map((d) => [d, { uhrzeit: "07:00-16:00", status: "" }])),
      pers: [{ perDay: Object.fromEntries(jours.map((d) => [d, { gemeldet: "Anton Muster" }])) }],
    }],
  });

  const startVon = (qui) => (String(qui).includes("Anton") ? LOIN : PRES);

  it("rien n'est lu : `undefined` dans les quatre cas d'absence", () => {
    expect(unterkunftFehltListe()).toBeUndefined();
    expect(unterkunftFehltListe({ einsaetze: [], unterkuenfte: [], startVon })).toBeUndefined();
    const w = semaine();
    expect(unterkunftFehltListe({ week: w, einsaetze: null, unterkuenfte: [], startVon })).toBeUndefined();
    expect(unterkunftFehltListe({ week: w, einsaetze: [], unterkuenfte: null, startVon })).toBeUndefined();
    // Sans la lecture du domicile, on ne devine pas : `undefined` aussi.
    expect(unterkunftFehltListe({ week: w, einsaetze: [], unterkuenfte: [] })).toBeUndefined();
  });

  it("un homme loin, sans lit : UN fait, nommé, avec son motif", () => {
    const w = semaine();
    const liste = unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w),
      unterkuenfte: [], startVon });
    expect(liste).toHaveLength(1);
    expect(liste[0].person).toBe("Anton Muster");
    expect(liste[0].baustelle).toBe("Musterstadt");
    expect(liste[0].tag).toBe("2026-09-28");
    expect(liste[0].grund).toBe("Kein Bett für diese Baustelle");
  });

  it("cinq jours sur le même chantier font UN fait, pas cinq", () => {
    const w = semaine("Musterstadt", CHANTIER, [0, 1, 2, 3, 4]);
    const liste = unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w),
      unterkuenfte: [], startVon });
    expect(liste).toHaveLength(1);
  });

  it("un lit AILLEURS est un fait, et son motif nomme l'autre chantier", () => {
    const w = semaine();
    const unterkuenfte = [{
      id: "u1", name: "Haus Muster", aktiv: true, baustelle: "Andere Musterstadt",
      belegungen: [{ name: "Anton Muster", von: "2026-09-27", bis: "2026-10-05" }],
    }];
    const liste = unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w), unterkuenfte, startVon });
    expect(liste).toHaveLength(1);
    expect(liste[0].grund).toMatch(/Bett auf einer anderen Baustelle/);
    expect(liste[0].grund).toMatch(/Andere Musterstadt/);
    // Et jamais le mot d'un reproche : la planification est en cause, pas lui.
    expect(liste[0].grund).not.toMatch(/Fehler|Versäumnis|schuld/i);
  });

  it("un lit ICI : aucun fait, et la liste est VIDE, pas absente", () => {
    const w = semaine();
    const unterkuenfte = [{
      id: "u1", name: "Haus Muster", aktiv: true, baustelle: "Musterstadt",
      belegungen: [{ name: "Anton Muster", von: "2026-09-27", bis: "2026-10-05" }],
    }];
    const liste = unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w), unterkuenfte, startVon });
    expect(liste).toEqual([]);
  });

  it("un homme qui habite à côté n'a besoin de rien : liste vide", () => {
    const w = semaine();
    const liste = unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w),
      unterkuenfte: [], startVon: () => PRES });
    expect(liste).toEqual([]);
  });

  it("LE CAS QUE J'AI FAILLI ÉCRIRE : aucun cas mais un INCONNU ne fait pas une liste vide", () => {
    // Sans adresse de chantier, `maBedarfStufe` rend « pruefen » : on ne sait
    // pas s'il faut un lit. Dire `[]` écrirait « tout le monde est logé ».
    const w = semaine("Musterstadt", "");
    expect(unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w),
      unterkuenfte: [], startVon })).toBeUndefined();
  });

  it("une Schicht annulée n'a besoin de personne", () => {
    const w = semaine();
    w.blocks[0].days[0].status = "Storniert";
    const liste = unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w),
      unterkuenfte: [], startVon });
    expect(liste).toEqual([]);
  });

  it("la liste entre dans la file et le menu COMPTE, au lieu d'un tiret", () => {
    const w = semaine();
    const welt = weltFuerKoordination({ jetzt: JETZT,
      unterkunftFehlt: unterkunftFehltListe({ week: w, einsaetze: weekEinsaetze(w),
        unterkuenfte: [], startVon }) });
    const e = entscheidungen(welt).filter((x) => x.regel === "unterkunft_fehlt");
    expect(e).toHaveLength(1);
    expect(e[0].nichtGemessen).toBe(false);
    expect(zaehlerFuerMenue("unterkunft", welt).unterkunft).toBe(1);
  });
});

// ------------------------------------------------------------
//  ④ LE TRI N'EST PAS RECOPIÉ : il est confronté à son autorité.
// ------------------------------------------------------------
describe("Les deux verdicts qui font un cas sont ceux de la maison", () => {
  it("les cinq verdicts de `maHausStatus` sont rangés sans trou", () => {
    const tous = ["vorhanden", "andere_baustelle", "fehlt", "pruefung", "nicht_notwendig"];
    const couverts = [...UNTERKUNFT_FALL_STUFEN, ...UNTERKUNFT_UNKLAR_STUFEN];
    expect(UNTERKUNFT_FALL_STUFEN).toEqual(["fehlt", "andere_baustelle"]);
    expect(UNTERKUNFT_UNKLAR_STUFEN).toEqual(["pruefung"]);
    // Les deux qui restent sont les deux silences, et ils sont nommés ici pour
    // qu'un sixième verdict ajouté un jour rougisse ce cas.
    expect(tous.filter((s) => !couverts.includes(s))).toEqual(["vorhanden", "nicht_notwendig"]);
  });

  it("et `maHausStatus` rend bien ces verdicts-là, pas d'autres mots", () => {
    expect(maHausStatus({ maStart: "", baustellenAdr: "" }).stufe).toBe("pruefung");
    expect(maHausStatus({ maStart: "90402 Nürnberg", baustellenAdr: "68159 Mannheim Hbf" }).stufe)
      .toBe("fehlt");
    expect(maHausStatus({ maStart: "68159 Mannheim", baustellenAdr: "68159 Mannheim Hbf" }).stufe)
      .toBe("nicht_notwendig");
  });
});

// ------------------------------------------------------------
//  ⑤ LA PORTE DU MODULE : la coque doit pouvoir les importer.
// ------------------------------------------------------------
describe("Les trois fonctions sortent par la porte de leur module", () => {
  it("les deux du Kraftstoff et celle de l'Unterkunft sont exportées par leur `index.js`", async () => {
    // Sans cette ligne, la coque devrait importer un chemin interne du
    // module, et la remise de ce soir donnerait un import qui ne résout pas.
    const k = await import("../../kraftstoff/index.js");
    const u = await import("../index.js");
    expect(typeof k.kraftstoffOffenZahl).toBe("function");
    expect(typeof k.belegeFehlenZahl).toBe("function");
    expect(typeof u.unterkunftFehltListe).toBe("function");
    expect(u.UNTERKUNFT_FALL_STUFEN).toEqual(["fehlt", "andere_baustelle"]);
  });
});

// ------------------------------------------------------------
//  ⑥ LE DÉFAUT DE LA COQUE, tenu par le contrat partagé.
// ------------------------------------------------------------
describe("Un Einsatz ne porte pas de date, et qui le croit compare du vide", () => {
  it("`weekEinsaetze` rend `tag` (un INDEX) et aucun champ `datum`", () => {
    const w = { tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
      blocks: [{ titles: { 0: "Musterstadt" }, days: { 0: { uhrzeit: "07:00-16:00" } },
        pers: [{ perDay: { 0: { gemeldet: "Anton Muster" } } }] }] };
    const [e] = weekEinsaetze(w);
    expect(e).toBeTruthy();
    expect(e.tag).toBe(0);
    expect(e.datum, "un champ `datum` apparu un jour rendrait ce cas inutile, et c'est voulu")
      .toBeUndefined();
    // Donc la comparaison que `abwesenheitOffen` fait dans App.jsx ne peut
    // JAMAIS être vraie, et son compteur vaut toujours zéro.
    const von = "2026-09-28";
    expect(String(e.datum || "").slice(0, 10) >= von).toBe(false);
  });
});
