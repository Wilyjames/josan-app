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
/** 30.11 (vague 3, F4) : « … geprüft — nur lesend » suit le rôle du tampon, comme « korrigiert » et la cloche
 *  (korrekturStelle). Avant : toujours « Vom Lohn-Manager », même quand la Geschäftsführung ou le Büro avait tamponné. */
export function maIstGeprueftLesen(rolle) {
  const s = korrekturStelle(rolle);
  return `${s.charAt(0).toUpperCase()}${s.slice(1)} geprüft — nur lesend`;
}
/** Le libellé du tampon du Lohn (rôle lohn) ; repli des écrans quand la case ne dit pas son rôle. */
export const MA_IST_GEPRUEFT_LESEN = maIstGeprueftLesen("lohn");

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
  if (!v || !b) return null;   // 30.11 (vague 3, F4) : sans heure complète, ni marque ni cloche (korrekturGemeldet) — une seule règle
  if (gleicheUhrzeit(mv, v) && gleicheUhrzeit(mb, b)) return null;
  const eigene = !clean(m.wer) || !clean(name) || gleicherName(m.wer, name);
  return { meldung: { von: mv, bis: mb }, ist: { von: v, bis: b },
    label: `${korrekturStelle(roh.geprueft.rolle)} korrigiert`,
    text: `${eigene ? "Deine Meldung" : "Gemeldet"}: ${mv}–${mb}` };
}

/** La lecture d'une case pour les écrans du Mitarbeiter, d'un coup. Pur. */
export function maIstLage(roh, { name = "" } = {}) {
  if (!roh || typeof roh !== "object") return null;
  const geprueft = istGeprueft(roh);
  return { geprueft, offen: geprueftNichtFrei(roh), von: clean(roh.von), bis: clean(roh.bis),
    korrektur: lohnKorrektur(roh, { name }), lesen: geprueft ? maIstGeprueftLesen(roh.geprueft.rolle) : null };
}

// ------------------------------------------------------------
//  LES DEUX CLOCHES AU MITARBEITER — `info`, aucune Handlung, aucun montant.
// ------------------------------------------------------------
const spanne = (w) => (w && clean(w.von) && clean(w.bis) ? `${clean(w.von)}–${clean(w.bis)}` : "");
const maZiel = (maId) => (/^[\w-]{1,64}$/.test(clean(maId)) ? "ma:" + clean(maId) : null);

/** 30.11 (vague 3, F4) — UNE SEULE RÈGLE POUR LA CLOCHE ET LA MARQUE.
 *  La cloche « Zeit korrigiert » sonne quand, et seulement quand, la marque « … korrigiert » (lohnKorrektur)
 *  APPARAÎT sur la case ou y CHANGE d'heure. Avant, la cloche comparait l'heure d'avant et la nouvelle, pause
 *  comprise, et partait même sans Meldung ; la marque comparait la Meldung du MA à l'heure, sans la pause. D'où
 *  trois écarts : une pause seule sonnait « korrigiert » sans marque ; un effacement sonnait sans heure ; une saisie
 *  du Lohn sans Meldung du MA sonnait « korrigiert » sans marque. La Meldung ne garde pas de pause (istSetzen) :
 *  la règle juge donc von–bis, des deux côtés. Pur ; aucun effet de calcul. `nach` = la case après l'écriture,
 *  `stempel` = le tampon que la porte vient de poser (la case peut ne pas encore le porter). */
export function korrekturGemeldet(vorher, nach, stempel = null) {
  const n = nach && typeof nach === "object" ? (stempel ? { ...nach, geprueft: stempel } : nach) : null;
  const neu = n ? lohnKorrektur(n) : null;
  if (!neu) return null;
  const alt = vorher && typeof vorher === "object" ? lohnKorrektur(vorher) : null;
  if (alt && gleicheUhrzeit(alt.ist.von, neu.ist.von) && gleicheUhrzeit(alt.ist.bis, neu.ist.bis)) return null;
  return neu;
}

/** La cloche « Zeit korrigiert », ou null. `k` : la clé de la case (state:ist) ;
 *  `stempel` : le tampon que la porte vient de poser (null = pas le Lohn-Manager).
 *  Sonne selon korrekturGemeldet (la règle de la marque), toujours avec l'heure corrigée. */
export function korrekturGlocke({ k, maId, tag, vorher = null, wert = null, stempel = null } = {}) {
  const an = maZiel(maId);
  if (!an || !clean(k) || !stempel) return null;
  const marke = korrekturGemeldet(vorher, wert, stempel);
  if (!marke) return null;
  return { an, typ: "ma_ist_lohn_korrigiert", prioritaet: "info", id: "ma-ist-lohn:" + clean(k),
    titel: "Zeit korrigiert",
    text: `Deine Zeit am ${tagDeutsch(tag)} wurde ${korrekturStelle(stempel.rolle)} korrigiert: ${spanne(marke.ist)}.`,
    ziel: { tab: "stunden" }, daten: { am: clean(stempel.am) || null } };   // `am` : chaque correction est un avis neuf (garde 1064 : une cloche retirée puis réémise à l'identique resterait retirée)
}

/** L'id de la cloche « Zeit korrigiert » à RETIRER, ou null : la marque était là avant l'écriture et n'y est plus
 *  (heure remise à celle de la Meldung, case effacée, tampon ôté). Même règle que la cloche : cloche ⇔ marque. */
export function korrekturGlockeWeg({ k, vorher = null, wert = null, stempel = null } = {}) {
  if (!clean(k) || !(vorher && typeof vorher === "object" && lohnKorrektur(vorher))) return null;
  const n = wert && typeof wert === "object" ? (stempel ? { ...wert, geprueft: stempel } : wert) : null;
  return n && lohnKorrektur(n) ? null : "ma-ist-lohn:" + clean(k);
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

/** La même cloche pour un groupe de Schichten d'un mois (lohn/stunden1224) : une par personne et par geste. */
export function abrechnungGruppeGlocke({ gruppe, maId, monat, rolle = "" } = {}) {
  const an = maZiel(maId);
  if (!an || !clean(gruppe)) return null;
  return { an, typ: "ma_zeit_abgerechnet", prioritaet: "info", id: `ma-zeit-abgerechnet:${clean(gruppe)}:${clean(maId)}:${clean(monat)}`,
    titel: "Zeit abgerechnet", text: `Deine Zeit im ${clean(monat)} wurde ${korrekturStelle(rolle)} abgerechnet.`, ziel: { tab: "stunden" } };
}

/** Retire sans attendre (retrait logique). Ne lève jamais. Clé éteinte ou id nul : rien n'est appelé. */
export function maLohnGlockeZurueckziehen(repo, id) {
  if (!repo || !id || !maLohnGlockeAn() || typeof repo.zurueckziehen !== "function") return;
  void Promise.resolve().then(() => repo.zurueckziehen(id))
    .catch((e) => { console.warn("[zeitbefund] Glocke an den Mitarbeiter zurückziehen", e); });
}

/** Envoie sans attendre. Ne lève jamais. Clé éteinte ou cloche nulle : rien n'est appelé.
 *  `n` : la cloche, ou une fonction (async) qui la rend — calculée elle aussi en tâche de fond. */
export function maLohnGlockeSenden(repo, n) {
  if (!repo || !n || !maLohnGlockeAn()) return;
  void Promise.resolve().then(() => (typeof n === "function" ? n() : n))
    .then((g) => (g ? repo.sende(g) : null))
    .catch((e) => { console.warn("[zeitbefund] Glocke an den Mitarbeiter", e); });
}
