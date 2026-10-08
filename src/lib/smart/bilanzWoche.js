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
import { isoWeek } from "../dates.js";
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

/** Le lundi local d'une date, en jour ISO (AAAA-MM-JJ), ou `null`. */
export function montagVon(jetzt) {
  const d = jetzt instanceof Date ? new Date(jetzt) : new Date(txt(jetzt) || Date.now());
  if (Number.isNaN(d.getTime())) return null;
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  const p = (n) => String(n).padStart(2, "0");
  return `${m.getFullYear()}-${p(m.getMonth() + 1)}-${p(m.getDate())}`;
}

/** La semaine d'une date : `{ woche: "2026-W41", montag, kw }`, ou `null`.
 *  L'année de la semaine est celle de son jeudi (règle ISO). */
export function wocheVon(jetzt) {
  const montag = montagVon(jetzt);
  if (!montag) return null;
  const [y, mo, da] = montag.split("-").map(Number);
  const donnerstag = new Date(y, mo - 1, da + 3);
  const kw = isoWeek(donnerstag);
  return { woche: `${donnerstag.getFullYear()}-W${String(kw).padStart(2, "0")}`, montag, kw };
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
  const heute = (txt(jetzt) || new Date().toISOString()).slice(0, 10);
  return liste.map((w, i) => {
    const danach = i > 0 ? liste[i - 1] : null;
    return {
      woche: w.woche, kw: w.kw ?? null,
      von: txt(w.zeit).slice(0, 10) || w.montag,
      bis: danach ? (txt(danach.zeit).slice(0, 10) || danach.montag) : heute,
      vorher: w.file,
      nachher: danach ? danach.file : "jetzt",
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
