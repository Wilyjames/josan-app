// ============================================================
//  TAGESBERICHT · G2 — ABLAUF : LA LOGIQUE PURE DES CHAÎNES DE FONCTIONS (clé tagesbericht:ablauf).
//  Concept v7 §4 G ; T6 §2.3. Aucune écriture ici, aucun réseau : des refus nommés et des formes.
//
//  · Un MODÈLE (« Ablaufvorlage », serveur 20261125270000) = { id, name, version, schritte:[{ nr, funktion_id,
//    titel, frist_werktage }] } : une LISTE de 1 à 8 étapes, sans retour (nr = 1, 2, 3 … ; aucun champ
//    « zurück », « nächster », « Link », « Ablauf »), sans récursion (une étape ne démarre jamais une chaîne,
//    une tâche née d'une chaîne n'en démarre jamais une autre).
//  · Une CHAÎNE en cours = un dossier `funktion_folge` de state:ketten (src/lib/ketten) dont le contexte porte
//    une COPIE FIGÉE (`folge`) des étapes, prise au départ : modifier le modèle ensuite ne touche pas le dossier.
//  · Chaque étape = UNE tâche (state:koordination.todos), id DÉTERMINISTE `kette:<dossier>:folge_<nr>`,
//    adressée à la personne qui porte la fonction ce jour-là (tagesbericht_ablauf_traeger, règle de D1 côté serveur), Frist =
//    jour du relais + frist_werktage jours ouvrés (lundi–vendredi hors fériés RP).
//  · RELAIS PAR GESTE : « Erledigt melden und an ‹Funktion› weitergeben » (SAMMEL_JA_ERLAUBT reste false).
//    Sans ce geste, l'étape suivante ATTEND (« wartet auf Weitergabe »).
//  · P5 : une étape vers une fonction de paie n'est qu'un TEXTE de tâche — aucune tâche de chaîne ne porte
//    de lien, de vue, de cible ou de porte vers un écran ou une donnée (`folgeAufgabeEntwurf`, liste fermée).
//  Aucun nom de personne, aucun montant ici.
// ============================================================
import { ohneZusatz } from "../../lib/ablaufZusatz.js"; import { ausfuehrungsSchluessel } from "../../lib/ketten/kette.js";
import { berlinTagPlus } from "../../lib/dates.js";
import { feiertageRP, istWochenende } from "./logic.js";
import { profilEmpfangAn, istAblaufProfil, LEITUNG_ROLLE } from "./profilEmpfang.js";   // PROFIL lot 1 (06.12) : clé netz:profil_empfang_1206 (AUS : rien ne change)
import { profilTeileAn, TEILE_MIN, TEILE_MAX } from "./profilEmpfang.js";   // M3-P2 (07.12) lot 2 : clé netz:profil_teile_1206 (AUS : rien ne change)
import { beschreibungZusatz } from "./ablaufSicht.js";   // M3-AS (07.12) : clé tagesbericht:ablauf_sicht_1207 (AUS : "" — la tâche d'hier)

/** Le code générique de la chaîne dans state:ketten. */
export const FOLGE_KETTE = "funktion_folge";
/** Le code d'étape d'une chaîne de fonctions. */
export const folgeSchrittCode = (nr) => `folge_${Number(nr)}`;
/** La condition annoncée d'une étape (sa tâche est faite). */
export const folgeBedingung = (nr) => `folge_${Number(nr)}_fertig`;
export const ABLAUF_MAX_SCHRITTE = 8;
export const FRIST_WERKTAGE_MAX = 30;
/** Les seules clés d'une étape de modèle (forme fermée, la même que le serveur). */
// NETZ 1a (28.11, 20261128900100) : `aufgabe_id`, FACULTATIF — l'Aufgabe (tagesbericht_themen) que l'étape exécute.
export const SCHRITT_FELDER = Object.freeze(["nr", "funktion_id", "titel", "frist_werktage", "aufgabe_id"]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** Les seules clés d'un modèle envoyé au serveur. */
export const ABLAUF_FELDER = Object.freeze(["id", "name", "version", "schritte", "archiviert"]);
/** Les champs d'une tâche de chaîne (liste FERMÉE : aucun lien, aucune vue, aucune cible — P5). */
export const FOLGE_AUFGABE_FELDER = Object.freeze(["id", "titel", "besitzerId", "besitzerRolle", "prioritaet", "status",
  "quelle", "gesetztVon", "zugewiesenVon", "refTabelle", "refId", "deadline", "abhaengigVon", "beschreibung"]);
/** Le libellé du geste de relais (avec ‹Funktion›). */
export const WEITERGEBEN_LABEL = "Erledigt melden und an {funktion} weitergeben";
export const ERLEDIGT_LABEL = "Erledigt melden";

/** Pourquoi un modèle, un départ ou un relais est refusé. Textes sans chiffre ni nom. */
export const ABLAUF_REFUS = Object.freeze({
  ohne_modell: "Ohne Ablauf wird keine Kette gestartet.",
  id: "Die Kennung des Ablaufs ist ungültig (Kleinbuchstaben, Ziffern, Unterstrich).",
  name: "Der Ablauf braucht einen Namen.",
  leer: "Ein Ablauf hat mindestens einen Schritt.",
  zu_lang: "Ein Ablauf hat höchstens acht Schritte.",
  reihenfolge: "Die Schritte folgen der Reihe nach: kein Rücksprung.",
  unbekanntes_feld: "Ein Schritt kennt nur Funktion, Titel und Frist: kein Rücksprung, kein Ablauf im Ablauf, kein Link.",
  funktion_unbekannt: "Diese Funktion gibt es nicht.",
  funktion_archiviert: "Diese Funktion ist archiviert.",
  titel: "Jeder Schritt braucht einen Titel.",
  frist: "Die Frist ist eine ganze Zahl von Werktagen, höchstens dreißig.",
  aufgabe: "Die Aufgabe dieses Schritts ist ungültig.",
  profil: "Dieses Profil kann keinen Schritt übernehmen.",   // PROFIL lot 1 (clé AN seulement)
  teile: "Die Teile eines Schritts sind ungültig: zwei bis vier, jedes mit einem anderen Profil, einem Titel und einer Frist – und dann kein Profil am Schritt selbst.",   // M3-P2 lot 2 (clé AN seulement)
  archiviert: "Dieser Ablauf ist archiviert.",
  ohne_anlass: "Ohne Anlass wird keine Kette gestartet.",
  rekursion: "Eine Aufgabe aus einer Kette startet keine weitere Kette.",
  nicht_besetzt: "Die Funktion ist an diesem Tag nicht besetzt.",
  mehrdeutig: "Die Funktion hat an diesem Tag mehr als einen Träger: die Geschäftsführung klärt die Zuordnung.",
  empfaenger_ungelesen: "Wer die Funktion heute trägt, konnte nicht gelesen werden.",
  // E1 (28.11) : le serveur refuse (42501) la lecture du porteur suivant à qui ne porte pas SON étape ce jour (DSGVO R3) —
  // ce n'est pas une panne de lecture : on dit quoi faire.
  nicht_traeger_heute: "Weitergeben kann nur, wer diesen Schritt heute trägt. Bitte „Erledigt melden“ – die Geschäftsführung gibt weiter.",
  kette_unbekannt: "Diese Kette ist nicht bekannt.",
  kette_abgebrochen: "Diese Kette ist abgebrochen.",
  nicht_dein_schritt: "Dieser Schritt ist nicht deine Aufgabe.",
  schon_erledigt: "Dieser Schritt ist schon erledigt.",
  vorgaenger_offen: "Ein vorhergehender Schritt ist noch nicht erledigt.",
});
export const ablaufRefus = (code, extra) => ({ refus: { code, text: ABLAUF_REFUS[code], ...(extra || null) } });

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const ganz = (v) => typeof v === "number" && Number.isInteger(v);

/**
 * Le modèle est-il recevable ? (la même règle que le serveur, pour dire non AVANT d'envoyer)
 * `funktionen` : [{ id, archiviert? | archiviert_am? }] du référentiel ; absent = non vérifié ici (le serveur juge).
 * → { ok: true } | { refus: { code, text, nr? } }
 */
export function ablaufPruefen(modell, { funktionen = null } = {}) {
  const m = istObjekt(modell) ? modell : null;
  if (!m) return ablaufRefus("ohne_modell");
  if (txt(m.name).length < 1 || txt(m.name).length > 80) return ablaufRefus("name");
  if (!/^[a-z0-9_]{2,40}$/.test(txt(m.id))) return ablaufRefus("id");
  const ss = liste(m.schritte);
  if (!ss.length) return ablaufRefus("leer");
  if (ss.length > ABLAUF_MAX_SCHRITTE) return ablaufRefus("zu_lang");
  const fk = Array.isArray(funktionen) ? new Map(funktionen.filter(Boolean).map((f) => [txt(f.id), f])) : null;
  for (let i = 0; i < ss.length; i += 1) {
    const s = ss[i];
    const nr = i + 1;
    if (!istObjekt(s)) return ablaufRefus("unbekanntes_feld", { nr });
    if (Object.keys(s).some((k) => !SCHRITT_FELDER.includes(k) && !(k === "profil" && profilEmpfangAn()) && !(k === "teile" && profilTeileAn()))) return ablaufRefus("unbekanntes_feld", { nr });   // PROFIL lot 1 : `profil` seulement clé AN (hier : SCHRITT_FELDER seul)   // M3-P2 lot 2 : `teile` seulement clé AN
    if (s.nr !== nr) return ablaufRefus("reihenfolge", { nr });
    if (fk) {
      const f = fk.get(txt(s.funktion_id));
      if (!f) return ablaufRefus("funktion_unbekannt", { nr });
      if (f.archiviert === true || !!f.archiviert_am) return ablaufRefus("funktion_archiviert", { nr });
    } else if (!txt(s.funktion_id)) return ablaufRefus("funktion_unbekannt", { nr });
    if (typeof s.titel !== "string" || txt(s.titel).length < 1 || txt(s.titel).length > 120) return ablaufRefus("titel", { nr });
    if (!ganz(s.frist_werktage) || s.frist_werktage < 0 || s.frist_werktage > FRIST_WERKTAGE_MAX) return ablaufRefus("frist", { nr });
    if (s.aufgabe_id != null && !UUID_RE.test(txt(s.aufgabe_id))) return ablaufRefus("aufgabe", { nr });
    if (s.profil != null && !istAblaufProfil(s.profil)) return ablaufRefus("profil", { nr });   // PROFIL lot 1 (clé AUS : déjà refusé plus haut, champ inconnu)
    if (s.teile != null && !teileGueltig(s)) return ablaufRefus("teile", { nr });   // M3-P2 lot 2 (clé AUS : déjà refusé plus haut, champ inconnu)
  }
  return { ok: true };
}

/** M3-P2 lot 2 : les parties d'une étape sont-elles recevables ? (la règle du serveur, netz_teile_pruefen) */
const TEIL_FELDER = Object.freeze(["profil", "titel", "frist_werktage"]);
function teileGueltig(s) {
  const tt = s.teile;
  if (!Array.isArray(tt) || tt.length < TEILE_MIN || tt.length > TEILE_MAX || s.profil != null) return false;
  const gesehen = new Set();
  for (const t of tt) {
    if (!istObjekt(t) || Object.keys(t).some((k) => !TEIL_FELDER.includes(k))) return false;
    if (!istAblaufProfil(t.profil) || gesehen.has(t.profil)) return false;
    gesehen.add(t.profil);
    if (typeof t.titel !== "string" || txt(t.titel).length < 1 || txt(t.titel).length > 120) return false;
    if (!ganz(t.frist_werktage) || t.frist_werktage < 0 || t.frist_werktage > FRIST_WERKTAGE_MAX) return false;
  }
  return true;
}

/** M3-P2 lot 2 : `{ teile }` si la clé est AN et que l'étape porte des parties ; sinon `{}` (la forme d'avant). Fristen : nombres. */
export function teileFeld(s) {
  if (!s || !profilTeileAn() || !Array.isArray(s.teile) || !s.teile.length) return {};
  return { teile: s.teile.map((t) => ({ profil: txt(t && t.profil), titel: txt(t && t.titel),
    frist_werktage: Number.isFinite(Number(t && t.frist_werktage)) ? Number(t.frist_werktage) : 0 })) };
}

/** M3-P2 lot 2 : les parties d'une étape (copie figée ou modèle), ou null (clé AUS, étape sans parties). */
export function schrittTeile(s) {
  return s && profilTeileAn() && Array.isArray(s.teile) && s.teile.length ? s.teile : null;
}

/** PROFIL lot 1 : `{ profil }` si la clé est AN et que l'étape porte un profil de la liste ; sinon `{}` (la forme d'hier). */
export function profilFeld(s) {
  return s && profilEmpfangAn() && istAblaufProfil(s.profil) ? { profil: s.profil } : {};
}

/** Le modèle tel qu'il part au serveur : seulement les clés du contrat, étapes renumérotées dans l'ordre. */
export function ablaufNutzlast(modell) {
  const m = istObjekt(modell) ? modell : {};
  return {
    id: txt(m.id), name: txt(m.name), version: m.version == null ? null : Number(m.version),
    archiviert: m.archiviert === true,
    schritte: liste(m.schritte).map((s, i) => ({
      nr: i + 1, funktion_id: txt(s && s.funktion_id), titel: txt(s && s.titel),
      frist_werktage: Number.isFinite(Number(s && s.frist_werktage)) ? Number(s.frist_werktage) : 0,
      // l'ancre n'est envoyée que si l'étape en porte une : un modèle sans ancre part exactement comme avant
      ...(s && txt(s.aufgabe_id) ? { aufgabe_id: txt(s.aufgabe_id) } : {}),
      ...profilFeld(s),   // PROFIL lot 1 : clé AUS ou sans profil → rien (hier : —)
      ...teileFeld(s),   // M3-P2 lot 2 : clé AUS ou sans parties → rien
    })),
  };
}

/**
 * R1 (M3 t24p, 28.11) — LE ROUND-TRIP DE L'ÉCRAN GARDE L'ANCRE. Les étapes du formulaire repartent avec leur
 * `aufgabe_id` : modifier un modèle ancré à l'écran n'efface plus ses ancres sans le dire.
 */
export function schritteAusFormular(schritte) {
  return liste(schritte).map((s, i) => ({
    nr: i + 1, funktion_id: s && s.funktion_id, titel: String((s && s.titel) || "").trim(),
    frist_werktage: Number(s && s.frist_werktage),
    ...(s && txt(s.aufgabe_id) ? { aufgabe_id: txt(s.aufgabe_id) } : {}),
    ...profilFeld(s),   // PROFIL lot 1 (hier : —)
    ...teileFeld(s),   // M3-P2 lot 2
  }));
}

/**
 * Un champ d'étape changé au formulaire. L'ancre appartient à la fonction de l'étape (le serveur refuse une
 * Aufgabe d'une autre fonction) : changer la FONCTION retire l'ancre ; tout autre champ la garde.
 */
export function schrittFeldSetzen(schritt, feld, wert) {
  const s = istObjekt(schritt) ? schritt : {};
  const neu = { ...s, [feld]: wert };
  if (feld === "funktion_id" && txt(wert) !== txt(s.funktion_id)) delete neu.aufgabe_id;
  return neu;
}

/** G4 (M3 t25p) : « Verknüpfung lösen » — l'étape sans son ancre (le reste intact). */
export function ankerLoesen(schritt) {
  const s = istObjekt(schritt) ? { ...schritt } : {};
  delete s.aufgabe_id;
  return s;
}
/** G4 : le refus du serveur pour une ancre (Aufgabe archivée, inconnue ou d'une autre fonction) dit quoi faire. */
export const ANKER_HINWEIS = "Die verknüpfte Aufgabe ist archiviert oder gehört zu einer anderen Funktion: bei diesem Schritt „Verknüpfung lösen“ wählen und erneut speichern.";
export function ankerFehlerText(fehler) {
  const t = txt(fehler);
  return /Aufgabe (unbekannt|\(Kennung\))/.test(t) ? `${t} — ${ANKER_HINWEIS}` : t;
}

/** Une kennung lisible tirée d'un nom (« Monatsabschluss Büro » → « monatsabschluss_buero »). */
export function kennungAus(name) {
  const s = txt(name).toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40).replace(/_+$/g, "");
  return s.length >= 2 ? s : "";
}

/**
 * LA COPIE FIGÉE prise au départ : ce que le dossier garde du modèle, et rien d'autre. Un objet gelé en
 * profondeur ; les noms de fonction viennent du référentiel lu (ou de l'id, faute de mieux).
 */
export function ablaufKopie(modell, funktionen = null) {
  const m = istObjekt(modell) ? modell : {};
  const namen = new Map(liste(funktionen).filter(Boolean).map((f) => [txt(f.id), txt(f.name)]));
  return Object.freeze({
    modell: Object.freeze({ id: txt(m.id), version: Number(m.version) || 1, name: txt(m.name) }),
    schritte: Object.freeze(liste(m.schritte).map((s, i) => Object.freeze({
      nr: i + 1, funktion_id: txt(s.funktion_id), funktion_name: namen.get(txt(s.funktion_id)) || txt(s.funktion_id),
      titel: txt(s.titel), frist_werktage: Number(s.frist_werktage) || 0,
      ...(txt(s.aufgabe_id) ? { aufgabe_id: txt(s.aufgabe_id) } : {}),
      ...profilFeld(s),   // PROFIL lot 1 : la copie figée garde le profil (hier : —)
      ...(teileFeld(s).teile ? { teile: Object.freeze(teileFeld(s).teile.map((t) => Object.freeze(t))) } : {}),   // M3-P2 lot 2 : la copie figée garde les parties
    }))),
  });
}

/** Un anlass (texte court de la GF) → la clé du dossier (même anlass = même dossier, rejouer ne double rien). */
export function anlassSchluessel(anlass) {
  return kennungAus(anlass);
}

/**
 * Le contexte d'un dossier `funktion_folge` est-il complet ? → null | code de refus.
 * { folge: copie figée, anlass, ausloeser? } ; `ausloeser.refTabelle === "ketten"` = une tâche née d'une
 * chaîne : refusé (pas de récursion).
 */
export function folgeKontextFehler(kontext) {
  const k = istObjekt(kontext) ? kontext : null;
  if (!k || !istObjekt(k.folge) || !istObjekt(k.folge.modell) || !/^[a-z0-9_]{2,40}$/.test(txt(k.folge.modell.id))) return "ohne_modell";
  const ss = liste(k.folge.schritte);
  if (!ss.length) return "leer";
  if (ss.length > ABLAUF_MAX_SCHRITTE) return "zu_lang";
  if (ss.some((s, i) => !istObjekt(s) || s.nr !== i + 1)) return "reihenfolge";
  if (ss.some((s) => !txt(s.funktion_id) || !txt(s.titel))) return "titel";
  if (istObjekt(k.ausloeser) && txt(k.ausloeser.refTabelle) === "ketten") return "rekursion";
  if (!anlassSchluessel(k.anlass)) return "ohne_anlass";
  return null;
}

/** La partie variable de l'id du dossier : `<modell>:<anlass>` (le moteur la préfixe de `funktion_folge:`). */
export const folgeDossierTeil = (kontext) =>
  `${txt(kontext && kontext.folge && kontext.folge.modell && kontext.folge.modell.id)}:${anlassSchluessel(kontext && kontext.anlass)}`;

/** L'id de la tâche d'une étape : la clé d'exécution du moteur (rejouer = la même tâche). */
export const folgeAufgabeId = (ketteId, nr) => ausfuehrungsSchluessel(ketteId, folgeSchrittCode(nr));

/** L'étape `nr` de la copie figée, ou null. */
export function folgeSchritt(kette, nr) {
  const ss = liste(kette && kette.kontext && kette.kontext.folge && kette.kontext.folge.schritte);
  return ss.find((s) => s && s.nr === Number(nr)) || null;
}

/** Le numéro d'étape d'une tâche de chaîne (« kette:<dossier>:folge_<n> »), ou null.
 *  M3-P2 lot 2 (clé AN) : aussi « …:folge_<n>:teil_<k> » (la tâche d'une partie). Clé AUS : la règle d'hier. */
export function folgeNrVonAufgabe(aufgabe) {
  const m = (profilTeileAn() ? /:folge_(\d+)(?::teil_\d+)?$/ : /:folge_(\d+)$/).exec(txt(aufgabe && aufgabe.id));
  return m ? Number(m[1]) : null;
}

/** M3-P2 lot 2 : l'id de la tâche de la partie k de l'étape nr. */
export const teilAufgabeId = (ketteId, nr, k) => `${folgeAufgabeId(ketteId, nr)}:teil_${Number(k)}`;

/** M3-P2 lot 2 : le numéro de partie d'une tâche (« …:folge_<n>:teil_<k> »), ou null (clé AUS : toujours null). */
export function teilNrVonAufgabe(aufgabe) {
  if (!profilTeileAn()) return null;
  const m = /:folge_\d+:teil_(\d+)$/.exec(txt(aufgabe && aufgabe.id));
  return m ? Number(m[1]) : null;
}

/** M3-P2 lot 2 : les parties de l'étape nr encore ouvertes (numéros), hors `ohneId` (la tâche qu'on vient de faire). */
export function teileOffen(kette, nr, todos, ohneId = null) {
  const tt = schrittTeile(folgeSchritt(kette, nr));
  if (!tt) return [];
  const nachId = new Map(liste(todos).filter(Boolean).map((t) => [t.id, t]));
  return tt.map((_, i) => i + 1).filter((k) => {
    const id = teilAufgabeId(kette.id, nr, k);
    return id !== txt(ohneId) && !aufgabeFertig(nachId.get(id));
  });
}

/** Ce jour est-il ouvré (lundi–vendredi, hors fériés RP) ? */
export function istWerktag(datum) {
  const d = txt(datum);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  return !istWochenende(d) && !feiertageRP(Number(d.slice(0, 4))).has(d);
}

/** Le jour ouvré `n` jours ouvrés après `datum` (n = 0 : `datum` s'il est ouvré, sinon le suivant ouvré). */
export function werktagePlus(datum, n) {
  let d = txt(datum);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return "";
  let rest = Math.max(0, Math.floor(Number(n) || 0));
  while (!istWerktag(d)) d = berlinTagPlus(d, 1);
  while (rest > 0) { d = berlinTagPlus(d, 1); if (istWerktag(d)) rest -= 1; }
  return d;
}

const FERTIG = ["erledigt", "geprueft"];
const ABGEBROCHEN = ["storniert", "verworfen"];
export const aufgabeFertig = (t) => !!t && FERTIG.includes(t.status);

/**
 * La réponse du serveur (tagesbericht_ablauf_empfaenger) → le destinataire unique, ou le refus nommé.
 * Le serveur suit la règle de D1 (tagesbericht_traeger_am) : 0 ou 1 porteur, jamais plus — 0 → nicht_besetzt
 * (personne, konflikt de D1 compris). ≥ 2 n'arrive plus du serveur : la branche « mehrdeutig » reste une garde
 * du client (aucun choix au hasard si un serveur fautif en rendait deux).
 */
export function empfaengerAus(antwort) {
  if (istObjekt(antwort) && typeof antwort.fehler === "string" && String(antwort.code) === "42501") return ablaufRefus("nicht_traeger_heute");
  if (!istObjekt(antwort) || typeof antwort.fehler === "string") return ablaufRefus("empfaenger_ungelesen");
  const ids = liste(antwort.empfaenger).map(txt).filter(Boolean);
  if (!ids.length) return ablaufRefus("nicht_besetzt");
  if (ids.length > 1) return ablaufRefus("mehrdeutig");
  return { id: ids[0] };
}

/**
 * La tâche d'une étape — liste FERMÉE de champs (P5 : ni lien, ni vue, ni cible). `von` / `drole` : qui la pose
 * (la GF au départ, la personne qui relaie ensuite) ; `vorgaengerId` : la tâche de l'étape d'avant
 * (`abhaengigVon` : la tâche ne se déclare pas faite tant que la précédente est ouverte).
 */
export function folgeAufgabeEntwurf({ kette, nr, empfaengerId, von = null, drole = null, heute, vorgaengerId = null, rolle = null, teil = null }) {   // PROFIL lot 1 : `rolle` (tâche du profil) ; null = la tâche d'hier   // M3-P2 lot 2 : `teil` (k) ; null = la tâche d'avant
  const s0 = folgeSchritt(kette, nr);
  if (!s0) return null;
  const tt = teil != null ? schrittTeile(s0) : null;   // M3-P2 lot 2 : la partie k (clé AN) — sinon l'étape d'avant
  const t = tt ? tt[Number(teil) - 1] : null;
  if (tt && !t) return null;   // une partie qui n'existe pas (clé AUS ou étape sans parties : `teil` ignoré, la tâche d'avant)
  const s = t ? { titel: t.titel, frist_werktage: t.frist_werktage } : s0;
  const modell = (kette.kontext.folge.modell || {});
  const entwurf = {
    id: t ? teilAufgabeId(kette.id, nr, teil) : folgeAufgabeId(kette.id, nr),
    titel: s.titel,
    besitzerId: rolle ? null : txt(empfaengerId),   // PROFIL lot 1 : une tâche de profil n'a pas de personne (hier : txt(empfaengerId))
    besitzerRolle: rolle ? txt(rolle) : null,   // PROFIL lot 1 (hier : null)
    prioritaet: "wichtig",
    status: "zugewiesen",
    quelle: "zugewiesen",
    gesetztVon: txt(von) || null,
    zugewiesenVon: txt(drole) || null,
    refTabelle: "ketten",
    refId: kette.id,
    deadline: werktagePlus(heute, fristWirkt("schritt", `${txt(modell.id)}#${Number(nr)}`, s.frist_werktage, { einheit: "werktage", ...fristOrt({ projekt: kette.kontext && kette.kontext.baustelle, profil: t ? t.profil : (rolle || s0.profil) }) })),   // Z1 (13.12) zwilling:fristen_wirken_1213 : la Frist réglée de l'étape (AUS ou absente : celle du modèle, à l'identique)   // Z1-HF4 l. 210 : portées projet / profil sous zwilling:fristen_portee_1213 (AUS : {} — l'appel d'hier)
    abhaengigVon: txt(vorgaengerId) || null,
    // un texte, jamais un lien (P5) : le nom de la chaîne et le numéro d'étape
    beschreibung: `${ohneZusatz(txt(modell.name))} · ${nr}/${liste(kette.kontext.folge.schritte).length}${t ? ` · Teil ${Number(teil)}/${tt.length}` : ""}${beschreibungZusatz(kette, { funktion_id: s0.funktion_id, profil: t ? t.profil : (rolle || s0.profil) })}`,   // M3-P2 lot 2 (hier : sans « · Teil »)   // M3-AS (07.12) : « · Anlass: … · Wo? … » sous tagesbericht:ablauf_sicht_1207 (AUS : "")
  };
  return Object.fromEntries(FOLGE_AUFGABE_FELDER.map((k) => [k, entwurf[k]]));
}

/** Les tâches de chaîne ouvertes d'un compte (le porteur voit SES étapes, jamais les autres porteurs). */
export function meineFolgeAufgaben(todos, kontoId, rollen = null) {
  const ich = txt(kontoId);
  if (!ich) return [];
  const rr = profilEmpfangAn() ? liste(rollen).map(txt).filter(Boolean) : [];   // PROFIL lot 1 : clé AUS → [] (le filtre d'hier)
  return liste(todos).filter((t) => t && t.refTabelle === "ketten" && txt(t.refId).startsWith(FOLGE_KETTE + ":")
    && (txt(t.besitzerId) === ich || istProfilAufgabeVon(t, rr)) && !FERTIG.includes(t.status) && !ABGEBROCHEN.includes(t.status)
    && folgeNrVonAufgabe(t) != null);
}

/** PROFIL lot 1 : une tâche de chaîne posée au PROFIL (sans personne) dont je porte le rôle. */
function istProfilAufgabeVon(t, rollen) {
  return !txt(t && t.besitzerId) && !!txt(t && t.besitzerRolle) && liste(rollen).includes(txt(t.besitzerRolle));
}

/** PROFIL lot 1 : les étapes de MON profil déjà faites (par moi ou un autre membre — jamais son nom), depuis `seit`
 *  (AAAA-MM-JJ, jour de Berlin de erledigtAm). Clé AUS : []. */
export function imProfilErledigt(todos, rollen, seit) {
  if (!profilEmpfangAn()) return [];
  const rr = liste(rollen).map(txt).filter(Boolean);
  const ab = txt(seit);
  return liste(todos).filter((t) => t && t.refTabelle === "ketten" && txt(t.refId).startsWith(FOLGE_KETTE + ":")
    && istProfilAufgabeVon(t, rr) && FERTIG.includes(t.status) && folgeNrVonAufgabe(t) != null
    && (!ab || txt(t.erledigtAm).slice(0, 10) >= ab));
}

/**
 * PROFIL lot 1 : la réponse du serveur (netz_profil_empfang) → le rôle qui reçoit l'étape : le profil s'il a un membre
 * actif, sinon la Leitung (`ohneMitglied`). Lecture tombée : refus `empfaenger_ungelesen` (rien n'est écrit).
 */
export function profilEmpfaengerAus(antwort, profil) {
  if (!istObjekt(antwort) || typeof antwort.fehler === "string" || antwort.profil !== profil || typeof antwort.anzahl !== "number") return ablaufRefus("empfaenger_ungelesen");
  if (antwort.anzahl > 0) return { rolle: profil };
  // M3-P2 (07.12), constat (b) : profil vide → la MÊME personne que la cloche du moteur, le porteur de la fonction Leitung
  // (`leitung`, rendu par le serveur) ; le rôle Geschäftsführung seulement sans porteur (hier : toujours le rôle chefin)
  return UUID_RE.test(txt(antwort.leitung)) ? { id: txt(antwort.leitung), ohneMitglied: true } : { rolle: LEITUNG_ROLLE, ohneMitglied: true };
}

/** PROFIL lot 1 : l'étape va-t-elle à un profil ? (clé AN et profil de la liste) */
export const schrittMitProfil = (s) => !!s && profilEmpfangAn() && istAblaufProfil(s.profil);

/**
 * L'état VIVANT de chaque étape, lu sur les tâches (la vérité des relais faits par geste) :
 *  erledigt (tâche faite) · offen (tâche posée, ouverte) · storniert · wartet (l'étape d'avant est faite, la
 *  tâche n'est pas posée : « wartet auf Weitergabe ») · spaeter (l'étape d'avant n'est pas faite).
 * `nachziehen` : la tâche existe mais le dossier ne la connaît pas encore (relais par geste à inscrire).
 */
export function folgeLage(kette, todos) {
  const ss = liste(kette && kette.kontext && kette.kontext.folge && kette.kontext.folge.schritte);
  const nachId = new Map(liste(todos).filter(Boolean).map((t) => [t.id, t]));
  let vorFertig = true;
  return ss.map((s) => {
    const tt = schrittTeile(s);   // M3-P2 lot 2 : étape à parties → sa lage est celle de TOUTES ses parties (clé AUS : null)
    if (tt) {
      const teile = tt.map((p, i) => {
        const a = nachId.get(teilAufgabeId(kette.id, s.nr, i + 1)) || null;
        return { k: i + 1, profil: p.profil, titel: p.titel, aufgabe: a,
          stand: a ? (FERTIG.includes(a.status) ? "erledigt" : ABGEBROCHEN.includes(a.status) ? "storniert" : "offen") : null };
      });
      const da = teile.filter((x) => x.aufgabe);
      const st0 = (liste(kette.schritte).find((x) => x && x.code === folgeSchrittCode(s.nr)) || {}).stand || null;
      let stand0;
      if (da.length === teile.length && teile.every((x) => x.stand === "erledigt")) stand0 = "erledigt";
      else if (da.length && da.every((x) => x.stand === "storniert")) stand0 = "storniert";
      else if (da.length) stand0 = "offen";
      else stand0 = vorFertig ? "wartet" : "spaeter";
      const a0 = da.length ? da[0].aufgabe : null;
      vorFertig = stand0 === "erledigt";
      return { nr: s.nr, funktion_id: s.funktion_id, funktion_name: s.funktion_name, titel: s.titel,
        frist_werktage: s.frist_werktage, stand: stand0, aufgabe: a0, dossierStand: st0,
        nachziehen: !!a0 && st0 !== "erledigt", teile };
    }
    const t = nachId.get(folgeAufgabeId(kette.id, s.nr)) || null;
    const st = (liste(kette.schritte).find((x) => x && x.code === folgeSchrittCode(s.nr)) || {}).stand || null;
    let stand;
    if (t && FERTIG.includes(t.status)) stand = "erledigt";
    else if (t && ABGEBROCHEN.includes(t.status)) stand = "storniert";
    else if (t) stand = "offen";
    else stand = vorFertig ? "wartet" : "spaeter";
    const zeile = { nr: s.nr, funktion_id: s.funktion_id, funktion_name: s.funktion_name, titel: s.titel,
      frist_werktage: s.frist_werktage, stand, aufgabe: t, dossierStand: st,
      nachziehen: !!t && st !== "erledigt" };
    vorFertig = stand === "erledigt";
    return zeile;
  });
}

/**
 * Le relais par geste, décidé AVANT toute écriture : la tâche est-elle la mienne, ouverte, l'étape suivante
 * existe-t-elle ? → { nr, naechster: étape | null } | { refus }
 */
export function weitergabePruefen({ kette, aufgabe, kontoId, rollen = null, katalogDarf = false }) {   // PROFIL lot 1 : `rollen` (clé AN) · Z1 (13.12) : `katalogDarf` — le serveur a dit oui par le catalogue (clé zwilling:schliessen_katalog_1213 ; absent : hier)
  if (!kette) return ablaufRefus("kette_unbekannt");
  if (kette.abgebrochen) return ablaufRefus("kette_abgebrochen");
  const nr = folgeNrVonAufgabe(aufgabe);
  const teil = teilNrVonAufgabe(aufgabe);   // M3-P2 lot 2 : la tâche d'une partie (clé AUS : null)
  const tt = teil != null ? schrittTeile(folgeSchritt(kette, nr)) : null;
  if (teil != null && (!tt || teil < 1 || teil > tt.length || txt(aufgabe.id) !== teilAufgabeId(kette.id, nr, teil))) return ablaufRefus("nicht_dein_schritt");
  if (nr == null || !folgeSchritt(kette, nr) || (teil == null && txt(aufgabe.id) !== folgeAufgabeId(kette.id, nr))) return ablaufRefus("nicht_dein_schritt");   // M3-P2 lot 2 (hier : sans « teil == null && »)
  if (!txt(kontoId) || (txt(aufgabe.besitzerId) !== txt(kontoId) && katalogDarf !== true
    && !(profilEmpfangAn() && istProfilAufgabeVon(aufgabe, liste(rollen).map(txt))))) return ablaufRefus("nicht_dein_schritt");   // PROFIL lot 1 : ou membre du profil (hier : la personne seule)
  if (ABGEBROCHEN.includes(aufgabe.status)) return ablaufRefus("nicht_dein_schritt");
  return { nr, naechster: folgeSchritt(kette, nr + 1), ...(teil != null ? { teil } : {}) };   // M3-P2 lot 2 (hier : { nr, naechster })
}

/** Le libellé du geste, ‹Funktion› remplacée (le nom de la fonction suivante ; sans suivante : « Erledigt melden »). */
export function weitergebenText(naechster) {
  return naechster ? WEITERGEBEN_LABEL.replace("{funktion}", txt(naechster.funktion_name) || txt(naechster.funktion_id)) : ERLEDIGT_LABEL;
}
import { fristWirkt, fristOrt } from "../zwillingRegler/leitstand/fristenWirken.js";   // Z1 (13.12) : clé zwilling:fristen_wirken_1213 — import en bas (aucune ligne décalée)
