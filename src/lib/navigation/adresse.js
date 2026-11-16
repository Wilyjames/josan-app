// ============================================================
//  NAVIGATION · L'ADRESSE D'UN ENDROIT. (Clause 407, concept
//  docs/KONZEPT-NAVIGATION-2026-10-07.md ; réponses de la clause 417 :
//  1A « dans le chemin, lisible », 2B « l'écran et la chose ouverte ».)
//
//  CE QUI MANQUAIT. L'écran vivait dans un état React et jamais dans la barre
//  du navigateur : le bouton Retour quittait l'app, le geste retour du
//  téléphone aussi, un rechargement ramenait à l'écran d'arrivée, et aucun
//  lien ne pouvait viser un écran.
//
//  LA FORME. `/<écran>[/kw<semaine>-<année>][/<chose>]`, par exemple
//  `/plan/kw41-2026/kasten-3`. La chose ouverte est l'une de trois :
//    kasten-<bi>                 le Kasten d'une Baustelle dans le Wochenplan
//    akte-kw<s>-<année>-<bi>     l'Akte de la Baustelle (porte de la phase C)
//    dossier-<empreinte>         le dossier d'une décision de la file
//    dossiers-<pile>             la liste des dossiers (Wortlaut 454) :
//                                offen, aufgeschoben ou erledigt
//    dc-<regard>                 un regard du Datencenter (Wortlaut 455, lot D) :
//                                dc-dossiers, dc-situationen ; le regard des
//                                documents est celui de l'écran nu
//    dc-dok-<empreinte>          la fiche d'une pièce du Datencenter, par
//                                l'EMPREINTE de l'identifiant de sa ligne
//    person-<empreinte>          la Personalakte d'un Mitarbeiter (lot N3), par
//                                l'EMPREINTE de son id : mesuré au navigateur,
//                                un id peut être le nom lui-même
//                                (« dorian-hellmann »)
//
//  RÈGLE 2 DU CONCEPT : une adresse porte des identifiants, JAMAIS un nom. La
//  clé d'une décision peut contenir le nom d'un homme (`entscheidungen.js`,
//  `norm(o.name)` en dernier recours) : le dossier ne s'écrit donc que par son
//  EMPREINTE, retrouvée au retour parmi les décisions du profil. Un lien
//  copié dans une messagerie ne dit rien de la personne.
//
//  RÈGLE 1 : une adresse n'est pas un droit. Ce module ne fait que lire et
//  écrire des chemins ; l'écran passe toujours par `go`, qui juge.
// ============================================================
import { MA_START_REITER } from "../maStartPlan.js";
import { isoWeek, isoJahr, revDate } from "../dates.js";

/** Les écrans qui portent une semaine (le sélecteur de semaine de la coque). */
export const WOCHEN_SICHTEN = Object.freeze(["plan", "bilanz", "wa", "unbest", "fuel", "material", "ln", "durchfuehrung", "msgs"]);

const SICHT_RE = /^[a-z][a-z0-9_]{0,40}$/;
const KW_RE = /^kw(\d{1,2})-(\d{4})$/;

//  T-01 (audit transverse 11.11) — la copie privée d'`isoJahr` (champs LOCAUX) est
//  retirée : à l'ouest de UTC, le lundi 29.12.2025 (KW 1 de 2026) donnait « kw1-2025 ».
//  `isoJahr` vient désormais de `dates.js`, jumelle de `isoWeek` (calendrier de Berlin).
//  Une règle, un fabricant. Six lignes pour six lignes : aucune ligne ne se décale.
//  (Note complète en fin de fichier.)
//

/** « kw41-2026 » pour le lundi donné ; "" pour une date illisible. */
export function kwSegment(montag) {
  const m = revDate(montag);
  if (!m) return "";
  return `kw${isoWeek(m)}-${isoJahr(m)}`;
}

/** L'index de la semaine que vise un segment, ou -1. */
export function wocheAusSegment(weeks, segment) {
  const s = String(segment || "");
  if (!KW_RE.test(s) || !Array.isArray(weeks)) return -1;
  return weeks.findIndex((w) => w && kwSegment(w.monday) === s);
}

/** Empreinte courte et stable d'un identifiant (FNV-1a 32 bits, base 36). */
export function empreinte(text) {
  let h = 0x811c9dc5;
  const s = String(text == null ? "" : text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

const ganz = (x) => (Number.isInteger(Number(x)) && Number(x) >= 0 && String(x).trim() !== "" ? Number(x) : null);

/** Le segment de la chose ouverte, ou "" quand rien ne s'écrit. */
export function objektSegment(objekt) {
  if (!objekt || typeof objekt !== "object") return "";
  if (objekt.art === "kasten") {
    const bi = ganz(objekt.bi);
    return bi == null ? "" : `kasten-${bi}`;
  }
  if (objekt.art === "akte") {
    const kw = String(objekt.kw || "");
    const bi = ganz(objekt.bi);
    return KW_RE.test(kw) && bi != null ? `akte-${kw}-${bi}` : "";
  }
  if (objekt.art === "dossier") {
    const id = String(objekt.id || "").trim();
    return id ? `dossier-${empreinte(id)}` : "";
  }
  if (objekt.art === "person") {
    const id = String(objekt.id || "").trim();
    return id ? `person-${empreinte(id)}` : "";
  }
  if (objekt.art === "datencenter") {
    // La fiche d'abord : elle s'ouvre par-dessus n'importe quel regard, et
    // c'est elle qu'un lien copié doit rouvrir.
    const dok = String(objekt.dok || "").trim();
    if (dok) return `dc-dok-${empreinte(dok)}`;
    return DC_BLICKE_IM_PFAD.includes(objekt.blick) ? `dc-${objekt.blick}` : "";
  }
  if (objekt.art === "dossiers") {
    return DOSSIER_STAPEL.includes(objekt.stapel) ? `dossiers-${objekt.stapel}` : "dossiers-offen";
  }
  return "";
}

/** Les trois piles de la liste des dossiers (Wortlaut 454). */
export const DOSSIER_STAPEL = Object.freeze(["offen", "aufgeschoben", "erledigt"]);
/** Les regards du Datencenter qui s'écrivent dans le chemin. Celui des
 *  documents est l'écran nu (`/datencenter`) : il n'a pas de segment. */
export const DC_BLICKE_IM_PFAD = Object.freeze(["dossiers", "situationen"]);

/** Lit un segment de chose ; `null` quand ce n'en est pas un. */
export function objektLesen(segment) {
  const s = String(segment || "");
  let m = /^kasten-(\d{1,4})$/.exec(s);
  if (m) return { art: "kasten", bi: Number(m[1]) };
  m = /^akte-(kw\d{1,2}-\d{4})-(\d{1,4})$/.exec(s);
  if (m) return { art: "akte", kw: m[1], bi: Number(m[2]) };
  m = /^dossier-([0-9a-z]{1,8})$/.exec(s);
  if (m) return { art: "dossier", empreinte: m[1] };
  m = /^person-([0-9a-z]{1,8})$/.exec(s);
  if (m) return { art: "person", empreinte: m[1] };
  m = /^dossiers-([a-z]{4,14})$/.exec(s);
  if (m && DOSSIER_STAPEL.includes(m[1])) return { art: "dossiers", stapel: m[1] };
  m = /^dc-dok-([0-9a-z]{1,8})$/.exec(s);
  if (m) return { art: "datencenter", blick: "dokumente", empreinte: m[1] };
  m = /^dc-(dossiers|situationen)$/.exec(s);
  if (m) return { art: "datencenter", blick: m[1] };
  return null;
}

/**
 *  Le chemin d'un endroit.
 *  @param ort { view, montag?, objekt? } ; `montag` n'est écrit que pour un
 *         écran de WOCHEN_SICHTEN.
 *  @returns "/" quand l'écran manque ou ne se lit pas.
 */
export function adresseBauen({ view, montag = null, objekt = null } = {}) {
  const v = String(view || "");
  if (!SICHT_RE.test(v)) return "/";
  const teile = [v];
  if (WOCHEN_SICHTEN.includes(v)) {
    const kw = kwSegment(montag);
    if (kw) teile.push(kw);
  }
  const o = objektSegment(objekt);
  if (o) teile.push(o);
  return "/" + teile.join("/");
}

/**
 *  Lit un chemin. `null` pour la racine ou un chemin qui n'est pas une
 *  adresse de la maison (un fichier, un segment inconnu) : rien ne se devine.
 */
export function adresseLesen(pfad) {
  const roh = String(pfad || "").split(/[?#]/)[0];
  const teile = roh.split("/").filter(Boolean);
  if (!teile.length || teile.length > 3) return null;
  const view = teile[0];
  if (!SICHT_RE.test(view)) return null;
  let kw = null, objekt = null;
  for (const t of teile.slice(1)) {
    if (!kw && !objekt && KW_RE.test(t)) { kw = t; continue; }
    if (!objekt) { const o = objektLesen(t); if (o) { objekt = o; continue; } }
    return null;
  }
  return { view, kw, objekt };
}

/** Le chemin canonique d'une adresse LUE (l'inverse d'`adresseLesen`). */
export function adresseNormal(a) {
  if (!a || !SICHT_RE.test(String(a.view || ""))) return "/";
  const o = a.objekt;
  const seg = !o ? "" : o.art === "dossier" ? `dossier-${o.empreinte}`
    : o.art === "person" ? `person-${o.empreinte}`
    : o.art === "datencenter" && o.empreinte ? `dc-dok-${o.empreinte}` : objektSegment(o);
  return "/" + [a.view, a.kw, seg].filter(Boolean).join("/");
}

/** Retrouve, parmi des ids, celui dont l'empreinte est donnée ; null sinon. */
export function idZurEmpreinte(ids, e) {
  const ziel = String(e || "");
  if (!ziel || !ids) return null;
  for (const id of ids) if (id != null && empreinte(id) === ziel) return String(id);
  return null;
}

/** La clé d'Akte d'une adresse, à partir des semaines chargées ; null si la semaine manque. */
export function akteSchluessel(weeks, objekt) {
  if (!objekt || objekt.art !== "akte") return null;
  const i = wocheAusSegment(weeks, objekt.kw);
  return i < 0 ? null : `${weeks[i].tag}|${objekt.bi}`;
}

/** L'objet « akte » d'une clé `<weekTag>|<bi>`, à partir des semaines chargées. */
export function akteObjekt(weeks, baustelleKey) {
  const m = /^(.*)\|(\d{1,4})$/.exec(String(baustelleKey || ""));
  if (!m || !Array.isArray(weeks)) return null;
  const w = weeks.find((x) => x && x.tag === m[1]);
  const kw = w ? kwSegment(w.monday) : "";
  return kw ? { art: "akte", kw, bi: Number(m[2]) } : null;
}

// ============================================================
//  LOT N6 — L'ADRESSE DU MITARBEITER. Ses sept onglets ne bougent pas
//  (n°60) ; chacun reçoit une adresse `/ma/<onglet>`, pour que le geste
//  retour du téléphone, le premier écran du Mitarbeiter, revienne à
//  l'onglet d'avant au lieu de fermer l'app.
// ============================================================
export const MA_ADRESS_TABS = Object.freeze(["heute", "plan", "stunden", "chat", "tank", "material", "antr", "profil"]);   // 07.11 T2-a v20 : « tank » s ajoute ; « antr » et « profil » restent des adresses (hors barre : notifications, tutoriel, avatar)
// r363.7 · MA-PLAN (Auftrag Inhaber 31.10. ~21:30Z) : der Mitarbeiter landet
// nach dem Login und beim Öffnen auf seinem PLAN. lib/maStartPlan.js (r363.2)
// stellt dafür die Adresse auf /ma/plan, aber nur über AuthGate ; ohne diese
// Adresse (anderer Einstieg, Adresse gesperrt) öffnete App.jsx « heute ». Jetzt
// ist auch der Reiter OHNE Adresse der Plan. Eine Adresse `/ma/<reiter>`
// (Zurück-Geste, Deep-Link) gewinnt weiterhin. Eine Quelle : MA_START_REITER ;
// `ma/maSchale.js` (ohne Importe) trägt dieselbe Konstante, die Bank vergleicht.
export const MA_START_TAB = MA_START_REITER;

export function maAdresseBauen(tab) {
  return MA_ADRESS_TABS.includes(tab) ? `/ma/${tab}` : "/ma";
}

/** L'onglet d'une adresse `/ma/<onglet>`, ou null. */
export function maAdresseLesen(pfad) {
  const m = /^\/ma\/([a-z]+)\/?$/.exec(String(pfad || "").split(/[?#]/)[0]);
  return m && MA_ADRESS_TABS.includes(m[1]) ? m[1] : null;
}

/** P019-F6 · 11.11.2026 — le refus d'une vue. Une adresse que AUCUN menu ne connaît (lien périmé, faute de frappe) n'est
 *  pas un refus de profil : « Diese Seite gibt es nicht (mehr). ». Une vue connue garde le refus nommé (écran ET profil).
 *  `label` = libellé du menu (NAVG) ou null ; `tt` optionnel traduit les morceaux fixes (App passe le sien). */
export function ansichtVerweigertText({ label, profil, tt } = {}) {
  const t = typeof tt === "function" ? tt : (s) => s;
  const l = typeof label === "string" ? label.trim() : "";
  if (!l) return t("Diese Seite gibt es nicht (mehr).");
  return `${l} — ${t("Diese Ansicht ist für dein Profil nicht freigegeben")} (${String(profil == null ? "" : profil)})`;
}

// ============================================================
//  11.11.2026 · « LINK KOPIEREN » (décision du propriétaire, bus …a6t4 ;
//  020-F1, P070-02, P060-F6) — LES DEUX PORTES DU LIEN COPIÉ, PURES.
//
//  Depuis le 05.11 (lib/startAnsicht.js ①②), tout CHEMIN redevient
//  l'accueil au démarrage et à la connexion : un rechargement repart de
//  « / ». Un lien COPIÉ porte donc l'endroit dans la query, que la garde
//  garde : `/?ort=/verlauf`. La coque le relit UNE fois au montage, l'efface
//  de l'adresse, et l'ouvre PAR `go` (App.jsx, `ortAnwenden`) : sans le droit,
//  `go` refuse, rien ne s'ouvre et l'adresse revient à l'accueil.
//  App.jsx (l.4948 lecture, l.4961 lien) fait exactement ceci en ligne ;
//  src/__tests__/m2-link-kopieren-1111/link-coque-gleich-adresse.test.js tient
//  les deux écritures ensemble.
// ============================================================
/** Le lien qu'on copie pour un chemin d'endroit : l'accueil, l'endroit en query. */
export function linkAdresse(pfad) {
  return "/?ort=" + encodeURIComponent(String(pfad || "/"));
}

/** L'endroit qu'une arrivée demande : la marque `?ort=` d'un lien copié
 *  (un chemin local, jamais `//hôte`), sinon le chemin. `null` = l'accueil. */
export function ortAusAdresse(loc) {
  const l = loc || {};
  let ort = null;
  try {
    const q = new URLSearchParams(String(l.search || "")).get("ort");
    if (q && /^\/(?!\/)/.test(q)) ort = q;
  } catch { ort = null; }
  return adresseLesen(ort || l.pathname);
}
// ------------------------------------------------------------
//  T-01 (audit transverse 11.11, ancien constat RAPPORT-L04 « A ROUTER » n°15)
//  — L'ANNÉE ISO SE LIT SUR LE MÊME CALENDRIER QUE LE NUMÉRO. Ce module avait
//  sa copie privée d'`isoJahr`, écrite sur les champs LOCAUX (setDate puis
//  getFullYear), alors que son voisin `isoWeek` lit déjà le calendrier de
//  Berlin. À l'ouest de UTC, le lundi 29.12.2025 — KW 1 de 2026 — donnait
//  l'adresse « kw1-2025 » : le lien ouvrait une semaine d'un an trop tôt.
//  La copie est retirée ; c'est la jumelle de `isoWeek` dans `dates.js`
//  (BUGS-947, 16.10.2026) qui répond, par la même autorité et le même
//  calendrier. Une règle, un fabricant.
// ------------------------------------------------------------
