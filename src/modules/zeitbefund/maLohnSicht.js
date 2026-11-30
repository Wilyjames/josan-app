// ============================================================
//  30.11.2026 · ISTZEIT LOHN → MITARBEITER — CE QUE LE MITARBEITER APPREND
//  QUAND LE LOHN-MANAGER TOUCHE À SA ZEIT.
//
//  Constat (lecture du code, branche m3/train49) :
//   · `istSetzen` (repository.js) : la correction directe du Lohn-Manager écrit
//     la même case `state:ist` que le Mitarbeiter, pose le tampon `geprueft`
//     (maRecht.pruefStempel) et garde la Meldung du MA sous `meldung` ; des
//     cloches partent vers dispo:einsatzleiter et dispo:lohn, AUCUNE vers le MA ;
//   · `abrechnungSetzen` : cloches vers GF, Teamleiter, Admin (BLICK_ZIELE),
//     aucune vers le MA ;
//   · côté MA (MaPlan, Plan MQ2, Stunden) : rien ne dit que l'heure affichée
//     n'est plus celle qu'il a déclarée ; une case geprüft pas encore « ok »
//     s'affichait « Ist fehlt » (Stunden) avec l'heure du PLAN, et l'écran
//     proposait une saisie que la porte refuse (maRecht.maZeitFehler, trg_15z).
//
//  CE FICHIER : des règles PURES pour l'affichage (aucune heure de paie n'en
//  dépend — spiegelFuer et l'arbitre istEinsatz ne sont pas touchés), et la
//  forme des deux cloches au Mitarbeiter, envoyées EN TÂCHE DE FOND (une cloche
//  muette ne retient ni n'annule jamais l'écriture de la Zeit).
//
//  INTERRUPTEUR des cloches : read_from["zeitbefund:ma_lohn_glocke_1130"] = "an".
//  AUS (défaut, absente, toute autre valeur, carte illisible) : aucune cloche de
//  plus, octet pour octet comme avant. Les marques d'affichage, elles, ne sont
//  pas sous la clé (texte seul, aucun effet de calcul).
//  Droit serveur : glocke_senden (20261123190000) laisse tout profil NON
//  Mitarbeiter écrire à `ma:<id>` (seul `ma:*` est réservé à la Disposition) —
//  aucune migration.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";
import { istGeprueft } from "./maRecht.js";
import { gleicheUhrzeit } from "./logic.js";
import { tagDeutsch } from "./zeitTag.js";

export const MA_LOHN_GLOCKE_SCHALTER = "zeitbefund:ma_lohn_glocke_1130";
/** Seule la valeur "an" allume ; toute erreur de lecture = AUS. */
export function maLohnGlockeAn() { try { return schalterAn(MA_LOHN_GLOCKE_SCHALTER) === true; } catch { return false; } }

/** QUI a corrigé, en allemand, d'après le rôle du tampon ou de l'écrivain (décision de la coordination, 30.11) :
 *  lohn → « von der Lohnbuchhaltung », chefin → « von der Geschäftsführung », master ou tout autre → « vom Büro ». */
export function korrekturStelle(rolle) {
  const r = clean(rolle).toLowerCase();
  return r === "lohn" ? "von der Lohnbuchhaltung" : r === "chefin" ? "von der Geschäftsführung" : "vom Büro";
}
export const MA_IST_GEPRUEFT_LESEN = "Vom Lohn-Manager geprüft — nur lesend";

/** La marque de la case (`st` au magasin, `abgleich` dans la branche du Befund). */
const marke = (roh) => clean(roh && (roh.st != null ? roh.st : roh.abgleich));

/** Une case geprüft par le Lohn-Manager mais pas encore libérée (« ok ») : elle a
 *  une heure, la paie ne la prend pas encore. Pur. `roh` = la case brute de
 *  state:ist ou `befund.istFuer(e)`. */
export function geprueftNichtFrei(roh) {
  return !!roh && typeof roh === "object" && istGeprueft(roh) && marke(roh) !== "ok"
    && !!clean(roh.von) && !!clean(roh.bis);
}

/** « von der Lohnbuchhaltung korrigiert » (selon le rôle du tampon, `korrekturStelle`) : la case porte le tampon du Lohn-Manager ET son heure
 *  n'est plus celle de la Meldung. `null` sinon (pas de tampon, pas de Meldung,
 *  ou même heure). `name` : le Mitarbeiter qui regarde — « Deine Meldung » quand
 *  la Meldung est la sienne (ou sans auteur), « Gemeldet » quand un Sakra l'a
 *  faite pour lui. Pur ; aucun effet de calcul. */
export function lohnKorrektur(roh, { name = "" } = {}) {
  if (!roh || typeof roh !== "object" || !istGeprueft(roh)) return null;
  const m = roh.meldung && typeof roh.meldung === "object" ? roh.meldung : null;
  const mv = clean(m && m.von), mb = clean(m && m.bis);
  if (!mv || !mb) return null;
  const v = clean(roh.von), b = clean(roh.bis);
  if (gleicheUhrzeit(mv, v) && gleicheUhrzeit(mb, b)) return null;
  const eigene = !clean(m.wer) || !clean(name) || gleicherName(m.wer, name);
  return { meldung: { von: mv, bis: mb }, ist: v && b ? { von: v, bis: b } : null,
    label: `${korrekturStelle(roh.geprueft.rolle)} korrigiert`,
    text: `${eigene ? "Deine Meldung" : "Gemeldet"}: ${mv}–${mb}` };
}

/** La lecture d'une case pour les écrans du Mitarbeiter, d'un coup. Pur. */
export function maIstLage(roh, { name = "" } = {}) {
  if (!roh || typeof roh !== "object") return null;
  const geprueft = istGeprueft(roh);
  return { geprueft, offen: geprueftNichtFrei(roh), von: clean(roh.von), bis: clean(roh.bis),
    korrektur: lohnKorrektur(roh, { name }) };
}

// ------------------------------------------------------------
//  LES DEUX CLOCHES AU MITARBEITER — `info`, aucune Handlung, aucun montant.
// ------------------------------------------------------------
const spanne = (w) => (w && clean(w.von) && clean(w.bis) ? `${clean(w.von)}–${clean(w.bis)}` : "");
const pauseVon = (w) => (w && w.pause != null ? w.pause : null);
const maZiel = (maId) => (/^[\w-]{1,64}$/.test(clean(maId)) ? "ma:" + clean(maId) : null);

/** Les heures ont-elles bougé entre `vorher` et `wert` (von, bis, pause) ? */
export function istZeitGeaendert(vorher, wert) {
  const a = vorher && typeof vorher === "object" ? vorher : null;
  const b = wert && typeof wert === "object" ? wert : null;
  if (!a && !b) return false;
  if (!a || !b) return !!spanne(a || b);
  return !gleicheUhrzeit(a.von, b.von) || !gleicheUhrzeit(a.bis, b.bis) || pauseVon(a) !== pauseVon(b);
}

/** La cloche « Zeit korrigiert », ou null. `k` : la clé de la case (state:ist) ;
 *  `stempel` : le tampon que la porte vient de poser (null = pas le Lohn-Manager). */
export function korrekturGlocke({ k, maId, tag, vorher = null, wert = null, stempel = null } = {}) {
  const an = maZiel(maId);
  if (!an || !clean(k) || !stempel || !istZeitGeaendert(vorher, wert)) return null;
  const neu = spanne(wert);
  return { an, typ: "ma_ist_lohn_korrigiert", prioritaet: "info", id: "ma-ist-lohn:" + clean(k),
    titel: "Zeit korrigiert",
    text: `Deine Zeit am ${tagDeutsch(tag)} wurde ${korrekturStelle(stempel.rolle)} korrigiert${neu ? ": " + neu : ""}.`,
    ziel: { tab: "stunden" } };
}

/** La cloche « Zeit abgerechnet », ou null. Une par décompte (`abrechnungId`) : un
 *  second décompte sonne à nouveau. Sans montant ni minutes. */
export function abrechnungGlocke({ abrechnungId, maId, tag, rolle = "" } = {}) {
  const an = maZiel(maId);
  if (!an || !clean(abrechnungId)) return null;
  return { an, typ: "ma_zeit_abgerechnet", prioritaet: "info", id: "ma-zeit-abgerechnet:" + clean(abrechnungId),
    titel: "Zeit abgerechnet",
    text: `Deine Zeit am ${tagDeutsch(tag)} wurde ${korrekturStelle(rolle)} abgerechnet.`,
    ziel: { tab: "stunden" } };
}

/** Envoie sans attendre. Ne lève jamais. Clé éteinte ou cloche nulle : rien n'est appelé.
 *  `n` : la cloche, ou une fonction (async) qui la rend — calculée elle aussi en tâche de fond. */
export function maLohnGlockeSenden(repo, n) {
  if (!repo || !n || !maLohnGlockeAn()) return;
  void Promise.resolve().then(() => (typeof n === "function" ? n() : n))
    .then((g) => (g ? repo.sende(g) : null))
    .catch((e) => { console.warn("[zeitbefund] Glocke an den Mitarbeiter", e); });
}
