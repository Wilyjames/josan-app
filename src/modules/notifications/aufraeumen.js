// ============================================================
//  §11.1 — « LA NOTIFICATION DISPARAÎT QUAND LE PROBLÈME EST RÉSOLU »
//  Le balayage GROUPÉ. Le retrait unitaire est déjà branché : chaque
//  repository retire sa cloche au moment où il règle le fait. Mais une
//  cloche émise avant ce branchement, ou dont le fait s'est réglé par un
//  autre chemin (import, correction à la main, suppression), reste là
//  pour toujours. C'est ce reliquat que ce balayage nettoie.
//
//  LA RÈGLE QUI COMPTE : on ne juge QUE ce qu'on sait lire. Une famille de
//  cloches dont on ne connaît pas la condition de clôture n'est pas
//  balayée — la supprimer « au cas où » effacerait un rappel qui comptait
//  encore, et personne ne le saurait. Le balayage dit toujours ce qu'il a
//  regardé et ce qu'il a laissé.
// ============================================================
import { clean } from "../../lib/format.js";
import { meldungenAufraeumen } from "../../lib/aktionen.js";
import { sGet } from "../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { istProfil, darfSchreiben, schreibRechteAktuell, DROLE_LABEL, SCHREIB_BEREICHE } from "../../lib/roles.js";
import { verlaufAkteur } from "../../lib/verlauf.js";
import { torWache } from "../../lib/torwache.js";
import { tt } from "../../i18n.js";
import { sonstigeAntraegeRepository } from "../antraege/repository.js";
import { vorschussRest } from "../antraege/timeline.js";
import { kraftstoffRepository } from "../kraftstoff/repository.js";
import { belegFehlt } from "../kraftstoff/logic.js";
import { notificationsRepository } from "./repository.js"; import { glockeErledigtRaeumtAn } from "./erledigtRaeumt.js";   /* n°1061-a */ import { abwesenheitUnentschieden } from "../abwesenheit/logic.js"; import { berlinTag } from "../../lib/dates.js";

/** Les familles dont la condition de clôture est LISIBLE ici, et le nom
 *  qu'on en donne à l'écran. Ajouter une famille = savoir dire quand son
 *  fait est réglé, pas seulement deviner. */
export const PRUEFBARE = [
  { praefix: "antrag", wort: "Anträge (Vorschuss / Tausch)" },
  { praefix: "antrag-lohn", wort: "Vorschuss — vom Lohn abziehen" },
  { praefix: "beleg-fehlt", wort: "fehlende Tankbelege" },
  // ----------------------------------------------------------
  //  T11 · 24.10.2026 — LES DEUX FAMILLES DU PARTANT.
  //
  //  MESURÉ (docs/RENDUS/divergenzmarken-24-10.md, § ②) : ces deux familles
  //  n'étaient PAS dans cette liste, donc le balayage générique ne les voyait
  //  pas, et ne les aurait jamais vues. Leurs deux retraits unitaires ne
  //  passent jamais au départ d'un salarié : `funktionenZuruecknehmen` n'ôte
  //  la cloche que lorsque TOUTES les fonctions sont reprises, et
  //  `beantworteteSchichtNotifs` attend une réponse à UNE Schicht.
  //
  //  LEUR CONDITION DE CLÔTURE EST LISIBLE, et c'est ce qui autorise leur
  //  entrée ici : les deux ids portent le `maId` en PREMIER morceau
  //  (`funktionen-bestaetigt:<maId>`,
  //  `schicht-zuweisung:<maId>:<weekTag>:<bloc>:<jour>`), et la fiche de la
  //  maison dit qui est encore là. Un homme présent garde ses cloches — son
  //  fait n'est pas réglé, et ce n'est pas à ce balayage d'en juger. Un homme
  //  que la fiche ne porte plus n'a plus d'écran où les lire : elles ne
  //  peuvent plus partir par aucun autre chemin.
  //
  //  Depuis ce lot, le départ lui-même les emporte
  //  (`verwaltungRepository.mitarbeiterEntfernt`, neuvième branche) ; ce
  //  balayage-ci est le rattrapage de celles qui sont DÉJÀ derrière — la
  //  raison d'être de ce fichier, écrite en tête.
  // ----------------------------------------------------------
  { praefix: "schicht-zuweisung", wort: "Schicht-Zuweisungen entfernter Mitarbeiter" },
  { praefix: "funktionen-bestaetigt", wort: "Funktionen entfernter Mitarbeiter" },
];
const PRAEFIXE = PRUEFBARE.map((p) => p.praefix); const praefixe = () => (glockeErledigtRaeumtAn() ? [...PRAEFIXE, ...PRUEFBARE_1061.map((p) => p.praefix)] : PRAEFIXE);   // n°1061-a : sous AUS, la liste d'aujourd'hui

/** `antrag:<id>` · `antrag:<id>:lohn` · `beleg-fehlt:<belegId>` — le préfixe
 *  dit la famille, le morceau suivant dit l'objet. */
export function zerlege(id) {
  const teile = String(id || "").split(":");
  if (teile.length < 2) return null;
  const praefix = clean(teile[0]);
  if (!praefixe().includes(praefix)) return null;
  return { praefix, refId: clean(LETZTES_STUECK_1061.includes(praefix) ? teile[teile.length - 1] : teile[1]) };   // n°1061-a : uk-*:<drole>:<id> — l'objet est le DERNIER morceau
}

/**
 * Les faits ENCORE OUVERTS, lus dans les magasins qui les portent.
 * Rend `{ fakten: Set<"praefix:refId">, gelesen: [praefix] }` — `gelesen`
 * énumère les familles réellement consultées : ce qui n'a pas pu être lu
 * n'entre pas dans le jugement, il n'en sort pas non plus.
 */
export async function offeneFakten() {
  const fakten = new Set();
  const gelesen = [];

  try {
    const { antraege } = await sonstigeAntraegeRepository.uebersicht(); for (const k of await abwesenheitFakten()) fakten.add(k);   // audit 11.11 : `antrag:<id>` est AUSSI la cloche d'une Krankmeldung / d'un Urlaubsantrag (state:antraege) — voir en bas
    gelesen.push("antrag", "antrag-lohn");
    const offeneStatus = ["beantragt", "pruefung", "rueckfrage"];
    // toutes les coupes déjà faites, tous Vorschüsse confondus
    const abzuege = (antraege || [])
      .filter((a) => a && a.typ === "vorschuss")
      .flatMap((a) => (Array.isArray(a.abzuege) && a.abzuege.length
        ? a.abzuege
        : (a.status === "abgezogen"
          ? [{ betrag: a.abzugBetrag != null ? +a.abzugBetrag : (+a.betrag || 0) }] : []))
        .map((z) => ({ antragId: a.id, betrag: +((z && z.betrag) || 0) })));
    for (const a of antraege || []) {
      if (!a) continue;
      // la demande attend encore une décision
      if (offeneStatus.includes(a.status)) fakten.add(`antrag:${a.id}`);
      // le Vorschuss accordé attend encore d'être coupé — TANT QU'IL RESTE
      // quelque chose : une coupe partielle ne referme pas le dossier.
      if (a.typ === "vorschuss" && a.status === "genehmigt"
        && vorschussRest(a, abzuege).rest > 0) fakten.add(`antrag-lohn:${a.id}`);
    }
  } catch (e) { console.warn("[aufraeumen] Anträge", e); }

  try {
    const lt = await kraftstoffRepository.leitstand();
    gelesen.push("beleg-fehlt");
    // `belegFehlt` est LA règle du module — y compris le Belegverlust
    // enregistré, qui clôt la chasse au justificatif. Recalculer « il n'y a
    // pas de fichier » ici ferait un second juge, et il se tromperait.
    for (const a of (lt && lt.anfragen) || [])
      if (belegFehlt(a) && a.beleg) fakten.add(`beleg-fehlt:${a.beleg.id}`);
  } catch (e) { console.warn("[aufraeumen] Kraftstoff", e); }

  // ----------------------------------------------------------
  //  T11 — QUI EST ENCORE LÀ. Le fait ouvert de ces deux familles est
  //  l'HOMME lui-même : tant qu'il figure à la fiche, sa cloche personnelle
  //  tient debout ; le jour où il n'y figure plus, elle n'a plus de lecteur.
  //
  //  LA GARDE DU MAGASIN VIDE EST LE COEUR DE CE BLOC. Une fiche vide ne se
  //  distingue pas d'une fiche NON LUE — un store neuf, un poste hors ligne,
  //  une lecture qui a rendu `null`. Sans ce `if`, un magasin vide ferait
  //  juger TOUTE cloche personnelle comme orpheline et les emporterait
  //  toutes : « supprimer au cas où » est exactement ce que l'en-tête de ce
  //  fichier interdit. Zéro homme lu, donc rien de jugé, et `uebersprungen`
  //  le dira.
  // ----------------------------------------------------------
  try {
    const sd = await sGet(STAMMDATEN_KEY, null);
    const maIds = (((sd && sd.mitarbeiter) || []) .map((m) => clean(m && m.id))).filter(Boolean);
    if (maIds.length) {
      gelesen.push("schicht-zuweisung", "funktionen-bestaetigt");
      for (const id of maIds) {
        fakten.add(`schicht-zuweisung:${id}`);
        fakten.add(`funktionen-bestaetigt:${id}`);
      }
    }
  } catch (e) { console.warn("[aufraeumen] Stammdaten", e); }

  return { fakten, gelesen };
}

// ============================================================
//  T11 · 24.10.2026 — LES CLOCHES DONT L'ADRESSE NE DÉSIGNE PERSONNE.
//
//  MESURÉ (docs/RENDUS/divergenzmarken-24-10.md, § ②) : trois des cinq
//  cloches orphelines de production portent une adresse `dispo:<drole>` qui
//  n'a jamais existé — `dispo:ln` alors que le profil réel est `lnb`,
//  `dispo:hausmeister` qui n'est dans aucune matrice. `pruefeEmpfaenger`
//  (repository.js) voit le cas et ne fait qu'un `console.warn`, par
//  conception : « on ne corrige PAS l'adresse automatiquement — deviner un
//  destinataire serait pire que de le signaler ».
//
//  CE BLOC NE DEVINE RIEN, et c'est ce qui le sépare de ce que cette
//  décision interdit. Il ne réécrit aucune adresse et ne choisit aucun
//  destinataire : il CONSTATE, contre la matrice elle-même (`istProfil`),
//  qu'une adresse ne désigne aucun profil — donc que cette cloche n'est
//  livrée à personne, n'apparaît dans AUCUNE liste de destinataire, et ne
//  peut plus partir par aucun chemin. La garder, c'est garder un message que
//  personne ne lira jamais ; la retirer laisse sa ligne au Verlauf
//  (`notifications_zurueckgezogen` nomme les ids et les types), donc rien
//  n'est perdu de ce qui a été dit.
//
//  POURQUOI LA LECTURE DE L'ÉMETTEUR, et pas la liste reçue : une cloche à
//  adresse morte n'est dans la liste d'AUCUN écran — c'est la définition même
//  du défaut. Le balayage qui ne jugerait que `meldungen` ne pourrait, par
//  construction, jamais la voir (n°266 : « l'émetteur doit pouvoir se relire
//  pour sortir »).
//
//  LA CAUSE, elle, est fermée en amont par ce même lot : `todo/aufgabe.js`
//  valide désormais le rôle stocké contre la matrice avant d'en faire une
//  adresse. Ce bloc-ci est le rattrapage de ce qui est déjà écrit.
// ============================================================
/** Les ids des cloches posées dont l'adresse `dispo:<drole>` ne désigne aucun
 *  profil de la matrice. Lecture pure : ne retire rien. */
export function unerreichbareIds(posee = []) {
  return (posee || []).filter((n) => {
    const an = clean(n && n.an);
    if (!an.startsWith("dispo:")) return false;   // une seule forme se juge ici
    return !istProfil(an.slice(6));
  }).map((n) => n.id).filter(Boolean);
}

/** Darf die Sitzung aufräumen? Rend le refus, ou `null`. Ohne Profil
 *  (Mitarbeiter, keine Sitzung) IMMER ein Refus — anders als `torWache`. */
export function aufraeumenFehler() {
  const a = verlaufAkteur();
  const drole = clean(a && a.drole);
  if (drole && istProfil(drole)) {
    if (darfSchreiben("meldungen", drole, schreibRechteAktuell())) return null;
    return torWache("meldungen")("aufraeumenAusfuehren")
      || tt("Keine Berechtigung: Rolle „{rolle}“ darf im Bereich „{bereich}“ nicht schreiben")
        .replace("{rolle}", DROLE_LABEL[drole] || drole).replace("{bereich}", SCHREIB_BEREICHE.meldungen.label);
  }
  return tt("Keine Berechtigung: Rolle „{rolle}“ darf im Bereich „{bereich}“ nicht schreiben")
    .replace("{rolle}", drole || "—").replace("{bereich}", SCHREIB_BEREICHE.meldungen.label);
}

/**
 * Le balayage. Rend ce qu'il a fait, en toutes lettres :
 *   { entfernt: [{id, titel}], geprueft: n, uebersprungen: n,
 *     gescheitert: n, familien: [] }
 * `uebersprungen` compte les cloches qu'on n'a PAS jugées — c'est le
 * chiffre honnête, celui qui empêche de croire que tout a été passé en revue.
 * `gescheitert` compte celles qu'on a jugées RÉGLÉES et qu'on n'a pas su
 * retirer (A7 — 02.09.2026, agents) : l'échec était avalé par le catch, le
 * rapport n'en portait aucune trace, et l'écran en concluait « tous ont
 * encore un dossier ouvert » — un message qui ment sur l'état de
 * l'entreprise. Un chiffre honnête compte aussi ce qui est tombé.
 */
export async function aufraeumenAusfuehren(meldungen = []) {
  // R33 · Etappe 2 — DER BESEN GEHÖRT DER DISPOSITION. Die zweite Passe
  //  zieht HAUSWEIT zurück (`meldungenVomTyp` → `zurueckziehenAlle`), und
  //  `torWache` schweigt ohne Profil — ein Mitarbeiter (drole "mitarbeiter"
  //  oder keiner) zog so fremde Meldungen zurück. Hier wird VERWEIGERT, wo
  //  die Torwache schweigen würde: nur ein Dispo-Profil mit Schreibrecht
  //  „meldungen“ (role_permissions `schreiben.meldungen`) räumt auf.
  const fehler = aufraeumenFehler();
  if (fehler) throw new Error(fehler);
  const { fakten, gelesen } = await offeneFakten(); const an1061 = glockeErledigtRaeumtAn(); const f1061 = an1061 ? await offeneFakten1061() : null; if (f1061) { for (const k of f1061.fakten) fakten.add(k); gelesen.push(...f1061.gelesen); }   // n°1061-a : sous AUS, rien de plus n'est lu
  const beurteilbar = [], rest = [], familieErledigt = [];
  for (const n of meldungen || []) {
    const z = zerlege(n && n.id); const fam = !z && f1061 ? familieOhneId1061(n, f1061) : null; if (fam === "erledigt") { familieErledigt.push(n); continue; }   // n°1061-a : une vieille cloche sans référence se juge par sa famille
    (z && gelesen.includes(z.praefix) ? beurteilbar : rest)
      .push(z ? { ...n, __typ: z.praefix, __ref: z.refId } : n);
  }
  const { erledigt: erledigtRef } = meldungenAufraeumen(
    beurteilbar.map((n) => ({ ...n, typ: n.__typ, refId: n.__ref })), fakten); const erledigt = familieErledigt.length ? [...erledigtRef, ...familieErledigt] : erledigtRef;
  const entfernt = [], gescheitert = [];
  for (const m of erledigt) {
    try {
      await notificationsRepository.zurueckziehen(m.id);
      entfernt.push({ id: m.id, titel: m.titel || m.typ });
    } catch (e) {
      // A7 : le geste est tombé, le fait reste RÉGLÉ. On le dit.
      gescheitert.push({ id: m.id, titel: m.titel || m.typ });
      console.warn("[aufraeumen] zurückziehen", m.id, e);
    }
  }
  // T11 — LA SECONDE PASSE : les adresses mortes. Elle lit l'émetteur, donc
  //  elle voit ce qu'aucune liste d'écran ne porte. Les ids déjà retirés plus
  //  haut en sortent : une cloche ne se retire pas deux fois, et le chiffre
  //  resterait faux. Best-effort comme la première passe — un retrait tombé
  //  compte dans `gescheitert`, jamais dans `entfernt`.
  let unerreichbar = 0;
  try {
    const posee = await notificationsRepository.meldungenVomTyp();
    const deja = new Set(entfernt.map((x) => x.id));
    const tot = (posee || []).filter((n) => !deja.has(n.id));
    const ids = new Set(unerreichbareIds(tot));
    if (ids.size) {
      const r = await notificationsRepository.zurueckziehenAlle([...ids]);
      unerreichbar = (r && r.entfernt) || 0;
      for (const n of tot) if (ids.has(n.id)) entfernt.push({ id: n.id, titel: n.titel || n.typ });
    }
  } catch (e) { console.warn("[aufraeumen] unerreichbare Empfänger", e); }

  return { entfernt, geprueft: beurteilbar.length + familieErledigt.length, uebersprungen: rest.length,
    gescheitert: gescheitert.length, unerreichbar,
    familien: (an1061 ? [...PRUEFBARE, ...PRUEFBARE_1061] : PRUEFBARE).filter((p) => gelesen.includes(p.praefix)).map((p) => p.wort) };
}

// ------------------------------------------------------------
//  Audit 11.11.2026 · mod-notifications — LE BALAI EMPORTAIT LA CLOCHE D'UNE
//  KRANKMELDUNG ENCORE OUVERTE.
//  La famille `antrag:<id>` a DEUX livres : les sonstige Anträge (Vorschuss,
//  Tausch — lus plus haut) et les Abwesenheits-Anträge de `state:antraege`
//  (App : « Neu: Krankmeldung », kritisch, à l'Einsatzleitung ; « Neu:
//  Urlaubsantrag » à quatre bureaux ; abwesenheit/wirkung.js). Le balai ne
//  lisait que le premier : une Krankmeldung du matin, « eingereicht », passait
//  pour un dossier clos et sa cloche partait chez TOUS les destinataires.
//  Reste ouvert ici : ce que personne n'a tranché (`abwesenheitUnentschieden`,
//  la liste de la maison), et une Krankmeldung accordée tant que l'homme est
//  malade (il faut encore le remplacer). Un livre illisible JETTE : la famille
//  `antrag` n'est alors pas jugée du tout (« ne touche pas ce qu'il ne sait
//  pas juger »). La clé suit `zerlege` : le premier segment de l'id.
// ------------------------------------------------------------
async function abwesenheitFakten(heute = berlinTag(new Date())) {
  const liste = await sGet("state:antraege", []);
  if (!Array.isArray(liste)) throw new Error("state:antraege unlesbar");
  return liste.filter((a) => a && a.id && (abwesenheitUnentschieden(a.status)
    || (a.typ === "krank" && a.status === "genehmigt" && String(a.bis || a.von || "").slice(0, 10) >= String(heute || ""))))
    .map((a) => `antrag:${clean(String(a.id).split(":")[0])}`);
}

// ============================================================
//  n°1061-a · glocke:erledigt_raeumt_1123 (AN seulement) — LES FAMILLES DE L'ORDRE n°1061.
//  Le balai reste un geste MANUEL (« Erledigte aufräumen ») ; sous AN il juge en plus :
//   · par id (préfixe → l'élément) : les cloches posées sous AN, et `aufgabe-zugewiesen` / `lohn-klaerung-frage`
//     qui portaient déjà un id stable ;
//   · par FAMILLE, les vieilles cloches à id aléatoire qui ne nomment aucun élément (cause 1) : on ne sait pas
//     laquelle va avec quel élément, donc on ne retire que si AUCUN élément de la famille n'est encore ouvert ;
//     sinon elles restent, comptées « übersprungen ». « On ne juge que ce qu'on sait lire » (en-tête).
//  Les livres se lisent par import dynamique : aucune dépendance statique neuve, et rien n'est lu sous AUS.
//  Un livre illisible : sa famille n'entre pas dans `gelesen`, donc n'est pas jugée.
// ============================================================
export const PRUEFBARE_1061 = [
  { praefix: "aufgabe-zugewiesen", wort: "Aufgaben — zugewiesen, aber erledigt" },
  { praefix: "tankbeleg-eingereicht", wort: "Tankbelege — geprüft" },
  { praefix: "tankbeleg-ergaenzt", wort: "Tankbelege nachgereicht — geprüft" },
  { praefix: "ln-klaerung-frage", wort: "LN-Klärungen — beantwortet" },
  { praefix: "ln-klaerung-antwort", wort: "LN-Klärungen — abgeschlossen" },
  { praefix: "lohn-klaerung-frage", wort: "Lohn-Klärungen — beantwortet" },
  { praefix: "lohn-klaerung-antwort", wort: "Lohn-Klärungen — geklärt" },
  { praefix: "uk-zuordnung-angelegt", wort: "Unterkunft-Zuordnungen — beendet" },
  { praefix: "uk-zuordnung-offen", wort: "Unterkunft-Zuordnungen (wieder offen) — beendet" },
  { praefix: "uk-vertrag-offen", wort: "Unterkunft-Verträge — beendet/storniert" },
  { praefix: "statistik-befund", wort: "Statistik-Befunde — abgeschlossen" },
];
const LETZTES_STUECK_1061 = ["uk-zuordnung-angelegt", "uk-zuordnung-offen", "uk-vertrag-offen"];
const AUFGABE_ZU = ["erledigt", "geprueft", "storniert", "verworfen"];   // R1 (M3 9eyr) : verworfen est réglé
const LOHN_ZU = ["geklärt", "für Lohn freigegeben"];

/** Les vieilles cloches sans référence : leur `typ` (et, pour une famille à deux sens, le début du titre). */
const FAMILIE_OHNE_ID_1061 = [
  { typ: "tankbeleg_eingereicht", familie: "tankbeleg-eingereicht" },
  { typ: "tankbeleg_ergaenzt", familie: "tankbeleg-ergaenzt" },
  { typ: "ln_klaerung", titel: /^Klärung zur Schicht/, familie: "ln-klaerung-frage" },
  { typ: "ln_klaerung", titel: /^Antwort der Einsatzleitung/, familie: "ln-klaerung-antwort" },
  { typ: "statistik_befund", titel: /^Befund (?!zurückgenommen|abgeschlossen|wieder)/, familie: "statistik-befund" },
  { typ: "unterkunft_zuordnung_geaendert", familie: "uk-zuordnung-angelegt" },
  { typ: "unterkunft_zuordnung_wieder_geoeffnet", familie: "uk-zuordnung-offen" },
  { typ: "unterkunft_vertrag_wieder_geoeffnet", familie: "uk-vertrag-offen" },
];
/** « erledigt » si la cloche sans référence appartient à une famille lue dont AUCUN élément n'est ouvert ; sinon null. */
export function familieOhneId1061(n, { gelesen = [], offenProFamilie = {} } = {}) {
  const typ = clean(n && n.typ); const titel = String((n && n.titel) || "");
  const f = FAMILIE_OHNE_ID_1061.find((x) => x.typ === typ && (!x.titel || x.titel.test(titel)));
  if (!f || !gelesen.includes(f.familie)) return null;
  return (offenProFamilie[f.familie] || 0) === 0 ? "erledigt" : null;
}

/** Les éléments ENCORE OUVERTS des familles n°1061 : `{ fakten, gelesen, offenProFamilie }`. */
export async function offeneFakten1061() {
  const fakten = new Set(); const gelesen = []; const offenProFamilie = {};
  const zaehle = (praefix, ids) => { gelesen.push(praefix); offenProFamilie[praefix] = 0; for (const id of ids) { fakten.add(`${praefix}:${clean(id)}`); offenProFamilie[praefix]++; } };
  try {
    const { koordinationRepository } = await import("../koordination/repository.js");
    const { todos } = await koordinationRepository.uebersicht();
    zaehle("aufgabe-zugewiesen", (todos || []).filter((t) => t && t.id && !AUFGABE_ZU.includes(clean(t.status))).map((t) => t.id));
  } catch (e) { console.warn("[aufraeumen] Aufgaben", e); }
  try {
    const lt = await kraftstoffRepository.leitstand();
    const belege = ((lt && lt.anfragen) || []).map((a) => a && a.beleg).filter((b) => b && b.id && clean(b.status) === "eingereicht");
    zaehle("tankbeleg-eingereicht", belege.map((b) => b.id)); zaehle("tankbeleg-ergaenzt", belege.map((b) => b.id));
  } catch (e) { console.warn("[aufraeumen] Tankbelege", e); }
  try {
    const { klaerungRepository } = await import("../ln/klaerung.js");
    const l = (await klaerungRepository.liste()) || [];
    zaehle("ln-klaerung-frage", l.filter((k) => k && k.id && clean(k.status) === "offen").map((k) => k.id));
    zaehle("ln-klaerung-antwort", l.filter((k) => k && k.id && clean(k.status) === "beantwortet").map((k) => k.id));
  } catch (e) { console.warn("[aufraeumen] LN-Klärungen", e); }
  try {   // PAIE : LECTURE seule des cas (statut), pour savoir si leur question attend encore — rien n'est écrit au cas
    const { lohnKlaerungRepository } = await import("../lohn/klaerung.js");
    const l = ((await lohnKlaerungRepository.liste()) || []).filter((f) => f && f.id && !f.verworfen && !LOHN_ZU.includes(clean(f.status)));
    zaehle("lohn-klaerung-frage", l.filter((f) => clean(f.status) === "Frage gesendet").map((f) => f.id));
    zaehle("lohn-klaerung-antwort", l.filter((f) => clean(f.status) === "Antwort erhalten").map((f) => f.id));
  } catch (e) { console.warn("[aufraeumen] Lohn-Klärungen", e); }
  try {
    const U = await import("../unterkunft/repository.js");
    const zs = (await U.unterkunftZuordnungRepository.liste()) || [];
    const offenZ = zs.filter((z) => z && z.id && !z.beendet && clean(z.status) !== "Beendet").map((z) => z.id);
    zaehle("uk-zuordnung-angelegt", offenZ); zaehle("uk-zuordnung-offen", offenZ);
    const vs = (await U.unterkunftVertragRepository.liste()) || [];
    zaehle("uk-vertrag-offen", vs.filter((v) => v && v.id && !["Beendet", "Storniert"].includes(clean(v.status))).map((v) => v.id));
  } catch (e) { console.warn("[aufraeumen] Unterkunft", e); }
  try {
    const { befundRepository } = await import("../statistik/befunde.js");
    const bs = (await befundRepository.liste()) || [];
    zaehle("statistik-befund", (Array.isArray(bs) ? bs : (bs.befunde || [])).filter((b) => b && b.id && !["abgeschlossen", "zurueckgenommen"].includes(clean(b.status))).map((b) => b.id));
  } catch (e) { console.warn("[aufraeumen] Statistik-Befunde", e); }
  return { fakten, gelesen, offenProFamilie };
}
