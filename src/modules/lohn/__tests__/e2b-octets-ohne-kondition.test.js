// ============================================================
//  01.10.2026 · MISSION E2b — SANS KONDITION DATÉE, LES MÊMES OCTETS QU'HIER.
//
//  LA RÉFÉRENCE N'EST PAS CALCULÉE ICI. `e2b-octets-hier.json` a été produit
//  en jouant `e2b-welt.js#oktette` sur le commit 43fe18af, AVANT la mission
//  (arbre détaché, mêmes node_modules) : CSV du mois, DATEV, fichier Gesamt,
//  lignes DATEV, Lohn-Monat, Verlauf, détail, deux Stundenzettel, Statistik,
//  Büro et son DATEV, catégories payées, coût de planification (quatorze
//  sorties par mois). Chaque sortie
//  y est gardée par son sha256 et sa longueur ; `e2b-octets-hier.roh.json`
//  porte les octets eux-mêmes, pour LIRE un écart s'il en survient un.
//
//  CE BANC REJOUE LE MÊME MONDE sur le code d'aujourd'hui, dans les quatre
//  états où aucune version ne peut payer : rien posé (`null`), une liste lue
//  et vide (`[]`), des versions qui visent un autre homme ou un jour à venir,
//  une version reprise. Les octets doivent être identiques, sortie par sortie.
//
//  ET UN TÉMOIN POSITIF, sans lequel ce banc ne prouverait rien : une version
//  au 1er octobre DOIT changer les octets d'octobre.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { oktette, MA_A } from "./e2b-welt.js";
// BUGS-947 / L12 : l'autorite de la maison sur « quel jour etait-ce a Berlin ».
import { berlinTag, isoDay } from "../../../lib/dates.js";
import { konditionenAnwenden } from "../konditionen.js";

const HIER = JSON.parse(readFileSync(new URL("./e2b-octets-hier.json", import.meta.url), "utf8"));
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
// 07.10.2026 — LA SEULE RÉÉCRITURE ADMISE DE LA RÉFÉRENCE : le renommage des
// sigles ordonné par Wilfrid (« BE ( Bahnerder ) doit etre BAE et ATWS -B doit
// etre ATWS -BED »). Le code (250, 400) ne bouge pas, donc ni les heures ni les
// euros : seul le libellé imprimé change. La référence d'hier reste intacte ;
// une sortie qui diffère de son empreinte n'est admise que si ses OCTETS BRUTS
// d'hier (`.roh.json`), passés par cette règle et par elle seule, donnent
// exactement ceux d'aujourd'hui.
const ROH = JSON.parse(readFileSync(new URL("./e2b-octets-hier.roh.json", import.meta.url), "utf8"));
const nachSigleRegel = (s) => String(s).replace(/\b250 BE\b/g, "250 BAE").replace(/\bATWS B\b(?!ED)/g, "ATWS BED");
// ============================================================
//  16.10.2026 · BUGS-947 / L12 — CE BANC ÉTAIT ROUGE SUR LA BASE INTACTE
//  SOUS TZ=UTC, ET VERT SOUS TZ=EUROPE/BERLIN.
//
//  CE QUI DIFFÉRAIT, exactement : deux octets sur quatorze sorties, et
//  seulement dans `detail`. Les huit SEULS instants de toute la référence y
//  vivent, et les huit portent la même heure — `22:00:00.000Z`, c'est-à-dire
//  MINUIT À BERLIN. Ce sont les champs `monday` et `date` de la ligne de
//  détail : des objets `Date` construits par le monde du banc
//  (`e2b-welt.js`, par `new Date(2026, 8, 30)`), que `JSON.stringify` rend en
//  ISO UTC. La référence a été capturée à Berlin, donc minuit local y vaut
//  22:00Z la veille ; rejouée sous TZ=UTC, la même date rend 00:00Z du jour.
//  Pas un euro, pas une minute, pas un libellé : le FUSEAU DU LANCEUR, encodé
//  dans un marqueur de jour.
//
//  LA RÉFÉRENCE N'EST PAS RÉÉCRITE — ce serait faire taire le banc, et c'est
//  justement ce qu'elle existe pour interdire. Le procédé est celui que la
//  règle des sigles a établi le 07.10 : les OCTETS BRUTS d'hier passent par
//  une règle NOMMÉE, et par elle seule. Celle-ci ramène un instant à son JOUR
//  DE BERLIN, des deux côtés : `berlinTag` est l'autorité de la maison sur
//  « quel jour était-ce à Berlin », elle nomme le fuseau au lieu de l'hériter,
//  et c'est bien un jour que la ligne de détail veut dire.
//
//  LA RÈGLE EST ASYMÉTRIQUE, ET C'EST EXACTEMENT CE QUI EST VRAI. Chaque
//  côté est relu dans le fuseau QUI L'A PRODUIT : la référence par
//  `berlinTag`, puisqu'elle a été capturée à Berlin — ses huit instants sont
//  à 22:00Z, la signature de minuit à Berlin —, et la sortie du jour par son
//  jour LOCAL, puisque `e2b-welt.js` construit son monde avec `new Date(2026,
//  8, 30)`, donc par champs de calendrier locaux. Les ramener tous deux par
//  `berlinTag` ne suffirait pas : à l'est de Berlin (TZ=Pacific/Auckland),
//  minuit local tombe la VEILLE à Berlin, et la comparaison rougirait pour la
//  même raison, retournée. Les deux côtés nomment ainsi LE MÊME jour de
//  calendrier, quel que soit le lanceur — vérifié sous Europe/Berlin, UTC,
//  America/Los_Angeles et Pacific/Auckland.
//
//  CE QUE LA MESURE GARDE. Elle n'est consultée qu'en DERNIER, après
//  l'empreinte et après la règle des sigles : aucune sortie qui passe
//  aujourd'hui ne change de chemin. Et un jour qui bougerait VRAIMENT se voit
//  toujours — un Einsatz déplacé au 29 rend « 2026-09-29 » des deux côtés
//  d'une comparaison qui attend « 2026-09-28 ». Les treize autres sorties,
//  dont les quatre CSV et les deux Stundenzettel, restent comparées octet
//  pour octet : elles ne portent aucun instant, la règle ne peut rien y
//  toucher.
//
//  LE VRAI REMÈDE est ailleurs et n'est pas de ce lot : que `e2b-welt.js`
//  construise son monde sans hériter le fuseau. Il change les octets, donc il
//  demande une référence regardée à neuf — et la référence est une pièce de
//  campagne, prise à un commit nommé : la réécrire est une décision de la
//  coordination, pas d'un correcteur. Signalé au rapport.
// ============================================================
const ISO_INSTANT = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/g;
const tageVonBerlin = (s) => String(s).replace(ISO_INSTANT, (g) => berlinTag(g) || g);
const tageVonHier = (s) => String(s).replace(ISO_INSTANT,
  (g) => { const d = new Date(g); return Number.isNaN(d.getTime()) ? g : isoDay(d); });
const MONATE = ["2026-09", "2026-10"];
// ============================================================
//  28.10.2026 · R3.4 G1 — LA TROISIÈME RÈGLE NOMMÉE. Les lignes du Nachweis
//  s'additionnent au total : une heure d'Urlaub/Krank/UP payée n'est plus
//  AUSSI dans la ligne Grundlohn, elle ne vit que sur sa ligne de catégorie.
//  Mesuré ici : seuls `nachweisA` des deux mois bougent, et seulement
//  `lohnkosten.grundlohn.stunden` / `.summe` (−8 h, −120 € : l'Urlaub du
//  monde). Le total, les catégories, les CSV, DATEV : pas un octet.
//  La règle : les octets d'hier d'un Nachweis, relus, la ligne Grundlohn
//  diminuée des lignes de catégorie payées, réécrits — et rien d'autre.
// ============================================================
const nachG1Regel = (s) => {
  let d; try { d = JSON.parse(s); } catch { return s; }
  const L = d && d.lohnkosten;
  if (!L || !L.grundlohn || !L.kategorien) return s;
  const bez = Object.values(L.kategorien).filter((k) => k && k.bezahlt);
  L.grundlohn.stunden = Math.round((L.grundlohn.stunden - bez.reduce((x, k) => x + (+k.stunden || 0), 0)) * 100) / 100;
  L.grundlohn.summe = Math.round((L.grundlohn.summe - bez.reduce((x, k) => x + (+k.summe || 0), 0)) * 100) / 100;
  return JSON.stringify(d);
};

const vergleichen = () => {
  const abweichend = [];
  for (const monat of MONATE) {
    const o = oktette(monat);
    for (const [k, ref] of Object.entries(HIER.monate[monat])) {
      if (o[k] == null) { abweichend.push(`${monat} ${k} fehlt`); continue; }
      if (sha(o[k]) === ref.sha256 && o[k].length === ref.laenge) continue;
      const roh = ROH[monat] && ROH[monat][k];
      if (roh != null && nachSigleRegel(roh) === o[k]) continue;
      // En dernier : le marqueur de jour, ramene a son jour de Berlin des deux
      // cotes. Voir la note de `nachTagesRegel` ci-dessus.
      if (roh != null && tageVonBerlin(nachSigleRegel(roh)) === tageVonHier(o[k])) continue;
      // G1 : seulement les Nachweise, seulement la ligne Grundlohn.
      if (roh != null && /^nachweis/.test(k) && nachG1Regel(nachSigleRegel(roh)) === o[k]) continue;
      abweichend.push(`${monat} ${k}`);
    }
  }
  return abweichend;
};

afterEach(() => { konditionenAnwenden(null); });

describe("E2b OCTETS : la référence vient bien d'hier", () => {
  it("elle porte son commit et les quatorze sorties des deux mois", () => {
    expect(HIER.commit).toBe("43fe18af");
    for (const monat of MONATE) expect(Object.keys(HIER.monate[monat]).length, monat).toBe(14);
  });
});

describe("E2b OCTETS : sans Kondition datée, pas un octet ne bouge", () => {
  it("rien posé (`null`)", () => {
    konditionenAnwenden(null);
    expect(vergleichen()).toEqual([]);
  });
  it("une liste lue et vide (`[]`)", () => {
    konditionenAnwenden([]);
    expect(vergleichen()).toEqual([]);
  });
  it("des versions qui ne s'appliquent à personne de ce monde", () => {
    konditionenAnwenden([
      { id: "x1", mitarbeiterId: "e2b-fremd", art: "grundlohn", wert: 99, gueltigAb: "2026-01-01" },
      { id: "x2", mitarbeiterId: MA_A.id, art: "grundlohn", wert: 99, gueltigAb: "2027-01-01" },
      // Le supplément de tous vaut pour TOUT le monde : seule une date à venir
      // le laisse sans effet (mesuré : au 01.01.2026, le code 425 s'imprime
      // aux deux Stundenzettel, et c'est juste).
      { id: "x3", art: "zusatz_global", schluessel: "425", wert: 9, gueltigAb: "2027-01-01" },
    ]);
    expect(vergleichen()).toEqual([]);
  });
  it("une version reprise", () => {
    konditionenAnwenden([{ id: "x4", mitarbeiterId: MA_A.id, art: "grundlohn", wert: 99,
      gueltigAb: "2026-01-01", zurueckgenommen: { am: "t", von: "Lohn Beispiel", grund: "Irrtum" } }]);
    expect(vergleichen()).toEqual([]);
  });
});

describe("E2b OCTETS : le témoin positif", () => {
  it("une version au 1er octobre change les octets d'octobre, et le banc le voit", () => {
    konditionenAnwenden([{ id: "w1", mitarbeiterId: MA_A.id, art: "grundlohn", wert: 16.5, gueltigAb: "2026-10-01" }]);
    const ab = vergleichen();
    expect(ab).toContain("2026-10 csvMonat");
    expect(ab).toContain("2026-10 csvDatev");
    expect(ab).toContain("2026-10 nachweisA");
    expect(ab, "Q-E2B-Beispiel n'a pas de version").not.toContain("2026-10 nachweisB");
    expect(ab, "le Stundenzettel de septembre ne bouge pas").not.toContain("2026-09 nachweisA");
  });
});
