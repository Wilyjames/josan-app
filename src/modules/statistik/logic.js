// ============================================================
//  Logic Statistiker — fonctions PURES (testées) du profil P7
//  « Statistiker » (PLAN-V2 §7-P7, docs/ANFORDERUNGEN-WORTLAUT.md §20).
//
//  Wortlaut (§20) :
//   « tout les kosten qui sont dans l'application qui se refere aux
//     chantier doivent automatiquement remonter avec vorschlag du
//     zuordnung et le … statistiker prüfen et accepte le vorschlag ou
//     le refuse et zuordnen manuelement … il peut aussi les einstellen
//     manuelement … et les autres kosten qu il identifie lui meme …
//     le statistiker doit avoir en sa possession tout les kosten (lohn
//     egalement) qui remonte pour les chantier et sur cette base la
//     rentabilite par chantier se calcul tout seul. si le chantier est
//     deficitaire, le statistiker doit pouvoir analyser ce chantier …
//     l application doit pouvoir lui donner un ensemble de mesures et de
//     chiffres qui lui permete de treffen cet entscheidung ». »
//
//  Wortlaut §64 (pauschalisation carburant) :
//   « tout les anfrages de carburant qui n ont pas trait aux chantier
//     doivent etre des kosten qui seront pauschaliser et redistruibuer a
//     tout les chantiers … mais le tank pour un baustelle n est rien qu
//     attribuer a ce baustelle ».
//
//  Miroir des règles serveur de la migration P7
//  20260718700000_p7_statistik_rentabilitaet.sql (agg_kosten_baustelle,
//  kosten_zuordnungen, stats_rentabilitaet_*). Aucune I/O ici — le
//  repository (kv/tables) et le composant branchent ces fonctions.
// ============================================================
import { zuordnungVon } from "./kostenFolgt1225.js"; import { clean } from "../../lib/format.js"; import { istKleineGruppe } from "./lohnSichtbarkeit.js";   // QCM LOS-R1 C7
// 05.09.2026 · DÉCISION 4 — le numéro de la ligne de Grundlohn vient du moteur
// d'argent, jamais d'un littéral recopié ici (SINGLE_SOURCE).
import { lohnAufCentAn, linienInCent, aufteilen } from "./lohnAufCent1224.js"; import { LOHNART_GRUNDLOHN, geldLinie, lohnSchalterAn, RENTABILITAET_WIE_PAIE } from "../../lib/lohn.js";   // D14 ⑩ : clé lohn:rentabilitaet_wie_paie (AUS = Rentabilität d'avant)
// BEFUND LNS-005 : le numéro du VMA vient de la table des Lohnarten de la
// maison — cette porte le LIT, elle ne le décide pas (n°292).
import { VMA_LOHNART } from "../../lib/lohnarten.js";
// BEFUND LNS-007 : le nom lisible d'une catégorie vit dans SA table (une seule
// autorité, déjà partagée par l'inventaire et l'écran de Zuordnung).
import { KAT_LABEL } from "./kostenKategorien.js"; import { proMonat, proMonatPasst } from "./jahresKosten1224.js"; import { kostenVollAn } from "./kostenVoll1224.js"; import { bezahlteWochen, istBezahlt, jeWocheAn } from "./kraftstoffBezahlt1224.js";

import { activeLocale, tt } from "../../i18n.js";
// ---------- Arrondi au centime (agrégats en centimes entiers) ----------
// « Un montant infini passe la porte de saisie et contamine tout le tableau »
// (02.09.2026, agents) : +"1e400" vaut Infinity, et Infinity − Infinity vaut
// NaN — une seule position importée suffisait à effacer TOUTES les sommes et
// TOUTES les marges de l'écran. La porte le refuse désormais
// (`eigeneKostenFehler`) ; ici on garde le tableau calculable : ce qui n'est
// pas un nombre fini ne vaut aucun centime.
export const ct = (x) => (Number.isFinite(+x) ? Math.round(+x * 100) : 0);
export const eur2 = (cents) => cents / 100;
// n°482 : l'arithmétique des deux décimales vit dans `lib/format.js` ; ce
// nom-ci reste, parce que seize appelants du module le lisent.
import { rund2 } from "../../lib/format.js"; import { spalteFuerDatei } from "./dateiSpalte1224.js"; import { berlinTag } from "../../lib/dates.js"; import { schalterAn as statSchalterAn } from "../../lib/schalterKarte.js";   // ST-06 (train 41) : jour de Berlin des périodes, sous statistik.perioden_berlin_tag
export { rund2 };

// ============================================================
//  1) PeriodSwitch — Tag / Woche / Monat / Jahr (PLAN-V2 §1.6)
//     Miroir des helpers du Bericht Kraftstoff (semaine ISO).
// ============================================================
// 04.11.2026 · AUD-D17-004 — « Es gibt keine Quartalsbilanz » (business audit
// 30.10, GESAMT-K4 G16) : le Quartal (clé AAAA-Qn, bornes locales du 1er jour du
// trimestre au dernier) rejoint la barre, entre Monat et Jahr.
export const PERIODEN = ["tag", "woche", "monat", "quartal", "jahr"];

// 04.09.2026 · S76, bord (3) — LA PERIODE CHOISIE NE SURVIVAIT PAS A UN F5.
// Le Statistiker basculait « Jahr » → « Woche », rechargeait l'ecran, et
// retombait sur « Jahr » : il relisait alors, sans le savoir, des chiffres
// d'une AUTRE periode que celle qu'il croyait tenir. Le choix s'ecrit donc
// dans `sessionStorage` — le domicile deja utilise sur cet ecran pour la
// Baustelle de la Defizit-Analyse (`statistik:defizit:baustelle`) : il suit
// l'ONGLET, pas le compte ; un autre onglet garde le droit a sa lecture.
export const PERIODE_MERK_KEY = "statistik:periode";
/** La periode retenue d'une valeur brute (la chaine lue au stockage). Tout ce
 *  qui n'est pas une des quatre periodes connues retombe sur `jahr` — le
 *  defaut d'hier, mot pour mot. */
export function gemerktePeriode(roh, fallback = "jahr") {
  const p = typeof roh === "string" ? roh.trim() : "";
  return PERIODEN.includes(p) ? p : (PERIODEN.includes(fallback) ? fallback : "jahr");
}
/** Lit la periode retenue dans un stockage (le `sessionStorage` de l'onglet,
 *  ou n'importe quel objet qui sait `getItem` — le banc en fournit un). Le
 *  stockage est injecte, jamais suppose : en navigation privee il jette, et
 *  l'ecran doit s'ouvrir quand meme, sur `jahr`. */
export function periodeLesen(speicher) {
  try { return gemerktePeriode(speicher && speicher.getItem(PERIODE_MERK_KEY)); }
  catch { return "jahr"; }
}
/** Ecrit la periode retenue et REND la valeur normalisee — l'ecran affiche ce
 *  qui a ete garde, jamais la chaine brute qu'on lui a passee. */
export function periodeSchreiben(speicher, p) {
  const wert = gemerktePeriode(p);
  try { speicher && speicher.setItem(PERIODE_MERK_KEY, wert); }
  catch { /* mode prive / quota : le choix vit alors le temps de l'ecran */ }
  return wert;
}

export function periodeLabel(p) {
  switch (p) {
    case "tag":   return "Tag";
    case "woche": return "Woche";
    case "monat": return "Monat";
    case "quartal": return "Quartal";
    case "jahr":  return "Jahr";
    default:      return p || "—";
  }
}   /* K4 · 30.10 Audit 27 — le pas d'une période (‹ ›), la règle de `verschiebe` (StatistikBereich) : le PREMIER du mois avant de changer de mois ou d'année, un Quartal = trois mois. */ export function periodeSchritt(anker, periode, richtung) { const d = new Date(anker); if (isNaN(d)) return new Date(); if (periode === "tag") d.setDate(d.getDate() + richtung); else if (periode === "woche") d.setDate(d.getDate() + 7 * richtung); else if (periode === "monat" || periode === "quartal") { d.setDate(1); d.setMonth(d.getMonth() + richtung * (periode === "quartal" ? 3 : 1)); } else { d.setDate(1); d.setFullYear(d.getFullYear() + richtung); } return d; }

const p2 = (x) => String(x).padStart(2, "0");
function kwJahr(d) {
  const t = new Date(d);
  t.setHours(0, 0, 0, 0);
  t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
  return t.getFullYear();
} export const PERIODEN_BERLIN_TAG_SCHALTER = "statistik.perioden_berlin_tag"; export const PERIODEN_BERLIN_1122_SCHALTER = "statistik:perioden_berlin_1122"; function perioden1122An() { try { return statSchalterAn(PERIODEN_BERLIN_1122_SCHALTER) === true; } catch { return false; } } function periodenBerlinAn() { try { return statSchalterAn(PERIODEN_BERLIN_TAG_SCHALTER) || perioden1122An(); } catch { return false; } }   /* G16 (M3.w6, 22.11) : statistik:perioden_berlin_1122 AN = la règle ST-06 (jour de Berlin) même si ST-06 est AUS, et inPeriode suit l'égalité des clés ; AUS : rien ne change. Le cache PK_PUFFER porte l'état (periodenBerlinAn). */ const TAG_NUR = /^(\d{4})-(\d{2})-(\d{2})$/; function periodenDatum(iso) { if (!periodenBerlinAn() || iso instanceof Date || typeof iso !== "string") return new Date(iso); const tag = TAG_NUR.test(iso) ? iso : (/^\d{4}-\d{2}-\d{2}T/.test(iso) ? berlinTag(iso) : ""); const m = TAG_NUR.exec(tag); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : new Date(iso); }   /* ST-06 : sous EIN, un jour ISO nu est un jour du calendrier et un horodatage devient le jour de Berlin (règle de lib/smart/bilanzWoche.js) ; AUS : new Date(iso), comme avant. Sous TZ=Europe/Berlin, rien ne bouge. */

/** Clé de regroupement triable pour une période (accepte Date ou ISO). */
const PK_PUFFER = new Map(); export function periodenKey(iso, periode) { if (typeof iso !== "string") return periodenKeyRoh(iso, periode); const k = periode + "\u0001" + iso + (periodenBerlinAn() ? "\u0002" : ""); let r = PK_PUFFER.get(k); if (r === undefined) { r = periodenKeyRoh(iso, periode); if (PK_PUFFER.size >= 20000) PK_PUFFER.clear(); PK_PUFFER.set(k, r); } return r; } function periodenKeyRoh(iso, periode) {   // R3.3 P5b : profil Staging (cockpit) — statistik/logic.js:112 232 ms ; la même date ISO et la même période rendent la même clé
  const d = iso instanceof Date ? iso : periodenDatum(iso);   // ST-06
  if (iso == null || isNaN(d)) return null;
  if (periode === "tag") return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  if (periode === "woche") {
    const t = new Date(d);
    t.setHours(0, 0, 0, 0);
    t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
    const w1 = new Date(t.getFullYear(), 0, 4);
    const kw = 1 + Math.round(((t - w1) / 86400000 - 3 + ((w1.getDay() + 6) % 7)) / 7);
    return `${kwJahr(d)}-W${p2(kw)}`;
  }
  if (periode === "monat") return `${d.getFullYear()}-${p2(d.getMonth() + 1)}`;
  if (periode === "quartal") return `${d.getFullYear()}-Q${Math.floor(d.getMonth() / 3) + 1}`;
  return String(d.getFullYear());
}

export function periodenTitel(key, periode) {
  if (!key) return "—";
  if (periode === "tag") { const [y, m, t] = key.split("-"); return `${t}.${m}.${y}`; }
  if (periode === "woche") { const [y, w] = key.split("-W"); return `KW ${w}/${y}`; }
  if (periode === "quartal") { const [y, q] = key.split("-Q"); return `${q}. Quartal ${y}`; }
  if (periode === "monat") {
    const [y, m] = key.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString(activeLocale(), { month: "long", year: "numeric" });
  }
  return key;
}

/** 27.10.2026 R3.3 : la fenêtre {von, bis} (ISO local) de la période ancrée. */
export function periodenFenster(periode, ankerIso) {
  const d = periodenDatum(ankerIso);   // ST-06
  if (ankerIso == null || isNaN(d)) return null;
  const iso = (x) => `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}`;
  if (periode === "tag") { const i = iso(d); return { von: i, bis: i }; }
  if (periode === "woche") {
    const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7), 12);
    const s = new Date(m.getFullYear(), m.getMonth(), m.getDate() + 6, 12);
    return { von: iso(m), bis: iso(s) };
  }
  if (periode === "monat") return { von: iso(new Date(d.getFullYear(), d.getMonth(), 1, 12)), bis: iso(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12)) };
  if (periode === "quartal") { const q0 = Math.floor(d.getMonth() / 3) * 3;
    return { von: iso(new Date(d.getFullYear(), q0, 1, 12)), bis: iso(new Date(d.getFullYear(), q0 + 3, 0, 12)) }; }
  return { von: `${d.getFullYear()}-01-01`, bis: `${d.getFullYear()}-12-31` };
}

/** 27.10.2026 R3.3 (Etappe 2, Punkt 5) : le horizon du dépliage des coûts
 *  récurrents — le dernier jour du MOIS qui contient la fin de la période
 *  (une semaine à cheval sur deux mois a besoin de l'occurrence du second). */
export function kostenHorizont(periode, ankerIso) {
  const f = periodenFenster(periode, ankerIso);
  if (!f) return null;
  const [y, m] = f.bis.split("-").map(Number);
  return `${y}-${p2(m)}-${p2(new Date(y, m, 0, 12).getDate())}`;
}

/** Un ISO/Date tombe-t-il dans la période ancrée sur `ankerIso` ? */
export function inPeriode(iso, periode, ankerIso) { if (perioden1122An()) { if (iso == null || ankerIso == null) return false; const k = periodenKey(iso, periode); return k != null && k === periodenKey(ankerIso, periode); }   // G16 (M3.w6) AN : le verdict des clés de Berlin. statistik P2 (10.11.2026) : la fenêtre de l'ancre se calcule UNE fois, plus pour chaque Einsatz ; même verdict que l'égalité des clés `periodenKey` (banc statistik-p2)
  const ak = ankerIso instanceof Date ? ankerIso.getTime() : ankerIso; if (!IP_F || IP_F.p !== periode || IP_F.k !== ak) IP_F = { p: periode, k: ak, ...ipFenster(periode, ankerIso) };
  if (iso == null || IP_F.a == null) return false;
  const t = (iso instanceof Date ? iso : new Date(iso)).getTime(); return t >= IP_F.a && t <= IP_F.b;
}

// ============================================================
//  2) Kosten-Zuordnung — Vorschlag → prüfen → accepte / refuse /
//     manuell (Wortlaut §20). Statuts miroir de l'enum serveur
//     kosten_zuordnung_status.
// ============================================================
export const ZUORDNUNG_STATUS = ["vorschlag", "bestaetigt", "manuell", "abgelehnt"];

export function zuordnungStatusInfo(status) {
  switch (status) {
    case "bestaetigt": return { farbe: "gruen",  label: "bestätigt" };
    case "manuell":    return { farbe: "blau",   label: "manuell zugeordnet" };
    case "abgelehnt":  return { farbe: "orange", label: "abgelehnt (pauschal)" };
    case "gemeinkosten": return { farbe: "grau", label: "Gemeinkosten, Entscheidung freiwillig" };   // A6 (23.12.), Z2 (24.12.)
    case "gemein_abgelehnt": return { farbe: "orange", label: "abgelehnt, bleibt Gemeinkosten" };   // Z2 (24.12.) : ein Leerstand wird durch « Ablehnen » nicht pauschal umgelegt
    case "automatisch": return { farbe: "gruen", label: "automatisch zugeordnet" };   // R3.4 S3
    case "vorschlag":
    default:           return { farbe: "grau",   label: "Vorschlag offen" };
  }
}

// ============================================================
//  LE MODÈLE DE COÛTS — « einstellen comment ces kosten wirken »
//
//  Wortlaut 25.07 (26) : « le kostenzuronung est falsh .. le kfz doit se
//  pauschaliser sur tout les chantier .. on ne peut pas paushaliser ces kosten
//  .. il doit avoir un panel ou on choisit les kosten et on defini ceux qui
//  sont pauschaliser ou ceux qui sont distribuer un un chantier particulier
//  ( A-nummer , meme nom ) sur une periode precise etc »
//  Wortlaut 25.07 (27) : « il en ai de meme pour les psa kleidung .. on doit
//  pouvoir avoir un inventaire de kosten .. einstellen comment ces kostens
//  wirken .. ensuite on a le vorschlag »
//
//  LE DÉFAUT : le moteur de répartition savait déjà tout faire (direkt,
//  aufteilen, umsatzanteil, pro_kopf_tag, Leistungszeitraum) — mais la règle
//  était ÉCRITE EN DUR au moment où le coût naissait. Une commande PSA livrée
//  recevait « pro_kopf_tag » dans le code de la Verwaltung ; une assurance KFZ
//  aussi, dans le code du Fuhrpark. Personne, dans aucun écran, ne pouvait
//  dire « celle-ci je la pauschalise, celle-là elle va sur l'A-Nr 2270 du 1er
//  au 15 ». La répartition était donc juste… par accident.
//
//  LE REMÈDE : une règle par CATÉGORIE, réglable, que le Vorschlag lit. Ce
//  qui est écrit sur la position elle-même reste prioritaire — régler le
//  modèle ne doit jamais écraser une décision prise à la main sur un cas.
// ============================================================

/** Comment un coût agit. L'ordre est celui du panneau. */
export const KOSTEN_WIRKUNG = ["pauschal_tage", "pauschal_umsatz", "pauschal_schichten", "pauschal_gleich", "direkt", "aufteilen", "nicht_umlegen"];

export const WIRKUNG_META = {
  pauschal_tage:  { get label() { return kostenVollAn() ? "Pauschal auf alle Baustellen (pro Kopf & Tag)" : "Pauschal auf alle Baustellen (nach Einsatztagen)"; }, regel: "pro_kopf_tag",  ic: "⚖" },
  pauschal_umsatz:{ label: "Pauschal auf alle Baustellen (nach Umsatz)",       regel: "umsatzanteil", ic: "📊" },
  // Konzept 07.08 §D : le moteur porte aussi « nach Anzahl der Schichten »
  // et « nach gleichmäßiger Verteilung » — deux clés que le concept nomme.
  pauschal_schichten:{ label: "Pauschal auf alle Baustellen (nach Schichten)", regel: "schichtenanteil", ic: "🔢" },
  pauschal_gleich:{ label: "Pauschal auf alle Baustellen (gleichmäßig)",       regel: "gleichverteilung", ic: "🟰" },
  direkt:         { label: "Direkt auf EINE Baustelle (A-Nr. oder Name)",      regel: "direkt",       ic: "🎯" },
  aufteilen:      { label: "Auf mehrere Baustellen verteilen (%)",             regel: "aufteilen",    ic: "✂" },
  nicht_umlegen:  { label: "Nicht umlegen (Gemeinkosten, keine Baustelle)",    regel: "nicht_umlegen", ic: "∅" },
};
export const wirkungMeta = (w) => WIRKUNG_META[w] || WIRKUNG_META.pauschal_tage;

/** Le modèle par défaut : ce que la maison considère comme juste tant que
 *  personne n'a rien réglé. Les véhicules et leurs assurances servent TOUS les
 *  chantiers — ils se pauschalisent, c'est le point de départ du Wortlaut. */
export const KOSTENMODELL_STANDARD = {
  steuern:      "pauschal_tage",   // Kfz-Steuer & Versicherung : tout le parc roule pour tout le monde
  leasing:      "pauschal_tage",   // un véhicule loué sert tous les chantiers
  psa_kleidung: "pauschal_tage",   // la PSA suit l'homme, pas le chantier
  verpflegung:  "pauschal_tage",
  // Wortlaut 45 : un logement qui NOMME sa Baustelle part en direct (règle du
  // plus précis) ; celui qui ne dit rien se répartit comme les frais de parc.
  unterkunft:   "pauschal_tage",
  ausbildung:   "pauschal_tage",   // une formation profite à tous les chantiers suivants
  material:     "direkt",          // le matériel part SUR un chantier : il lui appartient
  // Wortlaut §64 : « le tank pour un baustelle n'est rien qu'attribuer à ce
  // baustelle … tout les anfrages de carburant qui n'ont pas trait aux
  // chantier … seront pauschaliser ». Les deux moitiés sont déjà servies :
  // un plein qui NOMME son chantier part en direct par la règle du plus
  // précis ; celui qui n'en nomme aucun (Besondere Fahrt) retombe ici. Mettre
  // « direkt » par défaut ne changerait rien au premier cas et rendrait le
  // second incohérent — d'où pauschal, et c'est un test qui l'a montré.
  kraftstoff:   "pauschal_tage",
  frei:         "pauschal_tage",
};

/** Le modèle effectif : le standard, corrigé par ce qui a été réglé. */
export function kostenmodell(einstellungen) {
  const eigen = (einstellungen && einstellungen.kostenmodell) || {};
  const out = { ...KOSTENMODELL_STANDARD };
  for (const [kat, w] of Object.entries(eigen))
    if (KOSTEN_WIRKUNG.includes(w)) out[kat] = w;
  return out;
}

/** La clé du modèle pour une position — la catégorie, « frei » compris. */
export const modellSchluessel = (kp) => (kp && kp.kategorie) || "frei";

/** La règle qui s'applique VRAIMENT à cette position.
 *  Priorité : ce qui est écrit sur la position (décision d'un humain sur un
 *  cas précis) > le modèle de la catégorie > le standard. */
export function wirkungFuer(kp, modell = null) {
  if (kp && kp.wirkung && KOSTEN_WIRKUNG.includes(kp.wirkung)) return kp.wirkung;
  // Rétrocompatibilité : les positions d'avant portent `verteilungsregel`.
  if (kp && kp.verteilungsregel) {
    const alt = KOSTEN_WIRKUNG.find((w) => WIRKUNG_META[w].regel === kp.verteilungsregel);
    // « direkt » sans Baustelle ne veut rien dire : on laisse le modèle trancher.
    if (alt && !(alt === "direkt" && !clean(kp.baustelle) && !clean(kp.zielAnr))) return alt;
  }
  // Une position qui NOMME sa Baustelle (ou son A-Nr) a été rattachée à un cas
  // précis par un humain. Le modèle de la catégorie est un défaut pour celles
  // qui ne disent rien — il ne doit jamais diluer une facture qu'on a pris la
  // peine d'affecter. Le plus précis gagne.
  if (kp && (clean(kp.baustelle) || clean(kp.zielAnr))) return "direkt";
  const m = modell || KOSTENMODELL_STANDARD;
  return m[modellSchluessel(kp)] || "pauschal_tage";
}

/** L'inventaire des coûts : une ligne par catégorie, avec sa règle, combien de
 *  positions elle porte et pour quel montant. C'est le panneau du Wortlaut —
 *  on voit d'un coup d'œil ce que chaque euro va devenir.
 *
 *  12.08 · DÉFAUT n°85 — L'INVENTAIRE COMPTAIT MOINS QUE LE MOTEUR.
 *
 *  Mesuré en production, à la minute, sur les deux écrans du même module :
 *
 *    · un coût TRIMESTRIEL de 400 € (11.08.26) → Rentabilität **+800,00 €**
 *      (deux occurrences dans l'année), inventaire **+400,00 €** ;
 *    · un coût au TAUX de 10 €/Einsatztag  → Rentabilität **+50,00 €**
 *      (5 Einsatztage), inventaire **+0,00 €**.
 *
 *  Deux causes, un même effet : `summe` lisait `kp.betrag` — le champ brut —
 *  au lieu de `positionBetragCt`, et ne dépliait jamais les récurrences. Un
 *  loyer mensuel comptait pour un mois, un taux pour rien du tout.
 *
 *  Le panneau qui promet de dire « ce que chaque euro va devenir » se doit de
 *  compter les mêmes euros que celui qui les impute. Il prend donc la période,
 *  déplie comme le moteur, et vaut les positions par la même fonction.
 *  Sans `periode`, on garde la lecture brute (tout, sans dépliage) — mais
 *  l'écran, lui, passe toujours la sienne, et il l'affiche.
 */
export function kostenInventar({ kostenPositionen = [], einstellungen = null,
  periode = null, ankerIso = new Date(), satzBasis = {}, mitPosten = false } = {}) {   // mitPosten (Z2 24.12) : je Kostenart ihre Positionen (kostenTeile1224.js)
  const modell = kostenmodell(einstellungen), basisVon = (kp) => (kp && kp.satzAb && satzBasis.jeSatz && satzBasis.jeSatz[kp.id]) || satzBasis;   // ST-06 : la base bornée du moteur
  const alle = periode
    ? positionenDerPeriode(expandRecurring(kostenPositionen || [], { bis: kostenHorizont(periode, ankerIso), jeMonat: true }), periode, ankerIso)
    : (kostenPositionen || []);
  const kats = [...new Set([...Object.keys(KOSTENMODELL_STANDARD), ...Object.keys(modell),
    ...alle.map(modellSchluessel)])];
  return kats.map((kat) => {
    const pos = alle.filter((kp) => modellSchluessel(kp) === kat);
    // Ce que le RÉGLAGE de la catégorie dit — c'est lui que le sélecteur pose.
    const modellWirkung = modell[kat] || "pauschal_tage";
    // ------------------------------------------------------------
    //  05.09.2026 · BEFUND LNS-010 — L'INVENTAIRE ANNONÇAIT « PAUSCHAL »
    //  CE QUE LE MOTEUR METTAIT EN DIRECT.
    //
    //  Le panneau rendait la règle de la CATÉGORIE sans jamais appliquer la
    //  priorité de `wirkungFuer` (« une position qui NOMME sa Baustelle a été
    //  rattachée par un humain, le plus précis gagne »). Mesuré sur le monde
    //  VT-LNS : 4.500,00 € (Kraftstoff 1.800 · Unterkunft 1.700 ·
    //  Fremdleistung 1.000) annoncés « Pauschal auf alle Baustellen (nach
    //  Einsatztagen) » alors que les treize positions partent en direct et que
    //  la Pauschal-Umlage vaut 0,00 €. Le compteur prévu pour avertir
    //  (`eigeneRegel`) ne regardait que `kp.wirkung` et affichait 0.
    //
    //  Le n°85 a déjà imposé à ce panneau de compter les MÊMES EUROS que le
    //  moteur ; il lui manquait de nommer la MÊME RÈGLE. `wirkung` dit donc
    //  désormais ce qui va réellement arriver aux euros de la catégorie, et
    //  `eigeneRegel` compte celles qui échappent au réglage — quelle qu'en
    //  soit la raison (règle propre, ou Baustelle nommée).
    // ------------------------------------------------------------
    const effektiv = [...new Set(pos.map((kp) => wirkungFuer(kp, modell)))];
    return {
      kategorie: kat,
      // Unanimes : c'est CE qui arrive. Mêlées : le réglage reste la seule
      // chose vraie de toute la ligne, et `gemischt` le dit.
      wirkung: effektiv.length === 1 ? effektiv[0] : modellWirkung,
      modellWirkung,
      gemischt: effektiv.length > 1,
      istStandard: modellWirkung === (KOSTENMODELL_STANDARD[kat] || "pauschal_tage"),
      anzahl: pos.length,
      summe: eur2(pos.reduce((s, kp) => s + positionBetragCt(kp, basisVon(kp)), 0)), ...(mitPosten ? { posten: pos.map((kp) => ({ kp, betrag: eur2(positionBetragCt(kp, basisVon(kp))) })) } : {}),
      // Celles qui échappent au modèle : il faut le dire, sinon on croit régler
      // quelque chose qui ne bougera pas.
      eigeneRegel: pos.filter((kp) => wirkungFuer(kp, modell) !== modellWirkung).length,
    };
  }).sort((a, b) => b.summe - a.summe || a.kategorie.localeCompare(b.kategorie));
}

/** La Baustelle visée par un coût direct. Wortlaut : « un chantier particulier
 *  (A-nummer, meme nom) ». L'A-Nummer prime — c'est l'identifiant du client,
 *  il ne change pas ; le nom, lui, se retape et se corrige. */
export function zielBaustelleVon(kp, baustellen = []) {
  const anr = clean(kp && kp.zielAnr);
  if (anr) {
    const treffer = (baustellen || []).find((b) => clean(b.anr) && clean(b.anr) === anr);
    if (treffer) return clean(treffer.baustelle) || null;
    // A-Nr. saisie mais introuvable : on ne devine pas, on ne l'affecte à personne.
    return null;
  }
  return clean(kp && kp.baustelle) || null;
}

/** Le coût tombe-t-il dans la période visée ? Un coût direct peut porter une
 *  PÉRIODE PRÉCISE (von/bis) : hors de cette fenêtre, il ne concerne pas le
 *  chantier (Wortlaut : « sur une periode precise »). */
export function giltInZeitraum(kp, datumIso) {
  const von = clean(kp && kp.von), bis = clean(kp && kp.bis);
  if (!von && !bis) return true;
  const d = String(datumIso || "").slice(0, 10);
  if (!d) return true;
  if (von && d < von) return false;
  if (bis && d > bis) return false;
  return true;
}

/** Vorschlag de Zuordnung d'un Kosten-Item qui remonte : la Baustelle
 *  qu'il référence (direkt) sinon « Pauschal-Umlage » (global/pauschal).
 *  Depuis le 25.07, la règle vient du MODÈLE réglé, plus du code. */
export function kostenVorschlag(kp, modell = null, baustellen = []) {
  const w = wirkungFuer(kp, modell);
  if (w === "nicht_umlegen") {
    return { baustelle: null, pauschal: false, nichtUmlegen: true, wirkung: w,
      label: "Gemeinkosten — nicht auf Baustellen umgelegt" };
  }
  const bs = w === "direkt" ? zielBaustelleVon(kp, baustellen) : null;
  if (w === "direkt" && !bs) {
    // Réglé « direkt » mais sans cible exploitable : c'est une question posée à
    // l'humain, pas une répartition à inventer.
    return { baustelle: null, pauschal: true, wirkung: w, offen: true,
      label: clean(kp && kp.zielAnr)
        ? `A-Nr. ${clean(kp.zielAnr)} — keine Baustelle gefunden`
        : "Direkt gewünscht — Baustelle fehlt" };
  }
  return {
    baustelle: bs || null,
    pauschal: w !== "direkt",
    wirkung: w,
    label: bs ? bs : wirkungMeta(w).label,
  };
}

/** Baustelle EFFECTIVE d'un Kosten-Item après décision du Statistiker.
 *  decision = { status, baustelle } ; sans décision → le Vorschlag fait foi.
 *  Retour : { baustelle|null (null = pauschal/global), pauschal, status }. */
/** R3.4 S3 : la source a fixé la Baustelle, et aucune décision ne la contredit. */
export function automatischZugeordnet(kp, decision) {
  const d = decision || null;
  return !!kp && kp.zuordnung === "automatisch" && !!clean(kp.baustelle)
    && (!d || !d.status || d.status === "vorschlag");
}

export function effektiveZuordnung(kp, decision, modell = null, baustellen = []) {
  const v = kostenVorschlag(kp, modell, baustellen);
  const d = decision || null;
  // « Gemeinkosten » : réglé pour ne PAS peser sur les chantiers. Ce n'est pas
  // un oubli de répartition, c'est une décision — aucune décision de Zuordnung
  // ne peut la contredire sans être explicite (manuell avec une Baustelle).
  if (v.nichtUmlegen && (!d || d.status !== "manuell" || !clean(d.baustelle)))
    return { baustelle: null, pauschal: false, nichtUmlegen: true, status: d && d.status ? d.status : "vorschlag" };
  // 28.10.2026 · R3.4 S3 (avec le lot Kraftstoff) — « 1,26 € comptés sur
  // ECRAN-TEST, mais la Kostenzuordnung dit Vorschlag offen ». Une position
  // dont la SOURCE a déjà fixé la Baustelle (`zuordnung: "automatisch"` :
  // Schicht de l'Anfrage, Tankbeleg-Zuordnung libérée) n'attend personne :
  // « automatisch zugeordnet ». Une décision du Statistiker garde la main.
  if (automatischZugeordnet(kp, d))
    return { baustelle: clean(kp.baustelle), pauschal: false, status: "automatisch" };
  if (!d || !d.status || d.status === "vorschlag") {
    // §C.4 : « direkt » sans cible résoluble n'est PAS une pauschalisation —
    // c'est une question ouverte. Le flag `offen` survit jusqu'au calcul.
    return { baustelle: v.baustelle, pauschal: v.pauschal, offen: !!v.offen, status: "vorschlag" };
  }
  if (d.status === "abgelehnt") {
    // Refus du Vorschlag SANS réaffectation → coût pauschalisé sur tous.
    return { baustelle: null, pauschal: true, status: "abgelehnt" };
  }
  if (d.status === "manuell") {
    const bs = clean(d.baustelle) || null;
    return { baustelle: bs, pauschal: !bs, status: "manuell" };
  }
  // bestaetigt : on garde le Vorschlag tel quel.
  return { baustelle: v.baustelle, pauschal: v.pauschal, offen: !!v.offen, status: "bestaetigt" };
}

/** File de Zuordnung présentée au Statistiker (Vorschläge à prüfen d'abord).
 *  Enrichit chaque Kosten-Item de son Vorschlag, sa décision et son statut. */
export function kostenZuordnungListe({ kostenPositionen = [], decisions = {},
  einstellungen = null, baustellen = [] } = {}) {
  const modell = kostenmodell(einstellungen);
  const liste = (kostenPositionen || []).map((kp) => {
    const v = kostenVorschlag(kp, modell, baustellen);
    const d = zuordnungVon(decisions, kp);
    const eff = effektiveZuordnung(kp, d, modell, baustellen);
    return {
      ...kp,
      vorschlag: v,
      decision: d,
      status: eff.status,
      zielBaustelle: eff.baustelle,
      pauschal: eff.pauschal,
      nichtUmlegen: !!eff.nichtUmlegen,
      wirkung: v.wirkung,
    };
  });
  // Vorschläge encore ouverts d'abord (à traiter), puis par date décroissante.
  const rang = { vorschlag: 0, manuell: 1, bestaetigt: 2, automatisch: 2, abgelehnt: 3 };
  return liste.sort((a, b) =>
    (rang[a.status] - rang[b.status]) || String(b.datum || "").localeCompare(String(a.datum || "")));
}

/** Nombre de Vorschläge encore à traiter (badge sidebar). */
export function offeneVorschlaege(kostenPositionen, decisions) {
  return (kostenPositionen || []).filter((kp) => {
    const d = zuordnungVon(decisions, kp);
    if (automatischZugeordnet(kp, d)) return false;   // R3.4 S3 : rien à traiter
    return !d || !d.status || d.status === "vorschlag";
  }).length;
}

// ============================================================
//  3) Consolidation des Kosten & Erlös par Baustelle
//     (buildGeld fournit lohn/fuel/erloes par Einsatz — on agrège
//     par Baustelle sur la période choisie).
// ============================================================

// ------------------------------------------------------------
//  03.09.2026 · K-1677 (vague de rejeu, R19) — LE DOMICILE UNIQUE DU MOT
//  QUI QUALIFIE LE CARBURANT ESTIMÉ.
//
//  `buildGeld` range le carburant estimé selon DEUX règles depuis Q23 et dit
//  laquelle a servi, semaine par semaine, dans `fuelModus[semaine]` :
//    · « tag »   — l'euro d'un JOUR va aux Einsätze de CE jour (`rec.proTag`) :
//                  la DATE est mesurée, elle n'est plus moyennée ;
//    · « woche » — l'ancienne : le total de la SEMAINE étalé au prorata des
//                  minutes de tous ses motorisés. Une semaine à cheval
//                  (31.08 → 06.09) verse alors à août des euros brûlés en
//                  septembre. Le TOTAL est le même dans les deux régimes —
//                  c'est sa place dans le TEMPS qui change.
//
//  POURQUOI ICI, ET PLUS DANS UN ÉCRAN. Le 03.09 au matin ce résumé existait
//  en DEUX exemplaires jumeaux (`StatistikBereich.jsx`, `GfCockpit.jsx`), et
//  un TROISIÈME écran — `WirtschaftCockpit.jsx` — JUGEAIT le carburant estimé
//  (« Kraftstoff geschätzt — keine echten Belege », §B.2) sans dire sous
//  quelle règle il avait été daté. Trois portes, un seul mot : la maison de ce
//  mot est le moteur, pas un écran. `logic.js` est le seul fichier que les
//  trois peuvent importer sans traîner ni PDF, ni Excel, ni DATEV.
//  La fonction ne déplace AUCUN euro : elle NOMME la règle qui les a rangés.
// ------------------------------------------------------------
/** Résume le mode des semaines qui ont RÉELLEMENT versé du carburant estimé.
 *  `wochen` = les week-tags à considérer (null = toutes celles de `fuelModus`).
 *  → `null` quand aucune ne verse : on ne qualifie pas un total absent. */
export function kraftstoffModusInfo(fuelModus, wochen = null) {
  const M = fuelModus || {};
  const keys = (wochen ? [...new Set(wochen)] : Object.keys(M)).filter((w) => M[w] && M[w].modus);
  if (!keys.length) return null;
  const tag = keys.filter((w) => M[w].modus === "tag").length;
  const woche = keys.length - tag;
  return { modus: woche === 0 ? "tag" : tag === 0 ? "woche" : "gemischt", tag, woche, wochen: keys.length };
}

/** Les DEUX seules clés visibles du régime — le même mot dans les trois
 *  écrans. Rendues par cette fonction (et non écrites en littéral au JSX)
 *  tant que `src/i18n.auto.js` ne porte pas leurs cinq traductions : la dette
 *  est NOMMÉE ici, une seule fois, au lieu d'être recopiée en commentaire
 *  dans chaque écran. */
export const KRAFTSTOFF_MODUS_WORT = {
  tag: "Kraftstoff: je Tag",
  woche: "Kraftstoff: je Woche, gemittelt",
};

// ------------------------------------------------------------
//  05.09.2026 · BEFUND LNS-001 — L'ERLÖS D'UNE RECHNUNG SE DISPERSAIT
//  AU CENTIME.
//
//  `baustellenBasis` faisait `row.erloesCt += ct(erloes[e.id])` : la part de
//  CHAQUE Einsatz était arrondie, alors que la répartition d'une facture est
//  un prorata de MINUTES (`buildGeld#alloc` : `betrag * e.net / tot`). Mesuré
//  sur le monde VT-LNS : 41.000,00 € facturés par trois Rechnungen ressortaient
//  à 41.000,07 € (B01 +0,02 · B02 −0,02 · B03 +0,07). C'est exactement ce que
//  la décision 4 a fermé du côté du Lohn (arrondi par ligne, jamais par
//  Schicht — n°230) et qui restait ouvert du côté de l'Erlös.
//
//  LA MÉTHODE, NOMMÉE : LES PLUS GRANDS RESTES. On somme les parts EXACTES,
//  on arrondit le total UNE fois, on donne à chacun son plancher de centimes,
//  puis les centimes qui manquent (ou qui dépassent) vont aux plus grands
//  restes — à égalité de reste, à la PLUS GRANDE PART, et à égalité de part,
//  à la DERNIÈRE. C'est la règle que le n°76 applique déjà au résidu de la
//  Pauschal-Umlage (« le résidu va à la plus grosse part »), écrite ici une
//  fois pour toutes et testée.
//
//  LA PROMESSE : la somme des parts EST le montant réparti, toujours — même
//  quand une Sammelrechnung couvre plusieurs chantiers, où un arrondi par
//  chantier perdrait encore des centimes.
// ------------------------------------------------------------
/** Répartit des montants EXACTS (en euros) en centimes entiers dont la somme
 *  vaut le total arrondi UNE fois. Retour : un tableau de centimes, dans
 *  l'ordre d'entrée. */
export function groessteResteCt(werteEur = []) {
  const werte = (werteEur || []).map((x) => +x || 0);
  if (!werte.length) return [];
  const zielCt = ct(werte.reduce((s, x) => s + x, 0));
  // 1e-6 centime : un total exact (18.000,000000000004) ne doit pas fabriquer
  // un reste de 0,99999 qu'il faudrait ensuite lui rendre.
  const teile = werte.map((eur, i) => {
    const exakt = eur * 100;
    const boden = Math.floor(exakt + 1e-6);
    return { i, eur, boden, rest: exakt - boden };
  });
  const out = teile.map((t) => t.boden);
  let rest = zielCt - teile.reduce((s, t) => s + t.boden, 0);
  if (!rest) return out;
  const schritt = rest > 0 ? 1 : -1;
  // Du plus grand reste au plus petit ; à égalité, la plus grande part, puis
  // la dernière. Un centime À RENDRE se reprend dans l'autre sens.
  const ordre = [...teile].sort((a, b) => (b.rest - a.rest) || (b.eur - a.eur) || (b.i - a.i));
  if (schritt < 0) ordre.reverse();
  for (let k = 0; rest !== 0; k++) {
    out[ordre[k % ordre.length].i] += schritt;
    rest -= schritt;
  }
  return out;
}

/** Agrège les Einsätze d'une période par Baustelle : Lohn, Kraftstoff
 *  (Schicht), Erlös + méta (kunde, anzahl, tage). `maps` = buildGeld
 *  ({ lohnBy, fuelBy, erloes }) keyed par einsatz.id. */
// ------------------------------------------------------------
//  28.10.2026 · R3.4 S1 — LA SÉRIE PAR MOIS NE REFAISAIT PAS LE TOTAL.
//  Test d'écran (Staging, ECRAN-TEST) : Rentabilität 2026 Kosten 431,45 €,
//  « Verlauf nach Monat » 2026-10 = 1,26 € et rien d'autre — 430,19 € (le Lohn
//  du 03.11, la Pauschal-Umlage…) dans AUCUN mois. La série ne lisait que les
//  Kosten-Positionen directes. Désormais le moteur range CHAQUE centime de la
//  ligne sous son jour (`kostenJeTag`) : Lohn au jour de la Schicht, position
//  au jour de son datum (ou réparti sur son Leistungszeitraum), Pauschal-Umlage
//  sur les jours de travail de la ligne. Invariant : Σ jours = `kosten`.
//  Ce qui n'a pas de jour (Material valorisé sans date) va sous la clé "".
// ------------------------------------------------------------
function tagIsoVon(d) {
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}/.test(d)) return d.slice(0, 10);
  const x = d instanceof Date ? d : (d ? new Date(d) : null);
  return (x && !isNaN(x)) ? `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}` : "";
}
function tagBuchen(row, tag, cents) {
  if (!row || !cents) return;
  if (!row._tagCt) row._tagCt = new Map();
  const k = tag || "";
  row._tagCt.set(k, (row._tagCt.get(k) || 0) + cents);
}
/** Les jours d'une position : son Leistungszeitraum (von–bis, réparti au
 *  centime par jour), sinon son datum, sinon "" (sans jour). */
function positionTageBuchen(row, kp, betragCt) {
  const von = clean(kp && kp.von), bis = clean(kp && kp.bis);
  if (kp && kp.satzModus !== "satz" && ISO_RE.test(von) && ISO_RE.test(bis) && von <= bis) {
    const a = tagNr(von), n = tagNr(bis) - a + 1;
    if (n > 1 && n <= 4000) {
      // Arrondi CUMULÉ (comme `positionenDerPeriode`) : le résidu se répartit
      // le long du Zeitraum, il ne s'entasse pas sur les derniers jours.
      for (let i = 0; i < n; i++)
        tagBuchen(row, isoVonTagNr(a + i), Math.round(betragCt * (i + 1) / n) - Math.round(betragCt * i / n));
      return;
    }
    if (n === 1) { tagBuchen(row, von, betragCt); return; }
  }
  tagBuchen(row, tagIsoVon(clean(kp && kp.datum)) || (ISO_RE.test(von) ? von : ""), betragCt);
}

/** LAUF 4 · R3 (audit remontée) — les MOIS où le carburant RÉEL de chaque Baustelle existe :
 *  Map Baustelle → Set(« AAAA-MM »), lue sur les positions Kraftstoff réelles (Anfrage,
 *  Postfach, ou catégorie « kraftstoff » rattachée) des chantiers de `echterKraftstoff`.
 *  Un chantier de l'ensemble SANS position datée ici garde l'ancienne règle (silence
 *  partout). `null` sans ensemble. */
export function echteKraftstoffMonate(positionen = [], echterKraftstoff = null) {
  if (!(echterKraftstoff instanceof Set)) return null; if (jeWocheAn()) return bezahlteWochen(positionen, echterKraftstoff);   // 24.12.2026 : je Woche (kraftstoffBezahlt1224.js)
  const out = new Map();
  for (const p of positionen || []) {
    if (!p || !(p.quelle === "kraftstoff_anfrage" || p.quelle === "kraftstoff_postfach" || (!p.quelle && p.kategorie === "kraftstoff"))) continue;
    const b = clean(p.baustelle), m = String(p.datum || "").slice(0, 7);
    if (!b || !/^\d{4}-\d{2}$/.test(m) || !echterKraftstoff.has(b)) continue;
    if (!out.has(b)) out.set(b, new Set());
    out.get(b).add(m);
  }
  return out;
}

export function baustellenBasis({ einsaetze = [], lohnBy = {}, fuelBy = {}, erloes = {},
  lohnTeile = {},
  periode = "jahr", ankerIso = new Date(), echterKraftstoff = null, echtMonate = null } = {}) {
  // ANTI-DOUBLE-COMPTE (25.07). `fuelBy` est une ESTIMATION : km × consommation
  // × prix, calculée depuis les adresses, et seulement si quelqu'un a lancé le
  // calcul de la semaine. Depuis que le carburant RÉEL (demandes acceptées,
  // Tankbelege) remonte en positions de coût, additionner les deux compterait
  // la même essence deux fois — une fois vraie, une fois devinée.
  // Là où le réel existe, l'estimation se tait. Ailleurs, elle reste : mieux
  // vaut un ordre de grandeur que rien.
  //
  // 03.09.2026 — CETTE PHRASE NE VAUT QUE POUR UNE DES DEUX RÈGLES, et depuis
  // Q23 il y en a deux (`buildGeld` les nomme dans `fuelModus[semaine]`) :
  //  · modus « woche » — l'ancienne, et le paragraphe ci-dessus la décrit mot
  //    pour mot : le total de la SEMAINE est étalé au prorata des minutes de
  //    tous ses motorisés. Le montant est deviné, et sa place dans le temps
  //    aussi — des euros tombent un jour où personne n'a roulé, et une semaine
  //    à cheval (31.08 → 06.09) verse à août des euros brûlés en septembre.
  //  · modus « tag » — depuis Q23 : l'euro d'un JOUR va aux Einsätze DE CE
  //    JOUR (`rec.proTag`), au prorata des minutes de ce jour-là seulement.
  //    Prise au pied de la lettre, « estimation » devient FAUSSE ici pour la
  //    DATE : le jour est mesuré, il n'est plus moyenné. Ne restent devinés que
  //    le litre et son prix ; le total de la semaine, lui, ne bouge pas d'un
  //    centime entre les deux règles.
  // La garde ci-dessous ne fait AUCUNE différence entre les deux, et elle a
  // raison : elle se tait par BAUSTELLE là où le réel existe, quelle que soit
  // la façon dont l'estimation s'est répartie dans le temps.
  // Ce que cette fonction NE PEUT PAS dire : laquelle des deux règles a nourri
  // les euros qu'elle agrège — `fuelModus` ne lui est pas passé, il voyage avec
  // `buildGeld`. Un écran qui veut affirmer « pro Tag » doit le lire là-bas.
  //
  // 03.09.2026 · K-1677 — ET DEPUIS AUJOURD'HUI, DEUX ÉCRANS LE LISENT. La
  // signature ne bouge pas d'un paramètre (rien ici ne dépend du régime : la
  // garde du réel se tait par BAUSTELLE, pas par semaine) ; ce sont les écrans
  // qui vont chercher le mot à sa source, à côté du chiffre qu'ils somment :
  //   · `StatistikBereich.jsx` — pastille au-dessus de la colonne Kraftstoff,
  //     restreinte aux semaines qui versent DANS LA PÉRIODE affichée
  //     (`fuelWochenImZeitraum`) ; un mois qui n'agrège que des semaines
  //     « woche » ne doit pas se parer d'un « je Tag » gagné ailleurs.
  //   · `GfCockpit.jsx` — pastille collée au poste Kraftstoff ; ce cockpit ne
  //     filtre aucune période, donc TOUTES les semaines qui versent le
  //     qualifient.
  // Les deux régimes mêlés se disent en DEUX pastilles chiffrées : « teils »
  // cacherait combien de semaines sont réellement datées.
  const echt = echterKraftstoff instanceof Set ? echterKraftstoff : null;
  const bs = new Map(), jeKopf = kostenVollAn();
  const get = (name) => {
    const key = clean(name) || "—";
    if (!bs.has(key)) {
      bs.set(key, {
        baustelle: key, kunde: "", anr: "",
        lohnCt: 0, kraftstoffCt: 0, materialCt: 0, sonstigeCt: 0, pauschalCt: 0,
        unterkunftCt: 0,
        erloesCt: 0, anzahl: 0, tage: 0, _tage: new Set(), _lohnLinien: new Map(),
        _erloesEur: 0,
      });
    }
    return bs.get(key);
  };
  // ------------------------------------------------------------
  //  05.09.2026 · DÉCISION 4 — LA STATISTIK AGRÈGE LE LOHN COMME LA PAIE.
  //
  //  « La Statistik agrège comme la paie (par ligne de Lohnart, par mois —
  //  n°230). » (ENTSCHEIDUNGEN-26-2026-09-05.md, A/4, sur S09.)
  //
  //  MESURE D'AVANT (S09 ⑥, rendu 09.fix.json (C)) : cette boucle faisait
  //      row.lohnCt += ct(lohnBy[e.id])
  //  où `lohnBy[e.id]` est `lohnVoll(...).total` — l'euro EXACT d'UN Einsatz.
  //  Le chantier arrondissait donc SCHICHT PAR SCHICHT pendant que la paie
  //  arrondit LOHNART PAR LOHNART ET PAR MOIS (n°230, lib/lohn.js#geldLinie).
  //  Sur deux nuits identiques (13.09 et 20.09, 18:00-01:00, 13,50 €/h) :
  //      paie ......... Grundlohn 175,50 + NZ 18,80 + SZ 75,21 = 269,51 €
  //      Statistik .... 2 × ct(134,7589…) = 2 × 13476 = 269,52 €
  //  UN centime, et il se CUMULE — jusqu'à un demi-centime par Einsatz, donc
  //  ~0,10 € sur un chantier de 20 Schichten. Le n°230 nomme lui-même les
  //  euros par Einsatz « des détails de calcul, pas des lignes d'argent » :
  //  ici c'était un détail de calcul qui était arrondi.
  //
  //  LA RÈGLE, DÉSORMAIS : on accumule les euros EXACTS dans des LIGNES —
  //  une ligne = (mois, Lohnart) — et l'arrondi tombe UNE fois par ligne, à la
  //  fin. C'est `geldLinie` transposée au chantier : « un total n'est jamais
  //  que la somme de ses lignes déjà arrondies ».
  //
  //  CE QUI RESTE STRUCTUREL, ET QUI EST ASSUMÉ : la paie groupe par HOMME et
  //  par mois, le chantier par CHANTIER et par mois — un homme du mois peut
  //  porter plusieurs chantiers. Les deux surfaces ne coïncident donc au
  //  centime que là où le découpage est le même. Ce qui est fermé ici, c'est
  //  l'arrondi PAR SCHICHT, qui n'avait aucune autorité derrière lui.
  //
  //  SANS `lohnTeile` (appelant ancien, banc, import) : le total exact de
  //  l'Einsatz entre dans la ligne `GRUND` de son mois. On arrondit donc quand
  //  même une fois par mois, jamais par Schicht — la règle ne dépend pas de la
  //  bonne volonté de l'appelant.
  // ------------------------------------------------------------
  const jePerson = lohnAufCentAn() && lohnSchalterAn(RENTABILITAET_WIE_PAIE) ? new Map() : null; let person = "";   // statistik:lohn_auf_cent_1224
  const lohnLinie = (row, monat, lohnart, eur, tag = "") => {
    const v = +eur;
    if (!Number.isFinite(v) || !v) return;
    const k = `${monat}|${lohnart}`;
    row._lohnLinien.set(k, (row._lohnLinien.get(k) || 0) + v); if (jePerson) { const m = jePerson.get(k) || new Map(); jePerson.set(k, m); m.set(person, (m.get(person) || 0) + v); }
    // R3.4 S1 : le JOUR de chaque euro de la ligne, pour la série mensuelle.
    if (!row._lohnTage) row._lohnTage = new Map();
    if (!row._lohnTage.has(k)) row._lohnTage.set(k, new Map());
    const jt = row._lohnTage.get(k);
    jt.set(tag, (jt.get(tag) || 0) + v);
  };
  const lohnMonatVon = (d) => {
    const x = d instanceof Date ? d : (d ? new Date(d) : null);
    return (x && !isNaN(x)) ? `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}` : "—";
  };
  for (const e of einsaetze || []) {
    if (!e || !inPeriode(e.date, periode, ankerIso)) continue;
    const row = get(e.baustelle);
    if (!row.kunde && e.kunde) row.kunde = e.kunde;
    if (!row.anr && e.anr) row.anr = e.anr;
    const lohnMonat = lohnMonatVon(e.date);
    const eTag = tagIsoVon(e.date);
    const teile = lohnTeile && lohnTeile[e.id]; person = String(e.maId || clean(e.name).toLowerCase() || e.id);
    if (teile) {
      row._freiEur = (row._freiEur || 0) + (+teile.vma || 0) + (+teile.frei || 0); lohnLinie(row, lohnMonat, LOHNART_GRUNDLOHN, teile.grund, eTag);   // 25.12.2026 : trägt keinen Arbeitgeberanteil (lib/beitragsfrei1225.js)
      for (const z of (teile.zu || [])) lohnLinie(row, lohnMonat, z.lohnart || LOHNART_GRUNDLOHN, z.eur, eTag);
      // BEFUND LNS-005 : le VMA versé est un coût de main-d'œuvre du chantier,
      // et il entre ici comme toute autre ligne de Lohnart — un arrondi par
      // (mois, Lohnart), jamais par Schicht. À 0 en régime « hinweis » :
      // `lohnLinie` écarte alors la ligne, et la Rentabilität ne bouge pas.
      lohnLinie(row, lohnMonat, teile.vmaLohnart || VMA_LOHNART, teile.vma, eTag);   if (lohnSchalterAn(RENTABILITAET_WIE_PAIE)) (row._vmaLa || (row._vmaLa = new Set())).add(String(teile.vmaLohnart || VMA_LOHNART));   // audit-1111 ⑩ : la Lohnart du VMA, pour le dire à l'écran (« inkl. VMA »)
    } else {
      lohnLinie(row, lohnMonat, "GRUND", lohnBy[e.id], eTag);
    }
    // LAUF 4 · R3 : le réel ne remplace l'estimation que dans le MOIS où il existe (`echtMonate`,
    // Baustelle → mois) — un ticket d'octobre n'efface plus septembre. Sans carte : comme avant.
    if (!istBezahlt(echtMonate, echt, row.baustelle, echtMonate && echtMonate.jeWoche ? eTag : lohnMonat)) {
      row.kraftstoffCt += ct(fuelBy[e.id]); if (e.auto && e.wirk && e.wirk.fuel) row.kraftstoffOffen = (row.kraftstoffOffen || 0) + 1;   // 24.12. : Fahrten, deren Kraftstoff nur die Schätzung kennt (quellenGelesen1224.js)
      tagBuchen(row, eTag, ct(fuelBy[e.id])); if (ct(fuelBy[e.id])) (row._herkunft = row._herkunft || []).push({ id: "schaetzung:" + e.id, spalte: "kraftstoff", kategorie: "kraftstoff", label: "Kraftstoff-Schätzung (km × Verbrauch × Preis)", quelle: "schaetzung", datum: eTag || null, betrag: eur2(ct(fuelBy[e.id])) });   // EXT-01 : la cellule Kraftstoff nomme aussi son estimation (Herkunft = cellule)
    }
    // BEFUND LNS-001 : la part EXACTE de l'Einsatz s'accumule, elle ne
    // s'arrondit pas ici. L'arrondi tombe une seule fois, plus bas.
    row._erloesEur += +erloes[e.id] || 0;
    // 28.10.2026 · R3.4 S4 — une ligne de plan SANS heures (horaire vide,
    // `net` mesuré à 0) n'est pas un jour de travail : elle ne prend aucune
    // part de la Pauschal-Umlage ni des taux €/Einsatztag. `net` absent
    // (appelant ancien, banc) : on ne juge pas, comme avant.
    const ohneStunden = e.net != null && !(+e.net > 0) && !(+lohnBy[e.id] > 0);
    if (e.wirk && e.wirk.zaehlt && !ohneStunden) {
      row.anzahl += 1; (row._personen || (row._personen = new Set())).add(clean(e.name).toLowerCase() || String(e.id));   // QCM C7 : Personen je Baustelle
      row._tage.add(`${e.baustelle}|${e.wi}|${e.tag}`); if (jeKopf) (row._kopfTage || (row._kopfTage = new Set())).add(`${eTag}|${clean(e.name).toLowerCase() || e.id}`);
      if (!row._tagDatum) row._tagDatum = new Map();
      row._tagDatum.set(`${e.baustelle}|${e.wi}|${e.tag}`, eTag);
    }
  }
  // Décision 4 : l'arrondi tombe ICI, une fois par ligne (mois, Lohnart).
  const inCent = jePerson ? linienInCent([...bs.values()], jePerson) : null;
  for (const row of bs.values()) {
    row.tage = row._tage.size; if (row._kopfTage) row.kopfTage = row._kopfTage.size;
    let lohnCt = 0;
    const wiePaie = lohnSchalterAn(RENTABILITAET_WIE_PAIE); if (inCent) for (const c of inCent.get(row).values()) lohnCt += c; else for (const eur of row._lohnLinien.values()) lohnCt += ct(wiePaie ? geldLinie(eur) : eur);   // audit-1111 ⑩ (terrain ba-07 F8) : l'arrondi de la PAIE (geldLinie, lib/lohn.js) — 213,525 → 213,53 comme le Brutto, jamais 213,52
    row.lohnCt = lohnCt; row.lohnFreiCt = Math.min(lohnCt, ct(row._freiEur || 0));   if (wiePaie) row.lohnVmaCt = [...row._lohnLinien.entries()].reduce((a, [k, v]) => a + (row._vmaLa && row._vmaLa.has(k.split("|")[1]) ? (inCent ? inCent.get(row).get(k) || 0 : ct(geldLinie(v))) : 0), 0);   // audit-1111 ⑩ : la part VMA de `lohnCt`
    // R3.4 S1 : chaque ligne (mois, Lohnart) se rend à ses jours au centime —
    // la somme des jours vaut `ct(ligne)`, donc Σ jours = `lohnCt`.
    for (const [k, jt] of row._lohnTage || new Map()) {
      const tage = [...jt.keys()];
      (inCent ? aufteilen(tage.map((t) => jt.get(t)), inCent.get(row).get(k) || 0) : groessteResteCt(tage.map((t) => jt.get(t)))).forEach((c, i) => tagBuchen(row, tage[i], c));
    }
  }
  // BEFUND LNS-001 : et l'Erlös se répartit AU CENTIME, une seule fois.
  const zeilen = [...bs.values()];
  const teile = groessteResteCt(zeilen.map((r) => r._erloesEur));
  zeilen.forEach((r, i) => { r.erloesCt = teile[i] || 0; });
  return bs;
}

/** Ajoute les Kosten-Positionen (Verwaltung + eigene) DIRECTES à leur
 *  Baustelle effective (bestaetigt/manuell/Vorschlag direkt) ; renvoie
 *  la somme des Kosten PAUSCHAL (à redistribuer). Filtre par période
 *  (datum du coût). */
// betragCt d'une position : montant fixe OU taux × base (€/Einsatztag, €/Einsatz).
// satzBasis = { einsatztag: ΣEinsatz-Tage, einsatz: ΣEinsätze } de la période.
// R3.3 : un TAUX se vaut sur la base de la période ENTIÈRE — ses occurrences
// dépliées (`expandRecurring`, même id) ne le multiplient pas : 12 × satz × base
// de l'année en vue « Jahr ». Une occurrence par id et par période.
export function satzEinmalJePeriode(positionen = []) {
  const gesehen = new Set();
  return (positionen || []).filter((kp) => {
    if (!kp || kp.satzModus !== "satz" || kp.id == null) return true;
    if (gesehen.has(kp.id)) return false;
    gesehen.add(kp.id);
    return true;
  });
}

// ============================================================
//  27.10.2026 R3.3 INHABER-ENTSCHEID (Etappe 2, Punkt 3) — MONATSPOSTEN
//  TAGEWEISE AUF DIE PERIODE.
//
//  Un poste MENSUEL (loyer Unterkunft, part mensuelle d'une Versicherung,
//  coût récurrent « monatlich ») portait la date du 1er (ou de l'échéance) :
//  la semaine qui contenait ce jour portait le mois ENTIER, les autres rien.
//  Désormais il se répartit au jour près sur sa fenêtre (son mois, ou son
//  von/bis s'il en porte) : la période reçoit la part de ses jours.
//  Centgenau : part = round(ct·fin/N) − round(ct·début/N) — des périodes
//  voisines se recollent exactement au montant du mois.
// ============================================================
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const tagNr = (iso) => { const [y, m, d] = iso.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
const isoVonTagNr = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
function monatsFenster(datum) {
  const [y, m] = String(datum).slice(0, 7).split("-").map(Number);
  if (!y || !m) return null;
  return { von: `${y}-${p2(m)}-01`, bis: `${y}-${p2(m)}-${p2(new Date(y, m, 0, 12).getDate())}` };
}
/** La fenêtre de répartition d'une position, ou null (elle compte par datum). */
export function anteilsFenster(kp) {
  if (!kp || kp.satzModus === "satz") return null;
  const monatlich = kp.monatsposten === true || kp.rhythmus === "monatlich";
  const von = clean(kp.von), bis = clean(kp.bis);
  const zeitraum = ISO_RE.test(von) && ISO_RE.test(bis) && von <= bis;
  // 27.10.2026 R3.3 INHABER-ENTSCHEID (Etappe 2, Punkt 4) — LEISTUNGSZEITRAUM
  // ANTEILIG : un poste unique (einmalig) avec von/bis sur plusieurs mois
  // tombait ENTIER dans la période de son datum, et se répartissait sur les
  // chantiers actifs de TOUT le Leistungszeitraum. Désormais chaque période
  // reçoit la part de ses jours, et la répartition se fait sur les chantiers
  // actifs de CETTE part (von/bis ramenés à l'intersection).
  const einmalig = !kp.rhythmus || kp.rhythmus === "einmalig";
  // ST-03 (LAUF 4) : une occurrence MENSUELLE avec Leistungszeitraum ne s'étale pas sur tout le
  // Zeitraum — sa fenêtre est SON mois, borné par von/bis (vide hors Zeitraum : elle ne compte pas).
  if (zeitraum && monatlich && kp.datum) {
    const mf = monatsFenster(kp.datum);
    if (mf) return { von: mf.von > von ? mf.von : von, bis: mf.bis < bis ? mf.bis : bis };
  }
  if (zeitraum && (monatlich || einmalig)) return { von, bis };
  if (!monatlich) return null;
  return kp.datum ? monatsFenster(kp.datum) : null;
}
/** Les positions de la période, chacune avec SA part (même règle partout :
 *  Rentabilität, Kosten-Inventar). Le reste : filtre par datum, comme avant. */
export function positionenDerPeriode(positionen = [], periode, ankerIso) {
  const pf = periodenFenster(periode, ankerIso);
  const out = [];
  for (const kp of positionen || []) {
    // LAUF 4 · ST-06 : un TAUX (€/Einsatztag, €/Einsatz) sans rythme vaut à partir du mois de sa date
    // (∩ von/bis, guelltigBis) dans CHAQUE période qui le croise — plus seulement celle de sa date.
    // Période entamée : `satzAb`/`satzBis` bornent la base (satzBasisImFenster). Σ mois = Jahr.
    if (pf && kp && kp.satzModus === "satz" && kp._wiederkehrend) continue; if (pf && kp && kp.satzModus === "satz" && ISO_RE.test(clean(kp.datum))) {   // mod-statistik 28 (11.11.2026) : un Satz AVEC rythme suit la même règle (ses occurrences dépliées ne comptent pas, la première porte sa date de début) — avant, « monatlich ab Juni » valait l'année ENTIÈRE en vue Jahr (janvier–mai compris), juin–décembre en Σ mois, et les seules semaines d'échéance en vue Woche
      // Au MOIS près (décision B.stat, Wortlaut muet) : la date d'un taux ancre son mois entier,
      // comme l'ont toujours lu Monat/Jahr (n°85, kosten-chemins ③) ; le début et la fin se
      // posent au 1er du mois de la date et au dernier jour du mois de guelltigBis/bis.
      const abTag = [clean(kp.datum), clean(kp.von)].filter((x) => ISO_RE.test(x)).sort().pop();
      const endeTag = [clean(kp.guelltigBis), clean(kp.bis)].filter((x) => ISO_RE.test(x)).sort()[0] || null;
      const ab = monatsFenster(abTag).von, ende = endeTag ? monatsFenster(endeTag).bis : null;
      if (ab > pf.bis || (ende && ende < pf.von)) continue;
      const teilAb = ab > pf.von ? ab : null, teilBis = ende && ende < pf.bis ? ende : null;
      out.push(teilAb || teilBis ? { ...kp, satzAb: teilAb || pf.von, satzBis: teilBis || pf.bis } : kp);
      continue;
    }
    const f = pf && anteilsFenster(kp);
    if (!f) {
      if (!kp || !kp.datum || inPeriode(kp.datum, periode, ankerIso)) out.push(kp);
      continue;
    }
    const a = tagNr(f.von), b = tagNr(f.bis) + 1, n = b - a;
    const s = Math.max(a, tagNr(pf.von)), e = Math.min(b, tagNr(pf.bis) + 1);
    if (!(n > 0) || e <= s) continue;
    if (s === a && e === b) { out.push(kp); continue; }
    const gesamtCt = ct(kp.betrag);
    const teilCt = Math.round(gesamtCt * (e - a) / n) - Math.round(gesamtCt * (s - a) / n);
    const teil = { ...kp, betrag: eur2(teilCt), anteilTage: e - s, anteilVonTagen: n };
    if (clean(kp.von) && clean(kp.bis)) { teil.von = isoVonTagNr(s); teil.bis = isoVonTagNr(e - 1); }
    out.push(teil);
  }
  return satzEinmalJePeriode(out);
}

/** ST-06 : la base d'un taux sur une fenêtre [von, bis] (AAAA-MM-JJ) — mêmes règles que
 *  `baustellenBasis` : Einsatztage = (Baustelle, semaine, jour) distincts qui comptent, avec heures. */
export function satzBasisImFenster(einsaetze = [], von, bis, lohnBy = null) {   // mod-statistik 30 (11.11.2026) : `lohnBy` — la MÊME règle que `baustellenBasis` (une Schicht sans heures mais PAYÉE, Ausfall bezahlt, reste un Einsatztag) ; sans lui, comme avant
  const tage = new Set(); let einsatz = 0;
  for (const e of einsaetze || []) {
    if (!e || !(e.wirk && e.wirk.zaehlt) || (e.net != null && !(+e.net > 0) && !(lohnBy && +lohnBy[e.id] > 0))) continue;
    const d = e.date instanceof Date ? e.date : (e.date ? new Date(e.date) : null);
    if (!d || isNaN(d)) continue;
    const t = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    if (t < von || t > bis) continue;
    einsatz += 1; tage.add(`${clean(e.baustelle) || "—"}|${e.wi}|${e.tag}`);
  }
  return { einsatztag: tage.size, einsatz };
}

export function positionBetragCt(kp, satzBasis = {}) {
  if (kp && kp.satzModus === "satz") {
    const basis = kp.einheit === "einsatz" ? (satzBasis.einsatz || 0) : (satzBasis.einsatztag || 0);
    return ct((+kp.satz || 0) * basis);
  }
  return ct(kp && kp.betrag);
}

const leereZeile = (key) => ({ baustelle: key, kunde: "", anr: "",
  lohnCt: 0, kraftstoffCt: 0, materialCt: 0, sonstigeCt: 0, pauschalCt: 0,
  unterkunftCt: 0,
  erloesCt: 0, anzahl: 0, tage: 0, _tage: new Set(), _lohnLinien: new Map(),
  _erloesEur: 0 });

// ------------------------------------------------------------
//  DÉFAUT n°247 — LA GARDE ANTI-DOUBLE-COMPTE A VIDÉ LA COLONNE,
//  ET PERSONNE N'EST VENU LA REMPLIR.
//
//  `baustellenBasis` fait taire l'ESTIMATION hebdomadaire (`fuelBy`) là où
//  le carburant RÉEL est connu — « Là où le réel existe, l'estimation se
//  tait ». La garde est juste. Mais le réel, lui, arrivait par le canal des
//  Kosten-Positionen (`quelle: kraftstoff_anfrage`, montant = celui qui a
//  été LIBÉRÉ), et ce canal ne connaissait que deux portes :
//
//      kp.kategorie === "material" ? materialCt : sonstigeCt
//
//  Il n'y avait pas de troisième porte. Résultat mesuré en production sur
//  P-TEST17-STORNO : 7,00 € de carburant réellement libérés pour ce
//  chantier, la ligne « Sonstige Kosten » les porte, et la ligne
//  « Kraftstoff » de la Defizit-Analyse affiche 0,00 €. L'euro était au bon
//  chantier — il n'était pas au bon poste.
//
//  Trois lecteurs attendaient pourtant cette colonne : la colonne KRAFTSTOFF
//  de la rentabilité, le poste « Kraftstoff » de la Defizit-Analyse (avec sa
//  comparaison au médian), et le drapeau qualité « Kraftstoff geschätzt —
//  keine echten Belege » du Cockpit, qui ne se lève que si `z.kraftstoff > 0`
//  — donc jamais pour un chantier au carburant réel.
//
//  L'application avait déjà nommé la catégorie elle-même :
//  `kraftstoff: "Kraftstoff (tatsächlich ausgezahlt)"`.
//
//  Famille (ii) : une valeur que personne ne lit. Le correctif tient au POINT
//  DE PASSAGE UNIQUE — les trois sites de ventilation appellent la même
//  fonction, aucun ne peut redériver.
// ------------------------------------------------------------

/** La colonne de rentabilité qui reçoit une position de coût. Les catégories
 *  qui ont leur PROPRE colonne y vont ; tout le reste tombe dans « Sonstige ».
 *  Une seule autorité : ajouter une colonne se fait ICI, pas sur trois sites. */
export function kostenSpalte(kategorie) {
  if (kategorie === "material") return "materialCt";
  if (kategorie === "kraftstoff") return "kraftstoffCt";
  // 28.10.2026 · R3.4 S2 — l'Unterkunft a SA colonne : le test d'écran
  // (ECRAN-TEST, Haus 600 €/Monat) ne la trouvait nulle part, fondue dans
  // « Sonstige ». Les cinq colonnes deviennent six ; `sonstige` ne la porte plus.
  if (kategorie === "unterkunft") return "unterkunftCt";
  return "sonstigeCt";
}

// ------------------------------------------------------------
//  05.09.2026 · S59 — LE DÉFICIT NE SE DÉCOMPOSAIT PAS AVEC LES MOTS
//  DU CAHIER.
//
//  Le tableau d'impact de S59 dit, pour `P-S41-TUNNEL-OST` :
//  « −1 280,20 €, 5 postes », et le terrain les nomme un par un —
//  Lohn 3 640,00 · Unterkunft 800,00 · Kraftstoff 214,20 ·
//  Material 62,00 · Kfz 664,00 = 5 380,20 € contre 4 100,00 € d'Erlös.
//
//  La Defizit-Analyse décomposait, elle, en CINQ AUTRES postes :
//  lohn / kraftstoff / material / **sonstige** / **pauschalUmlage**.
//  Les 800,00 € du logement et les 664,00 € du parc tombaient l'un et
//  l'autre dans « Sonstige Kosten » — un même chiffre pour deux
//  domaines, deux hommes (Sommer, Krug) et deux serrures. L'écran
//  affichait le bon total et refusait de dire d'où il venait.
//
//  Décision de Proprietaire (05.09) : la Defizit-Analyse GARDE ses cinq
//  postes, mais sous les cinq noms du cahier. `sonstige` disparaît —
//  il se partage entre Unterkunft et Kfz SELON SA SOURCE (la catégorie
//  de la Kosten-Position, celle que `sammler.js` écrit : `unterkunft`
//  pour le logement, `steuern` pour un événement de Fuhrpark…), et la
//  Pauschal-Umlage — carburant Besonderheiten et frais de parc répartis —
//  rejoint le poste Kfz, celui que son propre levier nommait déjà
//  (« Besondere Fahrten prüfen »).
//
//  RIEN NE BOUGE côté Rentabilität : ses colonnes, son CSV, sa ligne
//  Summe et le DATEV gardent Sonstige et Pauschal-Umlage au centime.
//  Un seul écran change de vocabulaire, celui que le cahier décrit.
// ------------------------------------------------------------

// ------------------------------------------------------------
//  05.09.2026 · BEFUND LNS-007 — LE POSTE « KFZ » ÉTAIT LE SAC DE TOUT
//  CE QUI N'AVAIT PAS DE COLONNE.
//
//  `defizitPosten` rendait « kfz » pour tout ce qui n'était ni material, ni
//  kraftstoff, ni unterkunft. Mesuré sur le monde VT-LNS : 3.000,00 € de
//  Fremdleistung (sous-traitance) font basculer B03, et le Statistiker lit
//  « Kfz liegt 1300 % über dem Median — Senkung um 3.250,00 € » sur un
//  chantier où pas un euro de véhicule n'existe. Celui qui suit le libellé
//  s'adresse à la mauvaise Abteilung.
//
//  DÉCISION DE PROPRIETAIRE (05.09, 22 h) : « les Eigene Kosten gardent leur
//  catégorie (fremdleistung, verwaltung, ausbildung…) dans l'analyse — cinq
//  postes du cahier S59 + « Sonstige » nommés par catégorie, jamais fondus
//  dans Kfz. » Les cinq postes de S59 ne perdent donc rien : « Kfz » se
//  resserre sur le PARC (c'est ce que le mot dit), un sixième poste porte le
//  reste sous son nom, et chaque poste NOMME les catégories qui le
//  remplissent (`quellen`, via `bucheKostenPosition`). La somme des postes
//  reste `row.kosten`, au centime, et la Rentabilität ne bouge pas d'un mot :
//  sa colonne « Sonstige » porte toujours Unterkunft + Kfz + Sonstige.
// ------------------------------------------------------------

/** Les catégories du PARC — celles que le poste « Kfz » nomme vraiment : la
 *  Kfz-Steuer et son assurance, le leasing d'un véhicule, et les événements
 *  du Fuhrpark (`sammler.js#kostenAusEreignissen` les écrit sous `steuern`). */
export const KFZ_KATEGORIEN = ["steuern", "leasing", "kfz", "fuhrpark"];

/** Le POSTE de la Defizit-Analyse qui reçoit une catégorie de coût.
 *  Une seule autorité : les trois sites de ventilation passent par
 *  `bucheKostenPosition`, aucun ne redérive. */
/** LAUF 4 · t24 (vt10f) — la réparation d'un véhicule : F1-4 (fuhrpark-f1) range panne,
 *  Unfall, Wartung et l'art « reparatur » du ledger en « frei · Kfz-Reparatur ». C'est une
 *  dépense du PARC : le poste Kfz la porte, comme avant F1-4 (le Wortlaut F1-4 ne parle que
 *  de la famille, jamais de vider la colonne Kfz). */
export const KFZ_FREI = "Kfz-Reparatur", KFZ_BUSSGELD = "Bußgeld";   // 24.12.2026 : das Bußgeld bleibt beim Posten Kfz, unter seinem Namen
export function defizitPosten(kategorie, kategorieFrei = null) {
  const k = clean(kategorie);
  if (k === "frei" && [KFZ_FREI, KFZ_BUSSGELD].includes(clean(kategorieFrei))) return "kfz";
  if (k === "material") return "material";
  if (k === "kraftstoff") return "kraftstoff";
  if (k === "unterkunft") return "unterkunft";
  if (KFZ_KATEGORIEN.includes(k)) return "kfz";
  return "sonstige";
}

/** Porte unique d'écriture d'une position de coût sur une ligne de
 *  rentabilité : la COLONNE (Rentabilität, inchangée) et le POSTE
 *  (Defizit-Analyse, cinq noms du cahier) se remplissent ensemble.
 *  `unterkunftCt` est la colonne du logement (R3.4 S2 : plus un
 *  sous-total de `sonstigeCt`) ; le poste Kfz est le reste de `sonstige` + la Pauschal-Umlage. */
export function bucheKostenPosition(zeile, kategorie, betragCt, kp = null) {
  if (!zeile) return;
  const spalte = kostenSpalte(kategorie);
  zeile[spalte] = (zeile[spalte] || 0) + betragCt;
  const posten = defizitPosten(kategorie, kp && kp.kategorieFrei);
  if (posten === "kfz")
    zeile.kfzCt = (zeile.kfzCt || 0) + betragCt;
  // BEFUND LNS-007 : le chemin de RETOUR du poste vers ce qui le remplit.
  // La catégorie voyage avec l'euro — sans nom d'homme, sans bezeichnung :
  // la ligne de chantier reste un agrégat anonyme (cahier §13).
  if (!zeile._katCt) zeile._katCt = new Map();
  const kat = clean(kategorie) || "frei";
  // t24 : la clé garde le poste — « frei » d'une réparation (poste Kfz) et « frei » ordinaire (Sonstige) ne se mêlent pas
  const katKey = posten === "kfz" && kat === "frei" ? kat + "\u0000" + KFZ_FREI : kat;
  zeile._katCt.set(katKey, (zeile._katCt.get(katKey) || 0) + betragCt);
  if (kp) positionTageBuchen(zeile, kp, betragCt); else tagBuchen(zeile, "", betragCt);   // R3.4 S1
  // 28.10.2026 · R3.4 S4 — « Sonstige 17,50 € » sans origine lisible : la
  // colonne doit pouvoir nommer CHAQUE position qui la remplit (clic → Herkunft).
  if (kp) {
    if (!zeile._herkunft) zeile._herkunft = [];
    zeile._herkunft.push({ id: kp.id || null, spalte: spalte.slice(0, -2), kategorie: kat, ...(posten === "kfz" && kat === "frei" ? { kfz: true } : {}),   // « frei » eines Fahrzeugschadens : Posten Kfz
      label: kostenPositionLabel(kp), quelle: clean(kp.quelle) || (kp.eigen ? "eigene" : null),
      datum: clean(kp.datum).slice(0, 10) || null, betrag: eur2(betragCt), fahrzeug: (kp.fahrzeugAnteil && kp.fahrzeugAnteil.baustelle) ? kp.fahrzeugAnteil : null });   // EXT-01 : la part d'un véhicule dit son véhicule et ses jours (fuhrpark/kostenAnteil.js)
  }
}

export function verteileKostenPositionen({ bs, kostenPositionen = [], decisions = {},
  periode = "jahr", ankerIso = new Date(), satzBasis = {}, einsaetze = [],
  einstellungen = null, lohnBy = null } = {}) {
  let pauschalTageCt = 0;   // Umlage pro_kopf_tag
  let pauschalUmsatzCt = 0; // Umlage umsatzanteil
  let pauschalSchichtenCt = 0; // §D : nach Anzahl der Schichten
  let pauschalGleichCt = 0;    // §D : gleichmäßige Verteilung
  let offenCt = 0;             // §C.4 : nicht zugeordnet — ATTEND une décision
  const pauschalItems = [];
  const modell = kostenmodell(einstellungen);
  // Les Baustellen connues, pour résoudre une A-Nummer en nom de chantier.
  const bekannt = [...bs.values()].map((z) => ({ baustelle: z.baustelle, anr: z.anr }));
  let nichtUmgelegtCt = 0; const gemein = []; const satzJe = {};
  for (const kp of positionenDerPeriode(kostenPositionen, periode, ankerIso)) {   // 27.10.2026 R3.3 E2 (3) : la part de la période
    const eff = effektiveZuordnung(kp, zuordnungVon(decisions, kp), modell, bekannt);
    // Gemeinkosten : réglés pour ne peser sur AUCUN chantier. On les compte à
    // part — un montant écarté doit rester visible, jamais s'évaporer.
    const basisKp = kp && kp.satzAb ? satzBasisImFenster(einsaetze, kp.satzAb, kp.satzBis, lohnBy) : satzBasis;   // ST-06
    if (kp && kp.satzAb && kp.id != null) satzJe[kp.id] = basisKp;   // ST-06 : l'Inventar relit la même base (res.basis.jeSatz)
    if (eff.nichtUmlegen) { const g = positionBetragCt(kp, basisKp); nichtUmgelegtCt += g; if (g) gemein.push({ id: kp.id, betrag: eur2(g), label: kostenPositionLabel(kp), posten: defizitPosten(kp.kategorie, kp.kategorieFrei) }); continue; }
    const betragCt = positionBetragCt(kp, basisKp);
    // §C.4 / Regel 8 : une affectation directe SANS cible fiable ne se
    // répartit pas en douce — elle attend, visible, dans la file de contrôle.
    if (eff.offen && !eff.baustelle) {
      offenCt += betragCt;
      pauschalItems.push({ id: kp.id, betrag: eur2(betragCt), label: kostenPositionLabel(kp), posten: defizitPosten(kp.kategorie, kp.kategorieFrei), schluessel: "nicht_zugeordnet" });
      continue;
    }
    // Répartition d'un coût sur PLUSIEURS Baustellen (Wortlaut 19.07, sehr wichtig) :
    // kp.aufteilung = [{ baustelle, prozent }] → le betrag est ventilé par % (direct).
    // 02.09.2026 — décision de Proprietaire, les 245 : cette porte reste sur le champ
    // BRUT. Les pourcentages n'existent JAMAIS sans lui (repository, écran et
    // `ausVerwaltung` écrivent les deux champs ensemble) ; « aufteilen » réglé au
    // niveau d'une CATÉGORIE n'a donc aucun pourcentage à appliquer.
    if (!(eff.status === "manuell" && eff.baustelle) && kp.verteilungsregel === "aufteilen" && Array.isArray(kp.aufteilung) && kp.aufteilung.some((a) => clean(a && a.baustelle))) {   // 24.12.2026 : eine Baustelle, die das Controlling von Hand gewählt hat, geht vor der Aufteilung
      const teile = kp.aufteilung.filter((a) => clean(a && a.baustelle));
      // 02.09.2026, agents — « Une ventilation à 0 % verse la totalité au dernier
      // chantier, en silence » (étalon n°274) : `|| 100` remplaçait un total NUL
      // par un total plein, chaque part valait 0 et le `rest` tombait entier sur
      // la dernière. Sans aucun pourcentage, aucune part n'est plus légitime
      // qu'une autre — on partage également. Le filet du n°84 (60 + 20 → 75/25)
      // reste intact ; la porte de saisie, elle, refuse toujours.
      const summePz = teile.reduce((s, a) => s + (+a.prozent || 0), 0);
      const gleich = !(summePz > 0);
      const totalPz = gleich ? teile.length : summePz;
      let rest = betragCt;
      teile.forEach((a, i) => {
        const key = clean(a.baustelle) || "—";
        if (!bs.has(key)) bs.set(key, leereZeile(key));
        const teilCt = i === teile.length - 1 ? rest
          : Math.round(betragCt * (gleich ? 1 : (+a.prozent || 0)) / totalPz);
        rest -= teilCt;
        bucheKostenPosition(bs.get(key), kp.kategorie, teilCt, kp);
      });
      continue;
    }
    if (eff.pauschal || !eff.baustelle) {
      // Leistungszeitraum (von/bis) sur un coût GÉNÉRAL : partager UNIQUEMENT sur
      // les Baustellen actives (zählend) dans cette période, pro_kopf_tag
      // (Wortlaut 19.07). Les coûts directs d'un chantier ne passent jamais ici.
      if (clean(kp.von) && clean(kp.bis)) {
        const von = new Date(kp.von + "T00:00:00"), bis = new Date(kp.bis + "T23:59:59");
        const tageBy = {};
        for (const e of einsaetze || []) {
          if (!e || !(e.wirk && e.wirk.zaehlt) || (e.net != null && !(+e.net > 0) && !(lohnBy && +lohnBy[e.id] > 0))) continue;   // R3.4 S4 : sans heures, pas un jour — mod-statistik 30 : sauf payé, comme `baustellenBasis`
          const d = e.date ? new Date(e.date) : null;
          if (!d || d < von || d > bis) continue;
          const k = clean(e.baustelle) || "—"; tageBy[k] = (tageBy[k] || 0) + 1;
        }
        const keys = Object.keys(tageBy);
        const totalT = keys.reduce((s, k) => s + tageBy[k], 0);
        if (keys.length && totalT > 0) {
          // ST-04 (LAUF 4) : le Zeitraum RESTREINT les chantiers servis, il ne remplace pas la clé
          // choisie (wirkungFuer, Wortlaut 25.07). Umsatz : l'Erlös de la ligne (≥ 0, ST-02) ;
          // gleich : parts égales ; Schichten / Tage : les Einsätze comptants du Zeitraum.
          // Base nulle (aucun Erlös positif) → repli sur les Einsätze du Zeitraum, comme anteilSchluessel.
          const w = wirkungFuer(kp, modell);
          let gewicht = tageBy, schl = "leistungszeitraum";
          if (w === "pauschal_umsatz") {
            const g = Object.fromEntries(keys.map((k) => [k, Math.max(0, +((bs.get(k) || {}).erloesCt) || 0)]));
            if (keys.some((k) => g[k] > 0)) { gewicht = g; schl = "leistungszeitraum:umsatzanteil"; }
          } else if (w === "pauschal_gleich") { gewicht = Object.fromEntries(keys.map((k) => [k, 1])); schl = "leistungszeitraum:gleichverteilung"; }
          else if (w === "pauschal_schichten") schl = "leistungszeitraum:schichtenanteil";
          const totalG = keys.reduce((s, k) => s + (gewicht[k] || 0), 0);
          const teile = groessteResteCt(keys.map((k) => (betragCt / 100) * (gewicht[k] || 0) / totalG));
          keys.forEach((k, i) => {
            if (!(teile[i] || (gewicht[k] || 0) > 0)) return;
            if (!bs.has(k)) bs.set(k, leereZeile(k));
            bucheKostenPosition(bs.get(k), kp.kategorie, teile[i], kp);
          });
          pauschalItems.push({ id: kp.id, betrag: eur2(betragCt), label: kostenPositionLabel(kp), posten: defizitPosten(kp.kategorie, kp.kategorieFrei), schluessel: schl });
          continue;
        }
      }
      // Clé de répartition : umsatzanteil si demandé, sinon pro_kopf_tag (global).
      // AUDIT 06.08 (JOSAN-P1-024) — on lisait `kp.verteilungsregel`, le champ
      // BRUT de la position. Or la règle effective se calcule par `wirkungFuer`
      // et suit une priorité : ce qui est écrit sur la position > LE MODÈLE DE
      // LA CATÉGORIE > le standard. Les positions dérivées (Fuhrpark, Material,
      // Kraftstoff…) ne portent aucun `verteilungsregel` propre, ou portent
      // « pro_kopf_tag » en dur — le réglage « Pauschal auf alle Baustellen
      // (nach Umsatz) » du Kosten-Inventar ne les atteignait donc JAMAIS.
      // Le panneau du Wortlaut (n°26/27) affichait un choix qui ne changeait
      // rien : un chantier de 20 jours à 10 000 € et un de 5 jours à 40 000 €
      // se partageaient une panne au prorata des JOURS, jamais du chiffre.
      const w = wirkungFuer(kp, modell);
      if (w === "pauschal_umsatz") pauschalUmsatzCt += betragCt;
      else if (w === "pauschal_schichten") pauschalSchichtenCt += betragCt;
      else if (w === "pauschal_gleich") pauschalGleichCt += betragCt;
      else pauschalTageCt += betragCt;
      // 02.09.2026, agents — « La trace de la clé employée ment : elle annonce
      // pro_kopf_tag ». Une position réglée « aufteilen » qui arrive ICI n'a pas
      // de ventilation exploitable (aucune Baustelle nommée) : elle retombe dans
      // le pool des Einsatztage, mais la LIGNE de trace doit nommer le réglage
      // que l'humain a choisi — sinon il relit une clé que personne n'a posée et
      // croit son réglage appliqué. Le pool réellement servi reste lisible dans
      // `pauschal.proKopfTag`.
      pauschalItems.push({ id: kp.id, betrag: eur2(betragCt), label: kostenPositionLabel(kp), posten: defizitPosten(kp.kategorie, kp.kategorieFrei),
        schluessel: w === "pauschal_umsatz" ? "umsatzanteil"
          : w === "pauschal_schichten" ? "schichtenanteil"
            : w === "pauschal_gleich" ? "gleichverteilung"
              : w === "aufteilen" ? "aufteilen" : "pro_kopf_tag" });
      continue;
    }
    const key = clean(eff.baustelle) || "—";
    if (!bs.has(key)) {
      bs.set(key, {
        baustelle: key, kunde: "", anr: "",
        lohnCt: 0, kraftstoffCt: 0, materialCt: 0, sonstigeCt: 0, pauschalCt: 0,
        unterkunftCt: 0,
        erloesCt: 0, anzahl: 0, tage: 0, _tage: new Set(),
      });
    }
    // Catégorie « Material » → colonne Material de la rentabilité (Wortlaut 19.07),
    // « Kraftstoff » → colonne Kraftstoff (n°247) ; le reste → « Sonstige ».
    // Et, en même temps, le POSTE du cahier (S59) : `unterkunft` garde son
    // sous-total, tout le reste de « Sonstige » se lit sous Kfz.
    bucheKostenPosition(bs.get(key), kp.kategorie, betragCt, kp);
  }
  // pauschalCt : total (compat) ; détail par clé pour la répartition.
  return { pauschalCt: pauschalTageCt + pauschalUmsatzCt + pauschalSchichtenCt + pauschalGleichCt,
    pauschalTageCt, pauschalUmsatzCt, pauschalSchichtenCt, pauschalGleichCt,
    pauschalItems, gemein, nichtUmgelegtCt, offenCt, satzJe };
}

/** A6 (23.12.2026) : die Quelle in Worten, nie der Schlüssel aus dem Code (« [material_ausgabe] »). */
export const KOSTEN_QUELLE_WORT = { material_ausgabe: "Material-Ausgabe", material_defekt: "Material-Defekt", material_miete: "Mietmaterial", material_verlust: "Material-Verlust", material_verlust_nachtraeglich: "Material-Verlust, später festgestellt", material_repariert: "Material repariert",
  kraftstoff_anfrage: "Kraftstoff-Anfrage", kraftstoff_belegdifferenz: "Belegdifferenz Kraftstoff", kraftstoff_postfach: "Kraftstoff-Postfach", kraftstoff_rueckzahlung: "Kraftstoff-Rückzahlung",
  material_lohnabzug: "Material, vom Lohn einbehalten", fuhrpark_ereignis: "Fuhrpark-Ereignis", fuhrpark_kosten: "Fuhrpark-Kosten", fuhrpark_versicherung: "Kfz-Versicherung", unterkunft: "Unterkunft", unterkunft_kaution: "Kaution einbehalten", schulung: "Schulung", finanzen_ausgabe: "Finanzen, Ausgaben" };
export const kostenQuelleWort = (q) => { const k = clean(q); return KOSTEN_QUELLE_WORT[k] || (/^[a-z]+(?:_[a-z]+)*$/.test(k) ? k.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("-") : k); };   // S2 : une quelle inconnue se lit aussi en mots
export function kostenPositionLabel(kp) {
  if (!kp) return "—";
  // Regel 4 : une position DÉRIVÉE dit d'où elle vient — sa source fait
  // partie de son nom dans la file de validation.
  const quelle = kp.abgeleitet && clean(kp.quelle) ? ` [${kostenQuelleWort(kp.quelle)}]` : "";
  if (kp.bezeichnung) return clean(kp.bezeichnung) + quelle;
  if (kp.kategorie === "frei") return (clean(kp.kategorieFrei) || "Freie Kategorie") + quelle;
  return (kp.kategorie || "Kosten") + quelle;
}

// ============================================================
//  4) Rentabilität je Baustelle — automatique (Wortlaut §20)
//     + Pauschal-Umlage carburant/Besonderheiten (Wortlaut §64) :
//     part pauschal redistribuée pro_kopf_tag, TRAÇABLE (« davon
//     Pauschal-Umlage »).
// ============================================================

/** Verteilungsschlüssel pro_kopf_tag : la part de chaque Baustelle dans
 *  le pauschal = ses Einsatz-Tage / total des Einsatz-Tage (repli :
 *  parts égales si aucune activité mesurée). */
// ============================================================
//  12.08 · DÉFAUT n°86 — LE REPLI « PARTS ÉGALES » DÉVERSAIT TOUT
//  SUR UN CHANTIER QUI NE PORTAIT RIEN.
//
//  Mesuré en production, vue **Tag du 12.08.26**. Aucun Einsatz ce jour-là ;
//  une seule ligne au tableau — FINALTEST-BAU-007, dont l'unique Schicht est
//  **stornierte**. Elle encaissait **3 570,24 €** de frais généraux, seule.
//
//      gesamtTage = 0  →  repli 1/n  →  n = 1  →  100 %
//
//  Le repli était une décision consciente (« le coût existe et doit atterrir
//  quelque part »), et son banc le disait. Mais il contredisait deux règles
//  déjà écrites dix lignes plus bas :
//    · n°76 — « un chantier à part nulle reste à zéro, toujours » ;
//    · le résidu — « personne ne porte de part : le pool ne se répartit sur
//      personne ; `pauschal.gesamt` continue de dire ce qui n'a pas trouvé
//      preneur ».
//
//  Les deux préoccupations sont vraies et NE S'OPPOSENT PAS : un montant peut
//  rester visible sans être imputé à un innocent. Ne pas le faire disparaître
//  n'oblige pas à le mettre sur le dos du seul chantier présent — surtout
//  celui qui n'a pas travaillé.
//
//  ——— 12.08, DÉCISION DE PROPRIETAIRE ———
//  « pas forcément en parts égales, mais divisés PROPORTIONNELLEMENT ».
//
//  Ma première correction ne répartissait plus rien dès que les Einsatztage
//  manquaient. C'était rendre l'exception trop large : une période peut n'avoir
//  aucun jour comptant et porter quand même de quoi mesurer une part — des
//  Schichten, un Erlös, des coûts déjà portés.
//
//  La règle devient donc : **toujours au prorata, jamais en parts égales.** La
//  clé demandée d'abord ; si sa base vaut zéro, la suivante qui existe
//  réellement. Et seulement si TOUTES les bases sont nulles — donc quand aucune
//  ligne ne porte quoi que ce soit — le montant reste non réparti, annoncé.
//
//  Une répartition égale donnerait la même charge à qui travaille et à qui ne
//  travaille pas : ce n'est pas une clé, c'est un partage arbitraire.
//
//  `gleichverteilung` garde son sens littéral — « également sur TOUTES les
//  Baustellen » est ce que l'utilisateur a explicitement demandé pour ce
//  coût-là, et lui seul.
// ============================================================

/** Une ligne PORTE-t-elle la charge ? Un chantier sans jour ni Schicht qui
 *  compte est un spectateur : il ne reçoit aucune part au titre de l'activité. */
export const traegtLast = (r) => !!r && ((+r.tage || 0) > 0 || (+r.anzahl || 0) > 0);

/** Les bases de proratisation, de la plus proche du travail à la plus
 *  lointaine. `direkt` = ce que la ligne porte déjà en propre. */
export const LAST_BASEN = ["tage", "anzahl", "erloes", "direkt"];
export const BASIS_WORT = { tage: "pro Kopf & Tag", anzahl: "nach Schichten",
  erloes: "nach Umsatzanteil", direkt: "nach den direkten Kosten" };

const basisWert = (r, b) => {
  if (!r) return 0;
  if (b === "tage") return (r.kopfTage != null ? +r.kopfTage : +r.tage) || 0;   // 24.12.2026 (C6, COORD) : « pro Kopf & Tag » zählt Personen je Tag
  if (b === "anzahl") return +r.anzahl || 0;
  if (b === "erloes") return Math.max(0, +r.erloesCt || 0);   // ST-02 : un Erlös négatif ne prend jamais une part négative (ni l'autre > 100 %)
  return (+r.lohnCt || 0) + (+r.kraftstoffCt || 0) + (+r.materialCt || 0) + (+r.unterkunftCt || 0) + (+r.sonstigeCt || 0);
};

/** Le Schlüssel PROPORTIONNEL : la base demandée, sinon la première suivante
 *  dont le total n'est pas nul. Retour : `{ anteil(r), basis }` — `basis` vaut
 *  `null` quand plus rien ne se mesure, et c'est le seul cas où le pool ne se
 *  répartit pas. Jamais de parts égales. */
export function anteilSchluessel(rows = [], primaer = "tage") {
  const ordre = [primaer, ...LAST_BASEN.filter((b) => b !== primaer)];
  for (const b of ordre) {
    const summe = (rows || []).reduce((s, r) => s + basisWert(r, b), 0);
    if (summe > 0) return { basis: b, anteil: (r) => basisWert(r, b) / summe };
  }
  return { basis: null, anteil: () => 0 };
}

/** Verteilungsschlüssel pro_kopf_tag (compat) — au prorata des Einsatz-Tage,
 *  et à défaut de la première base qui existe. */
export function pauschalSchluessel(rows) {
  return anteilSchluessel(rows, "tage").anteil;
}

/**
 * Rentabilité par chantier. Entrées :
 *   einsaetze + { lohnBy, fuelBy, erloes } (buildGeld),
 *   kostenPositionen (Verwaltung + eigene) + decisions (Zuordnung),
 *   besondereKostenCt (carburant Besondere Fahrten de la période, à
 *     pauschaliser) et materialJeBaustelle (optionnel).
 * Retour : { zeilen[], summe, pauschal:{ carburantCt, kostenCt, gesamtCt,
 *   items[] }, periode, ankerKey }.
 */
export function rentabilitaetJeBaustelle({
  einsaetze = [], lohnBy = {}, fuelBy = {}, erloes = {},
  // 05.09.2026 · DÉCISION 4 — `lohnTeile` (buildGeld().lohnTeileBy) déplie
  // l'euro de chaque Einsatz par Lohnart, pour que le chantier arrondisse
  // comme la paie. Absent : le total exact entre dans une ligne par mois.
  lohnTeile = {},
  kostenPositionen = [], decisions = {},
  besondereKosten = 0, materialJeBaustelle = {},
  periode = "jahr", ankerIso = new Date(), sortBy = "gewinn",
  einstellungen = null, echterKraftstoff = null,
} = {}) {
  const bs = baustellenBasis({ einsaetze, lohnBy, fuelBy, erloes, lohnTeile, periode, ankerIso, echterKraftstoff,
    echtMonate: echteKraftstoffMonate(kostenPositionen, echterKraftstoff) });   // LAUF 4 · R3

  // Material (optionnel — priced par le module Material s'il existe).
  // 02.09.2026, agents — « Le matériel d'un chantier sans Einsatz de la période
  // s'évapore sans trace » : c'était `if (bs.has(key)) …`, un `if` sans `else`.
  // Le matériel valorisé sur un chantier qui n'a aucun Einsatz comptant dans la
  // période (chantier arrêté, unique Schicht stornierte) n'atterrissait NULLE
  // PART — ni en Material, ni en pauschal, ni en « nicht umgelegt ». Dix lignes
  // plus bas, `verteileKostenPositionen` crée la ligne manquante : deux portes
  // voisines devaient se comporter pareil, et la loi du fichier (« un montant
  // écarté doit rester visible, jamais s'évaporer ») vaut ici aussi.
  for (const [name, betrag] of Object.entries(materialJeBaustelle || {})) {
    const key = clean(name) || "—";
    if (!bs.has(key)) bs.set(key, leereZeile(key));
    bs.get(key).materialCt += ct(betrag);
    tagBuchen(bs.get(key), "", ct(betrag));   // R3.4 S1 : valorisé sans date
  }

  // Base des taux (€/Einsatztag, €/Einsatz) : totaux zählende de la période.
  const basisRows = [...bs.values()];
  const basisTage = basisRows.reduce((s, r) => s + (r.tage || 0), 0);
  const basisEinsatz = basisRows.reduce((s, r) => s + (r.anzahl || 0), 0);

  // Kosten-Positionen directes → sonstige ; pauschal → 2 pools (pro_kopf_tag / umsatzanteil).
  const { pauschalTageCt, pauschalUmsatzCt, pauschalSchichtenCt, pauschalGleichCt,
    pauschalItems, gemein = [], nichtUmgelegtCt, offenCt, satzJe } =
    verteileKostenPositionen({ bs, kostenPositionen, decisions, periode, ankerIso,
      satzBasis: { einsatztag: basisTage, einsatz: basisEinsatz }, einsaetze, einstellungen, lohnBy });

  const carburantPauschalCt = ct(besondereKosten);
  const kostenPauschalCt = pauschalTageCt + pauschalUmsatzCt + pauschalSchichtenCt + pauschalGleichCt;
  const tagePoolCt = pauschalTageCt + carburantPauschalCt; // pro_kopf_tag + carburant Besondere
  const umsatzPoolCt = pauschalUmsatzCt;                   // umsatzanteil
  const schichtenPoolCt = pauschalSchichtenCt;             // §D : nach Schichten
  const gleichPoolCt = pauschalGleichCt;                   // §D : gleichmäßig
  const pauschalGesamtCt = tagePoolCt + umsatzPoolCt + schichtenPoolCt + gleichPoolCt;

  let rows = [...bs.values()];
  // n°86 (décision du 12.08) : chaque pool suit SA clé, au prorata — et à
  // défaut la première base qui existe réellement. `basis` dit laquelle a
  // servi, pour que le bandeau ne prétende pas avoir appliqué une clé morte.
  const sTage = anteilSchluessel(rows, "tage");
  const sUmsatz = anteilSchluessel(rows, "erloes");
  const sSchichten = anteilSchluessel(rows, "anzahl");

  // ============================================================
  //  Répartition traçable : pool pro_kopf_tag par Einsatz-Tage, pool
  //  umsatzanteil par part d'Erlös (repli parts égales).
  //
  //  11.08 · DÉFAUT n°76 — LE RÉSIDU TOMBAIT SUR LA DERNIÈRE LIGNE, MÊME
  //  QUAND ELLE N'AVAIT AUCUNE PART.
  //
  //  Mesuré à l'écran, Rentabilität 2026 : cinq chantiers à 3348,28 € pour un
  //  pool de 16741,38 € — et FINALTEST-BAU-007, qui n'a AUCUN jour comptant
  //  (sa seule Schicht est stornierte), affichait **−0,02 €**.
  //
  //      5 × 3348,28 = 16 741,40     pool = 16 741,38     résidu = −0,02
  //
  //  L'ancien code écrivait `si dernière ligne → pool − déjà réparti`. Deux
  //  fautes en une :
  //    · un chantier SANS part recevait quand même quelque chose ;
  //    · et ce quelque chose pouvait être NÉGATIF — une charge négative
  //      améliore le résultat d'un chantier sans que rien ne l'explique.
  //
  //  Le résidu d'arrondi est réel et doit aller quelque part : la somme des
  //  parts doit valoir le pool au centime. Mais il appartient à celui qui
  //  PORTE la charge — on le donne à la plus grosse part, jamais à un
  //  spectateur. Un chantier à part nulle reste à zéro, toujours.
  // ============================================================
  // n°86 : chaque part est un PRORATA. Plus aucune part égale — sauf
  // `gleichverteilung`, dont c'est justement le nom.
  let verteiltCt = 0;
  // S191-6 : « active » = le chantier a tourné dans la période. C'est la même
  // mesure que les trois autres clés emploient (`tage`, `anzahl`) — un
  // chantier qui n'apparaît que par un coût n'a ni l'une ni l'autre.
  const istAktiv = (r) => (+r.tage || 0) > 0 || (+r.anzahl || 0) > 0;
  const aktivRows = rows.filter(istAktiv);
  rows.forEach((r) => {
    const tagePart = Math.round(tagePoolCt * sTage.anteil(r));
    const umsatzPart = Math.round(umsatzPoolCt * sUmsatz.anteil(r));
    const schichtenPart = Math.round(schichtenPoolCt * sSchichten.anteil(r));
    // ============================================================
    //  BUGS-947 · S191-6 — LA PART ÉGALE ALLAIT AUSSI AUX SPECTATEURS.
    //
    //  `rows` ne contient pas que les chantiers qui ont tourné : la boucle du
    //  matériel ci-dessus et `verteileKostenPositionen` y CRÉENT une ligne
    //  pour un chantier qui n'existe dans la période que par un coût direct
    //  ou par une part de Pauschale (chantier arrêté, Schicht stornierte).
    //  Un tel chantier n'a ni jour ni Einsatz — donc aucune part de `tage`,
    //  `umsatz` ni `schichten` — et il recevait pourtant une part ÉGALE
    //  pleine, prise aux chantiers qui ont vraiment travaillé.
    //
    //  Le commentaire d'au-dessus porte déjà la règle, mot pour mot : « Un
    //  chantier à part nulle reste à zéro, toujours », et « on le donne à
    //  celui qui PORTE la charge, jamais à un spectateur ». `gleichPart`
    //  était la seule des quatre à ne pas la suivre.
    //
    //  Le diviseur devient donc le nombre de lignes ACTIVES. Aucune active :
    //  le pool égal ne se répartit sur personne, et `pauschal.gesamt`
    //  continue de dire ce qui n'a pas trouvé preneur (même règle que le
    //  résidu, dix lignes plus bas).
    // ============================================================
    const gleichPart = aktivRows.length && istAktiv(r)
      ? Math.round(gleichPoolCt / aktivRows.length) : 0;
    r.pauschalCt = tagePart + umsatzPart + schichtenPart + gleichPart;
    verteiltCt += r.pauschalCt;
  });
  // Le résidu va à la plus grosse part — celle qui supporte déjà le plus, donc
  // celle chez qui un centime de plus ou de moins ne renverse aucune lecture.
  const restCt = pauschalGesamtCt - verteiltCt;
  if (restCt !== 0 && rows.length) {
    let ziel = null;
    for (const r of rows) if (r.pauschalCt && (!ziel || Math.abs(r.pauschalCt) > Math.abs(ziel.pauschalCt))) ziel = r;   // 25.12.2026 : auch zurückgekommenes Geld (negativ) verliert keinen Cent
    // Personne ne porte de part : le pool ne se répartit sur personne. On ne
    // l'invente pas sur un chantier au hasard — `pauschal.gesamt` continue de
    // dire ce qui n'a pas trouvé preneur.
    if (ziel) { ziel.pauschalCt += restCt; verteiltCt += restCt; }
  }
  if (!rows.length) verteiltCt = 0;

  const fertig = rows.map((r) => {
    // R3.4 S1 : la Pauschal-Umlage de la ligne se range sur SES jours de
    // travail (la clé qui l'a fait naître), au centime ; sans jour : "".
    const tagGew = new Map();
    for (const t of (r._tagDatum || new Map()).values()) tagGew.set(t, (tagGew.get(t) || 0) + 1);
    const gTage = [...tagGew.keys()], gSumme = gTage.reduce((x, t) => x + tagGew.get(t), 0);
    if (r.pauschalCt && gSumme > 0)
      groessteResteCt(gTage.map((t) => r.pauschalCt / 100 * tagGew.get(t) / gSumme))
        .forEach((c, i) => tagBuchen(r, gTage[i], c));
    else tagBuchen(r, "", r.pauschalCt);
    const kostenCt = r.lohnCt + r.kraftstoffCt + r.materialCt + (r.unterkunftCt || 0) + r.sonstigeCt + r.pauschalCt;
    const gewinnCt = r.erloesCt - kostenCt;
    // S59 — les CINQ POSTES du cahier, à côté des cinq colonnes de la
    // Rentabilität. `unterkunftCt` est la colonne du logement (R3.4 S2, sortie
    // de « Sonstige ») ; Kfz porte le PARC seul, et
    // la Pauschal-Umlage est son propre poste (27.10). Somme des postes = `kosten`, exacte.
    const unterkunftCt = r.unterkunftCt || 0;
    // LNS-007 : le PARC d'un côté ; de l'autre, ce qui reste de « Sonstige »
    // sous son propre nom. 27.10.2026 · DÉCISION DE PROPRIETAIRE « sépare le Kfz » :
    // la Pauschal-Umlage (forfaits répartis, de toute catégorie) ne se lit plus « Kfz ».
    const kfzCt = r.kfzCt || 0;
    const sonstigeRestCt = r.sonstigeCt - (r.kfzCt || 0);   // R3.4 S2 : l'Unterkunft n'est plus dans `sonstigeCt`
    return {
      baustelle: r.baustelle, kunde: r.kunde, anr: r.anr,
      lohn: eur2(r.lohnCt), ...(r.lohnFreiCt ? { lohnFrei: eur2(r.lohnFreiCt) } : {}), kraftstoff: eur2(r.kraftstoffCt), ...(r.kraftstoffOffen ? { kraftstoffOffen: r.kraftstoffOffen } : {}), ...(lohnSchalterAn(RENTABILITAET_WIE_PAIE) ? { lohnVma: eur2(r.lohnVmaCt || 0) } : {}),   // audit-1111 ⑩ : le Lohn de la Rentabilität INCLUT le VMA versé — l'écran le dit
      material: eur2(r.materialCt), sonstige: eur2(r.sonstigeCt),
      pauschalUmlage: eur2(r.pauschalCt),
      unterkunft: eur2(unterkunftCt), kfz: eur2(kfzCt),
      sonstigeRest: eur2(sonstigeRestCt),
      // LNS-007 : ce que le poste doit pouvoir NOMMER. Trié par poids, sans
      // un nom d'homme ni une bezeichnung — la catégorie et son euro.
      kategorien: [...(r._katCt || new Map())].map(([schluessel, ctBetrag]) => {
        const [kategorie, frei = null] = String(schluessel).split("\u0000");
        return { kategorie, label: frei || KAT_LABEL[kategorie] || kategorie,
          posten: defizitPosten(kategorie, frei), betrag: eur2(ctBetrag) };
      }).sort((a, b) => b.betrag - a.betrag || a.kategorie.localeCompare(b.kategorie)),
      // R3.4 S4 : les positions derrière les colonnes directes (Unterkunft,
      // Sonstige, Kraftstoff réel, Material saisi) — `spalte` dit laquelle.
      herkunft: (r._herkunft || []).slice(),
      // R3.4 S1 : chaque centime de `kosten` sous son jour ("" = sans jour).
      kostenJeTag: Object.fromEntries([...(r._tagCt || new Map())]
        .filter(([, c]) => c).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([t, c]) => [t, eur2(c)])),
      kosten: eur2(kostenCt), erloes: eur2(r.erloesCt),
      gewinn: eur2(gewinnCt),
      marge: r.erloesCt > 0 ? Math.round((gewinnCt / r.erloesCt) * 1000) / 10 : null,
      // Test final 10.08 · S-116 / S-120 — DEUX VERDICTS SUR LE MÊME FAIT.
      //
      // `baustellenStatus` dit « unvollstaendig » dès que la marge n'est pas
      // calculable : on ne condamne pas un chantier parce que personne n'a
      // encore saisi sa facture. Mais `defizit` testait `gewinnCt < 0`, sans
      // regarder si la recette MANQUE ou vaut vraiment zéro — et ce booléen-là
      // nourrit le compteur « Baustellen im Minus », l'alarme, et le
      // Zahlen-Cockpit de la direction.
      //
      // Mesuré dans l'app : sept Baustellen toutes « UNVOLLSTÄNDIG » sur
      // l'écran Rentabilität (🔴 0), et au même instant le cockpit de la GF
      // annonçait « Baustellen −: 3 » et son Morgen-Digest « 📉 3 Baustelle(n)
      // im Minus ». La direction partait chercher un déficit là où il n'y avait
      // qu'une facture non rattachée.
      //
      // Un chantier sans AUCUNE recette enregistrée n'est pas déficitaire :
      // il est incomplet. Dès qu'un euro d'Erlös existe, le verdict redevient
      // arithmétique et un vrai déficit reste un vrai déficit.
      defizit: r.erloesCt > 0 && gewinnCt < 0,
      // …et ce qui attend une facture se compte à part, sous son vrai nom.
      erloesFehlt: r.erloesCt === 0 && kostenCt > 0,
      anzahl: r.anzahl, tage: r.tage, personen: r._personen ? r._personen.size : 0, kleineGruppe: istKleineGruppe(r._personen ? r._personen.size : 0, r.lohnCt),
      _ct: { lohn: r.lohnCt, kraftstoff: r.kraftstoffCt, material: r.materialCt,
        sonstige: r.sonstigeCt, pauschal: r.pauschalCt, kosten: kostenCt,
        unterkunft: unterkunftCt, kfz: kfzCt, sonstigeRest: sonstigeRestCt,
        erloes: r.erloesCt, gewinn: gewinnCt },
    };
  });

  const zeilen = sortiereRentabilitaet(fertig, sortBy);

  const summe = zeilen.reduce((s, r) => ({
    lohn: s.lohn + r._ct.lohn, kraftstoff: s.kraftstoff + r._ct.kraftstoff,
    material: s.material + r._ct.material, sonstige: s.sonstige + r._ct.sonstige,
    pauschalUmlage: s.pauschalUmlage + r._ct.pauschal, kosten: s.kosten + r._ct.kosten,
    unterkunft: s.unterkunft + r._ct.unterkunft, kfz: s.kfz + r._ct.kfz,
    sonstigeRest: s.sonstigeRest + r._ct.sonstigeRest,
    erloes: s.erloes + r._ct.erloes, gewinn: s.gewinn + r._ct.gewinn,
  }), { lohn: 0, kraftstoff: 0, material: 0, sonstige: 0, pauschalUmlage: 0, kosten: 0,
    unterkunft: 0, kfz: 0, sonstigeRest: 0, erloes: 0, gewinn: 0 });

  return {
    zeilen,
    summe: {
      lohn: eur2(summe.lohn), kraftstoff: eur2(summe.kraftstoff),
      material: eur2(summe.material), sonstige: eur2(summe.sonstige),
      pauschalUmlage: eur2(summe.pauschalUmlage), kosten: eur2(summe.kosten),
      unterkunft: eur2(summe.unterkunft), kfz: eur2(summe.kfz),
      sonstigeRest: eur2(summe.sonstigeRest),
      erloes: eur2(summe.erloes), gewinn: eur2(summe.gewinn),
      marge: summe.erloes > 0 ? Math.round((summe.gewinn / summe.erloes) * 1000) / 10 : null,
      anzahlBaustellen: zeilen.length,
      defizitaer: zeilen.filter((r) => r.defizit).length,
      // n°46 : ce qui attend sa facture ne se compte plus comme une perte —
      // mais il se compte, et sous son nom. Un chiffre écarté qui disparaît
      // serait le défaut inverse.
      erloesFehlt: zeilen.filter((r) => r.erloesFehlt).length,
    },
    pauschal: {
      carburant: eur2(carburantPauschalCt),
      kosten: eur2(kostenPauschalCt),
      proKopfTag: eur2(pauschalTageCt),
      umsatzanteil: eur2(pauschalUmsatzCt),
      schichtenanteil: eur2(pauschalSchichtenCt),
      gleichverteilung: eur2(pauschalGleichCt),
      gesamt: eur2(pauschalGesamtCt),
      verteilt: eur2(verteiltCt),
      // Regeln 2/8 : ce qui n'est PAS réparti reste un chiffre VISIBLE du
      // résultat — écarté (Gemeinkosten) ou en attente (nicht zugeordnet).
      nichtUmgelegt: eur2(nichtUmgelegtCt),
      nichtZugeordnet: eur2(offenCt),
      items: pauschalItems, ...(gemein.length ? { gemein } : {}),   // Z2 25.12. : jede Position der Gemeinkosten, für die offene Zahl
      // n°86 : « auf N Baustellen verteilt » compte celles qui reçoivent
      // VRAIMENT une part. Écrire « auf 1 verteilt » puis « nicht verteilt »
      // dans la même phrase, c'était se contredire en dix mots.
      anzahlBaustellen: zeilen.filter((z) => (z.pauschalUmlage || 0) > 0).length,
      // La base RÉELLEMENT employée par chaque pool — `null` quand plus rien ne
      // se mesure. Le bandeau nomme la clé appliquée, pas celle qu'on visait.
      basen: { tage: sTage.basis, umsatz: sUmsatz.basis, schichten: sSchichten.basis },
    },
    periode, ankerKey: periodenKey(ankerIso, periode),
    // R3.3 : le tri voyage avec le résultat — `mitLohnkosten` change les
    // Gewinne après coup et doit pouvoir retrier.
    sortBy,
    // n°85 : la base des taux (€/Einsatztag, €/Einsatz) sort du moteur, pour
    // que l'inventaire vaille ses positions comme lui — et pas à zéro.
    basis: { einsatztag: basisTage, einsatz: basisEinsatz, jeSatz: satzJe || {} },   // ST-06 : jeSatz = base bornée d'un taux entamé
  };
}

// K20.7 (Cockpit-Test K4) : « kunde » kommt HINTEN dazu — die Proben lesen
// die Sortier-Optionen nach ihrem Rang.
export const SORT_FELDER = ["gewinn", "erloes", "kosten", "marge", "name", "kunde"];
export function sortiereRentabilitaet(zeilen, sortBy = "gewinn") {
  const arr = [...(zeilen || [])];
  switch (sortBy) {
    case "erloes": return arr.sort((a, b) => b.erloes - a.erloes);
    case "kosten": return arr.sort((a, b) => b.kosten - a.kosten);
    case "marge":  return arr.sort((a, b) => (a.marge ?? 999) - (b.marge ?? 999));
    case "name":   return arr.sort((a, b) => String(a.baustelle).localeCompare(String(b.baustelle), "de"));
    case "kunde":  return arr.sort((a, b) => kundeVergleich(kundeSchluessel(a), kundeSchluessel(b))
      || String(a.baustelle).localeCompare(String(b.baustelle), "de"));
    case "gewinn":
    default:       return arr.sort((a, b) => a.gewinn - b.gewinn); // déficit d'abord
  }
}

// ============================================================
//  K20.7 (Cockpit-Test K4) — AUSWERTUNG NACH KUNDE.
//
//  Die Beschreibung verspricht « nach Kunde ausgewertet » ; der Kunde stand
//  nur als Spalte. `rentabilitaetJeKunde` fasst die BESTEHENDEN Zeilen von
//  `rentabilitaetJeBaustelle` je Kunde zusammen — keine neue Datenquelle,
//  dieselben Kennzahlen, auf den Cent (Summe in Cent, wie der Motor).
//  Zeilen ohne Kunde (leer, nur Leerzeichen, ohne Feld) bilden die Gruppe
//  « ohne Kunde ». `kunde` filtert (null = alle, "" = « ohne Kunde »),
//  `sortBy` sortiert wie die Baustellen ; « name »/« kunde » = alphabetisch,
//  « ohne Kunde » zuletzt. Reine Funktion.
// ============================================================
export const OHNE_KUNDE = "ohne Kunde";
export const kundeSchluessel = (r) => String((r && r.kunde) || "").trim();
function kundeVergleich(a, b) {
  if (!a !== !b) return a ? -1 : 1;   // « ohne Kunde » zuletzt
  return a.localeCompare(b, "de");
}
export const KUNDE_KENNZAHLEN = ["erloes", "lohn", "kraftstoff", "material", "unterkunft",
  "sonstige", "pauschalUmlage", "kfz", "sonstigeRest", "kosten", "gewinn"];
export function rentabilitaetJeKunde(zeilen = [], { kunde = null, sortBy = "gewinn" } = {}) {
  const map = new Map();
  for (const r of zeilen || []) {
    const key = kundeSchluessel(r);
    let g = map.get(key);
    if (!g) {
      g = { kunde: key, label: key || OHNE_KUNDE, ohneKunde: !key, baustellen: [],
        defizitaer: 0, erloesFehlt: 0, _ct: Object.fromEntries(KUNDE_KENNZAHLEN.map((f) => [f, 0])) };
      map.set(key, g);
    }
    g.baustellen.push(r.baustelle);
    for (const f of KUNDE_KENNZAHLEN) g._ct[f] += ct(r[f]);
    if (r.defizit) g.defizitaer += 1;
    if (r.erloesFehlt) g.erloesFehlt += 1;
  }
  const alle = [...map.values()].sort((a, b) => kundeVergleich(a.kunde, b.kunde)).map((g) => ({
    kunde: g.kunde, label: g.label, ohneKunde: g.ohneKunde,
    baustellen: g.baustellen, anzahlBaustellen: g.baustellen.length,
    defizitaer: g.defizitaer, erloesFehlt: g.erloesFehlt,
    ...Object.fromEntries(KUNDE_KENNZAHLEN.map((f) => [f, eur2(g._ct[f])])),
    marge: g._ct.erloes > 0 ? Math.round((g._ct.gewinn / g._ct.erloes) * 1000) / 10 : null,
  }));
  const kunden = alle.map((g) => ({ kunde: g.kunde, label: g.label, ohneKunde: g.ohneKunde }));
  const gefiltert = kunde == null ? alle : alle.filter((g) => g.kunde === String(kunde).trim());
  const gruppen = (sortBy === "name" || sortBy === "kunde") ? gefiltert : sortiereRentabilitaet(gefiltert, sortBy);
  return { gruppen, kunden, sortBy };
}

// ============================================================
//  5) Défizit-Analyse — mesures + chiffres (Wortlaut §20 : « un
//     ensemble de mesures et de chiffres qui lui permete de treffen
//     cet entscheidung »). Décomposition par poste, comparaison aux
//     médianes par Kunde/Typ, leviers chiffrés.
// ============================================================
export function median(werte) {
  const a = (werte || []).map(Number).filter((x) => !isNaN(x)).sort((x, y) => x - y);
  if (!a.length) return 0;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

// S59 (05.09.2026) — les cinq postes du cahier, dans l'ordre du terrain :
// « Lohn 3 640,00 € · Unterkunft 800,00 € · Kraftstoff 214,20 € ·
//   Material 62,00 € · Kfz 664,00 € ». Leur somme EST `row.kosten` : rien ne
// se perd entre la Rentabilität et la Defizit-Analyse, seuls les mots changent.
// BEFUND LNS-007 (05.09, décision de Proprietaire) : les cinq du cahier, PLUS
// « Sonstige » — le poste qui porte ce qui n'est ni parc, ni logement, ni
// carburant, ni matériel, et que « Kfz » avalait en silence. `feld` nomme la
// colonne de la ligne quand elle ne porte pas le nom du poste : `sonstige` est
// déjà pris par la colonne de la Rentabilität (qui, elle, ne bouge pas).
export const POSTEN = [
  { key: "lohn", label: "Lohn" },
  { key: "unterkunft", label: "Unterkunft" },
  { key: "kraftstoff", label: "Kraftstoff" },
  { key: "material", label: "Material" },
  { key: "kfz", label: "Kfz" }, { key: "pauschal", label: "Pauschal-Umlage", feld: "pauschalUmlage" },   // 27.10.2026 : « sépare le Kfz »
  { key: "sonstige", label: "Sonstige", feld: "sonstigeRest" },
];

/**
 * Analyse d'un chantier déficitaire (ou de n'importe quelle Baustelle).
 * `row` = ligne de rentabilitaetJeBaustelle ; `alle` = toutes les lignes.
 * Retour : {
 *   defizit, fehlbetrag, posten[] (part + Δ médiane du même Kunde),
 *   vergleichsbasis (n chantiers comparés),
 *   massnahmen[] { text, betrag, hebel } (leviers chiffrés triés),
 * }.
 */
// ============================================================
//  12.08 · DÉFAUT n°88 — LE CSV SORTAIT DES NOMBRES QU'EXCEL NE SAVAIT
//  PAS LIRE.
//
//  Contenu mesuré, tel que l'app le produisait (bouton CSV, vue Jahr 2026) :
//
//      Baustelle;Kunde;Erloes;…;Kosten;Gewinn;Marge%
//      FINALTEST-BAU-001;;900;0;0;120;0.42;3348.28;3468.7;-2568.7;-285.4
//
//  Trois fautes, dans un fichier dont le seul but est d'être ouvert ailleurs :
//
//   1. **Décimales au point** dans un fichier séparé par `;`. En locale
//      allemande — celle de l'app, de ses clients et de son Excel — « 3348.28 »
//      n'est pas un nombre : c'est du texte. Une colonne de comptabilité qui
//      ne s'additionne pas.
//   2. **Pas de BOM UTF-8.** Un chantier qui s'appelle Saarbrücken sortait
//      cassé. `src/lib/export/datev.js` met ce BOM depuis toujours — le même
//      module exportait donc deux formats différents.
//   3. **Aucun échappement.** Un nom contenant `;` ou `"` décalait toutes les
//      colonnes suivantes, en silence.
//
//  Et la ligne **Summe**, présente à l'écran, manquait au fichier : on ne
//  pouvait pas vérifier l'export contre ce qu'on venait de lire.
// ============================================================

/** Un champ CSV allemand : virgule décimale, guillemets si nécessaire.
 *
 *  02.09.2026, agents — « Le CSV du Bericht laisse passer une formule de
 *  tableur ». Le n°88 a rendu ce fichier LISIBLE par Excel ; il l'a aussi laissé
 *  EXÉCUTABLE : un chantier ou un client dont le nom commence par `=`, `+`, `-`
 *  ou `@` sort tel quel et devient une formule à l'ouverture. Le Bericht est
 *  justement le fichier « dont le seul but est d'être ouvert ailleurs ». Une
 *  apostrophe de tête neutralise la formule et le tableur ne l'affiche pas — le
 *  nom reste lisible, il ne calcule plus. Les nombres passent par la branche
 *  au-dessus : un montant négatif garde son signe. */
const FORMEL_START = /^[=+\-@\t\r]/;
export function csvFeld(v) {
  if (v == null || v === "") return "";
  if (typeof v === "number") return v.toFixed(2).replace(".", ",");
  const roh = String(v);
  const s = FORMEL_START.test(roh) ? "'" + roh : roh;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const CSV_LOHN_SEAUE = new Set(["mindest", "kategorien", "buero", "azk"]);   // B-13 Folge r363.6 : + AZK-Abbau bezahlt
const CSV_SEAU_WORT = {
  kategorien: "Bezahlte Abwesenheiten (ohne Baustelle)", mindest: "Mindestlohn-Aufstockung (ohne Baustelle)",
  buero: "Büro-Lohn (ohne Baustelle)", gemeinkosten: "Gemeinkosten / Leerstand (ohne Baustelle)",
  offen: "Nicht zugeordnet / ohne aktive Baustelle", azk: "AZK-Geld (abgeschlossene Monate, Grundlohn, ohne Baustelle)",
};
/** R3.3 — les seaux « ohne Baustelle » comme LIGNES d'export, aux colonnes de
 *  la Rentabilität : la Summe les contient, les lignes doivent les porter
 *  (CSV, PDF et Excel lisent ce même helper). */
/** A6 (23.12.2026) — « Sonstige » der Summe samt Gemeinkosten ohne Baustelle : die Spalten der Summe ergeben ihre Kosten. */
export const sonstigeMitSeauen = (summe) => eur2(rundCt(+((summe || {}).sonstige) || 0) + seauExportZeilen({ summe }).reduce((s, z) => s + rundCt(z.sonstige), 0));
const rundCt = (x) => Math.round((+x || 0) * 100);
export function seauExportZeilen(res) {
  return ((res && res.summe && res.summe.seaue) || []).map((x) => {
    const b = +x.betrag || 0;
    return { baustelle: CSV_SEAU_WORT[x.art] || x.art, art: x.art, erloes: 0,
      lohn: CSV_LOHN_SEAUE.has(x.art) ? b : 0, kraftstoff: 0, material: 0, unterkunft: 0, sonstige: CSV_LOHN_SEAUE.has(x.art) ? 0 : b,   // A6 (23.12.) : Gemeinkosten standen nur in « Kosten », die Spalten ergaben die Summe nicht
      pauschalUmlage: 0, kosten: b, gewinn: -b, marge: null };
  });
}
export const LOHN_UNBEKANNT_EXPORT_SCHALTER = "statistik.lohn_unbekannt_export"; export function lohnUnbekanntExportAn() { try { return statSchalterAn(LOHN_UNBEKANNT_EXPORT_SCHALTER); } catch { return false; } } export function rentabilitaetExportSicht(res, { lohnUnbekannt = false, ohneSatz = 0 } = {}) { if (!res || !lohnUnbekanntExportAn()) return { res, hinweis: null, lohnUnbekannt: false }; const leer = { lohn: null, kosten: null, gewinn: null, marge: null, lohnUnbekannt: true }; const betroffen = (res.zeilen || []).filter((z) => z && (lohnUnbekannt || z.lohnFehlt)); const zeilen = (res.zeilen || []).map((z) => (z && (lohnUnbekannt || z.lohnFehlt) ? { ...z, ...leer } : z)); const summe = betroffen.length && res.summe ? { ...res.summe, ...leer } : res.summe; const teile = []; if (lohnUnbekannt) teile.push("Lohn unbekannt: Für diesen Zeitraum liegen keine Lohnkosten vor. Lohn, Kosten, Gewinn und Marge bleiben leer — ohne Lohn wären Gewinn und Marge zu hoch."); else if (betroffen.length) teile.push(`Lohn unbekannt für ${betroffen.length} Baustelle(n): ${betroffen.map((z) => z.baustelle).join(", ")}. Dort und in der Summe bleiben Lohn, Kosten, Gewinn und Marge leer.`); if (!lohnUnbekannt && +ohneSatz > 0) teile.push(`${+ohneSatz} Mitarbeiter ohne Lohnsatz: Ihre Stunden zählen mit 0 € — Lohn und Kosten sind zu niedrig, Gewinn und Marge zu hoch.`); return { res: { ...res, zeilen, summe }, hinweis: teile.length ? teile.join(" ") : null, lohnUnbekannt: betroffen.length > 0 }; }   /* GF-10 (G15, source d59681812b) : UN LOHN INCONNU N'EST PAS ZÉRO dans les fichiers — sous statistik.lohn_unbekannt_export, la vue d'export laisse vides Lohn, Kosten, Gewinn et Marge là où le Lohn manque, et dit pourquoi ; AUS : le fichier d'avant, à l'octet. Le CSV de la Rentabilité — mêmes colonnes que l'écran, total compris. */
export const OHNE_LOHN_WORT = "(ohne Lohn)"; export function rentabilitaetCsv(res, { ohneLohn = false, hinweis = null, zusatz = null } = {}) {   // mod-statistik 15 (11.11.2026) : profil sans Lohn (ni taux ni agrégat) — les en-têtes le DISENT, le fichier ne présente plus Kosten, Gewinn et Marge comme complets
  const o = zusatz || (ohneLohn ? " " + OHNE_LOHN_WORT : ""), fehlt = (r, k, v) => spalteFuerDatei(r, k, v); const kopf = ["Baustelle", "Kunde", "Erloes", ohneLohn ? "Lohn (nicht sichtbar)" : "Lohn", "Kraftstoff", "Material",
    "Unterkunft", "Sonstige", "Pauschal-Umlage", "Kosten" + o, "Gewinn mit Plan" + o, "Marge%" + o];
  const zeile = (r, name) => [name, r.kunde || "", r.erloes, r.lohnUnbekannt ? "unbekannt" : r.lohn, fehlt(r, "kraftstoff", r.kraftstoff),   // GF-10 : lohnUnbekannt ne vient que de la vue d'export (EIN)
    fehlt(r, "material", r.material), fehlt(r, "unterkunft", r.unterkunft || 0), fehlt(r, "sonstige", r.sonstige), r.pauschalUmlage, r.kosten, r.gewinn,
    r.marge == null ? "" : r.marge].map(csvFeld).join(";");
  const zeilen = (res && res.zeilen ? res.zeilen : []).map((r) => zeile(r, r.baustelle));
  // R3.3 : les seaux « ohne Baustelle » sont DANS la Summe (Kosten, et Lohn pour
  // ceux de la paie) — sans leur ligne, la colonne Kosten ne refaisait pas le total.
  const seauZeilen = seauExportZeilen(res).map((z) =>
    [z.baustelle, "", z.erloes, z.lohn, z.kraftstoff, z.material, z.unterkunft, z.sonstige, z.pauschalUmlage,
      z.kosten, z.gewinn, ""].map(csvFeld).join(";"));
  // La somme du fichier est celle de l'écran — sinon l'export ne se vérifie pas.
  const summe = res && res.summe ? [zeile({ ...res.summe, sonstige: sonstigeMitSeauen(res.summe), kunde: "" }, "Summe")] : [];
  return rentabilitaetCsvMitVma(res, [kopf.join(";"), ...zeilen, ...seauZeilen, ...summe], ohneLohn).concat(hinweis ? [["Hinweis", hinweis].map(csvFeld).join(";")] : []).join("\r\n") + "\r\n";   // GF-10 : sans hinweis (AUS), le fichier d'avant
}

export function defizitAnalyse(row, alle = []) {
  if (!row) return null;
  const vergleich = (alle || []).filter((r) =>
    r.baustelle !== row.baustelle && (!row.kunde || r.kunde === row.kunde));
  const vergleichAlle = (alle || []).filter((r) => r.baustelle !== row.baustelle);
  const basis = vergleich.length ? vergleich : vergleichAlle;

  // BEFUND LNS-007 : les catégories que la ligne porte, rangées sous leur
  // poste. Une ligne d'un appelant ancien n'en porte aucune : le poste reste
  // alors muet sur ses sources, il ne ment pas.
  const kategorien = Array.isArray(row.kategorien) ? row.kategorien : [];
  const posten = POSTEN.map((p) => {
    const feld = p.feld || p.key;
    const wert = +row[feld] || 0;
    const med = median(basis.map((r) => +r[feld] || 0));
    const anteil = row.kosten > 0 ? Math.round((wert / row.kosten) * 1000) / 10 : 0;
    return {
      key: p.key, label: p.label, wert, median: rund2(med),
      anteil, ueberMedian: rund2(wert - med),
      abweichungProz: med > 0 ? Math.round(((wert - med) / med) * 1000) / 10 : null,
      // Le chemin de retour : QUI remplit ce poste, du plus lourd au plus léger.
      quellen: kategorien.filter((k) => k && k.posten === p.key && k.betrag)
        .map((k) => ({ kategorie: k.kategorie, label: k.label, betrag: k.betrag })),
    };
  }).sort((a, b) => b.wert - a.wert);

  const massnahmen = [];
  const fehlbetrag = row.gewinn < 0 ? -row.gewinn : 0;

  // Levier 1 : aucun Erlös rapproché (Schicht ohne RE).
  if (row.erloes <= 0 && row.kosten > 0) {
    massnahmen.push({
      hebel: "erloes_fehlt",
      text: `Kein Erlös zugeordnet — Rechnung dieser Baustelle zuordnen (deckt bis ${eurStr(row.kosten)}).`,
      betrag: rund2(row.kosten),
    });
  }

  // Levier 2 : postes au-dessus de la médiane comparable (le plus fort d'abord).
  posten.filter((p) => p.ueberMedian > 0.5 && p.median > 0).forEach((p) => {
    // LNS-007 : le levier NOMME ce qui pèse le plus dans le poste. « Kfz liegt
    // 1300 % über dem Median » envoyait à la mauvaise Abteilung tant que la
    // Fremdleistung restait anonyme.
    const top = p.quellen && p.quellen[0];
    massnahmen.push({
      hebel: `posten_${p.key}`,
      text: `${p.label} liegt ${p.abweichungProz != null ? p.abweichungProz + " % " : ""}über dem Median (${eurStr(p.median)}) vergleichbarer Baustellen — Senkung um ${eurStr(p.ueberMedian)} bringt näher zum Break-even.`
        + (top ? ` ${tt("Größter Anteil")}: ${top.label} (${eurStr(top.betrag)}).` : ""),
      betrag: p.ueberMedian,
      quelle: top ? top.kategorie : null,
      quellen: p.quellen || [],
    });
  });

  // Levier 3 : Pauschal-Umlage significative (Besonderheiten/Kfz à réviser).
  if (row.pauschalUmlage > 0.5 && row.pauschalUmlage >= 0.15 * (row.kosten || 1)) {
    massnahmen.push({
      hebel: "pauschal_hoch",
      text: `Pauschal-Umlage (${eurStr(row.pauschalUmlage)}) macht ${Math.round((row.pauschalUmlage / (row.kosten || 1)) * 100)} % der Kosten aus — Besondere Fahrten prüfen/direkt zuordnen.`,
      betrag: rund2(row.pauschalUmlage),
    });
  }

  // Levier 4 : marge sous l'objectif (indicatif, si bénéficiaire mais faible).
  if (!row.defizit && row.marge != null && row.marge < 10 && row.erloes > 0) {
    massnahmen.push({
      hebel: "marge_niedrig",
      text: `Marge nur ${row.marge} % — unter der üblichen Zielmarge; Kostenposten oder Preis überprüfen.`,
      betrag: 0,
    });
  }

  massnahmen.sort((a, b) => (b.betrag || 0) - (a.betrag || 0));

  return {
    baustelle: row.baustelle,
    kunde: row.kunde,
    defizit: !!row.defizit,
    fehlbetrag: rund2(fehlbetrag),
    gewinn: row.gewinn,
    posten,
    vergleichsbasis: basis.length,
    vergleichKunde: vergleich.length > 0,
    massnahmen,
  };
}

function eurStr(x) {
  // n°482 : sixième copie de l'arrondi, trouvée en le rassemblant.
  return rund2(x).toLocaleString(activeLocale(), {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }) + " €";
}

// ============================================================
//  6) Eigene Kosten des Statistikers — validation (réutilise le
//     modèle kosten_positionen, Wortlaut : « il peut aussi les
//     einstellen manuelement … flexible »).
// ============================================================
// Konzept 07.08 §B.10 : les Fremdleistungen (sous-traitants, hôtels, taxis,
// péages, prestations techniques…) et la Verwaltung saisissable entrent au
// catalogue — le Statistiker les erfasst, la règle du modèle les répartit.
export const EIGEN_KATEGORIEN = ["steuern", "psa_kleidung", "verpflegung", "ausbildung", "leasing", "material", "fremdleistung", "verwaltung", "frei"];

// Coûts récurrents (Wortlaut 19.07) : un loyer/leasing/assurance ne se re-saisit
// plus chaque période. On développe la ligne en occurrences datées à partir de
// son datum (jusqu'à guelltigBis) pour que le filtre de période les compte.
export const RHYTHMUS = ["einmalig", "monatlich", "quartalsweise", "jaehrlich"];
export function rhythmusLabel(r) {
  return ({ einmalig: "einmalig", monatlich: "monatlich", quartalsweise: "quartalsweise", jaehrlich: "jährlich" })[r] || "einmalig";
}
// 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, Punkt 5) : sans fin
// (`guelltigBis`), on dépliait 60 occurrences depuis le datum — 60 mois
// d'avance, et un leasing commencé en 2020 s'ARRÊTAIT en silence en 2024.
// Avec `bis` (le horizon = fin de la période affichée), on déplie jusque-là,
// pas plus loin ; sans `bis`, l'ancien plafond `maxSteps` reste.
const HORIZONT_DECKEL = 1200;
export function expandRecurring(positionen, { maxSteps = 60, bis: horizont = null, jeMonat = false } = {}) {
  const out = [], verteilen = jeMonat && !!horizont && kostenVollAn();   // 24.12.2026 : Jahres- und Quartalskosten zählen je Monat (jahresKosten1224.js) ; DATEV behält die Fälligkeit
  const hz = horizont ? new Date(String(horizont).slice(0, 10) + "T23:59:59") : null;
  const mitHorizont = !!hz && !isNaN(hz.getTime());
  const schritte = mitHorizont ? HORIZONT_DECKEL : maxSteps;
  for (const kp of (positionen || [])) {
    const step = kp && kp.rhythmus === "monatlich" ? 1
      : kp && kp.rhythmus === "quartalsweise" ? 3
      : kp && kp.rhythmus === "jaehrlich" ? 12 : 0;
    if (!step || !kp.datum) { out.push(kp); continue; }
    const start = new Date(kp.datum + "T12:00:00"); // midi local → pas de décalage UTC
    if (isNaN(start.getTime())) { out.push(kp); continue; }
    const bis = kp.guelltigBis ? new Date(kp.guelltigBis + "T23:59:59") : null;
    const isoLocal = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
    // ============================================================
    //  BUGS-947 · JOSAN-V2-L01 (C-SUR) — LE 31 DÉBORDAIT SUR LE MOIS SUIVANT.
    //
    //  `new Date(an, mois + i, 31)` ne refuse pas un jour qui n'existe pas :
    //  il DÉBORDE. Un coût mensuel daté du 31 janvier donnait donc, pour
    //  i = 1, le « 31 février » — c'est-à-dire le 3 mars. Résultat, mesuré
    //  sur le calendrier : février ne portait AUCUNE occurrence, mars en
    //  portait DEUX (celle du 3 et celle du 31), et le décalage se
    //  propageait. Un loyer payé douze fois se lisait onze fois, avec un
    //  mois double et un mois vide — et c'est la marge mensuelle de deux
    //  chantiers qui changeait.
    //
    //  Le jour se PLAFONNE au dernier jour du mois visé : le 31 devient le
    //  28 (ou le 29), puis le 31 de nouveau là où le mois en a 31. La règle
    //  est celle de toute échéance mensuelle, et c'est ce que `new Date(an,
    //  mois + 1, 0)` donne sans table écrite à la main.
    // ============================================================
    if (verteilen && step > 1 && proMonatPasst(kp)) { out.push(...proMonat(kp, step, String(horizont).slice(0, 10))); continue; }
    const tagImMonat = start.getDate();
    for (let i = 0; i < schritte; i++) {
      const jahr = start.getFullYear();
      const monat = start.getMonth() + i * step;
      const letzter = new Date(jahr, monat + 1, 0, 12).getDate();
      const d = new Date(jahr, monat, Math.min(tagImMonat, letzter), 12);
      if (bis && d > bis) break;
      if (mitHorizont && d > hz) break;
      // MÊME id que la ligne source → la décision de Zuordnung s'applique à
      // chaque occurrence (decisions[kp.id]). Seul le datum change.
      out.push({ ...kp, datum: isoLocal(d), _wiederkehrend: i > 0 });
    }
  }
  return out;
}
// Taux (Satz) : un coût peut être défini comme montant fixe OU comme taux
// (€/Einsatztag, €/Einsatz) → le montant = taux × base de la période (Wortlaut 19.07).
export const EINHEIT = ["einsatztag", "einsatz"];
export function einheitLabel(e) {
  return ({ einsatztag: "€ / Einsatztag", einsatz: "€ / Einsatz" })[e] || "€ / Einsatztag";
}
/** 12.08 · DÉFAUT n°84 — DES POURCENTAGES QUI NE FONT PAS 100 ÉTAIENT
 *  NORMALISÉS EN SILENCE.
 *
 *  Le moteur écrit `totalPz = somme des % || 100` : saisir 60 + 20 répartit
 *  donc la TOTALITÉ du coût au prorata (75 % / 25 %). L'argent atterrit bien
 *  en entier — c'est voulu, un coût ne doit pas s'évaporer — mais l'erreur de
 *  saisie est absorbée sans un mot, alors que le champ annonce « Summe = 100 ».
 *
 *  Celui qui a tapé 60/20 croit avoir réparti 80 % et laissé 20 % ailleurs.
 *  Il lira 750 € et 250 € sans jamais savoir pourquoi.
 *
 *  On refuse donc, et on dit le total obtenu : ce n'est pas à l'app de deviner
 *  si le troisième chantier a été oublié ou si un chiffre est faux.
 *  Tolérance de 0,01 — les tiers (33,33 × 3) doivent rester saisissables. */
//
//  02.09.2026, agents — « Des pourcentages faux échappent à la garde n°84 quand
//  la règle vient du modèle » : la garde sortait d'emblée sur le champ BRUT
//  (`x.verteilungsregel !== "aufteilen"`). Une catégorie réglée « aufteilen »
//  dans le Kosten-Inventar donnait donc la même saisie 60 + 20 sans un mot. La
//  garde lit maintenant la règle EFFECTIVE, comme le moteur — même règle, mêmes
//  deux bouts. Sans modèle passé, c'est le standard : le comportement d'avant.
export function aufteilungFehler(x, modell = null) {
  if (!x || wirkungFuer(x, modell) !== "aufteilen") return null;
  const teile = (Array.isArray(x.aufteilung) ? x.aufteilung : []).filter((a) => clean(a && a.baustelle));
  if (!teile.length) return "Aufteilung: mindestens eine Baustelle wählen";
  const summe = Math.round(teile.reduce((s, a) => s + (+a.prozent || 0), 0) * 100) / 100;
  if (Math.abs(summe - 100) > 0.01)
    return `Aufteilung: die Prozente ergeben ${summe} % — sie müssen 100 % ergeben`;
  return null;
}

export function eigeneKostenFehler(k, modell = null) {
  const x = k || {};
  if (!EIGEN_KATEGORIEN.includes(x.kategorie)) return "Kategorie wählen";
  if (x.kategorie === "frei" && !clean(x.kategorieFrei)) return "Freie Kategorie: Bezeichnung ist Pflicht";
  // Le modèle de la catégorie suit la position jusqu'ici : la règle qui décide
  // de la ventilation est la même à la porte et dans le moteur (02.09.2026).
  const auf = aufteilungFehler(x, modell);
  if (auf) return auf;
  // 02.09.2026, agents — « Un montant infini passe la porte de saisie et
  // contamine tout le tableau » : `isNaN(+"1e400")` vaut `false` et
  // `Infinity < 0` vaut `false`, la saisie passait. Un montant, c'est un nombre
  // FINI — le reste n'est pas un chiffre, c'est un collage de tableur.
  if (x.satzModus === "satz") {
    if (x.satz == null || String(x.satz) === "") return "Satz ist Pflicht"; if (!Number.isFinite(+x.satz)) return "Satz ist keine Zahl";   // P098-8 : vide ≠ illisible
    if (+x.satz < 0) return "Satz darf nicht negativ sein";
    return null;
  }
  if (x.betrag == null || String(x.betrag) === "") return "Betrag ist Pflicht"; if (!Number.isFinite(+x.betrag)) return "Betrag ist keine Zahl";   // P098-8 : vide ≠ illisible
  if (+x.betrag < 0) return "Betrag darf nicht negativ sein";
  return null;
}

// ============================================================
//  n°414 (K-0263, mesuré en production le 29.08) — LA SOURCE D'UN COÛT
//  ÉTAIT UN BOOLÉEN À DEUX ISSUES. L'écran étiquetait « Verwaltung » tout ce
//  qui n'était pas saisi par le Statistiker lui-même — y compris un coût
//  Fuhrpark (erstelltRolle "fuhrpark", quelle "fuhrpark_kosten") : un
//  Statistiker qui suivait le libellé s'adressait à la mauvaise Abteilung.
//  La source se lit sur ce que le coût porte ; sans rien, c'est la Verwaltung,
//  comme avant.
// ============================================================
export function kostenQuelleLabel(kp) {
  if (!kp) return "Verwaltung";
  if (kp.eigen) return "Statistiker (selbst)";
  const rolle = String(kp.erstelltRolle || "").toLowerCase();
  const quelle = String(kp.quelle || "").toLowerCase();
  if (rolle === "fuhrpark" || quelle.startsWith("fuhrpark")) return "Fuhrpark";
  if (quelle.startsWith("kraftstoff")) return "Kraftstoff";
  if (quelle.startsWith("material")) return "Material";
  if (quelle.startsWith("unterkunft")) return "Unterkunft";
  if (rolle === "statistiker") return "Statistiker (selbst)";
  return "Verwaltung";
}

// ============================================================
//  28.10.2026 · EXT-06b · E06-3 (Inhaber-Entscheid, Koordinator #23) — LE
//  DATEV-LOHN DE LA STATISTIK NE SE FABRIQUE PLUS ICI.
//
//  Il recalculait la paie par le moteur d'argent et oubliait les absences
//  payées (E06-1/E06-3 : 3 832,00 € contre 5 012,80 € au Lohn-Monat). La
//  maison n'a plus qu'UN export DATEV-Lohn, celui du Lohn-Monat ; le bouton
//  de la Statistik y conduit. Cette fonction dit OÙ : la vue, l'onglet et le
//  mois. Hors période « Monat », aucun mois n'est deviné : `null`.
//  (`datevLohnZeilenAusGeld`, du 28.10 matin, est retirée avec son calcul.)
// ============================================================
/** La cible du bouton « DATEV Lohn → Lohn-Monat », ou `null` hors période Monat. */
export function datevLohnZiel(periode, von) {
  const m = /^(\d{4}-\d{2})-\d{2}$/.exec(String(von || ""));
  if (periode !== "monat" || !m) return null;
  return { view: "lohnauto", tab: "monat", monat: m[1] };
}

/** statistik P2 — la fenêtre [a, b] (ms, heure locale) de la période qui contient l'ancre : du premier instant de son
 *  premier jour au dernier instant de son dernier jour. Deux instants ont la même clé `periodenKey` si et seulement si
 *  ils tombent dans la même fenêtre (semaine ISO lundi–dimanche, changement d'année compris). */
let IP_F = null;
function ipFenster(periode, ankerIso) {
  const d = new Date(ankerIso);
  if (ankerIso == null || isNaN(d)) return { a: null, b: null };
  const y = d.getFullYear(), m = d.getMonth(), t = d.getDate(); let v, b;
  if (periode === "tag") { v = [y, m, t]; b = [y, m, t]; }
  else if (periode === "woche") { const mo = t - ((d.getDay() + 6) % 7); v = [y, m, mo]; b = [y, m, mo + 6]; }
  else if (periode === "monat") { v = [y, m, 1]; b = [y, m + 1, 0]; }
  else if (periode === "quartal") { const q = Math.floor(m / 3) * 3; v = [y, q, 1]; b = [y, q + 3, 0]; }
  else { v = [y, 0, 1]; b = [y, 11, 31]; }
  return { a: new Date(v[0], v[1], v[2], 0, 0, 0, 0).getTime(), b: new Date(b[0], b[1], b[2], 23, 59, 59, 999).getTime() };
}

// audit-1111 ⑩ (décision A.chef-lib, 12.11.2026) — LE CSV DIT LA PART VMA DU LOHN. Le Lohn de la Rentabilität inclut le
// VMA versé (BEFUND LNS-005) ; la paie le sort à part. Colonne « davon VMA » en DERNIÈRE position (les lecteurs qui comptent
// les colonnes ne cassent pas), et SEULEMENT quand un VMA est versé dans la période : sans VMA, le fichier d'hier, à l'octet.
// Ligne de seau : vide (pas de VMA hors Baustelle). Summe : la somme des lignes, au centime. Profil sans Lohn : jamais.
function rentabilitaetCsvMitVma(res, lignes, ohneLohn) {
  const z = (res && res.zeilen) || [];
  const vmaCt = z.map((r) => Math.round((+r.lohnVma || 0) * 100));
  if (!lohnSchalterAn(RENTABILITAET_WIE_PAIE) || ohneLohn || !vmaCt.some((c) => c > 0)) return lignes;   // D14 : AUS = le fichier d'avant, à l'octet
  const nZ = z.length, mitSumme = !!(res && res.summe);
  return lignes.map((l, i) => {
    if (i === 0) return l + ";" + csvFeld("davon VMA");
    if (i >= 1 && i <= nZ) return l + ";" + csvFeld(vmaCt[i - 1] / 100);
    if (mitSumme && i === lignes.length - 1) return l + ";" + csvFeld(vmaCt.reduce((a, c) => a + c, 0) / 100);
    return l + ";";
  });
}
