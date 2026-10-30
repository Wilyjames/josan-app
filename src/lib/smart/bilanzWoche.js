// ============================================================
//  Wortlaut 455, lot C (08.10.2026) — L'INSTANTANÉ HEBDOMADAIRE DE LA FILE.
//  (Concept V5 SMART V2 §9 et §12.6 ; la dette nommée par la clause 385 :
//   `bilanzFuer` attend `entscheidungenVorher`, et personne ne l'écrivait.)
//
//  « Was hat Josan diese Woche verhindert ? » ne se répond qu'en comparant la
//  file d'AVANT à la file de MAINTENANT. La file ne se stocke nulle part : elle
//  se dérive de ses sources à chaque lecture (`lib/entscheidungen.js`). Il
//  faut donc la PHOTOGRAPHIER une fois par semaine, et garder la photo.
//
//  CE FICHIER EST PUR. Il dit quelle semaine court, ce qu'on garde d'une
//  tâche (son identifiant, sa règle, sa phrase, sa gravité, son compte, et
//  son « nicht gemessen »), comment une photo entre dans le magasin, et
//  quelles périodes l'écran peut montrer. Le magasin vit dans
//  `modules/smart/bilanzRepository.js`, l'écran dans `BilanzSchirm.jsx`.
//
//  TROIS RÈGLES, MESURÉES PAR LE BANC.
//   ① LA PREMIÈRE PHOTO DE LA SEMAINE GAGNE. Une seconde ne remplace jamais
//     la première : la période commence à l'heure de la première, écrite
//     dans la photo, et jamais à un lundi supposé.
//   ② UNE FILE NON LUE NE SE PHOTOGRAPHIE PAS. Sans liste, aucune photo, et
//     la période reste « nicht gemessen ».
//   ③ LE MAGASIN EST BORNÉ (clauses 442 et 457) : douze semaines, la plus
//     ancienne sort la première.
// ============================================================
import { isoWeek, berlinTag, berlinTagPlus } from "../dates.js";
import { bilanzFuer, BILANZ_STAND } from "./bilanz.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Combien de semaines le magasin garde. */
export const BILANZ_WOCHEN_MAX = 12;

/** Les refus de ce module, en allemand ; l'écran les traduit. */
export const BILANZ_WOCHE_REFUS = Object.freeze({
  ohne_file: { code: "ohne_file", text: "Die Warteschlange wurde nicht gelesen: es wird keine Momentaufnahme angelegt." },
  ohne_woche: { code: "ohne_woche", text: "Ohne lesbare Woche wird keine Momentaufnahme angelegt." },
  schon_da: { code: "schon_da", text: "Für diese Woche gibt es schon eine Momentaufnahme; sie bleibt, wie sie ist." },
});

/**  BUGS-947/S082-2 — UNE SEMAINE DE LA MAISON EST UNE SEMAINE DE BERLIN.
 *
 *  Deux lectures du même instant se croisaient dans ce fichier. `montagVon` et
 *  `wocheVon` prenaient le jour avec les accesseurs LOCAUX de l'appareil ;
 *  `bilanzZeitraeume` le prenait en tranchant la chaîne ISO, c'est-à-dire en
 *  UTC. Entre minuit et deux heures du matin à Berlin, les deux ne nomment pas
 *  le même jour : la photo était rangée sous une semaine et la période affichée
 *  commençait la veille — ou une semaine plus tôt, la nuit du dimanche au
 *  lundi. Et sur un poste hors d'Allemagne, l'écart devenait permanent.
 *
 *  La maison décide en Europe/Berlin (n°252) et le code le NOMME : `berlinTag`.
 *  Un fuseau d'ambiance qui se trouve être Berlin ne fait pas une correction.
 *
 *  À ROUTER (hors de mon lot) : `isoWeek` (src/lib/dates.js l.6) lit le jour
 *  LOCAL de la Date qu'on lui donne. On lui passe donc midi du jour voulu —
 *  l'idiome de `dokument/suche.js` — pour qu'aucun fuseau ne la fasse changer
 *  de date ; la corriger à la source appartient aux lots L03/L04. */
const berlinTagOderNull = (jetzt) => {
  const t = jetzt instanceof Date ? jetzt : (txt(jetzt) || new Date());
  return berlinTag(t) || null;
};

/** Le lundi du jour de Berlin, en jour ISO (AAAA-MM-JJ), ou `null`. */
export function montagVon(jetzt) {
  const tag = berlinTagOderNull(jetzt);
  if (!tag) return null;
  const [y, mo, da] = tag.split("-").map(Number);
  //  L'arithmétique du jour de la semaine se fait en UTC, où aucun jour ne
  //  dure 23 ni 25 heures : seule la DATE est en jeu (cf. `berlinTagPlus`).
  const wt = (new Date(Date.UTC(y, mo - 1, da)).getUTCDay() + 6) % 7;
  return berlinTagPlus(tag, -wt) || null;
}

/** La semaine d'une date : `{ woche: "2026-W41", montag, kw }`, ou `null`.
 *  L'année de la semaine est celle de son jeudi (règle ISO). */
export function wocheVon(jetzt) {
  const montag = montagVon(jetzt);
  if (!montag) return null;
  const donnerstag = berlinTagPlus(montag, 3);
  if (!donnerstag) return null;
  const kw = isoWeek(new Date(`${donnerstag}T12:00:00`));
  return { woche: `${donnerstag.slice(0, 4)}-W${String(kw).padStart(2, "0")}`, montag, kw };
}

/** Ce qu'une photo garde d'une tâche : rien qui ne serve au bilan. */
export function schnappschussAus(file) {
  if (!Array.isArray(file)) return null;
  return file.filter((e) => e && txt(e.id)).map((e) => ({
    id: txt(e.id),
    regel: txt(e.regel),
    text: txt(e.text),
    schwere: txt(e.schwere) || null,
    anzahl: Number.isFinite(Number(e.anzahl)) && e.anzahl !== null ? Number(e.anzahl) : null,
    ...(e.nichtGemessen ? { nichtGemessen: true } : {}),
  }));
}

/** Le magasin lu, normalisé : une liste de photos, la plus récente d'abord.
 *  `null` reste `null` (non lu), tout le reste devient une liste. */
export function wochenLesen(roh) {
  if (roh === null || roh === undefined) return roh === null ? null : [];
  const liste = Array.isArray(roh) ? roh : (roh && Array.isArray(roh.wochen) ? roh.wochen : []);
  return liste.filter((w) => w && txt(w.woche) && Array.isArray(w.file))
    .slice().sort((a, b) => txt(b.woche).localeCompare(txt(a.woche)));
}

/**
 *  UNE PHOTO ENTRE DANS LE MAGASIN, ou un refus nommé.
 *
 *  @param alt   les photos déjà là (`wochenLesen`), ou `null` si non lues
 *  @param p     `{ file, jetzt, wer }` — `file` est la file entière telle que
 *               `entscheidungen(welt)` la rend
 *  @returns `{ liste, eintrag }` ou `{ refus }`
 */
export function wochenbildEintragen(alt, { file, jetzt = null, wer = null } = {}) {
  if (!Array.isArray(alt)) return { refus: BILANZ_WOCHE_REFUS.ohne_file };
  const bild = schnappschussAus(file);
  if (!bild) return { refus: BILANZ_WOCHE_REFUS.ohne_file };
  const zeit = txt(jetzt) || new Date().toISOString();
  const w = wocheVon(zeit);
  if (!w) return { refus: BILANZ_WOCHE_REFUS.ohne_woche };
  if (alt.some((x) => txt(x.woche) === w.woche)) return { refus: BILANZ_WOCHE_REFUS.schon_da };
  const eintrag = { woche: w.woche, montag: w.montag, kw: w.kw, zeit, wer: txt(wer) || null, file: bild };
  const liste = [eintrag, ...alt].sort((a, b) => txt(b.woche).localeCompare(txt(a.woche)))
    .slice(0, BILANZ_WOCHEN_MAX);
  return { liste, eintrag };
}

/** Faut-il photographier maintenant ? Oui si la file est lue et que la
 *  semaine courante n'a pas encore sa photo. */
export function wochenbildFaellig(alt, { file, jetzt = null } = {}) {
  if (!Array.isArray(alt) || !Array.isArray(file)) return false;
  const w = wocheVon(jetzt);
  return !!w && !alt.some((x) => txt(x.woche) === w.woche);
}

/** K4 · Audit 27-9 — les semaines strictement entre deux lundis (jours ISO de Berlin), `[{ woche, kw }]` ; borné à un an. */
function wochenOhneBild(von, bis) {
  const out = [];
  if (!txt(von) || !txt(bis)) return out;
  for (let m = berlinTagPlus(von, 7); m && m < bis && out.length < 53; m = berlinTagPlus(m, 7)) {
    const x = wocheVon(`${m}T12:00:00.000Z`);
    if (x) out.push({ woche: x.woche, kw: x.kw });
  }
  return out;
}

/**
 *  LES PÉRIODES QUE L'ÉCRAN PEUT MONTRER, la plus récente d'abord.
 *
 *  Une période va d'une photo à la suivante : la file d'avant est la photo
 *  de sa semaine, celle d'après est la photo de la semaine suivante, ou la
 *  file de MAINTENANT pour la semaine qui court (`nachher: "jetzt"`).
 *
 *  @returns `[{ woche, kw, von, bis, vorher, nachher }]` — `nachher` est une
 *           liste, ou la chaîne "jetzt" : l'hôte y met la file vivante.
 */
export function bilanzZeitraeume(wochen, { jetzt = null } = {}) {
  const liste = wochenLesen(wochen);
  if (!Array.isArray(liste)) return null;
  //  S082-2 — les bornes se lisent du même côté que la semaine : à Berlin.
  const heute = berlinTagOderNull(jetzt) || "";
  return liste.map((w, i) => {
    const danach = i > 0 ? liste[i - 1] : null;
    return {
      woche: w.woche, kw: w.kw ?? null,
      von: berlinTag(txt(w.zeit)) || w.montag,
      bis: danach ? (berlinTag(txt(danach.zeit)) || danach.montag) : heute,
      vorher: w.file,
      nachher: danach ? danach.file : "jetzt",   // K4 · Audit 27-9 : les semaines SANS photo entre celle-ci et la suivante (ou la semaine qui court) sont nommées, pas absorbées en silence
      luecken: wochenOhneBild(w.montag, danach ? danach.montag : montagVon(jetzt)),
    };
  });
}

/**
 *  LE BILAN D'UNE PÉRIODE, tel que l'écran le montre.
 *
 *  @param zeitraum  une ligne de `bilanzZeitraeume`, ou `null` (aucune photo)
 *  @param q         `{ fileJetzt, verlauf, aufschuebe, akten }` — chacune
 *                   `null` quand sa source n'a pas été lue
 *  @returns ce que `bilanzFuer` rend ; sans période, l'état « nicht gelesen »
 */
export function bilanzDerWoche(zeitraum, { fileJetzt = null, verlauf = null, aufschuebe = null, akten = null } = {}) {
  if (!zeitraum) {
    return { ...bilanzFuer({}), stand: BILANZ_STAND.NICHT_GELESEN, zeitraum: null };
  }
  const nachher = zeitraum.nachher === "jetzt" ? (Array.isArray(fileJetzt) ? fileJetzt : null) : zeitraum.nachher;
  return bilanzFuer({
    entscheidungenVorher: zeitraum.vorher, entscheidungenNachher: nachher,
    verlauf, aufschuebe, akten, zeitraum: { von: zeitraum.von, bis: zeitraum.bis },
  });
}
