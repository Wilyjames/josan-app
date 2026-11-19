// ============================================================
//  19.11.2026 · HOTFIX (ordre du propriétaire, 00:55 Berlin, fil « Josan Mitarbeiter ») :
//  tout le monde envoyait le MÊME long vœu d'anniversaire (glueckwunschText, envoyé au clic).
//  Ses mots : « Les messages proposés doivent être variés… pas que tout le monde écrive la même
//  chose. C'est mieux peut-être que quand on veut souhaiter joyeux anniversaire, on écrit nous-mêmes. »
//
//  Sous `read_from["chat:glueckwunsch_selbst_1119"] = "an"` (clé NEUVE ; AUS = l'écran d'hier, à l'octet) :
//    · le clic sur « Glückwunsch » n'envoie PLUS rien : il ouvre la saisie du fil, préremplie d'une
//      proposition COURTE et modifiable (curseur à la fin) ; on envoie avec le bouton d'envoi normal ;
//    · la proposition vient de WUENSCHE (100 vœux courts et variés, glueckwunschVorschlaege.js), choisie par une empreinte stable
//      de (expéditeur, personne, jour) : deux collègues ont le plus souvent une proposition différente,
//      la même personne revoit la même au rechargement ; 3 puces « anderer Vorschlag » la remplacent ;
//    · l'envoi depuis ce champ porte l'id geb-<ma>-<jour>-<moi> (un vœu par personne et par jour,
//      schonGratuliert) ; un texte vide ne part pas ; aucun texte n'est imposé.
//  Fiche : docs/schalter/chat-glueckwunsch-selbst-1119.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { vornameVon } from "./geburtstagFeier.js";
import { GLUECKWUNSCH_VORSCHLAEGE } from "./glueckwunschVorschlaege.js";

export const GLUECKWUNSCH_SELBST = "chat:glueckwunsch_selbst_1119";

let forciert = null;

/** La clé. Toute lecture ratée vaut AUS. */
export function glueckwunschSelbstAn(lese = schalterAn) {
  if (forciert !== null) return forciert;
  try { return lese(GLUECKWUNSCH_SELBST) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function glueckwunschSelbstSetzen(an) { forciert = an == null ? null : !!an; }

/** Les 100 propositions (glueckwunschVorschlaege.js) : courtes, variées ; `{v}` = le prénom. */
export const WUENSCHE = GLUECKWUNSCH_VORSCHLAEGE;

// FNV-1a 32 bits : une empreinte courte, stable, sans dépendance.
const fnv = (s) => { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
const norm = (s) => String(s == null ? "" : s).trim().toLowerCase();
const N = WUENSCHE.length;

/** L'indice de la proposition de (expéditeur, personne, jour). */
export function vorschlagIndex(ich, ma, tag) { return fnv(norm(ich) + "|" + norm(ma) + "|" + norm(tag)) % N; }

/** Le texte d'une proposition, avec le prénom. */
export function vorschlagText(p, i) {
  const v = (p && (p.vorname || vornameVon(p))) || "";
  return WUENSCHE[((i % N) + N) % N].split("{v}").join(v);
}

/** La proposition d'aujourd'hui pour moi : { index, text }. */
export function vorschlag(p, tag, ich) {
  const index = vorschlagIndex(ich, p && p.ma, tag);
  return { index, text: vorschlagText(p, index) };
}

/** Les « autres propositions » : `n` textes différents entre eux et de la proposition `index`. */
export function andereVorschlaege(p, index, n = 3) {
  const schritt = 37;   // premier avec 100 : les n premiers pas donnent n indices distincts, loin de la proposition
  const aus = [];
  for (let k = 1; aus.length < n && k < N; k++) aus.push(vorschlagText(p, index + k * schritt));
  return aus;
}

/** Le texte envoyé depuis le champ : le texte de la personne, tel quel ; vide → rien ne part. */
export function wunschZumSenden(text) {
  const t = String(text == null ? "" : text).trim();
  return t ? t : null;
}

/** Le champ prend le focus, curseur à la fin (après que la proposition l'a rempli). */
export function fokusAmEnde(ref) {
  const el = ref && ref.current;
  if (!el || typeof el.focus !== "function") return;
  el.focus();
  const l = String(el.value || "").length;
  try { el.setSelectionRange(l, l); } catch { /* champ sans sélection */ }
}

/** Les puces « Andere Vorschläge » viennent à l'écran (elles sont sous le bouton, souvent hors de vue à 390). */
export function vorschlaegeZeigen(doc = typeof document !== "undefined" ? document : null) {
  const v = doc && doc.querySelector('[data-anker="alle-geburtstag-vorschlaege"]');
  if (v && typeof v.scrollIntoView === "function") v.scrollIntoView({ block: "nearest" });
}
