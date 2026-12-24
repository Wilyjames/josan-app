// ============================================================
//  Repository Statistiker — décisions de Zuordnung des Kosten +
//  Kosten propres du Statistiker (PLAN-V2 §7-P7, Wortlaut §20).
//
//  Sidecar state:statistik {
//    zuordnungen{ kostenId → { status, baustelle, ts } },  // décisions
//    eigeneKosten[]                                          // Kosten erfasst
//  }
//
//  Les Kosten qui REMONTENT (Lohn/Kraftstoff via buildGeld, kosten_positionen
//  de la Verwaltung via state:verwaltung) restent la propriété de leur
//  module ; le Statistiker n'y ajoute QUE sa décision de Zuordnung et ses
//  propres Kosten. La consolidation/rentabilité est faite par la logic à
//  l'affichage (miroir des vues serveur stats_rentabilitaet_*).
//
//  Backends (comme verwaltung/kraftstoff) :
//    'kv'     → sidecar en mémoire/localStorage — mode DÉMO = banc de recette.
//    'tables' → miroir best-effort (kosten_zuordnungen / kosten_positionen)
//               non consommé tant que la bascule tables n'est pas câblée.
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { torWache } from "../../lib/torwache.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { queryClient } from "../../data/queryClient.js";
import { isoDay, anzeigeTag } from "../../lib/dates.js"; import { schalterAn as datumSchalterAn } from "../../data/backendFlag.js"; export const DATUM_KLARTEXT_SCHALTER = "statistik:datum_klartext"; function datumKlartextAn() { try { return datumSchalterAn(DATUM_KLARTEXT_SCHALTER) === true; } catch { return false; } } const datumKlartext = (x) => (x && datumKlartextAn() ? anzeigeTag(x) : x);   // n°242 : AUS = la valeur telle quelle (octet pour octet) ; AN = TT.MM.JJJJ (docs/schalter/statistik-datum-klartext.md)
import { clean, euro } from "../../lib/format.js";
// 05.09.2026 · S59 — la serrure de la paie se décrit elle-même : quels postes
// un mois de paie clos fige (Lohn), et lesquels il laisse passer (Kfz).
import { lohnMonatSperrtKosten } from "../../lib/lohn.js";
// 02.09.2026, agents — étalon n°273 : « la porte Statistik déplace l'argent sans
// tenir de journal ». Cinq écritures faisaient garde → sSet → retour, sans une
// ligne de Verlauf. `herkunftFelder(akteur)` posé SUR la donnée est un tampon
// (« qui a écrit la dernière fois »), jamais un journal : il ne dit ni l'état
// précédent, ni la suite des mouvements. Le voisin `entscheidungen.js` trace
// chacune de ses écritures avec vorher/nachher — cette porte le fait désormais
// aussi (doctrine n°158 : une écriture sans logEreignis est une faute).
import { logEreignis, verlaufListe } from "../../lib/verlauf.js";
// 04.09.2026, agents (audit ENTSCHEIDUNGEN, §6.6 + point 8 de la liste des
// verrous ; audit SZENARIEN S59/S60) — LES DEUX GARDES QUI MANQUAIENT ICI.
//  ① Le rôle : `grep darfSchreiben modules/statistik/` rendait ZÉRO. Le
//     domaine « kosten » existe pourtant dans la matrice (roles.js:755) et la
//     commande `kostenZuordnen` s'en sert déjà — mais les quatre autres portes
//     (modèle, saisie, suppression) partaient en direct depuis l'écran, sans
//     que personne ne demande le profil. Un Kraftstoff-Profil pouvait poser
//     un coût dans la rentabilité.
//  ② Le mois clos : `grep abschluss modules/statistik/` rendait deux hits,
//     tous deux dans un banc. Le Monatsabschluss ne figeait donc AUCUN chiffre
//     de la Statistik — le mois payé le 01.10 se laissait réécrire le 02.10,
//     en silence. `abschlussRepository.istGeschlossen` est la question unique
//     de la maison ; elle se pose maintenant en tête de chaque écriture DATÉE.
import { darfSchreiben, DROLE_LABEL } from "../../lib/roles.js";
// 05.09.2026, S59 — la clé où vit la matrice RÉGLÉE des Schreibrechte : la
// porte la lit elle-même (voir `rollenWacheGeregelt`).
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { eigeneKostenFehler, kostenmodell, wirkungFuer, ZUORDNUNG_STATUS, KOSTEN_WIRKUNG } from "./logic.js";

export const STATISTIK_KEY = "state:statistik";

/** Le domaine de droits dont dépendent TOUTES les écritures de ce module. */
export const KOSTEN_BEREICH = "kosten";

/** ① Garde de rôle. Un `drole` absent = appel interne (commande, seed, banc
 *  historique) : on ne refuse pas ce qu'on ne sait pas — l'absence de profil
 *  n'est pas un profil. L'écran, lui, passe TOUJOURS le sien.
 *
 *  `schreibRechte` : la surcharge RÉGLÉE (`app:stammdaten.schreibrechte`).
 *  Absente, `darfSchreiben` retombe sur la liste standard du domaine — le
 *  comportement d'avant le 05.09, mot pour mot. */
export function rollenWache(drole, schreibRechte = null) {
  if (!drole) return;
  if (!darfSchreiben(KOSTEN_BEREICH, drole, schreibRechte))
    throw new Error("Keine Schreibrechte für Kosten: " + (DROLE_LABEL[drole] || drole));
}

/** Les Schreibrechte enregistrés, best-effort — même geste que le voisin
 *  `chat/repository.js` (`schreibRechteAusStammdaten`) : sans eux, la garde
 *  retombe sur le STANDARD, jamais sur « personne ». */
async function schreibRechteLesen() {
  try {
    const sd = await sGet(STAMMDATEN_KEY, null);
    return (sd && sd.schreibrechte) || null;
  } catch { return null; }
}

/** ①bis 05.09.2026, scénario terrain S59 — LA PORTE NE LISAIT QUE LA LISTE
 *  GRAVÉE, JAMAIS LA MATRICE RÉGLÉE.
 *
 *  MESURÉ À L'ÉCRAN (S59, rendu du mesureur du 05.09) : Proprietaire décoche
 *  `statistiker` sur la ligne « Kosten-Zuordnung » du tableau des
 *  Schreibrechte, en pleine session de Winter.
 *  `SCHREIB_BEREICHE.kosten.standard` porte toujours `statistiker` — la
 *  surcharge, elle, ne l'a plus. `rollenWache(drole)` posait la question SANS
 *  troisième argument : la porte laissait donc passer l'écriture d'un profil à
 *  qui la Geschäftsführung venait de retirer le droit. Le tableau d'impact de
 *  S59 demande l'inverse, en toutes lettres : « le droit retiré agit ÉCRAN ET
 *  RÉSEAU, session vivante — 1 refus tracé, 0 écriture ».
 *
 *  MÊME DOCTRINE QUE LES DEUX VOISINS QUI L'ONT DÉJÀ : `abschluss` juge contre
 *  `schreibRechte` depuis le 02.09 (repository.js:45), `chat` lit la surcharge
 *  lui-même depuis les Stammdaten. Ici la porte la LIT elle-même plutôt que de
 *  l'attendre de l'appelant : une surcharge qu'il faut passer en argument est
 *  une surcharge qu'un appel réseau peut omettre — et c'est exactement le
 *  contournement que S59 mesure.
 *
 *  `rollenWache` reste exportée et SYNCHRONE (son banc la juge ainsi) ; elle
 *  accepte désormais la surcharge en second argument. */
export async function rollenWacheGeregelt(drole) {
  if (!drole) return;
  rollenWache(drole, await schreibRechteLesen());
}

/** ② Garde du mois clos. `datum` inconnu ou illisible → la question ne se pose
 *  pas (une date absente n'est pas une preuve de faute — même doctrine que
 *  `durchfuehrung/repository.js:105`). Un magasin illisible ne devient jamais
 *  un refus : on ne bloque pas l'argent sur une panne de lecture.
 *
 *  05.09.2026 · S59 — DEUX SERRURES DISTINCTES, CHACUNE SUR SON DOMAINE.
 *  `kosten` (optionnel) = la catégorie du coût, ou la position elle-même. Le
 *  Monatsabschluss photographie la PAIE : il fige un coût de Lohn, il n'a
 *  jamais eu autorité sur un leasing, une assurance ou une réparation de
 *  véhicule. La règle ne s'écrit PAS ici — elle appartient au Lohn
 *  (`lib/lohn.js#lohnMonatSperrtKosten`), cette porte la demande. Un appelant
 *  qui ne dit rien du coût retrouve le verrou d'avant, mot pour mot. */
export async function monatsWache(datum, kosten = null) {
  const monat = String(datum || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(monat)) return;
  if (!lohnMonatSperrtKosten(kosten)) return;
  let zu;
  try { zu = await abschlussRepository.istGeschlossen(monat); }
  catch { return; }
  if (zu) throw zuFehler("Monat " + monat + " ist abgeschlossen — dieser Betrag ist bezahlt "
    + "und bleibt stehen. Zuerst den Monat wieder öffnen (Lohn · Monatsabschluss).");
}

/** mod-statistik 26 (11.11.2026) — TOUS les mois d'un Leistungszeitraum, pas seulement ceux de ses deux bornes : du 15.08 au 15.10 avec septembre CLOS, la porte laissait passer, et l'Erlös de la facture entrait dans le mois payé (lib/geld.js répartit sur tous les Einsätze de [von, bis]). Bornes illisibles ou une seule borne : les bornes seules, comme avant. */
export async function zeitraumWache(von, bis) {
  await monatsWache(von); await monatsWache(bis);
  const a = String(von || "").slice(0, 7), e = String(bis || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(a) || !/^\d{4}-\d{2}$/.test(e) || a >= e) return;
  let [j, m] = a.split("-").map(Number);
  for (let i = 0; i < 240; i++) {
    m++; if (m > 12) { m = 1; j++; }
    const mm = `${j}-${String(m).padStart(2, "0")}`;
    if (mm >= e) break;
    await monatsWache(mm + "-01");
  }
}

export function statistikBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "st-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// `einstellungen.kostenmodell` (Wortlaut 25.07, 26-27) : la règle de
// répartition PAR CATÉGORIE, réglée par un humain au lieu d'être écrite en dur
// à l'endroit où le coût naît. C'est un RÉGLAGE, pas une donnée métier : le
// changer ne touche à aucun montant, il change ce que l'app PROPOSE.
const LEER = { zuordnungen: {}, eigeneKosten: [], papierkorb: [], einstellungen: { kostenmodell: {} } };
const norm = (s) => ({ ...LEER, ...(s || {}), zuordnungen: (s && s.zuordnungen) || {},
  eigeneKosten: (s && s.eigeneKosten) || [],
  // 04.09.2026 — LA CORBEILLE DU STATISTIKER (audit §6.6, ligne
  // `eigeneKostenLoeschen` : « IRRÉVERSIBLE — la trace ne garde que kategorie
  // + betrag : elle ne suffit pas à re-saisir »). Le datencenter était le seul
  // module de la maison à avoir une vraie corbeille ; celui-ci en a une aussi.
  // La position supprimée n'est plus jetée : elle est MISE DE CÔTÉ, entière,
  // avec le motif et l'auteur de la suppression. Elle ne compte plus dans la
  // rentabilité (elle sort de `eigeneKosten`), et elle revient d'un bouton.
  papierkorb: (s && s.papierkorb) || [],
  einstellungen: { kostenmodell: {}, ...((s && s.einstellungen) || {}) } });

// ============================================================
//  Backend KV — sidecar state:statistik
// ============================================================
const kv = {
  async uebersicht() {
    return norm(await sGet(STATISTIK_KEY, null));
  },

  // ---------- Le modèle de coûts (Wortlaut 25.07, 26-27) ----------
  /** Régler comment une CATÉGORIE de coûts agit. Une catégorie à la fois : un
   *  réglage de masse silencieux serait impossible à relire ensuite. */
  async kostenmodellSetzen({ kategorie, wirkung, akteur, drole, monat }) {
    await rollenWacheGeregelt(drole);
    // Régler une catégorie déplace TOUS ses coûts, y compris ceux d'un mois
    // déjà payé. L'écran nomme la période qu'il affiche (`monat`) : si elle
    // est close, le réglage se refuse au lieu de rejouer la paie en douce.
    // 05.09.2026 · S59 — la catégorie RÉGLÉE est justement celle que la
    // serrure doit peser : régler « leasing » ou « steuern » ne touche à aucun
    // euro de paie, et le mois de paie clos ne l'interdit plus.
    await monatsWache(monat ? String(monat).slice(0, 7) + "-01" : null, kategorie || null);
    if (!kategorie) throw new Error("Kategorie fehlt");
    if (!KOSTEN_WIRKUNG.includes(wirkung)) throw new Error("Unbekannte Wirkung");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const vorher = (S.einstellungen.kostenmodell || {})[kategorie] || null;
    const einstellungen = {
      ...S.einstellungen,
      kostenmodell: { ...(S.einstellungen.kostenmodell || {}), [kategorie]: wirkung },
      // Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la date ».
      ...herkunftFelder(akteur),
    };
    await sSet(STATISTIK_KEY, { ...S, einstellungen });
    // Régler une catégorie change le chantier d'atterrissage de TOUS ses coûts :
    // des milliers d'euros bougent d'un seul geste. Le journal dit qui, quand, et
    // quelle était la règle d'avant.
    // 23.09.2026 (Gate Sweep ⑦) — LE SECOND CLIC EST NOMMÉ, PAS AVALÉ (K1690).
    // La porte POSE une valeur (`[kategorie]: wirkung`), elle n'empile rien :
    // reposer la même règle ne déplace aucun euro. Mais un double clic sur le
    // sélecteur écrivait une seconde ligne « direkt → direkt » que le Verlauf
    // lisait comme un second réglage de milliers d'euros. L'écriture a bien
    // lieu (la provenance — qui, quand — est reposée), elle se dit donc, comme
    // la remise au standard d'une catégorie vierge (banc nachspiel ④) — mais
    // elle se dit pour ce qu'elle est.
    await logEreignis({ domaene: "statistik", aktion: "kostenmodell_gesetzt", akteur,
      ref: kategorie, vorher,
      nachher: wirkung, details: { kategorie, unveraendert: vorher === wirkung } });
    try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
    return einstellungen;
  },

  /** Revenir au standard de la maison pour une catégorie. */
  // 23.09.2026 (Gate Sweep ⑤) — LE RETOUR AU STANDARD DIT POURQUOI, comme ses
  // deux sœurs de ce module (`rechnungZeitraumZuruecksetzen` ici,
  // `wirtschaftRegelnRepository.zuruecksetzen`). Il déplace « exactement les
  // mêmes euros que `aendern`, dans l'autre sens » (KostenInventar, A1-10) —
  // et il EFFACE la règle qu'un humain avait posée : sans motif, le Verlauf
  // montrait « direkt → — » et personne ne pouvait dire le lendemain pourquoi
  // tout un poste de coûts avait changé de chantiers. La boîte le demande.
  async kostenmodellZuruecksetzen({ kategorie, akteur, drole, monat, grund }) {
    await rollenWacheGeregelt(drole);
    if (!clean(grund))
      throw new Error("Zurücksetzen braucht einen Grund — er bleibt im Verlauf.");
    // S59 : même serrure, même question que son jumeau ci-dessus.
    await monatsWache(monat ? String(monat).slice(0, 7) + "-01" : null, kategorie || null);
    const S = norm(await sGet(STATISTIK_KEY, null));
    const vorher = (S.einstellungen.kostenmodell || {})[kategorie] || null;
    const modell = { ...(S.einstellungen.kostenmodell || {}) };
    delete modell[kategorie];
    const einstellungen = { ...S.einstellungen, kostenmodell: modell, ...herkunftFelder(akteur) };
    await sSet(STATISTIK_KEY, { ...S, einstellungen });
    // 23.09.2026 (Gate Sweep ⑦) — K1690, comme `kostenmodellSetzen` : une
    // catégorie déjà au standard (le second clic) se remet quand même — la
    // provenance est reposée, le banc nachspiel ④ exige la ligne — mais la
    // ligne NOMME qu'aucune règle n'est partie.
    await logEreignis({ domaene: "statistik", aktion: "kostenmodell_zurueckgesetzt", akteur,
      ref: kategorie, vorher, nachher: null, grund: clean(grund),
      details: { kategorie, unveraendert: vorher === null } });
    try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
    return einstellungen;
  },

  // ---------- Décision de Zuordnung d'un Kosten-Item ----------
  //  status : 'bestaetigt' (accepte le Vorschlag) | 'manuell' (réaffecte +
  //  baustelle) | 'abgelehnt' (refuse → pauschal) | 'vorschlag' (réinitialise).
  async zuordnungSetzen({ kostenId, status, baustelle, akteur, drole, datum, kategorie = null }) {
    await rollenWacheGeregelt(drole);
    // Re-zuordnen, c'est retirer l'argent d'un chantier pour le donner à un
    // autre : sur un mois payé, la rentabilité du bulletin ne bouge plus.
    // 05.09.2026 · S59 — …pour un coût de PAIE. La catégorie voyage avec la
    // décision : sans elle, un frais de véhicule (664,00 € de Kfz) butait sur
    // une serrure qui n'est pas la sienne.
    await monatsWache(datum, kategorie);
    if (!kostenId) throw new Error("Kosten-ID fehlt");
    if (!ZUORDNUNG_STATUS.includes(status)) throw new Error("Unbekannter Zuordnungs-Status");
    if (status === "manuell" && !clean(baustelle)) throw new Error("Baustelle für manuelle Zuordnung wählen");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const alt = S.zuordnungen[kostenId] || null;
    const zuordnungen = { ...S.zuordnungen };
    if (status === "vorschlag") {
      delete zuordnungen[kostenId]; // retour à l'état « Vorschlag offen »
    } else {
      zuordnungen[kostenId] = {
        status,
        baustelle: status === "manuell" ? clean(baustelle) : null,
        ts: new Date().toISOString(),
        ...herkunftFelder(akteur), // Wortlaut : nom + date sur TOUTE Zuordnung
      };
    }
    await sSet(STATISTIK_KEY, { ...S, zuordnungen });
    // Étalon n°273/n°274 : re-zuordnen, c'est RETIRER l'argent d'un chantier
    // pour le donner à un autre. Le journal porte l'état d'avant et celui
    // d'après — sans lui, personne ne peut dire qui a bougé quoi, ni revenir.
    const zustand = (z) => (z ? z.status + (z.baustelle ? " → " + z.baustelle : "") : "vorschlag");
    await logEreignis({ domaene: "statistik", aktion: "kosten_zuordnung", akteur,
      ref: kostenId, vorher: zustand(alt), nachher: zustand(zuordnungen[kostenId]),
      details: { kostenId, status, baustelle: zuordnungen[kostenId] ? zuordnungen[kostenId].baustelle : null } });
    return zuordnungen[kostenId] || { status: "vorschlag" };
  },

  /** 04.09.2026, ronde 7 — LA REPRISE EN MASSE (ronde-6-offen, rang 1 de ce
   *  territoire : « N décisions d'un coup, N clics pour revenir »). L'écran
   *  sait accepter TOUS les Vorschläge d'un geste (`alleAnnehmen`) ; défaire
   *  ce geste demandait de rouvrir chaque carte une par une. Une asymétrie de
   *  ce genre n'est pas une gêne : c'est ce qui fait qu'on ne revient pas.
   *
   *  Les règles de la maison tiennent, une par une, POUR CHAQUE POSITION :
   *   · le rôle est demandé UNE fois (le geste est un geste) ;
   *   · le mois clos refuse position par position — les bloquées sont
   *     NOMMÉES dans le retour (`gesperrt`), jamais avalées en silence ;
   *   · le MOTIF est obligatoire : défaire N décisions d'argent est une
   *     décision, pas un rattrapage ;
   *   · chaque position garde sa PROPRE ligne de Verlauf (vorher/nachher),
   *     parce que c'est ligne par ligne qu'on relit une rentabilité — plus
   *     une ligne de récapitulatif qui dit le geste d'ensemble et son motif. */
  async zuordnungenZuruecksetzen({ kostenIds, akteur, drole, grund, daten = {}, kategorien = {} }) {
    await rollenWacheGeregelt(drole);
    if (!clean(grund))
      throw new Error("Zurücksetzen braucht einen Grund — er bleibt im Verlauf.");
    const ids = [...new Set((kostenIds || []).map((x) => clean(String(x))).filter(Boolean))];
    if (!ids.length) throw new Error("Keine Zuordnung ausgewählt.");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const zuordnungen = { ...S.zuordnungen };
    const zustand = (z) => (z ? z.status + (z.baustelle ? " → " + z.baustelle : "") : "vorschlag");
    const zurueck = []; const gesperrt = []; const offen = [];
    for (const id of ids) {
      const alt = zuordnungen[id] || null;
      // Rien à défaire : la position était déjà dans la file. On ne fabrique
      // pas une ligne de journal pour un geste qui n'a rien bougé.
      if (!alt) { offen.push(id); continue; }
      // Le mois du COÛT — celui que le Monatsabschluss protège. La date vient
      // de l'écran (il l'a sous les yeux) ; sans elle, la question ne se pose
      // pas, comme partout ailleurs dans ce fichier.
      // S59 : la catégorie voyage à côté de la date — un mois de PAIE clos ne
      // retient qu'un coût de paie.
      try { await monatsWache(daten[id] || null, kategorien[id] || null); }
      catch (e) { gesperrt.push({ kostenId: id, grund: String(e.message || e) }); continue; }
      delete zuordnungen[id];
      zurueck.push({ kostenId: id, vorher: zustand(alt) });
    }
    if (zurueck.length) await sSet(STATISTIK_KEY, { ...S, zuordnungen });
    for (const z of zurueck) {
      await logEreignis({ domaene: "statistik", aktion: "kosten_zuordnung", akteur,
        ref: z.kostenId, grund: clean(grund), vorher: z.vorher, nachher: "vorschlag",
        details: { kostenId: z.kostenId, status: "vorschlag", baustelle: null, massenaktion: true } });
    }
    // Le geste d'ensemble a sa propre ligne : sans elle, N lignes identiques
    // ne diraient pas qu'elles ont été posées d'un seul clic, ni combien de
    // positions le mois clos a retenues.
    await logEreignis({ domaene: "statistik", aktion: "kosten_zuordnungen_zurueckgesetzt", akteur,
      grund: clean(grund), vorher: (zurueck.length + gesperrt.length) + " entschieden",
      nachher: zurueck.length + " zurückgesetzt"
        + (gesperrt.length ? " · " + gesperrt.length + " gesperrt (Monat abgeschlossen)" : ""),
      details: { zurueck: zurueck.map((z) => z.kostenId), gesperrt: gesperrt.map((g) => g.kostenId),
        ohneEntscheidung: offen } });
    try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
    // La cloche part au bureau qui tient la rentabilité : N chantiers viennent
    // de perdre leur imputation, et on lui dit pourquoi.
    if (zurueck.length) {
      try {
        const { notificationsRepository } = await import("../notifications/repository.js");
        await notificationsRepository.sende({
          an: "dispo:statistiker", typ: "statistik_zuordnungen_zurueck", prioritaet: "info",
          titel: "Zuordnungen zurückgesetzt",
          text: `${zurueck.length} × — ${clean(grund)}`,
          ziel: { view: "statzuord" },
        });
      } catch (e) { console.warn("[statistik] notification", e); }
    }
    return { zurueck, gesperrt, ohneEntscheidung: offen };
  },

  /** 04.09.2026, ronde ABC — LA DÉCISION EN MASSE DANS L'AUTRE SENS, ET SUR
   *  UNE PARTIE SEULEMENT.
   *
   *  CE QUI MANQUAIT (liste B du 04.09, bloc « Argent ») : l'écran savait
   *  accepter TOUS les Vorschläge d'un clic (`alleAnnehmen`) et TOUT défaire
   *  (`zuordnungenZuruecksetzen`) — mais REFUSER en masse n'existait pas, et
   *  aucun des deux gestes ne portait sur une SÉLECTION. Or refuser, c'est
   *  sortir l'argent d'un chantier nommé pour l'envoyer à la Pauschal-Umlage :
   *  cinquante positions se refusaient donc une par une, ou pas du tout. « Pas
   *  du tout » est la réponse que produit une asymétrie de ce genre.
   *
   *  LES RÈGLES DE LA MAISON, UNE PAR UNE, comme chez son jumeau du dessus :
   *   · le rôle est demandé UNE fois — le geste est un geste (`rollenWache`) ;
   *   · le mois clos refuse POSITION PAR POSITION : les bloquées sont NOMMÉES
   *     dans `gesperrt`, jamais avalées ;
   *   · le MOTIF est obligatoire pour `abgelehnt` — l'argent quitte un
   *     chantier, c'est une décision, pas un rattrapage. Pour `bestaetigt`
   *     (l'app propose, l'homme confirme) il reste facultatif : rien ne
   *     change de main que ce que le Vorschlag disait déjà ;
   *   · chaque position garde SA ligne de Verlauf (vorher/nachher), plus une
   *     ligne de récapitulatif qui dit le geste d'ensemble et son motif ;
   *   · la cloche part au bureau qui tient la rentabilité.
   *
   *  Ce que cette porte NE fait PAS : `manuell` (chaque position voudrait SA
   *  Baustelle — ce n'est pas un geste de masse) ni `vorschlag` (son jumeau
   *  `zuordnungenZuruecksetzen` existe et son banc est vert). */
  async zuordnungenEntscheiden({ kostenIds, status, akteur, drole, grund, daten = {}, kategorien = {} }) {
    await rollenWacheGeregelt(drole);
    if (status !== "bestaetigt" && status !== "abgelehnt")
      throw new Error("Massen-Entscheidung nur für „annehmen“ oder „ablehnen → pauschal“.");
    if (status === "abgelehnt" && !clean(grund))
      throw new Error("Ablehnen braucht einen Grund — das Geld verlässt die Baustelle und bleibt im Verlauf.");
    const ids = [...new Set((kostenIds || []).map((x) => clean(String(x))).filter(Boolean))];
    if (!ids.length) throw new Error("Keine Kostenposition ausgewählt.");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const zuordnungen = { ...S.zuordnungen };
    const zustand = (z) => (z ? z.status + (z.baustelle ? " → " + z.baustelle : "") : "vorschlag");
    const entschieden = []; const gesperrt = []; const unveraendert = [];
    for (const id of ids) {
      const alt = zuordnungen[id] || null;
      // Déjà dans cet état : aucune ligne de journal pour un geste sans effet.
      if (alt && alt.status === status) { unveraendert.push(id); continue; }
      // S59 : la serrure de la paie ne retient qu'un coût de paie.
      try { await monatsWache(daten[id] || null, kategorien[id] || null); }
      catch (e) { gesperrt.push({ kostenId: id, grund: String(e.message || e) }); continue; }
      zuordnungen[id] = { status, baustelle: null, ts: new Date().toISOString(), ...herkunftFelder(akteur) };
      entschieden.push({ kostenId: id, vorher: zustand(alt) });
    }
    if (entschieden.length) await sSet(STATISTIK_KEY, { ...S, zuordnungen });
    for (const z of entschieden) {
      await logEreignis({ domaene: "statistik", aktion: "kosten_zuordnung", akteur,
        ref: z.kostenId, grund: clean(grund) || null, vorher: z.vorher, nachher: status,
        details: { kostenId: z.kostenId, status, baustelle: null, massenaktion: true } });
    }
    await logEreignis({ domaene: "statistik", aktion: "kosten_zuordnungen_entschieden", akteur,
      grund: clean(grund) || null,
      vorher: ids.length + " ausgewählt",
      nachher: entschieden.length + " × " + status
        + (gesperrt.length ? " · " + gesperrt.length + " gesperrt (Monat abgeschlossen)" : ""),
      details: { status, entschieden: entschieden.map((z) => z.kostenId),
        gesperrt: gesperrt.map((g) => g.kostenId), unveraendert } });
    try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
    if (entschieden.length) {
      try {
        const { notificationsRepository } = await import("../notifications/repository.js");
        await notificationsRepository.sende({
          an: "dispo:statistiker", typ: "statistik_zuordnungen_entschieden", prioritaet: "info",
          titel: status === "abgelehnt" ? "Kosten abgelehnt → Pauschal-Umlage" : "Zuordnungen übernommen",
          text: `${entschieden.length} ×${clean(grund) ? " — " + clean(grund) : ""}`,
          ziel: { view: "statzuord" },
        });
      } catch (e) { console.warn("[statistik] notification", e); }
    }
    return { entschieden, gesperrt, unveraendert };
  },

  // ---------- Rechnungen — le Leistungszeitraum (Wortlaut 18.07) ----------
  /** 04.09.2026, ronde 7 (ronde-6-offen, rang 3) — LE GESTE QUI REDISTRIBUAIT
   *  L'ERLÖS SANS RIEN DIRE. Accepter ou changer le Leistungszeitraum d'une
   *  facture déplace son montant d'un jeu de Baustellen à un autre
   *  (`lib/geld.js:216`, `F.regZeit[r.nr]`) : c'est de l'argent qui change de
   *  chantier. L'écran écrivait cela dans `state:finanzen` — magasin de la
   *  coquille, pas de ce module — et ne posait AUCUN `logEreignis`. Personne
   *  ne pouvait dire le lendemain qui avait re-daté quoi.
   *
   *  Cette porte ne DÉTIENT pas la donnée (elle appartient à `state:finanzen`,
   *  écrit par l'écran) : elle en est la GARDE et le JOURNAL. Elle pose les
   *  trois questions de la maison — le droit, le mois clos des DEUX bornes,
   *  et le motif quand on défait une période déjà acceptée — et elle rend
   *  l'entrée à écrire. L'écran l'écrit ; si la porte refuse, il n'écrit rien. */
  async rechnungZeitraumSetzen({ nr, von, bis, akteur, drole, grund, vorher = null, akzeptiert = true }) {
    await rollenWacheGeregelt(drole);
    if (!clean(nr)) throw new Error("Rechnungsnummer fehlt");
    // Les DEUX bornes : re-dater une facture DANS un mois clos y ferait entrer
    // de l'Erlös après la paie, re-dater HORS d'un mois clos l'en sortirait.
    await zeitraumWache(von, bis);   // mod-statistik 26 : et les mois ENTRE les deux bornes
    // BUGS-947 · JOSAN-V2-L09 — ET LES DEUX BORNES DE L'ANCIENNE PÉRIODE. La
    // phrase au-dessus annonçait les deux sens, le code n'en gardait qu'un :
    // seule la période NEUVE était contrôlée. Re-dater une facture d'un mois
    // CLOS vers un mois ouvert passait donc la porte, et le CA du mois payé
    // baissait après la paie — exactement ce que « l'en sortirait » interdit.
    // Une garde de mois clos se pose sur l'ANCIENNE valeur comme sur la
    // nouvelle. Période inchangée : les bornes sont les mêmes qu'au-dessus,
    // l'appel est un no-op ; `akzeptiert` qui retombe à false sort bien
    // l'Erlös du mois, et c'est cette garde-ci qui le refuse.
    if (vorher) await zeitraumWache(vorher.von, vorher.bis);
    if (vorher && vorher.akzeptiert && !clean(grund))
      throw new Error("Einen übernommenen Leistungszeitraum zu ändern braucht einen Grund — er bleibt im Verlauf.");
    const zeit = (z) => (z && (z.von || z.bis) ? `${datumKlartext(z.von) || "—"} – ${datumKlartext(z.bis) || "—"}` : "—");   // n°242 (statistik:datum_klartext, AUS) : AN = TT.MM.JJJJ au Verlauf et dans la cloche
    const neu = { von: clean(von) || null, bis: clean(bis) || null, akzeptiert: !!akzeptiert };
    // 23.09.2026 (Gate Sweep ⑦) — LE SECOND « ÜBERNEHMEN » EST NOMMÉ (K1690).
    // Cette porte ne détient pas la donnée (`state:finanzen`, écrit par
    // l'écran) : elle ne peut pas relire l'état pour refuser, elle ne connaît
    // que l'état d'avant que l'écran lui tend. Quand cet état est déjà celui
    // qu'on pose, aucun euro ne change de chantier — la ligne le dit, au lieu
    // de raconter un second re-datage.
    const unveraendert = !!vorher && !!vorher.akzeptiert === neu.akzeptiert && zeit(vorher) === zeit(neu);
    const korrektur = !!(vorher && vorher.akzeptiert);
    await logEreignis({ domaene: "statistik", aktion: "rechnung_zeitraum_gesetzt", akteur,
      ref: clean(nr), grund: clean(grund) || null,
      vorher: vorher ? zeit(vorher) : null, nachher: zeit(neu),
      details: { nr: clean(nr), von: neu.von, bis: neu.bis, korrektur, unveraendert } });
    // 23.09.2026 (Gate Sweep ⑩) — LA CORRECTION SE TAISAIT, LE RETOUR SONNAIT.
    // Changer une période DÉJÀ acceptée re-distribue l'Erlös d'une facture
    // sur d'autres Baustellen, après qu'un humain s'est prononcé — exactement
    // ce que fait `rechnungZeitraumZuruecksetzen`, qui prévient le
    // Statistiker. La correction le prévient aussi, avec l'avant, l'après et
    // le motif (exigé plus haut). La première acceptation d'un Vorschlag ne
    // sonne pas : elle confirme ce que la facture proposait déjà. `id`
    // déterministe : la même correction rejouée ne sonne pas deux fois.
    if (korrektur && !unveraendert) {
      try {
        const { notificationsRepository } = await import("../notifications/repository.js");
        await notificationsRepository.sende({
          an: "dispo:statistiker", typ: "statistik_zeitraum_geaendert", prioritaet: "info",
          id: `statistik-zeitraum:${clean(nr)}:${neu.von || ""}:${neu.bis || ""}`,
          titel: "Leistungszeitraum übernommen",
          text: `${clean(nr)} · ${zeit(vorher)} → ${zeit(neu)} — ${clean(grund)}`,
          ziel: { view: "rentab" },
        });
      } catch (e) { console.warn("[statistik] notification", e); }
    }
    return neu;
  },

  /** Le retour : la période revient au VORSCHLAG automatique. Motif
   *  obligatoire — c'est une décision qu'on défait, et l'Erlös rebouge. */
  async rechnungZeitraumZuruecksetzen({ nr, akteur, drole, grund, vorher = null,
    clientRequestId = null }) {
    await rollenWacheGeregelt(drole);
    if (!clean(nr)) throw new Error("Rechnungsnummer fehlt");
    if (!clean(grund))
      throw new Error("Zurücksetzen braucht einen Grund — er bleibt im Verlauf.");
    if (vorher) await zeitraumWache(vorher.von, vorher.bis);
    // ============================================================
    //  24.10.2026 · GATE SWEEP ① — CE QUE LE REJEU CHANGEAIT ICI : LA TRACE.
    //
    //  Cette porte ne DÉTIENT pas la donnée (`state:finanzen`, écrit par
    //  l'écran) : elle est la garde et le JOURNAL. Son seul effet de monde est
    //  donc sa ligne de Verlauf — et elle en posait une PAR APPEL. Deux
    //  départs du même clic écrivaient deux fois « la période a été remise au
    //  Vorschlag », sur un geste qui n'a rebougé l'Erlös qu'une seule fois :
    //  le lendemain, personne ne peut plus dire si la facture a été remise une
    //  fois ou deux. La cloche était déjà gardée (id déterministe, train 4) ;
    //  la trace ne l'était pas.
    //
    //  LE MAGASIN DE CETTE PORTE EST LE JOURNAL : c'est donc LUI qu'on relit
    //  pour reconnaître l'envoi, par la clef de l'émetteur rangée dans
    //  `details` (`clientRequestId`, l'idiome de la maison —
    //  `zeitbefundRepository.abrechnungNachtragen`, zeitbefund/repository.js
    //  l.992-999). On ne lit que la FENÊTRE DU JOUR : un envoi rejoué le
    //  lendemain est un acte neuf, et il doit s'écrire. La clef se lit APRÈS
    //  le droit, le motif et les deux mois clos : elle ne transforme jamais un
    //  geste refusé en geste accepté.
    // ============================================================
    const ruf = clean(clientRequestId) || null;
    if (ruf) {
      const heute = isoDay(new Date()).slice(0, 10);
      const schon = (await verlaufListe("statistik", { von: heute, bis: heute }))
        .find((e) => e && e.aktion === "rechnung_zeitraum_zurueckgesetzt"
          && e.details && e.details.clientRequestId === ruf);
      if (schon) return schon.details.unveraendert
        ? { nr: clean(nr), unveraendert: true } : { nr: clean(nr) };
    }
    const zeit = (z) => (z && (z.von || z.bis) ? `${datumKlartext(z.von) || "—"} – ${datumKlartext(z.bis) || "—"}` : "—");   // n°242 (statistik:datum_klartext, AUS) : AN = TT.MM.JJJJ au Verlauf et dans la cloche
    // 23.09.2026 (Gate Sweep ⑦) — K1690, comme `rechnungZeitraumSetzen` : une
    // Rechnung sans période posée (l'écran l'a déjà remise au Vorschlag, et
    // le second clic arrive) ne rebouge aucun euro. La ligne le NOMME ; la
    // cloche, elle, ne sonne pas pour un retour qui n'a rien ramené.
    const unveraendert = zeit(vorher) === zeit(null);
    await logEreignis({ domaene: "statistik", aktion: "rechnung_zeitraum_zurueckgesetzt", akteur,
      ref: clean(nr), grund: clean(grund),
      vorher: zeit(vorher), nachher: "Vorschlag (auto)",
      details: { nr: clean(nr), unveraendert, ...(ruf ? { clientRequestId: ruf } : {}) } });
    if (unveraendert) return { nr: clean(nr), unveraendert };
    try {
      const { notificationsRepository } = await import("../notifications/repository.js");
      await notificationsRepository.sende({
        // 18.10.2026 · train 4 — id déterministe, comme la cloche jumelle de
        // `rechnungZeitraumSetzen` plus haut (règle 19) : le retour rejoué
        // (double clic, F5) remplace sa cloche au lieu d'en empiler une
        // seconde chez le Statistiker (mesuré au banc : 634 → 635 avis).
        id: `statistik-zeitraum-zurueck:${clean(nr)}`,
        an: "dispo:statistiker", typ: "statistik_zeitraum_zurueck", prioritaet: "info",
        titel: "Leistungszeitraum zurückgesetzt",
        text: `${clean(nr)} · ${zeit(vorher)} — ${clean(grund)}`,
        ziel: { view: "rentab" },
      });
    } catch (e) { console.warn("[statistik] notification", e); }
    return { nr: clean(nr) };
  },

  // ---------- Kosten propres du Statistiker (flexible, catégories libres) ----------
  async eigeneKostenSpeichern(k) {
    await rollenWacheGeregelt(k && k.drole);
    // Le mois de la position — celui qu'on s'apprête à charger.
    // 05.09.2026 · S59 — …et son POSTE. La position PORTE sa catégorie
    // (`kategorie` / `kategorieFrei`) : on la remet ENTIÈRE à la serrure, qui
    // ne fige que ce qui est de la paie. Un leasing, une assurance ou une
    // réparation de véhicule saisis sur un mois de paie clos passent ; une
    // position de Lohn, non.
    await monatsWache((k && k.datum) || isoDay(new Date()), k || null);
    const S = norm(await sGet(STATISTIK_KEY, null));
    // 04.09.2026 — « EIGENE KOSTEN » SE CORRIGE (audit §6.6 : « corriger
    // 1 150,00 € frappé pour 1 150,50 € impose de supprimer puis re-saisir :
    // nouvel id, createdAt perdu, deux lignes de journal »). La porte SAVAIT
    // déjà modifier (le `alt` plus bas) — il n'y avait pas d'appelant. Il y en
    // a un maintenant (le bouton ✏), et avec lui la règle de la maison : une
    // décision qu'on révise porte son MOTIF. On ne l'exige qu'aux appelants
    // qui déclarent leur profil — l'écran le fait toujours ; les commandes et
    // les bancs d'avant ce jour n'ont pas de profil et ne changent pas.
    if (k && k.id && k.drole && !clean(k.grund))
      throw new Error("Korrektur eines erfassten Betrags braucht einen Grund — er bleibt im Verlauf.");
    // Le mois de la position TELLE QU'ELLE EST : déplacer une dépense HORS
    // d'un mois clos serait le même trou par l'autre bout.
    const vorhanden = k && k.id ? S.eigeneKosten.find((x) => x.id === k.id) : null;
    if (vorhanden) await monatsWache(vorhanden.datum, vorhanden);
    // 02.09.2026, agents — « des pourcentages faux échappent à la garde n°84
    // quand la règle vient du modèle » : la porte de saisie juge maintenant sur
    // la règle EFFECTIVE (position > modèle de la catégorie > standard), la même
    // que celle du moteur. Le modèle réglé se lit donc AVANT de valider.
    const modell = kostenmodell(S.einstellungen);
    const fehler = eigeneKostenFehler(k, modell);
    if (fehler) throw new Error(fehler);
    // 03.09.2026, agents (NACHSPIEL statistik) — LA PORTE EXIGEAIT LES
    // POURCENTAGES, L'ECRITURE LES JETAIT. Mesure, banc
    // `agenten-nachspiel-aufteilen-modell` : categorie « material » reglee sur
    // « aufteilen » dans le Kosten-Inventar, position sans Baustelle. La porte
    // (`eigeneKostenFehler`, ligne au-dessus) juge sur la regle EFFECTIVE et
    // REFUSE tant qu'il n'y a pas de ventilation ; ces deux champs-ci lisaient
    // le champ BRUT `verteilungsregel` et ecrivaient `aufteilung: null` —
    // 70/30 saisis, rien de garde. Relue, la position ne passait meme plus sa
    // propre porte, et son montant tombait dans le pool des Einsatztage
    // pendant que la ligne de trace annoncait « aufteilen » (logic.js l.613).
    // On NE TOUCHE PAS a la porte du moteur (logic.js l.537, champ BRUT,
    // decision de Proprietaire du 02.09) : on tient l'invariant sur lequel elle
    // repose — « les pourcentages n'existent JAMAIS sans lui » — en NOMMANT la
    // regle que l'humain a reglee au lieu de la contredire en silence.
    const regelEffektiv = wirkungFuer(k, modell) === "aufteilen"
      ? "aufteilen" : (k.verteilungsregel || "direkt");
    const felder = {
      kategorie: k.kategorie,
      kategorieFrei: k.kategorie === "frei" ? clean(k.kategorieFrei) : null,
      bezeichnung: clean(k.bezeichnung) || null,
      betrag: +k.betrag,
      datum: k.datum || isoDay(new Date()),
      baustelle: clean(k.baustelle) || null,
      verteilungsregel: regelEffektiv,
      // Coûts récurrents (Wortlaut 19.07) : un loyer/leasing se répète — plus
      // besoin de le re-saisir chaque période. rhythmus + fin de validité optionnelle.
      rhythmus: k.rhythmus || "einmalig",
      guelltigBis: k.guelltigBis || null,
      // Leistungszeitraum du coût (Wortlaut 19.07) : si renseigné, un coût général
      // est partagé UNIQUEMENT sur les Baustellen actives dans [von, bis].
      von: k.von || null, bis: k.bis || null,
      // Taux (Wortlaut 19.07) : montant fixe OU taux × base (€/Einsatztag, €/Einsatz).
      satzModus: k.satzModus === "satz" ? "satz" : "betrag",
      satz: k.satzModus === "satz" ? (+k.satz || 0) : null,
      einheit: k.satzModus === "satz" ? (k.einheit || "einsatztag") : null,
      // Répartition multi-Baustellen (Wortlaut 19.07) : [{ baustelle, prozent }].
      aufteilung: regelEffektiv === "aufteilen" && Array.isArray(k.aufteilung)
        ? k.aufteilung.filter((a) => a && clean(a.baustelle)).map((a) => ({ baustelle: clean(a.baustelle), prozent: +a.prozent || 0 }))
        : null,
      erstelltRolle: "statistiker",
      eigen: true,
    };
    const alt = k.id && S.eigeneKosten.find((x) => x.id === k.id);
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE
    // ENVOI N'EST PAS DEUX COUTS PROPRES. La garde du dessus est armee par l'id : elle
    // tient sur une MODIFICATION rejouee et reste inerte sur une CREATION, le
    // seul chemin qu'un double clic emprunte. Mesure du banc rouge : deux envois d'une depense de 250 EUR posaient 2 lignes, 500 EUR.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison : `todoSpeichern` et
    // `berichtSpeichern`) : une clef deja vue rend l'ecriture deja faite, sans
    // erreur rendue a l'appelant et sans second effet. Le premier fait foi.
    const clientRequestId = !k.id ? (clean(k.clientRequestId) || null) : null;
    const gleicherRuf = clientRequestId
      && S.eigeneKosten.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf;
    const neu = alt ? { ...alt, ...felder } : { id: k.id || uid(), ...felder, clientRequestId, createdAt: new Date().toISOString() };
    await sSet(STATISTIK_KEY, {
      ...S,
      eigeneKosten: alt ? S.eigeneKosten.map((x) => (x.id === neu.id ? neu : x)) : [...S.eigeneKosten, neu],
    });
    await logEreignis({ domaene: "statistik", aktion: alt ? "eigene_kosten_geaendert" : "eigene_kosten_erfasst",
      akteur: k.akteur, ref: neu.id, grund: clean(k.grund) || null,
      vorher: alt ? `${euro(alt.betrag)} · ${alt.verteilungsregel}` : null,
      nachher: `${euro(neu.betrag)} · ${neu.verteilungsregel}`,
      details: { kategorie: neu.kategorie, betrag: neu.betrag, datum: neu.datum, baustelle: neu.baustelle } });
    return neu;
  },

  async eigeneKostenLoeschen(id, akteur, { drole, grund } = {}) {
    await rollenWacheGeregelt(drole);
    // 23.09.2026 (Gate Sweep ⑤) — LE MOTIF QUE L'ÉCRAN DEMANDAIT, LA PORTE LE
    // LAISSAIT FILER. StatistikBereich pose la question avec un champ
    // obligatoire ; la porte, elle, acceptait un appel sans lui : un montant
    // sortait de la rentabilité avec `geloeschtGrund: null`, et son retour de
    // la corbeille — qui EXIGE un motif — n'avait plus rien en face de quoi se
    // lire. Même forme de phrase que `eigeneKostenWiederherstellen` et que
    // `rechnungZeitraumZuruecksetzen`.
    if (!clean(grund)) throw new Error("Löschen braucht einen Grund — er bleibt im Verlauf.");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const weg = S.eigeneKosten.find((x) => x.id === id) || null;
    // 23.09.2026 (Gate Sweep ⑦) — LE SECOND CLIC TROUVE LA POSITION DÉJÀ À LA
    // CORBEILLE. Il réécrivait le magasin et posait une seconde ligne
    // « eigene_kosten_geloescht » SANS montant (`wiederherstellbar: false`) :
    // le Verlauf racontait deux suppressions, dont une d'une position qui
    // n'existait plus. Le premier clic a tout fait ; le second rend sa réponse.
    if (!weg && S.papierkorb.some((x) => x.id === id)) return { id, papierkorb: true }; if (!weg) throw new Error("Diese Position gibt es nicht (mehr) — nichts wurde gelöscht.");   // mod-statistik 27 (11.11.2026) : un id qui n'est PAS un coût propre (une position de la Verwaltung) faisait perdre sa décision de Zuordnung, sans verrou du mois, et journalisait une suppression sans montant
    // S59 : la position se remet entière — sa catégorie décide de la serrure.
    if (weg) await monatsWache(weg.datum, weg);
    // Retire aussi une éventuelle décision de Zuordnung liée (pas d'orphelin).
    const zuordnungen = { ...S.zuordnungen };
    const alteZuordnung = zuordnungen[id] || null;
    delete zuordnungen[id];
    await sSet(STATISTIK_KEY, {
      ...S, zuordnungen,
      eigeneKosten: S.eigeneKosten.filter((x) => x.id !== id),
      // La position ENTIÈRE part à la corbeille, avec sa Zuordnung : c'est ce
      // qui manquait pour pouvoir revenir. Le journal, lui, ne portait que
      // `kategorie` + `betrag` — de quoi constater la baisse, jamais de quoi
      // re-saisir la ligne (ni Bezeichnung, ni datum, ni Baustelle).
      papierkorb: weg
        ? [...S.papierkorb.filter((x) => x.id !== id),
          { ...weg, geloeschtVon: akteur || null, geloeschtAm: new Date().toISOString(),
            geloeschtGrund: clean(grund) || null, zuordnung: alteZuordnung }]
        : S.papierkorb,
    });
    // Un coût qui disparaît change une rentabilité : il laisse son montant au
    // journal, sinon la baisse est inexplicable le lendemain.
    await logEreignis({ domaene: "statistik", aktion: "eigene_kosten_geloescht", akteur,
      ref: id, grund: clean(grund) || null,
      vorher: weg ? `${euro(weg.betrag)} · ${weg.kategorie}` : null, nachher: null,
      details: weg
        ? { kategorie: weg.kategorie, kategorieFrei: weg.kategorieFrei || null,
          bezeichnung: weg.bezeichnung || null, betrag: weg.betrag, datum: weg.datum,
          baustelle: weg.baustelle || null, verteilungsregel: weg.verteilungsregel || null,
          wiederherstellbar: true }
        : { kategorie: null, betrag: null, wiederherstellbar: false } });
    return { id, papierkorb: true };
  },

  /** 04.09.2026 — LE RETOUR (audit §6.6 : « `eigeneKostenWiederherstellen({id,
   *  akteur})` ; à défaut `frage({gefahr:true})` + `details` complet »). La
   *  maison a les deux. Motif OBLIGATOIRE : remettre un montant dans la
   *  rentabilité est une décision, pas un clic de rattrapage. */
  async eigeneKostenWiederherstellen({ id, akteur, drole, grund }) {
    await rollenWacheGeregelt(drole);
    if (!clean(grund)) throw new Error("Wiederherstellen braucht einen Grund — er bleibt im Verlauf.");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const weg = S.papierkorb.find((x) => x.id === id);
    if (!weg) throw new Error("Diese Position liegt nicht im Papierkorb.");
    // S59 : même serrure, même question — la catégorie de la position revenue.
    await monatsWache(weg.datum, weg);
    if (S.eigeneKosten.some((x) => x.id === id)) throw new Error("Diese Position ist bereits da.");
    // On rend la ligne telle qu'elle était — sans les champs de la corbeille.
    const zurueck = { ...weg };
    const zuordnung = zurueck.zuordnung || null;
    delete zurueck.geloeschtVon; delete zurueck.geloeschtAm;
    delete zurueck.geloeschtGrund; delete zurueck.zuordnung;
    const zuordnungen = { ...S.zuordnungen };
    if (zuordnung) zuordnungen[id] = zuordnung;
    await sSet(STATISTIK_KEY, {
      ...S, zuordnungen,
      eigeneKosten: [...S.eigeneKosten, zurueck],
      papierkorb: S.papierkorb.filter((x) => x.id !== id),
    });
    await logEreignis({ domaene: "statistik", aktion: "eigene_kosten_wiederhergestellt", akteur,
      ref: id, grund: clean(grund),
      vorher: null, nachher: `${euro(zurueck.betrag)} · ${zurueck.kategorie}`,
      details: { kategorie: zurueck.kategorie, betrag: zurueck.betrag, datum: zurueck.datum,
        baustelle: zurueck.baustelle || null,
        geloeschtVon: weg.geloeschtVon || null, geloeschtAm: weg.geloeschtAm || null } });
    // La cloche à celui que ça regarde : le bureau qui tient le grand livre
    // apprend qu'un montant est revenu dans la rentabilité, et pourquoi.
    try {
      const { notificationsRepository } = await import("../notifications/repository.js");
      await notificationsRepository.sende({
        an: "dispo:statistiker", typ: "statistik_kosten_zurueck", prioritaet: "info",
        titel: "Eigene Kosten wiederhergestellt",
        text: `${euro(zurueck.betrag)} · ${zurueck.bezeichnung || zurueck.kategorie} — ${clean(grund)}`,
        ziel: { view: "statkosten" },
      });
    } catch (e) { console.warn("[statistik] notification", e); }
    return zurueck;
  },
};

// ============================================================
//  Backend TABLES — miroir best-effort (le KV reste le modèle de
//  lecture jusqu'au câblage des ids uuid, comme verwaltung/kraftstoff)
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}
async function rpc(fn, args) {
  try {
    const supabase = await sb();
    const { error } = await supabase.rpc(fn, args);
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[statistik] rpc " + fn, e); }
}
/** 04.09.2026, ronde 7 — LE MÊME APPEL, MAIS QUI DIT S'IL A PORTÉ.
 *  `rpc()` avale l'échec dans un `console.error` : c'est tenable pour un
 *  miroir best-effort, ce ne l'est plus quand l'écran doit DIRE à l'homme que
 *  le serveur n'a pas suivi. `kosten_zuordnung_zuruecksetzen` est écrite
 *  (supabase/migrations/20260904120000_r7_…sql) mais son APPLICATION appartient
 *  à Proprietaire : tant qu'elle n'est pas passée, Postgres répond « function does
 *  not exist » — et c'est exactement ce repli-là qu'il faut montrer, pas
 *  taire. Retour : `true` si le serveur a suivi, `false` sinon. */
async function rpcVersuch(fn, args) {
  try {
    const supabase = await sb();
    const { error } = await supabase.rpc(fn, args);
    if (error) throw new Error(error.message);
    return true;
  } catch (e) { console.error("[statistik] rpc " + fn, e); return false; }
}
async function tUpsert(table, row, konflikt = "source_key") {
  try {
    const supabase = await sb();
    const { error } = await supabase.from(table).upsert(row, { onConflict: konflikt });
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[statistik] tables " + table, e); }
}

// ============================================================
//  Seed DÉMO — banc de recette. Vorschläge à traiter + décisions déjà
//  prises, cohérents avec les Kosten de la Verwaltung (state:verwaltung,
//  seedeDemoVerwaltung) et les Baustellen de demoData :
//    · kp-5 (Verpflegung « Bahnhof Bruchsal ») → Vorschlag OUVERT (ni cette
//      Baustelle ni une autre du plan → à zuordnen manuellement),
//    · kp-6 (Ausbildung Dorian, global pauschal) → déjà BESTÄTIGT (pauschal),
//    · kp-1 (Kfz-Steuer Flotte, pauschal) → réaffecté MANUELL à « Karlsruhe Gbf »
//      pour démontrer le refus du Vorschlag + Zuordnung manuelle,
//    + 1 Kosten propre du Statistiker (catégorie libre) imputée directement.
//
//  03.09.2026 — POURQUOI CE BLOC EST REMONTÉ AVANT LA FAÇADE. Il fermait le
//  fichier, et son `sSet` était attribué à la DERNIÈRE méthode de la façade :
//  la garde n°158 (clause ⑦) coupe chaque corps à la méthode SUIVANTE, et la
//  dernière — `kostenmodellZuruecksetzen`, une ligne, `return kv.…` — avalait
//  toute la queue du fichier. Elle était donc accusée d'écrire sans trace
//  alors qu'elle en pose une depuis ce matin (banc SPUR, même constat pour
//  verwaltung.psaBestellungLoeschen). Le seed devant la façade, la queue du
//  fichier n'écrit plus rien : les DEUX détecteurs (le large du n°158 et le
//  fin du banc SPUR) rendent zéro pour ce repository, et la dette `statistik`
//  peut sortir de BEKANNT en entier — sans qu'un faux positif l'y retienne.
//  Aucun comportement ne change : une `function` déclarée est hissée, et rien
//  ici ne lit la façade.
// ============================================================
/** BUGS-947 · S192-3 — `async`, parce que `sSet` l'est. L'écriture n'était
 *  pas attendue : `invalidateQueries` repartait aussitôt, donc le refetch
 *  pouvait relire le magasin d'AVANT le semis, et un échec d'écriture se
 *  perdait sans un mot. Données de démo seulement — mais un semis à moitié
 *  posé rend un écran de démo incohérent, et personne ne sait pourquoi. */
export async function seedeDemoStatistik(jetzt = new Date()) {
  const inTagen = (t) => isoDay(new Date(jetzt.getTime() + t * 86400000));
  const zuordnungen = {
    "kp-6": { status: "bestaetigt", baustelle: null, ts: jetzt.toISOString() },
    "kp-1": { status: "manuell", baustelle: "Karlsruhe Gbf", ts: jetzt.toISOString() },
    // kp-5 laissé sans décision → apparaît comme « Vorschlag offen » à traiter.
  };
  const eigeneKosten = [
    { id: "st-eigen-1", kategorie: "frei", kategorieFrei: "Nachunternehmer-Zuschlag",
      bezeichnung: "Fremdleistung Sicherung", betrag: 480, datum: inTagen(-6),
      baustelle: "Güterbahnhof Karlsruhe", verteilungsregel: "direkt",
      erstelltRolle: "statistiker", eigen: true, createdAt: jetzt.toISOString() },
  ];
  await sSet(STATISTIK_KEY, { zuordnungen, eigeneKosten });
  try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
}

// ============================================================
//  Façade
// ============================================================
const _statistikRepositoryRoh = {
  async uebersicht() { return kv.uebersicht(); },

  async zuordnungSetzen(args) {
    const r = await kv.zuordnungSetzen(args);
    if (dualSchreiben()) {
      // La vraie Zuordnung passe par les RPC serveur (kosten_zuordnung_*).
      if (args.status === "bestaetigt")
        await rpc("kosten_zuordnung_bestaetigen", { p_zuordnung: args.kostenId, p_client_request_id: uid() });
      // 02.09.2026 — décision de Proprietaire, les 245 : la Baustelle choisie par
      // l'homme part AVEC la RPC. Cela remplace la lecture qui laissait le nul
      // en place (« le serveur le refuse déjà, donc rien de faux n'est écrit » —
      // supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:228).
      // Ce refus était justement la preuve du défaut : la Zuordnung manuelle
      // n'atteignait JAMAIS le serveur sous dualSchreiben, et le KV restait seul
      // à porter le chantier. On envoie donc EXACTEMENT ce que le KV vient
      // d'écrire (`r.baustelle`, déjà nettoyé) : une seule autorité (entrée 155).
      else if (args.status === "manuell")
        await rpc("kosten_zuordnung_manuell", { p_zuordnung: args.kostenId, p_baustelle: r.baustelle, p_client_request_id: uid() });
      // 02.09.2026, agents — « un refus ou une remise à zéro ne remontent jamais
      // au serveur » : seuls `bestaetigt` et `manuell` avaient leur RPC. Le
      // serveur continuait donc de porter une décision que l'application avait
      // défaite — une facture refusée restait bestätigt sur son chantier, et
      // rejouer « défaire » n'y changeait rien. `kosten_zuordnung_ablehnen`
      // existe depuis la migration p7 : elle repose le statut et efface la cible.
      else if (args.status === "abgelehnt")
        await rpc("kosten_zuordnung_ablehnen", { p_zuordnung: args.kostenId, p_client_request_id: uid() });
      // `vorschlag` (remise à zéro) n'a AUCUNE RPC côté serveur : il n'y a rien à
      // appeler — mais se taire serait la même fracture par l'autre bout. On le
      // dit, plutôt que de laisser croire que les deux côtés sont d'accord.
      else if (args.status === "vorschlag") {
        // 04.09.2026 — LE `Zurücksetzen` MENTAIT À L'ÉCRAN (audit §6.6 :
        // « Réserve : `Zurücksetzen` n'a aucune RPC serveur — un console.warn »).
        // Sous `dualSchreiben`, le bouton disait « Zuordnung gespeichert » et le
        // serveur gardait la décision défaite. La console n'est pas un écran.
        // La ronde 6 a fait dire le désaccord à la porte (`serverOffen`) ; la
        // ronde 7 ÉCRIT la RPC qui manquait
        // (supabase/migrations/20260904120000_r7_kosten_zuordnung_zuruecksetzen.sql).
        //
        // REPLI EXPLICITE : appliquer une migration n'est pas de cette main —
        // c'est Proprietaire qui l'applique. Tant qu'elle n'est pas passée, l'appel
        // échoue (« function does not exist ») et la porte RETOMBE sur ce
        // qu'elle disait avant : `serverOffen: true`, et l'écran l'annonce.
        // Le jour où la migration est appliquée, la même ligne de code cesse
        // d'alerter, sans qu'on y revienne.
        const serverOk = await rpcVersuch("kosten_zuordnung_zuruecksetzen",
          { p_zuordnung: args.kostenId, p_client_request_id: uid() });
        if (!serverOk) {
          console.warn("[statistik] Zurücksetzen auf Vorschlag: Server-RPC nicht angekommen "
            + "(Migration r7 noch nicht angewendet?) — KV und Server laufen für "
            + args.kostenId + " auseinander");
          return { ...r, serverOffen: true };
        }
      }
    }
    return r;
  },

  async eigeneKostenSpeichern(k) {
    const neu = await kv.eigeneKostenSpeichern(k);
    if (dualSchreiben())
      await tUpsert("kosten_positionen", {
        source_key: neu.id, kategorie: neu.kategorie, kategorie_frei: neu.kategorieFrei,
        bezeichnung: neu.bezeichnung, betrag: neu.betrag, datum: neu.datum,
        verteilungsregel: neu.verteilungsregel, erstellt_rolle: "statistiker",
      });
    return neu;
  },

  /** La reprise EN MASSE. Le KV d'abord (il est le modèle de lecture), puis
   *  le serveur position par position — et ce que le serveur n'a pas suivi
   *  remonte NOMMÉ dans `serverOffen`, jamais dans une console. */
  async zuordnungenZuruecksetzen(args) {
    const r = await kv.zuordnungenZuruecksetzen(args);
    if (dualSchreiben() && r.zurueck.length) {
      const offen = [];
      for (const z of r.zurueck) {
        const ok = await rpcVersuch("kosten_zuordnung_zuruecksetzen",
          { p_zuordnung: z.kostenId, p_client_request_id: uid() });
        if (!ok) offen.push(z.kostenId);
      }
      if (offen.length) return { ...r, serverOffen: offen };
    }
    return r;
  },

  /** La DÉCISION en masse (annehmen / ablehnen → pauschal), sur tout ou sur
   *  une sélection. Même règle que sa voisine : le KV d'abord, le serveur
   *  position par position, et ce qu'il n'a pas suivi remonte NOMMÉ. */
  async zuordnungenEntscheiden(args) {
    const r = await kv.zuordnungenEntscheiden(args);
    if (dualSchreiben() && r.entschieden.length) {
      const rpcName = args.status === "abgelehnt" ? "kosten_zuordnung_ablehnen" : "kosten_zuordnung_bestaetigen";
      const offen = [];
      for (const z of r.entschieden) {
        const ok = await rpcVersuch(rpcName, { p_zuordnung: z.kostenId, p_client_request_id: uid() });
        if (!ok) offen.push(z.kostenId);
      }
      if (offen.length) return { ...r, serverOffen: offen };
    }
    return r;
  },

  async rechnungZeitraumSetzen(args) { return kv.rechnungZeitraumSetzen(args); },
  async rechnungZeitraumZuruecksetzen(args) { return kv.rechnungZeitraumZuruecksetzen(args); },

  async eigeneKostenLoeschen(id, akteur, opt) { return kv.eigeneKostenLoeschen(id, akteur, opt); },
  async eigeneKostenWiederherstellen(args) { return kv.eigeneKostenWiederherstellen(args); },
  // Le modèle de coûts — réglable, jamais écrit en dur (Wortlaut 25.07, 26-27).
  async kostenmodellSetzen(args) { return kv.kostenmodellSetzen(args); },
  async kostenmodellZuruecksetzen(args) { return kv.kostenmodellZuruecksetzen(args); }, async datevEinstellungenSetzen(args) { return kv.datevEinstellungenSetzen(args); },   // EXT-06b · X1 : les réglages DATEV (Buchungsstapel), corps en fin de fichier
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const statistikRepository = seriellesRepository(STATISTIK_KEY, _statistikRepositoryRoh, { nurLesen: ["uebersicht"],
  // 17.09.2026 — domaine `kosten` (Kosten-Zuordnung), celui que l'ecran de la
  // statistique demande deja sept fois.
  wache: torWache("kosten"),
});

// 28.10.2026 · EXT-06b · X1 — LES RÉGLAGES DATEV DE LA MAISON (Berater,
// Mandant, WJ-Beginn, Sachkontenlänge, Kontenrahmen, comptes par catégorie).
// Le Buchungsstapel les LIT (`lib/export/datevBuchungsstapel.js`) et refuse
// de sortir sans eux. Un réglage, pas une donnée métier : aucun montant ne
// bouge, et le journal dit qui l'a posé et ce qu'il y avait avant.
Object.assign(kv, {
  async datevEinstellungenSetzen({ datev, akteur, drole }) {
    await rollenWacheGeregelt(drole);
    if (!datev || typeof datev !== "object") throw new Error("DATEV-Einstellungen fehlen");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const vorher = S.einstellungen.datev || null;
    const sauber = {
      berater: clean(datev.berater), mandant: clean(datev.mandant),
      wjBeginn: clean(datev.wjBeginn), sachkontenlaenge: +datev.sachkontenlaenge || null,
      skr: clean(datev.skr), konten: Object.fromEntries(Object.entries(datev.konten || {})
        .map(([k, v]) => [k, { konto: clean(v && v.konto), gegenkonto: clean(v && v.gegenkonto) }])),
    };
    const einstellungen = { ...S.einstellungen, datev: sauber, ...herkunftFelder(akteur) };
    await sSet(STATISTIK_KEY, { ...S, einstellungen });
    await logEreignis({ domaene: "statistik", aktion: "datev_einstellungen_gesetzt", akteur,
      ref: "DATEV", vorher, nachher: sauber });
    try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
    return einstellungen;
  },
});
