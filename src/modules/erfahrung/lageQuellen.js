// ============================================================
//  SMART · LOT J — LES LEÇONS QUI VALENT POUR LA SEMAINE AFFICHÉE.
//  (Concept version 2, §3 ligne Erfahrung, §5 et §9.1.)
//
//  La Lage compte une dimension « Erfahrung » (`quellen.lektionen`) et la bande
//  porte au plus deux rappels. Les deux ont besoin de LA MÊME liste : les
//  leçons qui s'appliquent aux chantiers de la semaine qu'on regarde, et aux
//  clients de ces chantiers. Deux lectures séparées donneraient deux comptes.
//
//  LA PARTIE PURE VIT ICI, le crochet au-dessous. Un banc doit pouvoir jouer
//  cette règle sans monter react-query ni un DOM — c'est ce que la maison
//  exige depuis `unterweisung-stand.js` (« la première version l'avait laissé
//  dans le module qui interroge la table, et le banc mourait sur "window is
//  not defined" avant d'avoir joué une seule assertion »).
//
//  ============================================================
//  LES TROIS SORTIES DE `lehrenFuer` SONT GARDÉES.
//
//  `treffen` : rien ne contredit, tout ce qui compte est connu.
//  `unklar`  : rien ne contredit, mais un champ de la portée est INCONNU ici.
//              Sa règle écrit pourquoi il faut quand même la montrer, et avec
//              le nom du champ qui manque. Elle entre, marquée comme telle.
//  `geschlossen` : close. Elle N'ENTRE PAS, et c'est la seule exclusion :
//              « une leçon close ne réapparaît pas ».
//
//  `lehren == null` rend `null` : le magasin n'a pas répondu. La Lage dira
//  « nicht gemessen », jamais « aucune leçon » — `undefined` et `null` et `[]`
//  sont trois choses différentes, et c'est tout le sujet.
// ============================================================
import { geltungFehlt, lehreGelesen, GELTUNG_FELDER, LEHRE_BEREICHE } from "../../lib/erfahrung/lehren.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js"; import { funktionsCode } from "../../lib/funktionen.js";
import { clean, slug } from "../../lib/format.js"; import { blockHatEinsatz } from "../../lib/woche.js";   // rev-erfahrung F17 : la MÊME règle « Kasten actif » que `aktiveBaustellenNamen`

const txt = (v) => clean(v == null ? "" : String(v));

/** Chaque domaine mène à SON écran : une leçon de logement ne doit pas
 *  renvoyer au Leistungsnachweis. */
export const LEHRE_ZIEL = Object.freeze({ ln: "ln", unterkunft: "unterkunft", material: "material", plan: "plan" });
/** L'endroit de cet écran qui montre la leçon. 26.12 : au Wochenplan, la carte « Lehren für diese Woche » (« erfahrung.lehren » n'y existe pas, « Zur Lehre » restait en haut de la page). */
export const LEHRE_ANKER = Object.freeze({ plan: "planung.lehren" });
export const lehreZiel = (bereich) => ({ view: LEHRE_ZIEL[bereich] || null, anker: LEHRE_ANKER[bereich] || "erfahrung.lehren" });

/**
 *  LES LEÇONS DE LA SEMAINE AFFICHÉE — fonction PURE.
 *
 *  @param lehren      la liste du magasin : `null` s'il ne l'a pas rendue,
 *                     `undefined` si personne ne l'a demandée.
 *  @param baustellen  les chantiers de la semaine, avec leur client quand on
 *                     le connaît : `[{ name, kunde }]` ou `["nom"]`.
 *  @param heute       le jour de Berlin (AAAA-MM-JJ), pour dire quand le chantier revient.
 *  @param erlaubt     les écrans du profil : le renvoi mène alors à un écran qu'il peut ouvrir ; absent : l'écran du domaine.
 *  @returns `undefined` tant que rien n'est lu, `null` si le magasin s'est tu,
 *           sinon la liste des leçons qui valent ici.
 */
export function lektionenFuerLage(lehren, { baustellen = [], heute = berlinTag(new Date()), erlaubt = null } = {}) {
  if (lehren === undefined) return undefined;
  if (lehren === null) return null;

  // UN CONTEXTE PAR CHANTIER, ET AUCUN AUTRE. Pas de contexte vide : `lehrePruefen` refuse une leçon sans portée, un tel
  // contexte rendrait donc toute la mémoire de la maison « unklar ». Sans chantier nommé, la liste est vide, honnêtement.
  // 26.12 : le contexte porte TOUS les clients et toutes les fonctions du chantier ; hier, le premier client seul (la leçon
  // du second manquait) et aucune fonction (une leçon « SiPo » restait « vielleicht » alors que le plan nomme ses SiPo).
  const orte = (Array.isArray(baustellen) ? baustellen : [])
    .map((b) => (typeof b === "string" ? { name: b, kunde: "" } : (b || {})))
    .filter((b) => txt(b.name)).map((b) => {
      const kunden = (Array.isArray(b.kunden) && b.kunden.length ? b.kunden : [b.kunde]).map(txt).filter(Boolean), tage = Array.isArray(b.tage) ? b.tage : [];
      return { name: txt(b.name), kunden, kontext: { kunde: kunden.map((k) => slug(k)), funktion: (b.funktionen || []).map(funktionKey) }, tag: tage.find((t) => t >= heute) || null, vorbei: tage.length > 0 && !tage.some((t) => t >= heute) };
    });

  const aus = [];
  for (const roh of lehren) {
    const m = gemerkt(roh);
    if (!m || m.l.stand === "geschlossen") continue;   // une leçon close ne réapparaît pas
    const { l, geltung } = m, passt = [];
    for (const ort of orte) { const fehlt = geltungFehlt(geltung, ort.kontext, gleichKey); if (fehlt) passt.push({ ort, fehlt }); }
    if (!passt.length) continue;
    // « treffen » D'ABORD, sur tous les chantiers (mod-erfahrung 1) ; puis celui qui revient le plus tôt
    const sicher = passt.filter((x) => !x.fehlt.length), hier = (sicher.length ? sicher : passt).map((x, i) => ({ ...x, i })).sort((a, b) => wann(a.ort) - wann(b.ort) || nachTag(a.ort, b.ort) || a.i - b.i);
    const erst = hier[0], kunde = erst.ort.kunden.find((k) => slug(k) === geltung.kunde) || erst.ort.kunden[0] || null;
    aus.push({
      id: txt(l.id), bereich: l.bereich,
      text: txt(l.text),   // écrit par un humain : ce n'est PAS une clé
      baustelle: erst.ort.name, kunde,
      // Une même leçon vue par deux chantiers reste UNE leçon : elle les nomme tous (26.12 : hier, la bande du second chantier se taisait).
      orte: hier.map((x) => x.ort.name), tag: erst.ort.tag, vorbei: erst.ort.vorbei,
      quelle: l.quelle && typeof l.quelle === "object" ? { ...l.quelle } : null,
      stand: sicher.length ? "treffen" : "unklar",
      fehlt: [...erst.fehlt],
      ziel: lehreZiel(l.bereich),
      am: txt(l.am), nr: orte.indexOf(erst.ort),
    });
  }
  // L'ORDRE (26.12) : ce qui vaut sûrement, puis ce qui vient ; un chantier fini cette semaine passe derrière.
  const bereichNr = (x) => LEHRE_BEREICHE.indexOf(x.bereich);
  aus.sort((a, b) => (a.stand === "treffen" ? 0 : 1) - (b.stand === "treffen" ? 0 : 1) || wann(a) - wann(b) || nachTag(a, b) || bereichNr(a) - bereichNr(b) || a.nr - b.nr || b.am.localeCompare(a.am) || a.id.localeCompare(b.id));
  // JAMAIS DEUX FOIS LA MÊME : la même phrase gardée dans deux domaines se dit une fois, et nomme les chantiers des deux.
  const je = new Map();
  for (const x of aus) {
    delete x.nr; delete x.am;
    const k = slug(x.text), da = je.get(k);
    if (!da) je.set(k, x); else { if (da.stand === x.stand) da.orte = einmal([...da.orte, ...x.orte]); da.bereiche = einmal([...(da.bereiche || [da.bereich]), x.bereich]); da.ids = einmal([...(da.ids || [da.id]), x.id]); }   // `bereiche` : l'écran de l'autre domaine la montre aussi
  }
  return [...je.values()].map((x) => (Array.isArray(erlaubt) ? { ...x, ziel: lehreOffenFuer(x, erlaubt) || { view: null, anker: null } } : x));
}
/** L'écran où CE profil peut agir sur la leçon : celui du domaine, sinon le Wochenplan, sinon le projet ; `null` : aucun. Jamais un bouton vers un écran fermé. */
export function lehreOffenFuer(l, erlaubt) {
  const ok = new Set(Array.isArray(erlaubt) ? erlaubt : []), b = [l.bereich, ...(l.bereiche || [])].find((x) => ok.has(LEHRE_ZIEL[x]));
  return b ? lehreZiel(b) : ok.has("plan") ? lehreZiel("plan") : ok.has("projekte") ? { view: "projekte", anker: null } : null;
}
const wann = (o) => (o.tag ? 0 : o.vorbei ? 2 : 1), nachTag = (a, b) => String(a.tag || "").localeCompare(String(b.tag || ""));
const funktionKey = (f) => funktionsCode(f) || slug(f), gleichKey = (a, b) => a === b;
/** Une leçon se relit une fois, pas une fois par domaine, par chantier et par dessin (26.12 : 60 chantiers × 400 leçons = 144 ms à chaque rendu). Le magasin remplace un objet changé, il ne le modifie jamais. */
const GEMERKT = new WeakMap();
function gemerkt(roh) {
  if (!roh || typeof roh !== "object") return null;
  if (!GEMERKT.has(roh)) { const l = lehreGelesen(roh); GEMERKT.set(roh, l ? { l, geltung: Object.fromEntries(GELTUNG_FELDER.map((f) => [f, l.geltung[f] ? (f === "funktion" ? funktionKey(l.geltung[f]) : slug(l.geltung[f])) : null])) } : null); }
  return GEMERKT.get(roh);
}

/** Les chantiers d'une semaine, avec leur client — ce que l'écran passe à la
 *  fonction ci-dessus. rev-erfahrung F17 : seuls les Kästen qui portent un Einsatz (`blockHatEinsatz`, la règle de
 *  `aktiveBaustellenNamen`) et seulement leurs jours NON storniert (n°116 : storniert = storniert partout) — sinon la
 *  Lage comptait les leçons d'un Kasten vide ou annulé que la bande ne montre pas. Un client se lit sur un jour
 *  non storniert ; un Kasten du même nom sans client prend celui d'un Kasten frère. 
 *  26.12 : dazu, seulement quand le plan les connaît : `kunden` (deux clients ou plus), `funktionen` (les postes) et `tage` (les jours, ISO). */
export function baustellenDerWoche(week) {
  if (!week || !Array.isArray(week.blocks)) return [];
  const aus = new Map(), storno = (d) => !!d && txt(d.status) === "Storniert", montag = berlinTag(week.monday);
  for (const b of week.blocks) {
    const days = b && Array.isArray(b.days) ? b.days : [], name = b ? txt((b.titles || []).find(Boolean)) : "";
    if (!name) continue;
    const rein = days.map((d) => (storno(d) ? null : d)), pers = (b.pers || []).map((p) => ({ ...(p || {}), perDay: ((p && p.perDay) || []).map((x, i) => (storno(days[i]) ? null : x)) }));
    if (!blockHatEinsatz({ days: rein, pers })) continue;
    const kunden = rein.map((d) => txt(d && d.kunde)).filter(Boolean), zellen = pers.flatMap((p) => p.perDay.filter(Boolean));
    let o = aus.get(name.toLowerCase());
    if (!o) aus.set(name.toLowerCase(), o = { name, kunde: "", kunden: [], funktionen: [], tage: [] });
    o.kunden.push(...kunden); o.funktionen.push(...zellen.flatMap((x) => [txt(x.funktion), txt(x.zweitfunktion)]).filter(Boolean));
    if (montag) rein.forEach((d, i) => { if (blockHatEinsatz({ days: [d], pers: pers.map((p) => ({ perDay: [p.perDay[i]] })) })) o.tage.push(berlinTagPlus(montag, i)); });
  }
  return [...aus.values()].map(({ name, kunden, funktionen, tage }) => {
    const k = einmal(kunden), f = einmal(funktionen), t = einmal(tage).sort();
    return { name, kunde: k[0] || "", ...(k.length > 1 ? { kunden: k } : {}), ...(f.length ? { funktionen: f } : {}), ...(t.length ? { tage: t } : {}) };
  });
}
const einmal = (l) => [...new Set(l)];
