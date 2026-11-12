// ============================================================
//  03.09.2026 · K-1677 — REJEU FONCTIONNEL : « aucun écran ne lit
//  `fuelModus` ». Le constat avait été rendu EN LISANT le code ; le propriétaire
//  n'accepte plus un verdict sans test exécuté. Ce banc tente donc de
//  PRODUIRE l'état dénoncé avec les portes réelles de l'app.
//
//  LA PORTE, EXACTE. `lib/geld.js#buildGeld(data, fin, { fuelwk })` — le seul
//  producteur de carburant estimé — rend depuis Q23 `fuelModus[semaine]` :
//    · { modus:"tag", tage, ohneEinsatz, ohneTag } — l'euro d'un JOUR est allé
//      aux Einsätze de CE jour (`rec.proTag`) : la date est MESURÉE ;
//    · { modus:"woche", grund } — le total de la SEMAINE étalé au prorata des
//      minutes : la date est DEVINÉE. Une semaine à cheval verse alors à un
//      mois des euros brûlés dans l'autre.
//  Le TOTAL est le même au centime dans les deux régimes (banc
//  `lib/__tests__/agenten-geld-demo-kraftstoff-am-tag.test.js`) — ce qui
//  change, c'est la valeur de vérité du chiffre affiché.
//
//  L'ÉTAT DÉNONCÉ, REPRODUIT LE 03.09 AVANT CORRECTION : sur les données
//  ci-dessous, `G.fuelModus["13.07-19.07.26"].modus === "tag"` et les deux
//  écrans qui somment ce carburant n'exportaient RIEN qui puisse le dire —
//  `StatistikBereich.jsx` n'avait ni `kraftstoffModusInfo` ni
//  `KraftstoffModusPastille` (l'import de ce banc échouait : `undefined n'est
//  pas un composant`), et `useGfZahlen` ne rendait pas `fuelModus` du tout.
//  DÉFAUT CONFIRMÉ, donc réparé dans le même tick — jamais d'`it.fails`.
//
//  CE QUE CE BANC MESURE MAINTENANT : le MARKUP réellement produit par les
//  composants des deux écrans (`react-dom/server`), nourri par un `fuelModus`
//  VENU DE `buildGeld` — jamais un objet écrit à la main.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildGeld } from "../../../lib/geld.js";
import { normSd, setPausenregel, PAUSE_DEF } from "../../../lib/lohn.js";
import { isoDay } from "../../../lib/dates.js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  kraftstoffModusInfo, KraftstoffModusPastille, fuelWochenImZeitraum, RentabilitaetTab,
} from "../components/StatistikBereich.jsx";
import { rentabilitaetJeBaustelle } from "../logic.js";
// La pastille PROMET des classes ; ce banc vérifie que la feuille de style
// de la maison les peint vraiment — une classe non peinte est un mot muet.
import { css as STYLES } from "../../../styles.js";
import {
  kraftstoffModusInfo as gfModusInfo,
  KraftstoffModusPastille as GfPastille,
  ZahlenCockpit,
} from "../../koordination/components/GfCockpit.jsx";
import { gfKennzahlen, abteilungsKacheln } from "../../koordination/logic.js";

beforeEach(() => setPausenregel(PAUSE_DEF()));

// Deux semaines consécutives — A datée jour par jour (`proTag`), B non.
const A = "13.07-19.07.26"; const MO_A = new Date(2026, 6, 13);
const B = "20.07-26.07.26"; const MO_B = new Date(2026, 6, 20);
const TAG = (mo, d) => isoDay(new Date(mo.getFullYear(), mo.getMonth(), mo.getDate() + d));

const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const leerPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une semaine de trois jours motorisés — la forme exacte que `buildGeld`
 *  attend d'un plan réel (blocks / days / pers, `auto:"x"` = le véhicule). */
function mkWeek(tag, monday) {
  const b = {
    addr: "Gleis 3", rechnr: "", titles: Array(7).fill("Köln Süd"),
    days: Array(7).fill(null).map(() => leerTag()), pers: [leerPers()], mat: [],
  };
  [0, 1, 2].forEach((d) => {
    b.days[d] = { ...b.days[d], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
    b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "x" };
  });
  return { tag, monday: monday.toISOString(), blocks: [b] };
}

const sd = () => normSd({
  mitarbeiter: [{ id: "m1", name: "Max Muster", start: "Speyer" }],
  loehne: { m1: { std: 18 } }, verbrauch: 8, preis: 2,
});

const mkData = (wochen) => ({ weeks: wochen, stammdaten: sd() });

/** `{km,l,eur}` d'un jour au tarif de la maison (8 l/100 km, 2,00 €/l). */
const tagRec = (km) => ({ km, l: Math.round(km * 8 / 100 * 10) / 10, eur: Math.round(km * 8 / 100 * 2 * 100) / 100, n: 1 });
/** Semaine DATÉE : `proTag` complet → `buildGeld` doit choisir « tag ». */
const proTagWoche = (mo) => ({
  km: 450, l: 36, eur: 72, n: 3, fails: 0, proTagVollstaendig: true, undatiert: 0,
  proTag: { [TAG(mo, 0)]: tagRec(150), [TAG(mo, 1)]: tagRec(100), [TAG(mo, 2)]: tagRec(200) },
});
/** Semaine MOYENNÉE : aucun `proTag` → « woche », grund `kein_pro_tag`. */
const wocheWoche = () => ({ km: 450, l: 36, eur: 72, n: 3, fails: 0 });

/** Ce banc vit dans un `.js` : la chaîne de build ne transforme le JSX
 *  que dans les `.jsx`. `createElement` rend EXACTEMENT le même arbre — c'est
 *  le composant de l'écran qui est exécuté, pas une imitation. */
const markup = (Comp, props) => renderToStaticMarkup(createElement(Comp, props));

describe("K-1677 · REJEU — le régime du carburant sort de `buildGeld` et arrive à l'écran", () => {
  it("① la porte produit bien les DEUX régimes sur des données de plan réelles", () => {
    const G = buildGeld(mkData([mkWeek(A, MO_A), mkWeek(B, MO_B)]), null,
      { fuelwk: { [A]: proTagWoche(MO_A), [B]: wocheWoche() } });
    // La semaine datée est datée, la moyennée dit POURQUOI elle l'est.
    expect(G.fuelModus[A]).toEqual({ modus: "tag", tage: 3, ohneEinsatz: 0, ohneTag: 0 });
    expect(G.fuelModus[B]).toEqual({ modus: "woche", grund: "kein_pro_tag" });
    // Et il y a bien des euros à qualifier — sinon ce banc mesurerait du vide.
    expect(Object.values(G.fuelBy).reduce((s, v) => s + v, 0)).toBeCloseTo(144, 6);
  });

  it("② l'écran Statistik DIT « je Tag » quand `buildGeld` a daté la semaine", () => {
    const data = mkData([mkWeek(A, MO_A)]);
    const G = buildGeld(data, null, { fuelwk: { [A]: proTagWoche(MO_A) } });
    const wochen = fuelWochenImZeitraum(G, "woche", MO_A);
    expect(wochen).toEqual([A]);
    const html = markup(KraftstoffModusPastille, { fuelModus: G.fuelModus, wochen: wochen });
    expect(html).toContain("Kraftstoff: je Tag");
    expect(html).not.toContain("gemittelt");
  });

  it("③ et « je Woche, gemittelt » quand elle ne l'est pas — jamais l'inverse", () => {
    const data = mkData([mkWeek(B, MO_B)]);
    const G = buildGeld(data, null, { fuelwk: { [B]: wocheWoche() } });
    const wochen = fuelWochenImZeitraum(G, "woche", MO_B);
    const html = markup(KraftstoffModusPastille, { fuelModus: G.fuelModus, wochen: wochen });
    expect(html).toContain("Kraftstoff: je Woche, gemittelt");
    expect(html).not.toContain("Kraftstoff: je Tag");
  });

  it("④ LA PÉRIODE COMPTE — un « je Tag » gagné dans une autre semaine ne déborde pas", () => {
    const G = buildGeld(mkData([mkWeek(A, MO_A), mkWeek(B, MO_B)]), null,
      { fuelwk: { [A]: proTagWoche(MO_A), [B]: wocheWoche() } });
    // Semaine B affichée seule : elle est moyennée, et elle le dit — même si
    // la semaine d'à côté, elle, est datée.
    const nurB = markup(KraftstoffModusPastille, { fuelModus: G.fuelModus, wochen: fuelWochenImZeitraum(G, "woche", MO_B) });
    expect(nurB).toContain("gemittelt");
    expect(nurB).not.toContain("Kraftstoff: je Tag");
    // Le MOIS de juillet agrège les deux : deux pastilles CHIFFRÉES, pas un
    // mot moyen qui cacherait combien de semaines sont vraiment datées.
    const juli = fuelWochenImZeitraum(G, "monat", MO_A);
    expect(juli.sort()).toEqual([A, B]);
    const info = kraftstoffModusInfo(G.fuelModus, juli);
    expect(info).toEqual({ modus: "gemischt", tag: 1, woche: 1, wochen: 2 });
    const html = markup(KraftstoffModusPastille, { fuelModus: G.fuelModus, wochen: juli });
    expect(html).toContain("Kraftstoff: je Tag");
    expect(html).toContain("Kraftstoff: je Woche, gemittelt");
    expect(html).toContain("(1)");
  });

  it("⑤ un total de carburant ABSENT ne se qualifie pas — aucune pastille", () => {
    // Aucun `fuelwk` : `buildGeld` ne répartit rien, `fuelModus` reste vide.
    const G = buildGeld(mkData([mkWeek(A, MO_A)]), null, { fuelwk: {} });
    expect(G.fuelModus).toEqual({});
    expect(fuelWochenImZeitraum(G, "jahr", MO_A)).toEqual([]);
    expect(kraftstoffModusInfo(G.fuelModus, [])).toBeNull();
    expect(markup(KraftstoffModusPastille, { fuelModus: G.fuelModus, wochen: [] })).toBe("");
    // Une semaine hors période non plus : le chiffre affiché vaut 0 €, et un
    // 0 € ne mérite aucune étiquette de régime.
    const G2 = buildGeld(mkData([mkWeek(A, MO_A)]), null, { fuelwk: { [A]: proTagWoche(MO_A) } });
    expect(fuelWochenImZeitraum(G2, "woche", MO_B)).toEqual([]);
    expect(markup(KraftstoffModusPastille, { fuelModus: G2.fuelModus, wochen: fuelWochenImZeitraum(G2, "woche", MO_B) })).toBe("");
  });

  it("⑩ LES DEUX RÉGIMES SE VOIENT — une pastille nue n'est pas une pastille", () => {
    // DÉFAUT MESURÉ LE 03.09 (2e passe), puis réparé dans le même tick.
    // `src/styles.js` : `.kf-chip` nu ne porte QUE la forme (rayon, graisse,
    // capitales) — le fond et la couleur viennent d'un modificateur. Le
    // markup rendu portait `class="kf-chip"` pour « woche » et
    // `class="kf-chip gruen"` pour « tag » : deux faits de même rang, l'un
    // en pastille, l'autre en lettres nues. Sur le mois mixte, ce sont
    // pourtant DEUX réponses également vraies à la même question.
    const G = buildGeld(mkData([mkWeek(A, MO_A), mkWeek(B, MO_B)]), null,
      { fuelwk: { [A]: proTagWoche(MO_A), [B]: wocheWoche() } });
    const html = markup(KraftstoffModusPastille, { fuelModus: G.fuelModus, wochen: [A, B] });
    // Aucune des deux ne sort en `kf-chip` nu — chacune nomme sa peinture.
    expect(html).not.toMatch(/class="kf-chip"/);
    expect(html).toMatch(/class="kf-chip gruen"/);
    expect(html).toMatch(/class="kf-chip grau"/);
    // Et `grau` est bien peinte dans la feuille de style de la maison : la
    // classe promise ci-dessus n'est pas un vœu, elle existe.
    expect(STYLES).toContain(".kf-chip.grau{background:");
    expect(STYLES).toContain(".kf-chip.gruen{background:");
    // « moyenné » n'est pas une FAUTE : jamais la couleur de l'alarme.
    expect(html).not.toContain("kf-chip rot");
    // Le cockpit du patron n'a pas le droit de diverger sur ce point non plus.
    expect(markup(GfPastille, { fuelModus: G.fuelModus, wochen: [A, B] })).toBe(html);
  });

  it("⑥ LES DEUX PORTES DISENT LE MÊME MOT — cockpit GF et écran Statistik", () => {
    // La leçon du n°46 : une règle qui vit à deux endroits diverge en silence.
    // Tant que `statistik/logic.js` n'héberge pas l'exemplaire unique (voir
    // `offen`), ce test EST le lien entre les deux copies.
    const G = buildGeld(mkData([mkWeek(A, MO_A), mkWeek(B, MO_B)]), null,
      { fuelwk: { [A]: proTagWoche(MO_A), [B]: wocheWoche() } });
    for (const w of [null, [A], [B], [A, B], []]) {
      expect(gfModusInfo(G.fuelModus, w), String(w)).toEqual(kraftstoffModusInfo(G.fuelModus, w));
      expect(markup(GfPastille, { fuelModus: G.fuelModus, wochen: w }), String(w))
        .toBe(markup(KraftstoffModusPastille, { fuelModus: G.fuelModus, wochen: w }));
    }
    // Le cockpit ne filtre aucune période : il qualifie TOUTES les semaines
    // qui versent, et son mot par défaut est donc « les deux ».
    expect(gfModusInfo(G.fuelModus)).toEqual({ modus: "gemischt", tag: 1, woche: 1, wochen: 2 });
  });

  it("⑪ SAIN, MESURÉ — le cockpit ne filtre rien, et n'a rien à filtrer", () => {
    // SOUPÇON REJOUÉ (03.09, 2e passe) : `GfCockpit` appelle la pastille SANS
    // `wochen` — elle qualifie donc TOUTES les clés de `fuelModus`, là où
    // l'écran Statistik ne retient que celles qui versent (`fuelBy > 0`,
    // `fuelWochenImZeitraum`). Une semaine présente dans `fuelwk` mais qui ne
    // verse aucun euro ferait alors parler un total auquel elle n'a pas
    // participé — un « gemittelt » gratuit sur le cockpit du patron.
    // PORTE ESSAYÉE : `buildGeld(data, null, { fuelwk })` avec un `fuelwk`
    // qui porte une semaine ABSENTE du plan (`Z`, 144 € de carburant).
    // MESURE : `fuelModus` ne contient QUE la semaine du plan. Le moteur
    // n'inscrit un régime que pour une semaine qu'il a réellement répartie ;
    // il n'existe donc pas de clé à 0 € à filtrer. L'écart entre les deux
    // écrans est SANS EFFET ici — il ne le reste que tant que cette phrase
    // tient, d'où ce garde-fou.
    const Z = "06.07-12.07.26";   // jamais dans `weeks`
    const G = buildGeld(mkData([mkWeek(A, MO_A)]), null, {
      fuelwk: { [A]: wocheWoche(), [Z]: { km: 900, l: 72, eur: 144, n: 3, fails: 0 } },
    });
    expect(Object.keys(G.fuelModus)).toEqual([A]);
    expect(Object.values(G.fuelBy).reduce((s, v) => s + v, 0)).toBeCloseTo(72, 6);
    // Donc : sans filtre (cockpit) et avec filtre (Statistik), le MÊME mot.
    expect(gfModusInfo(G.fuelModus)).toEqual(
      kraftstoffModusInfo(G.fuelModus, fuelWochenImZeitraum(G, "jahr", MO_A)));
    expect(markup(GfPastille, { fuelModus: G.fuelModus }))
      .toBe(markup(KraftstoffModusPastille, { fuelModus: G.fuelModus, wochen: fuelWochenImZeitraum(G, "jahr", MO_A) }));
    // Et les 144 € de Z ne sont entrés nulle part : rien à qualifier.
    expect(markup(GfPastille, { fuelModus: G.fuelModus })).not.toContain("(");
  });

  it("⑦ le mot est celui du moteur, pas une devinette de l'écran", () => {
    // Même semaine, même plan, même total : seul `proTag` change de main —
    // et la pastille bascule avec lui. Aucune heuristique d'écran ne pourrait
    // faire cette différence, c'est bien le moteur qui parle.
    const data = mkData([mkWeek(A, MO_A)]);
    const datiert = buildGeld(data, null, { fuelwk: { [A]: proTagWoche(MO_A) } });
    const gemittelt = buildGeld(data, null, { fuelwk: { [A]: wocheWoche() } });
    const summe = (G) => Math.round(Object.values(G.fuelBy).reduce((s, v) => s + v, 0) * 100);
    expect(summe(datiert)).toBe(summe(gemittelt));        // pas un centime d'écart
    const h1 = markup(KraftstoffModusPastille, { fuelModus: datiert.fuelModus, wochen: [A] });
    const h2 = markup(KraftstoffModusPastille, { fuelModus: gemittelt.fuelModus, wochen: [A] });
    expect(h1).not.toBe(h2);
    expect(h1).toContain("je Tag");
    expect(h2).toContain("gemittelt");
  });

  it("⑧ L'ÉCRAN RENDU — le cockpit GF pose le mot À CÔTÉ de l'euro qu'il somme", () => {
    // Le cockpit du patron, exécuté pour de vrai (`react-dom/server`) — pas
    // une lecture de son texte source. Son poste « Kraftstoff » reçoit la
    // somme que `buildGeld` vient de répartir, et le mot qui la qualifie.
    const G = buildGeld(mkData([mkWeek(A, MO_A)]), null, { fuelwk: { [A]: proTagWoche(MO_A) } });
    let kraftstoff = 0; for (const id in G.fuelBy) kraftstoff += +G.fuelBy[id] || 0;
    expect(Math.round(kraftstoff * 100)).toBe(7200);   // 72,00 € réellement sommés
    const zahlen = {
      kennzahlen: gfKennzahlen({ erloese: 0, lohn: 0, kraftstoff, kfzKosten: 0, verwaltungKosten: 0 }),
      kacheln: abteilungsKacheln({ kraftstoff: { betrag: kraftstoff } }),
      stundenJeName: new Map(), fuelModus: G.fuelModus,
      digest: { unbestaetigt: 0, belegeFehlen: 0, dokAb: 0, maNichtPlanbar: 0,
        baustellenMinus: 0, baustellenOhneErloes: 0, lnOffen: 0, matUeberfaellig: 0 },
    };
    const html = renderToStaticMarkup(createElement(ZahlenCockpit,
      { zahlen, mitarbeiter: [], noten: {}, ko: {}, akteur: "chefin" }));
    const iPosten = html.indexOf(">Kraftstoff<");
    const iChip = html.indexOf("Kraftstoff: je Tag");
    expect(iPosten, "le poste Kraftstoff est bien à l'écran").toBeGreaterThan(-1);
    expect(iChip, "et la pastille aussi").toBeGreaterThan(iPosten);
    // À CÔTÉ, pas à l'autre bout de la page : le montant du poste sépare les deux.
    expect(iChip - iPosten).toBeLessThan(200);
    expect(html.slice(iPosten, iChip)).toContain("72,00");
  });

  it("⑨ L'ÉCRAN RENDU — la Rentabilität pose le mot AU-DESSUS de la colonne qu'elle somme", () => {
    // L'onglet Rentabilität, exécuté pour de vrai. `geld` vient de `buildGeld`,
    // `res` de `rentabilitaetJeBaustelle` — les deux portes que l'écran de
    // production emploie, dans le même ordre (`useRentabilitaet`).
    const data = mkData([mkWeek(A, MO_A)]);
    const geld = buildGeld(data, null, { fuelwk: { [A]: proTagWoche(MO_A) } });
    const res = rentabilitaetJeBaustelle({
      einsaetze: geld.all, lohnBy: geld.lohnBy, fuelBy: geld.fuelBy, erloes: geld.erloes,
      kostenPositionen: [], decisions: {}, einstellungen: {},
      besondereKosten: 0, periode: "monat", ankerIso: MO_A, sortBy: "gewinn",
    });
    expect(Math.round(res.summe.kraftstoff * 100), "72,00 € sommés dans la colonne").toBe(7200);
    const ctx = {
      rentab: { res, geld }, periode: "monat", anker: MO_A,
      setPeriode: () => {}, setAnker: () => {}, sortBy: "gewinn", setSortBy: () => {},
      fin: null, setFin: null, rechnreg: null, toast: null, data, fuelwk: {}, ist: null,
      st: { alleKosten: [], zuordnungen: {}, einstellungen: {}, echterKraftstoff: null },
    };
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(RentabilitaetTab, { ctx, goto: () => {} })));
    const iChip = html.indexOf("Kraftstoff: je Tag");
    const iSpalte = html.indexOf(">Kraftstoff</th>");
    expect(iChip, "la pastille est à l'écran").toBeGreaterThan(-1);
    expect(iSpalte, "la colonne aussi").toBeGreaterThan(-1);
    // AU-DESSUS : la pastille précède l'en-tête de la colonne qu'elle qualifie.
    expect(iChip).toBeLessThan(iSpalte);
    expect(html, "et le chiffre qualifié est bien là").toContain("72,00");
  });
});
