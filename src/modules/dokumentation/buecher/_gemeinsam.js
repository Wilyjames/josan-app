// ============================================================
//  LES LIVRES DE BORD — ce que les constructeurs partagent (12.09.2026).
//  Pur : aucune I/O. Les dates sont des jours ISO (`YYYY-MM-DD`) ; la date
//  MÉTIER prime sur la date de saisie (règle transversale 1 du concept).
//
//  Un constructeur reçoit un `welt` (ce que son lecteur a lu dans les magasins)
//  et des `optionen` ({ spanne, schwellen, fokus, sicht, jetzt, aktionName }) ;
//  il rend `{ buch, maskieren }`, le livre rempli avec les briques de
//  `../buch.js` (objekt, tabelle, absatz, untertitel, postenTabelle).
// ============================================================
import { clean, euro, fmtH } from "../../../lib/format.js";
import { isoDay, revDate } from "../../../lib/dates.js";
import { tagVon, tagLabel, imZeitraum, datumVon, namenMaskieren, berlinZeit } from "../logic.js";
import { objekt, tabelle, absatz, untertitel, postenTabelle, neuesBuch } from "../buch.js";
import { auffaelligkeit, seitText, tageZwischen } from "../regeln.js"; import { verlaufWertText } from "./feldWorte.js";

export { tagVon, tagLabel, imZeitraum, datumVon, euro, fmtH, clean, namenMaskieren };
export { objekt, tabelle, absatz, untertitel, postenTabelle, neuesBuch };
export { auffaelligkeit, seitText, tageZwischen };

/** Le jour de référence des règles (« seit n Tagen »). */
export function stichtagVon(spanne, jetzt = new Date()) {
  // Le jour de la production : une règle de retard juge l'ÉTAT PRÉSENT d'un
  // fait passé (un LN qui manque encore aujourd'hui manque, même si la période
  // documentée est close) ; une Schicht future n'est jamais « en retard ».
  return isoDay(jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date());
}

/** Un jour ISO décalé de n jours. */
export function tagPlus(iso, n) {
  const d = revDate(tagVon(iso));
  if (!d) return "";
  return isoDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

/** `HH:MM` d'un horodatage, À BERLIN, ou "" (S110-4 : l'heure de la maison,
 *  pas celle de l'appareil — `berlinZeit` dans `logic.js` le nomme). */
export const zeitVon = (ts) => berlinZeit(ts);

// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S112-7 — UN SEUIL RÉGLÉ À ZÉRO ÉTAIT IGNORÉ.
//
//  Les dix-huit lectures de seuil des livres s'écrivaient
//  `Number(schwellen.<id>) || 7` : zéro est faux en JavaScript, donc un seuil
//  délibérément réglé à 0 par la Geschäftsführung retombait sur le standard.
//  Et 0 est un réglage qui a un sens — « alerte-moi dès le jour même », au
//  lieu de « sept jours avant » : c'est précisément pour cela que
//  `regeln.js#schwellen` garde tout nombre fini `>= 0` (et que
//  `schwellenFehler` ne refuse que les négatifs). L'écran laissait régler 0,
//  le magasin le gardait, et le livre n'en tenait aucun compte.
// ------------------------------------------------------------
/** Un seuil : le réglé quand c'est un nombre fini et NON NÉGATIF (0 compris),
 *  sinon le standard.
 *
 *  16.10.2026, relecture du lot — POURQUOI LE NON NÉGATIF EST ICI AUSSI.
 *  `regeln.js#schwellen` est l'autorité : elle ne garde un réglage que s'il est
 *  `Number.isFinite(v) && v >= 0`, et `schwellenFehler` refuse les négatifs à
 *  l'écriture. Ce lecteur-ci laissait pourtant passer un négatif (l'ancien
 *  `Number(x) || 7` le laissait passer aussi — ce n'est donc pas une
 *  régression, mais une faute héritée que je peux fermer maintenant que ce
 *  lecteur est unique). Un seuil négatif n'est pas un réglage : `tageZwischen
 *  > -5` est vrai tout le temps, donc l'Auffälligkeit se lèverait chaque jour,
 *  sur chaque objet, sans que personne ait demandé cela. Les deux portes
 *  disent maintenant la même chose. */
export function schwelle(wert, standard) {
  if (wert == null || wert === "") return standard;
  const n = Number(wert);
  return Number.isFinite(n) && n >= 0 ? n : standard;
}

/** `YYYY-MM` d'un jour. */
export const monatVon = (iso) => tagVon(iso).slice(0, 7);

/** Le Fokus (concept §5) : UN objet. Vide = tout. Substring, sans casse. */
export function fokusPasst(fokus, ...namen) {
  const f = clean(fokus).toLowerCase();
  if (!f) return true;
  return namen.some((n) => clean(n).toLowerCase().includes(f));
}

// n°482 : une seule écriture de l'arrondi dans la maison (`lib/format.js`).
import { rund2 } from "../../../lib/format.js";
export { rund2 };
export const summe = (liste, f) => rund2((liste || []).reduce((s, x) => s + (Number(f(x)) || 0), 0));
export const jaNein = (v) => (v ? "ja" : "nein");
export const vonN = (a, b) => `${a} von ${b}`;
export const zahl = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? "" : String(Number(v)).replace(".", ","));

/** Une pièce de l'annexe « Anlagen » (buch.anlagen). */
export const anlage = ({ name, art, datum, wer = "", dateiId = null, objekt: obj = "" } = {}) =>
  ({ name: clean(name) || (dateiId ? String(dateiId) : "Datei"), art: clean(art), datum: tagVon(datum) || "",
    wer: clean(wer), dateiId: dateiId || null, objekt: clean(obj) });

/** Dédoublonne les pièces par fichier. */
export function anlagenSammeln(liste) {
  const gesehen = new Set();
  const out = [];
  for (const a of liste || []) {
    if (!a) continue;
    const k = a.dateiId || a.name;
    if (!k || gesehen.has(k)) continue;
    gesehen.add(k);
    out.push(a);
  }
  return out;
}

/** Les actes du journal qui RÉÉCRIVENT le passé (concept §2 : Storno,
 *  Widerruf, Wiederherstellung, Korrektur, Wiedereröffnung) — la section
 *  « Korrekturen und Rücknahmen », le seul endroit où « ce qui a changé » est
 *  légitime. Rend des lignes pour `KORR_SPALTEN` (buch.js). */
// 16.10.2026 · BUGS-947 S110-5 — « KORREKTUREN UND RÜCKNAHMEN » PORTAIT DES
// GESTES ORDINAIRES.
//
// ① `geoeffnet` NU est RETIRÉ. Il attrapait `app_geoeffnet`,
//    `dossier_geoeffnet`, `dossier_kette_geoeffnet`, `buero_monat_geoeffnet`
//    et `medizinisch_geoeffnet` : OUVRIR quelque chose ne réécrit aucun
//    passé. Rien n'est perdu — toutes les RÉouvertures de la maison se
//    nomment `…_wieder_geoeffnet` ou `wiedereroeffnet`, et les deux motifs
//    restent là.
// ② Deux retraits nommément exclus (`KEINE_KORREKTUR`). Ce sont des gestes
//    du PRÉSENT, et chacun est le troisième d'un triplet dont les deux
//    autres n'entrent pas ici : `baustelle_name_entfernt` est le frère de
//    `baustelle_benannt` et `baustelle_umbenannt` (verlauf/baustellenName.js
//    §K-1676), et `distanzen_entfernt` vide un cache de distances
//    (einsatzsteuerung/repository.js). N'en garder que la forme « entfernt »
//    classait un tiers d'un même geste en correction.
// ③ `entfernt` et `reset` RESTENT, parce que ce qu'ils attrapent d'autre
//    réécrit vraiment le passé : `ln_entfernt`, `schicht_entfernt`,
//    `aus_schicht_entfernt`, `mitarbeiter_entfernt`, `tag_entfernt`, et
//    `werksreset`, le seul `reset` de la maison. Les retirer en bloc, comme
//    le rapport le proposait, aurait fait MANQUER à la section de vraies
//    reprises — la faute inverse, et la plus grave des deux.
const KORREKTUR = /storn|widerruf|wiederherstell|korrektur|korrigiert|wiedereroeffn|wiedereröffn|zurueckgenommen|zurückgenommen|zurueck_|_zurueck|geloescht|gelöscht|entfernt|wieder_geoeffnet|wieder_offen|reset/i;
const KEINE_KORREKTUR = /^(?:baustelle_name_entfernt|distanzen_entfernt)$/i;
/** L'acte RÉÉCRIT-IL le passé ? (S110-5) */
export const istKorrektur = (aktion) => {
  const a = String(aktion || "");
  return KORREKTUR.test(a) && !KEINE_KORREKTUR.test(a);
};

export function korrekturenAus(verlauf = [], spanne = null, { nurDomaenen = null, aktionName = (c) => c, maskieren = [] } = {}) {
  const m = (v) => (maskieren && maskieren.length ? namenMaskieren(v, maskieren) : v);
  // 24.12.2026 : les noms de champs du code devenaient du texte imprimé
  // (« weekTag: 21.12-27.12.26 ») ; le mot de chaque champ vit dans feldWorte.js.
  const flach = (v) => verlaufWertText(v);
  const out = [];
  for (const e of verlauf || []) {
    if (!e || !istKorrektur(e.aktion)) continue;
    if (nurDomaenen && !nurDomaenen.includes(e.domaene)) continue;
    if (spanne && !imZeitraum(e.ts, spanne)) continue;
    const was = [];
    if (e.vorher != null || e.nachher != null) was.push(`${flach(e.vorher) || "—"} → ${flach(e.nachher) || "—"}`);
    if (e.ref) was.push(`Bezug: ${flach(e.ref)}`);
    out.push({ datum: tagVon(e.ts), ts: e.ts, wer: clean(e.akteur), aktion: clean(aktionName(e.aktion)) || clean(e.aktion),
      was: m(was.join(" · ")), grund: m(flach(e.grund)) });
  }
  return out.sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
}

/** Les mois d'une période, dans l'ordre (`YYYY-MM`). */
export function monateDer(spanne) {
  const out = [];
  if (!spanne) return out;
  let m = spanne.von.slice(0, 7);
  const ende = spanne.bis.slice(0, 7);
  let schutz = 0;
  while (m <= ende && schutz++ < 400) {
    out.push(m);
    const j = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7));
    m = mo === 12 ? `${j + 1}-01` : `${j}-${String(mo + 1).padStart(2, "0")}`;
  }
  return out;
}

const MONATE_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/** `September 2026` — le PDF est allemand, quelle que soit la langue de l'écran. */
export const monatLabelDe = (m) => {
  const x = /^(\d{4})-(\d{2})$/.exec(String(m || ""));
  return x ? `${MONATE_DE[Number(x[2]) - 1] || x[2]} ${x[1]}` : String(m || "");
};

const WOCHENTAGE_DE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
/** `Montag, 05.10.2026` */
export const tagMitWochentag = (iso) => {
  const d = revDate(tagVon(iso));
  return d ? `${WOCHENTAGE_DE[d.getDay()]}, ${tagLabel(tagVon(iso))}` : tagLabel(iso);
};

/** Le nom d'une personne tel que les dépôts l'écrivent (plusieurs champs). */
export const personName = (o) => clean((o && (o.maName || o.name || o.mitarbeiterName || o.mitarbeiter || o.wer)) || "");

/** Une ligne « Monat » d'un livre annuel — le Jahresbericht est condensé
 *  par mois (décision 8) : on regroupe des lignes datées par `YYYY-MM`. */
export function nachMonat(zeilen, datumVonZeile) {
  const je = new Map();
  for (const z of zeilen || []) {
    const m = monatVon(datumVonZeile(z));
    if (!m) continue;
    if (!je.has(m)) je.set(m, []);
    je.get(m).push(z);
  }
  return [...je.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

/** Le grand niveau d'un livre : `tag` et `woche` détaillent chaque fait,
 *  `monat` une ligne par objet et par jour, `jahr` une ligne par mois. */
export const stufeVon = (spanne) => (spanne && spanne.art) || "tag";
export const istDetail = (spanne) => ["tag", "woche"].includes(stufeVon(spanne));

/** « 1 Tag » · « 3 Tagen » — le datif des phrases « seit … », « in … », « nach … »
 *  (mod-dokumentation 10, 11.11.2026 : « fällig in 1 Tagen » partait dans la pièce). */
export const tagen = (n) => `${n} ${Number(n) === 1 ? "Tag" : "Tagen"}`;

/** Un nombre tel qu'une pièce allemande l'écrit : « 45,5 », jamais « 45.5 »
 *  (mod-dokumentation 13, 11.11.2026 — même règle que le format « zahl » des tables). */
export const dez = (n) => String(n == null ? "" : typeof n === "number" && Number.isFinite(n) ? Math.round(n * 100) / 100 : n).replace(".", ",");   // rev-dokumentation 6 : un nombre se lit au centième (400,4 — jamais 400,4000000000233)
