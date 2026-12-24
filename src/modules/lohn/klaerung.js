// ============================================================
//  LOHN-KLÄRUNG — Bloc 13 (mission 48).
//
//  « Le Lohnmanager doit disposer d'une liste des cas à clarifier.
//    Il doit pouvoir communiquer avec l'Einsatzleiter directement depuis
//    le cas concerné. Statuts suggérés : Klärung erforderlich ; Frage
//    gesendet ; Antwort erhalten ; geklärt ; für Lohn freigegeben. »
//
//  Un cas vit sur UN Mitarbeiter et un mois (Schicht éventuelle en
//  référence) : le Lohnmanager le crée, pose sa question à
//  l'Einsatzleitung DEPUIS le cas, la réponse revient dessus, il tranche
//  (geklärt) puis libère pour le Lohn. Chaque pas se trace au Verlauf —
//  distinct du fil LN (modules/ln/klaerung.js) : autre domaine, autre
//  circuit, autres statuts.
//
//  03.09.2026 (Q1) — cette liste est aussi le FILET des Schichten que les
//  portes de la paie refusent en silence : une date illisible n'est plus un
//  `continue` muet, elle remonte ici. Voir le bloc « Datum unlesbar » plus bas.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { monatSatz } from "../../lib/monatUngelesen1224.js"; import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js";   // D1 (13.11) : lohn:glocken_nur_lohn
import { torWache } from "../../lib/torwache.js"; import { sperrLesen, sperreFailClosedAn } from "../../lib/sperrLesung.js";
import { clean } from "../../lib/format.js"; import { gleicheFallPerson, fallMaId } from "./klaerungPerson.js"; import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";   // MA-2 24.12 : maId d'abord, le nom sinon
import { queryClient } from "../../data/queryClient.js";
// 05.09.2026 (S59) — la garde de rôle de ce module trace ses REFUS, comme
// toutes celles de la maison : `zugriffVerweigert` (lib/verlauf.js).
import { logEreignis, zugriffVerweigert } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js"; import { glockeErledigtRaeumtAn, glockeIdWennAn } from "../notifications/erledigtRaeumt.js";   /* n°1061-a */
import { dayDate, isoDay } from "../../lib/dates.js"; import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";
// 04.09.2026 — LE RETOUR : voir le bloc « TOUTE DÉCISION TRANCHÉE RESTE
// REVISABLE » plus bas. La reprise d'une Freigabe est jugée comme la clôture
// du mois qu'elle débloque : même domaine « abschluss », même surcharge lue.
import { darfSchreiben, schreibRollen, DROLE_LABEL } from "../../lib/roles.js";
import { tt } from "../../i18n.js";
import { abschlussRepository } from "../abschluss/repository.js"; import { nummerWaehlen, serverNummer } from "./klaerungNummer.js"; import { klaerungMonatRealAn } from "./klaerungMonatSchalter.js";   // paie E3 · T42 mois clos : lohn:klaerung_monat_real (AUS)

export const LOHN_KLAERUNG_KEY = "state:lohnklaerung";
export const LOHN_KLAERUNG_QK = ["lohn", "klaerung"];

// Les cinq statuts de la mission — MOT À MOT, dans l'ordre du circuit.
export const LOHN_KLAERUNG_STATUS = [
  "Klärung erforderlich",
  "Frage gesendet",
  "Antwort erhalten",
  "geklärt",
  "für Lohn freigegeben",
];
const FREI = "für Lohn freigegeben";

// ============================================================
//  04.09.2026 — UN CAS ÉCARTÉ NE RETIENT PLUS LE MOIS.
//
//  Cette fonction est la SEULE autorité de « quels cas attendent encore » :
//  l'écran (KlaerungTab), la liste du mois (LohnBereich) et la clôture du
//  mois (abschluss/logic.js, par `offeneFaelleImMonat`) la lisent tous les
//  trois. C'est pourquoi `fallVerwerfen` (plus bas) pose un DRAPEAU et
//  n'invente PAS un 6ᵉ statut : un statut « verworfen » aurait compté comme
//  cas OUVERT partout, et un cas ouvert par erreur aurait continué de bloquer
//  la paie du mois — l'inverse exact de ce qu'on cherche. Le drapeau se lit
//  ici, une fois, et les trois lecteurs suivent sans être retouchés.
// ============================================================
export const offeneFaelle = (liste) =>
  (liste || []).filter((f) => f.status !== FREI && !f.verworfen);

/** Les cas ÉCARTÉS — la corbeille de la Klärung. Ils ne retiennent plus rien,
 *  et rien n'est détruit : le motif, l'auteur et l'heure restent au dossier. */
export const verworfeneFaelle = (liste) => (liste || []).filter((f) => f.verworfen);

// ============================================================
//  n°236 — LE DERNIER STATUT S'APPELLE « FÜR LOHN FREIGEGEBEN »
//  ET NE LIBÉRAIT RIEN.
//
//  Mesuré en production le 18.08.2026 (TEST 51, chunk index-DaSlNqXL.js) :
//  un cas ouvert sur T4-MA-STORNO / août 2026 — motif « Schicht mit Stunden,
//  aber ohne Durchführungs-Nachweis: bezahlen oder nicht? » — laissait la
//  ligne du mois à `4:00 · 88,00 € · Auszahlung 88,00 €` et la clôture à
//  `16 OFFEN` sur ses six points, IDENTIQUES à l'état sans aucun cas. Aux
//  cinq statuts du circuit, y compris « Klärung erforderlich » avant même
//  que la question soit posée, l'argent était payable et le mois fermable.
//  Le fait était écrit, tracé, affiché sur son propre onglet — aucune porte
//  de la paie ne le lisait. Famille (ii) : une valeur que personne ne lit.
//
//  UNE SEULE AUTORITÉ pour « quels cas de ce mois attendent encore » : la
//  fonction ci-dessous. L'écran du Lohn et la clôture du mois la lisent tous
//  les deux — elles ne refiltrent jamais la liste elles-mêmes.
//
//  Elle NE retire aucun euro : un cas porte un Mitarbeiter et un mois, pas un
//  montant. Déduire serait inventer une règle. Elle fait ce que le Wortlaut
//  demande — le point contesté n'est pas « freigegeben », donc le mois ne se
//  déclare pas prêt et la ligne le dit.
// ============================================================
export const offeneFaelleImMonat = (liste, monat) =>
  offeneFaelle(liste).filter((f) => !monat || f.monat === monat);

// ============================================================
//  05.09.2026 — DÉCISION 26b DE PROPRIETAIRE : UN CAS A UN NUMÉRO LISIBLE.
//
//  MESURÉ (12.fix.json, question 2) : « L'app ne porte AUCUN numéro lisible :
//  l'id d'un cas est un crypto.randomUUID (rid()), et il n'apparaît nulle part
//  à l'écran ni dans la cloche. » Le cahier S12 nomme le cas « K-2026-09-014 »
//  du début à la fin — au téléphone, dans la cloche, dans le Verlauf — et la
//  maison ne savait dire qu'un UUID que personne ne lit à voix haute.
//
//  LA FORME : « K-AAAA-MM-NNN » — compteur PAR MOIS DE PAIE, trois chiffres.
//  C'est le mois du cas qui compte, pas celui de sa saisie : un cas de
//  septembre ouvert le 2 octobre est un cas de septembre. Un cas SANS mois
//  (le module en accepte : `monat` est facultatif) prend le mois de sa
//  naissance — il faut bien un compteur, et inventer un mois de paie qu'il
//  n'a pas serait pire que dater son ouverture.
//
//  JAMAIS DEUX FOIS LE MÊME. Le numéro est posé À LA NAISSANCE et ne bouge
//  plus. Les cas ouverts AVANT cette décision n'en ont pas : ils le
//  reçoivent À LA LECTURE (`nummeriert`, appelée par `liste()`), dans l'ordre
//  de leur naissance, APRÈS le plus haut numéro déjà pris dans leur mois —
//  jamais devant, sinon la reprise volerait le numéro d'un cas vivant. La
//  fonction est PURE et déterministe : la même liste rend les mêmes numéros,
//  et la première écriture qui suit les fige dans le magasin.
// ============================================================
const NUMMER_RE = /^K-(\d{4}-\d{2})-(\d{3,})$/;

/** « K-2026-09-014 » — la forme, en un seul endroit. */
export const fallNummerText = (monat, lauf) =>
  `K-${monat}-${String(Math.max(1, Number(lauf) || 1)).padStart(3, "0")}`;

/** Le mois qui porte le compteur d'un cas : son mois de paie, sinon celui de
 *  sa naissance, sinon un mois nul — jamais une chaîne libre. */
export const nummerMonat = (f) => {
  const m = clean(f && f.monat);
  if (/^\d{4}-\d{2}$/.test(m)) return m;
  const c = String((f && f.createdAt) || "").slice(0, 7);
  return /^\d{4}-\d{2}$/.test(c) ? c : "0000-00";
};

const nummerLauf = (n) => {
  const m = NUMMER_RE.exec(clean(n));
  return m ? Number(m[2]) : 0;
};

/** La liste, chaque cas portant son numéro — l'ORDRE d'entrée est conservé.
 *  Pure : elle n'écrit rien, elle rend une nouvelle liste. */
export function nummeriert(liste) {
  const arr = Array.isArray(liste) ? liste : [];
  // ① les numéros DÉJÀ posés sont intangibles : ils fixent le plancher.
  const hoechste = new Map();
  for (const f of arr) {
    const lauf = nummerLauf(f && f.nummer);
    if (!lauf) continue;
    const m = NUMMER_RE.exec(clean(f.nummer))[1];
    hoechste.set(m, Math.max(hoechste.get(m) || 0, lauf));
  }
  // ② les autres reçoivent le suivant, dans l'ordre de naissance (à défaut
  //    d'horodatage, l'ordre du magasin — stable, et le seul dont on dispose).
  const ohne = arr
    .map((f, i) => ({ f, i }))
    .filter(({ f }) => f && !nummerLauf(f.nummer))
    .sort((a, b) => String((a.f && a.f.createdAt) || "").localeCompare(
      String((b.f && b.f.createdAt) || "")) || a.i - b.i);
  const zuteilung = new Map();
  for (const { f, i } of ohne) {
    const m = nummerMonat(f);
    const lauf = (hoechste.get(m) || 0) + 1;
    hoechste.set(m, lauf);
    zuteilung.set(i, fallNummerText(m, lauf));
  }
  return arr.map((f, i) => (zuteilung.has(i) ? { ...f, nummer: zuteilung.get(i) } : f));
}

// ============================================================
//  05.09.2026 · VT-LNS · BEFUND LNS-L01 — LA LECTURE POUR CELUI QUI NE TIENT
//  PAS LA LISTE.
//
//  `offeneFaelleImMonat` est l'autorité du FAIT, et elle reste PURE : l'écran
//  et la clôture du mois lui passent la liste qu'ils tiennent déjà. La porte
//  de la Freigabe (`lohn/repository.js#freigeben`), elle, ne tient rien — et
//  c'est très exactement pour cela qu'elle ne posait pas la question. On lui
//  donne la MÊME lecture que `liste()` : le magasin, puis les numéros (26b),
//  puis l'autorité. Pas un second filtre, pas une seconde vérité.
//
//  23.12.2026 (P7-LOHN) : « elle ne jette jamais » laissait libérer une paie contestée quand la lecture tombait
//  (500, 401 : `sGet` rend `[]`). Sous la règle de la maison `lohn:sperre_failclosed`, un verrou non lu ne s'ouvre
//  pas : elle refuse avec sa raison. Hors ligne, le dernier état connu fait foi (`sperrSicher`), comme avant.
// ============================================================
export const KLAERUNG_UNLESBAR = "Lohn-Klärungen nicht lesbar — Freigabe und Abschluss warten, bis sie wieder gelesen werden können. Bitte neu laden.";
export async function klaerungFaelleGelesen() {
  const { wert, sicher } = await sperrLesen(LOHN_KLAERUNG_KEY, []);
  if (!sicher && sperreFailClosedAn()) throw new Error(tt(KLAERUNG_UNLESBAR));
  return Array.isArray(wert) ? wert : [];
}
export async function offeneFaelleLesen(monat, name = null, maId = "") {
  return offeneFaelleFuerPerson(nummeriert(await klaerungFaelleGelesen()), monat, name, maId);
}

/** Le numéro qu'un cas NEUF de ce mois recevra, la liste courante étant celle-ci. */
export const naechsteNummer = (liste, monat) => {
  const m = /^\d{4}-\d{2}$/.test(clean(monat)) ? clean(monat) : "0000-00";
  let hoch = 0;
  for (const f of nummeriert(liste)) {
    const mm = NUMMER_RE.exec(clean(f && f.nummer));
    if (mm && mm[1] === m) hoch = Math.max(hoch, Number(mm[2]));
  }
  return fallNummerText(m, hoch + 1);
};

// ============================================================
//  05.09.2026 — S12, BORD 4 : « LE CAS DOIT PASSER `ueberfaellig` SANS SE
//  FERMER TOUT SEUL ».
//
//  MESURÉ (12.fix.json, question 3) : « Un cas n'a AUCUN champ de délai […]
//  le bord 4 est donc INJOUABLE : la moitié rassurante tient (rien ne se
//  ferme seul), la moitié utile manque. » Le cahier pose une échéance à
//  l'ouverture (« délai 05.10 ») et avance l'horloge au 06.10.
//
//  LE DÉLAI EST UNE DONNÉE, `ueberfaellig` EST UNE LECTURE. Il n'y a ici NI
//  horloge, NI tâche de fond, NI cloche de relance : le cahier demande qu'un
//  cas en retard SE VOIE, pas qu'il agisse. Écrire une relance automatique
//  serait trancher une règle de conduite (« au bout de combien de temps
//  relance-t-on l'Einsatzleitung ? ») que Proprietaire n'a pas tranchée — et un
//  statut qui bougerait tout seul est exactement la signature d'échec nommée
//  par le cahier (« le cas se ferme seul à l'échéance »).
//
//  Un cas LIBÉRÉ ou ÉCARTÉ n'est plus en retard : il n'attend plus rien.
// ============================================================
/** Le jour d'aujourd'hui en « YYYY-MM-DD », ou la valeur passée par le banc. */
const heuteIso = (heute) => {
  if (heute instanceof Date) return isNaN(heute) ? "" : isoDay(heute);
  const s = clean(heute);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return isoDay(new Date());
};

/** Ce cas a-t-il dépassé son échéance ? Sans échéance : jamais. */
export const istUeberfaellig = (f, heute = null) => {
  const frist = clean(f && f.frist);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(frist)) return false;
  if (!f || f.verworfen || f.status === FREI) return false;
  return frist < heuteIso(heute);
};

/** Les cas en retard — même autorité unique que `offeneFaelle`. */
export const ueberfaelligeFaelle = (liste, heute = null) =>
  offeneFaelle(liste).filter((f) => istUeberfaellig(f, heute));

// ============================================================
//  03.09.2026 — PROPRIETAIRE TRANCHE (Q1) : UN EINSATZ DONT LA DATE EST
//  ILLISIBLE N'EST PLUS INVISIBLE.
//
//  LA GARDE DES DATES NE BOUGE PAS. `lib/dates.js#dayDate` rend `null`
//  quand le lundi de la semaine est cassé ou que le `tag` n'est pas un
//  nombre — c'est juste : mieux vaut aucune date qu'une fausse. Mais ce
//  `null` était jusqu'ici un `continue` MUET, ici comme partout ailleurs :
//  `berechneLohnMonat` refuse la ligne (`if (!e || !e.date) continue`),
//  `LohnBereich.jsx` la retire même de la liste (`.filter((e) => e.date)`),
//  et la seule liste dont le métier est de RAMASSER ce que les portes
//  refusent — celle-ci — la refusait aussi. Une Schicht avec ses heures et
//  ses euros pouvait donc exister dans les données et n'être vue par
//  PERSONNE : ni payée, ni signalée, ni comptée nulle part.
//
//  LA KLÄRUNG RAMASSE CE QUE LA GARDE REFUSE. Un Einsatz dont la date ne
//  se lit pas remonte comme candidat, avec la mention « Datum unlesbar ».
//  Trois lectures secondaires, prises au plus PRUDENT (rien caché) :
//   · il n'appartient à AUCUN mois — il ne peut donc pas être filtré par
//     le sélecteur de mois : il apparaît quel que soit le mois choisi,
//     sinon il resterait invisible douze fois sur douze ;
//   · il remonte quel que soit son statut (pas seulement Ausfall offen /
//     nicht bestätigt) : avec une date illisible on ne peut même pas
//     affirmer dans quel mois ce statut s'applique ;
//   · une ligne par Einsatz, sans regroupement : deux Schichten cassées
//     sont deux faits à corriger, pas un.
//  Un Einsatz SANS nom ne remonte pas — `anlegen` refuse un cas sans
//  Mitarbeiter (« Mitarbeiter ist Pflicht ») : la liste ne propose pas un
//  bouton qui ne peut qu'échouer.
//
//  MESURE (banc agenten-lohnkern-datum-unlesbar) : une Schicht
//  `{ monday: "kaputt", tag: 0 }` de 8 h à 20 €/h — 160,00 € — sortait
//  de `klaerungsKandidaten` à 0 candidat ; elle en sort à 1, avec
//  `grund` = « Datum unlesbar … » et `datumUnlesbar: true`.
// ============================================================
export const GRUND_DATUM_UNLESBAR =
  "Datum unlesbar — Schicht ohne lesbares Datum: Stunden und Euro zählen nirgends mit";

// La date d'un Einsatz telle que cette liste la lit : « YYYY-MM-DD » ou
// `null`. Une CHAÎNE est acceptée seulement si elle a la forme d'un jour —
// « kaputt » n'est pas une date, et se laisser filtrer par `slice(0, 7)`
// revenait à la jeter en silence.
const isoTag = (e) => {
  const d = (e && e.date) || dayDate(e && e.monday, e && e.tag);
  if (!d) return null;
  if (d instanceof Date) return isNaN(d) ? null : isoDay(d);
  const s = String(d);
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
};

/** La LISTE se nourrit d'elle-même : les cas où le Lohn ne peut pas
 *  trancher seul — Ausfall « Entscheidung offen » (wirk.pending) et
 *  Schichten non confirmées — remontent comme candidats du mois. Q1 y
 *  ajoute les Schichten dont la DATE ne se lit pas, tous mois confondus.
 *  Pure : rien ne s'écrit tant que le Lohnmanager n'ouvre pas le cas. */
export function klaerungsKandidaten(einsaetze = [], monat = null) {
  const out = [];
  const unlesbar = [];
  for (const e of einsaetze || []) {
    if (!e || !clean(e.name) || istKeinName(e.name)) continue;   // 04.11.2026 · AUD-D16-G5-008 : « Kein Bestellung » est une remarque de la Dispo (lib/dispo/wocheErsetzenPlan.js), pas un homme à clarifier — même garde que bestaetigung/rueck.js:47
    const iso = isoTag(e);
    if (!iso) {
      // Q1 — le mois n'est pas connu : ni filtre de mois, ni date affichable.
      // « — » dit « aucune date » dans les cinq langues sans être une date.
      unlesbar.push({
        name: e.name, maId: clean(e.maId), datum: "—", baustelle: e.baustelle || "",
        grund: GRUND_DATUM_UNLESBAR, datumUnlesbar: true,
      });
      continue;
    }
    const offen = e.wirk && e.wirk.pending;
    if (!offen && !e.unbestaetigt) continue;
    if (monat && iso.slice(0, 7) !== monat) continue;
    out.push({
      name: e.name, maId: clean(e.maId), datum: iso, baustelle: e.baustelle || "",
      grund: offen
        ? "Ausfallschicht — Entscheidung bezahlt/unbezahlt offen"
        : "Schicht nicht bestätigt — zählt noch nicht",
      datumUnlesbar: false,
    });
  }
  out.sort((a, b) => a.datum.localeCompare(b.datum) || a.name.localeCompare(b.name));
  unlesbar.sort((a, b) =>
    String(a.name).localeCompare(String(b.name)) ||
    String(a.baustelle).localeCompare(String(b.baustelle)));
  // Les illisibles EN TÊTE : ils ne se placent dans aucun ordre de dates, et
  // c'est le défaut le plus urgent de la liste — l'écran n'en montre que 20.
  return [...unlesbar, ...out];
}

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const invalidiere = () => { try { queryClient.invalidateQueries({ queryKey: LOHN_KLAERUNG_QK }); } catch { /* hors React */ } };
const melde = async (n) => { try { await notificationsRepository.sende(n); } catch (e) { console.warn("[lohnklaerung]", e); } }; const lkZieheZurueck = async (ids) => { if (!glockeErledigtRaeumtAn()) return; try { await notificationsRepository.zurueckziehenAlle(ids); } catch (e) { console.warn("[lohnklaerung] zurückziehen", e); } };   /* n°1061-a · glocke:erledigt_raeumt_1123 (AUS : rien). Paie : retrait de cloche seulement — aucun montant, aucun statut, aucune écriture de cas. */
/** 05.09.2026 (26b) — « K-2026-09-014 · <titre> ». Un cas sans numéro (il n'en
 *  existe plus, mais une donnée d'hier peut passer) garde son titre nu. */
const nummerVorne = (f, titel) =>
  (f && clean(f.nummer) ? `${clean(f.nummer)} · ${titel}` : titel);
// 04.09.2026 — la trace porte désormais le MOTIF. `logEreignis` a toujours eu
// son champ `grund` (lib/verlauf.js:113) ; ce module ne le remplissait jamais,
// donc la seule décision qui EXIGE un motif — la reprise ci-dessous — l'aurait
// écrit nulle part. Les six appels historiques passent `undefined` : rien ne
// bouge pour eux.
//
// 05.09.2026 (ABBILDUNG) — LE NOM DE CETTE PORTE A CHANGÉ, ET C'EST LE
// CORRECTIF. Elle portait le nom de la porte de FRAPPE LIBRE du legacy — celle
// dont la liste d'arguments est clé, aktion, ref — mais elle porte son code au
// PREMIER rang, pas au second. Le balayage de K-1676
// (verlauf/__tests__/aktionen-balayage.js,
// table EMETTEUR_POSITION) lisait donc le second argument, `f`, et n'y trouvait
// aucune chaîne : les huit codes de ce module étaient INVISIBLES au banc, donc
// jamais réclamés dans AKTION_LABEL, donc rendus à l'écran Verlauf par le repli
// brut « lohnklaerung beantwortet », hors tt(), dans les six langues. Un nom
// propre (`klaerungSpur: 0` dans la table) rend les huit visibles d'un coup —
// même remède que `freigabeSpur` pour lohn/repository.js.
//
// 05.09.2026 (26b) — la trace porte le NUMÉRO du cas : c'est par lui qu'on le
// nomme au téléphone, il doit donc se retrouver dans le journal.
const klaerungSpur = (aktion, f, extra = {}) =>
  logEreignis({ domaene: "lohn", aktion, akteur: extra.akteur,
    ref: f.id, vorher: extra.vorher, nachher: f.status, grund: extra.grund,
    details: { nummer: f.nummer || null, name: f.name, monat: f.monat,
      schicht: f.schicht, ...extra.details } });

// ============================================================
//  05.09.2026 (S12) — LE MOIS SE LIBÉRAIT SANS QUE PERSONNE LE SACHE.
//
//  MESURÉ AUX PORTES : le circuit du Bloc 13 sonne DEUX fois — à la question
//  (`fragen` → einsatzleiter) et à la réponse (`antworten` → lohn). Le geste
//  qui compte pour la MAISON, lui, ne sonnait pas : `freigeben` posait le
//  dernier mot du dernier cas d'un mois — donc `offeneFaelleImMonat` tombait à
//  zéro, donc le point « Lohn-Klärungen erledigt » du Monatsabschluss passait
//  de `offen: 1` à `offen: 0` — et aucune cloche, aucune ligne de Verlauf ne
//  nommait l'événement. La Geschäftsführung, qui attend que le mois puisse se
//  fermer, ne l'apprenait qu'en rouvrant l'écran de clôture au hasard.
//  Cahier S12, signature d'échec nommée : « aucune cloche chez la chefin ».
//
//  CE QU'ON ANNONCE, ET RIEN DE PLUS. Ce module ne connaît QUE ses cas : il
//  ne sait pas si les Stunden sont confirmées, si les LN sont là, si le
//  Prüfassistent crie. Il serait donc faux d'annoncer « le mois est prêt » —
//  la doctrine de `abschlussPruefung` (« un contrôle qui ne sait pas de quel
//  mois il parle ne conclut rien ») vaut aussi pour celui qui ne connaît qu'un
//  point sur sept. On annonce EXACTEMENT le fait qu'on détient : plus aucun
//  cas de Klärung ne retient ce mois-là. L'écran de clôture dit le reste.
//
//  Le même fait se produit quand le DERNIER cas est ÉCARTÉ (`fallVerwerfen`) :
//  `offeneFaelle` ne fait aucune différence entre les deux, la cloche non plus.
//
//  `id` déterministe par mois (notifications/repository.js) : rouvrir puis
//  reboucler le même cas ne fait pas sonner deux fois la même phrase.
// ============================================================
const monatFreigeraeumt = async (liste, f, akteur) => {
  const monat = clean(f && f.monat);
  if (!monat) return false;                       // un cas sans mois ne libère aucun mois
  if (offeneFaelleImMonat(liste, monat).length) return false;
  const titel = `${tt("Alle Lohn-Klärungen erledigt")} — ${monat}`;
  const text = `${tt("Kein Fall hält den Monatsabschluss mehr auf.")} `
    + `${tt("Zuletzt")}: ${nummerVorne(f, f.name)}`;
  await logEreignis({
    domaene: "lohn", aktion: "abschluss_klaerungen_erledigt", akteur: akteur || null,
    ref: monat, vorher: "offen: 1", nachher: "offen: 0",
    details: { monat, letzterFall: f.id, name: f.name, status: f.status },
  });
  await melde({ an: lohnMineurAn(LOHN_MINEURS.GLOCKEN_NUR_LOHN) ? "dispo:lohn" : "dispo:chefin", typ: "lohn_klaerung", prioritaet: "wichtig",   // D1 : sous lohn:glocken_nur_lohn — Wortlaut n°560 ② (07.11) : Lohn-Klärung au seul profil Lohn
    // `view: "lohn"` — l'écran de clôture du mois vit DANS le Lohn (App.jsx,
    // `mode==="monat"`) : c'est l'adresse que les autres cloches du module
    // emploient déjà, et la seule qui ouvre quelque chose.
    id: `lohnklaerung-monat-frei:${monat}`, titel, text, ziel: { view: "lohn" } });
  return true;
};

// ============================================================
//  04.09.2026 — PROPRIETAIRE TRANCHE : TOUTE DÉCISION TRANCHÉE RESTE RÉVISABLE.
//
//  « für Lohn freigegeben » est le dernier mot du circuit — et il ne parle pas
//  que du cas : `offeneFaelleImMonat` (plus haut) le lit, et la clôture du mois
//  entier attend qu'il soit posé. Posé par erreur, sur le mauvais cas, il
//  ouvrait la porte du mois de paie SANS AUCUNE PORTE DE RETOUR : ni `fragen`
//  (`:201`), ni `geklaert` (`:238`) ne rouvrent un cas libéré — ils refusent —
//  et l'écran masque tout le bloc d'actions (`KlaerungTab.jsx:148`).
//
//  LA RÈGLE DE LA MAISON, appliquée mot pour mot :
//   · un rôle HABILITÉ — celui qui ferme le mois ferme et rouvre ce qui le
//     débloque : domaine « abschluss », surcharge de la matrice comprise ;
//   · un MOTIF obligatoire — comme `abschlussRepository.oeffnen` (`:168`) ;
//   · une ligne de Verlauf AVANT/APRÈS avec le motif (doctrine n°158) ;
//   · la CLOCHE à qui suit le dossier ;
//   · le VERROU DU MOIS CLOS qui refuse : reprendre la Freigabe d'un mois déjà
//     photographié rouvrirait les chiffres par la bande. On refuse en le
//     disant, et on nomme la sortie — rouvrir le mois d'abord.
// ============================================================
//
//  05.09.2026 (S59) — ET LE REFUS LAISSE UNE TRACE. La maison journalisait les
//  écritures, jamais les refus : un droit retiré mordait en silence. La garde
//  rend toujours la MÊME phrase à l'appelant — rien ne change pour lui — et
//  écrit en plus une ligne `zugriff_verweigert` qui nomme le domaine, la
//  PORTE exacte, le rôle et le motif. Dé-doublonnée à la minute
//  (lib/verlauf.js) : trois clics de suite sur un bouton refusé sont un fait,
//  pas trois. La trace ne peut pas faire échouer le refus.
const rolleFehler = async (rolle, schreibRechte, porte) => {
  const text = !rolle
    ? tt("Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt")
    : !darfSchreiben("abschluss", rolle, schreibRechte)
    ? `${tt("Nur")} ${schreibRollen("abschluss", schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("schließen einen Monat")}`
    : null;
  if (text) {
    await zugriffVerweigert({ domaene: "abschluss", porte: porte || "lohnklaerung",
      rolle: rolle || null, grund: text });
  }
  return text;
};

const monatVerriegelt = async (monat) => {
  if (!clean(monat)) return null;
  const zu = await abschlussRepository.istGeschlossen(monat);
  return zu ? monatSatz(`${tt("Der Monat")} ${monat} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`) : null;
};

const _roh = {
  /** 05.09.2026 (26b) — LA REPRISE SE FAIT ICI, À LA LECTURE. Tous les
   *  lecteurs du module passent par cette porte (l'écran, la clôture du mois,
   *  et les huit méthodes ci-dessous) : un cas ouvert avant la décision sort
   *  donc numéroté partout, du premier coup, sans migration ni écriture de
   *  rattrapage. La première écriture qui suit fige les numéros dans le
   *  magasin, puisqu'elle repart de cette liste-ci. */
  async liste() {
    const l = await sGet(LOHN_KLAERUNG_KEY, []);
    return nummeriert(Array.isArray(l) ? l : []);
  },

  /** Le Lohnmanager ouvre le cas — « Klärung erforderlich ».
   *
   *  `frist` (S12, bord 4) : l'échéance de la réponse, « YYYY-MM-DD »,
   *  FACULTATIVE — le cahier en pose une (« délai 05.10 »), un cas ouvert
   *  depuis la liste des candidats n'en a pas, et on n'en invente aucune. */
  async anlegen({ name, maId, monat, schicht, grund, frist }, akteur) {
    if (!clean(name)) throw new Error("Mitarbeiter ist Pflicht");
    if (!clean(grund)) throw new Error("Der Grund ist Pflicht");
    { const zu = await monatVerriegelt(klaerungMonatRealAn() ? (clean(monat) || isoDay(new Date()).slice(0, 7)) : monat); if (zu) throw new Error(zu); }   // L08 (M1.ba-03b) : pas de cas neuf dans un mois clos — `fallVerwerfen` refuserait ensuite de l'écarter · T42 (lohn:klaerung_monat_real, AUS) : EIN, sans « monat » le verrou lit le mois réel (nm)
    const alt = await _roh.liste(); const pid = clean(maId) ? fallMaId(await sGet(STAMMDATEN_KEY, null).catch(() => null), maId) : "";   // MA-2 24.12 : nur die Nummer einer bekannten Person
    // 23.09.2026 (Gate Sweep ⑦) — LE MÊME CAS OUVERT DEUX FOIS. La liste des
    // candidats (KlaerungTab) masque un candidat dès qu'un cas porte son
    // `nom|Schicht`, mais seulement APRÈS le rechargement : un second clic sur
    // « Fall anlegen » avant lui ouvrait un second cas identique, avec son
    // propre numéro K-…, et le mois restait retenu deux fois — il fallait
    // écarter le double à la main, motif compris. Un cas encore OUVERT (même
    // autorité que la clôture : `offeneFaelle`) qui dit déjà la même chose,
    // sur le même homme, le même mois et la même Schicht, EST ce cas-là : on
    // le rend, on n'en fabrique pas un second. Un cas libéré ou écarté ne
    // compte pas — rouvrir la même question après coup reste un acte neuf.
    const schon = offeneFaelle(alt).find((x) => gleicheFallPerson(x, { maId: pid, name })
      && (x.monat || "") === (clean(monat) || "") && (x.schicht || "") === (clean(schicht) || "")
      && x.grund === clean(grund));
    if (schon) return schon; const fallId = rid(), nm = clean(monat) || isoDay(new Date()).slice(0, 7), lokal = await fallNummerVergeben(alt, nm, [clean(name), clean(schicht), clean(grund)]);   // paie E3 : l'id d'abord — la RPC est idempotente par cas
    const f = { id: fallId, name: clean(name), ...(pid ? { maId: pid } : {}), monat: clean(monat) || "",
      schicht: clean(schicht) || "", grund: clean(grund),
      // Le numéro naît AVEC le cas — jamais recalculé ensuite.
      nummer: await nummerVomServer(nummerWaehlen(lokal, await serverNummer(fallId, nm), alt.map((x) => x && x.nummer)), lokal, () => fallNummerVergeben(alt, nm, [clean(name), clean(schicht), clean(grund)])),   // paie E3 + LOT G 3 : le numéro de la RPC E3 s'il est sûr ; sinon `nummer_ziehen` (interrupteur nummern_server) ; sinon — hors ligne, AUS, absent — le numéro du client, à l'octet
      // Une échéance illisible n'est pas une échéance : on n'en garde aucune
      // plutôt qu'une fausse (même règle que `lib/dates.js#dayDate`).
      frist: /^\d{4}-\d{2}-\d{2}$/.test(clean(frist)) ? clean(frist) : "",
      status: "Klärung erforderlich",
      frage: null, frageTs: null,
      antwort: null, antwortVon: null, antwortTs: null,
      entscheidung: null, geklaertVon: null, geklaertTs: null,
      freigegebenVon: null, freigabeTs: null,
      von: akteur || "Lohn", createdAt: new Date().toISOString() };
    await sSet(LOHN_KLAERUNG_KEY, [...alt, f]); fallNummerErledigt(f.nummer, [f.name, f.schicht, f.grund]);
    await klaerungSpur("lohnklaerung_angelegt", f,
      // 18.10.2026 · train 4 — le motif exigé (l.480) voyage au premier étage
      // de la ligne (l'enveloppe le porte déjà, l.363) ; details le garde.
      { akteur: f.von, grund: f.grund, details: { grund: f.grund, frist: f.frist || null } });
    invalidiere();
    return f;
  },

  /** DEPUIS le cas : la question part à l'Einsatzleitung — « Frage gesendet ». */
  async fragen(id, frage, akteur, clientRequestId = null) {
    if (!clean(frage)) throw new Error("Die Frage ist Pflicht");
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (f.status === FREI) throw new Error("Bereits für Lohn freigegeben"); if (f.verworfen) throw new Error(tt("Fall verworfen")); if (f.status === "geklärt") throw new Error("Inzwischen entschieden (Status: geklärt) — bitte neu laden");   // PR-gf-c-09 (11.11) : un cas décidé ne retombe pas en « Frage gesendet » depuis un écran périmé
    // ============================================================
    //  24.10.2026 · GATE SWEEP ① — LA MÊME QUESTION REJOUÉE RÉÉCRIVAIT SON
    //  HEURE. L'id déterministe de la cloche (plus bas) empêchait le second
    //  avis ; le MONDE, lui, changeait quand même : `frageTs` repartait à
    //  l'instant du rejeu, et le Verlauf prenait une seconde ligne
    //  « lohnklaerung_gefragt ». Or cet horodatage EST la date de départ du
    //  délai de réponse (`frist`, S12 bord 4) : le rejouer repoussait
    //  l'échéance d'un cas que personne n'avait reposé.
    //
    //  LA CLEF VIENT DE L'ÉMETTEUR (`clientRequestId`, l'idiome de la maison
    //  — `zeitbefundRepository.abrechnungNachtragen`, zeitbefund/repository.js
    //  l.992-999) et se lit APRÈS les gardes (question Pflicht, cas trouvé,
    //  Freigabe) : elle ne transforme jamais un geste refusé en geste
    //  accepté. Une question CORRIGÉE est un envoi neuf, donc une clef neuve
    //  — elle s'écrit, et sa cloche remplace la précédente comme avant.
    // ============================================================
    const ruf = clean(clientRequestId) || null;
    if (ruf && f.frageRuf === ruf) return f;
    const neu = { ...f, frage: clean(frage), frageTs: new Date().toISOString(),
      status: "Frage gesendet", ...(ruf ? { frageRuf: ruf } : {}) };
    await sSet(LOHN_KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await klaerungSpur("lohnklaerung_gefragt", neu, { akteur, vorher: f.status, details: { frage: neu.frage } });
    // 18.10.2026 · train 4 — id DÉTERMINISTE (règle 19 des notifications) : la
    // question rejouée (double clic, F5) REMPLACE sa cloche au lieu d'en
    // empiler une seconde chez l'Einsatzleitung. Mesuré au banc : 625 → 626
    // avis sur un rejeu à l'identique. Une question corrigée garde le même id
    // et remplace aussi : la cloche montre la dernière version, c'est le sens.
    await melde({ id: "lohn-klaerung-frage:" + neu.id,
      an: "dispo:einsatzleiter", typ: "lohn_klaerung", prioritaet: "wichtig",
      // 05.09.2026 (26b) — LE NUMÉRO EN TÊTE DE LA CLOCHE. C'est par lui que le
      // cas se nomme au téléphone : l'Einsatzleitung doit pouvoir répondre
      // « K-2026-09-014 » sans lire un UUID. Le numéro n'est pas un mot : il
      // reste identique dans les six langues, devant un titre qui, lui, se
      // traduit chez le lecteur (`tt()`).
      titel: nummerVorne(neu, "Lohn-Klärung: " + neu.name
        + (neu.schicht ? " · " + neu.schicht : "")),
      // BUGS-947 · R1-5 — LA CLOCHE MENAIT AU PLAN, LA RÉPONSE S'ÉCRIT
      // AILLEURS. La question de la Klärung se répond dans la Durchführung
      // (DurchfuehrungBoard) ; le Wochenplan ne montre ni le cas ni le champ
      // où répondre. On envoyait donc l'Einsatzleitung sur un écran qui ne
      // porte pas le geste qu'on lui demande. Même cible que les cloches
      // jumelles de `modules/ln/klaerung.js`, qui visent cet écran-là.
      text: neu.frage, ziel: { view: "durchfuehrung" } });
    invalidiere();
    return neu;
  },

  /** L'Einsatzleitung répond — « Antwort erhalten », le Lohn est prévenu. */
  async antworten(id, antwort, akteur) {
    if (!clean(antwort)) throw new Error("Die Antwort ist Pflicht");
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (f.verworfen) throw new Error(tt("Fall verworfen"));   // L07 (M1.ba-03b)
    if (f.status !== "Frage gesendet") throw new Error("Keine offene Frage zu diesem Fall");
    const neu = { ...f, antwort: clean(antwort), antwortVon: akteur || "Einsatzleitung",
      antwortTs: new Date().toISOString(), status: "Antwort erhalten" };
    await sSet(LOHN_KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await klaerungSpur("lohnklaerung_beantwortet", neu, { akteur: neu.antwortVon, vorher: f.status, details: { antwort: neu.antwort } });
    await lkZieheZurueck(["lohn-klaerung-frage:" + neu.id]); await melde({ ...glockeIdWennAn("lohn-klaerung-antwort:" + neu.id), an: "dispo:lohn", typ: "lohn_klaerung", prioritaet: "normal",   // n°1061-a (paie : RETRAIT seul, relu M3) : la question a sa réponse → sa cloche s'éteint ; la réponse porte un id
      titel: nummerVorne(neu, "Antwort der Einsatzleitung — " + neu.name),
      text: neu.antwort, ziel: { view: "lohn" } });
    invalidiere();
    return neu;
  },

  /** Le Lohnmanager tranche — « geklärt », la décision est documentée.
   *  Aussi possible SANS question envoyée (le cas s'est éclairci seul). */
  /** @rueckweg verwerfenZuruecknehmen — un cas clarifié se rouvre par la reprise du rejet. */
  async geklaert(id, entscheidung, akteur) {
    if (!clean(entscheidung)) throw new Error("Die Entscheidung ist Pflicht");
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (f.status === FREI) throw new Error("Bereits für Lohn freigegeben");
    // BUGS-947 · S166-7 — UN CAS ÉCARTÉ N'EST PAS UN CAS OUVERT. `verwerfen`
    // est la fin de l'autre côté : le cas sort de `offeneFaelle` et ne retient
    // plus la clôture du mois. Rien ici ne regardait ce drapeau : on pouvait
    // déclarer « geklärt » un cas écarté, puis le libérer (ce qui rejoue
    // `monatFreigeraeumt` et sonne pour un mois déjà dégagé), et le dossier
    // portait alors DEUX fins contradictoires avec deux lignes de Verlauf qui
    // se démentent. Un cas écarté se ROUVRE d'abord, par la reprise motivée
    // (`verwerfenZuruecknehmen`, juste en bas) — jamais en passant par-dessus.
    // BUGS-947 (S166-7) — LE MOT EST UNE CLEF QUI EXISTE. « Fall verworfen »
    // (« Cas écarté ») porte déjà ses cinq traductions ; ses deux soeurs de ce
    // fichier (« Der Fall ist bereits verworfen », « … ist nicht verworfen »)
    // disent autre chose. Inventer une phrase neuve qui redit ce qu'une clef
    // traduite dit déjà serait une dette inutile.
    if (f.verworfen) throw new Error(tt("Fall verworfen")); if (f.status === "geklärt" && f.entscheidung === clean(entscheidung)) return f;   // PR-lohn-c-03 / PR-gf-c-09 (11.11) : le même « geklärt » rejoué n'écrit pas deux fois
    const neu = { ...f, entscheidung: clean(entscheidung),
      geklaertVon: akteur || "Lohn", geklaertTs: new Date().toISOString(),
      status: "geklärt" };
    await sSet(LOHN_KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await klaerungSpur("lohnklaerung_geklaert", neu, { akteur: neu.geklaertVon, vorher: f.status, details: { entscheidung: neu.entscheidung } }); await lkZieheZurueck(["lohn-klaerung-frage:" + neu.id, "lohn-klaerung-antwort:" + neu.id]);   // n°1061-a : geklärt → question et réponse s'éteignent
    invalidiere();
    return neu;
  },

  /** Dernier pas : « für Lohn freigegeben » — seulement après geklärt. */
  async freigeben(id, akteur) {
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (f.status !== "geklärt") throw new Error("Erst klären, dann freigeben");
    if (f.verworfen) throw new Error(tt("Fall verworfen"));   // S166-7
    const neu = { ...f, freigegebenVon: akteur || "Lohn",
      freigabeTs: new Date().toISOString(), status: FREI };
    const liste = alt.map((x) => (x.id === id ? neu : x));
    await sSet(LOHN_KLAERUNG_KEY, liste);
    await klaerungSpur("lohnklaerung_freigegeben", neu, { akteur: neu.freigegebenVon, vorher: f.status });
    // 05.09.2026 (S12) — LE DERNIER CAS LIBÉRÉ NE PRÉVENAIT PERSONNE.
    await monatFreigeraeumt(liste, neu, neu.freigegebenVon);
    invalidiere();
    return neu;
  },

  /** LE RETOUR (04.09.2026) : « für Lohn freigegeben » se REPREND — le cas
   *  redevient « geklärt », donc il retient de nouveau la clôture du mois.
   *  Rien n'est effacé : la Freigabe reprise laisse son auteur, son heure et
   *  son motif au dossier, et une ligne au Verlauf. */
  async freigabeZuruecknehmen(id, grund, akteur, rolle = null, schreibRechte = null) {
    const rf = await rolleFehler(rolle, schreibRechte, "lohnklaerung.freigabeZuruecknehmen");
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error(tt("Grund ist Pflicht"));
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (f.status !== FREI) throw new Error(tt("Der Fall ist nicht für Lohn freigegeben"));
    const mv = await monatVerriegelt(f.monat);
    if (mv) throw new Error(mv);
    const jetzt = new Date().toISOString();
    const neu = { ...f, status: "geklärt",
      // Ce qui a eu lieu ne cesse pas d'avoir eu lieu : on ne remet pas
      // `freigegebenVon` à null en douce — on NOMME la reprise à côté.
      freigabeZurueckVon: akteur || "Lohn", freigabeZurueckTs: jetzt,
      freigabeZurueckGrund: clean(grund) };
    await sSet(LOHN_KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await klaerungSpur("lohnklaerung_freigabe_zurueckgenommen", neu,
      { akteur: neu.freigabeZurueckVon, vorher: FREI, grund: neu.freigabeZurueckGrund,
        details: { freigegebenVon: f.freigegebenVon || null, freigabeTs: f.freigabeTs || null } });
    // La cloche part au bureau de paie : c'est lui qui butera sur la clôture
    // redevenue impossible, et il doit savoir POURQUOI avant de la chercher.
    // `id` déterministe (notifications/repository.js:270) — reprendre deux fois
    // le même cas ne fait pas sonner deux cloches.
    await melde({ an: "dispo:lohn", typ: "lohn_klaerung", prioritaet: "wichtig",
      id: `lohnklaerung-freigabe-zurueck:${f.id}`,
      titel: nummerVorne(neu, tt("Entscheidung zurückgenommen") + " — " + neu.name),
      text: neu.freigabeZurueckGrund, ziel: { view: "lohn" } });
    invalidiere();
    return neu;
  },

  // ============================================================
  //  04.09.2026 — PROPRIETAIRE TRANCHE : UN CAS OUVERT PAR ERREUR S'ÉCARTE
  //  (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, ligne 91).
  //
  //  CE QUI ÉTAIT MESURÉ : `anlegen` (plus haut) ouvre un cas d'un clic —
  //  depuis le formulaire ET depuis la liste des candidats du plan, où un
  //  bouton « Fall anlegen » suffit. Un cas ouvert sur la mauvaise personne,
  //  le mauvais mois, ou pour une raison qui s'évapore, ne pouvait plus être
  //  refermé QUE par le circuit complet — poser une question, la faire
  //  répondre, trancher, libérer — et il BLOQUAIT la clôture du mois entier
  //  pendant ce temps (`offeneFaelleImMonat`, lue par abschluss/logic.js).
  //  Aucune méthode de suppression n'existait.
  //
  //  ÉCARTER N'EST PAS TRANCHER. Un cas écarté ne devient pas « geklärt » —
  //  ce serait affirmer qu'une décision a été prise. Il porte un DRAPEAU
  //  `verworfen`, lu par l'unique autorité `offeneFaelle` : il sort des
  //  listes d'attente et cesse de retenir le mois, sans qu'un 6ᵉ statut
  //  vienne s'ajouter à `LOHN_KLAERUNG_STATUS` (le Wortlaut en nomme cinq) et
  //  sans que rien soit détruit — le dossier garde son motif d'ouverture, son
  //  dialogue, et maintenant celui de son retrait.
  //
  //  Et parce qu'écarter DÉBLOQUE la paie d'un mois, c'est le même droit que
  //  la clôture (domaine « abschluss »), le même motif obligatoire, le même
  //  verrou du mois clos, la même ligne de Verlauf et la même cloche que la
  //  reprise de Freigabe juste au-dessus.
  // ============================================================
  async fallVerwerfen(id, grund, akteur, rolle = null, schreibRechte = null) {
    const rf = await rolleFehler(rolle, schreibRechte, "lohnklaerung.fallVerwerfen");
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error(tt("Grund ist Pflicht"));
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (f.verworfen) throw new Error(tt("Der Fall ist bereits verworfen"));
    if (f.status === FREI) throw new Error(tt("Bereits für Lohn freigegeben")); const erwartet = arguments.length > 5 ? arguments[5] : null; if (erwartet != null && f.status !== erwartet) throw new Error("Der Fall wurde inzwischen bearbeitet (Status: " + f.status + ") — bitte neu laden");   // PR-lohn-c-04 (11.11) : l'écran dit le statut qu'il a vu (6e argument, hors signature : le Wächter des portes la garde à 5) ; écarter un cas « geklärt » reste permis quand on le voit (S166-7)
    const mv = await monatVerriegelt(f.monat);
    if (mv) throw new Error(mv);
    const jetzt = new Date().toISOString();
    const neu = { ...f, verworfen: true, verworfenVon: akteur || "Lohn",
      verworfenTs: jetzt, verwerfGrund: clean(grund) };
    const listeNachVerwerfen = alt.map((x) => (x.id === id ? neu : x));
    await sSet(LOHN_KLAERUNG_KEY, listeNachVerwerfen);
    await klaerungSpur("lohnklaerung_verworfen", neu,
      { akteur: neu.verworfenVon, vorher: f.status, grund: neu.verwerfGrund });
    // 05.09.2026 (S12) — écarter le DERNIER cas libère le mois exactement comme
    // le libérer : `offeneFaelle` ne fait pas la différence, la cloche non plus.
    await monatFreigeraeumt(listeNachVerwerfen, neu, neu.verworfenVon);
    // L'Einsatzleitung a pu recevoir la question : elle doit savoir qu'elle
    // n'a plus à y répondre. `id` déterministe — écarter deux fois ne sonne
    // qu'une fois (notifications/repository.js:270).
    await lkZieheZurueck(["lohn-klaerung-frage:" + f.id, "lohn-klaerung-antwort:" + f.id]); await melde({ an: "dispo:einsatzleiter", typ: "lohn_klaerung", prioritaet: "normal",   // n°1061-a : verworfen → idem (l'avis « verworfen » reste, il dit pourquoi)
      id: `lohnklaerung-verworfen:${f.id}`,
      titel: nummerVorne(neu, tt("Fall verworfen") + " — " + neu.name),
      text: neu.verwerfGrund, ziel: { view: "durchfuehrung" } });   // R1-5 : idem
    invalidiere();
    return neu;
  },

  /** Le retour : un cas écarté par erreur reprend sa place dans la file — et
   *  retient de nouveau le mois, ce qui est tout l'enjeu. */
  // 23.09.2026 (Gate Sweep ⑤) — LA REPRISE DU RETRAIT DIT POURQUOI, comme ses
  // deux sœurs (`fallVerwerfen`, `freigabeZuruecknehmen`). Rouvrir un cas
  // écarté RE-BLOQUE la clôture du mois entier : sans motif, le dossier
  // montrait « verworfen — Doppelt erfasst » puis un cas de nouveau ouvert,
  // et personne ne pouvait lire pourquoi le mois se retrouvait retenu. Le
  // motif rejoint le dossier ET la ligne de Verlauf.
  async verwerfenZuruecknehmen(id, grund, akteur, rolle = null, schreibRechte = null) {
    const rf = await rolleFehler(rolle, schreibRechte, "lohnklaerung.verwerfenZuruecknehmen");
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error(tt("Grund ist Pflicht"));
    const alt = await _roh.liste();
    const f = alt.find((x) => x.id === id);
    if (!f) throw new Error("Fall nicht gefunden");
    if (!f.verworfen) throw new Error(tt("Der Fall ist nicht verworfen"));
    const mv = await monatVerriegelt(f.monat);
    if (mv) throw new Error(mv);
    const neu = { ...f, verworfen: false,
      verwerfenZurueckVon: akteur || "Lohn", verwerfenZurueckTs: new Date().toISOString(),
      verwerfenZurueckGrund: clean(grund) };
    await sSet(LOHN_KLAERUNG_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await klaerungSpur("lohnklaerung_verwerfen_zurueckgenommen", neu,
      { akteur: neu.verwerfenZurueckVon, vorher: "verworfen", grund: neu.verwerfenZurueckGrund });
    invalidiere();
    return neu;
  },
};

export const lohnKlaerungRepository = seriellesRepository(LOHN_KLAERUNG_KEY, _roh, { nurLesen: ["liste"],
  // 17.09.2026 — domaine `lohn` ; la REPONSE se donne depuis le tableau de la
  // Durchfuehrung, dont le domaine dit deja qui le tient.
  wache: torWache("lohn", {
    je: { antworten: "durchfuehrung" },
  }),
});

// AUDIT 15-H2 (30.10.2026) — en fin de fichier : les lignes au-dessus sont citées par numéro
// (LAUF-4/drehbuch), rien ne se décale.
/** AUDIT 15-H2 (30.10.2026) — die offenen Fälle des Monats, die DIESE Person
 *  halten : ihre eigenen, und die ohne Person (die halten den ganzen Monat).
 *  Ohne Person in der Frage hält jeder offene Fall — im Zweifel geht kein
 *  Geld raus. Dieselbe Autorität (`offeneFaelleImMonat`), nur enger gelesen. */
export const offeneFaelleFuerPerson = (liste, monat, name, maId = "") => {
  const offen = offeneFaelleImMonat(liste, monat);
  if (!clean(name)) return offen;
  return offen.filter((f) => !clean(f.name) || gleicheFallPerson(f, { maId, name }));
};

// ============================================================
//  11.11.2026 · LOT G 3 — LE NUMÉRO D'UN CAS NEUF EST DEMANDÉ AU SERVEUR.
//  `naechsteNummer` (le plus haut du mois + 1) reste l'autorité du REPLI et
//  donne le plancher : le serveur (nummer_ziehen, 20261111107000) ne rend
//  jamais un numéro déjà posé. Interrupteur AUS, fonction absente, hors ligne :
//  le numéro local d'avant, à l'octet (lib/serverNummer.js).
//  Le même geste rejoué par le repository (collision → relecture → rejeu)
//  porte la même demande, donc le même numéro.
//  Banc : src/__tests__/lot-g-1111/server-nummer.test.js
// ============================================================
import { nummerZiehen, anfrageFuer, anfrageErledigt } from "../../lib/serverNummer.js";
const fallSignatur = (monat, teile) => "lohnklaerung|" + monat + "|" + JSON.stringify(teile || []);
export async function fallNummerVergeben(liste, monat, teile) {
  const lokal = naechsteNummer(liste, monat);
  const m = NUMMER_RE.exec(lokal);
  const lauf = await nummerZiehen({ domaene: "lohnklaerung", bereich: m[1], boden: Number(m[2]) - 1, anfrage: anfrageFuer(fallSignatur(m[1], teile)) });
  return lauf ? fallNummerText(m[1], lauf) : lokal;
}
export function fallNummerErledigt(nummer, teile) {
  const m = NUMMER_RE.exec(clean(nummer));
  if (m) anfrageErledigt(fallSignatur(m[1], teile));
}
// ============================================================
//  11.11.2026 · LOT G × paie E3 — DEUX SOURCES SERVEUR, UN SEUL NUMÉRO.
//  La RPC d'E3 (`lohn_klaerung_nummer_vergeben`, par cas) d'abord : si elle rend
//  un numéro sûr pour la liste (`nummerWaehlen`), on le garde. Sinon (migration
//  pas posée, hors ligne, refus) `nummer_ziehen` du lot G, derrière son
//  interrupteur `nummern_server` (AUS par défaut). Les deux muets : le numéro
//  du client, exactement celui d'hier.
//  Banc : src/__tests__/lot-g-1111/klaerung-nummer-zwei-quellen.test.js
// ============================================================
export async function nummerVomServer(gewaehlt, lokal, ziehen) {
  return gewaehlt !== lokal ? gewaehlt : ziehen();
}
