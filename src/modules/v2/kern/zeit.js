// ============================================================
//  V2 · KERN · zeit.js (R-A, 16.12.2026) — LA SEULE HORLOGE DE LA V2.
//  Contrat : docs/v2-1216/CONTRAT.md §2. Concept : ch. 07.4, 13.2 (R05).
//  · Temps = minutes depuis epoch (UTC), entiers. Segment = { von, bis }, demi-ouvert [von, bis).
//  · Jour, nuit et semaine se calculent en Europe/Berlin par Intl : le même résultat sur un appareil
//    réglé en UTC ou à Berlin. Passage d'heure compris :
//      - heure sautée (fin mars, 02:00-02:59 n'existe pas) : 02:30 se lit 03:30 (comme hotfix:ruhe_wochengrenze_1215) ;
//      - heure doublée (fin octobre, 02:00-02:59 deux fois) : `wahl: "frueh"` (défaut) = la première, "spaet" = la seconde.
//  · Nacht(D) = la nuit qui commence le soir du jour D : [D 18:00, D+1 06:00) Berlin. Une nuitée d'hébergement D est couverte
//    par un séjour quand anreise <= D < abreise (arrivée incluse, départ exclu, concept 7.8).
//  PUR : aucun import. Ni supabase, ni réseau, ni horloge de l'appareil (aucun Date.now()).
// ============================================================

export const MS_JE_MINUTE = 60000;
export const ZEITZONE = "Europe/Berlin";
export const NACHT_BEGINN = "18:00";
export const NACHT_ENDE = "06:00";

const ISO_TAG = /^(\d{4})-(\d{2})-(\d{2})$/;
const UHR = /^(\d{1,2}):(\d{2})$/;

const FMT = new Intl.DateTimeFormat("en-GB", {
  timeZone: ZEITZONE, hourCycle: "h23",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
});

// ------------------------------------------------------------
//  Segments
// ------------------------------------------------------------

/** Vrai si `s` est un segment valide : deux minutes entières, von < bis. */
export function istSegment(s) {
  return !!s && typeof s === "object" && Number.isInteger(s.von) && Number.isInteger(s.bis) && s.von < s.bis;
}

/** Construit un segment [von, bis) ; lève une erreur s'il est vide ou mal formé. */
export function segment(von, bis) {
  const s = { von, bis };
  if (!istSegment(s)) throw new TypeError(`Segment ungültig: [${von}, ${bis})`);
  return Object.freeze(s);
}

export const dauer = (s) => (istSegment(s) ? s.bis - s.von : 0);

/** Deux segments partagent-ils au moins une minute ? Contigus ([0,10) et [10,20)) : non. */
export function ueberlappt(a, b) {
  return istSegment(a) && istSegment(b) && a.von < b.bis && b.von < a.bis;
}

/** Intersection de deux segments, ou null. */
export function schnitt(a, b) {
  if (!ueberlappt(a, b)) return null;
  return segment(Math.max(a.von, b.von), Math.min(a.bis, b.bis));
}

/** Union d'une liste de segments : triée, sans recouvrement ; les segments contigus sont fusionnés. */
export function vereinigung(liste = []) {
  if (!Array.isArray(liste)) return [];
  if (liste.length < 2) return istSegment(liste[0]) ? [Object.freeze({ von: liste[0].von, bis: liste[0].bis })] : [];   // presque toujours une seule : rien à trier ni à fusionner
  const s = liste.filter(istSegment).map((x) => ({ von: x.von, bis: x.bis }))
    .sort((a, b) => a.von - b.von || a.bis - b.bis);
  const out = [];
  for (const x of s) {
    const letzte = out[out.length - 1];
    if (letzte && x.von <= letzte.bis) letzte.bis = Math.max(letzte.bis, x.bis);
    else out.push(x);
  }
  return out.map((x) => Object.freeze(x));
}

/** Intersection de deux listes (chacune lue comme son union). */
export function schnittListen(a = [], b = []) {
  const ua = vereinigung(a), ub = vereinigung(b), out = [];
  let i = 0, j = 0;
  while (i < ua.length && j < ub.length) {
    const s = schnitt(ua[i], ub[j]);
    if (s) out.push(s);
    if (ua[i].bis < ub[j].bis) i += 1; else j += 1;
  }
  return out;
}

/** La liste `a` privée de la liste `b`. */
export function ohne(a = [], b = []) {
  const ub = vereinigung(b), out = [];
  for (const x of vereinigung(a)) {
    let von = x.von;
    for (const y of ub) {
      if (y.bis <= von || y.von >= x.bis) continue;
      if (y.von > von) out.push(segment(von, y.von));
      von = Math.max(von, y.bis);
      if (von >= x.bis) break;
    }
    if (von < x.bis) out.push(segment(von, x.bis));
  }
  return out;
}

/** Minutes distinctes couvertes par une liste (union, jamais la somme). */
export const minutenEinmal = (liste = []) => vereinigung(liste).reduce((s, x) => s + dauer(x), 0);

/** `a` contient-il entièrement `b` (listes ou segments) ? */
export function enthaelt(a, b) {
  const la = Array.isArray(a) ? a : [a], lb = Array.isArray(b) ? b : [b];
  // presque toujours UN segment demandé : une seule plage le couvre, ou aucune ne le touche → rien à trier (même réponse, sans une seule copie)
  if (lb.length === 1 && istSegment(lb[0])) {
    const s = lb[0]; let beruehrt = false;
    for (const x of la) if (istSegment(x)) { if (x.von <= s.von && x.bis >= s.bis) return true; if (x.von < s.bis && s.von < x.bis) beruehrt = true; }
    if (!beruehrt) return false;
  }
  return ohne(lb, la).length === 0;
}

// ------------------------------------------------------------
//  Jours civils (chaînes ISO « YYYY-MM-DD », sans fuseau)
// ------------------------------------------------------------

const TAGE = new Map();   // 23.12.2026 : les mêmes quelques centaines de jours, demandés des centaines de milliers de fois
export function istIsoTag(iso) {
  if (typeof iso !== "string") return tagPruefen(iso);
  let g = TAGE.get(iso);
  if (g === undefined) { if (TAGE.size >= 5000) TAGE.clear(); TAGE.set(iso, g = tagPruefen(iso)); }
  return g;
}
function tagPruefen(iso) {
  const m = ISO_TAG.exec(String(iso || ""));
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

function isoTeile(iso) {
  if (!istIsoTag(iso)) throw new TypeError(`Datum ungültig: ${iso}`);
  const m = ISO_TAG.exec(iso);
  return [+m[1], +m[2], +m[3]];
}

const zweistellig = (n) => String(n).padStart(2, "0");
const isoAusUtc = (d) => `${d.getUTCFullYear()}-${zweistellig(d.getUTCMonth() + 1)}-${zweistellig(d.getUTCDate())}`;

/** Le jour ISO `n` jours après `iso` (n négatif : avant). */
export function plusTage(iso, n = 1) {
  const [j, m, t] = isoTeile(iso);
  return isoAusUtc(new Date(Date.UTC(j, m - 1, t + Number(n || 0))));
}

/** Tous les jours ISO de `von` inclus à `bis` exclu. */
export function tageZwischen(von, bis) {
  const out = [];
  for (let d = von; d < bis; d = plusTage(d, 1)) out.push(d);
  return out;
}

/** Semaine ISO : { jahr, woche, montag } (l'année est celle de la semaine ISO, pas du calendrier). */
export function isoWoche(iso) {
  const [j, m, t] = isoTeile(iso);
  const d = new Date(Date.UTC(j, m - 1, t));
  const wt = (d.getUTCDay() + 6) % 7;                       // lundi = 0
  const montag = isoAusUtc(new Date(Date.UTC(j, m - 1, t - wt)));
  const donnerstag = new Date(Date.UTC(j, m - 1, t - wt + 3));
  const jahr = donnerstag.getUTCFullYear();
  const jan4 = new Date(Date.UTC(jahr, 0, 4));
  const montag1 = Date.UTC(jahr, 0, 4 - ((jan4.getUTCDay() + 6) % 7));
  const woche = 1 + Math.round((Date.UTC(j, m - 1, t - wt) - montag1) / 604800000);
  return { jahr, woche, montag };
}

// ------------------------------------------------------------
//  Berlin ⇄ minutes epoch
// ------------------------------------------------------------

/** Les champs locaux Berlin d'un instant (minutes epoch). */
export function berlinTeile(minute) {
  if (!Number.isInteger(minute)) throw new TypeError(`Minute ungültig: ${minute}`);
  let t = TEILE.get(minute);
  if (!t) { if (TEILE.size >= 20000) TEILE.clear(); TEILE.set(minute, t = teileRechnen(minute)); }
  return { ...t };
}
// 23.12.2026 : un instant a toujours les mêmes champs, et Intl est lent ; chaque minute n'est formatée qu'une fois
const TEILE = new Map();
function teileRechnen(minute) {
  const p = Object.fromEntries(FMT.formatToParts(new Date(minute * MS_JE_MINUTE)).map((x) => [x.type, x.value]));
  const tag = `${p.year}-${p.month}-${p.day}`;
  return { tag, stunde: +p.hour, minute: +p.minute, uhr: `${p.hour}:${p.minute}` };
}

/** Décalage Berlin − UTC, en minutes, à cet instant (60 l'hiver, 120 l'été). */
export function berlinVersatz(minute) {
  const t = berlinTeile(minute);
  const [j, m, d] = isoTeile(t.tag);
  return Date.UTC(j, m - 1, d, t.stunde, t.minute) / MS_JE_MINUTE - minute;
}

/** Le jour ISO Berlin d'un instant. */
export const tagVon = (minute) => berlinTeile(minute).tag;

/**
 * L'instant (minutes epoch) d'une heure locale Berlin.
 * @param iso   « YYYY-MM-DD »
 * @param uhr   « HH:MM » (« 24:00 » = minuit du jour suivant)
 * @param o.wahl "frueh" | "spaet" : laquelle des deux occurrences d'une heure doublée.
 */
export function berlinMinuten(iso, uhr = "00:00", { wahl = "frueh" } = {}) {
  const m = UHR.exec(String(uhr || ""));
  if (!m || +m[2] > 59 || +m[1] > 24 || (+m[1] === 24 && +m[2] !== 0)) throw new TypeError(`Uhrzeit ungültig: ${uhr}`);
  if (+m[1] === 24) return berlinMinuten(plusTage(iso, 1), "00:00", { wahl });
  const [j, mo, t] = isoTeile(iso);
  const lokal = Date.UTC(j, mo - 1, t, +m[1], +m[2]) / MS_JE_MINUTE;
  const kandidaten = [60, 120].map((v) => lokal - v).filter((u) => berlinVersatz(u) === lokal - u).sort((a, b) => a - b);
  if (kandidaten.length) return wahl === "spaet" ? kandidaten[kandidaten.length - 1] : kandidaten[0];
  return lokal - 60;                                        // heure sautée : on avance d'une heure (02:30 → 03:30 CEST)
}

/**
 * Segment d'une Schicht locale : jour `iso`, « von »–« bis » en heures Berlin.
 * Une fin avant (ou égale) au début passe au lendemain (nuit qui traverse minuit). Le début prend la première occurrence
 * d'une heure doublée, la fin la seconde : la Schicht n'est jamais raccourcie (même règle que hotfix:ruhe_wochengrenze_1215).
 */
export function schichtSegment(iso, von, bis) {
  const a = berlinMinuten(iso, von, { wahl: "frueh" });
  let b = berlinMinuten(iso, bis, { wahl: "spaet" });
  if (b <= a) b = berlinMinuten(plusTage(iso, 1), bis, { wahl: "spaet" });
  return segment(a, b);
}

/** Le jour civil Berlin entier : [D 00:00, D+1 00:00) — 1380, 1440 ou 1500 minutes. */
export const tagSegment = (iso) => segment(berlinMinuten(iso, "00:00"), berlinMinuten(plusTage(iso, 1), "00:00"));

/** Nacht(D) : la nuit qui commence le soir du jour D, [D 18:00, D+1 06:00) Berlin. */
export function nacht(iso) {
  return Object.freeze({ datum: iso, segment: segment(berlinMinuten(iso, NACHT_BEGINN), berlinMinuten(plusTage(iso, 1), NACHT_ENDE, { wahl: "spaet" })) });
}

/** Les nuits D touchées par un segment (au moins une minute dans [D 18:00, D+1 06:00)). */
export function naechteVon(s) {
  if (!istSegment(s)) return [];
  const out = [];
  for (let d = plusTage(tagVon(s.von), -1); ; d = plusTage(d, 1)) {
    const n = nacht(d);
    if (n.segment.von >= s.bis) break;
    if (ueberlappt(n.segment, s)) out.push(d);
  }
  return out;
}

/** Les nuitées d'un séjour : arrivée incluse, départ exclu. Une arrivée le 15 et un départ le 16 = la nuit du 15. */
export function aufenthaltNaechte(anreise, abreise) {
  if (!istIsoTag(anreise) || !istIsoTag(abreise) || abreise <= anreise) return [];
  return tageZwischen(anreise, abreise);
}

/** Découpe un segment par jour civil Berlin : [{ tag, segment }]. */
export function tagesStuecke(s) {
  if (!istSegment(s)) return [];
  const out = [];
  for (let d = tagVon(s.von); ; d = plusTage(d, 1)) {
    const t = schnitt(tagSegment(d), s);
    if (t) out.push({ tag: d, segment: t });
    if (tagSegment(d).bis >= s.bis) break;
  }
  return out;
}

/** Heures lisibles d'une durée en minutes, à une décimale (« 7,5 Std. »). */
export function stundenText(minuten) {
  const h = Math.round((Number(minuten) / 60) * 10) / 10;
  return `${String(h).replace(".", ",")} Std.`;
}
