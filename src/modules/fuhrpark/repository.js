// ============================================================
//  Repository Fuhrpark — point de passage unique des véhicules
//  (PLAN-V2 §2.3 / §7-P3 « fahrzeuge embryonnaire », cahier §6).
//
//  Interface : uebersicht() / liste() / einstellungen() /
//              speichern(fahrzeug) / zuordnen({...}) /
//              einstellungenSpeichern({...})
//
//  Backends :
//    'kv'     → sidecar state:fuhrpark { fahrzeuge, zuordnungen,
//               einstellungen } — compat : un ANCIEN tableau nu
//               (seed P3 étapes 1-3) est normalisé à la lecture.
//    'tables' → miroir best-effort EN PLUS du sidecar KV :
//               upsert public.fahrzeuge par source_key (= id KV,
//               colonne prévue pour ça) + app_config
//               kraftstoff_verbrauch_<typ>_l100 ; la Zuordnung
//               serveur (trigger fahrzeug_zuordnung_sync) attend
//               le mapping mitarbeiter v1 ↔ uuid (bascule tables).
//  Mode DÉMO : backend 'kv' sur la mémoire — le banc de recette
//  exerce EXACTEMENT le code de prod, seedé par seedeDemoFuhrpark()
//  (4 véhicules : 2 Autos, 2 Busse, 1 TÜV proche, 1 Werkstatt).
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository, istTeamModus } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js"; import { fuehrerscheineSicht, fuehrerscheinEinsetzen } from "../../lib/befaehigungen.js";   import { d5EinSchreiber } from "../../lib/umzug/d5Zeilen.js";   // K1-UMZUG-D5 : fahrzeuge a UNE main (miroir/porte) dès que schreib_zeile.fuhrpark est allumé — même ligne
import { mitSeuils } from "./reglerSeuils.js"; import { mitKorb } from "./papierkorb1224.js";   // M40-T6AB (04.12) lot T6a-bis
import { torWache } from "../../lib/torwache.js"; import { h3RegisterGeprueft } from "../verwaltung/sichereLesung.js";   // H3 · tour 4 : fuehrerscheinInsZiel, branche locale
import { herkunftFelder } from "../../lib/herkunft.js"; import { hatRecht } from "../../lib/rechte.js"; import { pontFrueh, pontRoh } from "../../lib/vernetzung/pontHoerer.js";
import { queryClient } from "../../data/queryClient.js"; import { readFromKarte as verwCKarte } from "../../data/backendFlag.js";   // PR-verw-c-08 (12.11) : interrupteur fuhrpark.fiche_fassung (fin du fichier)
import { isoDay, heuteIso, berlinTag, berlinDatum } from "../../lib/dates.js"; import { genutzteFahrzeuge, schadenFehler, schadenTuerSenden, SCHADEN_ART_WORT, schadenHandfahrtAn, schadenMonatZuWarnungAn } from "./schadenMelden.js";   // T02 (12.11)
import { aktuellerMaSchreibenAn, aktuellerMaFeld } from "./aktuellerMaSchalter.js";   // 42 FZ-13 (T44)
import { clean, euro } from "../../lib/format.js";
// Q58 (02.09.2026) — la Rückgabe ne se signe pas par n'importe qui : le rôle
// qui écrit sur le Fuhrpark est nommé une seule fois, dans roles.js.
import { darfSchreiben, schreibRollen, istProfil, DROLE_LABEL } from "../../lib/roles.js";
// 04.09.2026, constructeur B — le verrou du mois clos sur la porte NEUVE :
// révoquer un procès-verbal déplace la responsabilité d'un véhicule et les
// kilomètres d'un mois qui a pu être payé.
import { abschlussRepository } from "../abschluss/repository.js";
import {
  kennzeichenNorm, fahrzeugFehler, einstellungenFehler,
  zuordnungenAktualisiert, fahrzeugeSortiert, listeFuerAnfrage,
  ereignisFehler, kfzKostenFehler,
  zuordnungMitPeriode, zuordnungPeriodeFehler, periodeBearbeiten, periodeLoeschen,
  protokollFehler, fuehrerscheinSperrText, fuehrerscheinSperrTextFuerZeitraum, fahrzeugWarnung, fahrzeugNutzungssperre, PANNE_STATUS,
  fahrzeugKaskadeUmfang, fahrzeugKostenBleibt, offeneFahrzeugAnfragen, fahrzeugAndersBesetzt, fahrzeugeVon, zweitesFahrzeugText, uebernahmeStatusSperre,
  protokollZuordnungsPlan, protokollZuordnungMeldung,
} from "./logic.js"; import { FS_PFLEGE_REFUS } from "./logic.js"; import { panneStatusBekannt, reparaturFreigabeFehler, reparaturFreigabeFelder, reparaturFreigabeSpur, reparaturFreigabeMelden } from "./reparaturFreigabe.js";   // GF-11 (09-H2)
import { bussgeldAbzugAn, bussgeldFehler, abzugArtFuerEreignis, abzugSperrt } from "./bussgeld.js"; import { lohnEntscheidungenLesen } from "./lohnEntscheidung.js"; import { auditFix1208An } from "./auditFix1208.js";   // AUDIT 08.12 (B1) : la décision du Lohn, lue   // T07 — derrière fuhrpark:bussgeld_abzug

/** S46 (05.09.2026) — le motif de fermeture d'une demande dont la voiture
 *  n'existe plus. Un seul littéral pour la ligne, la trace et la cloche : le
 *  Mitarbeiter, le journal et l'écran doivent lire le MÊME mot. */
export const FZ_ANFRAGE_FAHRZEUG_ENTFERNT = "Fahrzeug entfernt";
import { notificationsRepository } from "../notifications/repository.js"; import { schalterAn as fpSchalterAn } from "../../lib/schalterKarte.js";   // n°160 + n°142 (nuit 21.11) : fuhrpark:anfrage_glocke_weg_1121, fuhrpark:glocke_gegenteil_zurueck_1121
import { protokollDatumAn, protokollZeitFehler, protokolleVor, protokollWann } from "./protokollZeit.js"; import { fahrzeugAkteAn, protokollMaMeldungen, papierMaMeldung } from "./fahrzeugAkte.js";   /* HF-FUHRPARK-ÜBERGABE 18.11 : la cloche MA détaillée (AUS fuhrpark:fahrzeug_akte) */ import { josanFormularAn, formularFehler, formularSauber } from "./josanFormular.js";   /* HF 18.11 : le formulaire papier Josan (AUS fuhrpark:protokoll_josan_formular) */   // T08 (M1.ba-13) : le protocole daté après coup

// Émission cloche best-effort (même pattern que le module material).
const fpMelden = (n) => notificationsRepository.sende(n)
  .catch((e) => console.warn("[fuhrpark] notification", e));

// 03.09.2026 — banc SPUR (A10, « une suppression sans procès verbal ») :
// mesuré sur la source, CINQ suppressions du Fuhrpark effaçaient une période
// de Zuordnung, un événement, une ligne de KFZ-Kosten, une assurance ou une
// pièce du Fahrzeugpostfach sans une ligne au Verlauf. Doctrine n°158 : une
// écriture qui ne laisse rien derrière elle n'a pas eu lieu ; n°129 : la
// suppression NOMME son objet. `loeschen` importait déjà le journal à la
// volée — le geste est nommé une seule fois ici, en import dynamique comme
// lui (le Fuhrpark est chargé très tôt, on ne lui ajoute pas de cycle).
/** Trace best-effort : un journal muet ne fait jamais échouer l'action. */
async function spure(e) {
  try {
    const { logEreignis, ohneWarten } = await import("../../lib/verlauf.js");
    const lauf = logEreignis({ domaene: "fuhrpark", ...e }); await ohneWarten(lauf);
  } catch (err) { console.warn("[fuhrpark] Verlauf", err); }
}

// ============================================================
//  05.09.2026 · S45 — « LE DROIT RETIRÉ AGIT SUR LA SESSION VIVANTE,
//  ÉCRAN **ET** RÉSEAU ». La cellule « Rollen & droits » du scénario, mot
//  pour mot : « Proprietaire, en master, retire à Silke Adam le droit d'écriture
//  `fuhrpark` PENDANT SA SESSION VIVANTE. Adam, sans se reconnecter, voit le
//  bouton disparaître et le refus s'afficher AU RÉSEAU AUSSI. » Valeur
//  attendue : « bouton absent + refus serveur ».
//
//  ÉTAT MESURÉ (45.fix.json, `offen` ②, laissé ouvert le 05.09 au matin) :
//  dans tout ce dépôt, `darfSchreiben("fuhrpark", …)` n'était appelé QU'UNE
//  fois — dans `protokollWiderrufen`. Ni `speichern`, ni `zuordnen`, ni
//  `zuordnungPeriodeSpeichern`, ni `fuehrerscheinSetzen` ne regardaient le
//  rôle : le refus au RÉSEAU n'existait pas, seul l'écran cachait le bouton.
//  C'est n°403 mot pour mot — « la porte écran n'est pas la porte réseau ».
//
//  05.09 AU SOIR (confirmation KONF2) : la vague du matin en avait gardé
//  QUATRE et laissé les DEUX du retour — `zuordnungPeriodeBearbeiten` et
//  `zuordnungPeriodeLoeschen`, qui réécrivent et effacent la Zuordnung que les
//  quatre premières protégeaient. Elles portent la même garde depuis (voir le
//  bloc posé sur chacune). SIX portes, une seule règle.
//
//  POURQUOI PAS LE MODÈLE EXACT DE `protokollWiderrufen`. Celui-là refuse dès
//  que `rolle` est ABSENT. Ces six portes-ci comptent trente et quelques
//  appelants — App.jsx, hooks.js, SaatPanel.jsx, une vingtaine de bancs, les
//  semis — qui ne passent aucun rôle : la garde stricte d'un bloc les
//  refuserait tous, et ce n'est pas une faute de droit, c'est une machine qui
//  n'a personne à nommer. On reprend donc EXACTEMENT le modèle que la maison
//  a posé la veille pour la même famille de défaut (S71,
//  `kraftstoff/repository.js#entscheidungsRechtFehler`, 05.09 au matin) :
//
//    LE DOUTE NE REFUSE JAMAIS — un appel SANS rôle passe comme avant.
//    CE QUI EST REFUSÉ, C'EST UN RÔLE NOMMÉ à qui la maison a retiré le
//    domaine `fuhrpark`.
//
//  C'est précisément le geste de S45 : la session d'Adam PORTE son rôle
//  (`FuhrparkBereich` le reçoit en `drole` et le passe désormais aux quatre
//  portes avec la surcharge `SCHREIBRECHTE` des Stammdaten) ; le retrait mord
//  donc sur sa session vivante, sans reconnexion. `protokollWiderrufen` garde
//  sa garde stricte : révoquer un PV signé est un acte de Fuhrpark-Manager,
//  jamais un geste de machine.
// ============================================================
function fuhrparkRechtFehler(rolle, schreibRechte) {
  if (rolle == null || String(rolle).trim() === "") return null;
  return darfSchreiben("fuhrpark", clean(rolle), schreibRechte) ? null
    : "Kein Schreibrecht „Fuhrpark“ — die Freigabe wurde entzogen";
}

// ============================================================
//  06.09.2026 · K035 — LE FIELDSET RESTAIT LA SEULE SERRURE DE DIX PORTES.
//  La ligne du registre promet que « le fieldset ne remplace pas un magasin
//  qui refuse » (n°403). C'était vrai de SEPT portes et faux de DIX autres :
//  l'écran entier du Fuhrpark part sous UN `<fieldset disabled>` dès que le
//  rôle n'a pas le droit (FuhrparkBereich l.2003-2012) — donc pour le
//  Kraftstoff-Manager, qui voit TOUT le parc et n'y écrit RIEN (roles.js :
//  `fzliste…fzkosten` dans ses menus, absent de `FUHRPARK_SCHREIBT`). Derrière
//  ce fieldset, `ereignisSpeichern` (le TÜV dont dépend la décision 11),
//  `kfzKostenSpeichern`, `versicherungSpeichern`, `einstellungenSpeichern`
//  (les l/100 km qui multiplient TOUS les décomptes de carburant) et les
//  quatre 🗑 partaient NUS. Porte écran fermée, porte réseau grande ouverte.
//
//  Les portes « effacer par id » gardent leur appel court `X(id)` — une
//  vingtaine de bancs et la cascade l'utilisent — et acceptent EN PLUS la
//  forme { id, rolle, schreibRechte } que l'écran injecte en un seul endroit.
//  RÈGLE INCHANGÉE : LE DOUTE NE REFUSE JAMAIS. Sans rôle nommé, rien ne
//  change ; ce qui est refusé, c'est un rôle NOMMÉ sans le domaine `fuhrpark`.
// ============================================================
/** 17.09.2026 (Gate Sweep ④) — LE VERROU DU MOIS CLOS, pour le module. Les
 *  Kfz-Kosten, les primes d'assurance et les frais d'un evenement entrent dans
 *  les chiffres du mois : une fois la paie close, ils ne bougent plus. Une
 *  date illisible ou un magasin muet ne deviennent JAMAIS un refus — l'absence
 *  de donnee n'est pas une preuve de faute (modele `korrekturKontext`). */
async function monatsWache(datum, was) {
  const monat = String(datum || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(monat)) return;
  let zu;
  try { zu = !!(await abschlussRepository.istGeschlossen(monat)); }
  catch { return; }
  if (zu) throw zuFehler((() => { try { return fpSchalterAn("fuhrpark:d3_16_1123") === true; } catch { return false; } })() ? `Monat ${monat} ist geschlossen — ${String(was).replace(/loeschen/g, "löschen")} nicht mehr möglich. Erst den Monatsabschluss öffnen.` : `Monat ${monat} ist geschlossen — ${was} nicht mehr moeglich. Erst den Monatsabschluss oeffnen.`);   // n°606 D3-16 · fuhrpark:d3_16_1123 (AUS = ce texte) : AN, les trémas
}


function idUndRecht(a) {
  return (a && typeof a === "object")
    ? { id: a.id, rolle: a.rolle ?? null, schreibRechte: a.schreibRechte ?? null }
    : { id: a, rolle: null, schreibRechte: null };
}

export const FUHRPARK_KEY = "state:fuhrpark";

export function fuhrparkBackend() {
  if (DEMO) return "kv"; // démo = adapter kv sur la mémoire (recette réelle)
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

/** Notification best-effort autour d'une Zuordnung Fahrzeug↔MA. */
async function meldeZuordnung({ fahrzeug, mitarbeiterId, alterMaId, akteur, von, bis, protokollId = null }) {
  const bez = `${fahrzeug.kennzeichen}${fahrzeug.name ? " · " + fahrzeug.name : ""}`;
  const zeitraum = von ? ` (${berlinDatum(von)}${bis ? " – " + berlinDatum(bis) : ""})` : "";   /* audit A2 (30.11) : le jour de Berlin, JJ.MM.AAAA (était : le jour UTC, en ISO) */ const seit = new Date().toISOString();   // NUIT 21.11 : l'instant de l'ACTE dans la cloche — sans lui, redonner (ou reprendre) le même véhicule au même homme réémet la même cloche, que `sende` et glocke_senden gardent LUE
  try { fzGegenteilWeg(fahrzeug, mitarbeiterId, alterMaId, bis);   // n°142 (nuit 21.11) : la cloche contraire de la paire, en tâche de fond, sous fuhrpark:glocke_gegenteil_zurueck_1121
    if (mitarbeiterId)
      await notificationsRepository.sende({ an: "ma:" + mitarbeiterId, typ: "fahrzeug_zugeordnet", seit,
        prioritaet: "wichtig", id: `fz-zuordnung:${fahrzeug.id}:${mitarbeiterId}`,
        titel: "Fahrzeug zugeordnet",
        // 03.11.2026 : nach einem unterschriebenen Übergabe-Protokoll ist das
        // Protokoll schon da — der Text bittet nicht mehr darum.
        text: `${bez}${zeitraum} — ` + (protokollId ? "per Übergabe-Protokoll zugeordnet."
          : "bitte Zustand prüfen und das Übergabe-Protokoll ausfüllen.")
          + (akteur ? ` (${akteur})` : ""),
        ziel: { tab: "profil" } });
    // Le conducteur PRÉCÉDENT doit savoir qu'il n'a plus la voiture — sinon il
    // reste comptable d'un véhicule qu'il a rendu.
    if (alterMaId && alterMaId !== mitarbeiterId)
      await notificationsRepository.sende({ an: "ma:" + alterMaId, typ: "fahrzeug_entzogen", seit,
        prioritaet: "info", id: `fz-entzug:${fahrzeug.id}:${alterMaId}`,
        titel: "Fahrzeug nicht mehr zugeordnet",
        text: `${bez} ist dir nicht mehr zugeordnet.`,
        ziel: { tab: "profil" } });
  } catch (e) { console.warn("[fuhrpark] notification", e); }
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "fp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

import { norm } from "./fuhrparkRein.js";   // T40 e5 (M3.t40e5, OUI M4 …zv0x) : le normaliseur pur de state:fuhrpark, partagé avec l'edge ks-schaetz-waechter
//   ↳ déplacé vers ./fuhrparkRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuhrparkRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuhrparkRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne

// ============================================================
//  Backend KV — sidecar state:fuhrpark (source de lecture partout)
// ============================================================
const kv = {
  /** Tout ce que voit l'écran Fuhrpark : véhicules triés, historique
   *  des Zuordnungen, Einstellungen Verbrauch (Auto & Bus, cahier §1),
   *  Ereignisse (Panne/Unfall/Wartung) et Kfz-Kosten (P5). */
  async uebersicht() {
    const S = norm(await sGet(FUHRPARK_KEY, null));
    return {
      fahrzeuge: fahrzeugeSortiert(S.fahrzeuge),
      zuordnungen: S.zuordnungen,
      einstellungen: S.einstellungen,
      ereignisse: S.ereignisse,
      kfzKosten: S.kfzKosten,
      versicherungen: S.versicherungen || [], papierkorb: S.papierkorb || [],
      fuehrerscheine: await fuehrerscheineLesen(S),   // Dokumente & Befähigungen (27.10.2026) : lu au lieu, l'ancienne fiche en repli
      protokolle: S.protokolle || [],
      dokumente: S.dokumente || [],
      fahrzeugAnfragen: S.fahrzeugAnfragen || [],
    };
  },

  /** Liste pour le Stepper MA (④) et le Leitstand — Verbrauch résolu. */
  async liste() {
    const S = norm(await sGet(FUHRPARK_KEY, null));
    return listeFuerAnfrage(S.fahrzeuge, S.einstellungen);
  },

  async einstellungen() {
    const S = norm(await sGet(FUHRPARK_KEY, null));
    return S.einstellungen || {};
  },

  /** Ajout / édition d'un véhicule (validation logic.js — Kennzeichen
   *  unique). La Zuordnung a sa propre action (historisée). */
  async speichern(fahrzeug) {
    // S45 (05.09.2026) — le droit AVANT le magasin. `rolle`/`schreibRechte`
    // voyagent DANS l'objet : le hook `useFuhrpark` n'emballe qu'un seul
    // argument, et `felder` (juste dessous) recopie champ par champ — rien de
    // ce qui sert au droit n'entre dans la fiche du véhicule.
    const rf = fuhrparkRechtFehler(fahrzeug && fahrzeug.rolle, fahrzeug && fahrzeug.schreibRechte);
    if (rf) throw new Error(rf);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const fehler = fahrzeugFehler(fahrzeug, S.fahrzeuge);
    if (fehler) throw new Error(fehler);
    const felder = {
      kennzeichen: kennzeichenNorm(fahrzeug.kennzeichen),
      name: fahrzeug.name || null,
      typ: fahrzeug.typ === "bus" ? "bus" : "auto",
      verbrauch: fahrzeug.verbrauch == null || String(fahrzeug.verbrauch) === ""
        ? null : +fahrzeug.verbrauch,
      tuevBis: fahrzeug.tuevBis || null,
      status: fahrzeug.status || "verfuegbar",
      notiz: fahrzeug.notiz || null,
      // Wortlaut 23.07 : ADAC-Schutz (quelles voitures ont déjà l'ADAC)
      adac: !!fahrzeug.adac,
      adacNummer: clean(fahrzeug.adacNummer) || null,
      adacBis: fahrzeug.adacBis || null,
    };
    const alt = fahrzeug.id && S.fahrzeuge.find((f) => f.id === fahrzeug.id); const vor = alt && fahrzeug.vorher; const geaendert = vor ? Object.fromEntries(Object.entries(felder).filter(([k]) => String(fahrzeug[k] ?? "") !== String(vor[k] ?? ""))) : felder; if (alt && JSON.stringify({ ...alt, ...geaendert }) === JSON.stringify(alt)) return alt; if (vor && gleichzeitigAn()) { const gz = gleichzeitigeFelder({ felder: Object.keys(geaendert), vorher: vor, meins: felder, aktuell: alt }); if (gz.length) throw gleichzeitigFehler(gz, alt); }   /* fix:fuhrpark_gleichzeitig_1218 (AUS = rien lu) : le même champ changé dans deux onglets → rien ne s'écrit, l'écran demande (Meine/Die andere behalten) */   // MOD-FUHRPARK 8 (11.11.2026) : rien de changé (second tap sur « Speichern » de l'ADAC, formulaire rouvert et validé tel quel) → ni écriture ni seconde ligne au Verlauf — même garde que ereignis/kfzKosten/fuehrerschein   // REV-FUHRPARK 11 (P069-09) : avec `vorher` (la fiche telle qu ouverte), seuls les champs TOUCHÉS s écrivent — deux onglets ne s effacent plus ; sans `vorher`, comme avant
    const neu = alt
      ? (fahrzeugFassungPruefen(alt, fahrzeug), { ...alt, ...geaendert, ...fahrzeugFassungWeiter(alt) })   // PR-verw-c-08 : verrou optimiste du chemin des données (fin du fichier)
      : { id: fahrzeug.id || uid(), ...felder, mitarbeiterId: null,
          createdAt: new Date().toISOString() };
    await sSet(FUHRPARK_KEY, {
      ...S,
      fahrzeuge: alt
        ? S.fahrzeuge.map((f) => f.id === neu.id ? neu : f)
        : [...S.fahrzeuge, neu],
    });
    // 03.09.2026 — dette des écritures muettes (n°158) : la FICHE du véhicule
    // change (Kennzeichen, statut, TÜV, ADAC) et rien ne le disait. Un TÜV
    // repoussé à la main est une décision : elle se lit au Verlauf.
    await spure({ aktion: alt ? "fahrzeug_geaendert" : "fahrzeug_angelegt", ref: neu.id,
      vorher: alt ? `${alt.kennzeichen || "—"} · ${alt.status || "—"}` : null,
      nachher: `${neu.kennzeichen} · ${neu.status}`,
      details: { kennzeichen: neu.kennzeichen, typ: neu.typ, status: neu.status,
        tuevBis: neu.tuevBis || null, adacBis: neu.adacBis || null,
        ...(alt && alt.tuevBis !== neu.tuevBis ? { tuevVorher: alt.tuevBis || null } : {}) } });
    return neu;
  },

  /** Zuordnung véhicule ↔ MA — HISTORISÉE (miroir du trigger serveur) :
   *  la période ouverte est close, une nouvelle s'ouvre si un MA est
   *  nommé ; mitarbeiterId null = véhicule freigegeben. */
  async zuordnen({ fahrzeugId, mitarbeiterId, mitarbeiterName, akteur, erwartetMaId,
                   rolle = null, schreibRechte = null, grund = null, protokollId = null }) {
    // S45 (05.09.2026) — le droit AVANT le magasin : c'est la porte que le
    // scénario fait jouer à Adam une fois son droit retiré.
    const rf = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const f = S.fahrzeuge.find((x) => x.id === fahrzeugId);
    if (!f) throw new Error("Fahrzeug nicht gefunden");
    const neuId = mitarbeiterId || null;
    if ((f.mitarbeiterId || null) === neuId)
      return { fahrzeugId, mitarbeiterId: neuId }; // rien à faire (comme le trigger)
    // n°405 (K-0263, mesuré en production, deux sessions à 2 ms d'écart) : la
    // seconde écriture recouvrait la première APRÈS sa collision CAS, et les
    // deux écrans disaient « Zuordnung gespeichert ». L'écran dit désormais
    // ce qu'il a VU (erwartetMaId) ; si le véhicule a changé de mains entre
    // temps — la relecture sur état frais le montre — on refuse, en nommant.
    if (erwartetMaId !== undefined && (f.mitarbeiterId || null) !== (erwartetMaId || null)) {
      const offen = (S.zuordnungen || []).find((z) => z.fahrzeugId === fahrzeugId && !z.bis);
      const wer = (offen && offen.mitarbeiterName) || f.mitarbeiterId || null;
      throw new Error(wer
        ? `Fahrzeug wurde inzwischen ${wer} zugeordnet — bitte neu laden und erneut wählen`
        : "Fahrzeug wurde inzwischen freigegeben — bitte neu laden und erneut wählen");
    }
    // DÉCISION PROPRIETAIRE 07.08 (JOSAN-P1-033) : pas de Zuordnung sans permis
    // valable — même verrou que la Zuordnung par période et que la remise
    // des clés. Retirer (neuId null) reste toujours permis.
    if (neuId) {
      // n°332 : le refus reste le refus (décision 07.08), mais il NOMME son
      // sujet et distingue la lacune de dossier du document périmé.
      const txt = fuehrerscheinSperrText((await fuehrerscheineLesen(S))[neuId], mitarbeiterName);
      if (txt) throw new Error(txt);   const tuevSp = fahrzeugNutzungssperre(f); if (tuevSp) throw new Error(tuevSp);   // REP.1 (QCM 30.10) : abgelaufener TÜV sperrt die Zuteilung, nicht nur die Karte
      // R33 · décision du 27.10 — une seconde voiture courante SEULEMENT AVEC
      // MOTIF, comme la période (`zuordnungPeriodeFehler`). L'écran demande le
      // motif quand la porte le réclame.
      const zweites = fahrzeugAndersBesetzt(S, fahrzeugId, neuId);
      if (zweites && !clean(grund)) throw new Error(zweitesFahrzeugText(clean(mitarbeiterName) || neuId, zweites));
    }
    // n°418 : un véhicule à l'atelier s'assigne, mais ça se dit et ça se note.
    const hinweis = neuId ? fahrzeugWarnung(f) : null;
    const jetzt = new Date().toISOString();
    await sSet(FUHRPARK_KEY, {
      ...S,
      fahrzeuge: S.fahrzeuge.map((x) => x.id === fahrzeugId ? { ...x, mitarbeiterId: neuId } : x),
      zuordnungen: zuordnungenAktualisiert(S.zuordnungen,
        { id: uid(), fahrzeugId, mitarbeiterId: neuId, mitarbeiterName,
          ...(neuId && clean(grund) ? { grund: clean(grund) } : {}),
          ...herkunftFelder(akteur, jetzt) }, jetzt),
    });
    // AUDIT 24.07 : le conducteur désigné n'était prévenu par RIEN. Il est
    // pourtant responsable du véhicule (état, carburant, protocole).
    await meldeZuordnung({ fahrzeug: f, mitarbeiterId: neuId, alterMaId: f.mitarbeiterId || null, akteur, protokollId }); if (neuId) rueckholungErledigt(S, fahrzeugId);
    // ============================================================
    //  05.09.2026 (S45 « Kein Schein, keine Zuordnung », colonne Verlauf) —
    //  LA ZUORDNUNG IMMÉDIATE ÉTAIT MUETTE (n°158, « kein Akt ohne Spur »).
    //
    //  La Zuordnung PAR PÉRIODE trace (`zuordnung_periode_gespeichert`), la
    //  remise des clés trace, la révocation d'un PV trace — mais le geste le
    //  plus courant du Fuhrpark, le select « Aktueller Fahrer (sofort) » de
    //  `fzzuord`, changeait le conducteur d'un véhicule sans écrire UNE LIGNE
    //  au Verlauf. Qui roulait le jour d'une amende ou d'un sinistre ne se
    //  lisait donc nulle part — c'est pourtant la raison d'être du §126.
    //
    //  Le détecteur de la clause ⑦ du banc n158 ne pouvait pas le voir : il
    //  cherche un `logEreignis(`/`spure(` dans le CORPS de la méthode, et il
    //  en trouvait un — celui du `hinweis` ci-dessous, qui ne part QUE pour
    //  un véhicule à l'atelier. Une trace CONDITIONNELLE avait rendu
    //  l'écriture muette invisible à sa propre garde.
    //
    //  Retirer la voiture est un acte aussi : `zuordnung_beendet`, avec le
    //  nom de celui qui la perd en `vorher` — sinon la ligne ne dit rien.
    // ============================================================
    const altZuordnung = (S.zuordnungen || []).find((z) => z.fahrzeugId === fahrzeugId && !z.bis);
    const altFahrerName = (altZuordnung && altZuordnung.mitarbeiterName) || f.mitarbeiterId || null;
    await spure({ aktion: neuId ? "zuordnung_angelegt" : "zuordnung_beendet", ref: fahrzeugId,
      akteur: akteur || null,
      vorher: altFahrerName, nachher: neuId ? (clean(mitarbeiterName) || neuId) : null,
      details: { kennzeichen: f.kennzeichen || null, fahrzeugId,
        mitarbeiterId: neuId, mitarbeiterName: clean(mitarbeiterName) || null,
        vorherMitarbeiterId: f.mitarbeiterId || null, sofort: true,
        ...(neuId && clean(grund) ? { grund: clean(grund) } : {}),
        ...(protokollId ? { quelle: "protokoll", protokollId } : {}) } });
    if (hinweis) {
      try {
        const { logEreignis } = await import("../../lib/verlauf.js");
        await logEreignis({ domaene: "fuhrpark", aktion: "zuordnung_mit_hinweis", akteur: akteur || null,
          ref: fahrzeugId, details: { mitarbeiterId: neuId, status: f.status, hinweis } });
      } catch { /* le journal ne bloque jamais l'assignation */ }
    }
    return { fahrzeugId, mitarbeiterId: neuId, hinweis: hinweis || null };
  },

  /** Zuordnung véhicule ↔ MA sur une PÉRIODE PRÉCISE (Wortlaut §126) : von→bis
   *  saisis explicitement (les conducteurs changent vite). bis vide = nouvelle
   *  période ouverte (= conducteur courant) → met à jour mitarbeiterId ; bis fixé
   *  = période bornée ajoutée à l'historique sans toucher le courant. */
  async zuordnungPeriodeSpeichern({ fahrzeugId, mitarbeiterId, mitarbeiterName, von, bis, akteur, grund,
                                    rolle = null, schreibRechte = null, clientRequestId = null }) {
    // S45 (05.09.2026) — la Zuordnung PAR PÉRIODE garde le même droit que la
    // Zuordnung immédiate : ce sont les deux moitiés du même geste.
    const rfP = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rfP) throw new Error(rfP);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    // 05.11.2026 (LAUF 4, lot 11, Drehbuch 11.12) — UN DOUBLE ENVOI N'EST PAS
    // DEUX PÉRIODES. Deux appels en vol (sérialisés par `seriellesRepository`)
    // ou un rejeu posaient une seconde période qui fermait la première à son
    // `von`. L'envoi porte sa clef (`clientRequestId`, l'idiome de la maison :
    // `panneMelden`, `ereignisSpeichern`) : une clef déjà vue rend le résultat
    // du premier envoi, sans rien écrire ni tracer. Deux envois DÉLIBÉRÉS
    // portent deux clefs.
    const ruf = clean(clientRequestId) || null;
    const gleicherRuf = ruf && (S.zuordnungen || []).find((z) => z && z.clientRequestId === ruf);
    if (gleicherRuf) return { fahrzeugId: gleicherRuf.fahrzeugId, mitarbeiterId: gleicherRuf.mitarbeiterId || null };
    // 02.09.2026, agents — « Deux Zuordnungen concurrentes sur le même véhicule
    // le même jour, sans refus ni motif » : ce dépôt ne vérifiait QUE le permis,
    // le créneau déjà pris n'était jamais lu. DOSSIER R12 §IV : « UNE gagne avec
    // motif pour l'autre » — sans `grund`, le chevauchement se refuse ici.
    const fehler = zuordnungPeriodeFehler({ mitarbeiterId, von, bis, fahrzeugId, grund,
      zuordnungen: S.zuordnungen });
    if (fehler) throw new Error(fehler);
    const f = S.fahrzeuge.find((x) => x.id === fahrzeugId);
    if (!f) throw new Error("Fahrzeug nicht gefunden");
    // DÉCISION PROPRIETAIRE 07.08 (JOSAN-P1-033) — le point avait été posé puis
    // retiré, et lui soumis : il a tranché « oui ». La Zuordnung est donc
    // BLOQUÉE quand le permis manque, a expiré ou n'est pas fahrbereit —
    // même verrou que la remise des clés (`protokollSpeichern`, uebernahme).
    // Retirer une affectation (mitarbeiterId vide) reste toujours permis.
    if (mitarbeiterId) {
      // n°408 : le permis est jugé sur TOUTE la période, pas aujourd'hui.
      const txt = fuehrerscheinSperrTextFuerZeitraum((await fuehrerscheineLesen(S))[mitarbeiterId], mitarbeiterName, von, bis);
      if (txt) throw new Error(txt);   const tuevSpP = fahrzeugNutzungssperre(f, new Date(von)) || fahrzeugNutzungssperre(f, bis ? new Date(bis) : new Date()); if (tuevSpP) throw new Error(tuevSpP);   // REP.1 (QCM 30.10) : TÜV über die GANZE Periode, wie der Führerschein (n°408)
    }
    const vonIso = new Date(von).toISOString();
    const bisIso = bis ? new Date(bis).toISOString() : null;
    const zuordnungen = zuordnungMitPeriode(S.zuordnungen,
      { id: uid(), fahrzeugId, mitarbeiterId, mitarbeiterName: mitarbeiterName || null,
        von: vonIso, bis: bisIso, ...(clean(grund) ? { grund: clean(grund) } : {}),
        ...(ruf ? { clientRequestId: ruf } : {}), ...herkunftFelder(akteur) });
    // AUDIT 06.08 (JOSAN-P1-037) — `alterMaId` était passé à `null` EN DUR.
    // `zuordnen` (l. 173), lui, passe bien `f.mitarbeiterId`. Le conducteur
    // précédent n'était donc jamais prévenu quand l'affectation se faisait PAR
    // PÉRIODE — c'est-à-dire par le mécanisme que le §126 réclame justement
    // (« le zuordnung des voiture doit etre fait ds une perode precise
    // parceque les conducteurs de voitures changent rapidement »).
    // Le commentaire de `meldeZuordnung` dit pourquoi cela compte : « sinon il
    // reste comptable d'un véhicule qu'il a rendu ».
    // Seule une période OUVERTE déplace le conducteur courant (voir plus bas) :
    // une période bornée est de l'historique, elle ne retire la voiture à
    // personne — on ne prévient donc que dans le premier cas.
    // Nur eine OFFENE Periode (bis leer) verschiebt den aktuellen Fahrer.
    const fahrzeuge = bisIso ? S.fahrzeuge
      : S.fahrzeuge.map((x) => x.id === fahrzeugId ? { ...x, mitarbeiterId: mitarbeiterId || null } : x);
    await sSet(FUHRPARK_KEY, { ...S, fahrzeuge, zuordnungen });
    // BUGS-947 S138-4 — LA CLOCHE SONNE APRES L ECRITURE. Elle partait AVANT
    // `sSet` : si l ecriture echouait, deux hommes avaient deja appris un
    // changement de conducteur qui n avait pas eu lieu — l un croyait avoir
    // rendu la voiture, l autre l attendait. Un avis ne precede jamais le fait
    // qu il annonce.
    await meldeZuordnung({ fahrzeug: f, mitarbeiterId,
      alterMaId: bisIso ? null : (f.mitarbeiterId || null),
      akteur, von: vonIso, bis: bisIso });
    // 03.09.2026 — dette des écritures muettes (n°158). Le §126 veut la
    // Zuordnung PAR PÉRIODE ; c'est elle qui dit qui roulait le jour d'une
    // amende ou d'un sinistre. Le motif (`grund`, exigé au chevauchement,
    // dossier R12 §IV) part avec, sinon le refus de l'autre reste sans raison.
    await spure({ aktion: "zuordnung_periode_gespeichert", ref: fahrzeugId, akteur: akteur || null,
      vorher: f.mitarbeiterId || null, nachher: mitarbeiterId || null,
      grund: clean(grund) || null,
      details: { kennzeichen: f.kennzeichen || null, mitarbeiterId: mitarbeiterId || null,
        mitarbeiterName: mitarbeiterName || null, von: vonIso, bis: bisIso,
        laufend: !bisIso } });
    return { fahrzeugId, mitarbeiterId: mitarbeiterId || null };
  },

  /** Édition des bornes d'une période historisée (von et/ou bis). Si la période
   *  éditée est la période ouverte du véhicule et qu'on lui donne un bis, le
   *  véhicule n'a plus de conducteur courant (mitarbeiterId → null). */
  async zuordnungPeriodeBearbeiten({ id, von, bis, rolle = null, schreibRechte = null }) {
    // ============================================================
    //  05.09.2026 · S45, CONFIRMATION KONF2 — LA PORTE D'ALLER ÉTAIT FERMÉE,
    //  CELLE DU RETOUR OUVERTE. La vague du matin a posé `fuhrparkRechtFehler`
    //  sur QUATRE portes (`speichern`, `zuordnen`, `zuordnungPeriodeSpeichern`,
    //  `fuehrerscheinSetzen`) et n'a pas suivi sur les DEUX qui défont le même
    //  fait : celle-ci, qui RÉÉCRIT qui roulait du … au … — et qui libère même
    //  le conducteur courant dès qu'on pose un `bis` sur la période ouverte —
    //  et `zuordnungPeriodeLoeschen`, qui l'EFFACE. Poser la preuve du §126
    //  demandait le droit ; la réécrire n'en demandait aucun. L'écran, lui,
    //  cachait déjà les boutons ✎ / 🗑 sous son `<fieldset disabled>` : la
    //  porte écran était fermée et la porte RÉSEAU grande ouverte — n°403 mot
    //  pour mot, sur la cellule « Rollen & droits » de S45, dont la valeur
    //  attendue est « bouton absent + refus SERVEUR ».
    //  Même modèle que les quatre autres : LE DOUTE NE REFUSE JAMAIS (un appel
    //  sans rôle passe comme avant) ; ce qui est refusé, c'est un rôle NOMMÉ à
    //  qui la maison a retiré le domaine `fuhrpark`.
    // ============================================================
    const rfB = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rfB) throw new Error(rfB);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const alt = (S.zuordnungen || []).find((z) => z.id === id);
    if (!alt) throw new Error("Periode nicht gefunden");
    const vonIso = von ? new Date(von).toISOString() : alt.von;
    const bisIso = bis ? new Date(bis).toISOString() : (bis === "" ? null : alt.bis);
    // 02.09.2026, agents : déplacer une borne ne doit pas non plus poser deux
    // Zuordnungen sur le même créneau — `id` exclut la période éditée d'elle-même.
    const fehler = zuordnungPeriodeFehler({ mitarbeiterId: alt.mitarbeiterId, von: vonIso, bis: bisIso,
      fahrzeugId: alt.fahrzeugId, id, zuordnungen: S.zuordnungen });
    if (fehler) throw new Error(fehler); if (alt.bis && !bisIso && alt.mitarbeiterId) { const fzR = S.fahrzeuge.find((x) => x.id === alt.fahrzeugId); const tuevR = fzR && fahrzeugNutzungssperre(fzR); if (tuevR) throw new Error(tuevR); }   // MOD-FUHRPARK 2 : rouvrir = remettre quelqu'un au volant — la serrure du TÜV (REP.1) vaut ici aussi
    // BA-05 / R-02 (M2.audit-flotte) : déplacer ou prolonger une période ne contourne pas le TÜV —
    // même règle que la création (REP.1, QCM 30.10 : le TÜV vaut sur TOUTE la période, début et fin).
    // Seul l'ALLONGEMENT est jugé : clore ou raccourcir une période (rendre la voiture) passe toujours ;
    // la réouverture d'une période close (`bis` retiré) a déjà sa garde, juste au-dessus.
    const fzB = alt.mitarbeiterId ? S.fahrzeuge.find((x) => x.id === alt.fahrzeugId) : null;
    if (fzB) {
      const vonFrueher = vonIso && alt.von && Date.parse(vonIso) < Date.parse(alt.von);
      const bisSpaeter = bisIso && alt.bis && Date.parse(bisIso) > Date.parse(alt.bis);
      const tuevB = (vonFrueher && fahrzeugNutzungssperre(fzB, new Date(vonIso))) || (bisSpaeter && fahrzeugNutzungssperre(fzB, new Date(bisIso)));
      if (tuevB) throw new Error(tuevB);
    }
    // n°408 : déplacer ou prolonger une période ne contourne pas le permis.
    if (alt.mitarbeiterId) {
      const txt = fuehrerscheinSperrTextFuerZeitraum((await fuehrerscheineLesen(S))[alt.mitarbeiterId], alt.mitarbeiterName, vonIso, bisIso);
      if (txt) throw new Error(txt);
    }
    const zuordnungen = periodeBearbeiten(S.zuordnungen, id, { von: vonIso, bis: bisIso });
    // Une période ouverte à laquelle on ajoute un bis libère le conducteur courant.
    let fahrzeuge = S.fahrzeuge;
    if (!alt.bis && bisIso)
      fahrzeuge = S.fahrzeuge.map((x) => x.id === alt.fahrzeugId && x.mitarbeiterId === alt.mitarbeiterId ? { ...x, mitarbeiterId: null } : x); else if (alt.bis && !bisIso && alt.mitarbeiterId) fahrzeuge = S.fahrzeuge.map((x) => x.id === alt.fahrzeugId && !x.mitarbeiterId ? { ...x, mitarbeiterId: alt.mitarbeiterId } : x);   // MOD-FUHRPARK 2 (11.11.2026) : une période ROUVERTE rend son conducteur courant — le miroir restait vide (« niemand zugeordnet » à côté d'une période « aktiv »)
    await sSet(FUHRPARK_KEY, { ...S, fahrzeuge, zuordnungen });
    // 03.09.2026 — dette des écritures muettes (n°158) : déplacer une borne
    // RÉÉCRIT le passé du véhicule (qui roulait du … au …). Les deux bornes
    // sont nommées avant/après, sinon la correction est indiscernable d'un fait.
    await spure({ aktion: "zuordnung_periode_bearbeitet", ref: id,
      vorher: `${alt.von || "—"} → ${alt.bis || "laufend"}`,
      nachher: `${vonIso || "—"} → ${bisIso || "laufend"}`,
      details: { fahrzeugId: alt.fahrzeugId || null, mitarbeiterId: alt.mitarbeiterId || null,
        mitarbeiterName: alt.mitarbeiterName || null,
        beendet: !alt.bis && !!bisIso } });
    return { id };
  },

  /** Suppression d'une période de l'historique. Si c'était la période ouverte,
   *  le véhicule perd son conducteur courant (mitarbeiterId → null). */
  async zuordnungPeriodeLoeschen({ id, rolle = null, schreibRechte = null, grund = "" }) {
    // 17.09.2026 (Gate Sweep ⑤) — ce geste DETRUIT la preuve de qui a conduit
    // cette voiture pendant cette periode (S45) : il dit pourquoi.
    // 05.09.2026 · S45, KONF2 — la moitié la plus grave de l'asymétrie ci-dessus.
    // Ce geste DÉTRUIT la preuve : l'écran lui fait taper une confirmation qui
    // dit elle-même « Damit verschwindet der Nachweis, wer dieses Fahrzeug in
    // diesem Zeitraum gefahren hat » et « Dieser Schritt ist unwiderruflich ».
    // Il partait pourtant sans qu'aucune porte ne regarde le rôle. Le droit se
    // demande désormais AVANT le magasin, comme pour la Zuordnung qui l'a créée.
    const rfL = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rfL) throw new Error(rfL);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    // 17.09.2026 (Gate Sweep (5)) — ce geste DETRUIT la preuve de qui a conduit
    // cette voiture pendant cette periode (S45) : il dit pourquoi.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const alt = (S.zuordnungen || []).find((z) => z.id === id);
    const zuordnungen = periodeLoeschen(S.zuordnungen, id);
    let fahrzeuge = S.fahrzeuge;
    if (alt && !alt.bis)
      fahrzeuge = S.fahrzeuge.map((x) => x.id === alt.fahrzeugId && x.mitarbeiterId === alt.mitarbeiterId ? { ...x, mitarbeiterId: null } : x);
    await sSet(FUHRPARK_KEY, { ...S, fahrzeuge, zuordnungen });
    // 03.09.2026 — banc SPUR (A10). Effacer une période, c'est effacer QUI
    // roulait du … au … : sans cette ligne le passé du véhicule s'évapore.
    await spure({ aktion: "zuordnung_periode_geloescht", ref: id,
      vorher: alt ? `${alt.fahrzeugId} → ${alt.mitarbeiterId || "—"}` : null, nachher: null,
      details: alt ? { fahrzeugId: alt.fahrzeugId, mitarbeiterId: alt.mitarbeiterId || null,
        von: alt.von || null, bis: alt.bis || null, warLaufend: !alt.bis } : { unbekannt: true } });
    return { id };
  },

  /** Panneau Einstellungen : Verbrauch Auto & Bus programmables
   *  (cahier §1 — miroir app_config kraftstoff_verbrauch_<typ>_l100). */
  async einstellungenSpeichern({ verbrauchAuto, verbrauchBus, rolle = null, schreibRechte = null, vorher = null }) {
    // K035 : ces deux nombres multiplient TOUS les décomptes de carburant du
    // module kraftstoff (voir la trace plus bas, qui le dit déjà mot pour mot).
    // C'est la porte de cet écran qui déplace le plus d'argent d'un seul clic,
    // et c'était la seule que rien ne gardait — le droit AVANT le magasin.
    const rfE = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rfE) throw new Error(rfE);
    const fehler = einstellungenFehler({ verbrauchAuto, verbrauchBus });
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(FUHRPARK_KEY, null)); if (vorher && gleichzeitigAn()) { const meinsE = { verbrauchAuto, verbrauchBus }; const gz = gleichzeitigeFelder({ felder: ["verbrauchAuto", "verbrauchBus"], vorher, meins: meinsE, aktuell: S.einstellungen || {} }); if (gz.length) throw gleichzeitigFehler(gz, S.einstellungen || {}); if (wertNorm(verbrauchAuto) === wertNorm(vorher.verbrauchAuto)) verbrauchAuto = S.einstellungen?.verbrauchAuto ?? null; if (wertNorm(verbrauchBus) === wertNorm(vorher.verbrauchBus)) verbrauchBus = S.einstellungen?.verbrauchBus ?? null; }   /* fix:fuhrpark_gleichzeitig_1218 : un champ non touché garde la valeur enregistrée ; le même champ changé des deux côtés → la question */
    const einstellungen = {
      ...S.einstellungen,
      verbrauchAuto: verbrauchAuto == null ? null : +verbrauchAuto,
      verbrauchBus: verbrauchBus == null ? null : +verbrauchBus,
    };
    await sSet(FUHRPARK_KEY, { ...S, einstellungen });
    // 03.09.2026 — dette des écritures muettes (n°158) : ces deux nombres
    // multiplient TOUS les décomptes de carburant du module kraftstoff.
    // Changer 12,5 en 9 l/100 km déplace de l'argent sans qu'un clic ne le
    // dise — l'ancien et le nouveau chiffre sont donc au journal.
    // n°90 : un nombre VISIBLE s'écrit à l'allemande — 12,5 et non 12.5.
    // `vorher`/`nachher` sont lus tels quels par l'écran Verlauf.
    const l100 = (v) => (v == null || v === "" ? "—" : String(v).replace(".", ",") + " l");
    await spure({ aktion: "verbrauch_einstellungen_gespeichert", ref: "fuhrpark:einstellungen",
      vorher: `Auto ${l100(S.einstellungen?.verbrauchAuto)} · Bus ${l100(S.einstellungen?.verbrauchBus)}`,
      nachher: `Auto ${l100(einstellungen.verbrauchAuto)} · Bus ${l100(einstellungen.verbrauchBus)}`,
      details: { verbrauchAuto: einstellungen.verbrauchAuto,
        verbrauchBus: einstellungen.verbrauchBus, einheit: "l/100 km" } });
    return einstellungen;
  },

  // ---------- Ereignisse (Panne / Unfall / Wartung / TÜV) — P5 ----------
  /** Ajout / édition d'un Ereignis (type, date, description, coût,
   *  pièce jointe dateiId). Validation via la logic. */
  async ereignisSpeichern(ereignis) {
    // K035 : l'Ereignis PORTE le TÜV. La décision 11 refuse une Kraftstoff-
    // Anfrage sur un véhicule sans TÜV valide ; poser ici un TÜV que personne
    // n'a contrôlé rouvre cette porte-là. `felder` (juste dessous) recopie
    // champ par champ — le droit n'entre pas dans le dossier du véhicule.
    const rfE = fuhrparkRechtFehler(ereignis && ereignis.rolle, ereignis && ereignis.schreibRechte);
    if (rfE) throw new Error(rfE);
    const bgAn = bussgeldAbzugAn();   // T07 : AUS → le contrôle et les champs d'aujourd'hui, tels quels
    const fehler = ereignisFehler(ereignis, { bussgeld: bgAn }) || (bgAn ? bussgeldFehler(ereignis) : null);
    if (fehler) throw new Error(fehler);
    // 17.09.2026 (Gate Sweep (4)) — un evenement porte ses frais : ils tombent
    // dans le mois de sa date, et un mois clos ne les reprend plus. APRES la
    // serrure : une porte qui lit le magasin avant de juger a deja ouvert
    // (K035, la clause qui a rougi la premiere ecriture de cette garde).
    await monatsWache(ereignis && (ereignis.datum || ereignis.ts), "Ereignis speichern");
    const S = norm(await sGet(FUHRPARK_KEY, null));
    // 17.09.2026 (Gate Sweep (7)) — reposer le MEME evenement (meme id, memes
    // champs) n'est pas un second evenement : rien a reecrire, rien a tracer.
    const eVorher = ereignis && ereignis.id
      ? ((S.ereignisse || []).find((x) => x.id === ereignis.id) || null) : null;
    if (eVorher && JSON.stringify({ ...eVorher, ...ereignis }) === JSON.stringify(eVorher)) return eVorher;
    const felder = {
      fahrzeugId: ereignis.fahrzeugId,
      typ: ereignis.typ,
      datum: ereignis.datum,
      beschreibung: clean(ereignis.beschreibung),
      kosten: ereignis.kosten == null || String(ereignis.kosten) === "" ? 0 : +ereignis.kosten,
      dateiId: ereignis.dateiId || null,
      fname: ereignis.fname || null,
    };
    // T07 — l'heure de l'infraction et le conducteur CONFIRMÉ par le bureau
    // (la proposition de `fahrerZurTatzeit` n'est qu'une aide à la saisie).
    // AUS : aucun champ en plus, l'Ereignis s'écrit comme avant.
    if (bgAn && (abzugArtFuerEreignis(ereignis) || abzugArtFuerEreignis(eVorher ? { ...eVorher, ...ereignis, schadenArt: eVorher.schadenArt } : null))) {   // AUDIT 08.12 (B2) : l'Unfall déclaré par le MA garde sa `schadenArt` sur l'Ereignis rangé
      if (ereignis.typ === "bussgeld") felder.uhrzeit = clean(ereignis.uhrzeit) || null;
      if (ereignis.fahrerMaId !== undefined) {
        felder.fahrerMaId = clean(ereignis.fahrerMaId) || null;
        felder.fahrerName = felder.fahrerMaId ? (clean(ereignis.fahrerName) || felder.fahrerMaId) : null;
        felder.fahrerQuelle = felder.fahrerMaId ? (clean(ereignis.fahrerQuelle) || "manuell") : null;
        felder.fahrerBestaetigtVon = felder.fahrerMaId ? (clean(ereignis.wer) || null) : null;
      }
    }
    const alt = ereignis.id && S.ereignisse.find((e) => e.id === ereignis.id);
    // T07 : une retenue proposée fige le conducteur et le montant — on retire d'abord la proposition.
    if (bgAn && alt && alt.abzug && alt.abzug.status === "vorgeschlagen" && abzugSperrt(alt.abzug, await lohnEntscheidungenLesen([alt.abzug.id]))   // AUDIT 08.12 (B1) : un refus du Lohn rouvre l'Ereignis
      && (String(felder.fahrerMaId === undefined ? alt.fahrerMaId : felder.fahrerMaId) !== String(alt.fahrerMaId) || +felder.kosten !== +alt.kosten || felder.typ !== alt.typ))
      throw new Error("Lohnabzug ist vorgeschlagen — zuerst zurückziehen, dann Fahrer, Typ oder Betrag ändern");
    // BUGS-947 S138-6 — ET LE MOIS D OU IL VIENT. La garde ne lisait que la
    // date NEUVE : un evenement et ses frais pouvaient donc etre modifies dans
    // un mois arrete, ou en SORTIR vers un mois ouvert — le mois clos ne
    // disait plus ce qu il avait dit. Les deux bouts se jugent.
    if (alt) await monatsWache(alt.datum || alt.ts, "Ereignis aus diesem Monat ändern");
    // ============================================================
    //  13.09.2026 — UNE PANNE EST UNE PANNE, QUI QUE SOIT CELUI QUI L'ECRIT.
    //
    //  DEUX PORTES creaient un evenement `typ: "panne"`, et UNE SEULE ouvrait
    //  son cycle. `panneMelden` (le panneau du Mitarbeiter) posait
    //  `panneStatus: "gemeldet"` ; celle-ci, par laquelle le Fuhrpark note les
    //  evenements d'un vehicule, recopie ses champs un par un et n'en posait
    //  aucun. Un meme fait se comportait donc differemment selon la main qui
    //  l'avait saisi, sans que rien ne le dise : le Fuhrpark voyait son
    //  evenement enregistre, et le cycle (estimation, atelier, facture a la
    //  Leitung) ne s'ouvrait jamais.
    //
    //  DANS LA VRAIE VIE, le conducteur telephone et le gestionnaire note. Le
    //  Fuhrpark inscrit deja des evenements de vehicule AVEC leur montant :
    //  ce n'est pas un pouvoir neuf, c'est la fin d'une incoherence.
    //
    //  ON N'ECRASE JAMAIS UN CYCLE EN COURS : seul un evenement NEUF, ou un
    //  ancien qui n'en portait aucun, recoit « gemeldet ». Corriger la
    //  description d'une panne deja estimee ne la ramene pas au depart.
    // ============================================================
    const oeffnetZyklus = String(ereignis.typ || "") === "panne" && !(alt && alt.panneStatus);
    const zyklus = oeffnetZyklus
      ? { panneStatus: "gemeldet",
        meldungVon: clean(ereignis.meldungVon) || clean(ereignis.wer) || null,
        meldungMaId: ereignis.meldungMaId || null }
      : {};
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE
    // ENVOI N'EST PAS DEUX EVENEMENTS DE VEHICULE. La garde du dessus est armee par l'id : elle
    // tient sur une MODIFICATION rejouee et reste inerte sur une CREATION, le
    // seul chemin qu'un double clic emprunte. Mesure du banc rouge : deux declarations d'une panne a 450 EUR posaient 2 evenements, 900 EUR, au recap du vehicule.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison : `todoSpeichern` et
    // `berichtSpeichern`) : une clef deja vue rend l'ecriture deja faite, sans
    // erreur rendue a l'appelant et sans second effet. Le premier fait foi.
    const clientRequestId = !ereignis.id ? (clean(ereignis.clientRequestId) || null) : null;
    const gleicherRuf = clientRequestId
      && S.ereignisse.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf;
    const neu = alt
      ? { ...alt, ...felder, ...zyklus }
      : { id: ereignis.id || uid(), ...felder, ...zyklus, clientRequestId, createdAt: new Date().toISOString() };
    await sSet(FUHRPARK_KEY, {
      ...S,
      ereignisse: alt ? S.ereignisse.map((e) => e.id === neu.id ? neu : e) : [...S.ereignisse, neu],
    });
    // 03.09.2026 — dette des écritures muettes (n°158) + Q7 (une décision
    // d'argent se trace AVEC son montant) : un Unfall à 1 200 € s'inscrivait
    // dans le dossier du véhicule sans une ligne au Verlauf, et le coût
    // pouvait être révisé après coup sans que l'ancien chiffre survive.
    await spure({ aktion: alt ? "fahrzeug_ereignis_geaendert" : "fahrzeug_ereignis_angelegt",
      ref: neu.id,
      vorher: alt ? `${alt.typ || "—"} · ${euro(alt.kosten)}` : null,
      nachher: `${neu.typ} · ${euro(neu.kosten)}`,
      dateien: neu.dateiId ? [neu.dateiId] : undefined,
      details: { fahrzeugId: neu.fahrzeugId, typ: neu.typ, datum: neu.datum,
        kosten: euro(neu.kosten), beschreibung: neu.beschreibung || null } });
    return neu;
  },

  async ereignisLoeschen(a) {
    const { id, rolle, schreibRechte } = idUndRecht(a); // K035
    const rfE = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rfE) throw new Error(rfE);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    // 17.09.2026 (Gate Sweep ⑤/⑦/④) — un evenement porte des frais : son
    // retrait dit pourquoi, ne se rejoue pas, et ne touche pas un mois clos.
    if (!clean(a && a.grund)) throw new Error("Grund ist Pflicht");
    // 03.09.2026 — banc SPUR (A10) : on relit l'événement AVANT de l'effacer,
    // sinon la trace n'aurait qu'un id à montrer (n°129, la suppression nomme).
    const alt = (S.ereignisse || []).find((e) => e.id === id) || null;
    if (!alt) return { id, schon: true };
    if (alt.abzug && alt.abzug.status === "vorgeschlagen" && bussgeldAbzugAn() && abzugSperrt(alt.abzug, await lohnEntscheidungenLesen([alt.abzug.id])))   // T07 : la proposition au Lohn ne disparaît pas avec l'Ereignis · AUDIT 08.12 (B1) : refusée par le Lohn, elle ne retient plus rien
      throw new Error("Lohnabzug ist vorgeschlagen — zuerst zurückziehen");
    await monatsWache(alt.datum || alt.ts, "Ereignis loeschen");
    await sSet(FUHRPARK_KEY, { ...S, ereignisse: S.ereignisse.filter((e) => e.id !== id) });
    await spure({ aktion: "fahrzeug_ereignis_geloescht", ref: id,
      // 18.10.2026 · train 4 — le motif exigé (l.669) traverse jusqu'à la ligne.
      grund: clean(a.grund),
      vorher: alt ? (alt.art || alt.typ || alt.titel || null) : null, nachher: null,
      details: alt ? { fahrzeugId: alt.fahrzeugId || null, art: alt.art || alt.typ || null,
        datum: alt.datum || alt.ts || null, notiz: alt.beschreibung || alt.notiz || alt.text || null } /* 03.09 : l evenement s ecrit `beschreibung` */ : { unbekannt: true } });
    return { id };
  },

  // ---------- Kfz-Kosten (Steuer/Versicherung/Leasing/Reparatur) — P5 ----------
  //  Ledger propre au Fuhrpark ; remonte au Statistiker (P7) et est
  //  visible pour la Verwaltung (Wortlaut : « → remontent Statistiker/
  //  Verwaltung »). Chaque position peut être rattachée à un véhicule.
  async kfzKostenSpeichern(k) {
    // K035 : ce ledger remonte au Statistiker et à la Verwaltung — une ligne
    // d'argent posée ici entre dans les chiffres de la maison. `felder`
    // recopie champ par champ ; le droit n'entre pas dans le ledger.
    const rfK = fuhrparkRechtFehler(k && k.rolle, k && k.schreibRechte);
    if (rfK) throw new Error(rfK);
    const fehler = kfzKostenFehler(k);
    if (fehler) throw new Error(fehler);
    // 17.09.2026 (Gate Sweep (4)) — une ligne d'argent tombe dans le mois de sa
    // date : un mois clos n'en recoit plus. APRES la serrure du droit (K035) :
    // une porte qui lit le magasin avant de juger a deja ouvert.
    await monatsWache(k && k.datum, "Kfz-Kosten erfassen");
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const felder = {
      art: k.art,
      fahrzeugId: k.fahrzeugId || null,
      bezeichnung: clean(k.bezeichnung) || null,
      betrag: +k.betrag,
      datum: k.datum || isoDay(new Date()),
      ereignisId: k.ereignisId || null,
    };
    // 06.11.2026 · LAUF 4, F1-1 (audit-kosten) — LE LIEN AU CONTRAT TRAVERSE.
    // `statistik/hooks.js#kostenAusFuhrpark` ne compte pas une police deja
    // payee au ledger (`bereitsGebucht` lit `kfzKosten[].versicherungId`) ;
    // `felder` jetait ce lien, et 600 € de prime devenaient 1 200 €. Le lien
    // n'est garde que s'il designe une police REELLE du MEME vehicule : un id
    // faux ferait taire un vrai contrat (la faute inverse, un chiffre trop bas).
    const vId = clean(k.versicherungId) || null;
    const vOk = vId && (S.versicherungen || []).some((v) => v && v.id === vId
      && (v.fahrzeugId || null) === felder.fahrzeugId);
    if (vOk) felder.versicherungId = vId; if (auditFix1208An() && felder.ereignisId && !(S.ereignisse || []).some((e) => e && e.id === felder.ereignisId && (e.fahrzeugId || null) === felder.fahrzeugId)) felder.ereignisId = null;   // AUDIT gros-1 n°1 (clé fuhrpark:audit_fix_1208) : le lien à l'Ereignis, même règle — gardé seulement s'il désigne un Ereignis RÉEL du MÊME véhicule (sinon le coût de B « absorbait » la Panne de A, et le coût de A ne comptait plus)
    const alt = k.id && S.kfzKosten.find((x) => x.id === k.id);
    // BUGS-947 S138-6 — ET LE MOIS D OU ELLE VIENT. Meme reproche que pour
    // l Ereignis : une ligne d argent d un mois arrete se laissait corriger,
    // ou deplacer hors de lui.
    if (alt) await monatsWache(alt.datum, "Kfz-Kosten aus diesem Monat ändern");
    // 17.09.2026 (Gate Sweep (7)) — la meme ligne de cout, reposee telle
    // quelle, n'est pas un second cout : ni ecriture, ni ligne de Verlauf.
    if (alt && JSON.stringify({ ...alt, ...felder }) === JSON.stringify(alt)) return alt;
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE
    // ENVOI N'EST PAS DEUX COUTS, ET LA GARDE DU DESSUS NE POUVAIT PAS LE DIRE.
    // Elle est armee par l'id : elle tient sur une MODIFICATION rejouee et reste
    // inerte sur une CREATION, le seul chemin qu'un double clic emprunte. Mesure
    // du banc rouge : deux envois de la meme reparation de 300 EUR posaient
    // 2 lignes, 600 EUR, dans un ledger qui remonte au Statistiker et a la
    // Verwaltung. L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a
    // chaque envoi (`clientRequestId`, l'idiome de la maison : `todoSpeichern`
    // et `berichtSpeichern`) : une clef deja vue rend la ligne deja ecrite,
    // sans erreur rendue a l'appelant et sans second effet. Le premier fait foi.
    const clientRequestId = !k.id ? (clean(k.clientRequestId) || null) : null;
    const gleicherRuf = clientRequestId
      && S.kfzKosten.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf;
    const neu = alt
      ? { ...alt, ...felder }
      : { id: k.id || uid(), ...felder, clientRequestId, createdAt: new Date().toISOString() };
    await sSet(FUHRPARK_KEY, {
      ...S,
      kfzKosten: alt ? S.kfzKosten.map((x) => x.id === neu.id ? neu : x) : [...S.kfzKosten, neu],
    });
    // 03.09.2026 — dette des écritures muettes (n°158) + Q7 : ce ledger
    // remonte au Statistiker et à la Verwaltung. `kfzKostenLoeschen` traçait
    // déjà (banc SPUR A10) ; la SAISIE, elle, restait muette — on pouvait donc
    // lire la disparition d'un montant sans jamais lire son arrivée.
    await spure({ aktion: alt ? "kfz_kosten_geaendert" : "kfz_kosten_erfasst", ref: neu.id,
      vorher: alt ? `${alt.art || "—"} · ${euro(alt.betrag)}` : null,
      nachher: `${neu.art} · ${euro(neu.betrag)}`,
      details: { fahrzeugId: neu.fahrzeugId, art: neu.art, betrag: euro(neu.betrag),
        datum: neu.datum, bezeichnung: neu.bezeichnung || null } });
    return neu;
  },

  async kfzKostenLoeschen(a) {
    const { id, rolle, schreibRechte } = idUndRecht(a); // K035
    const rfK = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rfK) throw new Error(rfK);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    if (!clean(a && a.grund)) throw new Error("Grund ist Pflicht");
    // 03.09.2026 — banc SPUR (A10) : une ligne de coût qui disparaît change le
    // récap du véhicule. Le montant effacé est nommé, jamais recalculé après coup.
    const alt = (S.kfzKosten || []).find((x) => x.id === id) || null;
    if (!alt) return { id, schon: true };
    await monatsWache(alt.datum, "Kfz-Kosten loeschen");
    await sSet(FUHRPARK_KEY, { ...S, kfzKosten: S.kfzKosten.filter((x) => x.id !== id), papierkorb: mitKorb(S, "kosten", alt, a) });
    await spure({ aktion: "kfz_kosten_geloescht", ref: id,
      // 18.10.2026 · train 4 — le motif exigé (l.754) traverse jusqu'à la ligne.
      grund: clean(a.grund),
      // `kfzKostenSpeichern` écrit `bezeichnung`, jamais `titel` : le seul
      // libellé lisible par un homme manquait des deux côtés de la ligne, et
      // « VT2609-BE-FP4 Loeschprobe » se relisait « sonstiges ». Même forme
      // que `kfz_kosten_erfasst`, pour que les deux lignes se comparent.
      vorher: alt ? `${alt.art || "—"} · ${euro(alt.betrag)}${alt.bezeichnung ? ` · ${alt.bezeichnung}` : ""}` : null,
      nachher: null,
      details: alt ? { fahrzeugId: alt.fahrzeugId || null, art: alt.art || null,
        bezeichnung: alt.bezeichnung || alt.titel || null,
        betrag: alt.betrag ?? null, datum: alt.datum || null } : { unbekannt: true } });
    return { id };
  },

  async versicherungSpeichern(v) {
    // K035 : la couverture d'un véhicule et sa prime. `felder` recopie champ
    // par champ ; le droit n'entre pas dans la police.
    // BUGS-947 S138-7 : le droit passe DEVANT la garde du mois, comme chez
    // `ereignisSpeichern` et `kfzKostenSpeichern`. Dans l autre ordre, un
    // appelant sans droit apprenait d abord qu un mois est ferme — une
    // information de la maison rendue a qui n a rien a y ecrire. Rien n etait
    // ecrit pour autant : seul le mot du refus etait le mauvais.
    const rfV = fuhrparkRechtFehler(v && v.rolle, v && v.schreibRechte);
    if (rfV) throw new Error(rfV);
    // La prime court sur une periode : c'est son DEBUT qui la range dans un
    // mois, comme la Statistik la lit.
    await monatsWache(v && (v.von || v.datum), "Versicherung speichern");
    const S = norm(await sGet(FUHRPARK_KEY, null));
    if (!v.fahrzeugId || !S.fahrzeuge.some((f)=>f.id===v.fahrzeugId)) throw new Error("Fahrzeug wählen");
    if (!clean(v.versicherungsnummer)) throw new Error("Versicherungsnummer ist Pflicht"); if (v.von && v.bis && String(v.bis).slice(0, 10) < String(v.von).slice(0, 10)) throw new Error("Bis muss nach Von liegen");   // P039-2
    // BA-05 / R-06 (M2.audit-flotte) : la porte juge la prime comme `kfzKostenFehler` juge un Betrag —
    // vide = 0 (comme avant), illisible ou négative = refus (l'écran la gardait, l'API non).
    for (const [feld, wort] of [["beitrag", "Beitrag"], ["beitragBisJanuar", "Beitrag bis Januar"]]) {
      const roh = v[feld];
      if (roh != null && String(roh).trim() !== "" && !(Number(roh) >= 0)) throw new Error(`${wort} darf nicht negativ oder unlesbar sein`);
    }
    const felder={fahrzeugId:v.fahrzeugId,kennzeichen:clean(v.kennzeichen)||null,
      versicherungsnummer:clean(v.versicherungsnummer),von:v.von||null,bis:v.bis||null,
      beitrag:Number(v.beitrag)||0,status:clean(v.status)||"aktiv",beitragBisJanuar:Number(v.beitragBisJanuar)||0,
      statusBisJanuar:clean(v.statusBisJanuar)||null,quelle:clean(v.quelle)||"App"};
    // 15.10.2026 · D-IDEM, forme (a) tranchee par Proprietaire le 14.10.2026 — UNE
    //  POLICE ENVOYEE DEUX FOIS EST UNE SEULE POLICE.
    //
    //  CE QUE CA COUTAIT, ET C'EST DE L'ARGENT : `beitrag` est la PRIME, et la
    //  Statistik la lit par le mois ou la periode commence. Un double clic
    //  posait DEUX contrats sur la meme voiture avec la meme prime — mesure :
    //  960 € pour une police de 480 € (banc `didem-21`).
    //
    //  LA CAUSE EST CELLE DES DOUZE PREMIERES PORTES DE CE LOT, mot pour mot :
    //  la ligne `alt` ci-dessous protege une MODIFICATION rejouee et reste
    //  INERTE sur une CREATION, qui n'a pas encore d'id. La regle de la maison
    //  est juste ; c'est son ARMEMENT qui manquait au chemin de la creation,
    //  et la clause ② du banc le prouve (avec un `id`, rien ne double).
    //
    //  POURQUOI PAS UNE GARDE DE CONTENU : un vehicule change d'assureur, et
    //  deux contrats se suivent sur la meme voiture — c'est le cas NORMAL
    //  (`von`/`bis`), et cette porte porte meme DEUX periodes a la fois
    //  (`beitragBisJanuar`). Refuser sur le contenu perdrait un contrat REEL.
    //
    //  CETTE PORTE N'ETAIT ACCUSEE PAR PERSONNE : elle n'est pas dans
    //  `BEFUNDE-M4-PART-D-APP.jsonl`. Elle sort d'un balayage de la famille
    //  « un chiffre double par un rejeu » sur les 513 portes ecrivantes du
    //  Gate Sweep. La famille n'etait pas fermee.
    const ruf=clean(v.clientRequestId)||null;
    if(ruf&&!v.id){
      const gleicherRuf=(S.versicherungen||[]).find((x)=>x&&x.clientRequestId===ruf);
      if(gleicherRuf) return gleicherRuf;          // ni erreur, ni second effet
    }
    const alt=v.id&&(S.versicherungen||[]).find((x)=>x.id===v.id);
    // 06.11.2026 · LAUF 4, F1-3 (audit-kosten, tranche S59) — ET LE MOIS D'OU
    // ELLE VIENT, comme l'Ereignis et la Kfz-Kosten (BUGS-947 S138-6). La
    // garde du dessus ne lisait que le NOUVEAU `von` : une police de janvier
    // clos, deplacee en novembre, emportait sa part de janvier.
    if(alt) await monatsWache(alt.von||alt.datum,"Versicherung aus diesem Monat ändern");
    const neu=alt?{...alt,...felder}:{id:v.id||uid(),...felder,clientRequestId:ruf,createdAt:new Date().toISOString()};
    await sSet(FUHRPARK_KEY,{...S,versicherungen:alt?(S.versicherungen||[]).map((x)=>x.id===neu.id?neu:x):[...(S.versicherungen||[]),neu]});
    // 03.09.2026 — dette des écritures muettes (n°158) + Q7 : la couverture
    // d'un véhicule et sa prime. `versicherungLoeschen` traçait déjà (A10) ;
    // sans celle-ci, on lisait qu'une police avait disparu sans jamais lire
    // qu'elle avait existé, ni à quel montant.
    await spure({ aktion: alt ? "versicherung_geaendert" : "versicherung_angelegt", ref: neu.id,
      vorher: alt ? `${alt.versicherungsnummer || "—"} · ${euro(alt.beitrag)} · ${alt.status || "—"}` : null,
      nachher: `${neu.versicherungsnummer} · ${euro(neu.beitrag)} · ${neu.status}`,
      details: { fahrzeugId: neu.fahrzeugId, kennzeichen: neu.kennzeichen || null,
        versicherungsnummer: neu.versicherungsnummer, beitrag: euro(neu.beitrag),
        von: neu.von, bis: neu.bis, status: neu.status } });
    return neu;
  },

  // n390 (28.08) — DAS AUTO GING, DIE PAPIERE BLIEBEN. La cascade filtrait
  // zuordnungen/ereignisse/kfzKosten/versicherungen et oubliait les DEUX
  // collections qui portent elles aussi un fahrzeugId reel : le
  // Fahrzeugpostfach (dokumente) et les protocoles Ubergabe/Rucknahme.
  // Un vehicule supprime laissait donc ses papiers dans state:fuhrpark,
  // rattaches a un fahrzeugId que plus aucune voiture ne portait.
  // fahrzeugAnfragen n'est PAS concerne : une Anfrage est la demande d'un
  // Mitarbeiter ({id, maId, maName, grund, status}), sans fahrzeugId.
  // 02.09.2026, agents — DEUX defauts sur ce meme geste.
  //  · « loeschen emporte le vehicule et six collections liees sans une ligne
  //    au Verlauf » : doctrine n°158, une ecriture sans logEreignis est une
  //    faute — sur les vingt methodes ecrivantes d'ici, deux seulement
  //    tracaient. La clause du n°129 (« la suppression NOMME son objet »,
  //    details.geloescht) n'avait rien a lire : un vehicule, son assurance,
  //    son TUEV et un constat a 1200 EUR partaient sans qui, quand ni quoi.
  //  · « Supprimer deux fois le meme vehicule reussit deux fois, en silence » :
  //    rien ne distinguait « supprime » de « n'existait deja plus », et l'etat
  //    etait reecrit pour rien (la version CAS montait sans geste humain,
  //    loi du n°307). Un id inconnu ne touche donc plus la cle et le DIT
  //    (geloescht:false) — sans lever, l'appelant reste protege.
  // 06.09.2026 · S45, SECONDE CONFIRMATION KONF2 — LA TROISIEME PORTE DU
  //  RETOUR, ET LA PLUS GRANDE. Le matin a ferme QUATRE portes sur le droit
  //  `fuhrpark` (`speichern`, `zuordnen`, `zuordnungPeriodeSpeichern`,
  //  `fuehrerscheinSetzen`) ; le soir en a ferme DEUX de plus, celles qui
  //  defont la preuve du §126 une periode a la fois
  //  (`zuordnungPeriodeBearbeiten`, `zuordnungPeriodeLoeschen`). CELLE-CI
  //  defait la MEME preuve d'un seul geste et EN ENTIER : la ligne du magasin
  //  ci-dessous jette `zuordnungen.filter((z) => z.fahrzeugId !== id)` —
  //  TOUTES les periodes de ce vehicule, pas une — plus ses evenements, ses
  //  couts, ses assurances, ses documents et ses proces-verbaux. Un role a qui
  //  la maison venait de retirer `fuhrpark` ne pouvait plus effacer UNE
  //  periode et pouvait encore effacer LA VOITURE avec tout ce qui pendait
  //  dessous. L'ecran cachait deja le bouton sous son `<fieldset disabled>` :
  //  porte ecran fermee, porte RESEAU grande ouverte — n°403 mot pour mot, sur
  //  la cellule « Rollen & droits » de S45, dont la valeur attendue est
  //  « bouton absent + refus SERVEUR ».
  //  MEME MODELE QUE LES SIX AUTRES : LE DOUTE NE REFUSE JAMAIS — un appel
  //  sans role passe comme avant (les deux appelants positionnels du depot,
  //  la cascade `SaatPanel` et les bancs, ne changent pas d'un cran) ; ce qui
  //  est refuse, c'est un role NOMME a qui `fuhrpark` a ete retire. Le droit
  //  arrive en TROISIEME argument, comme `protokollWiderrufen` le fait deja
  //  ici meme, et la garde se demande AVANT le magasin.
  async loeschen(id, akteur, { rolle = null, schreibRechte = null, grund = "" } = {}) {
    const rfD = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rfD) throw new Error(rfD);
    // 17.09.2026 (Gate Sweep (5)) — CE RETRAIT EMPORTE TOUT CE QUI PEND SOUS
    // LA VOITURE : periodes, evenements, couts, assurances, documents et
    // proces-verbaux (`fahrzeugKaskadeUmfang`, juste dessous). L'ecran annonce
    // deja l'emport ; la porte demande maintenant POURQUOI, et le journal le
    // garde. Le motif voyage dans le meme objet que le droit (hooks.js:51).
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S=norm(await sGet(FUHRPARK_KEY,null));
    const fz = S.fahrzeuge.find((f) => f.id === id);
    if (!fz) return { id, geloescht: false };
    // 05.09.2026, S46 — le decompte n'est plus recopie ici : la BOITE de
    // confirmation annonce l'emport AVANT le geste (n°145) et la trace le
    // repete APRES (n°129/n°390). Les deux lisent la meme fonction pure,
    // ils ne peuvent donc plus se contredire.
    const geloescht = { kennzeichen: fz.kennzeichen || null, fahrzeuge: 1,
      ...fahrzeugKaskadeUmfang(S, id) };
    // 05.09.2026 · S46 — LES DEMANDES QUI NOMMAIENT CETTE VOITURE-LÀ. Elles ne
    // partent PAS à la corbeille avec les papiers : une demande est un cri
    // d'homme, et la doctrine n°168/n°430 — que ce dépôt cite quinze lignes
    // plus bas — dit qu'on ne l'efface pas, qu'on le FERME et qu'on le NOMME.
    // Le scénario S46 l'écrit d'ailleurs lui-même pour l'autre demande de la
    // même journée : « fermées avec motif, PAS effacées ». La ligne reste
    // lisible, son lien mort est coupé (aucun orphelin), et son auteur apprend
    // pourquoi elle se ferme au lieu d'attendre une réponse à jamais.
    const zuSchliessen = offeneFahrzeugAnfragen(S, id);
    const jetztIso = new Date().toISOString();
    const geschlossen = new Set(zuSchliessen.map((a) => a.id));
    await sSet(FUHRPARK_KEY,{...S,fahrzeuge:S.fahrzeuge.filter((f)=>f.id!==id),
      // 06.11.2026 · LAUF 4, F1-2 (audit-kosten) — L'ARGENT D'HIER RESTE.
      // La cascade effacait aussi kfzKosten, versicherungen et les Ereignisse
      // chiffres : 1 200 € de janvier (mois clos) quittaient la Statistik
      // avec la voiture vendue en novembre. Ces lignes restent ou elles sont
      // (`fahrzeugKostenBleibt`), la fiche part dans `fahrzeugeArchiv` pour
      // que le Kennzeichen se lise encore. On archive, on n'efface pas.
      fahrzeugeArchiv:[...(S.fahrzeugeArchiv||[]),{...fz,archiviertAm:jetztIso,
        archiviertVon:(typeof akteur==="string"?akteur:"")||null,archivGrund:clean(grund)}],
      zuordnungen:S.zuordnungen.filter((z)=>z.fahrzeugId!==id),
      ereignisse:S.ereignisse.filter((e)=>e.fahrzeugId!==id||fahrzeugKostenBleibt("ereignisse",e)),
      kfzKosten:S.kfzKosten,versicherungen:S.versicherungen||[],
      dokumente:(S.dokumente||[]).filter((d)=>d.fahrzeugId!==id),
      protokolle:(S.protokolle||[]).filter((p)=>p.fahrzeugId!==id),papierkorb:mitKorb(S,"fahrzeug",fz,{akteur:typeof akteur==="string"?akteur:"",rolle,grund},jetztIso),
      fahrzeugAnfragen:(S.fahrzeugAnfragen||[]).map((a)=>(a && geschlossen.has(a.id)
        ? { ...a, status: "erledigt", antwort: FZ_ANFRAGE_FAHRZEUG_ENTFERNT,
            fahrzeugId: null, kennzeichen: a.kennzeichen || fz.kennzeichen || null,
            erledigtAm: jetztIso }
        : a))});
    for (const a of zuSchliessen) {
      await spure({ aktion: "fahrzeug_anfrage_erledigt", ref: a.id,
        akteur: (typeof akteur === "string" ? akteur : null) || null,
        vorher: a.status || "offen", nachher: "erledigt",
        grund: FZ_ANFRAGE_FAHRZEUG_ENTFERNT,
        details: { maId: a.maId || null, maName: a.maName || null, grund: a.grund || null,
          antwort: FZ_ANFRAGE_FAHRZEUG_ENTFERNT, kennzeichen: fz.kennzeichen || null,
          erledigtAm: jetztIso } });
      if (a.maId) fzAnfrageAntworten(a.id, (antwortId) => fpMelden({ an: "ma:" + a.maId, typ: "fz_anfrage", prioritaet: "normal",
        id: antwortId, titel: "Fahrzeug-Anfrage beantwortet",
        text: `${fz.kennzeichen || "Das Fahrzeug"} — ${FZ_ANFRAGE_FAHRZEUG_ENTFERNT}`,
        ziel: { tab: "profil" } }));
    }
    try {
      const { logEreignis } = await import("../../lib/verlauf.js");
      await logEreignis({ domaene: "fuhrpark", aktion: "fahrzeug_geloescht",
        akteur: (typeof akteur === "string" ? akteur : null) || null, ref: id,
        // 18.10.2026 · train 4 — le motif est Pflicht à la porte (l.888) : il
        // TRAVERSE jusqu'à la ligne, sinon le Verlauf montre une suppression
        // de véhicule sans son pourquoi (mesuré par le banc des 28 jours).
        grund: clean(grund),
        vorher: fz.kennzeichen || null, nachher: null, details: { geloescht } });
    } catch { /* le journal ne bloque jamais la suppression */ }
    return { id, geloescht };
  },

  // 03.09.2026, R12/A10 — LA SECONDE MOITIE DE LA CASCADE : « le conducteur
  // supprime et sa Zuordnung » (DOSSIER R12 §III A10). La premiere moitie —
  // le vehicule supprime et ses papiers — est tenue par `loeschen` (n°390).
  // L'autre ne l'etait PAS : le tick du 02.09 l'avait laissee « a instruire »
  // (INSTRUIT/AGENTEN/R12.md §III.1). Mesure du 03.09 : `verwaltung/
  // repository.js:353 mitarbeiterEntfernt` archive les Dokumente et les
  // Nachweise, et ne connait PAS le Fuhrpark. Un Mitarbeiter retire laissait
  // donc une periode OUVERTE sur une voiture, et cette voiture restait
  // `mitarbeiterId: <un homme qui n'existe plus>` — c'est-a-dire NON
  // DISPONIBLE, au nom de personne, sans que rien ne le dise.
  //
  // DOCTRINE APPLIQUEE, celle du n°168/n°430 : on n'EFFACE pas les faits, on
  // les FERME et on les NOMME. La periode est close a l'instant du retrait
  // avec son motif (l'historique « qui conduisait quand » reste lisible pour
  // les Fahrten et les amendes) ; la voiture redevient libre ; chaque geste
  // laisse sa ligne (n°158). Le Fuehrerschein n'est PAS touche : c'est un
  // document, et `fuehrerscheinBestand` le NOMME deja comme verwaist
  // (invariant IDENTITY, n°333) plutot que de le detruire en silence.
  async mitarbeiterEntfernt(mitarbeiterId, akteur, mitarbeiterName = null) {
    if (!mitarbeiterId) return { perioden: 0, fahrzeuge: 0 };
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const jetzt = new Date().toISOString();
    const offene = (S.zuordnungen || []).filter((z) => z && z.mitarbeiterId === mitarbeiterId && !z.bis);
    const wagen = (S.fahrzeuge || []).filter((f) => f && f.mitarbeiterId === mitarbeiterId);
    if (!offene.length && !wagen.length) return { perioden: 0, fahrzeuge: 0 }; const beiIhm = wagenBeiPerson(S, mitarbeiterId, jetzt);   // A4 23.12 : les voitures encore chez lui
    await sSet(FUHRPARK_KEY, { ...S,
      fahrzeuge: S.fahrzeuge.map((f) => f.mitarbeiterId === mitarbeiterId ? { ...(beiIhm.some((w) => w.fahrzeug === f && !w.zuordnung) ? rueckholSpur(f, mitarbeiterId, mitarbeiterName, jetzt) : f), mitarbeiterId: null } : f),
      zuordnungen: (S.zuordnungen || []).map((z) => (z && z.mitarbeiterId === mitarbeiterId && !z.bis)
        ? { ...z, bis: (!z.von || jetzt >= String(z.von)) ? jetzt : z.von,
            beendetVon: (typeof akteur === "string" ? akteur : "") || "",
            beendetAm: jetzt, beendetGrund: "Mitarbeiter entfernt" }
        : z) });
    for (const f of wagen)
      await spure({ aktion: "fahrzeug_freigegeben", ref: f.id, akteur: akteur || null,
        vorher: mitarbeiterId, nachher: null, grund: "Mitarbeiter entfernt",
        details: { kennzeichen: f.kennzeichen || null, mitarbeiterId } });
    await spure({ aktion: "fahrzeug_zuordnungen_beendet", ref: mitarbeiterId, akteur: akteur || null,
      vorher: String(offene.length), nachher: "0", grund: "Mitarbeiter entfernt",
      details: { mitarbeiterId, perioden: offene.length, fahrzeuge: wagen.length,
        kennzeichen: wagen.map((f) => f.kennzeichen || f.id) } }); const fahrten = beiIhm.length ? await fahrtenGelesen() : null; for (const w of beiIhm) fpMelden(rueckholMeldung({ ...w, maId: mitarbeiterId, name: mitarbeiterName, fahrten }));   // A4 23.12 : le Fuhrpark apprend qu'une voiture et sa clé sont à récupérer
    return { perioden: offene.length, fahrzeuge: wagen.length };
  },

  async versicherungLoeschen(a) {
    const { id, rolle, schreibRechte } = idUndRecht(a); // K035
    const rfV = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rfV) throw new Error(rfV);
    if (!clean(a && a.grund)) throw new Error("Grund ist Pflicht");
    const S=norm(await sGet(FUHRPARK_KEY,null));
    // 03.09.2026 — banc SPUR (A10) : effacer une assurance, c'est laisser une
    // voiture rouler sans couverture au dossier. Qui l'a retirée doit se lire.
    const alt = (S.versicherungen || []).find((x) => x.id === id) || null;
    if (!alt) return { id, schon: true };
    // 06.11.2026 · LAUF 4, F1-3 — une police dont la periode commence dans un
    // mois clos porte une prime deja comptee : elle ne s'efface plus.
    await monatsWache(alt.von || alt.datum, "Versicherung loeschen");
    await sSet(FUHRPARK_KEY,{...S,versicherungen:(S.versicherungen||[]).filter((x)=>x.id!==id),papierkorb:mitKorb(S,"versicherung",alt,a)});
    await spure({ aktion: "versicherung_geloescht", ref: id,
      // 18.10.2026 · train 4 — le motif exigé (l.988) traverse jusqu'à la ligne.
      grund: clean(a.grund),
      // `versicherungSpeichern` écrit `versicherungsnummer`, `von` et `bis` —
      // jamais `gesellschaft`/`nummer`/`gueltigBis`, que seuls d'anciens
      // enregistrements importés portent. La ligne sortait donc vide : on
      // lisait qu'une police avait disparu sans jamais lire LAQUELLE. Les
      // noms d'avant restent en repli pour ces enregistrements-là.
      vorher: alt ? `${alt.versicherungsnummer || alt.gesellschaft || alt.nummer || "—"} · ${euro(alt.beitrag)} · ${alt.status || "—"}` : null,
      nachher: null,
      details: alt ? { fahrzeugId: alt.fahrzeugId || null, kennzeichen: alt.kennzeichen || null,
        versicherungsnummer: alt.versicherungsnummer || alt.nummer || null,
        gesellschaft: alt.gesellschaft || null, beitrag: euro(alt.beitrag),
        von: alt.von || null, bis: alt.bis || alt.gueltigBis || null,
        status: alt.status || null } : { unbekannt: true } });
    return {id};
  },

  // ---------- Wortlaut 23.07 : Führerschein-DB ----------
  async fuehrerscheinSetzen(maId, daten) {
    // S45 (05.09.2026) — le droit AVANT le magasin. Ce champ est le VERROU de
    // tout le module (`zuordnen`, la période et la remise des clés refusent
    // sur lui) : le laisser sans garde, c'était laisser rouvrir les trois
    // portes à qui n'a plus le droit d'en ouvrir aucune. `neu` (juste dessous)
    // recopie champ par champ — le droit n'entre pas dans le dossier.
    const rf = fuhrparkRechtFehler(daten && daten.rolle, daten && daten.schreibRechte);
    if (rf) throw new Error(rf); if (daten && daten.rolle && !hatRecht("sonder.fuehrerschein_pflegen", daten.rolle)) throw new Error(FS_PFLEGE_REFUS);   // W4 → hatRecht('sonder.fuehrerschein_pflegen') — REV-FUHRPARK 12 (P069-02) : posé, comme le serveur (migration 20261028010000) ; sans rôle transmis (démo SaatPanel), comme avant
    if (!maId) throw new Error("Mitarbeiter wählen");
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const alt = (S.fuehrerscheine || {})[maId] || {}; const altSicht = (await fuehrerscheineLesen(S))[maId] || alt;   // 27.10 : le permis vit AU LIEU (Dokumente & Befähigungen) — la garde juge ce qui y est
    // 17.09.2026 (Gate Sweep (7)) — LE MEME PERMIS, REPOSE A L'IDENTIQUE, n'est
    // pas une seconde verification : ni ecriture, ni ligne de Verlauf. La garde
    // vient APRES la serrure — une porte qui lit avant de juger a deja ouvert
    // (S45/K035).
    if (daten && Object.keys(altSicht).length
      && JSON.stringify({ ...altSicht, ...daten, geprueftAm: altSicht.geprueftAm })
        === JSON.stringify(altSicht)) return altSicht;
    const neu = { ...alt, nummer: clean(daten?.nummer) || null, klasse: clean(daten?.klasse) || "B",
      gueltigBis: daten?.gueltigBis || null, geprueftAm: heuteIso(),
      geprueftVon: clean(daten?.geprueftVon) || null,
      privatAuto: !!daten?.privatAuto }; // Wortlaut 23.07 (11) : voiture privée ?
    await fuehrerscheinInsZiel(maId, neu); await sSet(FUHRPARK_KEY, { ...S, fuehrerscheine: { ...(S.fuehrerscheine || {}), [maId]: neu } });   // 27.10 : d'abord AU LIEU (sonder.fuehrerschein_pflegen) ; l'ancienne fiche suit, lisible
    // 03.09.2026 — dette des écritures muettes (n°158). CE champ est le verrou
    // de tout le module : `zuordnen`, la Zuordnung par période et la remise des
    // clés refusent sur lui (décision Proprietaire 07.08, JOSAN-P1-033). Repousser
    // `gueltigBis` d'un an, c'est rouvrir ces trois portes — la date d'avant,
    // celle d'après et QUI a contrôlé le papier doivent rester lisibles.
    await spure({ aktion: "fuehrerschein_gesetzt", ref: maId,
      vorher: alt.gueltigBis || null, nachher: neu.gueltigBis || null,
      details: { mitarbeiterId: maId, klasse: neu.klasse, nummer: neu.nummer || null,
        // 05.09 (S45, Verlauf : « avant/après du n° de permis ») — la ligne
        // portait la date d'avant et celle d'après, mais le NUMÉRO ne se
        // lisait qu'après. Or la correction du 08.09 du scénario est un
        // changement de PAPIER (`F-2211-04` → `F-9033-26`) : sans le numéro
        // d'avant, on ne distingue pas un renouvellement d'une prolongation.
        nummerVorher: alt.nummer || null,
        gueltigBis: neu.gueltigBis || null, geprueftAm: neu.geprueftAm,
        geprueftVon: neu.geprueftVon || null, privatAuto: neu.privatAuto } });
    return neu;
  },

  // ---------- Wortlaut 23.07 (6)+(7) : FAHRZEUGPOSTFACH ----------
  //  Chaque voiture a son Postfach : TOUS ses documents uploadés (Übergabe-
  //  protokoll scanné, Fahrzeugschein, Versicherung, TÜV, Rechnungen …).
  async fahrzeugDokumentAnlegen({ fahrzeugId, art, titel, dateiId, dateiName, wer, maId = null, maName = null,
    rolle = null, schreibRechte = null, clientRequestId = null }) {
    const rfD = fuhrparkRechtFehler(rolle, schreibRechte); // K035
    if (rfD) throw new Error(rfD);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    if (!fahrzeugId || !S.fahrzeuge.some((f) => f.id === fahrzeugId)) throw new Error("Fahrzeug wählen");
    if (!dateiId) throw new Error("Datei ist Pflicht");
    // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE ENVOI N'EST PAS DEUX PIECES AU DOSSIER.
    // Mesure du banc rouge : deux departs du meme depot posaient 2 lignes dans `dokumente`
    // pour UN seul fichier, et le dossier du vehicule montrait la piece deux fois.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison) : une clef deja vue rend
    // l'ecriture deja faite, sans erreur rendue a l'appelant et sans second
    // effet. Le premier envoi fait foi. Deux envois DELIBERES restent deux
    // envois : ils portent deux clefs.
    const ruf = clean(clientRequestId) || null;
    const gleicherRuf = ruf && (S.dokumente || []).find((d) => d && d.clientRequestId === ruf);
    if (gleicherRuf) return gleicherRuf;
    const neu = { id: uid(), fahrzeugId, art: clean(art) || "sonstiges",
      titel: clean(titel) || clean(dateiName) || "Dokument",
      dateiId, dateiName: clean(dateiName) || null, clientRequestId: ruf,
      wer: clean(wer) || null, maId: clean(maId) || null, maName: clean(maName) || null, ts: new Date().toISOString() };
    await sSet(FUHRPARK_KEY, { ...S, dokumente: [...(S.dokumente || []), neu] });
    // 03.09.2026 — dette des écritures muettes (n°158) : `fahrzeugDokument-
    // Loeschen` traçait déjà le retrait d'une pièce (A10) ; son DÉPÔT non. Le
    // journal montrait donc des suppressions de documents dont l'arrivée
    // n'existait nulle part. `dateien` porte l'id du fichier, comme au retrait.
    await spure({ aktion: "fahrzeug_dokument_angelegt", ref: neu.id,   /* F4 (M4 T42, 14.11.2026 ; GS④ AUDIT BEWEIS-BANC-2026-11-28:292) — « Fuhrpark-Manager » EST UN POSTE, PAS UNE PERSONNE. `neu.wer` est la mention du dossier, et les quatre écrans qui ouvrent le Fahrzeugpostfach la posaient en dur ; passée en `akteur`, elle occupait la colonne de la PERSONNE : « aucune entrée au nom de "VT2609 Fuhrpark · Dennis Baum" (vus : Fuhrpark-Manager) » — Dennis Baum avait déposé la pièce, le journal nommait son poste, donc personne. Le n°159 dit où chacun va : la personne dans `akteur`, le reste à côté. Rien n'est perdu — la mention reste sur la fiche et dans `details.wer` (l.1185), et `logEreignis` (verlauf.js:507) met l'acteur de session dès qu'on ne la dicte plus. */
      vorher: null, nachher: neu.titel,
      dateien: neu.dateiId ? [neu.dateiId] : undefined,
      details: { fahrzeugId: neu.fahrzeugId, art: neu.art, titel: neu.titel,
        dateiName: neu.dateiName, wer: neu.wer } });
    { const m = fahrzeugAkteAn() ? papierMaMeldung(neu, { kennzeichen: (S.fahrzeuge.find((f) => f.id === neu.fahrzeugId) || {}).kennzeichen, protokolliertVon: DROLE_LABEL[clean(rolle)] || null }) : null; if (m) fpMelden(m); }   return neu;   // HF 18.11 (AN fuhrpark:fahrzeug_akte) : le Papier-Protokoll prévient la personne nommée sur la pièce, elle seule
  },
  async fahrzeugDokumentLoeschen(a) {
    // K035 : le Fahrzeugpostfach est une PREUVE (TÜV, Fahrzeugschein,
    // Übergabeprotokoll scanné). L'effacer sans droit, c'est effacer la pièce.
    const { id, rolle, schreibRechte } = idUndRecht(a);
    const rfD = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rfD) throw new Error(rfD);
    // 17.09.2026 (Gate Sweep ⑤) — et l'effacer sans MOTIF, c'est effacer la
    // piece sans dire pourquoi : le journal garde le nom, il lui manquait la
    // raison.
    if (!clean(a && a.grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUHRPARK_KEY, null));
    // 03.09.2026 — banc SPUR (A10) : une pièce du Fahrzeugpostfach (TÜV,
    // Fahrzeugschein, Übergabeprotokoll scanné) part avec son nom et sa datei.
    const alt = (S.dokumente || []).find((d) => d.id === id) || null;
    if (!alt) return { id, schon: true };
    await sSet(FUHRPARK_KEY, { ...S, dokumente: (S.dokumente || []).filter((d) => d.id !== id), papierkorb: mitKorb(S, "dokument", alt, a) });
    await spure({ aktion: "fahrzeug_dokument_geloescht", ref: id, grund: clean(a.grund),
      vorher: alt ? (alt.titel || alt.dateiName || null) : null, nachher: null,
      dateien: alt && alt.dateiId ? [alt.dateiId] : undefined,
      details: alt ? { fahrzeugId: alt.fahrzeugId || null, art: alt.art || null,
        titel: alt.titel || null, dateiName: alt.dateiName || null } : { unbekannt: true } });
    return { id };
  },

  // ---------- Wortlaut 23.07 (10) : FAHRZEUG-ANFRAGE du Mitarbeiter ----------
  //  05.09.2026 · S46 — `fahrzeugId` OPTIONNEL. La demande d'un véhicule EN
  //  GÉNÉRAL (« brauche ein Auto für Montag ») ne le porte pas et ne change
  //  pas d'un cheveu ; celle qui VISE une voiture (« Ersatz für ce
  //  fourgon-là ») le porte, entre dans le décompte de sa suppression et se
  //  ferme avec elle. Un id inconnu du parc est ignoré plutôt que refusé :
  //  une demande est un cri d'homme, elle ne se perd pas sur une faute de
  //  référence — mais elle ne s'accroche pas non plus à un fantôme.
  async fahrzeugAnfrageStellen({ maId, maName, grund, fahrzeugId = null, clientRequestId = null }) {
    const S = norm(await sGet(FUHRPARK_KEY, null));
    if (!clean(maName)) throw new Error("Mitarbeiter fehlt");
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE ENVOI N'EST PAS DEUX DEMANDES DE VEHICULE.
    // Mesure du banc rouge : deux departs du meme clic posaient 2 demandes et faisaient sonner
    // le `dispo:fuhrpark` DEUX FOIS pour une seule voiture reclamee.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison) : une clef deja vue rend
    // l'ecriture deja faite, sans erreur rendue a l'appelant et sans second
    // effet. Le premier envoi fait foi. Deux envois DELIBERES restent deux
    // envois : ils portent deux clefs.
    const ruf = clean(clientRequestId) || null;
    const gleicherRuf = ruf
      && (S.fahrzeugAnfragen || []).find((a) => a && a.clientRequestId === ruf);
    if (gleicherRuf) return gleicherRuf;
    const fz = fahrzeugId ? S.fahrzeuge.find((f) => f.id === fahrzeugId) : null;
    const neu = { id: uid(), maId: maId || null, maName: clean(maName), grund: clean(grund),
      fahrzeugId: fz ? fz.id : null, kennzeichen: fz ? (fz.kennzeichen || null) : null,
      status: "offen", clientRequestId: ruf, createdAt: new Date().toISOString() };
    await sSet(FUHRPARK_KEY, { ...S, fahrzeugAnfragen: [...(S.fahrzeugAnfragen || []), neu] });
    // 03.09.2026 — dette des écritures muettes (n°158) : la demande de véhicule
    // d'un Mitarbeiter part au Fuhrpark avec un MOTIF obligatoire ; le cahier §1
    // veut le motif au Verlauf « lorsqu'il est obligatoire ». Sans cette ligne,
    // seule la réponse (fahrzeugAnfrageErledigen) aurait pu se lire.
    await spure({ aktion: "fahrzeug_anfrage_gestellt", ref: neu.id, akteur: neu.maName,
      vorher: null, nachher: "offen", grund: neu.grund,
      details: { maId: neu.maId, maName: neu.maName, grund: neu.grund,
        // S46 : le véhicule VISÉ se relit — sinon on ne saurait pas, après
        // coup, pourquoi la demande a été fermée le jour de sa suppression.
        fahrzeugId: neu.fahrzeugId, kennzeichen: neu.kennzeichen } });
    fpMelden({ an: "dispo:fuhrpark", typ: "fz_anfrage", prioritaet: "hoch",
      id: "fz-anfrage:" + neu.id, titel: "Fahrzeug-Anfrage",
      text: (neu.kennzeichen ? neu.kennzeichen + " · " : "")
        + `${neu.maName} — ${neu.grund.slice(0, 90)}`, ziel: { view: "fzprotokoll" } });
    return neu;
  },
  async fahrzeugAnfrageErledigen({ id, antwort, entscheidung = null, rolle = null, schreibRechte = null }) {
    // K035 : RÉPONDRE à la demande est un geste de Fuhrpark ; la POSER
    // (`fahrzeugAnfrageStellen`, juste au-dessus) est le geste du Mitarbeiter
    // et reste SANS garde — un homme qui demande une voiture n'a aucun droit
    // d'écriture Fuhrpark, et il ne doit pas en avoir besoin pour crier.
    const rfA = fuhrparkRechtFehler(rolle, schreibRechte);
    if (rfA) throw new Error(rfA);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const alt = (S.fahrzeugAnfragen || []).find((a) => a.id === id);
    if (!alt) throw new Error("Anfrage nicht gefunden");
    // 17.10.2026 (BUGS-947 · train 4, D1) — LA MEME REPONSE REPOSEE N'EST PAS
    // UNE SECONDE DECISION : la demande est deja close avec ce mot-la, le
    // second clic la rend telle quelle (pas de nouveau erledigtAm, pas de
    // seconde ligne, pas de seconde cloche chez l'homme). Une AUTRE reponse
    // sur une demande close reste une vraie correction et passe.
    // AUDIT 08.12 (G16) : `entscheidung` (« bewilligt » | « abgelehnt », écran sous fuhrpark:audit_fix_1208)
    // exige une réponse écrite. Sans `entscheidung` : la porte d'hier, mot pour mot.
    if (entscheidung != null && entscheidung !== "bewilligt" && entscheidung !== "abgelehnt") throw new Error("Entscheidung unbekannt");
    if (entscheidung != null && !clean(antwort)) throw new Error("Antwort ist Pflicht");
    if (alt.status === "erledigt" && (alt.antwort || null) === (clean(antwort) || null) && (alt.entscheidung || null) === (entscheidung || null)) return alt;
    const neu = { ...alt, status: "erledigt", antwort: clean(antwort) || null, erledigtAm: new Date().toISOString(), ...(entscheidung ? { entscheidung } : {}) };
    await sSet(FUHRPARK_KEY, { ...S, fahrzeugAnfragen: S.fahrzeugAnfragen.map((a) => (a.id === id ? neu : a)) });
    // 03.09.2026 — dette des écritures muettes (n°158) : clore la demande d'un
    // Mitarbeiter est une DÉCISION, et sa réponse lui est notifiée. Ce qui part
    // vers quelqu'un doit pouvoir se relire ici — statut avant/après compris.
    await spure({ aktion: "fahrzeug_anfrage_erledigt", ref: id,
      vorher: alt.status || null, nachher: neu.status,
      details: { maId: neu.maId, maName: neu.maName, grund: neu.grund || null,
        antwort: neu.antwort, erledigtAm: neu.erledigtAm, ...(neu.entscheidung ? { entscheidung: neu.entscheidung } : {}) } });
    if (neu.maId) fzAnfrageAntworten(id, (antwortId) => fpMelden({ an: "ma:" + neu.maId, typ: "fz_anfrage", prioritaet: "normal",
      id: antwortId, titel: neu.entscheidung === "bewilligt" ? "Fahrzeug-Anfrage bewilligt" : neu.entscheidung === "abgelehnt" ? "Fahrzeug-Anfrage abgelehnt" : "Fahrzeug-Anfrage beantwortet",
      text: neu.antwort || "Deine Fahrzeug-Anfrage wurde bearbeitet.", ziel: { tab: "profil" } }));
    return neu;
  },

  // ---------- Wortlaut 23.07 : Übergabe/Rückgabe-Protokoll (signé) ----------
  //  Remise/restitution EN ENTREPRISE, protocole dans l'app, signature sur
  //  téléphone, clause Schäden/Strafen. selbstAbholung = flux QR sans Manager
  //  → le Fuhrpark-Manager est notifié pour contrôle a posteriori.
  //
  //  R12, 03.09.2026 — Wortlaut n°5 (FAHRZEUG-QR SELF-SERVICE), cité ici par
  //  son NUMÉRO CONTINU et pas seulement par son bloc de date. La règle était
  //  tenue par le code et jouée au banc (`agenten-axe-r12-a1-a15-*` ⑤), mais
  //  `wortlaut-abdeckung.mjs` ne compte que la forme « Wortlaut n°<n> » : elle
  //  figurait donc parmi les DEUX règles « sans aucune preuve » du rapport,
  //  alors qu'elle en avait. C'est ICI qu'elle vit, ligne par ligne : le QR
  //  mène à `protokollAnlegen`, `art` dit Übernahme ou Rücknahme, le protocole
  //  porte état + `bedingungen` + `schaedenUebernahme` + `unterschriftId`
  //  (signature au téléphone), `ort` reste « Betrieb », `selbstAbholung`
  //  marque le flux sans Manager, et la notification `prioritaet:"hoch"`
  //  « — Protokoll prüfen » est le contrôle a posteriori que la règle exige.
  async protokollAnlegen(p) {
    const S = norm(await sGet(FUHRPARK_KEY, null)); const geste = p ? clean(p.clientRequestId) : ""; const schon = p && (geste || clean(p.unterschriftId)) ? (S.protokolle || []).find((x) => x && !x.widerrufen && x.fahrzeugId === p.fahrzeugId && x.art === p.art && ((geste && x.clientRequestId === geste) || (clean(p.unterschriftId) && x.unterschriftId === p.unterschriftId && +x.km === +p.km && (x.maId || null) === (p.maId || null)))) : null; if (schon) return { ...schon, schon: true };   // FAUTE-FAHRZEUGE-01 (audit ba-01, 12.11.2026) : la MÊME pièce signée (même clef de geste clientRequestId, ou même unterschriftId + véhicule, art, km, conducteur) renvoyée — double clic, file hors ligne — rend la pièce déjà au dossier, sans 2e écriture (idiome clientRequestId l.399-404)
    // 02.09.2026, agents : protokollFehler ne relisait jamais le protocole
    // precedent — le compteur pouvait RECULER de 162 000 km entre l'Ubernahme
    // et la Ruckgabe. Il recoit desormais les protocoles du dossier.
    // T08 (12.11, M1.ba-13) — l'heure DÉCLARÉE, seulement sous read_from["fuhrpark:protokoll_datum"] = "an" et seulement si
    // l'écran l'envoie (défaut « maintenant » : rien n'est envoyé, le protocole est celui d'avant). Le kilométrage d'un
    // protocole antidaté se juge contre ceux d'AVANT son heure (protokolleVor) ; chevauchement : protokollZeit.js (+ serveur).
    const zeitpunkt = p && p.zeitpunkt && protokollDatumAn() ? p.zeitpunkt : null;
    const fehler = protokollFehler(p, zeitpunkt ? protokolleVor(S.protokolle, p.fahrzeugId, zeitpunkt) : S.protokolle);
    if (fehler) throw new Error(fehler); if (josanFormularAn()) { const fF = formularFehler(p.art, p.formular); if (fF) throw new Error(fF); }   // HF 18.11 (AN fuhrpark:protokoll_josan_formular) : sans les cases obligatoires, la PORTE refuse — pas seulement le bouton
    const zFehler = zeitpunkt ? protokollZeitFehler({ ...p, zeitpunkt }, S.protokolle) : null;
    if (zFehler) throw new Error(zFehler);
    const fz = S.fahrzeuge.find((f) => f.id === p.fahrzeugId);
    if (!fz) throw new Error("Fahrzeug nicht gefunden");
    if (p.art === "uebernahme") {
      const sperre = fahrzeugNutzungssperre(fz);
      if (sperre) throw new Error(sperre);   const stSperre = uebernahmeStatusSperre(fz); if (stSperre) throw new Error(stSperre);   // K15.2b (QCM 30.10) : Werkstatt/stillgelegt — Übernahme verweigert, wie bei der Fahrgemeinschaft
      const txt = fuehrerscheinSperrText((await fuehrerscheineLesen(S))[p.maId], p.maName);
      if (txt) throw new Error(txt);
    }
    // R33 · décision du 27.10 — LA REMISE DES CLÉS NE BLOQUE JAMAIS (elle se
    // fait sur place, signée). Si l'homme tient déjà une autre voiture, le
    // motif s'écrit tout seul et le Fuhrpark est prévenu.
    const zweitwagen = p.art === "uebernahme" ? fahrzeugAndersBesetzt(S, p.fahrzeugId, p.maId) : null;
    const zweitGrund = zweitwagen ? `Übergabe per Protokoll ${berlinDatum(new Date().toISOString())}` : null;
    // Q58 — 02.09.2026, agents : « N'importe qui peut signer la Ruckgabe de la
    // voiture d'un autre ». TOUTES les gardes etaient sous le `if` de
    // l'uebernahme ; la Ruckgabe n'en avait aucune, et la l. « mitarbeiterId:
    // ... : null » liberait le vehicule sans une question. Un tiers scannait le
    // QR (self-service, sans le Fuhrpark-Manager) et la voiture changeait de
    // main au dossier. DECISION PROPRIETAIRE : « seul le conducteur courant ou le
    // role Fuhrpark peut signer la Rueckgabe » — appliquee mot pour mot.
    if (p.art === "rueckgabe" && fz.mitarbeiterId
      && !schreibRollen("fuhrpark", null).includes(clean(p.rolle))   // W4 · 27.10.2026 : `schreiben.fuhrpark` vivant
      && clean(p.maId) !== clean(fz.mitarbeiterId))
      throw new Error("Nur der aktuelle Fahrer oder der Fuhrpark darf die Rückgabe unterschreiben");
    const neu = { id: uid(), fahrzeugId: p.fahrzeugId, kennzeichen: fz.kennzeichen,
      maId: p.maId || null, maName: clean(p.maName), art: p.art,
      km: +p.km, tank: clean(p.tank) || null, zustand: clean(p.zustand),
      maengel: clean(p.maengel) || null, bedingungen: clean(p.bedingungen) || null,
      bedingungenOk: !!p.bedingungenOk, schaedenUebernahme: !!p.schaedenUebernahme,
      ort: "Betrieb", selbstAbholung: !!p.selbstAbholung,
      // 04.09.2026, constructeur B — L'ÉTAT D'AVANT, ÉCRIT SUR LA PIÈCE.
      // `protokollWiderrufen` doit remettre le véhicule dans la main où il
      // était : le déduire après coup, c'est deviner. Le PV le porte donc
      // lui-même, à la seconde où il change la main.
      mitarbeiterIdVorher: fz.mitarbeiterId || null,
      unterschriftId: p.unterschriftId, wer: clean(p.wer) || clean(p.maName), fotoIds: [...new Set((Array.isArray(p.fotoIds) ? p.fotoIds : []).map((x) => clean(x)).filter(Boolean))].slice(0, 6),   // BA-05 terrain (12.11) : les photos de l'état (fotoAnhang.js) — sur la ligne de sa voisine : aucune ligne citée par le drehbuch du Gate Sweep ne bouge
      ts: new Date().toISOString(), clientRequestId: clean(p.clientRequestId) || null };   // FAUTE-FAHRZEUGE-01 : la clef du geste, portée par la pièce
    // 03.11.2026 (Inhaber : « quand on fait l'Übergabe-Protokoll, la voiture
    // doit être automatiquement zugeordnet ») — CE GESTE N'ÉCRIT PLUS QUE LA
    // PIÈCE. Il recopiait ici, à la main, `fahrzeuge[].mitarbeiterId` et la
    // période de `zuordnungen` : une SECONDE porte d'attribution, sans le CAS
    // `erwartetMaId`, sans la cloche du conducteur précédent, sans la ligne
    // `zuordnung_angelegt` au Verlauf, sans le droit de `zuordnen`. Et une
    // Übernahme sans `maId` (nom tapé hors liste) fermait la période ouverte
    // tout en laissant `mitarbeiterId` en place. L'attribution suit désormais,
    // APRÈS la pièce, par la porte `zuordnen` elle-même : voir
    // `protokollZuordnungFolgen` sous la façade.
    // T08 : `ts` reste l'heure de SAISIE ; `zeitpunkt` l'heure déclarée, avec son motif (hors du littéral : la branche terrain de ba-05 y ajoute `fotoIds`).
    if (zeitpunkt) Object.assign(neu, { zeitpunkt: new Date(zeitpunkt).toISOString(), zeitpunktGrund: clean(p.zeitpunktGrund) || null }); if (josanFormularAn()) neu.formular = formularSauber(p.formular);   // HF 18.11 : champ NEUF (version du texte, confirmations, heure) — ajouté, rien n'est réécrit
    await sSet(FUHRPARK_KEY, { ...S,
      protokolle: [...(S.protokolle || []), neu] }); rueckholungErledigt(S, p.fahrzeugId);   // A4 23.12 : la voiture est revenue (ou passée à un autre), la demande de récupération tombe
    // 03.09.2026 — dette des écritures muettes (n°158). Le procès-verbal SIGNÉ
    // de remise/restitution déplace la responsabilité du véhicule d'une
    // personne à une autre, kilométrage et défauts à l'appui — et la
    // `selbstAbholung` (QR, sans le Fuhrpark-Manager) le fait sans témoin.
    // C'est exactement l'acte que le cahier §1 veut daté, nommé et signé.
    await spure({ aktion: p.art === "uebernahme" ? "fahrzeug_uebernommen" : "fahrzeug_zurueckgegeben",
      ref: neu.id, akteur: neu.wer || null,
      vorher: fz.mitarbeiterId || null,
      nachher: p.art === "uebernahme" ? (neu.maId || fz.mitarbeiterId || null) : null,
      dateien: neu.unterschriftId || neu.fotoIds.length ? [...(neu.unterschriftId ? [neu.unterschriftId] : []), ...neu.fotoIds] : undefined,
      details: { fahrzeugId: fz.id, kennzeichen: fz.kennzeichen, art: neu.art,
        maId: neu.maId, maName: neu.maName, km: neu.km, tank: neu.tank,
        maengel: neu.maengel, selbstAbholung: neu.selbstAbholung,
        unterschriftId: neu.unterschriftId || null,
        ...(neu.zeitpunkt ? { zeitpunkt: neu.zeitpunkt, erfasst: neu.ts, zeitpunktGrund: neu.zeitpunktGrund } : {}),   // T08 : le Verlauf garde les DEUX heures
        ...(zweitGrund ? { grund: zweitGrund, zweitwagen: zweitwagen.kennzeichen || zweitwagen.id } : {}) } });
    // Notification : self-service QR → contrôle par le Manager ; sinon copie au MA.
    const titel = p.art === "uebernahme" ? "Fahrzeug übernommen" : "Fahrzeug zurückgegeben";
    const text = `${fz.kennzeichen} · ${neu.maName} · ${neu.km} km${neu.tank ? " · Tank " + neu.tank : ""}${neu.selbstAbholung ? " · per QR (ohne Manager)" : ""}`;
    fpMelden({ an: "dispo:fuhrpark", typ: "fz_protokoll", prioritaet: neu.selbstAbholung ? "hoch" : "normal",
      titel: titel + (neu.selbstAbholung ? " — Protokoll prüfen" : ""), text,
      id: `fz-protokoll:${neu.id}`, ziel: { view: "fzzuord" } });
    if (zweitwagen) {
      const anzahl = fahrzeugeVon(S, neu.maId) + (fz.mitarbeiterId === neu.maId ? 0 : 1);
      fpMelden({ an: "dispo:fuhrpark", typ: "fz_protokoll", prioritaet: "hoch",
        titel: `Mitarbeiter hat jetzt ${anzahl} Fahrzeuge`,
        text: `${neu.maName}: ${fz.kennzeichen} übernommen, fährt weiterhin ${zweitwagen.kennzeichen || zweitwagen.id} — ${zweitGrund}`,
        id: `fz-zweitwagen:${neu.id}`, ziel: { view: "fzzuord" } });
    }
    if (fahrzeugAkteAn()) { for (const m of protokollMaMeldungen(neu, { vorherMaId: fz.mitarbeiterId || null, protokolliertVon: neu.selbstAbholung ? "QR (ohne Manager)" : (DROLE_LABEL[clean(p.rolle)] || null) })) fpMelden(m); } else if (neu.maId) fpMelden({   /* HF 18.11 : AN = Übernahme/Rückgabe · Kennzeichen · heure · km · rôle, au MA qui signe (+ celui d'avant, de main en main) ; AUS = la cloche d'avant */ an: "ma:" + neu.maId, typ: "fz_protokoll", prioritaet: "normal",
      titel, text: `${fz.kennzeichen} — ${"Protokoll gespeichert, unterschrieben am Telefon."}`,
      id: `fz-protokoll-ma:${neu.id}`, ziel: { tab: "profil" } });
    return neu;
  },

  /** ============================================================
   *  04.09.2026, constructeur B — DIGNITÉ. LE PROCÈS-VERBAL SIGNÉ N'AVAIT
   *  AUCUN RETRAIT DANS TOUT LE DÉPÔT (liste B du 04.09).
   *
   *  `protokollAnlegen` est l'acte le plus lourd du module : il attribue ou
   *  libère un véhicule, il grave un kilométrage, il porte une signature et
   *  une clause « Schäden/Strafen übernommen ». Et le QR le laisse poser
   *  SANS le Fuhrpark-Manager (`selbstAbholung`). Un PV signé sur le mauvais
   *  véhicule, ou par la mauvaise personne, restait donc pour toujours : un
   *  homme gardait au dossier une voiture qu'il n'avait jamais prise, ou
   *  perdait celle qu'il conduit encore.
   *
   *  ON NE SUPPRIME RIEN. Le PV reste, marqué `widerrufen` avec son motif,
   *  son auteur et son horodatage — c'est ce que le cahier appelle « un
   *  statut ne disparaît pas ». Ce qui se répare, c'est l'ÉTAT : le véhicule
   *  retourne dans la main où il était (`mitarbeiterIdVorher`, écrit par le
   *  PV lui-même ; pour une Rückgabe, la main de celui qui l'a rendu).
   *
   *  ET JAMAIS PAR-DESSUS UN PLUS RÉCENT : si un autre PV du même véhicule
   *  a été signé depuis, on refuse — sinon la révocation d'une vieille pièce
   *  écraserait l'attribution d'aujourd'hui.
   *  ============================================================ */
  async protokollWiderrufen(id, grund, wer, { rolle, schreibRechte } = {}) {
    if (!darfSchreiben("fuhrpark", clean(rolle), schreibRechte))
      throw new Error("Nur der Fuhrpark darf ein unterschriebenes Protokoll widerrufen");
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const p = (S.protokolle || []).find((x) => x.id === id);
    if (!p) throw new Error("Protokoll nicht gefunden");
    if (p.widerrufen) return p; // idempotent — pas de trace pour un non-geste
    if (!clean(grund)) throw new Error("Der Grund des Widerrufs ist Pflicht");
    const monat = (berlinTag(p.ts) || String(p.ts || "")).slice(0, 7); // R33 : le mois de BERLIN — `ts` est un horodatage UTC, signé le 1er entre 00 et 02 h il tombait sur le mois d'avant
    if (/^\d{4}-\d{2}$/.test(monat)) {
      let zu; try { zu = await abschlussRepository.istGeschlossen(monat); } catch { zu = false; }
      if (zu) throw zuFehler(`Monat ${monat} ist geschlossen — Protokoll-Widerruf nicht mehr möglich. Erst den Monatsabschluss öffnen.`);
    }
    // 04.09 (13 h), superviseur ABC — « plus recent » se lit dans l ORDRE DE CREATION (protokollAnlegen ajoute
    // en queue, :762), jamais a l horloge : deux PV du meme vehicule nes dans la meme milliseconde etaient chacun
    // « plus recent » que l autre, et aucun ne se revoquait plus. Un PV est plus recent s il vient APRES dans la liste.
    const liste = S.protokolle || [];
    const pos = liste.findIndex((x) => x.id === id);
    const spaeter = liste.find((x, i) => i > pos && !x.widerrufen && x.fahrzeugId === p.fahrzeugId);
    if (spaeter)
      throw new Error("Für dieses Fahrzeug gibt es ein neueres Protokoll — dieses hier lässt sich nicht mehr widerrufen");
    const fz = S.fahrzeuge.find((f) => f.id === p.fahrzeugId);
    if (!fz) throw new Error("Fahrzeug nicht gefunden");
    const ts = new Date().toISOString();
    // La main d'AVANT : le PV la porte (n°04.09). Pour les PV anciens qui ne
    // l'ont pas, la Rückgabe rend la voiture à celui qui l'avait rendue, et
    // l'Übernahme la rend à personne — l'état le plus prudent des deux.
    const zurueckAn = p.mitarbeiterIdVorher !== undefined
      ? (p.mitarbeiterIdVorher || null)
      : (p.art === "rueckgabe" ? (p.maId || null) : null);
    const markiert = { ...p, widerrufen: true, widerrufGrund: clean(grund),
      widerrufVon: clean(wer) || null, widerrufTs: ts };
    await sSet(FUHRPARK_KEY, { ...S,
      protokolle: (S.protokolle || []).map((x) => (x.id === id ? markiert : x)),
      fahrzeuge: S.fahrzeuge.map((f) => (f.id === fz.id ? { ...f, mitarbeiterId: zurueckAn } : f)),
      zuordnungen: zuordnungenAktualisiert(S.zuordnungen,
        { id: uid(), fahrzeugId: fz.id, mitarbeiterId: zurueckAn,
          mitarbeiterName: zurueckAn
            ? ((S.protokolle || []).find((x) => x.maId === zurueckAn) || {}).maName || null : null,
          ...herkunftFelder(clean(wer) || "Fuhrpark") }, ts) });
    await spure({ aktion: "fahrzeug_protokoll_widerrufen", ref: id,
      akteur: clean(wer) || "Fuhrpark", grund: clean(grund),
      vorher: `${p.art === "uebernahme" ? "übernommen" : "zurückgegeben"} · ${p.maName || "—"} · ${p.km} km`,
      nachher: zurueckAn ? `zugeordnet: ${zurueckAn}` : "niemand zugeordnet",
      details: { fahrzeugId: fz.id, kennzeichen: fz.kennzeichen, art: p.art,
        maId: p.maId || null, maName: p.maName || null, km: p.km,
        selbstAbholung: !!p.selbstAbholung, zurueckAn } });
    fpMelden({ an: "dispo:fuhrpark", typ: "fz_protokoll", prioritaet: "hoch",
      titel: "Protokoll widerrufen",
      text: `${fz.kennzeichen} · ${p.maName || "—"} — ${clean(grund).slice(0, 90)}`,
      id: `fz-protokoll-widerruf:${id}`, ziel: { view: "fzprotokoll" } });
    // L'homme dont le dossier change l'apprend — c'est le sujet même du geste.
    if (p.maId) fpMelden({ an: "ma:" + p.maId, typ: "fz_protokoll", prioritaet: "hoch",
      titel: "Protokoll widerrufen",
      text: `${fz.kennzeichen} — ${clean(grund).slice(0, 90)}`,
      id: `fz-protokoll-widerruf-ma:${id}`, ziel: { tab: "profil" } });
    return markiert;
  },

  // ---------- Wortlaut 23.07 : Panne — MA documente → Manager schätzt →
  //  Rechnung an die Leitung (notifications à chaque étape) ----------
  async panneMelden({ fahrzeugId, maId, maName, beschreibung, fotoId, clientRequestId = null }) {
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const fz = S.fahrzeuge.find((f) => f.id === fahrzeugId);
    if (!fz) throw new Error("Fahrzeug wählen");
    if (!clean(beschreibung)) throw new Error("Beschreibung der Panne ist Pflicht");
    // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE ENVOI N'EST PAS DEUX PANNES.
    // Mesure du banc rouge : deux departs du meme signalement posaient 2 evenements dans
    // `ereignisse` — donc deux cycles qui finissent chacun par une facture.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison) : une clef deja vue rend
    // l'ecriture deja faite, sans erreur rendue a l'appelant et sans second
    // effet. Le premier envoi fait foi. Deux envois DELIBERES restent deux
    // envois : ils portent deux clefs.
    const ruf = clean(clientRequestId) || null;
    const gleicherRuf = ruf && S.ereignisse.find((x) => x && x.clientRequestId === ruf);
    if (gleicherRuf) return gleicherRuf;
    // 17.09.2026 (Gate Sweep ④) — une panne ouvre un cycle qui finit par une
    // facture : elle se range dans le mois du jour, et un mois clos ne recoit
    // plus de nouveau cout.
    await monatsWache(heuteIso(), "Panne melden");
    const neu = { id: uid(), fahrzeugId, typ: "panne", datum: heuteIso(),
      beschreibung: clean(beschreibung), kosten: null, fotoId: fotoId || null,
      panneStatus: "gemeldet", meldungVon: clean(maName) || null, meldungMaId: maId || null,
      clientRequestId: ruf, createdAt: new Date().toISOString() };
    await sSet(FUHRPARK_KEY, { ...S, ...(panneWerkstattAn() ? { fahrzeuge: fahrzeugeNachPanne(S.fahrzeuge, fahrzeugId, neu.id) } : {}), ereignisse: [...S.ereignisse, neu] });   // Z1 N3 (13.12) : business:fz_panne_werkstatt_1213 — la panne met le véhicule en Werkstatt (AUS : hier)
    // 03.09.2026 — dette des écritures muettes (n°158) : la panne ouvre un
    // cycle qui finit par une facture à la Leitung. Son PREMIER pas — qui a
    // signalé quoi, sur quelle voiture, quel jour — est ce que la suite citera.
    // 17.09.2026 (Gate Sweep ⑩) — QUI REPARE DOIT L'APPRENDRE. La panne est
    // signalee par l'homme qui est devant la voiture ; le Fuhrpark, lui, la
    // decouvrait en ouvrant son ecran. Identifiant determine par l'evenement :
    // une cloche par panne, jamais deux.
    // BUGS-947 R1-27 — UNE PANNE, UNE CLOCHE. Deux envois partaient vers
    // `dispo:fuhrpark` pour le MEME fait : `sende` sous l id `panne:<id>` et
    // `typ: "fahrzeug_panne"`, puis `fpMelden` sous `fz-panne:<id>` et
    // `typ: "fz_panne"` — deux cles, donc deux lignes dans la file, qui ne se
    // remplacent jamais l une l autre. Le Fuhrpark lisait la meme panne deux
    // fois, et l id determinise ne protegeait plus de rien.
    //
    // Celle qui reste est `fz_panne` : c est le type de TOUT le cycle de la
    // panne (geschaetzt, an_leitung, erledigt, et l avis au Mitarbeiter), donc
    // la seule qu une file par cle peut suivre d un bout a l autre.
    // `fahrzeug_panne` n existait que pour cet envoi-ci. Elle est ATTENDUE :
    // `fpMelden` avale ses propres erreurs, donc l attendre ne peut pas faire
    // echouer la panne, et la cloche est partie avant que la porte rende.
    await spure({ aktion: "panne_gemeldet", ref: neu.id, akteur: neu.meldungVon || null,
      vorher: null, nachher: neu.panneStatus,
      dateien: neu.fotoId ? [neu.fotoId] : undefined,
      details: { fahrzeugId: neu.fahrzeugId, kennzeichen: fz.kennzeichen, datum: neu.datum,
        beschreibung: neu.beschreibung, meldungVon: neu.meldungVon,
        meldungMaId: neu.meldungMaId } });
    await fpMelden({ an: "dispo:fuhrpark", typ: "fz_panne", prioritaet: "hoch",
      titel: "Panne gemeldet", text: `${fz.kennzeichen} · ${clean(maName) || "—"} — ${clean(beschreibung).slice(0, 90)}`,
      id: `fz-panne:${neu.id}`, ziel: { view: "fzereignis" } });
    return neu;
  },

  /** Étapes du cycle : geschaetzt (kosten) → an_leitung (rechnungDateiId) → erledigt. */
  async panneStatusSetzen(id, patch) {
    // ============================================================
    //  BUGS-947 S138-2 — LE DROIT DEVANT LE MAGASIN, ICI AUSSI (K035).
    //  `ereignisSpeichern`, `kfzKostenSpeichern` et `versicherungSpeichern`
    //  portent toutes la serrure du parametre ; celle-ci, qui pose une
    //  ESTIMATION et envoie une facture a la Leitung, n en avait aucune. La
    //  garde de porte (`torWache("fuhrpark")`) juge la session, mais pas le
    //  role qu un appelant NOMME — un rejeu d outbox, un chemin d ecran
    //  perime. Comme partout : sans `rolle`, rien n est juge (le banc, le
    //  semis et le Mitarbeiter passent comme avant).
    // ============================================================
    const rfP = fuhrparkRechtFehler(patch && patch.rolle, patch && patch.schreibRechte);
    if (rfP) throw new Error(rfP);
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const alt = S.ereignisse.find((e) => e.id === id);
    if (!alt) throw new Error("Ereignis nicht gefunden");
    // 17.09.2026 (Gate Sweep (4)) — le statut d'une panne porte ses FRAIS
    // (`kosten` dans le patch, remontes a la Leitung) : ils tombent dans le
    // mois de l'evenement, et un mois clos ne les reprend plus.
    // AUDIT 08.12 (B3) : le mois jugé est celui du COÛT (date de facture si donnée,
    // sinon aujourd'hui), plus celui de la panne — une panne déclarée dans un
    // mois clos (fuhrpark:schaden_monat_zu_warnung_1121) restait figée à jamais.
    await monatsWache(String((patch && patch.rechnungDatum) || heuteIso()).slice(0, 10), "Pannen-Status setzen");
    const status = patch?.panneStatus;
    if (status && !panneStatusBekannt(status, PANNE_STATUS)) throw new Error("Unbekannter Status"); const rfR = reparaturFreigabeFehler(alt, patch); if (rfR) throw new Error(rfR);   // GF-11 (09-H2) : Freigabe nur mit Recht, „Erledigt“ erst danach (AUS : comme avant)
    // BA-05 / R-06 : `panneStatusSetzen({ kosten: -7 })` passait — même règle que l'Ereignis (logic.js:676).
    if (patch && patch.kosten != null && String(patch.kosten).trim() !== "" && !(+patch.kosten >= 0)) throw new Error("Kosten dürfen nicht negativ sein");
    // AUDIT 06.08 (JOSAN-P1-034) — le garde-fou avait le trou qu'il dit boucher
    // deux lignes plus bas : `+null` et `+""` valent **0**, et `0 >= 0` passe.
    // Effacer le champ « Kosten » après une faute de frappe faisait donc
    // accepter l'estimation à 0 € — et une panne « estimée » à zéro remontait
    // ensuite à la Leitung sans que rien ne l'arrête, puisque le contrôle de
    // `an_leitung` ne vérifie que la présence d'un nombre. On exige une valeur
    // RÉELLEMENT saisie.
    if (status === "geschaetzt"
      && (patch.kosten == null || patch.kosten === "" || !(+patch.kosten >= 0)))
      throw new Error("Kostenschätzung ist Pflicht");
    // AUDIT 24.07 : `+null` vaut 0, donc une panne SANS chiffrage passait pour
    // « estimée à 0 € » et pouvait être remontée à la direction telle quelle.
    // On exige une valeur réellement saisie.
    // BUGS-947 S138-3 — ET LA CHAINE VIDE NON PLUS. Le n°34 a ferme `+null`
    // et `+""` pour `geschaetzt` (deux lignes plus haut) et a laisse la MEME
    // porte ouverte pour `an_leitung` : avec `kosten: ""`, `kostenJetzt` vaut
    // "" — qui n est pas `null` — et `+"" >= 0` passe. La facture partait a la
    // Leitung pour une panne sans chiffrage, et `kosten: +""` y ecrivait 0 €.
    // Un patch `kosten: null` ecrivait 0 pour la meme raison (`"kosten" in
    // patch` est vrai). Un champ vide n est pas un montant : on n ecrit la
    // valeur que si elle en est une.
    const leer = (v) => v == null || v === "";
    const kostenJetzt = patch && !leer(patch.kosten) ? patch.kosten : alt.kosten;
    if (status === "an_leitung" && !(!leer(kostenJetzt) && +kostenJetzt >= 0))
      throw new Error("Zuerst die Kosten schätzen");
    const neu = { ...alt, ...("kosten" in (patch || {}) && !leer(patch.kosten) ? { kosten: +patch.kosten, ...(+patch.kosten !== +(alt.kosten || 0) ? { kostenAm: new Date().toISOString() } : {}) } : {}),
      ...(patch?.rechnungDateiId ? { rechnungDateiId: patch.rechnungDateiId, rechnungDateiName: patch.rechnungDateiName || null } : {}),
      ...(status ? { panneStatus: status } : {}), ...reparaturFreigabeFelder(patch) };
    await sSet(FUHRPARK_KEY, { ...S, ...(status === "erledigt" && panneWerkstattAn() ? { fahrzeuge: fahrzeugeNachReparatur(S.fahrzeuge, alt.fahrzeugId, alt.id) } : {}), ereignisse: S.ereignisse.map((e) => (e.id === id ? neu : e)) });   // Z1 N3 (13.12) : réparée → de nouveau verfuegbar (si encore en Werkstatt pour CETTE panne)
    const fz = S.fahrzeuge.find((f) => f.id === alt.fahrzeugId);
    const kz = fz ? fz.kennzeichen : alt.fahrzeugId; reparaturFreigabeMelden(fpMelden, neu, kz);
    // 03.09.2026 — dette des écritures muettes (n°158) + Q7. `an_leitung`
    // envoie une facture à la direction et `geschaetzt` fixe le chiffre qu'elle
    // lira : deux décisions d'argent, tracées AVEC leur montant. L'étape d'où
    // l'on vient est nommée — c'est elle qui rendait le passage légitime.
    // `euro(null)` dirait « 0,00 € » : une panne SANS chiffrage n'est pas une
    // panne à zéro euro — c'est la faute même que le n°34 a fait corriger ici.
    const eur = (v) => (v == null || v === "" ? null : euro(v));
    await spure({ aktion: "panne_status_gesetzt", ref: id,
      vorher: `${alt.panneStatus || "—"} · ${eur(alt.kosten) || "—"}`,
      nachher: `${neu.panneStatus || alt.panneStatus || "—"} · ${eur(neu.kosten) || "—"}`,
      dateien: neu.rechnungDateiId ? [neu.rechnungDateiId] : undefined,
      details: { fahrzeugId: alt.fahrzeugId, kennzeichen: kz,
        statusVorher: alt.panneStatus || null, statusNachher: neu.panneStatus || null,
        kosten: eur(neu.kosten), kostenVorher: eur(alt.kosten),
        rechnungDateiName: neu.rechnungDateiName || null,
        beschreibung: alt.beschreibung || null, ...(neu.freigabe ? { freigabe: neu.freigabe } : {}) }, ...reparaturFreigabeSpur(neu) });
    if (status === "geschaetzt" && alt.meldungMaId)
      fpMelden({ an: "ma:" + alt.meldungMaId, typ: "fz_panne", prioritaet: "normal",
        titel: "Reparatur veranlasst", text: `${kz} — ${"deine Panne-Meldung ist beim Fuhrpark, Kosten geschätzt"}: ${euro((+neu.kosten).toFixed(2))}`,
        id: `fz-panne-ma:${id}`, ziel: { tab: "profil" } });
    if (status === "an_leitung")
      fpMelden({ an: "dispo:chefin", typ: "fz_panne", prioritaet: "hoch",
        titel: "Reparatur-Rechnung zur Freigabe", text: `${kz} — ${euro((+(neu.kosten || 0)).toFixed(2))} · ${clean(alt.beschreibung).slice(0, 80)}`,
        id: `fz-panne-leitung:${id}`, ziel: { view: "fzereignis" } });
    // CORRECTION 25.07 : la chaîne s'arrêtait ici. Celui qui a SIGNALÉ la panne
    // apprenait qu'on estimait les frais, puis plus rien — il ne savait jamais
    // que son véhicule était réparé. Il continuait à prendre le bus, ou
    // rappelait le Fuhrpark pour demander. Une réparation, ça s'annonce.
    if (status === "erledigt") {
      if (alt.meldungMaId)
        fpMelden({ an: "ma:" + alt.meldungMaId, typ: "fz_panne", prioritaet: "normal",
          titel: "Fahrzeug wieder einsatzbereit",
          text: `${kz} — ${clean(alt.beschreibung).slice(0, 60) || "Reparatur"} erledigt.`,
          id: `fz-panne-ma:${id}`, ziel: { tab: "profil" } });
      // Et la planification : c'est elle qui décide qui roule demain. Sans ce
      // mot, un véhicule réparé reste « en panne » dans toutes les têtes.
      for (const an of ["dispo:einsatzleiter", "dispo:kraftstoff"])
        fpMelden({ an, typ: "fz_panne", prioritaet: "normal",
          titel: "Fahrzeug wieder verfügbar",
          text: `${kz} ist repariert und kann wieder eingeplant werden.`,
          id: `fz-panne-frei:${id}:${an}`, ziel: { view: "fzliste" } });
    }
    return neu;
  },
};

// ============================================================
//  Backend TABLES — miroir best-effort (le KV reste le modèle de
//  lecture jusqu'au câblage des ids, comme kraftstoff/bestaetigung)
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}

/** 42 FZ-13 (T44) : la correspondance fiche -> uuid, celle que la migration E3
 *  utilise aussi (`mitarbeiter.source_key = maId`). Muette : sans
 *  correspondance, `null` — jamais une erreur rendue au geste. */
async function maUuidFinden(maId) {
  if (!maId) return null;
  try {
    const supabase = await sb();
    const { data } = await supabase.from("mitarbeiter").select("id").eq("source_key", maId).maybeSingle();
    return data ? data.id : null;
  } catch { return null; }
}

/** M9 · 05.12 (défaut ADAC) : la ligne `fahrzeuge` recevait tout SAUF l'ADAC (case, n°, gültig bis).
 *  Même lecture que le miroir serveur kvs_fuhrpark_fahrzeuge (20261105010100) : booléen strict,
 *  numéro vide = null, date AAAA-MM-JJ (les 10 premiers caractères) ou null. */
export const adacSpalten = (f) => ({
  adac: f.adac === true,
  adac_nummer: (f.adacNummer == null ? "" : String(f.adacNummer).trim()) || null,
  adac_bis: /^\d{4}-\d{2}-\d{2}/.test(String(f.adacBis || "")) ? String(f.adacBis).slice(0, 10) : null,
});

async function tSpeichern(f) {
  const supabase = await sb();
  // 42 FZ-13 (T44) : la colonne ne suivait AUCUNE attribution quand le double
  // ecrivain tient la ligne — « le mapping arrive avec la bascule » n'est plus
  // vrai, il est cable. Sous AUS : aucun champ, aucune requete de
  // correspondance, la ligne d'aujourd'hui a la colonne pres.
  const maFeld = aktuellerMaSchreibenAn()
    ? aktuellerMaFeld(await maUuidFinden(f.mitarbeiterId), f.mitarbeiterId || null) : {};
  const { error } = await supabase.from("fahrzeuge").upsert({
    ...maFeld,
    source_key: f.id,
    kennzeichen: f.kennzeichen,
    typ: f.typ,
    verbrauch_l_100km: f.verbrauch,
    tuev_bis: f.tuevBis,
    status: f.status,
    notiz: f.notiz,
    ...adacSpalten(f),
  }, { onConflict: "source_key" });
  if (error) throw new Error("fahrzeuge upsert: " + error.message);
}

/** 42 FZ-13 : l'attribution pose la colonne, et RIEN d'autre de la ligne
 *  (un `update` cible, pas un upsert : on ne recouvre pas ce qu'on ne tient pas).
 *  Meme main que `tSpeichern` — jamais une seconde main sur la colonne. */
async function tAktuellerMa(fahrzeugId, maId) {
  if (!aktuellerMaSchreibenAn() || !fahrzeugId) return false;
  const feld = aktuellerMaFeld(await maUuidFinden(maId), maId || null);
  if (!("aktueller_mitarbeiter_id" in feld)) return false;   // correspondance introuvable : on n'ecrit rien
  const supabase = await sb();
  const { error } = await supabase.from("fahrzeuge").update(feld).eq("source_key", fahrzeugId);
  if (error) throw new Error("fahrzeuge aktueller_mitarbeiter_id: " + error.message);
  return true;
}

/** La main du double ecrivain, nommee une seule fois (repository.js:1693). */
const tabellenHand = () => dualSchreiben() && !d5EinSchreiber("fuhrpark");

async function tEinstellungen(e) {
  fix403Tor.fuhrparkEinstellungen(e); const supabase = await sb();   // ROUGES 403 (18.12) : clé fix:403_rest_1218, garde client (src/lib/fix403.js)
  for (const [key, wert] of [
    ["kraftstoff_verbrauch_auto_l100", e.verbrauchAuto],
    ["kraftstoff_verbrauch_bus_l100", e.verbrauchBus],
  ]) {
    if (wert == null) continue;
    const { error } = await supabase.from("app_config").upsert({ key, value: wert });
    if (error) throw new Error("app_config upsert: " + error.message);
  }
}

// ============================================================
//  Façade
// ============================================================
const _fuhrparkRepositoryRoh = {
  async uebersicht() { return mitSeuils(kv.uebersicht()); },   // M40-T6AB (04.12) lot T6a-bis : clé zwilling:signal_regler_1204 AN → la lecture attend aussi les seuils réglés (le gardien ne sonne jamais avant de les connaître) ; AUS : la promesse d'hier telle quelle (hier : kv.uebersicht())
  async liste() { return kv.liste(); },
  async einstellungen() { return kv.einstellungen(); },

  async speichern(fahrzeug) {
    const neu = await kv.speichern(fahrzeug);
    if (dualSchreiben() && !d5EinSchreiber("fuhrpark"))
      await tSpeichern(neu).catch((e) => console.error("[fuhrpark] tables", e));
    return neu;
  },
  // 03.09.2026, R12/A13 — la facade PERDAIT l'akteur que `kv.loeschen(id, akteur)`
  // attend (implementation l.524) : le proces-verbal de la suppression signait
  // « System » ou l'acteur de session, jamais celui que l'appelant nomme. Un
  // vehicule, son assurance et un constat a 1 200 EUR partaient sous une
  // signature qui n'etait pas celle du geste (n°129 : la suppression NOMME).
  // 06.09.2026, S45/KONF2 — la facade porte aussi le TROISIEME argument : une
  // porte ne refuse que ce qu'elle RECOIT, et un relais qui laisse tomber le
  // droit rouvre la porte qu'on vient de fermer.
  async loeschen(id, akteur, opt) { return kv.loeschen(id, akteur, opt); },
  // 03.09.2026, R12/A10 — l'organe existe ici ; son point d'appel (le retrait
  // d'un Mitarbeiter, src/legacy/App.jsx l.9527) est HORS de ce Revier et
  // reste a cabler : voir `offen`.
  async mitarbeiterEntfernt(maId, akteur, name = null) { return kv.mitarbeiterEntfernt(maId, akteur, name); },

  async zuordnen(args) {
    // Miroir serveur = trigger sur fahrzeuge.aktueller_mitarbeiter_id —
    // sauté tant que le mapping mitarbeiter v1 ↔ uuid n'est pas câblé.
    if (fuhrparkBackend() === "tables")
      console.warn("[fuhrpark] Zuordnung tables übersprungen — mitarbeiter-uuid fehlt (Mapping kommt mit der Bascule tables)");
    const r = await kv.zuordnen(args);
    // 42 FZ-13 (T44), ETEINT : la colonne suit l'attribution quand le double
    // ecrivain tient la ligne. Best-effort, comme les autres miroirs : un
    // miroir qui tombe ne defait pas le geste deja ecrit au KV.
    if (aktuellerMaSchreibenAn() && tabellenHand())
      await tAktuellerMa(args && args.fahrzeugId, (r && r.mitarbeiterId) || null)
        .catch((e) => console.error("[fuhrpark] tables", e));
    return r;
  },

  // Zuordnung par période précise (Wortlaut §126) — KV modèle de lecture ; le
  // miroir tables (fahrzeug_zuordnungen von/bis) arrive avec la bascule.
  async zuordnungPeriodeSpeichern(args) {
    const r = await kv.zuordnungPeriodeSpeichern(args); if (args && args.mitarbeiterId && !args.bis && (!args.von || new Date(args.von) <= new Date())) sGet(FUHRPARK_KEY, null).then((x) => rueckholungErledigt(norm(x), args.fahrzeugId)).catch(() => {});   // A4 23.12 : déjà chez quelqu'un d'autre
    // 42 FZ-13 : SEULE une periode OUVERTE (`bis` vide) deplace le conducteur
    // courant — une periode bornee est de l'histoire, elle ne touche pas la colonne.
    if (aktuellerMaSchreibenAn() && !(args && args.bis) && tabellenHand())
      await tAktuellerMa(args && args.fahrzeugId, (r && r.mitarbeiterId) || null)
        .catch((e) => console.error("[fuhrpark] tables", e));
    return r;
  },
  async zuordnungPeriodeBearbeiten(args) { return kv.zuordnungPeriodeBearbeiten(args); },
  async zuordnungPeriodeLoeschen(args) { return kv.zuordnungPeriodeLoeschen(args); },

  async einstellungenSpeichern(args) {
    const e = await kv.einstellungenSpeichern(args);
    if (dualSchreiben())
      await tEinstellungen(e).catch((err) => console.error("[fuhrpark] tables", err));
    return e;
  },

  // P5 — Ereignisse & Kfz-Kosten (KV modèle de lecture ; le miroir tables
  // arrive avec la bascule, comme les autres écritures du module).
  // 06.09.2026 · K035 — les quatre 🗑 passent `a` TEL QUEL : un id nu comme
  // avant, ou le { id, rolle, schreibRechte } que l'écran injecte. Un relais
  // qui déplie l'objet rouvre la porte qu'on vient de fermer (S45, hooks.js).
  async ereignisSpeichern(args) { return kv.ereignisSpeichern(args); },
  async ereignisLoeschen(a) { return kv.ereignisLoeschen(a); },
  async kfzKostenSpeichern(args) { return kv.kfzKostenSpeichern(args); },
  async kfzKostenLoeschen(a) { return kv.kfzKostenLoeschen(a); },
  async versicherungSpeichern(args) { return kv.versicherungSpeichern(args); },
  async versicherungLoeschen(a) { return kv.versicherungLoeschen(a); },
  // Wortlaut 23.07 — Führerschein-DB / Protokolle signés / Pannen-Zyklus
  // (KV modèle de lecture ; miroir tables avec la bascule, comme le reste).
  async fuehrerscheinSetzen(maId, daten) { return kv.fuehrerscheinSetzen(maId, daten); },
  async fahrzeugDokumentAnlegen(args) { return kv.fahrzeugDokumentAnlegen(args); },
  async fahrzeugAnfrageStellen(args) { return kv.fahrzeugAnfrageStellen(args); },
  async fahrzeugAnfrageErledigen(args) { return kv.fahrzeugAnfrageErledigen(args); },
  async fahrzeugDokumentLoeschen(a) { return kv.fahrzeugDokumentLoeschen(a); },
  async protokollAnlegen(args) { return kv.protokollAnlegen(args); },
  // 04.09.2026, constructeur B — le PV signé se révoque (marqué, jamais effacé).
  async protokollWiderrufen(id, grund, wer, opt) { return kv.protokollWiderrufen(id, grund, wer, opt); },
  /** @rueckweg panneStatusSetzen — une panne signalée se referme par son statut. */
  async panneMelden(args) { return kv.panneMelden(args); }, async schadenMelden(args) { return schadenKv.schadenMelden(args); },   // T02 (12.11) : la méthode vit en fin de fichier (drehbuch cité par ligne)
  async panneStatusSetzen(id, patch) { return kv.panneStatusSetzen(id, patch); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const fuhrparkRepository = seriellesRepository(FUHRPARK_KEY, _fuhrparkRepositoryRoh, { nurLesen: ["uebersicht"],
  // 17.09.2026 — domaine `fuhrpark`. DEHORS : `mitarbeiterEntfernt` (cascade
  // de l'Austritt, G8-BEKANNT), et les deux LECTURES que d'autres modules
  // appellent (`liste` depuis Kraftstoff, `einstellungen`) — une lecture ne
  // se refuse pas.
  wache: torWache("fuhrpark", {
    ohneWache: ["mitarbeiterEntfernt", "liste", "einstellungen"],
  }),
});

// ============================================================
//  03.11.2026 (Inhaber, abends) — « pour le Fuhrpark, quand on fait
//  l'Übergabe-Protokoll, la voiture doit être automatiquement zugeordnet au
//  Mitarbeiter ».
//
//  DEUX GESTES, DEUX PORTES EXISTANTES, AUCUNE NOUVELLE. La pièce signée passe
//  par `protokollAnlegen` (sa garde, ses refus, son Verlauf) ; l'attribution
//  passe ENSUITE par `fuhrparkRepository.zuordnen` — la porte du select
//  « Aktueller Fahrer (sofort) » de `fzzuord`, avec sa `torWache`, son droit
//  `fuhrparkRechtFehler`, son CAS `erwartetMaId`, sa ligne
//  `zuordnung_angelegt` / `zuordnung_beendet` (vorher → nachher) et la cloche
//  au conducteur précédent. Rückgabe = le « — frei — » manuel (mitarbeiterId
//  null). Même homme : aucune écriture (la porte rend déjà sans écrire).
//
//  POURQUOI APRÈS ET PAS DEDANS. Les écritures sont sérialisées par clé : une
//  porte qui en appelle une autre DEPUIS sa file s'attendrait elle-même. Et
//  une seconde écriture dans le même geste serait rejouée AVEC la première
//  sur une collision CAS (`mitWiederholung`) — un PV en double. Le second pas
//  prend donc son tour dans la file, et le CAS dit ce qui a changé entre-temps
//  (« Fahrzeug wurde inzwischen X zugeordnet »), il ne l'écrase pas.
//
//  LE PV NE TOMBE JAMAIS AVEC L'ATTRIBUTION. Sans le droit (rôle nommé à qui
//  la maison a retiré « Fuhrpark »), ou si la porte refuse, la pièce RESTE
//  écrite, le résultat porte `zuordnung.status` et son motif, le Verlauf note
//  `zuordnung_nach_protokoll_offen`, et le Fuhrpark reçoit la cloche : quelqu'un
//  avec le droit doit finir le geste. Rien ne se tait.
// ============================================================
const _protokollNurPiece = pontRoh(fuhrparkRepository.protokollAnlegen);

async function protokollZuordnungFolgen(neu, p) {
  const plan = protokollZuordnungsPlan(neu);
  let vonName = plan.vorher;
  let zweitGrund = null;
  try {
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const offen = (S.zuordnungen || []).find((z) => z.fahrzeugId === neu.fahrzeugId && !z.bis);
    if (plan.vorher && offen && offen.mitarbeiterId === plan.vorher && clean(offen.mitarbeiterName)) vonName = clean(offen.mitarbeiterName);
    // R33 · 27.10 : la remise des clés ne bloque jamais — le motif du second
    // véhicule s'écrit tout seul, comme le PV le faisait.
    if (plan.schritt === "zuordnen" && fahrzeugAndersBesetzt(S, neu.fahrzeugId, plan.ziel))
      zweitGrund = `Übergabe per Protokoll ${berlinDatum(neu.ts || new Date().toISOString())}`;
  } catch { /* une lecture muette ne change pas le plan : la porte relira */ }
  const basis = { protokollId: neu.id, fahrzeugId: neu.fahrzeugId, kennzeichen: neu.kennzeichen,
    von: plan.vorher, vonName, an: plan.ziel, anName: plan.ziel ? (neu.maName || null) : null };
  if (plan.schritt === "unveraendert") return { ...basis, status: "unveraendert" };
  const offenBleibt = async (status, fehler) => {
    const z = { ...basis, ...(plan.schritt === "ohne_mitarbeiter" ? { anName: neu.maName || null } : {}), status, fehler };
    const m = protokollZuordnungMeldung(z);
    await spure({ aktion: "zuordnung_nach_protokoll_offen", ref: neu.fahrzeugId, akteur: neu.wer || null,
      vorher: vonName || null, nachher: z.anName || null,
      details: { protokollId: neu.id, kennzeichen: neu.kennzeichen, art: neu.art, status, grund: fehler || null } });
    fpMelden({ an: "dispo:fuhrpark", typ: "fz_protokoll", prioritaet: "hoch",
      titel: "Zuordnung nach Protokoll offen", text: m ? m.text : `${neu.kennzeichen} — ${fehler || status}`,
      id: `fz-protokoll-zuordnung:${neu.id}`, ziel: { view: "fzzuord" } });
    return z;
  };
  if (plan.schritt === "ohne_mitarbeiter")
    return offenBleibt("ohne_mitarbeiter", "Mitarbeiter nicht in der Liste");
  // LE DROIT EST CELUI DE `zuordnen`, jugé PAR `zuordnen` (sa `torWache`, puis
  // `fuhrparkRechtFehler`) : on lui passe le rôle de l'écran tel quel. Une
  // seule exception, et c'est celle de la garde de porte elle-même
  // (torwache.js : « mitarbeiter N'EST PAS UN PROFIL ») : le Mitarbeiter qui
  // signe SA remise ou SA restitution au QR (Wortlaut n°5, self-service) n'a
  // pas de profil Dispo à juger — sa signature, déjà gardée par Q58 dans
  // `protokollAnlegen`, est l'autorisation. Son rôle ne part donc pas.
  const rolle = p && istProfil(clean(p.rolle)) ? clean(p.rolle) : null;
  try {
    await fuhrparkRepository.zuordnen({ fahrzeugId: neu.fahrzeugId, mitarbeiterId: plan.ziel,
      mitarbeiterName: plan.ziel ? (neu.maName || null) : null, akteur: neu.wer || null,
      erwartetMaId: plan.vorher, rolle, schreibRechte: (p && p.schreibRechte) ?? null,
      ...(zweitGrund ? { grund: zweitGrund } : {}), protokollId: neu.id });
  } catch (e) {
    const msg = String((e && e.message) || e || "Nicht gespeichert");
    const recht = /^Kein Schreibrecht|^Keine Berechtigung/.test(msg);
    return offenBleibt(recht ? "kein_recht" : "fehlgeschlagen", msg);
  }
  return { ...basis, status: plan.ziel ? "zugeordnet" : "freigegeben" };
}

async function protokollIstHistorisch(neu) {
  try {
    const S = norm(await sGet(FUHRPARK_KEY, null)); const t = protokollWann(neu);
    return (S.protokolle || []).some((x) => x && x.id !== neu.id && x.fahrzeugId === neu.fahrzeugId && !x.widerrufen && protokollWann(x) > t);
  } catch { return false; }
}
fuhrparkRepository.protokollAnlegen = async function protokollAnlegen(p) {
  const neu = await _protokollNurPiece(p); if (neu && neu.schon) return { ...neu, zuordnung: null };   // FAUTE-FAHRZEUGE-01 : pièce déjà au dossier → la Zuordnung a déjà suivi, rien ne se rejoue
  // T08 : un protocole antidaté qui n'est PAS le dernier du véhicule raconte le passé — la Zuordnung d'aujourd'hui ne bouge pas.
  const zuordnung = neu.zeitpunkt && (await protokollIstHistorisch(neu)) ? null : await protokollZuordnungFolgen(neu, p);
  return { ...neu, zuordnung };
};
pontFrueh(fuhrparkRepository);   // K7 25.12 : la file du pont des Abläufe entend la méthode large, pas la pièce seule

// ============================================================
//  Seed DÉMO — 4 véhicules cohérents avec les Anfragen seedées du
//  module kraftstoff (fz-caddy = Dorian a1/a2 · fz-corsa = Fabian
//  a5 · fz-crafter = Timon a6, Bus SANS Verbrauch propre → il lit
//  l'Einstellung programmable 12,5 l/100 km) :
//    fz-caddy    Auto · zugeordnet Dorian · TÜV lointain (vert)
//    fz-corsa    Auto · zugeordnet Fabian · TÜV dans 21 j (orange)
//                + une Zuordnung CLOSE (Milan) dans l'historique
//    fz-crafter  Bus  · zugeordnet Timon  · Verbrauch = Einstellung
//    fz-sprinter Bus  · Werkstatt (notiz) · niemand zugeordnet
//  P5 : + Ereignisse (Panne/Unfall/Wartung/TÜV, dont le Getriebeschaden
//  du Sprinter) et Kfz-Kosten (Steuer/Versicherung/Leasing/Reparatur —
//  distincts des Kosten de la Verwaltung, remontent au Statistiker).
// ============================================================
export function seedeDemoFuhrpark(jetzt = new Date()) {
  const inTagen = (t) => isoDay(new Date(jetzt.getTime() + t * 86400000));
  const vor = (t) => new Date(jetzt.getTime() - t * 86400000).toISOString();

  const fahrzeuge = [
    { id: "fz-caddy", kennzeichen: "GG-JS 214", name: "VW Caddy", typ: "auto",
      verbrauch: 7.5, tuevBis: inTagen(420), status: "verfuegbar",
      mitarbeiterId: "enno-sandmark", notiz: null, createdAt: vor(400) },
    { id: "fz-corsa", kennzeichen: "GG-JS 305", name: "Opel Corsa", typ: "auto",
      verbrauch: 6.8, tuevBis: inTagen(21), status: "verfuegbar",
      mitarbeiterId: "arvid-brachfeld", notiz: null, createdAt: vor(400) },
    { id: "fz-crafter", kennzeichen: "GG-JS 88", name: "VW Crafter (Bus)", typ: "bus",
      verbrauch: null, tuevBis: inTagen(240), status: "verfuegbar",
      mitarbeiterId: "linus-tannreich", notiz: null, createdAt: vor(400) },
    { id: "fz-sprinter", kennzeichen: "GG-JS 152", name: "MB Sprinter (Bus)", typ: "bus",
      verbrauch: null, tuevBis: inTagen(150), status: "werkstatt",
      mitarbeiterId: null, notiz: "Getriebeschaden — Werkstatt Rodgau, Teil bestellt",
      createdAt: vor(400) },
  ];

  const zuordnungen = [
    // Historique clos : la Corsa était chez Milan avant Fabian.
    { id: "fzz-demo-0", fahrzeugId: "fz-corsa", mitarbeiterId: "sverre-morgental",
      mitarbeiterName: "Sverre Morgental", von: vor(180), bis: vor(30) },
    { id: "fzz-demo-1", fahrzeugId: "fz-caddy", mitarbeiterId: "enno-sandmark",
      mitarbeiterName: "Enno Sandmark", von: vor(120), bis: null },
    { id: "fzz-demo-2", fahrzeugId: "fz-corsa", mitarbeiterId: "arvid-brachfeld",
      mitarbeiterName: "Arvid Brachfeld", von: vor(30), bis: null },
    { id: "fzz-demo-3", fahrzeugId: "fz-crafter", mitarbeiterId: "linus-tannreich",
      mitarbeiterName: "Linus Tannreich", von: vor(60), bis: null },
  ];

  // Ereignisse : le Getriebeschaden du Sprinter (cohérent avec son statut
  // Werkstatt + notiz), un Unfall passé (Parkschaden Caddy), une Inspektion
  // (Crafter) et un TÜV/HU-Termin à venir (Corsa, dont le TÜV est proche).
  const ereignisse = [
    { id: "fpe-sprinter-getriebe", fahrzeugId: "fz-sprinter", typ: "panne",
      datum: inTagen(-4), beschreibung: "Getriebeschaden — Abschleppen + Werkstatt Rodgau, Teil bestellt",
      kosten: 2450, dateiId: null, fname: null, createdAt: vor(4) },
    { id: "fpe-caddy-unfall", fahrzeugId: "fz-caddy", typ: "unfall",
      datum: inTagen(-45), beschreibung: "Parkschaden hinten links — Stoßstange lackiert",
      kosten: 680, dateiId: null, fname: null, createdAt: vor(45) },
    { id: "fpe-crafter-inspektion", fahrzeugId: "fz-crafter", typ: "wartung",
      datum: inTagen(-20), beschreibung: "Inspektion + Ölwechsel (Jahresservice)",
      kosten: 390, dateiId: null, fname: null, createdAt: vor(20) },
    { id: "fpe-corsa-tuev", fahrzeugId: "fz-corsa", typ: "tuev",
      datum: inTagen(-2), beschreibung: "HU/AU-Termin vereinbart — TÜV läuft in 3 Wochen ab",
      kosten: 0, dateiId: null, fname: null, createdAt: vor(2) },
    { id: "fpe-caddy-reifen", fahrzeugId: "fz-caddy", typ: "wartung",
      datum: inTagen(-70), beschreibung: "Reifenwechsel Sommer → Winter",
      kosten: 120, dateiId: null, fname: null, createdAt: vor(70) },
  ];

  // Kfz-Kosten : les 4 arten (Steuer/Versicherung/Leasing/Reparatur), par
  // véhicule — DISTINCTES des Kosten de la Verwaltung (pas de double compte).
  // La Reparatur du Sprinter reprend le coût de son Ereignis (ereignisId).
  const kfzKosten = [
    { id: "fpk-caddy-steuer", art: "kfz_steuer", fahrzeugId: "fz-caddy",
      bezeichnung: "Kfz-Steuer VW Caddy (Jahr)", betrag: 168, datum: inTagen(-60), ereignisId: null, createdAt: vor(60) },
    { id: "fpk-corsa-steuer", art: "kfz_steuer", fahrzeugId: "fz-corsa",
      bezeichnung: "Kfz-Steuer Opel Corsa (Jahr)", betrag: 142, datum: inTagen(-60), ereignisId: null, createdAt: vor(60) },
    { id: "fpk-crafter-vers", art: "versicherung", fahrzeugId: "fz-crafter",
      bezeichnung: "Versicherung VW Crafter (Jahr)", betrag: 1180, datum: inTagen(-35), ereignisId: null, createdAt: vor(35) },
    { id: "fpk-sprinter-vers", art: "versicherung", fahrzeugId: "fz-sprinter",
      bezeichnung: "Versicherung MB Sprinter (Jahr)", betrag: 1240, datum: inTagen(-35), ereignisId: null, createdAt: vor(35) },
    { id: "fpk-sprinter-leasing", art: "leasing", fahrzeugId: "fz-sprinter",
      bezeichnung: "Leasingrate MB Sprinter (Monat)", betrag: 460, datum: inTagen(-12), ereignisId: null, createdAt: vor(12) },
    { id: "fpk-sprinter-reparatur", art: "reparatur", fahrzeugId: "fz-sprinter",
      bezeichnung: "Getriebe-Reparatur (siehe Ereignis)", betrag: 2450, datum: inTagen(-4), ereignisId: "fpe-sprinter-getriebe", createdAt: vor(4) },
    { id: "fpk-caddy-reparatur", art: "reparatur", fahrzeugId: "fz-caddy",
      bezeichnung: "Bremsbeläge vorne", betrag: 210, datum: inTagen(-15), ereignisId: null, createdAt: vor(15) },
  ];

  sSet(FUHRPARK_KEY, {
    fahrzeuge,
    zuordnungen,
    // Bus programmable (cahier §1) : 12,5 l/100 km — le Crafter (sans
    // Verbrauch propre) le reflète partout (Stepper ④, Leitstand, Recap).
    einstellungen: { verbrauchAuto: null, verbrauchBus: 12.5 },
    ereignisse,
    kfzKosten, fuehrerscheine: demoFuehrerscheine(jetzt),   // R33 : die Demo-Fahrer haben Führerscheine (Funktion am Dateiende)
  });

  try {
    queryClient.invalidateQueries({ queryKey: ["fuhrpark"] });
    queryClient.invalidateQueries({ queryKey: ["kraftstoff", "fahrzeuge"] });
  } catch { /* hors React */ }
}

// ============================================================
//  27.10.2026 · DOKUMENTE & BEFÄHIGUNGEN — LE PERMIS SE LIT AU LIEU.
//  Décision du Inhaber : le permis vit désormais dans « Dokumente &
//  Befähigungen » (`state:verwaltung`, type `typ-fuehrerschein`,
//  lib/befaehigungen.js). La sperre de remise, la Zuordnung, le QR et
//  l'écran le lisent là ; l'ancienne fiche (`state:fuhrpark.fuehrerscheine`)
//  reste le repli de qui n'y est pas encore. Une lecture tombée du lieu
//  laisse l'ancienne fiche seule : jamais moins que l'état d'avant. En fin de
//  fichier : ce fichier est cité par numéro de ligne.
// ============================================================
async function fuehrerscheineLesen(S) {
  let V;
  try { V = await sGet("state:verwaltung", null); } catch { V = null; }
  return fuehrerscheineSicht((S && S.fuehrerscheine) || {}, V);
}

/** 27.10.2026 · Dokumente & Befähigungen — le Fuhrpark pose le permis AU LIEU.
 *  En équipe : par la fonction serveur `befaehigung_fuehrerschein_setzen`
 *  (droit `sonder.fuehrerschein_pflegen` ; elle ne touche QUE la pièce du
 *  permis de cet homme). En démo, au poste seul ou sur un autre magasin : la même règle, écrite ici
 *  (`fuehrerscheinEinsetzen`). Un refus arrête tout : l'ancienne fiche n'est
 *  pas écrite seule, sinon les deux lieux diraient deux choses. */
async function fuehrerscheinInsZiel(maId, neu) {
  const sb = !DEMO && istTeamModus() ? await import("../../supabase.js") : null;
  if (sb && window.storage === sb.supabaseSpeicher) {   // le vrai serveur ; un autre magasin d'équipe (banc, hôte) suit la règle du lieu ci-dessous
    const { error } = await sb.supabase.rpc("befaehigung_fuehrerschein_setzen", {
      p_mitarbeiter_id: maId, p_nummer: neu.nummer, p_klasse: neu.klasse, p_gueltig_bis: neu.gueltigBis,
      p_privat_auto: !!neu.privatAuto, p_geprueft_von: neu.geprueftVon || null });
    if (error) throw new Error("Führerschein nicht gespeichert (Dokumente & Befähigungen): " + (error.message || error));
  } else {
    const V = await sGet("state:verwaltung", null); h3RegisterGeprueft();   // H3 · tour 4 : un registre tombé ne se réécrit pas avec la seule pièce du permis
    const W = fuehrerscheinEinsetzen(V, maId, neu, { heute: neu.geprueftAm, wer: neu.geprueftVon });
    if (W) await sSet("state:verwaltung", W);
  }
  try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
}

// ============================================================
//  R33 · 27.10.2026 — DIE DEMO-FAHRER HATTEN KEINEN FÜHRERSCHEIN.
//  Browser-Probe : « FÜHRERSCHEIN-DATENBANK (0/5) », drei fuhren trotzdem, und
//  jede Protokoll-Übernahme war in der Demo gesperrt. Koordinator : gültige
//  Führerscheine, realistische Klassen und Ablaufdaten, einer bald ablaufend
//  (Mitarbeiter 114, 40 Tage : « läuft … ab », orange, fahrbereit). Nur Demo-Daten,
//  erfundene Nummern. Am Dateiende : die Datei wird nach Zeilen zitiert.
// ============================================================
function demoFuehrerscheine(jetzt = new Date()) {
  const inTagen = (t) => isoDay(new Date(jetzt.getTime() + t * 86400000));
  const fs = (nummer, klasse, gueltigTage, geprueftVorTagen) => ({ nummer, klasse, gueltigBis: inTagen(gueltigTage),
    geprueftAm: inTagen(-geprueftVorTagen), geprueftVon: "Fuhrpark (Demo)", privatAuto: false });
  return {
    "enno-sandmark": fs("DEMO-B0714-DH", "B", 1580, 120),
    "arvid-brachfeld": fs("DEMO-B0922-FN", "B", 40, 30),
    "linus-tannreich": fs("DEMO-C1E0311-TN", "C1E", 910, 60),    // fährt den Crafter
    "sverre-morgental": fs("DEMO-BE0517-MA", "BE", 1490, 180),
    "joris-fernbach": { ...fs("DEMO-B1103-BB", "B", 2400, 200), privatAuto: true },
  };
}

// ------------------------------------------------------------
// T02 · posé EN FIN DE FICHIER : le drehbuch du Gate Sweep cite ce fichier par
// numéro de ligne ; rien n'est inséré au-dessus d'une ligne citée.
const schadenKv = {
  // ============================================================
  //  T02 (12.11.2026) — Schaden / Unfall sur TOUT véhicule que le MA a utilisé
  //  (schadenMelden.js). Même cycle que la panne : `typ: "panne"`, la nature
  //  dans `schadenArt`, le moment déclaré dans `zeitpunkt` (passé, 7 jours au
  //  plus sans motif). Équipe : la porte serveur rejuge (fuhrpark_schaden_melden).
  // ============================================================
  async schadenMelden({ fahrzeugId, maId, maName, art, beschreibung, zeitpunkt = null, ort = null, spaetGrund = null,
    fotoId = null, clientRequestId = null, nachgeholt = false }) {
    const S = norm(await sGet(FUHRPARK_KEY, null));
    const fz = S.fahrzeuge.find((f) => f.id === fahrzeugId);
    if (!fz) throw new Error("Fahrzeug wählen");
    const fg = await sGet("state:fahrgemeinschaften", null);
    const hf = schadenHandfahrtAn() ? await sGet("state:fahrgemeinschaft", null) : null; const genutzt = genutzteFahrzeuge({ fp: S, fahrgemeinschaften: (fg && fg.fahrgemeinschaften) || [], fahrten: (hf && Array.isArray(hf.fahrten) && hf.fahrten) || [], ma: { id: maId, name: maName } });   // NUIT 21.11 (n°178) : sous clé, les Fahrten saisies à la main comptent
    const jetzt = new Date();
    const f = schadenFehler({ art, beschreibung, zeitpunkt, spaetGrund, fahrzeugId, genutzt, jetzt });
    if (f) throw new Error(f);
    const ruf = clean(clientRequestId) || null;
    const gleicherRuf = ruf && S.ereignisse.find((x) => x && x.clientRequestId === ruf);
    if (gleicherRuf && !nachgeholt) return gleicherRuf;   // Z3 26.12 : `nachgeholt` = la Meldung était arrivée, sa réponse non : la cloche du Fuhrpark et la ligne du Verlauf n'étaient jamais parties
    const zp = zeitpunkt ? new Date(zeitpunkt).toISOString() : jetzt.toISOString();
    const datum = berlinTag(new Date(zp));
    let monatZu = null; if (schadenMonatZuWarnungAn()) { try { if (await abschlussRepository.istGeschlossen(datum.slice(0, 7))) monatZu = datum.slice(0, 7); } catch { monatZu = null; } } else await monatsWache(datum, "Schaden melden");   // NUIT 21.11 (n°179) : sous clé, le mois clos n'arrête plus la déclaration — il se DIT (écran, cloche, Verlauf) ; aucune écriture de paie
    const neu = { id: uid(), fahrzeugId, typ: "panne", schadenArt: art, datum, zeitpunkt: zp,
      beschreibung: clean(beschreibung), kosten: null, fotoId: fotoId || null, ort: clean(ort) || null,
      spaetGrund: clean(spaetGrund) || null, panneStatus: "gemeldet", meldungVon: clean(maName) || null, meldungMaId: maId || null,
      clientRequestId: ruf, createdAt: jetzt.toISOString() };
    const tuer = gleicherRuf ? { gesendet: true, ereignis: gleicherRuf } : !DEMO && istTeamModus() ? await schadenTuerSenden({ ereignis: neu }) : null;
    const geschrieben = tuer && tuer.gesendet && tuer.ereignis ? tuer.ereignis : neu;
    if (!(tuer && tuer.gesendet)) await sSet(FUHRPARK_KEY, { ...S, ereignisse: [...S.ereignisse, neu] });
    await spure({ aktion: "panne_gemeldet", ref: geschrieben.id, akteur: geschrieben.meldungVon || null, ...(ruf ? { id: `fz-schaden-${ruf}`, ts: geschrieben.createdAt || undefined } : {}),
      vorher: null, nachher: geschrieben.panneStatus, dateien: geschrieben.fotoId ? [geschrieben.fotoId] : undefined,
      details: { fahrzeugId, kennzeichen: fz.kennzeichen, datum, zeitpunkt: zp, art, ort: geschrieben.ort,
        beschreibung: geschrieben.beschreibung, meldungVon: geschrieben.meldungVon, meldungMaId: geschrieben.meldungMaId,
        spaetGrund: geschrieben.spaetGrund, ...(monatZu ? { monatGeschlossen: monatZu } : {}) } });
    await fpMelden({ an: "dispo:fuhrpark", typ: "fz_panne", prioritaet: "hoch",
      titel: `${SCHADEN_ART_WORT[art]} gemeldet`, text: `${fz.kennzeichen} · ${clean(maName) || "—"} — ${clean(beschreibung).slice(0, 90)}` + (monatZu ? ` · Monat ${monatZu} abgeschlossen` : ""),
      id: `fz-panne:${geschrieben.id}`, ziel: { view: "fzereignis" } });
    return monatZu ? { ...geschrieben, monatGeschlossen: monatZu } : geschrieben;
  },
};

// ============================================================
//  12.11.2026 · PR-verw-c-08 (M2.smart-f1, ordre M2) — LA FICHE VÉHICULE,
//  CÔTÉ DONNÉES. L'écran envoie `vorher` (REV-FUHRPARK 11) : seuls les champs
//  touchés s'écrivent. Un appelant SANS `vorher` réécrivait les dix champs :
//  le TÜV 2028 et le statut « werkstatt » posés par B revenaient à 2026 et
//  « verfuegbar » quand A n'avait touché qu'à la Notiz.
//  VERROU OPTIMISTE : chaque fiche porte `fassung` (absente = 0), avancée de 1
//  à chaque enregistrement de la fiche ; une fiche envoyée sans `vorher` dont
//  la `fassung` n'est plus celle du magasin est refusée.
//  INTERRUPTEUR `read_from["fuhrpark.fiche_fassung"] = "ein"` ; absent ou
//  toute autre valeur : AUS, la porte d'hier au bit près.
//  Fiche : docs/schalter/fuhrpark-fiche-fassung.md.
// ============================================================
const FUHRPARK_FASSUNG = "fuhrpark.fiche_fassung";
const FAHRZEUG_VERALTET = "Das Fahrzeug wurde inzwischen geändert — bitte neu öffnen";
function fuhrparkFassungAn() {
  try { const k = verwCKarte(); return !!k && k[FUHRPARK_FASSUNG] === "ein"; } catch { return false; }
}
const fahrzeugFassung = (x) => { const v = Number(x && x.fassung); return Number.isFinite(v) && v > 0 ? v : 0; };
function fahrzeugFassungPruefen(alt, fahrzeug) {
  if (!fuhrparkFassungAn() || !fahrzeug || fahrzeug.vorher) return;
  if (fahrzeugFassung(fahrzeug) !== fahrzeugFassung(alt)) throw new Error(FAHRZEUG_VERALTET);
}
function fahrzeugFassungWeiter(alt) {
  return fuhrparkFassungAn() ? { fassung: fahrzeugFassung(alt) + 1 } : {};
}

// ============================================================
//  NUIT 21.11.2026 · M8.fuhrpark · n°160 (VIVANT en prod, notifications = tables) — LA CLOCHE « Fahrzeug-Anfrage » DU
//  FUHRPARK SE RETIRE À LA RÉPONSE. fahrzeugAnfrageStellen la pose chez dispo:fuhrpark sous `fz-anfrage:<id>` ; la réponse
//  (fahrzeugAnfrageErledigen, ou la clôture par suppression du véhicule) partait chez le MA sous le MÊME id et rien ne
//  retirait celle du Fuhrpark (en tables : ouverte pour toujours ; en KV : écrasée par collision d'ids, pas par un retrait).
//  Clé NEUVE AUS : read_from["fuhrpark:anfrage_glocke_weg_1121"] === "an" (fiche docs/schalter/fuhrpark-anfrage-glocke-weg-1121.md).
//  AN : retrait de `fz-anfrage:<id>` (id exact) PUIS la réponse sous un id PROPRE `fz-anfrage-antwort:<id>` — un retrait Dispo
//  vise l'id chez TOUS les destinataires (notify/index.ts), il ne doit jamais toucher la réponse. Le tout en tâche de fond :
//  le geste n'attend pas ses cloches ; un retrait qui pend est borné (FZ_ANFRAGE_GLOCKE_FRIST_MS), un retrait en échec
//  n'empêche pas la cloche du MA. AUS : la prod, appel pour appel.
// ============================================================
export const FZ_ANFRAGE_GLOCKE_WEG_SCHALTER = "fuhrpark:anfrage_glocke_weg_1121";
export const FZ_ANFRAGE_GLOCKE_FRIST_MS = 4000;
export function fzAnfrageGlockeWegAn() {
  try { return fpSchalterAn(FZ_ANFRAGE_GLOCKE_WEG_SCHALTER) === true; } catch { return false; }
}
// L'envoi lui-même reste écrit à l'appel (`fpMelden({...})`, lu par le balayage gate-sweep) ; ce helper ne choisit que l'id et l'ordre.
function fzAnfrageAntworten(anfrageId, senden) {
  if (!fzAnfrageGlockeWegAn()) { senden("fz-anfrage:" + anfrageId); return; }
  let weg;
  try { weg = Promise.resolve(notificationsRepository.zurueckziehenAlle(["fz-anfrage:" + anfrageId])); }
  catch (e) { weg = Promise.reject(e); }
  const frist = new Promise((r) => { const t = setTimeout(r, FZ_ANFRAGE_GLOCKE_FRIST_MS); if (t && t.unref) t.unref(); });
  Promise.race([weg.catch((e) => console.warn("[fuhrpark] fz-anfrage zurückziehen", e)), frist])
    .then(() => senden("fz-anfrage-antwort:" + anfrageId));
}

// ============================================================
//  NUIT 21.11.2026 · M8.fuhrpark · n°142 — meldeZuordnung : LA CLOCHE CONTRAIRE DE LA PAIRE SE RETIRE. Le nouveau conducteur
//  reçoit `fz-zuordnung:<F>:<MA>`, l'ancien `fz-entzug:<F>:<MA>` ; rien ne retirait la cloche contraire de la même paire
//  (après M1 → M2, M1 lisait « zugeordnet » ET « nicht mehr zugeordnet » ; rendue à M1, il lisait encore « entzogen »).
//  Clé NEUVE AUS : read_from["fuhrpark:glocke_gegenteil_zurueck_1121"] === "an" (fiche docs/schalter/fuhrpark-glocke-gegenteil-zurueck-1121.md).
//  AN : retrait de `fz-entzug:<F>:<neu>` (Zuordnung EN COURS seulement : une période bornée est de l'historique) et de
//  `fz-zuordnung:<F>:<alt>` quand l'ancien est prévenu. Ids par paire : un retrait Dispo (tous destinataires) ne touche
//  personne d'autre. En tâche de fond : le geste n'attend pas. AUS : la prod, appel pour appel.
//  Empilé sur le n°160 (même fichier) : l'import fpSchalterAn est partagé.
// ============================================================
export const FZ_GLOCKE_GEGENTEIL_SCHALTER = "fuhrpark:glocke_gegenteil_zurueck_1121";
export function fzGlockeGegenteilAn() {
  try { return fpSchalterAn(FZ_GLOCKE_GEGENTEIL_SCHALTER) === true; } catch { return false; }
}
function fzGegenteilWeg(fahrzeug, neuMaId, altMaId, bis) {
  if (!fzGlockeGegenteilAn() || !fahrzeug || !fahrzeug.id) return;
  const ids = [];
  if (neuMaId && !bis) ids.push(`fz-entzug:${fahrzeug.id}:${neuMaId}`);
  if (altMaId && altMaId !== neuMaId) ids.push(`fz-zuordnung:${fahrzeug.id}:${altMaId}`);
  if (!ids.length) return;
  try { Promise.resolve(notificationsRepository.zurueckziehenAlle(ids)).catch((e) => console.warn("[fuhrpark] Gegenteil-Glocke", e)); }
  catch (e) { console.warn("[fuhrpark] Gegenteil-Glocke", e); }
}
import { wagenBeiPerson, rueckholMeldung, rueckholIdsWeg, fahrtenGelesen, rueckholSpur, rueckholungBestaetigt } from "./austrittRueckholung1223.js"; import { gleichzeitigAn, gleichzeitigeFelder, gleichzeitigFehler, wertNorm } from "./gleichzeitig.js"; import { panneWerkstattAn, fahrzeugeNachPanne, fahrzeugeNachReparatur } from "./panneWerkstatt1213.js";   // Z1 N3 (13.12) — import en bas (aucune ligne citée ne bouge)
import { fix403Tor } from "../../lib/fix403.js"; import "./schadenWarten.js"; /* MA-TELEFON 23.12 : le rejeu écoute dès que le Fuhrpark est chargé */   // ROUGES 403 (18.12) — import en bas (aucune ligne citée ne bouge)
/** A4 23.12 — la demande « Fahrzeug und Schlüssel zurückholen » se retire : protocole signé ou nouveau conducteur. En tâche de fond. */
function rueckholungErledigt(S, fahrzeugId) {
  const ids = rueckholIdsWeg(S, fahrzeugId); if (!ids.length) return;
  try { Promise.resolve(notificationsRepository.zurueckziehenAlle(ids)).catch((e) => console.warn("[fuhrpark] Rückhol-Glocke", e)); } catch (e) { console.warn("[fuhrpark] Rückhol-Glocke", e); }
}
/** A4 23.12 — « Fahrzeug und Schlüssel sind zurück », dit par le Fuhrpark quand la personne partie ne signe plus. Même droit que le Protokoll ; la ligne d'historique reste. */
fuhrparkRepository.rueckholungZurueck = async ({ fahrzeugId, rolle = null, schreibRechte = null, akteur = null } = {}) => {
  const rf = fuhrparkRechtFehler(rolle, schreibRechte); if (rf) throw new Error(rf);
  const alt = norm(await sGet(FUHRPARK_KEY, null)), r = rueckholungBestaetigt(alt, fahrzeugId, { wer: typeof akteur === "string" ? akteur : "" });
  if (!r) return { schon: true };
  await sSet(FUHRPARK_KEY, { ...alt, zuordnungen: r.S.zuordnungen, fahrzeuge: r.S.fahrzeuge }); rueckholungErledigt(r.S, fahrzeugId);
  await spure({ aktion: "fahrzeug_zurueck", ref: fahrzeugId, akteur: akteur || null, vorher: r.z.mitarbeiterId || null, nachher: "zurück", details: { fahrzeugId, mitarbeiterId: r.z.mitarbeiterId || null } });
  return { schon: false };
};
