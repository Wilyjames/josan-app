// ============================================================
//  21.10.2026 · Wortlaut 555 · Proprietaire — UN MATÉRIEL, UN NOM ; UNE UNITÉ,
//  UNE FAMILLE.
//
//  « Uniformise egalement tout les mot qui se ressemble partout...she
//  scheiben , scheiben unsv, erdungsgarnitur usw..va dans le planung regarde
//  tout ce qui n es pas uniformiser et uniformise... »
//
//  LE DÉFAUT. Une ligne du plan se rattachait à l'article du Lager par son
//  `artikelId`, sinon par l'égalité EXACTE du nom plié (`normName`, casse et
//  espaces). « Sh2 Scheiben » ne trouvait donc pas « SH2 Scheibe » : la ligne
//  devenait « nicht im Bestand », l'alerte de pénurie la comptait comme un
//  article inconnu, et le Lagerist lisait deux matériels là où il n'y en a
//  qu'un.
//
//  LA RÈGLE. Un nom se lit par sa CLÉ : minuscules, umlauts dépliés, lettres
//  et chiffres séparés (« Sh2 » = « SH 2 »), ponctuation tombée, la faute
//  connue « sh » devant une voyelle redevient « sch » (« Sheiben »), le
//  pluriel allemand courant tombe (Scheiben = Scheibe, Baken = Bake), et les
//  sigles de la maison se rangent sous leur mot (EG = Erdungsgarnitur,
//  Feste Absperrung = FA, GSM-R = GMSR, El6 Tafel = EL6 Signal : règle de
//  Proprietaire du 16.10, `scripts/dispo/kw43-material-artikel.mjs`).
//
//  JAMAIS DEVINER. Un nom ne se rattache qu'à UN SEUL article : l'identifiant
//  posé d'abord, le nom exact ensuite, puis la clé, puis le début de la clé
//  (« Sh2 » → « SH2 Scheibe », jamais l'inverse). Quand deux articles répondent (« FA » seul :
//  Normal, Magnet, Weiche ; « ATWS » seul : quatre variantes), rien n'est
//  rattaché et les candidats sont rendus : la question reste à un humain.
//
//  La précision d'une ligne survit : « Sh2 Scheiben mit
//  Schienenbefestigung » s'écrit « SH2 Scheibe (mit Schienenbefestigung) »,
//  la forme que la KW 43 porte déjà en production.
// ============================================================
import { clean } from "../../lib/format.js";
import { dayDate, isoDay } from "../../lib/dates.js"; import { lagerZuordnenAn, zuordnungFinden } from "../../lib/hotfixLagerZuordnen1215.js";   // hotfix:lager_zuordnen_1215 (AUS) : la Zuordnung de la Leitung, lue après le nom exact
import { gsmrSigle } from "../../lib/materialGsmr1218.js";   // fix:material_gsmr_1218 (AUS) : « Orange-GSMR » = GSM-R

const UMLAUT = { ä: "ae", ö: "oe", ü: "ue", ß: "ss" };

/** Le texte plié : minuscules, umlauts dépliés, lettres et chiffres
 *  séparés, tout le reste devient une espace. */
function falten(s) {
  return String(s == null ? "" : s).toLowerCase()
    .replace(/[äöüß]/g, (c) => UMLAUT[c])
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/([a-z])(\d)/g, "$1 $2").replace(/(\d)([a-z])/g, "$1 $2")
    .replace(/[^a-z0-9]+/g, " ").trim()
    .replace(/\bsh(?=[aeiou])/g, "sch");
}

/** Le pluriel allemand courant tombe : -en, -e, -n. Un mot court ou un
 *  nombre reste tel quel (« Box », « TD », « 1000 »). */
const stamm = (w) => (/^\d+$/.test(w) || w.length <= 3 ? w : w.replace(/(en|e|n)$/, ""));

/** Les sigles de la maison, rangés sous une seule clé. Les deux côtés (le
 *  plan ET l'article) passent par la même table : l'ordre n'a pas d'effet. */
const SIGLEN = Object.freeze({
  "eg": "erdungsgarnitur",
  "fest absperrung": "fa",
  "gsm r": "gsmr",
  "gmsr": "gsmr",
  "el 6 tafel": "el 6 signal",
});

/** Le nom sans sa précision : « SH2 Scheibe (mit Schienenbefestigung) » et
 *  « Sh2 Scheiben mit Schienenbefestigung » rendent la même `basis`. */
export function materialBasis(name) {
  let s = clean(name).replace(/\s+/g, " ");
  let zusatz = "";
  const klammer = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(s);
  if (klammer && clean(klammer[1])) { s = clean(klammer[1]); zusatz = clean(klammer[2]); }
  const mit = /^(.*?\S)\s+(mit\s+.+)$/i.exec(s);
  if (mit) { s = clean(mit[1]); zusatz = zusatz ? `${clean(mit[2])} ${zusatz}` : clean(mit[2]); }
  return { basis: s, zusatz };
}

/** La clé de comparaison d'un nom de matériel (jamais affichée). Gardée en
 *  mémoire : chaque ligne du Verlauf la demande pour chaque article. */
const SCHLUESSEL = new Map();
export function materialSchluessel(name) {
  const roh = String(name == null ? "" : name);
  if (SCHLUESSEL.has(roh)) return gsmrSigle(SCHLUESSEL.get(roh));
  const w = falten(roh).split(" ").filter(Boolean).map(stamm).join(" ");
  const k = SIGLEN[w] || w;
  if (SCHLUESSEL.size > 5000) SCHLUESSEL.clear();
  SCHLUESSEL.set(roh, k);
  return gsmrSigle(k);
}

const exakt = (s) => String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");
const woerter = (k) => (k ? k.split(" ") : []);
const istPraefix = (kurz, lang) => kurz.length > 0 && kurz.length < lang.length
  && kurz.every((w, i) => w === lang[i]);
/** Un début de clé assez long pour RATTACHER : deux mots (« sh 2 ») ou un
 *  mot de quatre lettres (« gleismagnet »). « sh » ou « lf » seuls ne
 *  rattachent rien ; ils rendent seulement leurs candidats. */
const genugLang = (k) => k.length > 1 || (k[0] || "").length >= 4;

/**
 *  L'article du Lager que ce nom désigne.
 *  → `{ artikel, weg, kandidaten }` : `artikel` vaut `null` quand aucun ou
 *  plusieurs articles répondent ; `weg` dit comment il a été trouvé (« id »,
 *  « name », « schluessel », « praefix ») ; `kandidaten` porte les articles
 *  entre lesquels un humain doit trancher.
 */
export function artikelZuName(name, inventar = [], artikelId = "") {
  const liste = (Array.isArray(inventar) ? inventar : []).filter((a) => a && a.id);
  const id = clean(artikelId);
  if (id) {
    const a = liste.find((x) => x.id === id);
    if (a) return { artikel: a, weg: "id", kandidaten: [] };
  }
  const roh = exakt(name);
  if (!roh) return { artikel: null, weg: null, kandidaten: [] };
  const genau = liste.filter((a) => exakt(a.name) === roh);
  if (genau.length === 1) return { artikel: genau[0], weg: "name", kandidaten: [] }; if (lagerZuordnenAn()) { const z = zuordnungFinden(name, liste, (n) => materialSchluessel(materialBasis(n).basis)); if (z) return { artikel: z, weg: "zuordnung", kandidaten: [] }; }   // hotfix:lager_zuordnen_1215 : AUS, rien n'est lu
  if (genau.length > 1) return { artikel: null, weg: null, kandidaten: genau };
  const schluessel = liste.map((a) => ({ a, k: materialSchluessel(a.name) }));
  const { basis } = materialBasis(name);
  for (const k of [...new Set([materialSchluessel(name), materialSchluessel(basis)])]) {
    if (!k) continue;
    const t = schluessel.filter((x) => x.k === k).map((x) => x.a);
    if (t.length === 1) return { artikel: t[0], weg: "schluessel", kandidaten: [] };
    if (t.length > 1) return { artikel: null, weg: null, kandidaten: t };
  }
  // Le début ne va que dans UN sens : un nom du plan plus COURT que l'article
  // (« Sh2 » → « SH2 Scheibe »). Un nom plus LONG dit des mots que l'article
  // ne porte pas (« ATWS Zollner Tandem ») : ils peuvent nommer une variante
  // (« ATWS Zollner TD »), et s'y rattacher serait déplacer un besoin d'un
  // article vers un autre sans un mot. Il reste une question.
  const kb = woerter(materialSchluessel(basis));
  const t = schluessel.filter((x) => istPraefix(kb, woerter(x.k))).map((x) => x.a);
  if (t.length === 1 && genugLang(kb)) return { artikel: t[0], weg: "praefix", kandidaten: [] };
  return { artikel: null, weg: null, kandidaten: t };
}

/** Le même article, sans tout le détail : pour les lecteurs qui ne veulent
 *  que l'article ou `null`. */
export const artikelFuerName = (name, inventar, artikelId = "") =>
  artikelZuName(name, inventar, artikelId).artikel;

/** Deux noms disent-ils le même matériel, sans catalogue pour trancher ?
 *  Seulement par la clé entière : le début d'un nom ne suffit pas ici. */
export function gleichesMaterial(a, b) {
  if (exakt(a) && exakt(a) === exakt(b)) return true;
  const ka = materialSchluessel(materialBasis(a).basis);
  return !!ka && ka === materialSchluessel(materialBasis(b).basis);
}

/** Le nom uniforme d'une ligne : le nom de l'article, et la précision de la
 *  ligne entre parenthèses. Une précision tapée en majuscules se relit en
 *  forme d'écran (« MIT BEFESTIGUNG » → « mit Befestigung »). */
export function einheitlicherName(name, artikel) {
  if (!artikel || !clean(artikel.name)) return clean(name);
  if (exakt(name) === exakt(artikel.name)) return clean(artikel.name);
  let { zusatz } = materialBasis(name);
  if (zusatz && exakt(zusatz) === exakt(materialBasis(artikel.name).zusatz)) zusatz = "";
  if (zusatz && /[A-ZÄÖÜ]/.test(zusatz) && zusatz === zusatz.toUpperCase()) {
    zusatz = zusatz.toLowerCase().replace(/(^|\s)([a-zäöüß])/g, (t, sp, c) => sp + c.toUpperCase())
      .replace(/(^|\s)Mit(?=\s)/g, "$1mit");
  }
  if (zusatz && materialSchluessel(zusatz) === materialSchluessel(artikel.name)) zusatz = "";
  return zusatz ? `${clean(artikel.name)} (${zusatz})` : clean(artikel.name);
}

// ------------------------------------------------------------
//  L'UNITÉ PAR SA FAMILLE. « m », « Meter », « lfm » : une unité. « Stk »,
//  « Stück » : une unité. « Box », « Boxen » : une unité. Mêmes noms de
//  famille que `logic.js#normEinheit` (« meter », « stück »), que cette
//  table élargit sans la contredire.
// ------------------------------------------------------------
const FAMILIEN = Object.freeze([
  ["meter", ["m", "meter", "mtr", "lfm", "lfd m", "lfdm", "laufmeter", "metern"]],
  ["stück", ["stk", "stueck", "stuck", "st", "stck", "stuecke", "stucke", "pcs"]],
  ["box", ["box", "boxen", "bx"]],
  ["kg", ["kg", "kilo", "kilogramm"]],
  ["rolle", ["rolle", "rollen"]],
  ["set", ["set", "sets", "satz", "saetze"]],
  ["paar", ["paar"]],
]);

/** La famille d'une unité, ou « » quand rien n'est écrit. Une unité que la
 *  table ne connaît pas se compare à elle-même, pliée. */
export function einheitFamilie(e) {
  const f = falten(e).replace(/\s+/g, " ").trim();
  if (!f) return "";
  for (const [familie, formen] of FAMILIEN) if (formen.includes(f) || formen.includes(f.replace(/ /g, ""))) return familie;
  return f;
}

/** Le mot d'écran d'une famille (« meter » → « Meter ») ; une unité hors
 *  table garde son texte. */
export function einheitWort(familie) {
  return ({ meter: "Meter", "stück": "Stück", box: "Box", kg: "kg", rolle: "Rolle", set: "Set", paar: "Paar" })[familie] || clean(familie);
}

/** L'unité de l'article, telle que le Lager l'écrit (« Stück » par défaut,
 *  comme le catalogue d'usine). */
export const artikelEinheit = (artikel) => clean(artikel && artikel.einheit) || "Stück";

// ------------------------------------------------------------
//  « VA DANS LE PLANUNG, REGARDE TOUT CE QUI N'EST PAS UNIFORMISÉ. »
//
//  Chaque ligne de matériel du plan dont le nom n'est pas le nom uniforme de
//  son article (ou qui n'en porte pas l'`artikelId`), regroupée par article
//  et par écriture : « Sh2 Scheiben → SH2 Scheibe, 7 Zeilen, 2 Wochen ».
//  Ce fichier ne réécrit RIEN : l'écran pose la question, un humain clique.
//
//  Deux cas restent HORS des groupes, parce qu'un clic les trancherait faux :
//   · un nom que plusieurs articles portent (« FA » seul) : `offen`, avec
//     ses candidats ;
//   · une ligne dont l'`artikelId` dit un article et le NOM un autre :
//     `widerspruch`. La renommer d'après l'identifiant déplacerait un
//     besoin d'un article vers un autre sans un mot.
//
//  24.10.2026 (relève KW44) — ET UN TROISIÈME, QUI NE SE DISAIT NULLE PART.
//  Un nom qu'AUCUN article ne porte (zéro candidat, ou un seul début de clé
//  trop court pour rattacher) sortait d'ici par un `return` muet : ni
//  `gruppen`, ni `offen`, ni `widerspruch`. L'écran fait pour poser ces
//  questions ne le montrait donc jamais, et la ligne ne vivait que comme un
//  « nicht im Bestand » dans la mosaïque. C'est le cas des DEUX lignes de
//  matériel COMPOSÉ de la KW44 (plusieurs articles dans une case : la clé est
//  plus longue que celle de chaque article et n'est le préfixe d'aucun), et
//  d'une faute d'orthographe qu'aucune règle ne rejoint. Elles forment
//  `unbekannt` : à créer au Lager, à réécrire, ou à scinder — une main
//  humaine, mais une main AVERTIE.
// ------------------------------------------------------------
export function namenVereinheitlichen(weeks, inventar = []) {
  const gruppen = new Map();
  const offen = new Map();
  const unbekannt = new Map();
  const widerspruch = [];
  for (const w of weeks || []) {
    if (!w || !w.tag) continue;
    (w.blocks || []).forEach((b, bi) => {
      if (!b) return;
      (b.mat || []).forEach((m, mi) => {
        const name = clean(m && m.name);
        if (!name) return;
        const dd = w.monday ? dayDate(w.monday, m.tag ?? 0) : null;
        const zeile = { tag: w.tag, bi, mi, datum: dd ? isoDay(dd) : "" };
        const treffer = artikelZuName(name, inventar, m.artikelId);
        if (!treffer.artikel) {
          const k = materialSchluessel(materialBasis(name).basis) || name;
          if (treffer.kandidaten.length > 1) {
            if (!offen.has(k)) offen.set(k, { name, kandidaten: treffer.kandidaten.map((a) => clean(a.name)), zeilen: [] });
            offen.get(k).zeilen.push(zeile);
          } else {
            //  Aucun article ne porte ce nom. Ce n'est pas une hésitation
            //  (`offen` garde celles-là, avec leurs candidats) : c'est un nom
            //  SANS article, et il se dit à part.
            if (!unbekannt.has(k)) unbekannt.set(k, { name, kandidaten: treffer.kandidaten.map((a) => clean(a.name)), zeilen: [] });
            unbekannt.get(k).zeilen.push(zeile);
          }
          return;
        }
        const art = treffer.artikel;
        if (treffer.weg === "id") {
          const nachName = artikelZuName(name, inventar).artikel;
          if (nachName && nachName.id !== art.id) { widerspruch.push({ ...zeile, name, artikel: clean(art.name), nachName: clean(nachName.name) }); return; }
        }
        const ziel = einheitlicherName(name, art);
        if (ziel === name && clean(m.artikelId) === art.id) return;
        const k = `${art.id}|${name}`;
        if (!gruppen.has(k)) gruppen.set(k, { artikelId: art.id, artikel: clean(art.name), von: name, ziel, zeilen: [] });
        gruppen.get(k).zeilen.push(zeile);
      });
    });
  }
  const mitWochen = (g) => ({ ...g, wochen: [...new Set(g.zeilen.map((z) => z.tag))] });
  return {
    gruppen: [...gruppen.values()].map(mitWochen)
      .sort((a, b) => a.artikel.localeCompare(b.artikel) || b.zeilen.length - a.zeilen.length),
    offen: [...offen.values()].map(mitWochen),
    unbekannt: [...unbekannt.values()].map(mitWochen),
    widerspruch,
  };
}

// ============================================================
//  11.11.2026 · REVUE c-material §17.23 — LE MOT QUI S'AJOUTE À UN NOMBRE,
//  EN UN SEUL ENDROIT.
//
//  Trois écrans écrivaient la même règle à la main (« le mot de l'unité, sauf
//  pour la pièce ») : la carte du Mitarbeiter (§17.11), la planche des
//  articles (§17.20) et la feuille d'Ausgabe par Baustelle, qui ne le disait
//  pas du tout — « im Lager: 50 », 50 de quoi ? Trois copies d'une règle font
//  trois règles : celle-ci vit ici, à côté de la table des familles, et les
//  trois écrans la lisent (leçon du n°288 : « une règle, un texte »).
//
//  POURQUOI LA PIÈCE SE TAIT : « 12 Stück im Lager » n'apprend rien à
//  personne — c'est le défaut du catalogue (`artikelEinheit`). « 50 Meter im
//  Lager », si. On écrit ce qui informe, et la famille décide (donc « Stck »,
//  « Stuck » et « pcs » se taisent aussi, §17.22).
// ============================================================
export function einheitZusatz(artikel) {
  const e = clean(artikelEinheit(artikel));
  return !e || einheitFamilie(e) === "stück" ? "" : ` ${e}`;
}

// ------------------------------------------------------------
//  11.11.2026 · revue c-material §17.28 — P004-01 SE JUGE SUR UNE UNITÉ,
//  PAS SUR UNE FICHE D'ARTICLE.
//
//  §17.22 a porté « une Stückzahl est un entier » aux quatre portes du
//  magasin, avec un juge qui lit l'unité de l'ARTICLE (`stueckGanzFehler`,
//  logic.js). Il manquait une CINQUIÈME porte, et elle ne peut pas être jugée
//  ainsi : une ligne de Verbrauch porte SON unité, que la maison sait
//  différente de celle de la fiche — c'est écrit en toutes lettres en fin de
//  `bewegung.js` (« un Verbrauch peut porter "Stück" pour un article dont la
//  fiche dit "m" »), et c'est la raison pour laquelle `offen` y vaut `null`
//  quand deux unités se rencontrent.
//
//  La règle vit donc ici, où vit déjà la table des familles, et elle prend
//  UNE UNITÉ. `stueckGanzFehler` (logic.js) en devient un lecteur : il lui
//  passe l'unité de la fiche. `bewegung.js` en est l'autre : il lui passe
//  celle de la ligne. Une seule phrase, un seul juge, deux lectures.
// ------------------------------------------------------------
export const STUECK_NICHT_GANZ = "Stückzahl muss eine ganze Zahl sein"; /* 37 (ba-21, tid4) : UN SEUL JUGE. Sous read_from["material:stueck_familien"] (stueckJuge.js l'enregistre), Paar et Set/Satz (P034-02) se comptent aussi entiers ici, aux cinq portes ; AUS = la prod d'aujourd'hui (Stück seul). Pur : sans enregistrement, AUS. */ let stueckFamilienLesen = () => false; export const stueckFamilienSchalterSetzen = (fn) => { stueckFamilienLesen = typeof fn === "function" ? fn : () => false; }; export const stueckFamilienAn = () => { try { return stueckFamilienLesen() === true; } catch { return false; } };
export function stueckGanzFehlerEinheit(einheit, menge) {
  const m = Number(menge);
  if (!Number.isFinite(m) || m <= 0) return "";
  const fam = einheitFamilie(clean(einheit) || "Stück"); return (fam === "stück" || (stueckFamilienAn() && (fam === "paar" || fam === "set"))) && !Number.isInteger(m) ? STUECK_NICHT_GANZ : "";
}

/** Z3 (25.12.) : der Name einer Zeile, deren Artikel fehlt oder keinen Namen hat. Vorher stand dort « undefined ». Dieselben Worte wie in meinMaterial (logic.js). */
export const artikelNameOder = (artikel, id) => {
  const t = (x) => { const s = String(x == null ? "" : x).trim(); return s === "undefined" || s === "null" ? "" : s; };
  return t(artikel && artikel.name) || t(id) || "Artikel ohne Namen";
};
/** Dasselbe für die Menge : « 10 Stück », ohne Zahl « Menge fehlt » (nie « undefined Stück », nie eine erfundene 0). */
export const mengeOder = (menge, einheit) => (menge == null || menge === "" || !Number.isFinite(Number(menge)) ? "Menge fehlt" : `${menge} ${einheit || "Stück"}`);
