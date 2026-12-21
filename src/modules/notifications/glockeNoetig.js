// ============================================================
//  08.12.2026 · LA CLOCHE NE PORTE QUE LE NÉCESSAIRE (GF, Teamleiter, Administrator).
//  Ordre du propriétaire (08.12) : « la cloche de l'admin GF et tout le reste n'est pas optimisée… 99+ c'est
//  énorme… il ne doit pas tout recevoir… reprends la cloche à partir d'aujourd'hui pour le GF, Teamleiter et
//  l'admin… ils doivent recevoir ce qui est vraiment nécessaire ».
//
//  Clé NEUVE `read_from["glocke:noetig_1208"] = "an"` (absente, toute autre valeur, carte illisible : AUS).
//  Fiche : docs/schalter/glocke-noetig-1208.md
//
//  RÈGLE DE LECTURE, PAS D'ÉMISSION. Rien n'est effacé, aucune ligne n'est réécrite, aucune migration : la
//  cloche de ces trois profils LIT une tranche de ce que le serveur lui rend (même mécanique que le compteur
//  du 01.11, stichtag.js). Les autres profils et les Mitarbeiter ne changent pas d'un octet. Les boîtes des
//  autres profils restent lisibles par l'Administrator (Postfach-Wahl, « il voit tout ») : elles ne sonnent
//  plus chez lui, c'est tout.
//
//  CE QUI RESTE (clé AN) :
//   ① à partir du 08.12.2026 (minuit, Berlin) seulement. Exception : un avis encore OUVERT (istOffen) dont
//      l'échéance tombe le 08.12 ou après — une Frist qui court n'est pas de l'histoire ;
//   ② l'adresse PERSONNELLE (`konto:<id>` : Netz, Tagesbericht, messages directs) : toujours ;
//   ③ l'adresse DU PROFIL (`dispo:master|chefin|teamleiter`) : tout ce qui est kritisch/wichtig, porte une
//      échéance, ou relève d'une décision, d'une escalade, d'un délai légal, d'une tâche ou de la technique.
//      Une pure info sans échéance ne sonne plus ;
//   ④ le TRONC COMMUN (`dispo`, le travail quotidien de la Disposition) seulement par métier :
//        GF          : décisions / validations, escalades, délais légaux KRITISCH (accident, urgence, expiré) ;
//        Teamleiter  : tâches et objectifs, escalades, urgences KRITISCH ;
//        Admin       : technique et comptes (sauvegarde, droits, interrupteurs, push, erreurs) ;
//   ⑤ les adresses des AUTRES profils (`dispo:fuhrpark`, `dispo:verwaltung`… — la règle « l'Admin voit
//      tout » du n°59) ne sonnent plus chez l'Administrator ;
//   ⑥ UN SUJET = UNE ENTRÉE : même type, même élément, même titre, même texte (chiffres neutralisés — un
//      rappel « seit 3 Tagen » répète « seit 2 Tagen ») : seule la plus récente reste.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { alsGelesenVorStichtag } from "./stichtag.js";
import { istOffen } from "./logic.js";
import { glockeRef } from "./erledigtRaeumt.js";

export const GLOCKE_NOETIG_SCHALTER = "glocke:noetig_1208";
export const NOETIG_AB = "2026-12-08T00:00:00+01:00";
const NOETIG_AB_MS = Date.parse(NOETIG_AB);
/** Les trois profils concernés (roles.js : master = Administrator, chefin = Geschäftsführung). */
export const NOETIG_ROLLEN = Object.freeze(["master", "chefin", "teamleiter"]);

/** La clé est-elle allumée ? (`an` forcé pour les bancs ; illisible : AUS.) */
export function glockeNoetigAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(GLOCKE_NOETIG_SCHALTER) === true; } catch { return false; }
}

/** Le profil est-il l'un des trois ? */
export function noetigRolle(who) {
  return !!who && who.art === "dispo" && NOETIG_ROLLEN.includes(who.drole || "master");
}

// ------------------------------------------------------------
//  LES CATÉGORIES — lues sur le `typ` (aucun émetteur n'est changé). L'ordre compte : la première gagne.
//  Un RÉSULTAT (« …_entschieden », « …_genehmigt », « …_freigegeben »…) n'est pas une décision à prendre.
// ------------------------------------------------------------
export const RE_ESKALATION = /eskal|braucht_gf/;
export const RE_RESULTAT = /(entschieden|genehmigt|freigegeben|geprueft|korrigiert|zurueckgenommen|zurueckgezogen|wiederhergestellt|erledigt|abgelehnt$|angenommen|storniert|beendet|bezahlt|_zurueck$)/;
export const RE_ENTSCHEIDUNG = /(freigabe|genehmig|entscheiden|entscheidung|antrag_neu|rueckfrage|stellungnahme_offen|stellungnahme_ohne_antwort|kette_freigabe_noetig|unterschrift_angefordert|lohnabzug|vorschuss|nachtrag_eingereicht|kaution|ausnahme|machbarkeit|^urlaub$|kraftstoff_anfrage$)/;
export const RE_RECHT = /(arbeitsunfall|unfall|notfall|vertrag_endet|vertrag_abgelaufen|dokument_ablauf|tuev|fuehrerschein|unterweisung|au_fehlt|bussgeld|versicherung|frist)/;
export const RE_AUFGABE = /(^aufgabe_|^ziel_|team_anforderung)/;
export const RE_TECHNIK = /(backup|werksreset|recht_geaendert|schalter|push_fehlt|konto|dashboards_zurueckgesetzt|assistent_wache|kv_spiegel|fehler|^err$|daten_unvollstaendig|verlauf_richtiggestellt|protokolle_geloescht|regelwerk|woerterbuch)/;

/** La catégorie d'un avis : eskalation | entscheidung | recht | aufgabe | technik | betrieb. Pure. */
export function noetigKategorie(n) {
  const t = String((n && n.typ) || "").toLowerCase();
  if (RE_ESKALATION.test(t)) return "eskalation";
  if (RE_ENTSCHEIDUNG.test(t) && !RE_RESULTAT.test(t)) return "entscheidung";
  if (RE_RECHT.test(t)) return "recht";
  if (RE_AUFGABE.test(t)) return "aufgabe";
  if (RE_TECHNIK.test(t)) return "technik";
  return "betrieb";
}

const prio = (n) => String((n && n.prioritaet) || "").toLowerCase();
const kritisch = (n) => prio(n) === "kritisch";
const wichtigOderMehr = (n) => ["kritisch", "wichtig", "hoch"].includes(prio(n));

/** Ce que le TRONC COMMUN (`an:"dispo"`) garde, par profil. */
const TRONC = {
  chefin: (n, k) => k === "entscheidung" || k === "eskalation" || (k === "recht" && kritisch(n)),
  teamleiter: (n, k) => k === "aufgabe" || k === "eskalation" || (k === "recht" && kritisch(n)),
  master: (n, k) => k === "technik",
};

// ------------------------------------------------------------
//  08.12.2026 · glocke:push_noetig_1208 (clé SERVEUR, lue aussi ici). Comptage à blanc prod : la GF (compte
//  chefin + einsatzleiter) recevait 214 pushes / 7 j, 214 sous la règle du compte « un profil qui garde suffit ».
//  Clé AN :
//   · l'adresse PERSONNELLE ne passe plus d'office (② devient ②') : seulement kritisch/wichtig, échéance,
//     catégorie ≠ betrieb, ou une MENTION nominative (`…erwaehnung`). Une pure info ne sonne plus ;
//   · pour le push, un compte qui porte un profil de Leitung (master/chefin/teamleiter) est jugé par la
//     Leitung : ses autres profils (einsatzleiter…) ne « gardent » plus une ligne (glockePushNoetig).
//  Miroir SQL : glocke_konto_noetig / glocke_push_noetig (20261208030000), banc m3-glocke-push-1208.
// ------------------------------------------------------------
export const GLOCKE_PUSH_NOETIG_SCHALTER = "glocke:push_noetig_1208";
export const RE_PERSOENLICH = /erwaehnung/;
/** La clé serveur est-elle allumée ? (`streng` forcé pour les bancs ; illisible : AUS.) */
export function kontoStrengAn({ streng } = {}) {
  if (streng !== undefined) return streng === true;
  try { return schalterAn(GLOCKE_PUSH_NOETIG_SCHALTER) === true; } catch { return false; }
}
/** ③ : ce qui mérite d'être porté par une adresse propre (profil ou compte). Pure. */
export function eigenNoetig(n) {
  return wichtigOderMehr(n) || !!(n && n.deadline) || noetigKategorie(n) !== "betrieb";
}
/** ②' : l'adresse personnelle, clé push AN. Pure. */
export function kontoNoetig(n) {
  return eigenNoetig(n) || RE_PERSOENLICH.test(String((n && n.typ) || "").toLowerCase());
}

/** L'avis est-il NÉCESSAIRE à ce profil (règles ②–⑤, sans la date ni le dédoublonnage) ? Pure.
 *  `kontoStreng` (clé glocke:push_noetig_1208) : ②' au lieu de ②. */
export function istNoetig(n, who, { kontoStreng = false } = {}) {
  if (!n || !noetigRolle(who)) return true;
  const drole = who.drole || "master";
  const an = String(n.an || "");
  if (an.startsWith("konto:")) return kontoStreng ? kontoNoetig(n) : true;          // ② / ②'

  const k = noetigKategorie(n);
  if (an === "dispo:" + drole)                                                    // ③
    return wichtigOderMehr(n) || !!n.deadline || k !== "betrieb";
  if (an === "dispo") return TRONC[drole](n, k);                                  // ④
  return false;                                                                   // ⑤ (et les cloches dérivées sans adresse)
}

/** ① — avant le 08.12.2026, sauf un avis ouvert dont l'échéance court encore. Pure. */
export function vorNoetigAb(n) {
  const roh = n && (n.created_at || n.ts);
  if (roh == null || roh === "") return false;   // on ne cache pas ce qu'on ne sait pas dater (règle du 01.11)
  const t = typeof roh === "number" ? roh : Date.parse(String(roh));
  if (!Number.isFinite(t) || t >= NOETIG_AB_MS) return false;
  const d = n.deadline ? Date.parse(String(n.deadline)) : NaN;
  return !(Number.isFinite(d) && d >= NOETIG_AB_MS && istOffen(n));
}

/** ⑥ — la clé d'un SUJET. */
const neutral = (s) => String(s || "").trim().toLowerCase().replace(/\d+/g, "#").replace(/\s+/g, " ");
export function noetigSchluessel(n) {
  return [String(n.typ || ""), glockeRef(n) || "", neutral(n.titel), neutral(n.text)].join("|");
}

/** La liste NÉCESSAIRE, ordre d'origine gardé ; la plus récente de chaque sujet reste. Pure. */
export function glockeNoetig(list, who, { kontoStreng = false } = {}) {
  if (!Array.isArray(list) || !noetigRolle(who)) return list;
  const behalten = list.filter((n) => n && istNoetig(n, who, { kontoStreng }) && !vorNoetigAb(n));
  const juengste = new Map();
  for (const n of behalten) {
    const k = noetigSchluessel(n);
    const alt = juengste.get(k);
    if (!alt || String(n.created_at || "") > String(alt.created_at || "")) juengste.set(k, n);
  }
  const aus = behalten.filter((n) => juengste.get(noetigSchluessel(n)) === n);
  return aus.length === list.length ? list : aus;
}

// ------------------------------------------------------------
//  Le `select` de la requête de la cloche (hooks.js#glockeAbfrage). AUS, ou un autre profil : la fonction
//  d'hier ELLE-MÊME (même identité, `alsGelesenVorStichtag`) — octet pour octet. AN : la même, suivie du
//  tri du nécessaire ; une fonction STABLE par profil (TanStack ne relance `select` que si elle change).
// ------------------------------------------------------------
const selectJeRolle = new Map();
export function glockeSelect(who, { an, streng } = {}) {
  if (!noetigRolle(who) || !glockeNoetigAn({ an })) return alsGelesenVorStichtag;
  const drole = who.drole || "master";
  const kontoStreng = kontoStrengAn({ streng });
  const schluessel = kontoStreng ? drole + "|konto" : drole;
  let f = selectJeRolle.get(schluessel);
  if (!f) {
    const wer = { art: "dispo", drole };
    f = (list) => glockeNoetig(alsGelesenVorStichtag(list), wer, { kontoStreng });
    selectJeRolle.set(schluessel, f);
  }
  return f;
}

// ------------------------------------------------------------
//  LE PUSH (clé glocke:push_noetig_1208) — la règle du COMPTE, référence JS de glocke_push_noetig (SQL).
//  `profile` = les profils Dispo du compte (drole hors Mitarbeiter + droles).
//   · aucun profil de Leitung : le push part (inchangé) ;
//   · konto:<id> : ②' (kontoNoetig) ;
//   · dispo : la règle du tronc d'au moins un profil de Leitung du compte ;
//   · dispo:<p>, p profil du compte : ③ si p est de Leitung (istNoetig), ③ aussi sinon (eigenNoetig) ;
//   · dispo:<autre> : non si le compte est master (⑤), sinon inchangé ;
//   · ma:, global, sans adresse : inchangé.
// ------------------------------------------------------------
export function glockePushNoetig(n, profile) {
  const p = [...new Set((profile || []).filter(Boolean))];
  const leitung = p.filter((d) => NOETIG_ROLLEN.includes(d));
  if (!n || !leitung.length) return true;
  const an = String(n.an || "");
  if (an.startsWith("konto:")) return kontoNoetig(n);
  if (an === "dispo") return leitung.some((d) => istNoetig(n, { art: "dispo", drole: d }));
  if (an.startsWith("dispo:")) {
    const ziel = an.slice(6);
    if (p.includes(ziel)) return eigenNoetig(n);
    return !leitung.includes("master");
  }
  return true;
}
