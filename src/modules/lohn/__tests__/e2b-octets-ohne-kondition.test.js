import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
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
import { csvDeutsch } from "../../../lib/export/brand.js";
import { geldLinie } from "../../../lib/lohn.js";

const HIER = JSON.parse(readFileSync(new URL("./e2b-octets-hier.json", import.meta.url), "utf8"));
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
// 07.10.2026 — LA SEULE RÉÉCRITURE ADMISE DE LA RÉFÉRENCE : le renommage des
// sigles ordonné par Proprietaire (« BE ( Bahnerder ) doit etre BAE et ATWS -B doit
// etre ATWS -BED »). Le code (250, 400) ne bouge pas, donc ni les heures ni les
// euros : seul le libellé imprimé change. La référence d'hier reste intacte ;
// une sortie qui diffère de son empreinte n'est admise que si ses OCTETS BRUTS
// d'hier (`.roh.json`), passés par cette règle et par elle seule, donnent
// exactement ceux d'aujourd'hui.
const ROH = JSON.parse(readFileSync(new URL("./e2b-octets-hier.roh.json", import.meta.url), "utf8"));
const nachSigleRegel = (s) => String(s).replace(/\b250 BE\b/g, "250 BAE").replace(/\bATWS B\b(?!ED)/g, "ATWS BED");
// 28.10.2026 — LA DEUXIÈME RÉÉCRITURE ADMISE, même procédé : l'Inhaber-Entscheid
// « Zulage-Stunden zählen nicht in Ges. Lohn Stunden » (VORLAGE-NACHWEIS.md §5,
// note datée). Elle ne touche QU'UN champ, celui des deux Stundenzettel :
// `kopf.gesLohnStunden` prend la valeur de `kopf.grundlohnStunden` d'hier. Pas
// un euro, pas une autre heure, pas un libellé ; toute autre différence rougit.
const nachInhaberGesLohn = (s) => {
  let o; try { o = JSON.parse(s); } catch { return s; }
  if (!o || !o.kopf || !("gesLohnStunden" in o.kopf)) return s;
  o.kopf.gesLohnStunden = o.kopf.grundlohnStunden;
  return JSON.stringify(o);
};
// 31.10.2026 — LA TROISIÈME RÉÉCRITURE ADMISE, même procédé : l'Inhaber-Entscheid
// « l azk ab/aufbau c est par rapport au grundlohn » (30.10., confirmé le 31.10.,
// `fix/inhaber-azk-grundlohn-css`). Elle ne touche QUE l'objet `azk` des deux
// Stundenzettel et n'y fait qu'AJOUTER trois champs, tirés des octets d'hier eux-mêmes :
// `grundlohn` = le taux de la ligne Grundlohn imprimée, `aufbauEuro`/`abbauEuro` = les
// heures d'hier × ce taux (`geldLinie`). Pas une heure, pas un autre euro ; toute autre
// différence rougit. Sans Grundlohn (taux 0), rien n'est ajouté, comme dans `nachweis.js`.
const nachInhaberAzkGrundlohn = (s) => {
  let o; try { o = JSON.parse(s); } catch { return s; }
  if (!o || !o.kopf || !o.azk || !o.lohnkosten || !o.lohnkosten.grundlohn) return s;
  const satz = Number(o.lohnkosten.grundlohn.satz) || 0;
  if (!(satz > 0)) return s;
  o.azk.grundlohn = satz;
  o.azk.aufbauEuro = geldLinie(o.azk.aufbau * satz);
  o.azk.abbauEuro = geldLinie(o.azk.abbau * satz);
  return JSON.stringify(o);
};
const nachRegeln = (roh) => nachInhaberAzkGrundlohn(nachInhaberGesLohn(nachSigleRegel(roh)));
// 07.11.2026 — LA QUATRIÈME RÉÉCRITURE ADMISE (lohn-mineurs, C.aud-lohn DEMANDE 07:24 n°1, esprit de la
// décision 39 « le papier dit ce que la paie a fait », comme m11) : un mois payé à DEUX taux de Grundlohn
// — ici Q-E2B-Beispiel, octobre, 8 h « 150 SA » au taux explicite 20 € + 8 h « 100 SI » à 14 € — imprimait
// « 16 h · 14 € · 272 € » (16 × 14 = 224). `lohnkosten.grundlohn` reçoit désormais `versionen`, une ligne par
// taux. La règle ne touche QUE ce champ, et seulement côté AUJOURD'HUI : elle l'ôte si, et seulement si, ses
// heures et ses euros refont EXACTEMENT la ligne d'hier (stunden, summe). Pas une heure, pas un euro, pas un
// autre champ ne bouge ; toute autre différence rougit. La référence d'hier reste intacte.
const M11_FELD = (o) => o && o.lohnkosten && o.lohnkosten.grundlohn;
const ohneM11Versionen = (s) => {
  let o; try { o = JSON.parse(s); } catch { return s; }
  const g = M11_FELD(o); if (!g || !Array.isArray(g.versionen)) return s;
  const R = (x) => Math.round(x * 100) / 100;
  if (R(g.versionen.reduce((t, v) => t + v.stunden, 0)) !== g.stunden || R(g.versionen.reduce((t, v) => t + v.summe, 0)) !== g.summe) return s;
  delete g.versionen; return JSON.stringify(o);
};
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
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers CSV de la paie
// écrivent Dezimalkomma + CRLF (`brand.js#csvDeutsch`). Ce changement est VOULU et nommé, comme
// la règle des sigles ci-dessus : la référence d'hier, passée par la MÊME fonction, doit redonner
// l'octet d'aujourd'hui. Seules les sorties CSV y passent ; tout autre écart reste rouge.
const nachE064Regel = (k, s) => (["csvMonat", "csvDatev", "csvLohnGesamt", "bueroDatev"].includes(k) ? csvDeutsch(s) : s);

const vergleichen = () => {
  const abweichend = [];
  for (const monat of MONATE) {
    const o = oktette(monat);
    for (const [k, ref] of Object.entries(HIER.monate[monat])) {
      if (o[k] == null) { abweichend.push(`${monat} ${k} fehlt`); continue; }
      if (sha(o[k]) === ref.sha256 && o[k].length === ref.laenge) continue;
      const roh = ROH[monat] && ROH[monat][k];
      if (roh != null && nachRegeln(roh) === ohneM11Versionen(o[k])) continue;   // 07.11.2026 : la quatrième réécriture admise (m11, versionen)
      if (roh != null && nachRegeln(roh) === o[k]) continue;
      if (roh != null && nachE064Regel(k, nachRegeln(roh)) === o[k]) continue;   // train-r35 28.10.2026 : les deux réécritures admises (Inhaber Ges. Lohn, E06-4), chacune nommée
      // En dernier : le marqueur de jour, ramene a son jour de Berlin des deux
      // cotes. Voir la note de `nachTagesRegel` ci-dessus.
      if (roh != null && tageVonBerlin(nachRegeln(roh)) === tageVonHier(o[k])) continue;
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
  it("m11 (07.11) : octobre de Q-E2B-Beispiel porte bien deux versions, et la règle n'efface rien d'autre", () => {
    konditionenAnwenden(null);
    const o = JSON.parse(oktette("2026-10").nachweisB);
    expect(o.lohnkosten.grundlohn.versionen.map((v) => [v.satz, v.stunden, v.summe])).toEqual([[20, 8, 160], [14, 8, 112]]);
    const faux = JSON.parse(oktette("2026-10").nachweisB); faux.lohnkosten.grundlohn.versionen[0].summe += 1;
    expect(JSON.parse(ohneM11Versionen(JSON.stringify(faux))).lohnkosten.grundlohn.versionen, "des versions qui ne refont pas la ligne restent").toHaveLength(2);
    expect(JSON.parse(ohneM11Versionen(JSON.stringify(o))).lohnkosten.grundlohn.versionen, "des versions qui refont la ligne s'ôtent").toBeUndefined();
  });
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
