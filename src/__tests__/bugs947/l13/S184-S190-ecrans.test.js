// ============================================================
//  BUGS-947 · L13 — LES SEPT MEDIUM D ECRAN QUI N AVAIENT PAS DE ROUGE.
//
//  POURQUOI CE BANC EXISTE, ET C EST UN DEFAUT DE MON PROPRE RAPPORT.
//  J ai relance toute la suite du lot contre les SOURCES DE LA BASE pour
//  verifier la promesse du rapport : « chaque correction HIGH et MEDIUM est
//  mesuree sur le code d AVANT ». 48 defauts sur 70 rougissent. SEPT MEDIUM
//  ne rougissaient pas du tout : S184-1, S188-7, S188-8, S189-2, S189-3,
//  S190-3, S190-4. Tous les sept vivent dans un `useMemo` ou un gestionnaire
//  de JSX que rien n exporte — je les avais corriges sans les mesurer, et le
//  rapport l affirmait quand meme. La promesse etait fausse ; la voici tenue.
//
//  DEUX MESURES PAR DEFAUT, parce qu une seule ne suffirait pas :
//   ① LE TEXTE de la source — elle pince la forme corrigee ET REFUSE
//     l ancienne. C est la methode que la maison emploie deja pour les
//     chemins qu aucun export ne traverse (w269-das-bett-einer-anderen-
//     baustelle, k311-les-ancres-du-module). Elle est faible — elle garde un
//     chemin, pas un calcul — et elle est rouge sur la base, ce qui est
//     exactement ce qu on lui demande ici.
//   ② LA REGLE elle-meme, rejouee a cote sur des nombres : elle dit ce que
//     la ligne corrigee CALCULE, et elle rougit sur l ancienne formule.
//
//  Aucune donnee reelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { nennerWert } from "../../../modules/statistik/wirtschaft.js";
import { zahlAusDe } from "../../../lib/format.js";
import { berlinTag } from "../../../lib/dates.js";

const lis = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const AKTE = lis("../../../modules/projekte/components/AkteAnsicht.jsx");
const WIRT = lis("../../../modules/statistik/components/Wirtschaft.jsx");
const COCK = lis("../../../modules/statistik/components/WirtschaftCockpit.jsx");
// AUD-D17-005 (04.11.2026) : la série des recettes a quitté l écran pour
// `erloesBewegungen` (modules/statistik/wirtschaft.js), lue sur le registre entier.
const WLOG = lis("../../../modules/statistik/wirtschaft.js");

// ------------------------------------------------------------
//  S184-1 (M) — « Nichts offen » sans avoir lu un seul document
// ------------------------------------------------------------
describe("S184-1 — la phrase la plus rassurante ne se pose plus sur une ignorance", () => {
  it("l ecran ne conclut plus des qu un abgleich existe", () => {
    expect(AKTE, "l ancienne condition ne revient pas")
      .not.toMatch(/dokumente === null && !abgleich \? null : out/);
    expect(AKTE).toMatch(/return dokumente === null \? null : out;/);
  });

  it("et la regle : documents non lus ⇒ aucune conclusion, abgleich ou pas", () => {
    // La ligne corrigee, rejouee. `out` vide veut dire « rien d ouvert » :
    // c est la phrase « Nichts offen — nichts, was jemand entscheiden
    // müsste ». La rendre sans avoir lu les documents est un mensonge.
    const neu = (dokumente, out) => (dokumente === null ? null : out);
    const alt = (dokumente, abgleich, out) => (dokumente === null && !abgleich ? null : out);
    const ABG = { akte: { nummer: "P-L13-001" } };

    expect(alt(null, ABG, []), "l ancienne version AFFIRMAIT « rien d ouvert »").toEqual([]);
    expect(neu(null, []), "la nouvelle se tait et dit qu elle charge").toBeNull();
    // Et quand les documents SONT lus, rien ne change :
    expect(neu([], [])).toEqual([]);
    expect(neu([{ id: "d1" }], [{ art: "dokument" }])).toEqual([{ art: "dokument" }]);
  });
});

// ------------------------------------------------------------
//  S188-7 / S188-8 (M) — un ecran ne regarde plus deux chantiers
// ------------------------------------------------------------
describe("S188-7 / S188-8 — le chantier lu est celui de la LIGNE, partout", () => {
  it("un seul chantier effectif est calcule, et c est celui de la ligne", () => {
    expect(WIRT).toMatch(/const selEff = zeile \? zeile\.baustelle : "";/);
  });

  it("les sept lectures passent par lui, et aucune ne lit plus `sel` nu", () => {
    // Le defaut : `sel` est ce que le selecteur porte, `zeile` ce que le
    // tableau a vraiment retenu. Les deux divergent (une ligne filtree, un
    // chantier disparu), et l ecran additionnait alors les couts d un
    // chantier avec les recettes d un autre.
    for (const motif of [
      /clean\(k\.baustelle\) === clean\(selEff\)/,
      // AUD-D17-005 : le filtre des factures vit dans `erloesBewegungen`, qui
      // reçoit `selEff` — et la part de la Baustelle (`rechnungsAnteil`).
      /erloesBewegungen\(geld, forderungen, selEff\)/,
      /clean\(b\.baustelle\) === clean\(selEff\)/,
      /\{ \.\.\.form, baustelle: selEff, ursacheArt:/,
      /befundAnlegen\(\{ \.\.\.form, baustelle: selEff,/,
    ]) expect(WIRT, String(motif)).toMatch(motif);
    expect(WLOG).toMatch(/const q = rechnungsAnteil\(r, baustelle\);/);
    expect(WLOG).toMatch(/if \(!\(q > 0\) \|\| !datum\) continue;/);
    // Et les listes de dependances suivent, sinon le memo garderait l ancien.
    expect(WIRT).toMatch(/\[kostenPositionen, selEff\]/);
    // R3.4 S1 : la série lit `zeile` (kostenJeTag), plus les seules positions.
    // AUD-D17-005 : + `geld` (le registre entier des factures).
    expect(WIRT).toMatch(/\[geld, forderungen, zeile, selEff, achse, res\.periode, anker\]/);   // mod-statistik 11 (11.11.2026) : la série lit aussi la fenêtre de la période affichée — même exigence, deux dépendances de plus
    expect(WIRT).toMatch(/\[qB\.data, selEff\]/);
    // L ancienne forme a disparu de ces cinq endroits.
    expect(WIRT).not.toMatch(/clean\(k\.baustelle\) === clean\(sel\)\)/);
    expect(WIRT).not.toMatch(/\{ \.\.\.form, baustelle: sel,/);
  });

  it("et la regle : sans ligne retenue, le chantier effectif est VIDE", () => {
    // Pas « le dernier selectionne » : vide. Un ecran sans ligne ne doit pas
    // continuer a chiffrer un chantier que le tableau ne montre plus.
    const selEff = (zeile) => (zeile ? zeile.baustelle : "");
    expect(selEff(null)).toBe("");
    expect(selEff(undefined)).toBe("");
    expect(selEff({ baustelle: "P-L13-BS" })).toBe("P-L13-BS");
  });
});

// ------------------------------------------------------------
//  S189-2 (M) — la serie des recettes lisait un seul champ
// ------------------------------------------------------------
describe("S189-2 — une facture dit son net, son brut et son restant", () => {
  it("le fakture se lit du net, puis du brut, puis du restant", () => {
    expect(COCK || WIRT).toBeTruthy();
    // AUD-D17-005 : même ordre (net, puis brut), dans `serienRechnungen` ;
    // le dernier repli est désormais encaissé + restant (= le facturé), plus
    // le seul restant. La série lit ensuite `r.netto` × la part de la Baustelle.
    expect(WLOG).toMatch(/netto: f\.netto != null \? \+f\.netto : \(f\.betrag != null \? \+f\.betrag : R2\(\(\+f\.eingNetto \|\| 0\) \+ \(\+f\.offen \|\| 0\)\)\)/);
    expect(WLOG).toMatch(/const fakturiert = R2\(\(\+r\.netto \|\| 0\) \* q\);/);
    expect(WLOG).not.toMatch(/art: "erloes_fakturiert",\s*betrag: \+?[a-z]\.offen/);
    // L ancienne lecture — le seul `offen` — ne revient pas.
    expect(WIRT).not.toMatch(/art: "erloes_fakturiert",\s*\n\s*betrag: f\.offen,/);
  });

  it("et l encaisse devient sa propre serie, au lieu de manquer", () => {
    // AUD-D17-005 : l encaissé reste sa propre série, dans `erloesBewegungen`.
    expect(WLOG).toMatch(/const eingegangen = R2\(\(\+r\.eingNetto \|\| 0\) \* q\);/);
    expect(WLOG).toMatch(/art: "erloes_eingegangen"/);
  });

  it("et la regle : une facture payee ne vaut plus ZERO de chiffre d affaires", () => {
    // Le defaut mesure. `offen` est le RESTANT DU : une facture entierement
    // payee a `offen: 0`, et la serie du chiffre d affaires facture la
    // comptait donc zero. La courbe du CA baissait quand les clients
    // payaient.
    const alt = (f) => f.offen;
    const neu = (f) => (f.netto != null ? +f.netto : (f.betrag != null ? +f.betrag : +f.offen || 0));
    const payee = { nr: "R-1", netto: 10000, betrag: 11900, offen: 0, eingNetto: 10000 };
    expect(alt(payee), "zero de chiffre d affaires sur une facture payee").toBe(0);
    expect(neu(payee), "dix mille facturee, et c est un fait").toBe(10000);
    // Les replis tiennent, dans l ordre.
    expect(neu({ betrag: 11900, offen: 500 })).toBe(11900);
    expect(neu({ offen: 500 })).toBe(500);
    expect(neu({}), "rien de lisible vaut zero, pas NaN").toBe(0);
    // Et l encaisse est un AUTRE fait, lu de son propre champ.
    expect(+payee.eingNetto || 0).toBe(10000);
  });
});

// ------------------------------------------------------------
//  S189-3 (M) — le mois d une mesure
// ------------------------------------------------------------
describe("S189-3 — le mois d une mesure est un vrai mois, lu a Berlin", () => {
  it("l ecran prend le jour de Berlin, et l ancre ne sert que de repli", () => {
    expect(WIRT).toMatch(/monat: berlinTag\(anker \|\| new Date\(\)\)\.slice\(0, 7\)/);
    expect(WIRT).toMatch(/import \{ berlinTag \} from "\.\.\/\.\.\/\.\.\/lib\/dates\.js";/);
  });

  it("et la regle : une cle de semaine ou d annee n est PAS un mois", () => {
    // Le defaut : `String(res.ankerKey).slice(0, 7)`. Une ancre de semaine
    // rend « 2026-W0 », une ancre d annee « 2026 » — et `monatsTor` commence
    // par `if (!/^\d{4}-\d{2}$/.test(monat)) return`, donc la garde du mois
    // clos ne s appliquait PAS : la mesure entrait dans un mois paye.
    const estUnMois = (x) => /^\d{4}-\d{2}$/.test(x);
    const alt = (ankerKey) => String(ankerKey || "").slice(0, 7);
    expect(estUnMois(alt("2026-W05")), "une semaine passait la garde").toBe(false);
    expect(estUnMois(alt("2026")), "une annee aussi").toBe(false);
    expect(estUnMois(alt("")), "et une ancre vide aussi").toBe(false);
    // La nouvelle lecture rend TOUJOURS un mois, quelle que soit l ancre.
    const neu = (ancre) => berlinTag(ancre).slice(0, 7);
    for (const d of ["2026-01-31T23:30:00Z", "2026-06-30T22:30:00Z", "2026-12-31T23:00:00Z"])
      expect(estUnMois(neu(new Date(d))), d).toBe(true);
  });

  it("et l heure d ete ne fait pas glisser le mois", () => {
    // 30.06 22:30 UTC = 01.07 00:30 a Berlin (CEST, +2) : le mois est juillet.
    expect(berlinTag(new Date("2026-06-30T22:30:00Z")).slice(0, 7)).toBe("2026-07");
    // 31.01 23:30 UTC = 01.02 00:30 a Berlin (CET, +1) : le mois est fevrier.
    expect(berlinTag(new Date("2026-01-31T23:30:00Z")).slice(0, 7)).toBe("2026-02");
  });
});

// ------------------------------------------------------------
//  S190-3 / S190-4 (M) — les saisies du cockpit
// ------------------------------------------------------------
describe("S190-3 / S190-4 — le cockpit lit un prix allemand avec l analyseur", () => {
  it("il delegue, et ne refait plus sa propre lecture", () => {
    expect(COCK).toMatch(/const zahlAus = \(s\) => zahlAusDe\(s\);/);
    // L ancienne lecture — `.replace(/\./g, "")` avant la virgule — mangeait
    // le point decimal de « 1150.50 » et rendait 115050.
    expect(COCK).not.toMatch(/\.replace\(\/\\\.\/g, ""\)\.replace\(",", "\."\)/);
    // L13 : depuis l unification, il la prend a sa SOURCE et non plus au
    // module voisin — ce qui compte reste qu il ne la reecrive pas.
    expect(COCK).toMatch(/zahlAusDe \} from "\.\.\/\.\.\/\.\.\/lib\/format\.js"/);
  });

  it("et la regle : les trois ecritures de la maison donnent le MEME nombre", () => {
    const alt = (s) => {
      const t = String(s == null ? "" : s).trim().replace(/\./g, "").replace(",", ".");
      return t === "" || isNaN(+t) ? null : +t;
    };
    expect(alt("1150.50"), "cent quinze mille cinquante").toBe(115050);
    expect(zahlAusDe("1150.50")).toBe(1150.5);
    expect(zahlAusDe("1.150,50")).toBe(1150.5);
    expect(zahlAusDe("1150,50")).toBe(1150.5);
    // Et une absence reste une absence, dans les deux versions.
    expect(zahlAusDe("")).toBeNull();
    expect(zahlAusDe("k.A.")).toBeNull();
  });

  it("S189-5 / S189-6, deja mesures, tiennent dans le meme ecran", () => {
    // Garde de voisinage : la part de periode ne doit pas se re-arrondir.
    expect(COCK).toMatch(/ctx\.periode === "woche" \? 12 \/ 52 : 1 \/ 30;/);
    expect(COCK).not.toMatch(/R2\(12 \/ 52\)/);
  });

  it("S189-8, deja mesure : les quatre seuils se refusent vides ou mal ranges", () => {
    expect(COCK).toMatch(/if \(v === "" \|\| v == null \|\| !Number\.isFinite\(\+v\)\)/);
    expect(COCK).toMatch(/Orange ab Marge muss unter Grün ab Marge liegen\./);
  });
});

// ------------------------------------------------------------
//  Et le denominateur, pour memoire : lui, il EST exporte
// ------------------------------------------------------------
describe("S189-1 — le denominateur se lit de la comparaison, pas d un mot fige", () => {
  it("les trois denominateurs rendent chacun SA valeur", () => {
    const z = { anzahl: 7, tage: 12, koepfe: 3 };
    expect(nennerWert(z, "schicht")).toBe(7);
    expect(nennerWert(z, "einsatztag")).toBe(12);
    expect(nennerWert(z, undefined), "le defaut de la maison").toBe(12);
  });
});
