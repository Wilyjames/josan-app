// ============================================================
//  LAUF 4 · LA TABLE DES CHEMINS DU SOIR, MESURÉE (lot K3).
//
//  La table dit à un geste QUOI citer pour que son soir soit jugé. Une table de
//  chemins morts serait pire qu'absente : elle ferait écrire des citations que
//  l'oracle ne résout pas, et `vergleich.mjs` classe cela en A — un faux rouge
//  posé de nos propres mains (`l'oracle ne porte pas le chemin … cité par …`).
//  Ce banc exige donc, SUR L'ORACLE RÉEL :
//
//   · que les 28 soirs × 23 compteurs donnent 644 chemins, et que CHACUN pointe
//     sur une valeur qui existe vraiment dans `orakel.json` ;
//   · que la règle des candidats ne propose RIEN qu'elle ne puisse justifier :
//     les deux faux positifs trouvés à la main (« doubles Ausgaben », qui compte
//     un sous-ensemble, et « Anfragen nr 20 », qui nomme un objet) restent
//     écartés AVEC leur motif ;
//   · qu'une citation proposée porte le nombre DÉJÀ ÉCRIT dans le Drehbuch, et
//     jamais un nombre de l'oracle à la place : poser une citation ne doit
//     changer aucun chiffre ;
//   · qu'aucune citation ne soit proposée sur un compteur dont le sol ne parle
//     jamais — l'oracle n'y a pas d'attente, et citer son zéro serait citer un
//     silence ;
//   · que `nombreNu` lise les formes réelles du Drehbuch et refuse ce qui n'est
//     pas un nombre (« 13:00-19:00 », « 250,00 € beantragt »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  nombreNu, LECTEURS, ECARTEURS, tableDerLeiten, kandidatenFinden, cheminsLaufen,
} from "../../../scripts/v10/lauf4/orakel-chemins.mjs";
import { ORAKEL_STANDARD } from "../../../scripts/v10/lauf4/orakel-soir.mjs";
import { liesDrehbuch } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const ORAKEL = JSON.parse(readFileSync(ORAKEL_STANDARD, "utf8"));
const TABLE = tableDerLeiten(ORAKEL);
const { gesten } = liesDrehbuch();
const KAND = kandidatenFinden(gesten, TABLE);
/** La valeur à un chemin pointé : c'est ainsi qu'on prouve qu'un chemin n'est pas mort. */
const pfad = (o, p) => p.split(".").reduce((x, k) => (x == null ? undefined : x[k]), o);

describe("LAUF 4 · la table des chemins du soir (K3)", () => {
  it("① 28 soirs × 23 compteurs = 644 chemins, et aucun n'est mort", () => {
    expect(TABLE.soirs.length).toBe(28);
    expect(TABLE.compteurs.length).toBe(23);
    expect(TABLE.lignes.length).toBe(644);
    for (const l of TABLE.lignes) {
      const p = l.chemin.replace(/^orakel\.json#/, "");
      expect(pfad(ORAKEL, p), `chemin mort : ${l.chemin}`).not.toBeUndefined();
      expect(pfad(ORAKEL, p)).toEqual(l.wert);
    }
  });

  it("② les compteurs nuls aux 28 soirs sont nommés, et chacun dit POURQUOI", () => {
    // MESURÉ, pas décrété : un compteur nul aux 28 soirs. Cette liste a déjà bougé une
    // fois sous ce banc, et c'est ainsi qu'elle doit se lire : le 14.10, la décision
    // « le sol déclare les retenues, il ne les exécute plus » a fait passer trois
    // compteurs de la paie de « parle » à « nul », et le rouge de ce banc était la
    // nouvelle, pas une panne. Si elle rebouge, c'est encore le sol qu'il faut lire.
    expect([...TABLE.solMuet].sort()).toEqual([
      "lohnFreigabe.freigegeben", "lohnFreigabe.zurueckgenommen",
      "lohnKlaerung.faelle", "lohnKlaerung.offen",
      "lohnabzuege.anzahl", "lohnabzuege.summe", "vorschuesse.abgezogen",
    ]);
    // Et les deux familles ne disent pas la même chose : l'acte déclaré ailleurs que le
    // sol n'exécute plus, et l'objet qui ne naît que d'un geste.
    const art = (c) => TABLE.solMuetGrund[c].art;
    expect(art("lohnabzuege.summe")).toBe("declare");
    expect(TABLE.solMuetGrund["lohnabzuege.summe"].quelle).toBe("orakel.json#abzuege");
    expect(art("vorschuesse.abgezogen")).toBe("declare");
    expect(art("lohnKlaerung.offen")).toBe("sans_objet");
    expect(art("lohnFreigabe.freigegeben")).toBe("sans_objet");
    for (const c of TABLE.solMuet) expect(String(TABLE.solMuetGrund[c].grund).length).toBeGreaterThan(20);
    // Et les dix-neuf autres parlent : au moins un soir non nul chacun.
    for (const c of TABLE.compteurs) {
      if (TABLE.solMuet.includes(c)) continue;
      expect(TABLE.parCompteur.get(c).some((x) => !!x.wert), `${c} est nul aux 28 soirs`).toBe(true);
    }
  });

  it("③ `nombreNu` lit les formes réelles et refuse ce qui n'est pas un nombre", () => {
    expect(nombreNu(290)).toBe(290);
    expect(nombreNu("8 400 €")).toBe(8400);
    expect(nombreNu("43 605,48")).toBe(43605.48);
    expect(nombreNu("1 300 €")).toBe(1300);
    expect(nombreNu("8.400")).toBe(8400);
    expect(nombreNu("13:00-19:00")).toBeNull();
    expect(nombreNu("250,00 € beantragt")).toBeNull();
    expect(nombreNu("bestätigt")).toBeNull();
    expect(nombreNu(null)).toBeNull();
    expect(nombreNu("")).toBeNull();
  });

  it("④ les deux faux positifs trouvés à la main restent écartés, avec leur motif", () => {
    const parGeste = (id, idx) => KAND.ecartees.find((e) => e.geste === id && e.index === idx);
    // « doubles Ausgaben » = 0 : la famille correspond, mais il compte les sorties EN
    // DOUBLE, pas les sorties. L'oracle dérive 24 ce soir-là : sans cette garde, la
    // règle annoncerait un écart de 24 qui n'existe pas.
    const d = parGeste("2026-12-14|material|materiallage|B08#woche3", 2);
    expect(d, "« doubles Ausgaben » n'est plus écarté").toBeTruthy();
    expect(d.grund).toMatch(/sous-ensemble/);
    // « Anfragen nr 20 » = 1 : un objet, pas un compteur.
    const a = parGeste("2026-11-27|mitarbeiter|anfrage-wiederholt|nr20#v3", 0);
    expect(a, "« Anfragen nr 20 » n'est plus écarté").toBeTruthy();
    expect(a.grund).toMatch(/num(é|e)ro d'objet/);
    // Et chaque écarté porte un motif : rien ne disparaît en silence.
    for (const e of KAND.ecartees) expect(String(e.grund || "").length, `écarté sans motif : ${e.geste}`).toBeGreaterThan(0);
  });

  it("⑤ une citation proposée ne change aucun chiffre, et son chemin tient", () => {
    // Il n'y en a plus aucune depuis la décision du 14.10 : la seule qui existait
    // (09.12, « Kraftstoff-Abzüge total » = 290 → `lohnabzuege.summe`) porte sur un
    // compteur que le sol n'exécute plus, et la règle l'écarte désormais avec ce motif.
    // L'essai ne l'exige donc pas ; il exige que CELLES QUI VIENDRAIENT soient saines.
    for (const p of KAND.posables) {
      // Le nombre proposé est celui que le Drehbuch porte DÉJÀ.
      expect(nombreNu(p.wert)).toBe(p.lu);
      expect(Number(p.soll)).toBe(p.lu);
      // Et le chemin pointe sur cette même valeur dans l'oracle.
      expect(pfad(ORAKEL, p.orakel.replace(/^orakel\.json#/, ""))).toEqual(p.soll);
      // Le geste et la valeur existent, au bon index, dans le fichier nommé.
      const g = gesten.find((x) => x.id === p.geste);
      expect(g, `geste absent : ${p.geste}`).toBeTruthy();
      expect(`${g.tag}.${g.quelle}.json`).toBe(p.fichier);
      expect(String(g.erwartet.werte[p.index].was)).toBe(p.was);
      expect(g.erwartet.werte[p.index].orakel ?? null).toBeNull();
    }
  });

  it("⑥ aucune citation n'est proposée sur un compteur que le sol ne décrit pas", () => {
    for (const p of [...KAND.posables, ...KAND.ecarts]) {
      expect(TABLE.solMuet, `${p.compteur} : citer un silence`).not.toContain(p.compteur);
    }
    // Celui du 03.12 (« Klärungen ouvertes » = 15 contre un oracle muet) est bien
    // rangé dans les écartés, avec la raison, et non présenté comme un écart à arbitrer.
    const k = KAND.ecartees.find((e) => e.geste === "2026-12-03|lohn|klaerungen-lesen|2026-11#v3");
    expect(k).toBeTruthy();
    expect(k.grund).toMatch(/le sol laisse ce compteur nul aux 28 soirs/);
    expect(k.grund).toMatch(/son zéro est un silence, pas une attente/);
  });

  it("⑦ la dérivation complète tourne sur les sources du dépôt", () => {
    const r = cheminsLaufen({});
    expect(r.table.lignes.length).toBe(644);
    expect(r.gesten).toBe(gesten.length);
    expect(r.quellen.orakel).toMatch(/orakel\.json$/);
    // Chaque lecteur du dictionnaire nomme un compteur qui existe vraiment.
    for (const l of LECTEURS) expect(TABLE.compteurs, `lecteur orphelin : ${l.compteur}`).toContain(l.compteur);
    expect(ECARTEURS.length).toBeGreaterThan(0);
  });
});
