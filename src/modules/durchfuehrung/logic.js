// ============================================================
//  DURCHFÜHRUNG — le constat APRÈS coup (Wortlaut 24.07) :
//    « le einsatzplaner doit pouvoir dire signifier a la fin si le
//      mitarbeiter a fait le schicht ou pas »
//
//  À NE PAS CONFONDRE avec la Bestätigung : celle-ci est une PROMESSE, faite
//  AVANT par le Mitarbeiter (« je viendrai »). Ici c'est un CONSTAT, fait
//  APRÈS par l'Einsatzplaner (« il est venu / il n'est pas venu »). Un MA
//  peut avoir bestätigt puis ne pas être venu — les deux informations sont
//  donc distinctes et doivent coexister.
//
//  À NE PAS CONFONDRE non plus avec le statut de la Schicht (D.status :
//  Erfolgreich / Ausfallschicht / Storniert), qui vaut pour le CHANTIER
//  entier. Le constat est PAR MITARBEITER : sur trois personnes planifiées,
//  une seule peut ne pas s'être présentée.
//
//  Clé de Schicht : la MÊME que la Bestätigung (`b<block>:t<tag>:p<pi>`) —
//  les deux volets parlent ainsi du même objet.
//  Logique pure (aucun React, aucune écriture).
// ============================================================
import { clean, namensSchluessel } from "../../lib/format.js";
import { dayDate } from "../../lib/dates.js";
import { statusWirkung } from "../../lib/lohn.js";

export const DURCH_KEY = "state:durchfuehrung";
export const DURCH_QK = ["durchfuehrung"];

/** Clé semaine+MA — identique à la Bestätigung (wKey).
 *  n°323, balayage de famille : la même forme brute que `wKey`, et une portée
 *  plus lourde — `durchfuehrungStatus` (`lib/woche.js` l. 17) est lue à la
 *  SOURCE de toutes les listes d'Einsätze, et un constat introuvable rend
 *  `{zaehlt:false, lohn:false}`. Le constat est écrit ici par le tableau de
 *  la Durchführung et relu là-bas : deux appelants, une seule clé. Elle passe
 *  donc par la même autorité, sans changer sa sémantique (`clean`). */
export const dwKey = (tag, name) => `${tag}_${namensSchluessel(name)}`;
/** Clé de Schicht — identique à la Bestätigung (sKey). */
export const dsKey = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

export const DURCH_STATUS = ["offen", "durchgefuehrt", "nicht_durchgefuehrt"];
export const DURCH_META = {
  offen:               { label: "Noch nicht bestätigt", ic: "○", chip: "slate", farbe: "" },
  durchgefuehrt:       { label: "Durchgeführt",         ic: "✓", chip: "green", farbe: "gruen" },
  nicht_durchgefuehrt: { label: "Nicht durchgeführt",   ic: "✗", chip: "red",   farbe: "rot" },
};
export const durchMeta = (s) => DURCH_META[s] || DURCH_META.offen;

/** Motifs proposés — texte libre toujours possible en plus. */
export const AUSFALL_GRUENDE = [
  { id: "nicht_erschienen", label: "Nicht erschienen (ohne Abmeldung)" },
  { id: "krank",            label: "Krank gemeldet" },
  { id: "verspaetet_weg",   label: "Zu spät — Einsatz nicht angetreten" },
  { id: "ersetzt",          label: "Durch andere Person ersetzt" },
  { id: "storniert",        label: "Einsatz kurzfristig storniert" },
  { id: "sonstiges",        label: "Sonstiges" },
];
export const grundLabel = (id) =>
  (AUSFALL_GRUENDE.find((g) => g.id === id) || {}).label || "";

/** Test final 09.08 · S-072 — UN CONSTAT NÉGATIF EXIGE SON MOTIF.
 *
 *  L'écran affichait « Grund (Pflicht) » mais partait pré-rempli sur
 *  `nicht_erschienen` — le plus lourd des six — sans option vide. Cliquer
 *  « Speichern » sans rien choisir inscrivait cette accusation sur la Schicht,
 *  dans la cloche envoyée au Mitarbeiter, et dans sa note (−5). Le motif n'est
 *  pas décoratif : « Krank gemeldet » et « ohne Abmeldung » sont opposés, et
 *  c'est ce texte qu'un humain lit avant de décider.
 *
 *  La règle vit ICI, en logique pure, parce que l'écran n'est pas la seule
 *  porte : le repository est le point de passage unique du magasin, et une
 *  règle écrite dans le seul composant fuirait par tout autre appelant —
 *  même cause que le verrou rétroactif (JOSAN-P1-023) et que le refus de
 *  Schicht ([[refus-motif-obligatoire]]).
 *
 *  `durchgefuehrt` et `offen` n'en demandent aucun : ils n'accusent personne.
 *  @returns {string} le message d'erreur, ou "" si le constat est recevable. */
export function ausfallGrundFehler(status, grundId) {
  if (status !== "nicht_durchgefuehrt") return "";
  const id = clean(grundId);
  if (!id) return "Grund ist Pflicht — die Schicht wird nicht vergütet und der Mitarbeiter wird informiert";
  if (!AUSFALL_GRUENDE.some((g) => g.id === id)) return "Unbekannter Grund";
  return "";
}

// ============================================================
//  05.09.2026 · S05 — UNE ABSENCE SANS MOTIF N'EST PAS UN CONSTAT.
//
//  MESURÉ. Sur la `Präsenz-Kontrolle`, 🔴 abwesend s'inscrivait en UN clic :
//  `setAnwesen({…[pk]:{st,ts,name}})`. Pas de motif, pas de champ pour en
//  mettre un, AUCUNE ligne de Verlauf — la garde §5.2 (`korrekturFreigabe`)
//  ne s'allume que sur un mois CLOS, et le mois en cours est justement celui
//  où l'appel du matin se fait. Le terrain de S05 le dit mot pour mot :
//  « 06:02 — la maison exige un motif », et la signature d'échec du même
//  scénario nomme « un motif accepté vide ».
//
//  CE QUE PORTE LE MOTIF. La présence n'a que deux boutons (anwesend /
//  abwesend) ; l'absence, elle, a autant de sens qu'il y a de raisons —
//  « unentschuldigt · nicht erschienen » à 06:02, « Krank (AU) » à 09:34,
//  et ce n'est PAS le même fait. C'est le motif, et lui seul, qui distingue
//  l'homme qu'on sanctionne de l'homme qu'on plaint. Le corriger est donc un
//  geste à part entière : `praesenz_korrigiert`, avec avant ET après, jamais
//  un écrasement (append-only, garde n°158).
//
//  MÊME FAMILLE que `ausfallGrundFehler` cinquante lignes plus haut, et pour
//  la même raison : la règle vit ici, en logique pure, parce que l'écran
//  n'est pas la seule porte.
// ============================================================

/** Ce qui empêche d'écrire une présence — ou "" si le constat est recevable.
 *  `anwesend` n'accuse personne et n'exige rien. `abwesend`, si. */
export function praesenzGrundFehler(status, grund) {
  if (clean(status) !== "abwesend") return "";
  if (!clean(grund)) return "Grund ist Pflicht — eine Abwesenheit ohne Grund ist kein Befund";
  return "";
}

/** Le nom que porte le geste au Verlauf : premier constat, ou correction d'un
 *  état déjà écrit. Un motif changé sur le MÊME statut est une correction —
 *  c'est même la plus lourde des deux (S05, 09:34). Rend "" quand rien ne
 *  bouge : on n'écrit pas une ligne pour un clic sans effet. */
export function praesenzAktion({ vorherStatus, vorherGrund, status, grund } = {}) {
  const alt = clean(vorherStatus), neu = clean(status);
  if (!neu) return "";
  if (!alt) return "praesenz_gesetzt";
  if (alt !== neu || clean(vorherGrund) !== clean(grund)) return "praesenz_korrigiert";
  return "";
}

/** Ce qu'un humain relit dans le Verlauf : le statut ET son motif, d'un seul
 *  tenant. « abwesend » seul ne dit pas ce qui s'est passé. */
export function praesenzWortlaut(status, grund) {
  const s = clean(status), g = clean(grund);
  if (!s) return "—";
  return g ? `${s} · ${g}` : s;
}

/** L'entrée enregistrée pour UNE Schicht d'UN Mitarbeiter (ou null). */
export function eintragVon(state, tag, name, schichtKey) {
  const w = (state || {})[dwKey(tag, name)];
  return (w && w.schichten && w.schichten[schichtKey]) || null;
}

/** Statut effectif — « offen » tant que l'Einsatzplaner n'a rien constaté. */
export function statusVon(state, tag, name, schichtKey) {
  const e = eintragVon(state, tag, name, schichtKey);
  return (e && e.st) || "offen";
}

/** Un constat n'a de sens qu'une fois la Schicht TERMINÉE : avant, on ne peut
 *  pas savoir. Sans heure de fin exploitable, on se rabat sur la fin du jour. */
export function istFaellig(einsatz, monday, jetzt = new Date()) {
  const d = dayDate(monday, einsatz.tag);
  if (!d) return false;
  const ende = new Date(d);
  const bis = clean(einsatz.bis);
  const m = bis.match(/^(\d{1,2})[:.](\d{2})$/);
  if (m) {
    ende.setHours(+m[1], +m[2], 0, 0);
    // Service de nuit (fin ≤ début) : la Schicht se termine le LENDEMAIN.
    const von = clean(einsatz.von).match(/^(\d{1,2})[:.](\d{2})$/);
    if (von) {
      const debut = +von[1] * 60 + +von[2], fin = +m[1] * 60 + +m[2];
      if (fin <= debut) ende.setDate(ende.getDate() + 1);
    }
  } else {
    ende.setHours(23, 59, 59, 999);
  }
  return jetzt.getTime() >= ende.getTime();
}

/** Une Schicht ANNULÉE ne se constate pas : elle n'a pas eu lieu, elle ne
 *  compte nulle part, et aucune décision ne l'attend. DÉCISION DU 08.08 —
 *  elle quitte la liste de travail de l'Einsatzplaner.
 *
 *  Le juge est `statusWirkung`, la source unique du statut de Schicht — et
 *  surtout PAS `e.wirk` : une Schicht simplement non confirmée porte
 *  `wirk.zaehlt === false` elle aussi, et elle, doit rester constatable
 *  (« le terrain ne dépend pas d'un clic »).
 *
 *  Restent donc dans la liste :
 *    · l'Ausfallschicht PAYÉE — le constat commande la paie,
 *    · l'Ausfallschicht dont la décision est encore ouverte (pending),
 *    · toute Schicht normale, confirmée ou non.
 *  Sortent : Storniert, et l'Ausfallschicht non payée. */
export function istAbgesagt(einsatz) {
  const w = statusWirkung(einsatz && einsatz.status);
  return !w.zaehlt && !w.pending;
}

/** Ce qui a été RETIRÉ de la liste, pour que rien ne disparaisse en silence :
 *  l'écran peut dire « 2 annulées, non constatables » au lieu de se taire. */
export function abgesagteEinsaetze(week, jetzt = new Date(), einsaetze = []) {
  if (!week) return [];
  return (einsaetze || []).filter((e) => e && e.name
    && istFaellig(e, week.monday, jetzt) && istAbgesagt(e));
}

/** Liste de travail de l'Einsatzplaner : toutes les Schichten TERMINÉES de la
 *  semaine, avec leur constat. Triée : à constater d'abord, puis par jour. */
export function arbeitsliste(week, state, jetzt = new Date(), einsaetze = []) {
  if (!week) return [];
  const out = [];
  for (const e of einsaetze) {
    if (!e || !e.name) continue;
    if (!istFaellig(e, week.monday, jetzt)) continue;
    if (istAbgesagt(e)) continue;
    const key = dsKey(e);
    const rec = eintragVon(state, week.tag, e.name, key);
    out.push({
      ...e,
      schichtKey: key,
      status: (rec && rec.st) || "offen",
      grundId: (rec && rec.grundId) || "",
      notiz: (rec && rec.notiz) || "",
      akteur: (rec && rec.akteur) || "",
      ts: (rec && rec.ts) || "",
      datum: dayDate(week.monday, e.tag),
    });
  }
  const rang = { offen: 0, nicht_durchgefuehrt: 1, durchgefuehrt: 2 };
  return out.sort((a, b) =>
    (rang[a.status] - rang[b.status]) || (a.tag - b.tag) || String(a.name).localeCompare(String(b.name)));
}

/** Compteurs pour l'en-tête + le badge de navigation. */
export function bilanz(liste) {
  const b = { faellig: liste.length, offen: 0, durchgefuehrt: 0, nichtDurchgefuehrt: 0 };
  for (const z of liste) {
    if (z.status === "durchgefuehrt") b.durchgefuehrt++;
    else if (z.status === "nicht_durchgefuehrt") b.nichtDurchgefuehrt++;
    else b.offen++;
  }
  return b;
}

/** Badge de navigation : nombre de Schichten terminées SANS constat. */
export const badge = (liste) => liste.filter((z) => z.status === "offen").length;

/** Effet d'un constat sur la paie et les coûts — miroir de statusWirkung().
 *  Une Schicht NON effectuée ne doit ni être payée, ni compter dans les
 *  statistiques, ni porter de carburant. Tout autre état laisse le calcul
 *  d'origine intact (`null` = « je ne me prononce pas »). */
export function wirkungVon(status) {
  if (status !== "nicht_durchgefuehrt") return null;
  return { zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false,
    label: "Nicht durchgeführt" };
}
