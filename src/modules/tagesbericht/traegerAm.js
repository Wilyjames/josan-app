// ============================================================
//  TAGESBERICHT · D2 — QUI PORTE LA FONCTION CE JOUR-LÀ (étape D « fonctions vivantes », clé
//  `tagesbericht:vertretung` ; concept v7 §4 D, axe T3 §2.1–2.2, §2.5, §2.6).
//
//  LOGIQUE PURE : aucune dépendance à React, au réseau, au magasin ni à l'horloge (« heute » n'est jamais
//  lu ici ; qui en a besoin le passe). Une règle, une fois : la jumelle EXACTE du serveur (tagesbericht_traeger_am
//  de D1, 20261125200000 ; contrat VERTRAG-STUFE-A.md §D), lue aussi par la démo et, plus tard, par C (réserve),
//  B (dialogue) et G (chaînes) — « D fournit traegerAm à C, B, G ».
//  ALIGNÉ SUR D1 (intégration D) : fonction inconnue ou argument manquant → null (comme le serveur) ; une absage
//  (« Kann nicht ») ou un jour ARCHIVÉS ne comptent plus ; une fonction archivée n'entre jamais dans « zu vertreten » ;
//  bornes d'une fenêtre : von ≥ 2026-01-01 et ≤ heute + 400 ; `fensterRueckwirkend` = la marque `rueckwirkend` de D1.
//  PAIE : aucun lien (P6 = NON). Ce fichier n'importe ni lohn/, ni abwesenheit/, ni zeitbefund/, ni le
//  Stundenzettel : un titulaire est « absent » par SA fenêtre (D1) ou par SON statut du jour, jamais par le
//  module Abwesenheit (D6 supprimé).
//
//  LE MONDE (`welt`) — tout est facultatif, une liste absente vaut vide :
//    · zuordnungen : [{ id, profil_id, funktion_id, art|rolle:"haupt"|"vertretung", gueltig_ab, gueltig_bis|null,
//                       rang?:int≥1|null, archiviert?:bool, archiviert_am?:iso }]   (forme Stamm, ou op)
//    · fenster     : [{ id, profil_id, von, bis|null, archiviert?:bool, archiviert_am?:iso }]   (bis null = offen)
//    · tage        : [{ profil_id, datum, status }]   seuls urlaub/krank/frei (STATUS_OHNE_BERICHT) rendent absent
//    · raenge      : [{ zuordnung_id?, funktion_id, profil_id, rang }]   le rang quand la zuordnung n'en porte pas
//    · kannNicht   : [{ funktion_id, datum, profil_id, archiviert_am? }]   « Kann nicht vertreten » (sans motif ;
//                    retirée = archivée, jamais effacée : une archivée ne compte plus)
//    · funktionen  : [{ id, geteilt?:bool, archiviert_am?:iso, archiviert?:bool }]   (Q6 : geteilte Funktion ; N4).
//                    Donnée (même vide) : une fonction qui n'y est pas est INCONNUE → traegerAm rend null (D1).
//                    Absente : toute fonction est réputée connue, non partagée, jamais archivée.
//    · inaktiv     : Set|[profil_id]   comptes inactifs (T3 §2.5 : un titulaire parti compte comme absent)
//
//  LES RÈGLES (T3 §2.2, concept §0 Q6, contrat N4) :
//    ① un titulaire est absent ce jour : fenêtre non archivée qui couvre le jour, OU statut du jour
//       urlaub/krank/frei, OU compte inactif. Rien d'autre (aucune absence du module Abwesenheit) ;
//    ② un `haupt` présent porte la fonction ; aucun remplaçant n'est appelé ;
//    ③ fonction partagée (`geteilt`) : elle n'est « zu vertreten » que si TOUS ses `haupt` sont absents ;
//       SANS la case, deux `haupt` (actifs) en vigueur le même jour = `konflikt` → « ungedeckt » (la GF corrige :
//       le serveur refuse d'ailleurs l'écriture, `zuordnungPruefen`) ;
//    ④ sinon, le remplaçant en vigueur de plus petit rang (1, 2, 3…), lui-même présent et actif, qui n'a pas dit
//       « Kann nicht vertreten » ce jour-là pour cette fonction ; les remplaçants sans rang viennent après les
//       rangés (gueltig_ab, puis profil_id) ;
//    ⑤ personne → « ungedeckt » : un seul porteur effectif par jour, ou aucun ;
//    ⑥ week-end et fériés RP : aucun remplaçant n'est appelé et rien n'est « ungedeckt » à signaler —
//       le porteur est le `haupt` en vigueur (présent ou non), `werktag:false` ;
//    ⑦ fonction archivée (N4) : ses affectations valent jusqu'au jour de Berlin de l'archivage inclus ; après,
//       `inKraft:false` (ni porteur, ni tuile « ungedeckt »).
//
//  EXPORTS
//  · traegerAm(funktionId, datum, welt) → { traeger:profilId|null, art:"haupt"|"vertretung"|"ungedeckt",
//      rang:int|null, geteilt:bool, werktag:bool, inKraft:bool, konflikt:bool } | null   (null : argument manquant
//      ou fonction inconnue, comme tagesbericht_traeger_am)                                (leitung, démo, serveur)
//  · traegerZeitraum(funktionId, von, bis, welt) → [{ datum, ...traegerAm }]           (≤ ZEITRAUM_MAX_TAGE)
//  · zuMelden(r) → bool : la tuile GF « ungedeckt » (jour ouvré, fonction en vigueur)
//  · ungedecktZeitraum(funktionIds, von, bis, welt) → [{ funktion_id, datum, konflikt }]
//  · abwesendAm(profilId, datum, welt) → bool                                           (jamais POURQUOI)
//  · vertretungenAm(profilId, datum, welt) → [{ funktion_id, datum, rang, zu_vertreten }]   (pour le remplaçant)
//  · zuVertretenAm(profilId, datum, welt) → [{ funktion_id, datum, rang }]                  (pour le remplaçant)
//  · zuVertretenZeitraum(profilId, von, bis, welt) → idem sur une période
//      NON-FUITE (T3 §2.6) : ces trois-là ne rendent QUE funktion_id, datum, rang (et zu_vertreten) — jamais un
//      statut, une source, une fenêtre, ni l'identité du titulaire.
//  · werktagRP(datum) → bool : lundi–vendredi hors fériés RP
//  · rangVon(zuordnung, raenge) → int|null
//  · fensterPruefen(fenster, { andere, heute }) → null | { fehler, code }   (22023, messages et ordre de D1)
//  · fensterRueckwirkend(alt, neu, heute) → bool : le premier jour qui change est à plus de 7 jours derrière heute
//  · zuordnungPruefen(neu, { zuordnungen, funktionen, alt }) → null | { fehler, code }   (rang, deux haupt)
//  · geteiltPruefen(funktionId, geteilt, { zuordnungen, inaktiv }) → null | { fehler, code }
// ============================================================
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { STATUS_OHNE_BERICHT, ZEITRAUM_MAX_TAGE } from "./konstanten.js";
import { tagIso, feiertageRP, istWochenende } from "./logic.js";

export const TRAEGER_ARTEN = Object.freeze(["haupt", "vertretung", "ungedeckt"]);
/** Une fenêtre d'absence : au plus 400 jours (T3 §2.1). */
export const FENSTER_MAX_TAGE = 400;
/** Bornes du début d'une fenêtre (D1) : pas avant le 01.01.2026, au plus heute + 400. */
export const FENSTER_AB = "2026-01-01";
export const FENSTER_VORAUS_TAGE = 400;
/** Rétroactif (D1) : le premier jour qui change est à plus de 7 jours derrière heute — permis, marqué, confirmé. */
export const RUECKWIRKEND_TAGE = 7;
/** Le rang d'un remplaçant : 1 … RANG_MAX. */
export const RANG_MAX = 20;

/** Les messages des refus (22023), mot pour mot ceux que D1 doit rendre (contrat D1 à confirmer). */
export const VERTRETUNG_TEXTE = Object.freeze({
  fensterDatum: "Abwesenheit: von und bis als Datum (bis leer = bis auf Weiteres)",
  fensterReihe: "Abwesenheit: bis liegt vor von",
  fensterLang: `Abwesenheit: höchstens ${FENSTER_MAX_TAGE} Tage`,
  fensterUeberschneidung: "Abwesenheit überschneidet sich mit einer anderen — bitte die bestehende ändern",
  rangUngueltig: `Rang: ganze Zahl von 1 bis ${RANG_MAX}`,
  rangNurVertretung: "Rang: nur für eine Vertretung",
  rangVergeben: "Rang schon vergeben",
  zweiHaupt: "Zwei Hauptverantwortliche gleichzeitig nur bei geteilter Funktion",
  geteiltNoetig: "Die Funktion hat zwei Hauptverantwortliche gleichzeitig — erst eine Zuordnung beenden",
});

const leer = (v) => v == null || v === "";
const liste = (x) => (Array.isArray(x) ? x : []);
const alsSet = (x) => (x instanceof Set ? x : new Set(liste(x)));
const archiviert = (x) => !!x && (x.archiviert === true || !leer(x.archiviert_am));
const artVon = (z) => (z && (z.art ?? z.rolle)) || null;
/** La ligne vaut-elle ce jour ? (gueltig_ab ≤ d ≤ gueltig_bis|∞) */
const gilt = (z, d) => !!z && !leer(z.gueltig_ab) && String(z.gueltig_ab) <= d && (leer(z.gueltig_bis) || d <= String(z.gueltig_bis));
/** Deux périodes [a1, b1] et [a2, b2] (b null = ouverte) se recouvrent-elles ? */
const ueberlappt = (a1, b1, a2, b2) => (leer(b2) || String(a1) <= String(b2)) && (leer(b1) || String(a2) <= String(b1));
const vergleich = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const fehler = (text, code = "22023") => ({ fehler: text, code });

/** Lundi–vendredi, hors fériés RP (le calendrier de logic.js, celui du Soll). */
export function werktagRP(datum) {
  const d = tagIso(datum);
  return !!d && !istWochenende(d) && !feiertageRP(Number(d.slice(0, 4))).has(d);
}

/** Le rang d'une affectation : le sien (entier ≥ 1), sinon celui de `raenge` (par id, puis par fonction+personne). */
export function rangVon(z, raenge = []) {
  const ok = (r) => Number.isInteger(r) && r >= 1;
  if (!z) return null;
  if (ok(z.rang)) return z.rang;
  const l = liste(raenge);
  const r = (z.id != null && l.find((x) => x && x.zuordnung_id === z.id))
    || l.find((x) => x && leer(x.zuordnung_id) && x.funktion_id === z.funktion_id && x.profil_id === z.profil_id);
  return r && ok(r.rang) ? r.rang : null;
}

/** Le jour de Berlin de l'archivage d'une fonction ("" = jamais archivée ; null = archivée sans date connue). */
function archivTag(f) {
  if (!f) return "";
  if (!leer(f.archiviert_am)) return berlinTag(f.archiviert_am) || null;
  return f.archiviert === true ? null : "";
}

/** La personne est-elle absente ce jour ? Fenêtre, statut du jour (urlaub/krank/frei), ou compte inactif.
 *  Rend un booléen, JAMAIS la raison. */
export function abwesendAm(profilId, datum, welt = {}) {
  const d = tagIso(datum);
  if (!d || leer(profilId)) return false;
  const w = welt || {};
  if (alsSet(w.inaktiv).has(profilId)) return true;
  if (liste(w.fenster).some((f) => f && f.profil_id === profilId && !archiviert(f) && !leer(f.von)
    && String(f.von) <= d && (leer(f.bis) || d <= String(f.bis)))) return true;
  return liste(w.tage).some((t) => t && t.profil_id === profilId && !archiviert(t) && tagIso(t.datum) === d && STATUS_OHNE_BERICHT.includes(t.status));
}

/** Les affectations en vigueur d'une fonction ce jour (non archivées, qui couvrent le jour). */
function inKraftAm(funktionId, d, w) {
  return liste(w.zuordnungen).filter((z) => z && z.funktion_id === funktionId && !archiviert(z) && gilt(z, d));
}

/** Les personnes distinctes, triées par début d'affectation puis par id. */
function personen(zeilen, mitRang = null) {
  const best = new Map();
  for (const z of zeilen) {
    const p = z.profil_id;
    if (leer(p)) continue;
    const rang = mitRang ? rangVon(z, mitRang) : null;
    const alt = best.get(p);
    const schluessel = { profil_id: p, rang, ab: String(z.gueltig_ab) };
    if (!alt) { best.set(p, schluessel); continue; }
    // une même personne deux fois : le plus petit rang, puis le plus ancien début
    const besser = mitRang
      ? (rang != null && (alt.rang == null || rang < alt.rang)) || (rang === alt.rang && schluessel.ab < alt.ab)
      : schluessel.ab < alt.ab;
    if (besser) best.set(p, schluessel);
  }
  return [...best.values()].sort((a, b) => {
    if (mitRang) {
      if (a.rang != null && b.rang == null) return -1;
      if (a.rang == null && b.rang != null) return 1;
      if (a.rang !== b.rang) return a.rang - b.rang;
    }
    return vergleich(a.ab, b.ab) || vergleich(String(a.profil_id), String(b.profil_id));
  });
}

/** Qui porte la fonction `funktionId` le jour `datum` ? Voir les règles ① – ⑦ en tête. null : argument manquant,
 *  ou fonction absente de `welt.funktionen` quand la liste est donnée (tagesbericht_traeger_am rend null). */
export function traegerAm(funktionId, datum, welt = {}) {
  const d = tagIso(datum);
  if (!d || leer(funktionId)) return null;
  const w = welt || {};
  const funktion = liste(w.funktionen).find((f) => f && f.id === funktionId) || null;
  if (!funktion && Array.isArray(w.funktionen)) return null;
  const geteilt = !!funktion && funktion.geteilt === true;
  const ende = archivTag(funktion);
  const inKraft = ende === "" || (ende !== null && d <= ende);
  const werktag = werktagRP(d);
  const basis = { geteilt, werktag, inKraft, konflikt: false };
  if (!inKraft) return { traeger: null, art: "ungedeckt", rang: null, ...basis };

  const inaktiv = alsSet(w.inaktiv);
  const zeilen = inKraftAm(funktionId, d, w);
  const haupt = personen(zeilen.filter((z) => artVon(z) === "haupt"));
  const hauptIds = new Set(haupt.map((h) => h.profil_id));
  // ③ sans la case « geteilt », deux titulaires actifs le même jour : un état refusé à l'écriture → la GF le voit
  if (!geteilt && haupt.filter((h) => !inaktiv.has(h.profil_id)).length > 1) {
    return { traeger: null, art: "ungedeckt", rang: null, ...basis, konflikt: true };
  }
  // ⑥ week-end, férié RP : personne n'est appelé
  if (!werktag) return haupt.length ? { traeger: haupt[0].profil_id, art: "haupt", rang: null, ...basis } : { traeger: null, art: "ungedeckt", rang: null, ...basis };
  // ② un titulaire présent
  const da = haupt.find((h) => !abwesendAm(h.profil_id, d, w));
  if (da) return { traeger: da.profil_id, art: "haupt", rang: null, ...basis };
  // ④ les remplaçants, par rang
  const nicht = new Set(liste(w.kannNicht).filter((k) => k && !archiviert(k) && k.funktion_id === funktionId && tagIso(k.datum) === d).map((k) => k.profil_id));
  const kandidaten = personen(zeilen.filter((z) => artVon(z) === "vertretung" && !hauptIds.has(z.profil_id)), liste(w.raenge));
  const v = kandidaten.find((k) => !nicht.has(k.profil_id) && !abwesendAm(k.profil_id, d, w));
  if (v) return { traeger: v.profil_id, art: "vertretung", rang: v.rang, ...basis };
  // ⑤
  return { traeger: null, art: "ungedeckt", rang: null, ...basis };
}

/** Le porteur, ou la forme « hors vigueur » quand traegerAm rend null (fonction inconnue) : pour les listes. */
const traegerOderAus = (f, d, w) => traegerAm(f, d, w) || { traeger: null, art: "ungedeckt", rang: null, geteilt: false, werktag: werktagRP(d), inKraft: false, konflikt: false };

/** Les jours de von à bis inclus (vide si la période est fausse ou dépasse ZEITRAUM_MAX_TAGE). */
export function tageVonBis(von, bis) {
  const a = tagIso(von), b = tagIso(bis);
  if (!a || !b || a > b) return [];
  const out = [];
  for (let d = a; d <= b; d = berlinTagPlus(d, 1)) {
    out.push(d);
    if (out.length > ZEITRAUM_MAX_TAGE + 1) return [];
  }
  return out;
}

/** Le porteur de chaque jour d'une période. */
export function traegerZeitraum(funktionId, von, bis, welt = {}) {
  return tageVonBis(von, bis).map((datum) => ({ datum, ...traegerOderAus(funktionId, datum, welt) }));
}

/** La tuile GF « ungedeckt » : un jour ouvré où une fonction en vigueur n'a aucun porteur. */
export const zuMelden = (r) => !!r && r.art === "ungedeckt" && r.werktag === true && r.inKraft === true;

/** Les jours « ungedeckt » à signaler (GF), pour une liste de fonctions. */
export function ungedecktZeitraum(funktionIds, von, bis, welt = {}) {
  const out = [];
  for (const datum of tageVonBis(von, bis)) {
    for (const f of liste(funktionIds)) {
      const r = traegerAm(f, datum, welt);
      if (r && zuMelden(r)) out.push({ funktion_id: f, datum, konflikt: r.konflikt });
    }
  }
  return out;
}

/** Les fonctions où `profilId` est remplaçant en vigueur ce jour, et s'il est appelé (`zu_vertreten`).
 *  NON-FUITE : funktion_id, datum, rang, zu_vertreten — rien d'autre. */
export function vertretungenAm(profilId, datum, welt = {}) {
  const d = tagIso(datum);
  if (!d || leer(profilId)) return [];
  const w = welt || {};
  const funktionen = [...new Set(liste(w.zuordnungen)
    .filter((z) => z && z.profil_id === profilId && artVon(z) === "vertretung" && !archiviert(z) && gilt(z, d))
    .map((z) => z.funktion_id))].sort((a, b) => vergleich(String(a), String(b)));
  const out = [];
  for (const f of funktionen) {
    const r = traegerAm(f, d, w);
    if (!r || !r.inKraft) continue;
    // D1 (tagesbericht_zu_vertreten) : une fonction archivée n'entre jamais dans « zu vertreten », même le jour même
    if (archiviert(liste(w.funktionen).find((x) => x && x.id === f))) continue;
    const zeilen = inKraftAm(f, d, w);
    // titulaire ET remplaçant de la même fonction ce jour : il la tient comme titulaire, pas comme remplaçant
    if (zeilen.some((z) => artVon(z) === "haupt" && z.profil_id === profilId)) continue;
    const eigen = personen(zeilen.filter((z) => artVon(z) === "vertretung" && z.profil_id === profilId), liste(w.raenge))[0];
    if (!eigen) continue;
    out.push({ funktion_id: f, datum: d, rang: eigen.rang, zu_vertreten: r.art === "vertretung" && r.traeger === profilId });
  }
  return out;
}

/** Les fonctions que `profilId` porte comme remplaçant ce jour (« Funktion zu vertreten »).
 *  NON-FUITE : funktion_id, datum, rang — jamais un statut, une source, une fenêtre, ni le titulaire. */
export function zuVertretenAm(profilId, datum, welt = {}) {
  return vertretungenAm(profilId, datum, welt).filter((v) => v.zu_vertreten).map(({ funktion_id, datum: d, rang }) => ({ funktion_id, datum: d, rang }));
}

/** Idem sur une période (triés par jour, puis par fonction). */
export function zuVertretenZeitraum(profilId, von, bis, welt = {}) {
  return tageVonBis(von, bis).flatMap((d) => zuVertretenAm(profilId, d, welt));
}

const jours = (von, bis) => Math.round((Date.parse(`${bis}T00:00:00Z`) - Date.parse(`${von}T00:00:00Z`)) / 86_400_000);

/** Une fenêtre d'absence est-elle recevable ? (22023 ; l'ordre des refus est celui de tagesbericht_fenster_schreiben)
 *  `andere` : les autres fenêtres de la MÊME personne (les archivées et celle de même id sont ignorées).
 *  `heute` (facultatif) : la borne von ≤ heute + 400 ; von < 2026-01-01 est toujours refusé. */
export function fensterPruefen(fenster, { andere = [], heute = null } = {}) {
  const f = fenster && typeof fenster === "object" ? fenster : {};
  const von = tagIso(f.von);
  const bis = leer(f.bis) ? null : tagIso(f.bis);
  if (!von || (!leer(f.bis) && !bis)) return fehler(VERTRETUNG_TEXTE.fensterDatum);
  if (von < FENSTER_AB || (tagIso(heute) && von > berlinTagPlus(tagIso(heute), FENSTER_VORAUS_TAGE))) return fehler(VERTRETUNG_TEXTE.fensterDatum);
  if (bis != null && bis < von) return fehler(VERTRETUNG_TEXTE.fensterReihe);
  if (bis != null && jours(von, bis) + 1 > FENSTER_MAX_TAGE) return fehler(VERTRETUNG_TEXTE.fensterLang);
  if (archiviert(f)) return null;
  const kreuzt = liste(andere).some((x) => x && !archiviert(x) && (f.id == null || x.id !== f.id)
    && (f.profil_id == null || x.profil_id == null || x.profil_id === f.profil_id) && !leer(x.von)
    && ueberlappt(von, bis, x.von, x.bis));
  return kreuzt ? fehler(VERTRETUNG_TEXTE.fensterUeberschneidung) : null;
}

/** La marque `rueckwirkend` de D1 : le premier jour dont la couverture change est à plus de 7 jours derrière heute.
 *  `alt` : la fenêtre d'avant (null = neuve) ; `neu` : { von, bis|null, archiviert? }. Permis, jamais un refus :
 *  l'écran demande seulement une confirmation. */
export function fensterRueckwirkend(alt, neu, heute) {
  const h = tagIso(heute);
  if (!h) return false;
  const n = neu && typeof neu === "object" ? neu : {};
  const grenze = berlinTagPlus(h, -RUECKWIRKEND_TAGE);
  let frueh;
  if (!alt) frueh = tagIso(n.von);
  else if (n.archiviert === true) frueh = tagIso(alt.von);
  else {
    const kand = [];
    const av = tagIso(alt.von), nv = tagIso(n.von);
    if (av !== nv) kand.push([av, nv].filter(Boolean).sort()[0]);
    const ab = leer(alt.bis) ? null : tagIso(alt.bis), nb = leer(n.bis) ? null : tagIso(n.bis);
    if (ab !== nb) {
      const klein = ab == null ? nb : nb == null ? ab : (ab < nb ? ab : nb);
      if (klein) kand.push(berlinTagPlus(klein, 1));
    }
    frueh = kand.filter(Boolean).sort()[0] || null;
  }
  return !!frueh && frueh < grenze;
}

/** Une affectation (op ou ligne) est-elle recevable sous la clé ? Rang 1…RANG_MAX, seulement pour une vertretung,
 *  unique par fonction sur des périodes qui se recouvrent ; deux `haupt` (personnes différentes, actives) qui se
 *  recouvrent seulement pour une fonction `geteilt`. `alt` : la ligne d'avant (clore, archiver ou ne rien élargir
 *  n'est JAMAIS refusé — le passé déjà écrit reste tel quel). */
export function zuordnungPruefen(neu, { zuordnungen = [], funktionen = [], inaktiv = [], alt = null } = {}) {
  const z = neu && typeof neu === "object" ? neu : {};
  const art = artVon(z);
  const rang = z.rang;
  if (rang != null && art !== "vertretung") return fehler(VERTRETUNG_TEXTE.rangNurVertretung);
  if (rang != null && !(Number.isInteger(rang) && rang >= 1 && rang <= RANG_MAX)) return fehler(VERTRETUNG_TEXTE.rangUngueltig);
  if (archiviert(z)) return null;
  const altArt = alt ? artVon(alt) : null;
  const breiter = !alt || altArt !== art || String(z.gueltig_ab) < String(alt.gueltig_ab)
    || (leer(z.gueltig_bis) && !leer(alt.gueltig_bis)) || (!leer(z.gueltig_bis) && !leer(alt.gueltig_bis) && String(z.gueltig_bis) > String(alt.gueltig_bis))
    || archiviert(alt);
  const andere = liste(zuordnungen).filter((x) => x && x.id !== z.id && x.funktion_id === z.funktion_id && !archiviert(x)
    && ueberlappt(z.gueltig_ab, z.gueltig_bis, x.gueltig_ab, x.gueltig_bis));
  if (art === "vertretung" && rang != null && (breiter || (alt && alt.rang !== rang))) {
    if (andere.some((x) => artVon(x) === "vertretung" && x.profil_id !== z.profil_id && x.rang === rang)) return fehler(VERTRETUNG_TEXTE.rangVergeben);
  }
  if (art === "haupt" && breiter) {
    const f = liste(funktionen).find((x) => x && x.id === z.funktion_id);
    const aus = alsSet(inaktiv);
    if (!(f && f.geteilt === true) && !aus.has(z.profil_id)
      && andere.some((x) => artVon(x) === "haupt" && x.profil_id !== z.profil_id && !aus.has(x.profil_id))) return fehler(VERTRETUNG_TEXTE.zweiHaupt);
  }
  return null;
}

/** Retirer la case « geteilt » n'est recevable que si aucun jour n'a deux `haupt` actifs (personnes différentes). */
export function geteiltPruefen(funktionId, geteilt, { zuordnungen = [], inaktiv = [] } = {}) {
  if (geteilt === true) return null;
  const aus = alsSet(inaktiv);
  const h = liste(zuordnungen).filter((x) => x && x.funktion_id === funktionId && artVon(x) === "haupt" && !archiviert(x) && !aus.has(x.profil_id));
  for (let i = 0; i < h.length; i += 1) {
    for (let j = i + 1; j < h.length; j += 1) {
      if (h[i].profil_id !== h[j].profil_id && ueberlappt(h[i].gueltig_ab, h[i].gueltig_bis, h[j].gueltig_ab, h[j].gueltig_bis)) return fehler(VERTRETUNG_TEXTE.geteiltNoetig);
    }
  }
  return null;
}
