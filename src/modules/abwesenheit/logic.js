// ============================================================
//  ABWESENHEITS-ÜBERSICHT (n°103) — « on doit avoir tout ces übersicht » :
//  la LISTE de qui est absent et quand — Urlaub (période), Krank (période),
//  Nicht verfügbar (jours « kann nicht » de la Verfügbarkeit, regroupés en
//  périodes). Logique PURE : l'écran ne fait que l'afficher.
//
//  L'ACTION sur la planification et la paie existe déjà ailleurs et n'est
//  pas dupliquée ici : buildAbsences/isAbsent (exclusion du Vorschlag,
//  marquage à la Zuweisung, alerte Cockpit), absenz.js (bascule « pendeln »
//  rétroactive), nachweis/vertrag (règles de paie n°64/n°104).
// ============================================================
// 05.09.2026 · S36 — `dateLabel` est LE formateur de date de la maison ; le
// motif de refus du chevauchement nomme sa période avec lui, jamais avec un
// gabarit maison de plus.
// 05.09.2026 · S23 (confirmation KONF2) — `istTagesDatum` est LE juge de forme
// des jours de la maison ; la porte des absences ne s'en écrit pas un second,
// elle l'appelle.
import { isoDay, dateLabel, istTagesDatum, berlinDatum, berlinTag, berlinTageDiff } from "../../lib/dates.js"; import { namensSchluessel, gleicherName } from "../../lib/format.js"; import { N3_SCHALTER, n3An } from "../../lib/business1213.js";   // audit ba-16 MA-05 : UNE règle de nom (celle de la liste du MA) ; Z1 N3 (13.12) : la clé des priorités
// 02.09.2026, agents — « Le bandeau des absences dit “Urlaub” là où la paie dit
// “Krank” » : le barème « un jour porte UNE catégorie » existe déjà, et il ne
// doit en exister QU'UN — celui du Nachweis (n°111, n°235, « Krank statt
// Urlaub »). On l'IMPORTE plutôt que d'en réécrire un second ici : deux
// barèmes pour une même question, c'est exactement le piège du SINGLE_SOURCE.
import { KATEGORIE_VORRANG } from "../lohn/nachweis.js";
// 29.09.2026 · Z3, clause 226 — le Zeitbefund et ce fichier posaient la MÊME
// question (un Antrag en vigueur recouvre-t-il ce jour ?) avec deux écritures
// différentes. Une seule vit désormais, dans l'adaptateur, et les deux la
// lisent. `adapter.js` est pur : ce fichier reste sans I/O.
import { antragInKraft, antragDecktTag } from "../zeitbefund/adapter.js"; import { krankMitAU } from "./regeln.js";
// 30.10.2026 · Audit 18 (K2, M3) — les jours d'un congé se comptent avec LA
// règle du compte (`urlaubstage`, lundi–vendredi) ; l'export écrit ses champs
// avec LE `csvFeld` de la maison. Aucun second compteur, aucun second échappement.
import { urlaubstageListe, istUrlaubAnrechenbar } from "../verwaltung/logic.js"; import { maFuerListe } from "../verwaltung/urlaubTage1224.js";
import { csvFeld } from "../../lib/export/datev.js"; import { luAn, LU_SCHALTER } from "./luSchalter.js";   // P1 P40
// (24.12) la garde des homonymes ne dépend plus de zeit:zf_mineurs, voir abwesenheitUeberschneidung

const tag = (x) => String(x || "").slice(0, 10);
/** QCM ABW.3 — les jours CALENDAIRES de von à bis inclus ; `null` si illisible. */
export function kalendertage(von, bis) {
  const ms = (x) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(tag(x)); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
  const v = ms(von), b = ms(bis || von);
  return Number.isFinite(v) && Number.isFinite(b) && b >= v ? Math.round((b - v) / 86400000) + 1 : null;
}

/** Statut temporel d'une période par rapport à aujourd'hui.
 *
 *  29.09.2026 · Z3, clause 226 — « CETTE PÉRIODE RECOUVRE-T-ELLE CE JOUR ? »
 *  N'A QU'UNE RÉPONSE. Elle s'écrivait ici (`v > h` / `b < h`) et une seconde
 *  fois dans l'adaptateur du Zeitbefund (`deckt`). Deux écritures d'un seul
 *  encadrement de dates : le jour où l'une traite `bis` absent autrement que
 *  l'autre, le bandeau des absences et la journée que la paie compte cessent
 *  de parler du même homme — c'est le n°111 tout entier. La question passe
 *  donc par `antragDecktTag` ; ce qui reste ici, ce sont les DEUX AUTRES
 *  réponses (avant, après), que le Zeitbefund n'a jamais eu à donner. */
export function periodenStatus(von, bis, heuteIso) {
  const h = tag(heuteIso), v = tag(von), b = tag(bis || von);
  if (!v) return "unbekannt";
  if (antragDecktTag({ von: v, bis: b }, h)) return "aktiv";
  return b < h ? "vorbei" : "kommend";
}

/** Jours « nein » d'un Mitarbeiter (state:verf), regroupés en périodes
 *  CONTIGUËS von–bis — 20 croix isolées ne font pas 20 lignes. */
export function verfPerioden(tage) {
  const neinTage = Object.entries(tage || {})
    .filter(([, w]) => w === "nein").map(([iso]) => tag(iso))
    .filter(Boolean).sort();
  const out = [];
  for (const t of neinTage) {
    const letzte = out[out.length - 1];
    if (letzte) {
      const d = new Date(letzte.bis + "T12:00:00");
      d.setDate(d.getDate() + 1);
      if (isoDay(d) === t) { letzte.bis = t; letzte.tage++; continue; }
    }
    out.push({ von: t, bis: t, tage: 1 });
  }
  return out;
}

/** La liste complète — trois familles, chacune datée et qualifiée.
 *  antraege : les Anträge (seuls les GENEHMIGT comptent — un « eingereicht »
 *  n'agit encore nulle part) ; verf : { maId: { iso: "ja"|"nein" } } ;
 *  mitarbeiter : les Stammdaten (pour nommer les maId de verf). */
export function abwesenheitsListe({ antraege = [], verf = {}, mitarbeiter = [], heute, feiertage = null, urlaubKonto = null } = {}) {   // 24.12 : `urlaubKonto` (s'il est lu) → les jours dans l'unité du compte · audit2 métier A1 (10.11.2026) : `feiertage(von, bis)` → les jours fériés ISO de la période (optionnel)
  // 16.10.2026 · BUGS-947 JOSAN-V2-R19 — AUJOURD'HUI EST UN JOUR DE BERLIN.
  // `tag()` coupait l'instant reçu aux dix premiers caractères : sur un
  // horodatage ISO (ce que l'écran passait, `new Date().toISOString()`) cela
  // rend le jour UTC. Entre minuit et 01h/02h de Berlin, l'écran tenait donc
  // la veille pour aujourd'hui — un Urlaub commencé ce matin s'affichait
  // encore « zukünftig ». `berlinTag` lit le jour CALENDAIRE de Berlin d'un
  // instant ; le repli `tag()` garde les chaînes qu'aucune horloge ne lit.
  const roh = heute || new Date();
  const heuteIso = berlinTag(roh) || tag(roh);
  const mach = (a, art) => ({
    name: a.name, art, von: tag(a.von), bis: tag(a.bis || a.von),
    status: periodenStatus(a.von, a.bis, heuteIso),
    quelle: a.quelle === "buero" ? (a.herkunft === "zeiterfassung" || (a.ts && !a.detail) ? "vom Büro erfasst" : "telefonisch erfasst") : a.quelle === "durchfuehrung" ? "aus der Durchführung gemeldet" : "vom Mitarbeiter beantragt",   // R3.3 : la Krankmeldung de la Durchführung (F9) n'est pas une demande du Mitarbeiter · P015-F10 : « buero » avec `ts` et sans `detail` = Zeiterfassung (zeitbefund/repository.js#abwesenheitEintragen) ; la saisie téléphonique (App.jsx telErfassen) porte toujours son `detail`
    fileId: a.fileId || null, antragId: a.id,
    // Audit 18-K2 : la liste des congés dit combien de jours le compte débite.
    ...(art === "Urlaub" ? { tage: urlaubTageOhneFeiertag(a, feiertage, maFuerListe(a, mitarbeiter, urlaubKonto)), maId: a.maId || null, ...(istUrlaubAnrechenbar(a.art) ? {} : { nichtVomKonto: true }) } : {}),   // audit2 A1 : le compte ne débite pas un jour férié (R3.2, urlaubVerbuchen) — la liste non plus
    // P1 P40 · QCM ABW.3 (Inhaber, 30.10.2026) : « jours calendaires pour la maladie » — une Krankmeldung compte TOUS les jours de von à bis, week-end compris. Sous abwesenheit:resturlaub_spalte ; AUS = la liste d'aujourd'hui.
    ...(art === "Krank" && luAn(LU_SCHALTER.RESTURLAUB_SPALTE) ? { tage: kalendertage(a.von, a.bis || a.von), tageArt: "kalender" } : {}),
  });
  // Z3 : `antragInKraft` est le SEUL mot qui met un Antrag en vigueur, et
  // c'est celui que le Zeitbefund lit. Le littéral « genehmigt » vivait ici en
  // quatre exemplaires ; celui-ci était le premier que la paie croise.
  const genehmigt = antraege.filter((a) => antragInKraft(a) && a.von);
  const urlaub = genehmigt.filter((a) => a.typ === "urlaub").map((a) => mach(a, "Urlaub"));
  const krank = genehmigt.filter((a) => a.typ === "krank").map((a) => mach(a, "Krank"));
  // 27.10.2026 (W4, 040770) : sans personal.gesundheit_lesen ni lohn.betraege_lesen, le serveur
  // rend la maladie d'un autre comme « abwesend », sans motif — elle reste une absence à montrer.
  const abwesend = genehmigt.filter((a) => a.typ === "abwesend").map((a) => mach(a, "Abwesend"));
  const nameVon = new Map((mitarbeiter || []).map((m) => [m.id, m.name]));
  const nichtVerfuegbar = [];
  for (const [maId, tage] of Object.entries(verf || {})) {
    for (const p of verfPerioden(tage)) {
      nichtVerfuegbar.push({ name: nameVon.get(maId) || maId, maId, art: "Nicht verfügbar",
        von: p.von, bis: p.bis, tage: p.tage, status: periodenStatus(p.von, p.bis, heuteIso) });
    }
  }
  const chrono = (a, b) => a.von.localeCompare(b.von) || String(a.name || "").localeCompare(String(b.name || ""));   // 11.11.2026 (audit module, A1) : une ligne ancienne sans `name` ne fait plus lever le tri
  return { urlaub: urlaub.sort(chrono), krank: krank.sort(chrono), abwesend: abwesend.sort(chrono),
    nichtVerfuegbar: nichtVerfuegbar.sort(chrono) };
}

/** Qui manque AUJOURD'HUI — le bandeau d'en-tête de l'écran.
 *
 *  02.09.2026, agents — « Le bandeau des absences dit “Urlaub” là où la paie
 *  dit “Krank” » : la boucle gardait la PREMIÈRE entrée par nom, et l'ordre du
 *  spread faisait la loi (Urlaub d'abord). Un homme en congé qui tombe malade
 *  était donc annoncé « Urlaub » au bandeau pendant que le Nachweis du même
 *  jour écrivait « Krank statt Urlaub » — l'Einsatzleitung lisait la mauvaise
 *  raison, et personne ne réclamait l'AU qui va avec. On tranche désormais
 *  avec le SEUL barème de la maison, `KATEGORIE_VORRANG` : Krank passe avant
 *  Urlaub, et « Nicht verfügbar » (absent du barème) vient en dernier. */
const artRang = (art) => {
  const i = KATEGORIE_VORRANG.indexOf(art);
  return i < 0 ? 99 : i;
};

export function heuteAbwesend(liste) {
  const alle = [...(liste.urlaub || []), ...(liste.krank || []), ...(liste.abwesend || []), ...(liste.nichtVerfuegbar || [])];
  const heute = alle.filter((a) => a.status === "aktiv");
  const proName = new Map();
  for (const a of heute) {
    const alt = proName.get(a.name);
    if (alt === undefined || artRang(a.art) < artRang(alt)) proName.set(a.name, a.art);
  }
  return [...proName.entries()].map(([name, art]) => ({ name, art }))
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
}

// ============================================================
//  30.10.2026 · AUDIT 18-M3 — FILTRER, VOIR LE MOIS, EXPORTER.
//
//  L'Übersicht n'avait qu'un bouton (« nur aktuelle & kommende ») : ni choix
//  du Mitarbeiter, ni choix du mois, ni grille, ni export. Tout reste PUR ici,
//  l'écran ne fait que l'appeler.
// ============================================================
const FAMILIEN = ["urlaub", "krank", "abwesend", "nichtVerfuegbar"];
const MONAT_RE = /^(\d{4})-(0[1-9]|1[0-2])$/; /** 11.11.2026 (audit module, A2) : `<input type="month">` est un champ TEXTE sur Firefox et Safari de bureau — « 11.2026 », « 11/2026 », « 2026-3 » → « YYYY-MM » ; tout le reste (saisie en cours, mois 13) → "" : pas de filtre. */ export function monatNormalisiert(roh) { const s = String(roh == null ? "" : roh).trim(); const m = /^(\d{4})-(\d{1,2})$/.exec(s); const d = m ? null : /^(\d{1,2})[./](\d{4})$/.exec(s); const j = m ? m[1] : d ? d[2] : "", mo = +(m ? m[2] : d ? d[1] : 0); return j && mo >= 1 && mo <= 12 ? `${j}-${String(mo).padStart(2, "0")}` : ""; }

/** Les jours ISO d'un mois « YYYY-MM » — vide si le mois est mal formé. */
function monatsTage(monat) {
  const m = MONAT_RE.exec(String(monat || ""));
  if (!m) return [];
  const n = new Date(Date.UTC(+m[1], +m[2], 0)).getUTCDate();
  return Array.from({ length: n }, (_, i) => `${monat}-${String(i + 1).padStart(2, "0")}`);
}

/** La liste réduite à un Mitarbeiter (`name`) et/ou à un mois (`monat`,
 *  « YYYY-MM ») : une période reste si elle TOUCHE le mois. Sans critère, la
 *  liste revient telle quelle. */
export function abwesenheitenFiltern(liste, { name = "", monat = "" } = {}) {
  const tage = monatsTage(monat);
  if (!name && !tage.length) return liste;
  const erster = tage[0], letzter = tage[tage.length - 1];
  const passt = (z) => (!name || z.name === name)
    && (!tage.length || (z.von <= letzter && (z.bis || z.von) >= erster));
  const out = { ...liste };
  for (const f of FAMILIEN) out[f] = (liste[f] || []).filter(passt);
  return out;
}

/** Les noms présents dans la liste, une fois chacun, triés — le choix du filtre. */
export function abwesenheitsNamen(liste) {
  const s = new Set();
  for (const f of FAMILIEN) for (const z of liste[f] || []) if (z.name) s.add(z.name);
  return [...s].sort((a, b) => a.localeCompare(b));
}

/** La grille du mois : une ligne par Mitarbeiter absent ce mois-là, une
 *  colonne par jour. Un jour ne porte qu'UNE catégorie, tranchée par le même
 *  barème que le bandeau (`KATEGORIE_VORRANG` : Krank avant Urlaub). */
export function monatsRaster(liste, monat) {
  const tage = monatsTage(monat);
  if (!tage.length) return { tage: [], zeilen: [] };
  const proName = new Map();
  for (const f of FAMILIEN) for (const z of liste[f] || []) {
    for (const t of tage) {
      if (t < z.von || t > (z.bis || z.von)) continue;
      const zellen = proName.get(z.name) || {};
      if (!zellen[t] || artRang(z.art) < artRang(zellen[t])) zellen[t] = z.art;
      proName.set(z.name, zellen);
    }
  }
  const zeilen = [...proName.entries()].map(([name, zellen]) => ({ name, zellen }))
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
  return { tage, zeilen };
}

const deDatum = (iso) => { const [j, m, t] = String(iso || "").split("-"); return t ? `${t}.${m}.${j}` : ""; }; function urlaubTageOhneFeiertag(a, feiertage, ma) { const von = tag(a.von), bis = tag(a.bis || a.von); const frei = new Set(typeof feiertage === "function" ? (feiertage(von, bis) || []).map((f) => tag(f)) : []); return urlaubstageListe(von, bis, ma).filter((t) => !frei.has(t)).length; }   // audit2 métier A1 : lu–ve (ou les jours de la personne), moins les jours fériés — la règle de `urlaubVerbuchen`
/** audit2 restes R3 : une absence accordée qui ne débite pas le compte (« Unbezahlt frei », « Fortbildung », « Sonstiges » — `istUrlaubAnrechenbar`) le DIT à côté de ses jours. */ export const NICHT_VOM_KONTO = "nicht vom Konto"; export const tageWort = (n) => (Number(n) === 1 ? "Tag" : "Tage");   /* rev 1111 D1 : « 1 Tag », jamais « 1 Tage » */ export const tageMitKonto = (z) => (z && z.tage != null && z.nichtVomKonto ? `${z.tage} · ${NICHT_VOM_KONTO}` : z && z.tage);
/** L'export CSV (séparateur « ; », comme les autres exports de la maison) de
 *  la liste telle qu'elle est filtrée. Les mots restent allemands. */
export function abwesenheitenCsv(liste) {
  const kopf = ["Art", "Mitarbeiter", "von", "bis", "Tage", "Status", "Quelle"];
  const zeilen = [kopf.join(";")];
  for (const f of FAMILIEN) for (const z of liste[f] || []) {
    zeilen.push([z.art, z.name, deDatum(z.von), deDatum(z.bis || z.von),
      z.tage == null ? "" : tageMitKonto(z), z.status, z.quelle || ""].map((v) => csvFeld(v)).join(";"));
  }
  return zeilen.join("\n");
}

// ============================================================
//  12.08 · DÉFAUT n°111, SECONDE MOITIÉ — LE COMPTE ET LE NACHWEIS EN
//  DÉSACCORD.
//
//  Quand un Krank tombe dans un Urlaub déjà accordé, le Nachweis ne compte
//  plus le jour qu'une fois (`Krank statt Urlaub`) — mais le compte d'Urlaub
//  garde son jour décompté. Mesuré : le document de paie dit 2 jours, le
//  compte en dit 3.
//
//  On ne réécrit pas le compte tout seul (doctrine du n°33 : la Verwaltung
//  sait s'il y avait un Attest, c'est elle qui tranche). On la PRÉVIENT.
//
//  Ces deux exports vivent ici, et pas dans le composant, pour une raison
//  que ce journal a payée deux fois : une règle qu'un test ne peut pas lire
//  est une règle que personne ne relit (n°53, puis n°109 — où un banc avait
//  gelé une liste incomplète pendant des semaines).
// ============================================================

/** La Verwaltung tient le compte d'Urlaub ; le Lohn paie sur le Nachweis.
 *  Les deux doivent voir le même fait, sinon l'un corrigera seul. */
export const KRANK_IM_URLAUB_EMPFAENGER = ["verwaltung", "lohn"];

/** Jours OUVRÉS d'un Krank qui tombent dans un Urlaub déjà `genehmigt` du
 *  même Mitarbeiter. Même règle de Werktage que le Nachweis et que
 *  `urlaubstage()` — un samedi n'a jamais été un jour de congé.
 *
 *  Un jour chevauché par DEUX congés ne se compte qu'une fois : c'est tout
 *  le sujet du n°111, il serait cocasse de le rater ici. */
export function urlaubstageImKrank(antraege, krank) {
  const n = String((krank && krank.name) || "").trim().toLowerCase();
  const von = tag(krank && krank.von);
  const bis = tag((krank && krank.bis) || (krank && krank.von));
  if (!n || !von) return [];
  const tage = new Set();
  for (const u of antraege || []) {
    if (!u || u.typ !== "urlaub" || !antragInKraft(u)) continue;   // Z3 — un seul mot
    if (String(u.name || "").trim().toLowerCase() !== n || !u.von) continue;
    const uVon = tag(u.von), uBis = tag(u.bis || u.von);
    const d0 = von > uVon ? von : uVon;
    const d1 = bis < uBis ? bis : uBis;
    if (d0 > d1) continue;
    for (let d = new Date(d0 + "T00:00:00"); !isNaN(d) && isoDay(d) <= d1; d.setDate(d.getDate() + 1)) {
      const wd = d.getDay();
      if (wd !== 0 && wd !== 6) tage.add(isoDay(d));
    }
  }
  return [...tage].sort();
}

// ============================================================
//  n°219 — UN ACTE ANNONCE SON NOM, AUSSI DANS LA POCHE DU MITARBEITER.
//
//  Mesuré en production (TEST 40, Gespräch a1786945429585) : QUATRE
//  transitions jouées — in Prüfung, abgelehnt, genehmigt, storniert — et
//  le Mitarbeiter a reçu « ❌ abgelehnt » pour TROIS d'entre elles. La
//  mise « in Prüfung » (dont le but déclaré est de dire « on s'en
//  occupe ») arrivait comme un refus ; le storno d'un accord aussi.
//  Le message écrasait cinq états en deux libellés pendant que le toast
//  du DÉCIDEUR, trois lignes plus haut, nommait chacun correctement.
//  Famille (ii) : le statut existe, le bâtisseur de message ne le lisait
//  pas. C'est le n°144 en miroir (« une Ablehnung annonce une Ablehnung ») :
//  une mise en examen n'annonce pas un refus.
// ============================================================
/** Le signe et le libellé (clé i18n) du message envoyé au Mitarbeiter
 *  quand SON Antrag change d'état. Un état inconnu se montre tel quel —
 *  jamais déguisé en refus. */
export function antragStatusMeldung(status) {
  const M = {
    genehmigt:   { zeichen: "✅", label: "genehmigt" },
    abgelehnt:   { zeichen: "❌", label: "abgelehnt" },
    in_pruefung: { zeichen: "⏳", label: "in Prüfung" },
    storniert:   { zeichen: "↩", label: "storniert" },
    eingereicht: { zeichen: "🔁", label: "wieder offen" },
    // 05.09.2026 · DÉCISION 15 — un SIXIÈME état est né ce matin (« Rückfrage :
    // décision suspendue, l'homme est interrogé »), et il arrive chez le
    // Mitarbeiter par ce chemin-ci. Il y arrivait SANS libellé : `M[status]`
    // ne le connaissait pas, le repli rendait le mot-machine, et l'homme
    // lisait « ℹ Urlaub — rueckfrage ». C'est très exactement le n°219 que ce
    // bloc répare — un acte annonce SON nom — reproduit sur l'état neuf. La
    // clef « Rückfrage » existe déjà dans les cinq langues (src/i18n.auto.js) :
    // aucune traduction n'est créée ici, une était simplement non appelée.
    rueckfrage:  { zeichen: "❓", label: "Rückfrage" },
  };
  return M[status] || { zeichen: "ℹ", label: String(status || "") };
}

// ============================================================
//  12.08 · DÉFAUT n°112 — « DIE AU KANNST DU AUCH SPÄTER NACHREICHEN. »
//
//  L'app dit cette phrase au Mitarbeiter, mot pour mot, au moment où il
//  déclare sa maladie. Elle est juste : on ne bloque pas un malade pour un
//  papier. Mais mesuré en jouant S-018 — un Krank genehmigt le 03.08, sans
//  AU, sept jours plus tard :
//
//      notifications          223 → 223      (aucune)
//      écran Abwesenheiten    ne l'affiche même plus (« nur aktuelle
//                             & kommende ») — le Krank passé sort de la vue
//                             AVEC son justificatif jamais fourni
//
//  Et pendant ce temps l'argent part : en Vollzeit le Krank est payé dès
//  l'approbation (n°64), AU ou pas. **On promet un rattrapage que personne
//  n'organise, et on paie sans pièce.** Même famille que le n°102 : une
//  phrase à l'écran tient lieu de mécanisme.
//
//  Ce qu'on NE fait PAS : bloquer, ou retenir la paie. Le Wortlaut est
//  constant là-dessus pour le Tankbeleg (« rappels après délai, PAS de
//  blocage automatique ; le gestionnaire décide au cas par cas »), et il n'y
//  a aucune raison d'être plus dur avec un arrêt maladie qu'avec un plein
//  d'essence. On rappelle, et on rend la liste VISIBLE à qui doit réclamer.
// ============================================================

/** Les étages du rappel, du poli au dossier à traiter. Ils vivent ici, pas
 *  dans le composant : une règle de relance est une règle métier — elle doit
 *  être lisible et testable sans monter d'écran (même choix qu'au Kraftstoff,
 *  et même raison). */
export const AU_MAHN_STUFEN = [
  { tage: 3, prioritaet: "normal", titel: "AU-Bescheinigung fehlt noch",
    text: "Bitte reiche die Arbeitsunfähigkeitsbescheinigung nach." },
  { tage: 7, prioritaet: "wichtig", titel: "AU-Bescheinigung seit einer Woche offen",
    text: "Ohne AU bleibt die Krankmeldung unbelegt." },
  { tage: 14, prioritaet: "kritisch", titel: "AU-Bescheinigung seit zwei Wochen offen",
    text: "Bitte umgehend nachreichen oder mit der Verwaltung klären." },
];

/** Passé deux semaines, ce n'est plus l'oubli du Mitarbeiter : la Verwaltung
 *  tient le dossier, le Lohn a déjà payé. Les deux l'apprennent. */
export const AU_ESKALATION_EMPFAENGER = ["verwaltung", "lohn"];

// ------------------------------------------------------------
//  02.09.2026, agents · Q12 — « La relance d'AU ne clôt jamais un dossier :
//  sept mois après, même étage “kritisch” ». Un arrêt du 03 au 07.11.2025
//  jamais justifié réclamait encore, le 03.06.2026, « bitte umgehend
//  nachreichen » — deux exercices de paie plus loin, le Steuerberater ayant
//  bouclé. Le n°213 avait donné la PORTE pour vider la liste ; il manquait la
//  FIN : rien ne disait qu'un dossier-ci n'est plus rattrapable.
//
//  RÈGLE TRANCHÉE PAR PROPRIETAIRE : clore la relance après la fin de l'arrêt
//  (N jours), et marquer le dossier « AU jamais reçu ». N = 30 : un mois après
//  la fin de l'arrêt, le mois de paie qui portait ce Krank est bouclé — la
//  pièce ne changerait plus rien au décompte, on cesse de réclamer.
//
//  Ce qu'on NE fait PAS : effacer la ligne. Le n°112 est formel — « un Vorgang
//  ohne Beleg verschwindet nicht, weil das Datum vorbei ist ». Le dossier
//  reste VISIBLE, avec son étage atteint ; il cesse seulement d'être relancé
//  (cf. `AbwesenheitWaechter`, qui saute les dossiers clos).
// ------------------------------------------------------------
export const AU_ABSCHLUSS_TAGE = 30;

/** Le mot que porte un dossier clos sans jamais avoir reçu sa pièce. */
export const AU_ABSCHLUSS_GRUND = "AU nie erhalten";

/** Krankmeldungen `genehmigt` SANS justificatif, avec l'ancienneté en jours
 *  entiers et l'étage de rappel atteint (le plus haut, pas tous — sinon le
 *  Mitarbeiter reçoit trois messages le quatorzième jour).
 *
 *  `null` en `stufe` = trop tôt pour rappeler : la ligne existe quand même,
 *  parce que la Verwaltung doit VOIR ce qui est en attente avant que ça
 *  devienne un retard.
 *
 *  Q12 (02.09.2026, agents) : chaque ligne dit maintenant si son dossier est
 *  CLOS — `abgeschlossen` + `grund` — passé `AU_ABSCHLUSS_TAGE` jours après la
 *  FIN de l'arrêt (`bis`, l'information vivait déjà sur la ligne). Un dossier
 *  clos garde son étage atteint pour mémoire, mais on ne le relance plus. */
export function krankOhneAU(antraege, heute = new Date()) {
  const h = heute instanceof Date ? heute : new Date(heute);
  return (antraege || [])
    .filter((a) => a && a.typ === "krank" && antragInKraft(a) && !krankMitAU(a) && a.von)   // Z3
    .map((a) => {
      // 16.10.2026 · BUGS-947 S089-7 — DES JOURS DE CALENDRIER, PAS DES
      // TRANCHES DE 24 HEURES. La soustraction de millisecondes divisée par
      // 86 400 000 compte des tranches : la nuit de bascule de l'heure d'été
      // dure 23 heures, et `Math.floor` RETRANCHE alors un jour entier
      // pendant la première heure qui suit minuit. Mesure : `von` au
      // 20.03.2026, l'instant au 03.04 à 00h30 de Berlin — 13 jours au lieu
      // de 14, donc l'étage de relance des 14 jours (celui qui prévient la
      // Verwaltung et le Lohn : « passé deux semaines ce n'est plus un
      // oubli ») attendait un jour de plus. `berlinTageDiff` est LA porte de
      // la maison pour cet écart, et elle nomme Europe/Berlin explicitement.
      const bis = tag(a.bis || a.von);
      // Un jour illisible rend `null` ou `NaN` : un écart inconnu n'est pas un
      // écart de zéro, mais une relance ne se déclenche pas sur une ignorance.
      const tageDiff = (von, bis) => {
        const d = berlinTageDiff(von, bis);
        return Number.isFinite(d) ? d : 0;
      };
      const tage = Math.max(0, tageDiff(tag(a.von), h));
      const stufe0 = [...AU_MAHN_STUFEN].reverse().find((s) => tage >= s.tage) || null; const stufe = stufe0 && stufe0.prioritaet === "normal" && n3An(N3_SCHALTER.prioritaet) ? { ...stufe0, prioritaet: "wichtig" } : stufe0;   // Z1 N3 (13.12) : fix:glocke_prioritaet_zusage_au_1213 — le 1er rappel (J+3) compte (AUS : l'étage d'hier, le même objet)
      // Tant que l'arrêt court (ou finit aujourd'hui), rien n'est clos.
      const tageNachEnde = tageDiff(bis, h);
      const abgeschlossen = tageNachEnde > AU_ABSCHLUSS_TAGE;
      return { id: a.id, name: a.name, ...(a.maId ? { maId: a.maId } : {}), von: tag(a.von), bis, tage, stufe,
        tageNachEnde, abgeschlossen, grund: abgeschlossen ? AU_ABSCHLUSS_GRUND : null };
    })
    .sort((x, y) => y.tage - x.tage);
}

// ------------------------------------------------------------
//  24.09.2026 · n°453 — LA FABRIQUE DES RELANCES D'AU, ET LE ZEITRAUM À LA
//  PLACE DU COMPTE À REBOURS.
//
//  Elle vivait dans le JSX de l'AbwesenheitWaechter. Elle descend ici, au même
//  titre que `AU_MAHN_STUFEN` ci-dessus et pour la même raison : une règle de
//  relance doit être lisible et testable sans monter d'écran. Le dépôt n'a ni
//  jsdom ni testing-library — aucun banc ne peut faire partir un `useEffect`,
//  et un banc qui recopierait le gabarit resterait vert le jour où le
//  composant dérive.
//
//  `jetzt` EST UN PARAMÈTRE. `krankOhneAU(antraege)` était appelé avec son
//  horloge par défaut : aucun banc ne pouvait montrer deux matins de suite, et
//  une preuve qu'on ne peut pas rejouer n'en est pas une.
//
//  CE QUI A CHANGÉ DANS LE TEXTE (n°453). Il portait « · 9 Tage », où `f.tage`
//  est calculé sur l'horloge (l.280), alors que l'identifiant ne porte que
//  l'ÉTAGE (`au-fehlt:<antragId>:3|7|14`, plus le rôle pour l'escalade).
//  L'avis restait donc « le même » pour le dépôt et changeait de CONTENU
//  chaque nuit : `meldungUnveraendert` (notifications/repository.js l.295)
//  répond « changé », `sendeAlle` réécrit `state:notifv2` (l.883) et pose une
//  ligne `notifications_gesendet` au Verlauf (l.889) — au premier chargement
//  du jour nouveau, sans un geste. Et l'entrée réécrite repart avec un
//  `created_at` neuf (l.869) : une AU réclamée depuis trois semaines
//  s'affichait « gerade eben » tous les matins, chez le Mitarbeiter comme à la
//  Verwaltung.
//
//  CE QUE `sendeAlle` NE FAIT PAS, et qu'il ne faut écrire nulle part : il
//  n'appelle PAS `statusVergessen` — cet appel-là vit dans `sende` (l.822)
//  seulement. L'accusé de lecture n'était donc pas effacé.
//
//  RÉPARATION R07/A12 du 03.09 (verwaltung/repository.js l.2240 : « le texte
//  dit la DATE, jamais un compte à rebours »), jamais faite ici. Rien n'est
//  perdu : l'étage est dans le titre, et `zeitraum` porte déjà les deux dates
//  de l'arrêt — elles ne bougent pas. Franchir un étage change l'identifiant :
//  la cloche NEUVE part comme avant.
//
//  L'ÉCRAN, lui, garde son compte de jours (AbwesenheitenView l.386) : il se
//  recalcule à chaque rendu et n'écrit rien.
//
//  `soll` ignore le cache de session à dessein (n°266) : c'est ce que la règle
//  émettrait MAINTENANT, la seule liste qui autorise un retrait.
// ------------------------------------------------------------
export function auMahnungen(antraege = [], mitarbeiter = [], jetzt = new Date()) {
  const idVon = new Map((mitarbeiter || [])
    .filter((m, i, l) => m && m.name && !l.some((x, j) => j !== i && x && gleicherName(x.name, m.name))).map((m) => [String(m.name).trim().toLowerCase(), m.id]));
  const meldungen = [];
  const soll = [];
  for (const f of krankOhneAU(antraege, jetzt)) {
    if (!f.stufe) continue;                      // trop tôt : la liste suffit
    // Q12 (02.09.2026, agents) — « la relance ne clôt jamais un dossier :
    // sept mois après, même étage kritisch ». RÈGLE DE PROPRIETAIRE : passé
    // AU_ABSCHLUSS_TAGE jours après la FIN de l'arrêt, on clôt la relance et
    // le dossier porte « AU nie erhalten ». Il reste VISIBLE à l'écran
    // (n°112) — mais il sort du `soll`, donc `raeumeAuf` (n°266) retire
    // aussi les avis déjà partis : une liste qu'on ne peut plus vider est ce
    // qui a fait naître le n°213.
    if (f.abgeschlossen || (f.maId && (antraege || []).some((a) => a && a.id !== f.id && a.maId === f.maId && !a.deletedAt && antragInKraft(a) && krankMitAU(a) && a.von && tag(a.von) <= f.von && tag(a.bis || a.von) >= f.bis))) continue;   // Z4 24.12 : die AU liegt schon an einer anderen Krankmeldung, die diese Tage ganz deckt
    const cle = `au-fehlt:${f.id}:${f.stufe.tage}`;
    // 24.09.2026 · n°453 (relecture) — LE ZEITRAUM SE LIT EN ALLEMAND.
    // Depuis que le compte de jours a quitté ce message, ces deux dates SONT
    // le fait qu'il rapporte : elles ne peuvent pas rester en ISO brut. La
    // règle est celle de la porte jumelle du 03.09 (verwaltung/repository.js
    // l.2202 : « la date se lit en ALLEMAND (`berlinDatum`, JJ.MM.AAAA),
    // jamais en ISO brut »), déjà tenue par le Tankbeleg ci-contre
    // (kraftstoff/logic.js#tankbelegMahnungen), et c'est déjà la forme que
    // l'écran montre (AbwesenheitenView l.386, `tagLabel`).
    // `berlinDatum` et non `tagLabel` : un message ÉCRIT dans le magasin ne
    // doit pas figer le format de celui qui l'émet — `tagLabel` suit la
    // locale active, `berlinDatum` dit toujours le même jour de Berlin.
    const zeitraum = `${berlinDatum(f.von)} – ${berlinDatum(f.bis)}`;
    const maId = f.maId || idVon.get(String(f.name || "").trim().toLowerCase());   // A3-PERSONAL 23.12 : la fiche de la demande d'abord ; un nom porté par deux personnes ne désigne personne (la relance partait chez l'homonyme)
    if (maId) {
      soll.push(cle);
      meldungen.push({ id: cle, an: "ma:" + maId, typ: "au_fehlt",
        prioritaet: f.stufe.prioritaet, titel: f.stufe.titel,
        // n°453 — le message ne porte que ce que son identifiant porte : `cle`
        // contient l'ÉTAGE (3 / 7 / 14), jamais le compte vivant. Le Zeitraum
        // dit DÉJÀ depuis quand.
        text: `${f.stufe.text} (${zeitraum})`,
        ziel: { tab: "antr" } });
    }
    if (f.stufe.tage >= 14) {
      for (const rolle of AU_ESKALATION_EMPFAENGER) {
        soll.push(`${cle}:${rolle}`);
        meldungen.push({ id: `${cle}:${rolle}`, an: "dispo:" + rolle, typ: "au_fehlt",
          prioritaet: "wichtig", titel: "AU-Bescheinigung seit zwei Wochen offen",
          // L'ÉTAGE (14), pas l'âge : il vit dans l'identifiant, il ne bouge pas.
          text: `${f.name}: ${zeitraum} — seit über ${f.stufe.tage} Tagen ohne AU. Bitte klären.`,
          ziel: { view: "abwesenheiten" } });
      }
    }
  }
  return { meldungen, soll };
}

// ============================================================
//  n°213 — LA PROMESSE AVAIT SES RELANCES, PAS SA PORTE.
//
//  L'écran promet, mot pour mot : « die AU darf nachgereicht werden […]
//  erinnert wird nach 3, 7 und 14 Tagen ». Les relances partaient bien
//  (`AU_MAHN_STUFEN`), l'escalade aussi (`AU_ESKALATION_EMPFAENGER`) — et
//  aucun écran de l'app ne permettait de DÉPOSER cette AU après coup. Le seul
//  `input type="file"` qui la mentionne vit dans le formulaire de déclaration
//  INITIALE : il crée une Krankmeldung, il n'en complète jamais une existante.
//  Une liste que personne ne peut vider ne peut que grandir.
//
//  La règle vit ici, pas dans le composant : décider si un dossier PEUT
//  recevoir sa pièce est une règle métier — même choix que pour les étages de
//  relance, et même raison.
// ============================================================

const txt = (x) => String(x == null ? "" : x).trim();

/** Ce qui empêche de rattacher une AU — ou `null` si la porte est ouverte.
 *  On n'exige PAS `genehmigt` : une AU apportée avant la décision reste une
 *  AU, et la refuser obligerait le bureau à attendre pour classer un papier
 *  qu'il a déjà en main. La liste des relances, elle, ne montre que les
 *  `genehmigt` (`krankOhneAU`) — c'est elle qui choisit qui on réclame. */
export function auNachreichenFehler(antrag, { fileId } = {}) {
  if (!antrag) return "Krankmeldung nicht gefunden";
  if (antrag.typ !== "krank") return "Nur eine Krankmeldung trägt eine AU-Bescheinigung";
  if (antrag.fileId || antrag.auVorhanden === true) return "Für diese Krankmeldung liegt bereits eine AU vor";
  if (!txt(fileId)) return "Ohne Datei kann nichts nachgereicht werden";
  return null;
}

/** L'Antrag qui reçoit sa pièce — et QUI l'a apportée, QUAND. On ne remplace
 *  jamais une AU existante : un justificatif déjà déposé est un fait acquis,
 *  pas un brouillon.
 *
 *  02.09.2026, agents — « `mitAuNachgereicht` ne relit pas sa porte : un second
 *  dépôt écrase l'AU déjà déposée ». Le commentaire promettait la règle, la
 *  fonction ne vérifiait rien : elle s'en remettait à `auNachreichenFehler`
 *  « en amont ». Or A6, la répétition : le bureau clique « nachreichen »,
 *  l'upload traîne, il reclique — les deux gestes partent de la MÊME liste,
 *  celle capturée au rendu, où `fileId` est encore vide, donc les deux passent
 *  la porte d'en haut. La première AU et son horodatage étaient perdus, et le
 *  justificatif effectivement contrôlé n'était plus celui qui restait
 *  attaché. La fonction relit désormais SA porte sur la liste qu'elle reçoit :
 *  ce qu'elle refuse, elle le rend intact. */
export function mitAuNachgereicht(antraege, id, { fileId, fname, akteur, jetzt } = {}) {
  const stempel = { am: jetzt || new Date().toISOString(), von: txt(akteur) };
  return (antraege || []).map((a) => (a && a.id === id && !auNachreichenFehler(a, { fileId })
    ? { ...a, fileId, fname: txt(fname) || "AU-Bescheinigung", auNachgereicht: stempel, auVorhanden: true }
    : a));
}

// ============================================================
//  03.09.2026 — PROPRIETAIRE TRANCHE (renvoi n°14) : LE VOCABULAIRE DE LA FILE
//  DES LIBÉRATIONS. « hinfällig » n'est pas « abgelehnt ».
//
//  CE QUI ÉTAIT MESURÉ. `urlaubFreigaben` porte TROIS issues depuis le 02.09 :
//  `urlaubStornieren` (verwaltung/repository.js l.827-833) fait passer à
//  `hinfaellig` la demande dont le congé a été annulé — la question a cessé de
//  se poser, PERSONNE n'a refusé. L'écran, lui, tenait un ternaire à deux
//  issues (AbwesenheitenView.jsx l.154) : tout ce qui n'était pas
//  `freigegeben` sortait sous la croix et le mot `abgelehnt`. Le congé
//  d'Anna Meier storné s'affichait « ✕ … — abgelehnt · <qui a stornié> » : un
//  refus de l'Einsatzleitung qui n'a jamais eu lieu, attribué à quelqu'un qui
//  n'a rien refusé — et lisible par le Mitarbeiter concerné.
//
//  La règle vit ICI, pas dans le JSX : un mot d'état est une règle métier, et
//  le banc doit pouvoir l'épingler sans rendre l'écran. Le jour où le dépôt
//  posera un quatrième état, il n'aura qu'UN endroit où se déclarer.
//
//  L'ABSENCE est volontaire pour un état inconnu : l'écran retombe alors sur
//  le mot brut du statut, jamais sur « abgelehnt ». Ne rien savoir dire vaut
//  mieux que dire un refus qui n'a pas eu lieu.
//
//  `hinfällig` est une chaîne d'écran NEUVE : elle passe par tt() et ses cinq
//  traductions sont dues aux dictionnaires (rendues par l'agent à la session).
// ============================================================
export const FREIGABE_WORT = {
  freigegeben: "freigegeben",
  abgelehnt: "abgelehnt",
  hinfaellig: "hinfällig",
  // 03.09.2026 — LE QUATRIÈME ÉTAT. La cascade du retrait d'un Mitarbeiter
  // ferme désormais ses demandes de libération encore ouvertes (défaut R04/A10 :
  // elles restaient « offen » pour quelqu'un qui n'existe plus). « entfallen »
  // n'est ni « abgelehnt » (personne n'a tranché) ni « hinfällig » (aucun
  // storno) : le congé n'a pas été refusé, son destinataire est parti. Même
  // discipline que le renvoi n°14 — chaque état porte SON mot et SON signe,
  // plutôt que d'être rangé sous le refus de quelqu'un.
  entfallen: "entfallen",
};

/** Le signe qui précède le mot. La croix EST la marque du refus : une
 *  question devenue caduque ne la porte pas. */
export const FREIGABE_ZEICHEN = {
  freigegeben: "✓",
  abgelehnt: "✕",
  hinfaellig: "⊘",
  // « entfallen » partage le signe de « hinfällig » : la question a cessé de
  // se poser. Ce n'est pas la croix du refus.
  entfallen: "⊘",
};

// ============================================================
//  05.09.2026 · S36 — UN JOUR NE COMPTE JAMAIS DEUX FOIS.
//
//  Terrain S36 (SZENARIEN-100-TERRAIN.md, « Nebenlaeufigkeit : die Freigabe
//  und die Erfassung in derselben Minute ») : un Urlaub 05-09.10 est deja
//  approuve pour Adem ; la Verwaltung ouvre la SAISIE BUREAU (n°103) et
//  saisit LES MEMES JOURS a la main, parce que l'homme a aussi telephone la
//  veille. Le scenario nomme la regle (« la saisie doit etre refusee, avec un
//  motif qui nomme la periode conflictuelle ») et sa signature d'echec
//  (« deux absences pour les memes jours », « genommen a 30 »).
//
//  MESURE (voie 2, 05.09) : `telErfassen` ecrivait sans jamais regarder les
//  Antraege deja poses — la seconde absence naissait, et le compteur ne
//  s'en apercevait qu'ensuite. C'est la famille du n°191 : la maison SAIT
//  deja ne pas decompter deux fois le meme jour (`urlaubstageImKrank`,
//  `belegteTageAusFakten`), mais aucune porte ne posait la question AVANT
//  l'ecriture. Un compteur qui se rattrape n'est pas un refus : l'ecran
//  affichait deux lignes pour les memes jours.
//
//  Ce que cette porte NE fait PAS, et il faut le lire :
//   · elle ne compare QUE deux absences DU MEME TYPE. Un Krank qui tombe
//     dans un Urlaub approuve est un cas LEGITIME de la maison (n°111,
//     `urlaubstageImKrank` : on previent la Verwaltung, on ne refuse pas) —
//     le refuser ici desarmerait cette regle-la ;
//   · une absence tranchee NEGATIVEMENT (abgelehnt, storniert, hinfaellig,
//     entfallen) n'occupe aucun jour : personne n'est absent ;
//   · elle ne juge que les JOURS, jamais les heures — une absence est une
//     journee dans toute la maison (`urlaubstage`, Werktage).
// ============================================================

/** Les deux types qui occupent des jours dans le calendrier des absences. */
export const ABWESENHEIT_TYPEN = ["urlaub", "krank"];

/** Deja decide et EN VIGUEUR — les jours sont pris. Le vocabulaire legacy
 *  (`genehmigt`) et celui du module se rejoignent ici sur un seul mot. */
const ABW_IN_KRAFT = ["genehmigt"];

/** Encore ouvert : personne n'a tranche, mais les jours sont DEJA demandes —
 *  saisir les memes a la main fabriquerait le doublon a la premiere
 *  decision. Les deux vocabulaires (legacy / module) sont nommes ensemble. */
const ABW_OFFEN = ["eingereicht", "in_pruefung", "beantragt", "pruefung",
  "rueckfrage", "kollege"];

/** TRAIN 5 (23.10.2026) — « personne n'a encore tranché », DEMANDÉ ici et
 *  non recopié ailleurs. Le QM pointe les Urlaub NON DÉCIDÉS ; or
 *  `antragOffen` (antraege/logic.js) tient un `genehmigt` pour ouvert — à
 *  juste titre pour un Vorschuss qui attend sa retenue, à tort pour un congé
 *  déjà accordé. La liste qui répond à CETTE question existe : c'est
 *  `ABW_OFFEN`, et on l'expose au lieu d'en écrire une seconde. */
export const abwesenheitUnentschieden = (status) => ABW_OFFEN.includes(String(status || "").trim());

/**
 * La premiere absence DU MEME HOMME et DU MEME TYPE dont la periode
 * chevauche celle qu'on veut ecrire.
 *   `neu` : { typ, name, maId?, von, bis } — la saisie envisagee ;
 *   `ignoriereId` : la demande qu'on est en train de modifier (jamais son
 *   propre conflit).
 * → { id, typ, status, inKraft, von, bis, konfliktVon, konfliktBis } | null
 * Une absence EN VIGUEUR l'emporte sur une simplement demandee : c'est le
 * motif le plus fort, et celui que le scenario attend a l'ecran.
 */
export function abwesenheitUeberschneidung(antraege, neu, { ignoriereId = null } = {}) {
  const typ = String((neu && neu.typ) || "").trim();
  const wer = namensSchluessel((neu && neu.name) || "");   // MA-05 : espaces intérieurs réduits, comme gleicherName
  const von = tag(neu && neu.von);
  const bis = tag((neu && neu.bis) || (neu && neu.von));
  if (!ABWESENHEIT_TYPEN.includes(typ) || !wer || !von) return null;
  let offen = null;
  for (const a of antraege || []) {
    if (!a || (ignoriereId != null && a.id === ignoriereId)) continue;
    if (String(a.typ || "").trim() !== typ) continue;
    // T41 P1 P17 · ZF-m1, sans clé depuis le 24.12.2026 : la personne se reconnaît par son maId quand
    // les deux entrées le portent (deux homonymes ne se bloquent plus, une fiche renommée reste elle-même) ;
    // sinon par le nom aux espaces réduits.
    const neuId = String((neu && neu.maId) || "").trim(), aId = String(a.maId || "").trim();
    if (neuId && aId) { if (neuId !== aId) continue; }
    else if (namensSchluessel(a.name || "") !== wer) continue;
    const aVon = tag(a.von);
    if (!aVon) continue;
    const aBis = tag(a.bis || a.von);
    if (bis < aVon || von > aBis || a.deletedAt) continue;   // aucun jour en commun (27.10 F8 : ni une absence archivée)
    const status = String(a.status || "").trim();
    const inKraft = ABW_IN_KRAFT.includes(status);
    if (!inKraft && !ABW_OFFEN.includes(status)) continue;
    const treffer = { id: a.id, typ, status, inKraft, von: aVon, bis: aBis,
      konfliktVon: von > aVon ? von : aVon,
      konfliktBis: bis < aBis ? bis : aBis };
    if (inKraft) return treffer;
    if (!offen) offen = treffer;
  }
  return offen;
}

/** Le mot du refus — deux phrases fixes, traduisibles telles quelles.
 *  La PERIODE se pose a cote par l'appelant : un gabarit ne se traduit pas. */
export const UEBERSCHNEIDUNG_TEXT = {
  inKraft: "bereits erfasst — ein Tag zählt nie zweimal",
  offen: "bereits beantragt — ein Tag zählt nie zweimal",
};

/** La phrase du refus, sans sa periode : `inKraft` ou `offen`. */
export const ueberschneidungWort = (k) =>
  k && k.inKraft ? UEBERSCHNEIDUNG_TEXT.inKraft : UEBERSCHNEIDUNG_TEXT.offen;

/** La periode en conflit, ecrite comme la maison ecrit ses dates
 *  (`dateLabel`) — « 05.10.26–09.10.26 ». Un seul jour ne se repete pas. */
export function ueberschneidungZeitraum(k) {
  const v = tag(k && k.konfliktVon), b = tag(k && k.konfliktBis) || v;
  if (!v) return "";
  const L = (iso) => {
    const d = new Date(iso + "T12:00:00");
    return isNaN(d) ? iso : dateLabel(d);
  };
  return v === b ? L(v) : L(v) + "–" + L(b);
}

// ============================================================
//  05.09.2026 · S23, CONFIRMATION KONF2 — CE QUE LA MAISON NE SAIT PAS LIRE,
//  ELLE NE L'ECRIT PAS.
//
//  MESURE (voie 3, 05.09 20 h 5x). Un Urlaubsantrag depose depuis le telephone
//  pour le 05.10.2026 est arrive dans la maison sous la date « 61005-02-20 » :
//  le champ date de Chrome, sur un clavier allemand (TT.MM.JJJJ), avale
//  « 2026-10-05 » frappe caractere par caractere et en fait jour 20, mois 02,
//  annee 61005. Ce que la maison en a fait, dans l'ordre :
//   · la garde du chevauchement (S25/S36) n'a rien vu — `tag()` tranche a dix
//     et compare « 61005-02- », qui n'est en conflit avec rien ;
//   · la porte a ECRIT, le journal a trace, quatre bureaux ont recu la cloche ;
//   · la Verwaltung l'a APPROUVE, et la carte affiche en clair
//     « 61005-02-20 → 61005-02-20 » ;
//   · le compteur « Genommen 2026 » n'a pas bouge d'un jour : l'annee lue vaut
//     « 6100 ». Un conge accorde que personne ne decompte est de l'argent qui
//     ne se voit nulle part — dans les deux sens.
//  Aucune des quatre etapes n'a dit un mot. C'est le defaut : pas la frappe,
//  qui est un accident d'instrument, mais le SILENCE de six portes derriere.
//
//  CE QUE CETTE REGLE FAIT, ET CE QU'ELLE NE FAIT PAS.
//   · Elle juge la FORME du jour, rien d'autre : `istTagesDatum` (lib/dates.js),
//     le meme juge pour toute la maison. Aucune borne d'annee, aucun « pas dans
//     le passe » — ce sont des regles de metier, elles appartiennent a Proprietaire.
//   · Elle ne juge QUE les deux types qui occupent des jours (`ABWESENHEIT_TYPEN`) :
//     un Vorschuss ou un « sonstiger Antrag » ne porte pas de periode.
//   · Un champ VIDE n'est pas une faute ici : `bis` absent vaut `von`, et
//     l'absence de `von` est deja refusee a l'ecran (« Bitte Datum wählen »).
//   · Elle ne NOMME pas la valeur : elle rend le champ et la valeur BRUTS. La
//     phrase se compose chez le lecteur (`tt(...)`), comme partout ailleurs.
// ============================================================

/** Le mot du refus, sans sa valeur — la valeur se pose a cote par l'appelant. */
export const DATUM_UNGUELTIG_TEXT = "kein gültiges Datum — Tag, Monat und Jahr prüfen";

/**
 * Le champ de date qu'une absence ne sait pas lire — `von` d'abord (c'est lui
 * qui porte la periode), `bis` ensuite.
 *   `neu` : { typ, von, bis } — la saisie ou le depot envisage.
 * → { feld: "von"|"bis", wert: <la chaine telle quelle> } | null
 */
export const BIS_VOR_VON = "bis_vor_von"; export const BIS_VOR_VON_TEXT = "Bis-Datum liegt vor Von-Datum."; export function abwesenheitDatumFehler(neu) {
  if (!neu) return null;
  if (!ABWESENHEIT_TYPEN.includes(String(neu.typ || "").trim())) return null;
  for (const feld of ["von", "bis"]) {
    const roh = neu[feld];
    if (roh == null || String(roh).trim() === "") continue;
    if (!istTagesDatum(roh)) return { feld, wert: String(roh) };
  }
  // 16.10.2026 · BUGS-947 S089-8 — UNE PERIODE A L'ENVERS N'EST PAS UNE
  // PERIODE. La garde ne jugeait que la FORME des deux jours ; « von le 20,
  // bis le 10 » passait donc, et le test de chevauchement
  // (`bis < aVon || von > aBis`) ne touche alors plus rien : la maison
  // ecrivait un conge que rien ne decompte et qu'aucun conflit ne voit.
  // Les autres modules (ln, unterkunft) refusaient deja `bis < von` ; les
  // chemins des absences etaient les seuls sans ce verrou.
  if (neu.von && neu.bis && tag(neu.bis) < tag(neu.von)) {
    return { feld: "bis", wert: String(neu.bis), grund: BIS_VOR_VON };   // audit 10.11 Urlaub m1 : le motif voyage — « kein gültiges Datum » mentait sur une date valide
  }
  return null;
}


// 27.10.2026 · R3.2 — les règles partagées par le compte, le Nachweis et la
// suite d'une absence vivent dans regeln.js (sans import : le Nachweis les lit).
export { krankMitAU, urlaubUnbezahlt, krankVerdraengtUrlaub } from "./regeln.js";

/** L'absence lue ce jour-là pour cette personne : son nom dans la grille du mois (« Abwesend » quand le profil ne lit pas le motif), sinon vide. */
export const artAmTag = (zeilen, name, tag) => { const z = (zeilen || []).find((x) => namensSchluessel(x.name) === namensSchluessel(name)); return (z && z.zellen && z.zellen[tag]) || ""; };
