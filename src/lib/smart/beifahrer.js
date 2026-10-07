// ============================================================
//  SMART v2 · LOT A · 07.10.2026 — LE BEIFAHRER : « JOSAN DENKT MIT », LA
//  BANDE EN TÊTE DE CHAQUE ÉCRAN. (Concept version 2, §2.2 et §5 ;
//  clauses 381, 384 réponses 5 et 7, 385.)
//
//  CE QUE LA BANDE DIT. Ce que CET écran a à décider, pour CE profil : les
//  tâches de la file unique dont le geste atterrit sur la vue affichée. Le
//  Kompass (`lib/kompass.js`) les a déjà jugées une fois (droit du profil,
//  report, refus, condition de clôture) ; ce fichier ne rejuge rien, il
//  FILTRE par la vue et RANGE en phrases. Trois au plus (§2.2 : « une à
//  trois phrases ») ; le reste se compte dans une pastille.
//
//  QUAND ELLE SE TAIT. Sur l'écran qui porte déjà le Kompass (la Lage, ou
//  l'écran d'accueil du profil tant que la Lage n'existe pas), la bande se
//  tait : deux fois la même liste sur un écran serait du bruit. Quand rien
//  n'atterrit ici mais que des choses pressent ailleurs, elle dit UNE ligne
//  qui mène à la Lage, le compte dans sa pastille. Quand rien ne presse
//  nulle part, elle se tait : « le silence quand il n'a rien à dire ».
//
//  TROIS ÉTATS, COMME PARTOUT. La file non lue (`welt` absent) n'est pas une
//  file vide : `gelesen: false`, et l'écran écrit qu'il n'a pas lu. Une tâche
//  « nicht gemessen » n'entre pas dans les phrases, elle se compte à part.
//
//  AUCUN NOMBRE DANS UNE PHRASE (règle de la maison) : les textes sont les
//  clés des règles, traduisibles ; les noms (chantier, personne, jour) et
//  les comptes voyagent à côté.
// ============================================================
import { kompassFuerProfil, KOMPASS_HEIMAT } from "../kompass.js";
import { dimensionVonRegel } from "./dimensionen.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Combien de phrases la bande montre avant la pastille « +n ». */
export const BEIFAHRER_MAX = 3;

/** Pourquoi la bande ne montre pas de phrase. `null` quand elle en montre. */
export const BEIFAHRER_GRUND = Object.freeze({
  NICHT_GELESEN: "nicht_gelesen",   // la file n'a pas été lue
  KOMPASS_HIER: "kompass_hier",     // l'écran porte déjà le Kompass
  ANDERSWO: "anderswo",             // rien ici, mais des tâches ailleurs
  NICHTS: "nichts",                 // rien ici, rien ailleurs
});

/** La vue qui porte le Kompass de ce profil : la Lage quand il l'a, sinon
 *  l'écran d'accueil de la table du Kompass. */
export function kompassAnsicht(profil, erlaubt) {
  const ok = new Set(Array.isArray(erlaubt) ? erlaubt : []);
  if (ok.has("lage")) return "lage";
  return KOMPASS_HEIMAT[txt(profil)] || null;
}

/** Les noms d'une tâche, hors du texte : chantier, jour, personne, objets,
 *  sans doublon et sans vide. Le jour de semaine est une CLÉ (à traduire
 *  par l'écran), le jour daté une valeur : ils voyagent séparément. */
export function namenVon(a) {
  const x = a || {};
  const aus = [];
  const nimm = (v) => { const s = txt(v); if (s && !aus.includes(s)) aus.push(s); };
  nimm(x.baustelle);
  nimm(x.tag);
  nimm(x.person);
  for (const o of Array.isArray(x.objekte) ? x.objekte : []) nimm(o);
  return aus;
}

/** Une phrase de la bande, tirée d'une tâche du Kompass. */
export function satzVon(a) {
  const x = a || {};
  const dim = dimensionVonRegel(x.regel);
  return {
    id: txt(x.id),
    regel: txt(x.regel),
    dimension: dim.id,
    dimensionBekannt: dim.bekannt,
    ic: x.ic || "",
    schwere: txt(x.schwere) || "info",
    text: txt(x.text),
    ursache: txt(x.ursache) || null,
    namen: namenVon(x),
    wochentag: txt(x.wochentag) || null,
    anzahl: Number.isFinite(+x.anzahl) && +x.anzahl > 1 ? +x.anzahl : null,
    aktion: x.aktion && typeof x.aktion === "object"
      ? { view: txt(x.aktion.view) || null, anker: txt(x.aktion.anker) || null }
      : { view: null, anker: null },
    verantwortlichLabel: txt(x.verantwortlichLabel) || null,
    frist: txt(x.frist) || null,
    abschluss: txt(x.abschluss) || null,
    // Ce qu'un report a besoin de savoir pour reconnaître le fait plus tard.
    stand: x.stand, schwereRoh: x.schwere, anzahlRoh: x.anzahl,
  };
}

/**
 *  LA BANDE POUR UN ÉCRAN.
 *  @param {string} profil   le profil courant
 *  @param {string} view     la vue affichée
 *  @param {object} welt     le monde de la file (celui de la coque)
 *  @param {object} opt      { jetzt, aufschuebe, erlaubt }
 *  @returns {{ gelesen:boolean, grund:string|null, saetze:object[],
 *             weitere:number, anderswo:number, dringend:number, stumm:number,
 *             kompassAnsicht:string|null }}
 */
export function beifahrerFuer(profil, view, welt, opt = {}) {
  const o = opt && typeof opt === "object" ? opt : {};
  const p = txt(profil);
  const v = txt(view);
  const ziel = kompassAnsicht(p, o.erlaubt);
  const leer = { gelesen: false, grund: BEIFAHRER_GRUND.NICHT_GELESEN, saetze: [],
    weitere: 0, anderswo: 0, dringend: 0, stumm: 0, kompassAnsicht: ziel };
  const k = kompassFuerProfil(p, welt, { jetzt: o.jetzt, aufschuebe: o.aufschuebe });
  if (!k || !k.gelesen) return leer;

  const hier = k.aufgaben.filter((a) => a && a.aktion && txt(a.aktion.view) === v);
  const anderswo = k.aufgaben.length - hier.length;
  const dringend = k.aufgaben.filter((a) => a && a.schwere === "rot"
    && !(a.aktion && txt(a.aktion.view) === v)).length;
  const stumm = Array.isArray(k.stumm) ? k.stumm.length : 0;

  if (ziel && v === ziel) {
    return { gelesen: true, grund: BEIFAHRER_GRUND.KOMPASS_HIER, saetze: [],
      weitere: 0, anderswo, dringend, stumm, kompassAnsicht: ziel };
  }
  const saetze = hier.slice(0, BEIFAHRER_MAX).map(satzVon);
  const grund = saetze.length ? null
    : (anderswo > 0 ? BEIFAHRER_GRUND.ANDERSWO : BEIFAHRER_GRUND.NICHTS);
  return { gelesen: true, grund, saetze, weitere: hier.length - saetze.length,
    anderswo, dringend, stumm, kompassAnsicht: ziel };
}

/**
 *  LA PASTILLE DU BOUTON JOSAN : combien de choses attendent ce profil, tous
 *  écrans confondus. `zahl: null` quand la file n'a pas été lue.
 */
export function josanZahl(profil, welt, opt = {}) {
  const o = opt && typeof opt === "object" ? opt : {};
  const k = kompassFuerProfil(txt(profil), welt, { jetzt: o.jetzt, aufschuebe: o.aufschuebe });
  if (!k || !k.gelesen) return { gelesen: false, zahl: null, dringend: null };
  return {
    gelesen: true,
    zahl: k.aufgaben.length,
    dringend: k.aufgaben.filter((a) => a && a.schwere === "rot").length,
  };
}
