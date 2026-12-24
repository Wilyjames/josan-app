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
import { lehrenFuer, LEHRE_BEREICHE } from "../../lib/erfahrung/lehren.js";
import { clean } from "../../lib/format.js"; import { blockHatEinsatz } from "../../lib/woche.js";   // rev-erfahrung F17 : la MÊME règle « Kasten actif » que `aktiveBaustellenNamen`

const txt = (v) => clean(v == null ? "" : String(v));

/** Chaque domaine mène à SON écran : une leçon de logement ne doit pas
 *  renvoyer au Leistungsnachweis. */
export const LEHRE_ZIEL = Object.freeze({ ln: "ln", unterkunft: "unterkunft", material: "material", plan: "plan" });

/**
 *  LES LEÇONS DE LA SEMAINE AFFICHÉE — fonction PURE.
 *
 *  @param lehren      la liste du magasin : `null` s'il ne l'a pas rendue,
 *                     `undefined` si personne ne l'a demandée.
 *  @param baustellen  les chantiers de la semaine, avec leur client quand on
 *                     le connaît : `[{ name, kunde }]` ou `["nom"]`.
 *  @returns `undefined` tant que rien n'est lu, `null` si le magasin s'est tu,
 *           sinon la liste des leçons qui valent ici.
 */
export function lektionenFuerLage(lehren, { baustellen = [] } = {}) {
  if (lehren === undefined) return undefined;
  if (lehren === null) return null;

  const orte = (Array.isArray(baustellen) ? baustellen : [])
    .map((b) => (typeof b === "string" ? { name: b, kunde: "" } : (b || {})))
    .filter((b) => txt(b.name));

  const aus = [];
  const gesehen = new Set();

  // UN CONTEXTE PAR CHANTIER, ET AUCUN AUTRE.
  // `lehrenFuer` juge chaque leçon contre ce contexte : c'est lui qui sait
  // qu'un champ inconnu rend « unklar » et qu'un champ contraire exclut.
  //
  // PAS DE CONTEXTE VIDE, et la première version en portait un, « pour les
  // leçons de métier ». Il n'en existe aucune : `lehrePruefen` refuse une
  // leçon sans portée (`ohne_geltung`). Ce contexte-là ne connaissait donc
  // AUCUN champ, et sous lui toute leçon tombait dans « unklar » — y compris
  // celle qui dit le contraire de ce chantier-ci. Le filtre ne filtrait plus
  // rien, et la Lage aurait compté toute la mémoire de la maison.
  //
  // Sans chantier nommé, la liste est donc VIDE, et c'est un zéro honnête :
  // il n'y a pas de situation à laquelle rattacher une leçon.
  const kontexte = orte.map((b) => ({ kontext: { kunde: txt(b.kunde) || null }, ort: b }));

  for (const bereich of LEHRE_BEREICHE) {
    const jeOrt = kontexte.map(({ kontext, ort }) => ({ ort, r: lehrenFuer({ lehren, bereich, kontext }) }));
    for (const art of ["treffen", "unklar"]) for (const { ort, r } of jeOrt) {
      if (r == null) continue;
      const nimm = (eintrag, stand) => {
        const l = eintrag.lehre;
        // Une même leçon vue par deux chantiers reste UNE leçon ; on garde la
        // première, et le chantier qui l'a fait apparaître.
        const schluessel = `${bereich}|${txt(l.id)}`;
        if (gesehen.has(schluessel)) return;
        gesehen.add(schluessel);
        aus.push({
          id: txt(l.id), bereich,
          // Le texte est celui que l'humain a écrit : ce n'est PAS une clé.
          text: txt(l.text),
          baustelle: ort ? txt(ort.name) : null,
          kunde: ort ? txt(ort.kunde) || null : null,
          quelle: l.quelle && typeof l.quelle === "object" ? { ...l.quelle } : null,
          stand,
          // Ce qui manque pour trancher. Vide pour une leçon qui s'applique.
          fehlt: Array.isArray(eintrag.fehlt) ? [...eintrag.fehlt] : [],
          ziel: { view: LEHRE_ZIEL[bereich] || null, anker: "erfahrung.lehren" },
        });
      };
      // mod-erfahrung 1 : « treffen » D'ABORD, sur TOUS les chantiers. Un chantier au client inconnu, lu le premier, rendait « unklar » la leçon qu'un autre chantier de la semaine établit.
      for (const e of r[art]) nimm(e, art);
      // `geschlossen` n'entre pas : une leçon close ne réapparaît pas.
    }
  }
  return aus;
}

/** Les chantiers d'une semaine, avec leur client — ce que l'écran passe à la
 *  fonction ci-dessus. rev-erfahrung F17 : seuls les Kästen qui portent un Einsatz (`blockHatEinsatz`, la règle de
 *  `aktiveBaustellenNamen`) et seulement leurs jours NON storniert (n°116 : storniert = storniert partout) — sinon la
 *  Lage comptait les leçons d'un Kasten vide ou annulé que la bande ne montre pas. Un client se lit sur un jour
 *  non storniert ; un Kasten du même nom sans client prend celui d'un Kasten frère. */
export function baustellenDerWoche(week) {
  if (!week || !Array.isArray(week.blocks)) return [];
  const aus = new Map(), storno = (d) => !!d && txt(d.status) === "Storniert";
  for (const b of week.blocks) {
    const days = b && Array.isArray(b.days) ? b.days : [], name = b ? txt((b.titles || []).find(Boolean)) : "";
    if (!name || !blockHatEinsatz({ days: days.map((d) => (storno(d) ? null : d)), pers: (b.pers || []).map((p) => ({ ...(p || {}), perDay: ((p && p.perDay) || []).map((x, i) => (storno(days[i]) ? null : x)) })) })) continue;
    const kunde = txt(days.filter((d) => d && !storno(d)).map((d) => d.kunde).find((k) => txt(k))), alt = aus.get(name.toLowerCase());
    if (!alt) aus.set(name.toLowerCase(), { name, kunde }); else if (!alt.kunde && kunde) alt.kunde = kunde;
  }
  return [...aus.values()];
}
