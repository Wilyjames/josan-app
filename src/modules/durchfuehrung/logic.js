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
import { dayDate } from "../../lib/dates.js"; import { zeitBerlinMaAn, istFaelligBerlin } from "../../lib/zeitBerlinMa1218.js";   // V2-MZ LOT 2 (18.12) : fix:zeit_berlin_ma_1218, AUS = rien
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
  offen:               { label: "Noch nicht festgestellt", ic: "○", chip: "slate", farbe: "" },   // W3 · 27.10 (coordinateur) : « bestätigt » nomme la Zusage du MA ; le constat a son propre mot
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

// ============================================================
//  06.09.2026 · DÉCISION 38 (S05) — LA MELDUNG DU SAKRA LAISSE SA LIGNE.
//
//  Proprietaire, mot pour mot : « La Meldung du Sakra (S05) — marquer un absent
//  depuis le téléphone : TRACE OUI (n°158), MOTIF FACULTATIF — chaque Meldung
//  laisse une ligne de Verlauf (qui, quand, qui est absent) ; le motif reste à
//  l'Einsatzleitung. »
//
//  DEUX PORTES, DEUX RÉGIMES, ET C'EST VOULU. La Präsenz-Kontrolle est
//  l'écran de celui qui QUALIFIE : `praesenzGrundFehler` y exige le motif,
//  parce que « unentschuldigt · nicht erschienen » et « Krank (AU) » ne sont
//  pas le même fait et que c'est là qu'on tranche entre les deux. Le Sakra,
//  lui, est sur le chantier à 05:55 avec un téléphone : il CONSTATE qui
//  manque. Lui réclamer un motif, c'est soit lui faire inventer une
//  qualification qu'il n'a pas, soit lui faire abandonner le geste — et la
//  maison perd le fait lui-même. Le motif reste donc facultatif ici, et la
//  qualification déjà écrite par l'Einsatzleitung n'est JAMAIS effacée par
//  son pointage (réparé le 05.09, KONF2 ④).
//
//  Ce qui manquait, et que la décision 38 ajoute : la LIGNE. Le pointage du
//  Sakra écrivait `state:anwesen` et rien d'autre — un fait qui commande la
//  paie, sans nom, sans heure et sans auteur au journal. `n°158, kein Akt
//  ohne Spur` s'arrêtait à cette porte.
// ============================================================

/** Le code du journal pour la Meldung du Sakra. Le libellé allemand vit dans
 *  `verlauf/aktionen.js#AKTION_LABEL` — la seule table des noms d'actes. */
export const SAKRA_MELDUNG_AKTION = "praesenz_sakra_gemeldet";

/** Le motif qui SURVIT à une Meldung du Sakra.
 *
 *  Le Sakra MELDE, il ne requalifie pas : tant que l'homme reste absent, le
 *  motif que l'Einsatzleitung a consigné (« Krank (AU) ») reste attaché ; il
 *  tombe dès que le Sakra le déclare présent, parce qu'alors il n'y a plus
 *  d'absence à motiver. C'est l'arithmétique exacte de la ligne d'App.jsx
 *  (« ⭐ Team melden (Sakra) ») — écrite ici pour que la porte du journal et
 *  l'écran ne puissent pas en dire deux versions. */
export function sakraGrund(status, vorher) {
  const alt = (vorher && typeof vorher === "object") ? vorher : null;
  return (clean(status) === "abwesend" && alt && clean(alt.grund)) || null;
}

/** L'état d'AVANT, tel que `state:anwesen` le porte : un objet depuis S05,
 *  une chaîne nue dans les entrées anciennes (App.jsx l.13595). Les deux
 *  arrivent à la porte, et aucune ne doit la faire tomber. */
export function anwesenVorher(vorher) {
  if (vorher && typeof vorher === "object")
    return { status: clean(vorher.st), grund: clean(vorher.grund) };
  return { status: clean(vorher), grund: "" };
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
export function istFaellig(einsatz, monday, jetzt = new Date()) { if (zeitBerlinMaAn()) return istFaelligBerlin(einsatz, monday, jetzt);   // clé AN : la fin murale de Berlin, pas l'heure du poste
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
    ((rang[a.status] ?? 0) - (rang[b.status] ?? 0)) || (a.tag - b.tag) || String(a.name).localeCompare(String(b.name)));   // REV-DF-1111 F04 ① : un statut inconnu compte « offen » (comme `bilanz`) — plus de NaN qui défait le tri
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

// ============================================================
//  06.09.2026 · S63, PASSAGE DE CONFIRMATION — LE CADENAS SE FERMAIT SUR UNE
//  CONTRADICTION, ET SA BOÎTE PROMETTAIT LE LOHN.
//
//  MESURÉ À L'ÉCRAN, DEUX FOIS, PAR DEUX VAGUES DIFFÉRENTES. KONF1 (voie5) :
//  🔴 abwesend posé sur Ionuț Marinescu avec son motif, 🟢 anwesend sur Ayşe
//  Demir, puis « 🔒 Kontrolle abschließen » cliqué CINQ FOIS, boîte de
//  confirmation traversée à chaque fois — et « 0 DURCHGEFÜHRT · 0 NICHT
//  DURCHGEFÜHRT » au compteur, immobile. KONF2 (voie2) a lu la même mécanique
//  et écrit que le déclencheur des quatre corrections de S63 s'atteint « en
//  fermant une Kontrolle de présence ». Les deux se sont trompées de panneau,
//  et l'écran ne les a pas contredites une seule fois.
//
//  CE QUI EST VRAI. Deux magasins, sur le MÊME écran, pour le même homme et
//  la même Schicht : `state:anwesen` (la Präsenz-Kontrolle, 🟢/🔴, motif
//  Pflicht depuis S05) et `state:durchfuehrung` (le constat, « BEENDETE
//  SCHICHTEN »). SEUL LE SECOND COMMANDE L'ARGENT : `durchfuehrungStatus`
//  (lib/woche.js l.17) est lu à la source de toutes les listes d'Einsätze et
//  rend `{lohn:false}` sur un constat négatif ; `lohnVoll` ne lit JAMAIS
//  `state:anwesen` — ni la paie, ni la Statistik, ni le Kraftstoff. La cloche
//  du Mitarbeiter, elle non plus, ne part que du constat (`melde()`).
//
//  DONC : un Einsatzleiter qui marque un homme absent, écrit son motif, et
//  ferme le contrôle, a laissé la Schicht PAYÉE et l'homme NON PRÉVENU — et
//  la boîte de clôture lui a dit le contraire, mot pour mot : « Die Ist-Zeiten
//  und die Anwesenheiten dieser Schicht werden gesperrt und gehen so in den
//  Lohn. » La moitié est vraie (les Ist-Zeiten arrivent bien au Lohn par
//  `lohnVoll(sd, e, date, istRec)`), la moitié qui accuse est fausse.
//
//  CE QUI N'EST PAS FAIT ICI, ET POURQUOI. Convertir tout seul un `abwesend`
//  en `nicht_durchgefuehrt` demanderait de CHOISIR un `grundId` parmi les six
//  — « Krank gemeldet » et « Nicht erschienen (ohne Abmeldung) » sont
//  moralement opposés, et S-072 a déjà tranché : « nommer n'est pas condamner
//  — encore faut-il que quelqu'un ait nommé ». La maison ne pose pas une
//  pénalité qu'aucun humain n'a signée. Ce qui est réparé, c'est LE SILENCE :
//  le cadenas ne se ferme plus sur un constat que personne n'a tranché.
//
//  N'EST BLOQUÉE QUE LA CONTRADICTION INDÉCISE. Dès qu'un humain a tranché
//  — ✗ Nicht durchgeführt (l'homme n'est pas payé) OU ✓ Durchgeführt (il
//  était absent mais on paie quand même, et c'est écrit) — la clôture passe.
//  Personne n'est enfermé : la sortie est deux boutons plus haut, dans le même
//  écran. Et une Schicht qui n'est pas encore finie (`faellig:false`) n'entre
//  pas dans la règle — on n'exige pas un constat qu'aucune porte n'accepte
//  encore (`istFaellig`, la liste de travail).
// ============================================================
/** Les personnes que la Präsenz-Kontrolle dit ABSENTES et dont la Durchführung
 *  n'a RIEN constaté — donc, à cette seconde, des Schichten que la paie va
 *  payer. Logique pure : l'appelant apporte le constat (`befund`) et la fin de
 *  Schicht (`faellig`) ; ce module ne lit aucun magasin, exactement comme
 *  `ausfallGrundFehler` et `praesenzGrundFehler` au-dessus.
 *
 *  @param personen  celles d'un groupe de `praesenzVergleich`, enrichies de
 *    `befund` ('offen' | 'durchgefuehrt' | 'nicht_durchgefuehrt') et,
 *    facultativement, de `grund` (le motif d'absence) et `faellig`.
 *  @returns {{name:string,pi:(number|null),grund:string}[]} */
export function offeneAbwesenheiten(personen = []) {
  return (personen || [])
    .filter((p) => p
      && clean(p.anwesend) === "abwesend"
      // `undefined` vaut « rien constaté » : l'absence de donnée est
      // justement le cas que cette règle attrape.
      && (clean(p.befund) || "offen") === "offen"
      // Seule une Schicht TERMINÉE peut porter un constat (istFaellig) : on
      // n'exige pas ce qu'aucune porte n'accepte encore.
      && p.faellig !== false)
    .map((p) => ({ name: clean(p.name) || "—", pi: p.pi ?? null,
      grund: clean(p.grund) || "" }));
}

// ============================================================
//  16.10.2026 · BUGS-947 S119-4 — UNE IST-ZEIT EST UNE HEURE, OU ELLE N'EST
//  PAS.
//
//  Le champ des Ist-Zeiten de la Präsenz-Kontrolle est libre, et ce qu'on y
//  tape partait tel quel dans `state:ist` avec `st: "ok"` — « abc », « 7 »,
//  ou une case qu'on vient de vider. Or une Ist-Zeit CONFIRMÉE est exactement
//  ce que le Lohn paiera (DurchfuehrungBoard, famille 08) : la paie héritait
//  donc d'un mot, et `istAbweichung` n'en tirait aucune minute — un écart
//  silencieusement nul.
//
//  La règle vit ICI, en logique pure, et pas dans le JSX : l'écran n'est pas
//  la seule porte de `state:ist` (le SAKRA écrit aussi), et un banc doit
//  pouvoir l'épingler sans rendre l'écran.
//
//  Elle accepte CE QUE `splitUhrzeit` accepte du plan — deux points ou un
//  point, une ou deux décimales d'heure — et rend la MÊME forme que lui,
//  « HH:MM », pour que les deux côtés d'une comparaison d'heures ne puissent
//  plus différer par leur seule écriture (c'est le défaut S119-1, à côté).
//  Rend `null` pour tout le reste, « » compris : ne rien savoir n'est pas
//  « zéro heure ».
// ============================================================
export function normierteIstZeit(x) {
  const roh = String(x == null ? "" : x).trim();
  const m = /^(\d{1,2})[:.](\d{2})$/.exec(roh);
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

// ============================================================
//  11.11.2026 · REVUE (REV-DF-1111), SECOND TOUR — LES DEUX GARDES DE LA
//  ZEITERFASSUNG À LA SECONDE PORTE DE `state:ist`.
//
//  La revue zeitbefund (rev-zeitbefund 5, P012-2 / P092-2) a posé deux gardes
//  sur la saisie d'Ist-Zeit de la Zeiterfassung : Beginn = Ende (« 07:00–
//  07:00 », zéro heure) est REFUSÉ ; une plage de plus de 14 h est DEMANDÉE
//  (l'écran pose la question, n'envoie qu'après confirmation — rien n'est
//  refusé ni perdu). La Präsenz-Kontrolle écrit la MÊME table et ne les avait
//  pas : la règle fuyait par l'autre porte.
//
//  Les textes et le seuil sont ceux de `zeitbefund/logic.js` sur la branche
//  rev-zeitbefund (IST_DAUER_NULL, IST_UNPLAUSIBEL_LANG,
//  IST_PLAUSIBEL_MAX_MINUTEN = 14 h, VALEUR PROVISOIRE de Proprietaire). Ils sont
//  recopiés ICI parce que la base de cette branche ne les porte pas encore :
//  une importation casserait la base. Quand les deux revues sont fondues,
//  ces trois lignes doivent s'importer de là — une seule autorité.
// ============================================================
export const IST_DAUER_NULL_DF =
  "Beginn und Ende sind gleich — eine Ist-Zeit von 0 Std. ist keine Ist-Zeit. Bitte Beginn und Ende prüfen.";
export const IST_PLAUSIBEL_MAX_MINUTEN_DF = 14 * 60;
export const IST_UNPLAUSIBEL_LANG_DF =
  `Mehr als ${IST_PLAUSIBEL_MAX_MINUTEN_DF / 60} Std. Ist-Zeit — bitte Beginn und Ende prüfen und die lange Schicht ausdrücklich bestätigen.`;

/** Ce que la porte dit d'une plage Ist COMPLÈTE `von`–`bis` :
 *  `{ fehler, rueckfrage }` — `fehler` refuse (rien ne s'écrit), `rueckfrage`
 *  demande une confirmation. Une plage incomplète ou illisible ne se juge pas
 *  ici (la saisie d'une seule borne reste permise). Nuit comprise : « bis »
 *  avant « von » est le lendemain. */
export function istDauerPruefung(von, bis) {
  const a = normierteIstZeit(von), b = normierteIstZeit(bis);
  if (!a || !b) return { fehler: "", rueckfrage: "" };
  const m = (t) => +t.slice(0, 2) * 60 + +t.slice(3, 5);
  const dauer = m(b) > m(a) ? m(b) - m(a) : m(b) + 1440 - m(a);
  if (a === b) return { fehler: IST_DAUER_NULL_DF, rueckfrage: "" };
  return { fehler: "", rueckfrage: dauer > IST_PLAUSIBEL_MAX_MINUTEN_DF ? IST_UNPLAUSIBEL_LANG_DF : "" };
}

// P85 (T41) : posé EN FIN de fichier (les lignes au-dessus sont citées par numéro) ; la porte ne s'en sert que sous le Schalter notation:abzug_nach_grund EIN.
// ============================================================
//  30.10.2026 · QCM K27.4b — ENTSCHEID DES INHABERS :
//  « Non pour la maladie et l'annulation par l'entreprise ;
//    remplacement à décider »
//
//  GEMESSEN (Cockpit-Test K4, Kapitel 27, F2) : jeder Status
//  « nicht durchgeführt » buchte über `bewertungEinmalig` pauschal −5 auf die
//  Zuverlässigkeitsnote — GLEICH WELCHER GRUND dabeistand. „Krank gemeldet"
//  und „Einsatz kurzfristig storniert" kosteten also genauso viel wie
//  „Nicht erschienen (ohne Abmeldung)".
//
//  DAS IST DER FEHLER, DEN DER ENTSCHEID BENENNT. Eine Krankheit ist kein
//  Verhalten, das man jemandem vorrechnet, und eine Stornierung ist eine
//  Entscheidung DES HAUSES — dem Mann die Note dafür zu senken, heißt ihm die
//  eigene Disposition in Rechnung stellen. Beide Gründe kosten ab hier NICHTS.
//
//  „Durch andere Person ersetzt" BLEIBT bei −5, und das ist kein Versehen :
//  der Inhaber hat „remplacement à décider" angekreuzt. Solange nicht
//  entschieden ist, wird nichts erfunden — eine ausgedachte Regel wäre
//  schlimmer als eine offen gelassene Frage. Der Tag der Entscheidung ändert
//  genau EINEN Eintrag in `AUSFALL_OHNE_NOTE`.
//
//  DIE REGEL WOHNT HIER, in reiner Logik, weil der Speicher nicht der einzige
//  Weg ist (Doktrin S-072) : eine Regel, die nur im Depot stünde, liefe durch
//  jeden anderen Aufrufer aus, und der Schirm soll denselben Satz lesen
//  können wie das Tor.
// ============================================================
/** Die Ausfall-Gründe, die die Note NICHT senken (QCM K27.4b). */
export const AUSFALL_OHNE_NOTE = Object.freeze(["krank", "storniert"]);

/** Was ein Ausfall mit diesem Grund die Zuverlässigkeitsnote kostet. 0 heißt
 *  « nichts zu buchen » — und nicht « eine Null buchen » : ein Punkt mit Delta
 *  0 stünde in der Übersicht als Vorwurf ohne Gewicht. */
export const AUSFALL_DELTA = -5;
export function ausfallNoteDelta(grund) {
  return AUSFALL_OHNE_NOTE.includes(clean(grund)) ? 0 : AUSFALL_DELTA;
}

