// ============================================================
//  Repository Unterkunft — cahier §9 (Bloc 3.1).
//  state:unterkunft = { unterkuenfte: [...] } — source unique du module.
//  Chaque opération passe par la trace universelle (cahier §1) : quoi,
//  quand, qui, ancien → nouveau, motif. Écritures sérialisées.
// ============================================================
import { sGet, sSet, seriellesRepository, aufSchreiben } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { torWache } from "../../lib/torwache.js"; import { pontEnde } from "../../lib/vernetzung/pontHoerer.js";   // LOT 57 : le pont (clé vernetzung:pont_1218, AUS : rien)
import { clean, euro, gleicherName } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { isoDay, heuteIso, monthKey, revDate, anzeigeTag } from "../../lib/dates.js";
// F2 (update 13, Wortlaut 219) : la règle de validité et le mois touché par
// une décision d'Unterkunft vivent dans la logique pure, jamais dans la porte.
import { entscheidungFehler, entscheidungMonat, parameterMitStandard, bestaetigerPruefen,
  FAHRT_REGELN, UNTERKUNFT_SCHRITTE, schrittFehler, kandidatFehler, SCHRITT_TEXT, schrittVon,
  KANDIDAT_VERKNUEPFUNGEN, AUSWAHL_GRUENDE } from "./entscheidung.js";
import { TANK_PRUEFUNG_FELDER } from "./tankgeld.js";
// CONCEPT §8 : les deux valeurs que la mobilite peut prendre, d une seule source.
import { MOBILITAET } from "./neubewertung.js";
// WORTLAUT 322 : la source d'un candidat (la machine ou une main) a UNE liste,
// et c'est celle de la Prüfung — la porte n'en tient pas une seconde.
import { KANDIDAT_QUELLEN } from "./pruefung.js";
import { unterkunftFehler, deckt, tagVorher, kapazitaetsBilanz,
  zuordnungFehler, anteilSummeFehler, vertragFehler, zahlungFehler, regelnMitStandard, monateVon,
  vertragBezeichnung,
  // 04.09.2026, ronde ABC — décision C1 : les lits nommés et leur avertissement.
  bettKonflikte, bettWarnungText,
  // 05.09.2026 · S53 — la même tête dans DEUX maisons les mêmes nuits.
  hausKonflikte, hausWarnungText,
  // PR-dispo-c-09 (r28) : la maison pleine et le même homme deux fois.
  platzBelegung, platzWarnungText, selbeKopf, zeitraumUeberlappt,
  // 05.09.2026 · S98 — la relance 168 h : la règle vit dans logic.js, cette
  // porte ne fait que l'appliquer et sonner.
  nachfassLage, nachfassFaelligAm, NACHFASS_STUNDEN, vertragStornoFehler, vertragStorniert, VERTRAG_STORNIERT, zuordnungDoppel, vertraegeImZeitraum, monatsEnde, planSollImMonat, datumDe, ukName } from "./logic.js";   // UK-05 : planSollImMonat
import { notificationsRepository } from "../notifications/repository.js"; import { raeumeBettDoppelt, bettGlockeTraeger } from "./bettGlocke.js"; import { glockeErledigtRaeumtAn, glockeIdWennAn } from "../notifications/erledigtRaeumt.js";   /* n°1061-a */
import { zahlungKlaerungMelden } from "./zahlungKlaerung.js";   // F4 (vague 3, C17) : Klärung → décideur (AUS)
import { schalterAn } from "../../data/backendFlag.js"; import { meldenOhneHausPruefen } from "./meldenNurMitHaus.js"; import { belegungZwilling, zahlungZwilling } from "./zweiKlicks.js";   // UK-11 : unterkunft:austritt_monat_zu
// Ordre du 24.10 : la Weg-Toleranz du Tankgeld, lue à la PORTE du module
// Kraftstoff et injectée dans les Regeln de l'Entscheidung à la lecture —
// une seule valeur, une seule autorité (voir _entscheidungRegeln.lesen).
import { kraftstoffRepository } from "../kraftstoff/repository.js";
import { wegToleranzWert } from "../kraftstoff/wegToleranz.js";
// 05.09.2026 · S98 — la relance 168 h a sa garde À LA PORTE. Six profils
// ouvrent l'écran Unterkunft (DISPO_ALLOW), cinq seulement écrivent le
// domaine (SCHREIB_BEREICHE) : la matrice, jamais une liste en dur.
import { darfSchreiben, maAnsichtSchreibrecht, MA_ANSICHT_SPERRWORT } from "../../lib/roles.js";
// 04.09.2026, constructeur R6 — le verrou du mois clos. L'audit
// ENTSCHEIDUNGEN-OHNE-RUECKWEG (§« LE MOIS CLOS ») a compté « unterkunft »
// parmi les domaines qui écrivent sur un mois payé sans le savoir. Une
// Zahlung de loyer d'un mois CLOS ne se retire plus en silence.
import { abschlussRepository } from "../abschluss/repository.js"; import { hausInDenKorb } from "./papierkorb1224.js"; import { planKontext, monateSperrePruefenMit, zahlungenPlanenMehrereMit } from "./planSammel.js"; import { tagSetzenMonate, belegungPatchMonate, auszugMonate, wiederOeffnenMonate, vertragPatchMonate, vertragGeldNorm, anlegenMonate, sperrRat, ZEITRAUM_RAT, kostenPatchMonate, loeschenMonate } from "./monatsTore.js";

export const UNTERKUNFT_KEY = "state:unterkunft";   /* n°606 d3-05 → */ import { schalterAn as schalterAnKarte } from "../../lib/schalterKarte.js"; function ukLeereEingabeAn() { try { return schalterAnKarte("unterkunft:leere_eingabe_1123") === true; } catch { return false; } }   /* n°606 d3-04 → */ import { schalterAn as schalterAnKarteTag } from "../../lib/schalterKarte.js"; function ukTagHausFehltAn() { try { return schalterAnKarteTag("unterkunft:tag_haus_fehlt_1123") === true; } catch { return false; } }   // clé unterkunft:leere_eingabe_1123 : AN = à vide, le refus écrit (« Beginn (von) ist Pflicht. », « Monat ist Pflicht. ») ; AUS = le TypeError d'avant
export const UNTERKUNFT_QK = ["unterkunft"];

/** 03.09.2026, agents (R13) — la borne de debut d'une Belegung, lue comme
 *  partout ailleurs dans le module (jour ISO, sans l'heure). */
const tagVon = (b) => String((b && b.von) || "").slice(0, 10);

// ------------------------------------------------------------
//  UK-11 (14.11.2026, décision du propriétaire) — AUSTRITT AVEC UN LIT DANS UN
//  MOIS CLOS. Avant : le premier mois clos rencontré refusait LE RETRAIT ENTIER
//  (tout ou rien, TRAIN 5 · porte ⑯), et les lits libérables restaient occupés.
//  Désormais, sous `read_from["unterkunft:austritt_monat_zu"] = "an"` :
//  le séjour du mois clos GARDE son lit et part dans `gesperrt` (une cloche le
//  nomme), les autres lits se libèrent comme avant. AUS : rien ne change.
// ------------------------------------------------------------
export const AUSTRITT_MONAT_ZU_SCHALTER = "unterkunft:austritt_monat_zu";
export const austrittMonatZuAn = () => { try { return schalterAn(AUSTRITT_MONAT_ZU_SCHALTER); } catch { return false; } };
/** La cloche des lits GARDÉS : un seul envoi, id déterministe (« 5 cloches, aucun doublon », S33). */
async function ukAustrittGesperrtMelden(maId, gesperrt) {
  if (!gesperrt.length) return;
  await melde({ id: `uk-austritt-monat-zu:${maId}`, an: "dispo:unterkunft",
    typ: "unterkunft_austritt_monat_zu", prioritaet: "wichtig",
    titel: "Bett bleibt belegt — Monat geschlossen",
    text: gesperrt.map(({ u, b }) => `${u.name || "—"}${b.bett ? ` · Bett ${b.bett}` : ""}`).join(" · ")
      + ` — ${gesperrt[0].b.name || maId} wurde aus dem Datencenter entfernt; der Monatsabschluss muss zuerst geöffnet werden.`,
    ziel: { view: "unterkunft" } });
}

/** 04.09.2026, constructeur R6 — LE VERROU DU MOIS CLOS, une seule fois.
 *  Modelé sur `korrekturKontext` (durchfuehrung/repository.js l.99-106) :
 *  un magasin illisible ou une date inconnue ne se transforment JAMAIS en
 *  refus — l'absence de donnée n'est pas une preuve de faute. */
async function monatSperrePruefen(monat, was) {
  const m = String(monat || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m)) return;
  let geschlossen;
  try { geschlossen = await abschlussRepository.istGeschlossen(m); }
  catch { return; }
  if (geschlossen) {
    // LOT 524 : le refus porte le mois qu'il nomme, pour qu'un appelant qui
    // parcourt plusieurs mois (planErzeugen) le distingue d'une autre panne.
    const fehler = zuFehler(`Monat ${m} ist geschlossen — ${was} nicht mehr möglich. Erst den Monatsabschluss öffnen.`);
    fehler.monatGeschlossen = m; const rat = arguments[2]; if (rat) fehler.message += " " + (await sperrRat(m, rat, (x) => abschlussRepository.istGeschlossen(x))); // TRAIN 5 : le refus DIT QUOI FAIRE (le conseil, cinq langues : monatsTore.js) — 3e argument lu par `arguments` : la signature l.56 est figée AU CARACTÈRE par befunde-01 (LAUF 4)
    throw fehler;
  }
}

// ============================================================
//  UK-10 · 14.11.2026 (l4c-d1/d3) — UNE ÉCHÉANCE SANS MOIS ÉCHAPPAIT AU
//  VERROU DU MOIS CLOS.
//
//  `planen` écrit `monat: daten.monat || ""` et `zahlungFehler` n'exige pas
//  ce champ : une échéance peut donc naître SANS mois. `monatSperrePruefen`
//  rend la main en silence sur une chaîne qui n'a pas la forme AAAA-MM
//  (l.87) — encaisser, corriger ou supprimer une telle échéance passait
//  donc à travers un mois CLOS, sans un mot. La date d'échéance, elle, est
//  toujours là (`faelligAm`), et c'est le mois où l'argent est dû.
//
//  LE REFUS EST NEUF — il ferme un chemin qui passait hier — DONC IL PASSE
//  PAR UN INTERRUPTEUR. AUS : exactement le comportement d'aujourd'hui.
//  Une échéance qui PORTE son mois n'est jamais concernée : le repli ne
//  joue que sur le vide.
// ============================================================
export const ZAHLUNG_MONAT_FALLBACK_SCHALTER = "unterkunft:zahlung_monat_fallback";
function zahlungMonat(z) {
  const m = String((z && z.monat) || "").slice(0, 7);
  if (/^\d{4}-\d{2}$/.test(m)) return m;
  try { if (!schalterAn(ZAHLUNG_MONAT_FALLBACK_SCHALTER)) return m; } catch { return m; }
  return String((z && z.faelligAm) || "").slice(0, 7);
}

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// 04.11.2026 · AUD-D12-011 — « Anlegen » 5,0 s : le PRÉFIXE relisait les neuf lectures du module pour UNE clé écrite. La porte relit la clé ÉCRITE (bus `aufSchreiben`) ;
// sans trace de ce qui a été écrit, elle retombe sur la racine LITTÉRALE ["unterkunft"] (contrat du banc interaktion.invalidation-clefs, n°39 : « immédiatement »).
const UK_GESCHRIEBEN = new Set(); try { aufSchreiben((k) => { if (typeof k === "string" && k.includes("state:unterkunft")) UK_GESCHRIEBEN.add(k.slice(k.indexOf("state:unterkunft"))); }); } catch { /* banc sans bus */ }
const ukQks = (k) => ({ "state:unterkunft": [UNTERKUNFT_QK], "state:unterkunft_zuordnungen": [["unterkunft", "zuordnungen"]], "state:unterkunft_vertraege": [["unterkunft", "vertraege"]], "state:unterkunft_zahlungen": [["unterkunft", "zahlungen"]], "state:unterkunft_regeln": [["unterkunft", "regeln"]], "state:unterkunft_entscheidungen": [["unterkunft", "entscheidungen"], ["unterkunft", "entscheidung-kandidaten"], ["unterkunft", "entscheidung-roh"]], "state:unterkunft_entscheidung_regeln": [["unterkunft", "entscheidung-regeln"]], "state:unterkunft:elmarke": [["unterkunft", "el-marke"]] })[k] || null;
const invalidiere = () => { try {
    const je = [...UK_GESCHRIEBEN].map(ukQks); UK_GESCHRIEBEN.clear();
    if (!je.length || je.some((q) => !q)) queryClient.invalidateQueries({ queryKey: ["unterkunft"] });
    else for (const qk of je.flat()) queryClient.invalidateQueries({ queryKey: qk, exact: true });
    queryClient.invalidateQueries({ queryKey: ["statistik"] });   // Konzept 07.08, pas ⑥ : la Statistik lit loyers, Zuordnungen et Verträge
  } catch { /* hors React */ } };

const _roh = {
  async liste() {
    const s = await sGet(UNTERKUNFT_KEY, {});
    return Array.isArray(s.unterkuenfte) ? s.unterkuenfte : [];
  },

  async anlegen(daten, akteur) {
    const fehler = unterkunftFehler(daten);
    if (fehler) throw new Error(fehler);
    const u = { id: rid(), name: daten.name, adresse: daten.adresse || "",
      baustelle: daten.baustelle || "", entfernungKm: +daten.entfernungKm || 0,
      plaetze: +daten.plaetze || 0, kostenMonat: +daten.kostenMonat || 0,
      vertragsBeginn: daten.vertragsBeginn || "", vertragsEnde: daten.vertragsEnde || "",
      // Bloc 24 : coordonnées (contact), propriétaire, remarques, documents.
      kontakt: daten.kontakt || "", eigentuemer: daten.eigentuemer || "",
      notiz: daten.notiz || "", dateien: Array.isArray(daten.dateien) ? daten.dateien : [],
      // Konzept 07.08 §5A : type, joignabilité, fenêtre de disponibilité,
      // statut décidé (« Nicht verfügbar » / « Beendet » se choisissent).
      typ: daten.typ || "", telefon: daten.telefon || "", email: daten.email || "",
      verfuegbarVon: daten.verfuegbarVon || "", verfuegbarBis: daten.verfuegbarBis || "",
      status: daten.status || "Aktiv",
      // 04.09.2026, ronde ABC — DÉCISION C1 : LES LITS SE NOMMENT. Sans
      // saisie, la maison garde ses B1…B{plaetze} (dérivés à la lecture par
      // `bettenListe`) : rien à migrer, tout le parc déjà saisi se lit.
      betten: Array.isArray(daten.betten) ? daten.betten.map((b) => clean(b)).filter(Boolean) : [],
      belegungen: [], zahlungen: [], ts: new Date().toISOString() };
    const alt = await _roh.liste();
    // 17.09.2026 (Gate Sweep ⑦) — LA MEME MAISON N'EST PAS DEUX MAISONS. Un
    // second envoi du formulaire (reseau lent, double clic) ouvrait une
    // seconde fiche au meme nom et a la meme adresse : deux parcs, deux
    // capacites, et la repartition des loyers coupee en deux. On rend celle
    // qui existe deja.
    const zwilling = alt.find((x) => x
      && clean(x.name) === clean(u.name) && clean(x.adresse) === clean(u.adresse));
    if (zwilling) return zwilling;
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: [...alt, u] });
    await logEreignis({ domaene: "unterkunft", aktion: "angelegt", akteur, ref: u.id,
      details: { name: u.name, adresse: u.adresse } });
    invalidiere();
    return u;
  },

  async aendern(id, patch, akteur, gzOpt = null) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) throw new Error("Unterkunft nicht gefunden."); if (gzOpt && gzOpt.basis && gleichzeitigAn()) { const behalten = new Set(gzOpt.behalten || []); const gz = gleichzeitigeFelder({ felder: Object.keys(patch || {}).filter((k) => !behalten.has(k)), vorher: gzOpt.basis, meins: patch, aktuell: u }); if (gz.length) throw gleichzeitigFehler(gz, u); }   /* fix:fuhrpark_gleichzeitig_1218 (AUS = rien lu) : la même maison changée dans deux onglets → rien ne s'écrit, l'écran demande */
    const neu = { ...u, ...patch, id: u.id, belegungen: u.belegungen, zahlungen: u.zahlungen || [] };
    const fehler = unterkunftFehler(("vertragsBeginn" in (patch || {}) || "vertragsEnde" in (patch || {})) ? neu : { ...neu, vertragsEnde: "" }); if (!fehler) { let bekannt; try { bekannt = (await abschlussRepository.list()) || {}; } catch { bekannt = {}; } for (const m of kostenPatchMonate({ alt: u, neu, vertraege: await _vertraege.liste(), monate: Object.keys(bekannt) })) await monatSperrePruefen(m, "Unterkunft ändern"); } // TRAIN 5 · porte ⑭ : un mois clos qui RELIRAIT la fiche (repli kostenMonat de monatsKostenAm, aucun contrat ne couvre) est demandé — calcul : monatsTore.js ; la forme d'abord, pour que chaque refus nomme sa faute ; un magasin illisible vaut ouvert
    if (fehler) throw new Error(fehler);
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "geaendert", akteur, ref: id,
      details: { felder: Object.keys(patch || {}) } });
    invalidiere();
    // n°315 — RETRAIT SEULEMENT, et c'est délibéré. Relever `plaetze` règle le
    // débordement : l'avis doit partir. L'ABAISSER en créerait un — mais poser
    // une cloche là où ce chemin n'en posait aucune serait un changement de
    // comportement, pas une réparation. On ne retire donc que ce qui n'a plus
    // d'objet ; ANNONCER reste le métier des Zuordnungen.
    try {
      const b = kapazitaetsBilanz(neu, await _zuordnungen.liste(), new Date());
      if (!(b.ueberplant || b.ueberbelegt)) await zieheKapazitaetZurueck(id);
    } catch (e) { console.warn("[unterkunft] Kapazität nach Änderung", e); }
    return neu;
  },

  /** Suppression = cascade documentée (Wortlaut 40) : le logement part avec
   *  ses occupations ; seul le Verlauf garde l'acte, motivé. */
  /** ============================================================
   *  13.08 · DÉFAUT n°125 — LA MAISON PARTAIT SEULE.
   *
   *  Mesuré en finissant S-150 : après avoir supprimé les quatre
   *  `FINALTEST-UK-*` par l'écran, `state:unterkunft_vertraege` gardait
   *  quatre références. Des contrats de location rattachés à un logement qui
   *  n'existe plus — la définition même d'un orphelin, et précisément ce que
   *  ce scénario cherche.
   *
   *  Le dialogue du n°124 promettait pourtant « Verträge & Zuordnungen dieser
   *  Unterkunft gehen mit ». **La promesse était de moi, et le code ne la
   *  tenait pas** — la faute exacte que ce journal traque depuis le S-087 :
   *  un libellé qui annonce plus que la règle.
   *
   *  CE QUI PART, ET POURQUOI. Un contrat de location n'a pas d'existence
   *  sans son logement : il loue CE bien. Une affectation non plus : elle
   *  loge quelqu'un ICI. Les échéances de paiement suivent leur contrat.
   *  Rien de tout cela ne survit à la maison — contrairement au Verlauf,
   *  qui reste : ce qui a eu lieu ne cesse pas d'avoir eu lieu.
   *  ============================================================ */
  async loeschen(id, akteur, grund) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) return false;
    // 17.09.2026 (Gate Sweep ⑤) — ET ELLE DIT POURQUOI. Le geste emporte les
    // affectations en cascade (plus bas) et sort du parc une adresse ou des
    // hommes ont dormi ; l'ecran le demande deja (`UnterkunftHaeuser.jsx`, le
    // motif part en troisieme argument), la porte ne s'en remettait qu'a lui.
    // Meme mot que sa voisine `zahlungLoeschen` : la maison ne connait pas
    // d'effacement muet.
    if (!clean(grund)) throw new Error("Grund der Löschung ist Pflicht."); let bekannt; try { bekannt = (await abschlussRepository.list()) || {}; } catch { bekannt = {}; } for (const m of loeschenMonate({ belegungen: u.belegungen, haus: u, vertraege: await _vertraege.liste(), zahlungen: await _zahlungenNeu.liste(), monate: Object.keys(bekannt) })) await monatSperrePruefen(m, "Unterkunft löschen"); // TRAIN 5 · porte ⑮ : la maison emporte ses séjours, donc leurs nuits — un séjour qui touche un mois clos demande ce mois (étendue entière : monatsTore.js), derrière le motif ; T6-U (décision du 23.10) : et le Soll qu'un mois clos relirait (repli, porte ⑭), séjour ou pas — un magasin illisible vaut ouvert
    // PR-verw-c-06 — LA CLÉ QUI PORTE LA GARDE S'ÉCRIT EN DERNIER. La liste des
    // maisons s'écrivait d'abord : une collision sur les Zuordnungen (un autre
    // poste venait d'en écrire une) faisait rejouer le geste sur un parc où
    // la maison n'était plus → `return false`, Zuordnung orpheline, aucune
    // ligne « geloescht », cloches laissées. La maison ne part plus qu'après
    // sa cascade : un rejeu la retrouve et finit le travail ; un échec laisse
    // la maison ET ses liens, et le geste se refait.

    // La cascade — on compte ce qui part, pour le dire au Verlauf.
    //
    // n°125 (b) : ces magasins sont des ENVELOPPES — `{zuordnungen:[…]}`,
    // `{vertraege:[…]}` — et non des tableaux. Ma première cascade appelait
    // `.filter()` dessus, et mon banc, écrit sur la même supposition, le
    // confirmait joyeusement. **Cinquième fois dans ce journal qu'un banc
    // recopie l'hypothèse au lieu de lire la donnée** (n°53, n°109, n°120,
    // n°121 — et celle-ci). On passe donc par les accesseurs canoniques
    // `_zuordnungen.liste()` & consorts : ils SAVENT déballer, et le jour où
    // la forme changera, elle ne changera qu'à un endroit.
    //
    // n°125 (c) — CE QUI PART, ET CE QUI RESTE. Ma première cascade emportait
    // AUSSI les contrats et les paiements. L'écran Verträge énonce pourtant la
    // règle, noir sur blanc :
    //
    //     « Ein Vertrag wird nie gelöscht — er wird beendet und bleibt lesbar. »
    //
    // Un contrat porte un bailleur et des montants ; les échéances portent des
    // loyers versés. Ce sont des TRACES FINANCIÈRES, au même titre que le
    // Verlauf : ce qui a été engagé ne cesse pas de l'avoir été parce que la
    // maison sort du parc. Les effacer aurait détruit une comptabilité —
    // exactement ce que le n°121 interdit de faire par confusion.
    //
    // Une AFFECTATION, elle, n'a plus d'objet : elle logeait quelqu'un ICI,
    // pour un chantier. La maison partie, elle ne décrit plus rien. Elle seule
    // s'en va.
    const zuordAlt = await _zuordnungen.liste();
    const meineZuord = zuordAlt.filter((z) => z && z.unterkunftId === id); await hausInDenKorb(u, meineZuord, akteur, grund);   // unterkunft:papierkorb_1224 : d'abord la corbeille
    if (meineZuord.length)
      await sSet(UNTERKUNFT_ZUORDNUNG_KEY,
        { zuordnungen: zuordAlt.filter((z) => !z || z.unterkunftId !== id) });

    // Comptés pour le Verlauf — pas supprimés.
    const meineVertraege = (await _vertraege.liste()).filter((v) => v && v.unterkunftId === id);
    const vertragIds = new Set(meineVertraege.map((v) => v.id));
    const meineZahl = (await _zahlungenNeu.liste()).filter((z) => z
      && (z.unterkunftId === id || vertragIds.has(z.vertragId)));

    // ------------------------------------------------------------
    //  BUGS-947 · R1-17 — LA CASCADE OUBLIAIT LES DÉCISIONS.
    //
    //  `state:unterkunft_entscheidungen` porte un `unterkunftId` quand
    //  l'offre choisie était UNE DE NOS MAISONS (`entscheidungFesthalten`).
    //  La maison partie, ce champ nommait un logement qui n'existe plus :
    //  un orphelin, et la réévaluation ciblée (`neubewertung.js`) comme la
    //  préparation de Zuordnung allaient le chercher dans le parc sans
    //  jamais le trouver.
    //
    //  ON MARQUE, ON N'EFFACE PAS. Une décision porte un coût, un auteur et
    //  un motif : c'est une trace, de la même famille que les contrats et
    //  les échéances que le n°125 garde exprès. Elle reste lisible et dit
    //  désormais POURQUOI sa maison a disparu — le nom est recopié dans la
    //  décision, sinon la ligne ne nommerait plus rien du tout.
    // ------------------------------------------------------------
    const entschAlt = await _entscheidungen.liste();
    const meineEntsch = entschAlt.filter((e) => e && e.unterkunftId === id);
    if (meineEntsch.length) {
      const jetzt = new Date().toISOString();
      await entscheidungSchreiben({
        entscheidungen: entschAlt.map((e) => (e && e.unterkunftId === id
          ? { ...e, unterkunftEntfernt: true, unterkunftEntferntAm: jetzt,
            unterkunftName: clean(e.unterkunftName) || clean(u.name) || null }
          : e)),
      });
    }

    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.filter((x) => x.id !== id) });   // PR-verw-c-06 : en dernier

    await logEreignis({ domaene: "unterkunft", aktion: "geloescht", akteur,
      grund: grund || null,
      details: { geloescht: [u.name], belegungen: (u.belegungen || []).length,
        vertraege: meineVertraege.length, zuordnungen: meineZuord.length,
        zahlungen: meineZahl.length, entscheidungen: meineEntsch.length } });
    invalidiere();
    // n°315 : la cascade emportait les affectations et laissait la cloche.
    // Les deux `uk-kap` de production le prouvent : elles nomment encore
    // `FINALTEST-UK-02`, supprimée par cet écran-ci le 13.08.
    await zieheKapazitaetZurueck(id);
    // n°359 (Wortlaut 168) : la maison partie, ses occupations disparaissent
    // — et c'est le SEUL genre de geste qui fait taire « Belegung ohne
    // Mitarbeiter-Konto ». La cloche suit l'occupation, pas le séjour.
    await zieheBelegungOhneKontoZurueck((u.belegungen || []).map((b) => b.id));
    // 05.09.2026 · S53 — et l'avis du DOUBLE LOYER, des deux côtés. Il porte
    // l'id de l'occupation saisie en second : celle d'ici part avec la
    // maison, mais celle du jumeau (posée sur l'AUTRE maison) resterait
    // orpheline à nommer une maison qui n'existe plus. La règle de S55 vaut
    // pour toutes les cloches : elle part avec la maison.
    for (const b of u.belegungen || []) {
      await zieheHausDoppeltZurueck(id, b.id);
      for (const z of hausKonflikte(alt, b, { ausserHaus: id, ausser: b.id }))
        await zieheHausDoppeltZurueck(z.unterkunftId, z.belegungId);
    }
    return true;
  },

  /** Loger un Mitarbeiter sur une période — et, depuis le 04.09, SUR UN LIT. */
  /** T4 24.12 (stilleBetten.js) — « Plan senden » est parti : ces séjours muets sont annoncés, une seule écriture, puis la cloche d'entrée de chacun. Rejoué : rien. */
  async stilleMelden(liste, akteur) {
    const alt = await _roh.liste(), wer = new Set((liste || []).map((x) => `${x.unterkunftId}|${x.belegungId}`)), neu = [];
    const nach = alt.map((u) => { const da = (u.belegungen || []).some((b) => b && b.still && wer.has(`${u.id}|${b.id}`)); return !da ? u : { ...u, belegungen: u.belegungen.map((b) => { if (!b || !b.still || !wer.has(`${u.id}|${b.id}`)) return b; const rest = { ...b }; delete rest.still; neu.push({ u, b: rest }); return rest; }) }; });
    if (!neu.length) return 0;
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: nach });
    for (const { u, b } of neu) { await logEreignis({ domaene: "unterkunft", aktion: "mitgeteilt", akteur, ref: u.id, details: { wer: b.name || b.maId, von: b.von, bis: b.bis || "offen" } }); await meldeBelegungMa(u, b, "Unterkunft zugewiesen"); }
    invalidiere();
    return neu.length;
  },
  async belegen(id, { maId, name, von, bis = "", bett = "", clientRequestId = null, grund = "", still = false } = (ukLeereEingabeAn() ? {} : undefined), akteur) {   // RETEST 3.5 B1 : `grund` = la confirmation « trotzdem zuordnen », portée au Verlauf
    if (!von) throw new Error("Beginn (von) ist Pflicht.");
    // ============================================================
    //  BUGS-947 · S199-6 — UNE FIN AVANT SON DÉBUT N'EST PAS UN SÉJOUR.
    //
    //  La porte ne pesait que la présence de `von`. Un séjour du 10 au 5
    //  s'écrivait donc, et ce qui le lit ensuite n'a aucun moyen de le dire :
    //  il compte zéro nuit (donc zéro loyer, zéro tankgeld), il n'entre dans
    //  aucune collision de lit, et il reste à l'écran comme un séjour vrai.
    //  Un silence, là où il fallait un refus. Les bornes égales restent
    //  permises : c'est un séjour d'un seul jour, et la maison en compte.
    // ============================================================
    if (clean(bis) && clean(bis).slice(0, 10) < clean(von).slice(0, 10))
      throw new Error("Ende vor Beginn.");
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) throw new Error("Unterkunft nicht gefunden.");
    // ============================================================
    //  BUGS-947 · UN SECOND CLIC NE POSAIT PAS UN LIT, IL EN POSAIT DEUX.
    //
    //  Cette porte EMPILE : `belegungen: [...(u.belegungen || []), b]`, avec
    //  un `rid()` frappe ICI, a l'ecriture. Rejoue, le geste n'atterrit donc
    //  jamais au meme endroit : deux occupations pour un seul sejour, deux
    //  loyers dans les couts, et une collision de lit que la maison compte
    //  contre elle-meme. Le balayage le dit `ohne -> rot` sur DOUBLE CLICK,
    //  et son banc, qui REJOUE le geste, le dit FAIL : les deux chemins.
    //
    //  L'IDIOME EST UNE PAIRE, ET VOICI SA MOITIE MAGASIN. La clef vient de
    //  l'APPELANT (`clientRequestId`, comme `notationRepository`
    //  l.280 et `kraftstoff` l.359) : une clef deja vue rend l'ecriture
    //  deja faite, sans erreur et sans second effet. L'autre moitie vit a
    //  l'ecran — une clef stable par geste, frappee AU NIVEAU MODULE, tenue
    //  dans un `ref`, effacee AU SUCCES SEULEMENT — et c'est la moitie
    //  difficile : `react-hooks/purity` interdit de la frapper dans le
    //  corps du composant, et la frapper au rendu detruit la garde en
    //  silence pendant que le lint passe au vert.
    //
    //  CE QUE LA GARDE REND. Le premier appel rend le sejour AVEC ses faits
    //  de lecture (conflits de lit, double loyer). Le rejeu doit rendre la
    //  MEME reponse : on recalcule donc ces faits en s'excluant soi-meme
    //  (`ausser: schon.id`), puisque l'occupation est deja au magasin —
    //  ce n'est pas un contournement, c'est la reconstitution exacte de ce
    //  que le premier appel avait vu. Et rien n'est re-ecrit, rien n'est
    //  re-sonne : la cloche du premier geste est deja partie.
    // ============================================================
    const ruf = clean(clientRequestId) || null;
    const schon = ruf ? (u.belegungen || []).find((x) => x && x.clientRequestId === ruf) : belegungZwilling(u, { maId, name, von, bis, bett });   // n°606 d3-20 : SANS clef seulement, la même occupation est rendue ; une clef neuve est un geste neuf (revue M3 ; AUS unterkunft:zwei_klicks_ein_eintrag_1123)
    if (schon) {
      const kSchon = bettKonflikte(u, schon, { ausser: schon.id });
      const hSchon = hausKonflikte(alt, schon, { ausserHaus: id, ausser: schon.id });
      const pSchon = platzBelegung(u, schon, { ausser: schon.id });
      return { ...schon, bettKonflikte: kSchon, bettWarnung: bettWarnungText(schon.bett, kSchon),
        hausKonflikte: hSchon, hausWarnung: hausWarnungText(hSchon), platzBelegt: pSchon, platzWarnung: platzWarnungText(u, pSchon),
        selbstWarnung: (u.belegungen || []).some((x) => x && x.id !== schon.id && selbeKopf(x, schon) && zeitraumUeberlappt(x.von, x.bis, schon.von, schon.bis)) ? "Wohnt in diesem Zeitraum schon hier." : "", doppelt: true };
    }
    // PR-dispo-c-09 (r28, 11.11) : LE MÊME HOMME DEUX FOIS DANS LA MÊME MAISON, les mêmes nuits. TRANCHÉ :
    // ALERTE, pas refus — règle 15 (Proprietaire, 04.09, « alerte, jamais blocage ») et la décision déjà jugée
    // au banc S53 ⑥b (« c'est le LIT qui parle alors ») ; ce qui manquait était LE MOT : il remonte avec le séjour.
    const selbstHier = (u.belegungen || []).filter((x) => x && selbeKopf(x, { maId, name }) && zeitraumUeberlappt(x.von, x.bis, von, bis));
    await monateSperrePruefenMit({ stand: () => abschlussRepository.list(), einzeln: monatSperrePruefen }, anlegenMonate({ von, bis }), "Belegung anlegen", ZEITRAUM_RAT); const b = { id: rid(), clientRequestId: ruf, maId: maId || null, name: name || "", // TRAIN 5 · DÉCISION DÉLÉGUÉE : un mois clos l'est pour TOUTES les portes — une période qui le touche est refusée, nommée, avec quoi faire ; APRÈS le rejeu (un non-geste ne se demande pas)   // S-CHANTIER uk-06 (12.11, M1.ba-13) : le verrou de TOUTE la période se lit UNE fois (monateSperrePruefen, fin de fichier) — même ordre, même refus
      von, bis, bett: clean(bett) || "", ...(still === true ? { still: true } : {}) };   // T4 24.12 : réservé sans le dire (stilleBetten.js) ; la cloche part avec « Plan senden »
    // ============================================================
    //  04.09.2026, ronde ABC — DÉCISION C1 DE PROPRIETAIRE, ET LA RÈGLE 15.
    //  L'occupation se compte désormais PAR LIT ET PAR NUIT. Un lit déjà pris
    //  sur les mêmes nuits ne REFUSE PAS le séjour — « alerte, jamais
    //  blocage » : le chantier tourne, l'homme est là ce soir, et une porte
    //  qui dit non à 23 h fait saisir le séjour nulle part. Ce qui manquait
    //  était la PHRASE : « B3 belegt 2026-09-14–2026-09-18 · Max Mustermann »,
    //  écrite au Verlauf sur SA propre ligne (elle doit se relire même quand
    //  la ligne « belegt » a été lue et oubliée) et sonnée au profil
    //  Unterkunft, qui est le seul à pouvoir déplacer quelqu'un.
    // ============================================================
    const konflikte = bettKonflikte(u, b);
    const warnung = bettWarnungText(b.bett, konflikte);
    // 05.09.2026 · S53 — et la MÊME question une maison plus loin : cette
    // tête dort-elle déjà ailleurs ces nuits-là ? Deux loyers pour un corps.
    const hausK = hausKonflikte(alt, b, { ausserHaus: id });
    const platzBelegt = platzBelegung(u, b);   // PR-dispo-c-09 : la capacité, lue AVANT d'écrire (dans la fonction rejouée par sSeriell : vaut pour la course)
    const neu = { ...u, belegungen: [...(u.belegungen || []), b] };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "belegt", akteur, ref: id,
      details: { wer: name || maId, von, bis: bis || "offen", bett: b.bett || null,
        bettKonflikt: konflikte.length || 0 }, ...(clean(grund) ? { grund: clean(grund) } : {}) });
    if (warnung) {
      await logEreignis({ domaene: "unterkunft", aktion: "bett_doppelt_belegt", akteur, ref: id,
        vorher: null, nachher: warnung,
        grund: "Warnung, keine Sperre — Regel 15: melden statt blockieren",
        details: { bett: b.bett, haus: u.name, wer: name || maId,
          von, bis: bis || "offen", konflikte } });
      // Id déterministe (règle 19) : rejouer le geste remplace l'avis.
      await melde({ id: `uk-bett-doppelt:${id}:${b.id}`, an: "dispo:unterkunft",
        typ: "unterkunft_bett_doppelt", prioritaet: "wichtig",
        titel: `Bett doppelt belegt: ${ukName(u)}`,
        text: `${warnung} — ${name || maId || "—"} ist trotzdem eingetragen (Regel 15: melden, nicht sperren).`,
        ziel: { view: "unterkunft" } });
    }
    const hausWarnung = await meldeHausDoppelt({ unterkunftId: id, haus: u.name,
      belegung: b, konflikte: hausK, akteur });
    // ============================================================
    //  12.08 · DÉFAUT n°102 — LE DEVOIR DÉCLARÉ QUE PERSONNE N'ACCOMPLISSAIT.
    //
    //  `unterkunftZuordnen` (befehle.metier.js §14) portait, noir sur blanc :
    //      meldungen: OHNE("le repository prévient le Mitarbeiter de son logement")
    //  Ce formulaire existe précisément pour que « rien à faire » se DÉCLARE
    //  au lieu de se deviner. Il avait été rempli avec une phrase qui n'était
    //  pas vraie : `belegen` écrivait, traçait, invalidait — et ne prévenait
    //  personne. Mesuré en jouant S-043 : 182 notifications avant le geste,
    //  182 après.
    //
    //  Une déclaration fausse est pire qu'un oubli : elle rassure le lecteur
    //  suivant, qui ne va plus vérifier.
    //
    //  L'ADRESSE fait partie du message (150-SCENARIOS S-043 : « la
    //  notification arrive, AVEC l'adresse ») — le nom d'une maison ne loge
    //  personne. Id déterministe (règle 19) : rejouer le geste remplace
    //  l'avis, ne l'empile pas.
    //
    //  Sans `maId`, il n'y a personne à joindre : les noms s'écrivent
    //  librement (Wortlaut 45) et un texte libre n'a pas de boîte aux
    //  lettres. On ne l'invente pas — on prévient le profil Unterkunft que
    //  cette place-là n'a prévenu personne.
    // ============================================================
    const wo = [u.name, clean(u.adresse)].filter(Boolean).join(" · ");
    const zeitraum = `${datumDe(von)} → ${bis ? datumDe(bis) : "offen"}`;   // NUIT-1121 : le Mitarbeiter lit « 07.12.2026 », pas l'ISO
    if (b.still) { /* la personne l'apprend avec son plan : aucune cloche ici */ }
    else if (maId) {
      await melde({ id: `uk-belegt:${maId}:${b.id}`, an: "ma:" + maId,
        typ: "unterkunft_zugewiesen", prioritaet: "wichtig",
        titel: "Unterkunft zugewiesen",
        text: `${wo} — ${zeitraum}.`,
        ziel: { view: "unterkunft" } });
    } else {
      // n°359 : l'annonce vit dans la fabrique partagée — tagSetzen émet
      // le même fait par la même porte (Wortlaut 168).
      await meldeBelegungOhneKonto(u, b);
    }
    invalidiere();
    // ============================================================
    //  05.09.2026 · S98 — LA PHRASE N'ARRIVAIT PAS À L'ÉCRAN.
    //
    //  Mesuré à l'écran (S98, deux gestes sur le MÊME lit, les MÊMES
    //  nuits) : toast « Belegt ✓ · … » IDENTIQUE aux deux gestes, pas un
    //  mot du conflit. La règle 15 tient (alerte, jamais blocage) — mais
    //  l'alerte n'existait que dans le Verlauf et dans la cloche du profil
    //  Unterkunft : celui qui FAIT le geste, lui, ne lisait rien. Une
    //  alerte que l'auteur du geste ne voit pas n'est pas une alerte.
    //
    //  Le conflit remonte donc AVEC le séjour — et JAMAIS dans le magasin :
    //  c'est un fait de lecture, pas un champ du séjour (`b` est déjà
    //  écrit, on rend une copie). `warnung` est la phrase de la maison
    //  (celle du Verlauf et de la cloche) ; `bettKonflikte` est la matière
    //  brute que l'écran habille dans SA langue.
    // ============================================================
    return { ...b, bettKonflikte: konflikte, bettWarnung: warnung,
      // S53 : le double loyer remonte AVEC le séjour, comme le double lit.
      hausKonflikte: hausK, hausWarnung: hausWarnung,
      // PR-dispo-c-09 : la maison pleine remonte AVEC le séjour, règle 15 (alerte, jamais blocage).
      platzBelegt, platzWarnung: platzWarnungText(u, platzBelegt),
      selbstHier: selbstHier.map((x) => ({ id: x.id, von: x.von, bis: x.bis || "" })),
      selbstWarnung: selbstHier.length ? "Wohnt in diesem Zeitraum schon hier." : "" };
  },

  /** EINSTELLEN une période (Wortlaut 45) : von/bis/nom modifiables après
   *  coup — ancien → nouveau tracés.
   *  n°359 (Wortlaut 168, « q14)b ») : ce geste ne retire JAMAIS la cloche
   *  « Belegung ohne Mitarbeiter-Konto » — clore ou déplacer un séjour ne
   *  fait pas disparaître l'occupation, et la personne n'a toujours pas
   *  été prévenue. Seuls `loeschen` et le `tagSetzen` qui vide retirent. */
  async belegungAendern(id, belegungId, patch, akteur) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    const b = u && (u.belegungen || []).find((x) => x.id === belegungId);
    if (!b) throw new Error("Belegung nicht gefunden.");
    const nb = { ...b, ...patch, id: b.id };
    if (!nb.von) throw new Error("Beginn (von) ist Pflicht."); if (b.bis && patch && patch.bis !== undefined && !clean(patch.bis)) throw new Error("Auszug zurücknehmen nur über „↺ Auszug zurücknehmen“ — mit Grund."); // R33 : vider « bis » rouvrait le séjour SANS motif, sans trace « wieder geöffnet » et sans prévenir l'homme — la porte de retour (`belegungWiederOeffnen`) est la seule
    if (nb.bis && nb.bis < nb.von) throw new Error("Ende liegt vor dem Beginn.");
    // 18.10.2026 · train 4 — LE ✎ FAIT LA MÊME ÉCRITURE QUE LA PORTE DE
    // SORTIE, IL PASSE PAR LE MÊME VERROU. Un patch qui déplace von ou bis
    // change des nuits comptées : les mois CHANGÉS se demandent au verrou —
    // l'ancienne borne comme la nouvelle — et un patch qui ne touche pas aux
    // dates (un lit, un nom) passe comme hier : il ne déplace aucun euro.
    {
      const monate = belegungPatchMonate({ alt: b, neu: nb, patch });
      // SIM5 O6 · ETENDUES (porte ②) — 23.10.2026, decision du §0 bis (02 h 37) :
      // la regle des BORNES que ce bloc enoncait, et que monatsTore.js avait suivie
      // au mot, laissait passer les mois DU MILIEU. Un sejour 25.05 -> 10.09 ramene
      // au 27.05 vide juin, juillet et aout — qu'aucune borne ne nomme ; et le meme
      // sejour allonge y FAIT NAITRE des loyers, ce qui fausse un mois arrete tout
      // autant. Le calcul vit desormais dans monatsTore.js : ce fichier est cite par
      // ligne (373 lignes, 1751 citations), on y REMPLACE et on n'y insere jamais —
      // et un patch qui ne touche aucune date n'y entre pas, il ne deplace aucun euro.
      for (const m of [...monate].sort()) await monatSperrePruefen(m, "Belegung ändern");
    }
    const neu = { ...u, belegungen: u.belegungen.map((x) => (x.id === belegungId ? nb : x)) };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === u.id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "belegung_geaendert", akteur, ref: id,
      vorher: `${b.von}→${b.bis || "offen"}${b.bett ? " · " + b.bett : ""}`,
      nachher: `${nb.von}→${nb.bis || "offen"}${nb.bett ? " · " + nb.bett : ""}`,
      details: { wer: nb.name || nb.maId, bett: clean(nb.bett) || null, haus: u.name } });
    // AUDIT-KOSTEN K10 — l'homme ne lisait que les ANCIENNES dates : sa cloche (même id) les remplace.
    if (nb.maId && (nb.von !== b.von || (nb.bis || "") !== (b.bis || ""))) await meldeBelegungMa(u, nb, "Unterkunft geändert");
    // 04.09.2026, décision C1 : déplacer un séjour (dates OU lit) peut créer
    // le même chevauchement que la saisie initiale. Même avertissement, même
    // absence de refus — sinon le contrôle ne tiendrait que sur `belegen` et
    // un simple ✎ suffirait à le contourner en silence.
    const konflikte = bettKonflikte(neu, nb, { ausser: nb.id });
    const warnung = bettWarnungText(clean(nb.bett), konflikte);
    if (warnung) {
      await logEreignis({ domaene: "unterkunft", aktion: "bett_doppelt_belegt", akteur, ref: id,
        vorher: null, nachher: warnung,
        grund: "Warnung, keine Sperre — Regel 15: melden statt blockieren",
        details: { bett: clean(nb.bett), haus: u.name, wer: nb.name || nb.maId,
          von: nb.von, bis: nb.bis || "offen", konflikte } });
      await melde({ id: `uk-bett-doppelt:${id}:${bettGlockeTraeger(neu, nb, konflikte)}`, an: "dispo:unterkunft",
        typ: "unterkunft_bett_doppelt", prioritaet: "wichtig",
        titel: `Bett doppelt belegt: ${ukName(u)}`,
        text: `${warnung} — ${nb.name || nb.maId || "—"} bleibt eingetragen (Regel 15: melden, nicht sperren).`,
        ziel: { view: "unterkunft" } });
    }
    // ============================================================
    //  05.09.2026 · S53 — RACCOURCIR LE SÉJOUR DOIT ÉTEINDRE L'AVIS.
    //
    //  C'est ICI que se joue le geste du scénario : « Britta Sommer déplace
    //  deux occupations du Lindenweg vers la Rosenstraße » = einquartieren
    //  là-bas, puis borner le séjour d'ici. Tant que les deux se
    //  chevauchent, la maison le DIT ; à la seconde où le `bis` recule, le
    //  problème n'existe plus — et l'avis part avec lui (n°315 : « l'avis
    //  meurt avec son problème », la règle que S53 met à l'épreuve).
    //
    //  On regarde des DEUX côtés : l'occupation qu'on modifie (a-t-elle
    //  encore un jumeau ailleurs ?) ET les jumeaux eux-mêmes (leur avis à
    //  eux se retire quand c'est nous qu'on raccourcit).
    // ============================================================
    const alleNeu = alt.map((x) => (x.id === u.id ? neu : x));
    const hausK = hausKonflikte(alleNeu, nb, { ausserHaus: u.id, ausser: nb.id });
    const hausWarnung = hausK.length
      ? await meldeHausDoppelt({ unterkunftId: id, haus: u.name, belegung: nb,
        konflikte: hausK, akteur })
      : "";
    // Des DEUX côtés : l'avis peut avoir été posé sur le jumeau (c'est LUI
    // qui fut saisi en second) — raccourcir ICI l'éteint là-bas aussi.
    await raeumeHausDoppelt(alleNeu, id, nb.id,
      hausKonflikte(alt, b, { ausserHaus: u.id, ausser: b.id }));
    imHintergrund(() => raeumeBettDoppelt(u, neu, nb.id), "[unterkunft] Bett-doppelt zurückziehen"); invalidiere();
    // S98 : même remontée que `belegen` — déplacer un séjour sur un lit déjà
    // pris doit se LIRE au geste, pas seulement au Verlauf. S53 : et le
    // double loyer de même.
    return { ...nb, bettKonflikte: konflikte, bettWarnung: warnung,
      hausKonflikte: hausK, hausWarnung };
  },

  /** LA COLONNE DE L'EINSATZTABELLE (Wortlaut 45bis) : setzen manuel par
   *  homme et par JOUR. Choisir un logement ferme proprement la période
   *  couvrante d'un AUTRE logement (l'homme a déménagé) ; `unterkunftId`
   *  vide = auszug ce jour-là. Tout est tracé. */
  async tagSetzen({ maId = null, name = "", datum, unterkunftId = null }, akteur) {
    if (!datum) throw new Error("Datum ist Pflicht.");
    const wer = (b) => (maId && b.maId === maId) || (name && gleicherName(b.name, name));
    const alt = await _roh.liste(); for (const m of tagSetzenMonate({ liste: alt, maId, name, datum, unterkunftId })) await monatSperrePruefen(m, "Tag im Plan setzen"); // SIM5 O6 : la colonne deplace des NUITS — le meme verrou que belegen (l.460), bornes changees comme chez belegungPatchen
    if (unterkunftId && ukTagHausFehltAn() && !alt.some((u) => u && u.id === unterkunftId)) throw new Error("Unterkunft nicht gefunden."); const aktionen = [];   // n°606 d3-04 : clé unterkunft:tag_haus_fehlt_1123 — une maison introuvable est refusée, pas tue (AUS : `[]` en silence, comme avant)
    // n°359 (Wortlaut 168) : ce geste est la SEULE autre porte qui fasse
    // disparaître une occupation — on note lesquelles partent entières
    // (leur cloche « ohne Konto » part avec) et lesquelles NAISSENT sans
    // compte (leur cloche sonne, par la même fabrique que `belegen`).
    const wegBelegungen = [];
    const neuOhneKonto = [];
    const mitKonto = []; // AUDIT-KOSTEN K10b : l'homme AVEC compte déplacé ne recevait aucune cloche
    const neu = alt.map((u) => {
      let belegungen = u.belegungen || [];
      // dans les AUTRES maisons : la journée s'en va — période d'un jour
      // supprimée, période longue bornée à la veille (déménagement).
      if (u.id !== unterkunftId) {
        belegungen = belegungen.flatMap((b) => {
          if (!wer(b) || !deckt(b, datum)) return [b];
          if (b.von === datum) {
            // couvrait à partir de ce jour : le séjour recommence demain ? Non —
            // le jour part ; s'il restait des jours après, la période repart au lendemain.
            aktionen.push({ aktion: "tag_entfernt", haus: u.name, vorher: `${b.von}→${b.bis || "offen"}` });
            // ============================================================
            //  BUGS-947 · JOSAN-V2-L10 (C-SUR) — RETIRER LE PREMIER JOUR
            //  D'UN SÉJOUR OUVERT EFFAÇAIT TOUT LE SÉJOUR.
            //
            //  `!b.bis` veut dire « fin inconnue, le séjour court toujours » —
            //  pas « séjour d'un seul jour ». La condition confondait les
            //  deux : décocher le premier jour d'une occupation ouverte la
            //  SUPPRIMAIT, avec toutes ses nuits suivantes, et le loyer de
            //  ces nuits disparaissait des coûts. Le geste de la colonne de
            //  l'Einsatztabelle est censé retirer UN jour.
            //
            //  Un séjour d'un seul jour, c'est `b.bis === datum` — et c'est
            //  le seul cas où il ne reste rien. Le séjour ouvert, lui, repart
            //  au lendemain, comme la branche d'en dessous le fait déjà.
            // ============================================================
            if (b.bis === datum) { wegBelegungen.push(b.id); return []; }
            const morgen = new Date(datum + "T12:00:00"); morgen.setDate(morgen.getDate() + 1);
            if (b.maId) mitKonto.push({ u, b: { ...b, von: morgen.toISOString().slice(0, 10) }, titel: "Unterkunft geändert" }); // K10b
            return [{ ...b, von: morgen.toISOString().slice(0, 10) }];
          }
          aktionen.push({ aktion: "umgezogen", haus: u.name, vorher: `${b.von}→${b.bis || "offen"}`, nachher: `${b.von}→${tagVorher(datum)}` });
          if (b.maId) mitKonto.push({ u, b: { ...b, bis: tagVorher(datum) }, titel: "Unterkunft geändert" }); // K10b
          return [{ ...b, bis: tagVorher(datum) }];
        });
      }
      // dans la maison CIBLE : une journée, si rien ne couvre déjà.
      if (u.id === unterkunftId && !belegungen.some((b) => wer(b) && deckt(b, datum))) {
        const nb = { id: rid(), maId, name: name || "", von: datum, bis: datum };
        belegungen = [...belegungen, nb];
        aktionen.push({ aktion: "tag_gesetzt", haus: u.name });
        if (!maId) neuOhneKonto.push({ u, b: nb }); else mitKonto.push({ u, b: nb, titel: "Unterkunft zugewiesen" }); // K10b
      }
      return belegungen === u.belegungen ? u : { ...u, belegungen };
    });
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: neu });
    await zieheBelegungOhneKontoZurueck(wegBelegungen);
    for (const { u, b } of neuOhneKonto) await meldeBelegungOhneKonto(u, b);
    for (const { u, b, titel } of mitKonto) await meldeBelegungMa(u, b, titel);
    await logEreignis({ domaene: "unterkunft",
      aktion: unterkunftId ? "tag_gesetzt" : "tag_entfernt", akteur,
      ref: unterkunftId, details: { wer: name || maId, datum, schritte: aktionen } });
    invalidiere();
    return aktionen;
  },

  // ---------- Le suivi des paiements (Wortlaut 45) ----------
  async zahlungErfassen(id, { monat, betrag, bezahltAm = "", notiz = "", clientRequestId = null } = (ukLeereEingabeAn() ? {} : undefined), akteur) {
    if (!monat) throw new Error("Monat ist Pflicht.");
    if (!(+betrag > 0)) throw new Error("Betrag muss positiv sein.");
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    if (!u) throw new Error("Unterkunft nicht gefunden.");
    // 17.09.2026 (Gate Sweep ④) — un loyer encaisse tombe dans le mois qu'il
    // nomme, et sa voisine `zahlungLoeschen` refuse deja sur un mois clos.
    // Encaisser dans un mois arrete pendant qu'on interdit d'y effacer ne
    // protege rien : la paie de ce mois a deja ete lue.
    await monatSperrePruefen(monat, "Zahlung erfassen");
    // ============================================================
    //  BUGS-947 · UN SECOND CLIC ENCAISSAIT LE LOYER DEUX FOIS.
    //
    //  Meme forme que sa voisine `belegen` et meme gravite, en argent :
    //  cette porte EMPILE (`zahlungen: [...(u.zahlungen || []), z]`) avec un
    //  `rid()` frappe a l'ecriture. Rejoue, le geste pose un SECOND
    //  paiement — le mois paraît paye deux fois, et la ligne de couts du
    //  logement est fausse du montant entier. Le balayage : `ohne -> rot`
    //  sur DOUBLE CLICK, et son banc, qui rejoue le geste, FAIL.
    //
    //  La clef vient de l'appelant, comme chez `belegen` : une clef deja vue
    //  rend le paiement deja ecrit, sans erreur et sans second effet. La
    //  moitie ecran est la moitie difficile, et c'est la meme (clef frappee
    //  au niveau module, tenue en `ref`, effacee au succes seulement).
    //
    //  ET LA GARDE SE PLACE APRES `monatSperrePruefen`, VOLONTAIREMENT : un
    //  rejeu dans un mois entre-temps CLOS doit refuser comme un premier
    //  appel le ferait. Rendre le paiement deja ecrit serait dire « c'est
    //  fait » d'un geste que la maison n'autorise plus.
    // ============================================================
    const ruf = clean(clientRequestId) || null;
    const schon = ruf ? (u.zahlungen || []).find((x) => x && x.clientRequestId === ruf) : zahlungZwilling(u, { monat, betrag, bezahltAm: bezahltAm || heuteIso(), notiz });   // n°606 d3-20 : SANS clef seulement, le même paiement est rendu ; deux locataires, deux clefs = deux loyers (revue M3 ; AUS unterkunft:zwei_klicks_ein_eintrag_1123)
    if (schon) return schon;
    const z = { id: rid(), clientRequestId: ruf, monat, betrag: +betrag,
      bezahltAm: bezahltAm || heuteIso(), notiz, akteur: akteur || "Verwaltung" };
    const neu = { ...u, zahlungen: [...(u.zahlungen || []), z] };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "zahlung_erfasst", akteur,
      ref: id, details: { monat, betrag: z.betrag, bezahltAm: z.bezahltAm } });
    invalidiere();
    return z;
  },

  /** 04.09.2026, constructeur R6 (audit ENTSCHEIDUNGEN §3, ligne « Suppression
   *  d'une Zahlung de loyer », `UnterkunftHaeuser.jsx:376` — « un simple ×,
   *  sans motif », « IRRÉVERSIBLE + non gardé »).
   *
   *  C'est de l'ARGENT ENCAISSÉ qui disparaît. Deux verrous, dans l'ordre :
   *  ① le MOTIF est Pflicht — la maison ne connaît pas d'effacement muet ;
   *  ② le mois de la Zahlung, s'il est CLOS, refuse. Le paiement reste
   *  lisible dans le Verlauf : `vorher` porte le montant retiré. */
  async zahlungLoeschen(id, zahlungId, akteur, grund) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    const z = u && (u.zahlungen || []).find((x) => x.id === zahlungId);
    if (!z) return false;
    if (!clean(grund)) throw new Error("Grund der Löschung ist Pflicht — eine kassierte Miete verschwindet nie stumm.");
    await monatSperrePruefen(z.monat, "Zahlung löschen");
    const neu = { ...u, zahlungen: u.zahlungen.filter((x) => x.id !== zahlungId) };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === u.id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "zahlung_geloescht", akteur,
      grund: clean(grund), ref: id,
      vorher: `${z.monat}: ${euro(z.betrag)} (${z.bezahltAm || "?"})`, nachher: "gelöscht",
      details: { monat: z.monat, betrag: z.betrag } });
    invalidiere();
    return true;
  },

  /** Clore une occupation (départ) — la période reste, bornée, pour l'histoire. */
  /** n°359 (Wortlaut 168) : la fin de séjour ne retire PAS la cloche
   *  « Belegung ohne Mitarbeiter-Konto » — l'occupation reste au registre,
   *  la cloche aussi. Une occupation vivante sans compte sonne pour
   *  toujours : c'est le but. */
  async freigeben(id, belegungId, bis, akteur) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    const b = u && (u.belegungen || []).find((x) => x.id === belegungId);
    if (!b) throw new Error("Belegung nicht gefunden.");
    const ende = bis || heuteIso();
    // 03.09.2026, agents (R13 · batterie V10, axes A5 / T-integrite) — LA
    // PORTE DE SORTIE NE REPASSAIT PAS PAR LE GARDE DE LA PORTE D'ENTREE.
    // `belegungAendern` (l.237) refuse « Ende liegt vor dem Beginn » ;
    // `freigeben` ecrivait `bis` sans rien verifier. Une fin ANTERIEURE au
    // debut fabrique une occupation qui n'a jamais eu lieu et que `deckt`
    // ne couvre plus nulle part : la nuit disparait du compte des tetes,
    // donc de la vacance, donc des euros repartis a la Statistik. Meme
    // question, meme message, meme autorite que l'autre porte.
    if (ende < tagVon(b)) throw new Error("Ende liegt vor dem Beginn.");
    // PR-dispo-c-11 (r28, 11.11) : le séjour est DÉJÀ terminé à cette date (second appui, rejeu) — rien à
    // réécrire, aucune seconde ligne « freigegeben ». Avant le verrou du mois : un non-geste ne se demande pas.
    if (clean(b.bis).slice(0, 10) === ende) return true;
    // 18.10.2026 · train 4, colonne PRÜFSTAND (BEFUNDE-M4 « freigeben (Auszug)
    // écrit le bis d'un séjour dans un mois CLOS sans refus », réparation
    // ordonnée par Proprietaire) — LA PORTE DE SORTIE DEMANDE LE MOIS, comme sa
    // voisine zahlungLoeschen (l.628) et comme le retour belegungWiederOeffnen
    // (l.702) le font déjà : une fin de séjour déplace des nuits, donc la
    // vacance, donc les euros répartis à la Statistik — dans un mois qui peut
    // être payé. Les DEUX mois comptent : celui de la fin qu'on écrit, et
    // celui de la fin qu'elle remplace (déplacer une borne HORS d'un mois clos
    // change ce mois-là autant qu'y entrer).
    // 23.10.2026 · ÉTENDUES (§0 bis, 02 h 37, par délégation) — LES DEUX BORNES NE NOMMENT PAS LES MOIS ENTIERS QUI SONT ENTRE ELLES, et allonger fait naître des nuits comme raccourcir les emporte. Le calcul, son pourquoi et la fin ouverte : monatsTore.js. Le refus reste ici, seule autorité.
    for (const m of auszugMonate({ alt: b, ende }))
      await monatSperrePruefen(m, "Auszug");
    const neu = { ...u, belegungen: u.belegungen.map((x) => (x.id === belegungId ? { ...x, bis: ende } : x)) };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === u.id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "freigegeben", akteur, ref: id,
      vorher: b.bis || "offen", nachher: ende, details: { wer: b.name || b.maId, haus: u.name } });
    // 17.09.2026 (Gate Sweep ⑩) — ET L'HOMME L'APPREND. L'entree lui ecrit
    // « Unterkunft zugewiesen » (l.291) ; la sortie ne lui ecrivait rien, et
    // sa cloche continuait d'annoncer un lit qu'il n'a plus. MEME id : l'avis
    // n'est pas double, il est REMPLACE par son issue — sinon l'homme lit a la
    // fois qu'il loge ici et qu'il en est parti.
    if (b.maId && !b.still) {
      const woEnde = [u.name, clean(u.adresse)].filter(Boolean).join(" · ");
      await melde({ id: `uk-belegt:${b.maId}:${b.id}`, an: "ma:" + b.maId,
        typ: "unterkunft_beendet", prioritaet: "info",
        titel: "Aufenthalt beendet",
        text: `${woEnde} — ${datumDe(tagVon(b))} → ${datumDe(ende)}.`,
        ziel: { view: "unterkunft" } });
    }
    // 05.09.2026 · S53 — l'autre porte du raccourcissement. « ↩ auszieht
    // heute » borne le séjour exactement comme le champ `bis` ; si le
    // double loyer disparaît, son avis doit partir par ICI aussi, sinon la
    // cloche survit à son problème selon la porte empruntée.
    await raeumeHausDoppelt(alt.map((x) => (x.id === u.id ? neu : x)), id, belegungId,
      hausKonflikte(alt, b, { ausserHaus: u.id, ausser: b.id }));
    imHintergrund(() => raeumeBettDoppelt(u, neu, belegungId), "[unterkunft] Bett-doppelt zurückziehen"); invalidiere();
    return true;
  },

  /** 04.09.2026, constructeur R6 (audit ENTSCHEIDUNGEN §3, ligne « Fin de
   *  séjour (freigeben / Auszug) » : « vider le champ `bis` rouvre
   *  l'occupation — porte de fait, NON NOMMÉE, NON GARDÉE »).
   *
   *  Rouvrir un séjour n'est pas « corriger une date » : c'est décider que
   *  l'homme dort encore là — donc que les nuits comptent, donc que l'argent
   *  se répartit autrement. Le geste porte désormais son NOM, son MOTIF
   *  obligatoire, sa ligne de Verlauf avant → après, et le verrou du mois :
   *  la fin qu'on efface appartient à un mois qui peut être payé. */
  async belegungWiederOeffnen(id, belegungId, grund, akteur) {
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    const b = u && (u.belegungen || []).find((x) => x.id === belegungId);
    if (!b) throw new Error("Belegung nicht gefunden.");
    if (!b.bis) return b; // déjà ouverte — idempotent, on ne trace pas un non-geste
    if (!clean(grund)) throw new Error("Grund der Wiedereröffnung ist Pflicht.");
    for (const m of wiederOeffnenMonate({ bis: b.bis })) await monatSperrePruefen(m, "Auszug zurücknehmen"); // ÉTENDUES 23.10 : effacer la fin rend TOUTES les nuits jusqu'à maintenant, pas une (le calcul : monatsTore.js)
    const nb = { ...b, bis: "" };
    const neu = { ...u, belegungen: u.belegungen.map((x) => (x.id === belegungId ? nb : x)) };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === u.id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "belegung_wieder_geoeffnet", akteur,
      grund: clean(grund), ref: id,
      vorher: `${tagVon(b)}→${b.bis}`, nachher: `${tagVon(b)}→offen`,
      details: { wer: b.name || b.maId, haus: u.name } });
    // 17.09.2026 (Gate Sweep ⑩) — ET L'HOMME L'APPREND. Decider qu'il dort
    // encore la, c'est decider que ses nuits comptent et que le loyer se
    // repartit autrement : il doit le lire, pas le deviner sur sa fiche de
    // paie. Meme id que l'avis d'entree et que l'avis de fin : une seule
    // cloche par sejour, qui porte toujours l'etat du jour.
    if (b.maId && !b.still) {
      const woAuf = [u.name, clean(u.adresse)].filter(Boolean).join(" · ");
      await melde({ id: `uk-belegt:${b.maId}:${b.id}`, an: "ma:" + b.maId,
        typ: "unterkunft_zugewiesen", prioritaet: "wichtig",
        titel: "Aufenthalt läuft weiter",
        text: `${woAuf} — ${datumDe(tagVon(b))} → offen.`,
        ziel: { view: "unterkunft" } });
    }
    invalidiere();
    return nb;
  },

  /* ============================================================
   *  05.09.2026 · S98 — LA RÉPONSE À LA RELANCE 168 h.
   *
   *  Le terrain, 14.09 à 10:00 : « la cloche 168 h de l'Unterkunft
   *  (relance d'occupation) doit être armée pour B3 et B4, pas pour
   *  B1/B2 ». La règle est dans `logic.js` ; ici vit le GESTE qui y
   *  répond — « oui, encore d'actualité » — sans lequel la même question
   *  reviendrait tous les sept jours à l'identique et on apprendrait à ne
   *  plus la lire (c'est exactement ce que le n°315 reproche à un avis
   *  qui survit à son fait).
   *
   *  CE QUE CE GESTE N'EST PAS : une fin de séjour. Règle 15 — on
   *  demande, on ne décide pas. Il n'écrit qu'une DATE DE REGARD
   *  (`nachgefasstAm`) : ni les nuits, ni la capacité, ni un euro de
   *  loyer ne bougent. C'est pourquoi il ne passe PAS par
   *  `monatSperrePruefen` : un mois clos interdit de changer ce qui est
   *  payé, jamais de regarder ce qui est en cours.
   *
   *  LA GARDE DE RÔLE EST ICI. L'écran de l'Übersicht s'ouvre à six
   *  profils (`DISPO_ALLOW`) ; le domaine `unterkunft` de
   *  SCHREIB_BEREICHE n'en nomme que cinq. Un appelant qui ne dit pas son
   *  rôle (les bancs, les cascades internes) n'est pas refusé — on ne
   *  fabrique pas un refus à partir d'une absence de donnée, comme
   *  `monatSperrePruefen` juste au-dessus.
   * ============================================================ */
  async nachfassBestaetigen(id, belegungId, { akteur = null, rolle = "", schreibRechte, zurueckAuf } = {}) {   // `zurueckAuf` (25.12.) : la date de regard d'avant, « Rückgängig »
    const r = clean(rolle);
    if (r && !darfSchreiben("unterkunft", r, schreibRechte))
      throw new Error("Nur die Unterkunft darf eine Belegung nachfassen.");
    const alt = await _roh.liste();
    const u = alt.find((x) => x.id === id);
    const b = u && (u.belegungen || []).find((x) => x.id === belegungId);
    if (!b) throw new Error("Belegung nicht gefunden.");
    const nb = { ...b, nachgefasstAm: zurueckAuf === undefined ? heuteIso() : zurueckAuf };
    const neu = { ...u, belegungen: u.belegungen.map((x) => (x.id === belegungId ? nb : x)) };
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: alt.map((x) => (x.id === u.id ? neu : x)) });
    // n°158, « kein Akt ohne Spur » : avant → après de l'ÉCHÉANCE, parce
    // que c'est elle que le geste déplace — la date de regard n'est que le
    // moyen. `nachfass_bestaetigt` est déclaré dans AKTION_LABEL.
    await logEreignis({ domaene: "unterkunft", aktion: "nachfass_bestaetigt", akteur, ref: id,
      vorher: nachfassFaelligAm(b) || "—", nachher: nachfassFaelligAm(nb),
      grund: zurueckAuf === undefined ? `Belegung weiterhin aktuell — nächste Nachfrage nach ${NACHFASS_STUNDEN} h` : "Bestätigung zurückgenommen",
      details: { haus: u.name, wer: b.name || b.maId, bett: clean(b.bett) || null,
        von: b.von, bis: b.bis || "offen" } });
    // §11.1 — l'émetteur retire, avec l'id qu'il avait utilisé.
    await zieheNachfassZurueck(id, belegungId);
    invalidiere();
    return nb;
  },

  // ------------------------------------------------------------
  //  05.09.2026, scénario S33 (« Der Austritt ») — LE LIT SE LIBÈRE À LA
  //  DATE, ET LE LOYER S'ARRÊTE À LA DATE.
  //
  //  Mesuré en lisant la cascade : `verwaltungRepository.mitarbeiterEntfernt`
  //  ne connaissait pas l'Unterkunft. Un homme retiré gardait donc une
  //  Belegung OUVERTE (`bis` vide) — c'est-à-dire, pour tout le module, qu'il
  //  dort encore là : le lit reste occupé pour la capacité (`kapazitaetsBilanz`
  //  compte les nuits couvertes), la place ne se donne à personne d'autre, et
  //  les nuits continuent d'entrer dans la répartition des loyers. La maison
  //  payait un lit pour quelqu'un qui n'existe plus, sans que rien ne le dise.
  //
  //  DOCTRINE, celle du n°168/n°430 : on ne SUPPRIME pas le séjour — il a eu
  //  lieu, et les mois déjà payés se relisent — on le FERME, à la date, avec
  //  son motif. Le prorata du loyer en découle tout seul : le calcul compte
  //  les nuits couvertes, et il n'y en a plus après `bis`.
  //
  //  DEUX GARDES reprises des portes voisines : (1) une fin ne peut jamais
  //  précéder le début (`freigeben`, l.436 — sinon on fabrique une occupation
  //  qui n'a pas eu lieu) ; (2) une occupation DÉJÀ close n'est pas rouverte
  //  ni redatée — c'est de l'histoire.
  // ------------------------------------------------------------
  async mitarbeiterEntfernt(maId, akteur = null, stichtag = null) {
    if (!maId) return { belegungen: 0, haeuser: 0 };
    const alt = await _roh.liste();
    const ende = clean(stichtag) || heuteIso();
    const offen = [];
    for (const u of alt)
      for (const b of u.belegungen || [])
        if (b && b.maId === maId && (!b.bis || b.bis > ende)) offen.push({ u, b }); // AUDIT-KOSTEN K14 : un séjour DATÉ qui dépasse le départ se borne aussi
    if (!offen.length) return { belegungen: 0, haeuser: 0 };
    const bisFuer = (b) => (ende < tagVon(b) ? tagVon(b) : ende);
    const kuenftig = (b) => tagVon(b) > ende; // K14 : il n'a pas eu lieu — il se retire (tracé), il ne se raccourcit pas à une nuit fantôme
    // UK-11 : chaque séjour est jugé SEUL. Un mois clos ne refuse plus que LUI (interrupteur AUS : on relance l'erreur, donc tout ou rien comme avant).
    const gesperrt = [];
    for (const x of [...offen]) {
      try { for (const m of auszugMonate({ alt: x.b, ende: kuenftig(x.b) ? tagVon(x.b) : bisFuer(x.b) })) await monatSperrePruefen(m, "Auszug"); }
      catch (e) {
        if (!austrittMonatZuAn() || !(e && e.monatGeschlossen)) throw e;   // TRAIN 5 · porte ⑯ : AUS, le refus entier reste
        gesperrt.push({ ...x, grund: e.message }); offen.splice(offen.indexOf(x), 1);
      }
    }
    if (arguments[3] && arguments[3].nurPruefen) return { belegungen: 0, haeuser: 0, nurGeprueft: offen.length, ...(gesperrt.length ? { gesperrt: gesperrt.length } : {}) }; // T6-U · cascade ⑯ : `{ nurPruefen }` (4e argument, lu par `arguments` comme la l.66 : la signature est citée) — même calcul, même verrou, RIEN n'est écrit : la question que la cascade de verwaltung pose avant toute écriture
    if (!offen.length) { await ukAustrittGesperrtMelden(maId, gesperrt); return { belegungen: 0, haeuser: 0, gesperrt: gesperrt.length }; }   // UK-11 : tout est gardé — aucune écriture, mais la cloche part
    const betroffeneHaeuser = new Set(offen.map((x) => x.u.id));
    const neuL = alt.map((u) => (betroffeneHaeuser.has(u.id)   // M3 audit UK 28.11 : la liste écrite est gardée — le retrait des avis de doublon la relit (l.954)
      ? { ...u, belegungen: (u.belegungen || []).filter((b) => !(b && offen.some((o) => o.b === b) && kuenftig(b))).map((b) => ((b && offen.some((o) => o.b === b))
        ? { ...b, bis: bisFuer(b), beendetGrund: "Mitarbeiter entfernt",
            beendetVon: (typeof akteur === "string" ? akteur : (akteur && akteur.name) || null),
            beendetAm: new Date().toISOString() }
        : b)) }
      : u)); await sSet(UNTERKUNFT_KEY, { unterkuenfte: neuL });
    for (const { u, b } of offen)
      await logEreignis({ domaene: "unterkunft", aktion: "belegung_beendet", akteur,
        ref: u.id, grund: "Mitarbeiter entfernt",
        vorher: `${tagVon(b)}→${b.bis || "offen"}`, nachher: kuenftig(b) ? "entfernt (künftig)" : `${tagVon(b)}→${bisFuer(b)}`,
        details: { wer: b.name || b.maId, mitarbeiterId: maId, haus: u.name,
          bett: b.bett || null, freiAb: bisFuer(b) } });
    invalidiere();
    // Une seule cloche, id déterministe : « 5 cloches, aucun doublon » (S33).
    await melde({ id: `uk-austritt:${maId}`, an: "dispo:unterkunft",
      typ: "unterkunft_belegung_beendet", prioritaet: "wichtig",
      titel: "Bett frei — Mitarbeiter entfernt",
      text: offen.map(({ u, b }) => `${u.name || "—"}${b.bett ? ` · Bett ${b.bett}` : ""}`
        + (kuenftig(b) ? ` künftiger Aufenthalt ${datumDe(tagVon(b))}→${b.bis ? datumDe(b.bis) : "offen"} gestrichen` : ` frei ab ${datumDe(bisFuer(b))}`)).join(" · ")
        + ` — ${offen[0].b.name || maId} wurde aus dem Datencenter entfernt.`,
      ziel: { view: "unterkunft" } });
    await ukAustrittGesperrtMelden(maId, gesperrt); for (const { u, b } of offen) { const uNeu = neuL.find((x) => x && x.id === u.id) || null; await raeumeHausDoppelt(neuL, u.id, b.id, hausKonflikte(alt, b, { ausserHaus: u.id, ausser: b.id })); imHintergrund(() => raeumeBettDoppelt(u, uNeu, b.id), "[unterkunft] Bett-doppelt zurückziehen"); }   // UK-11 : et la cloche des lits gardés, à côté · M3 audit UK 28.11 (après les cloches du départ, même file) : l'Austritt borne ou retire le séjour comme `freigeben` — l'avis « Bett doppelt » / « zweimal Miete » meurt avec son conflit (n°315), des deux côtés
    return { belegungen: offen.length, haeuser: betroffeneHaeuser.size, ...(gesperrt.length ? { gesperrt: gesperrt.length } : {}) };   // UK-11 : `gesperrt` n'apparaît QUE s'il y en a — les épingles d'avant (K14, porte ⑯) lisent la même forme
  },
};

export const unterkunftRepository = seriellesRepository(UNTERKUNFT_KEY, _roh, { nurLesen: ["liste"],
  // 17.09.2026 — domaine `unterkunft`.
  wache: torWache("unterkunft", {
    ohneWache: ["mitarbeiterEntfernt"],
  }),
});

// ============================================================
//  Seed DÉMO (n°92 : la démo respecte TOUTES les fonctionnalités) —
//  deux logements réels : Belegungen (une ouverte, une close), Zahlungen,
//  contrat, contact. Sans ça, le module Unterkunft était VIDE au banc.
// ============================================================
export async function seedeDemoUnterkunft(jetztD = new Date()) {
  const iso = (t) => isoDay(new Date(jetztD.getTime() + t * 86400000));
  const monat = monthKey(new Date(jetztD));
  await sSet(UNTERKUNFT_KEY, { unterkuenfte: [
    { id: "uk-pension", name: "Pension Bahnblick", adresse: "Bahnhofstr. 12, 67346 Speyer",
      baustelle: "Speyer Bf", entfernungKm: 2, plaetze: 3, kostenMonat: 1350,
      vertragsBeginn: iso(-90), vertragsEnde: "",
      kontakt: "Frau Berger · 06232 99881", eigentuemer: "H. Berger", notiz: "Frühstück ab 05:30 möglich.",
      dateien: [],
      belegungen: [
        { id: "ub-1", maId: "sverre-morgental", name: "Sverre Morgental", von: iso(-14), bis: "" },
        { id: "ub-2", maId: "linus-tannreich", name: "Linus Tannreich", von: iso(-60), bis: iso(-30) },
      ],
      zahlungen: [
        { id: "uz-1", monat, betrag: 1350, bezahltAm: iso(-3), notiz: "Überweisung" },
      ],
      ts: new Date(jetztD).toISOString() },
    { id: "uk-wohnung", name: "Monteurwohnung Rheinhafen", adresse: "Rheinhafenstr. 4, 76189 Karlsruhe",
      baustelle: "Karlsruhe Gbf", entfernungKm: 5, plaetze: 2, kostenMonat: 980,
      vertragsBeginn: iso(-30), vertragsEnde: iso(150),
      kontakt: "WEG Rheinhafen · 0721 445566", eigentuemer: "WEG Rheinhafen", notiz: "",
      dateien: [], belegungen: [], zahlungen: [],
      ts: new Date(jetztD).toISOString() },
  ] });
  invalidiere();
}


// ════════════════════════════════════════════════════════════
//  KONZEPT 07.08 (§18) — LES QUATRE CLÉS SŒURS.
//
//  state:unterkunft_zuordnungen — Baustelle ↔ Unterkunft, période, effectifs
//  state:unterkunft_vertraege   — les contrats, JAMAIS supprimés (règle 13)
//  state:unterkunft_zahlungen   — échéances Soll/Ist, six statuts
//  state:unterkunft_regeln      — les seuils réglables, rien codé en dur
//
//  Chaque écriture suit les sept pas du concept : ① le rôle (contrôlé par
//  l'écran appelant, darfSchreiben) → ② la garde de saisie → ③ la capacité
//  (ALERTE, jamais un blocage — règle 15) → ④ écrire → ⑤ Verlauf →
//  ⑥ invalider → ⑦ notifier les seuls concernés.
// ════════════════════════════════════════════════════════════
export const UNTERKUNFT_ZUORDNUNG_KEY = "state:unterkunft_zuordnungen";
export const UNTERKUNFT_VERTRAG_KEY = "state:unterkunft_vertraege";
export const UNTERKUNFT_ZAHLUNG_KEY = "state:unterkunft_zahlungen";
export const UNTERKUNFT_REGELN_KEY = "state:unterkunft_regeln";
// F2 (update 13, Wortlaut 219) : la décision et ses paramètres. Deux clés
// SŒURS et non deux champs de plus dans les Regeln : les seuils de la clause
// 224 portent une marque (« Vorschlag, von JOSAN zu bestätigen ») que les
// seuils du Konzept 07.08 n'ont pas, et les mélanger ferait passer les uns
// pour les autres. Une clé, une file d'écriture, une porte.
export const UNTERKUNFT_ENTSCHEIDUNG_KEY = "state:unterkunft_entscheidungen";
export const UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY = "state:unterkunft_entscheidung_regeln";

/** Notification best-effort (miroir des benachrichtige_* serveur) — un échec de cloche ne doit jamais faire échouer l'action métier. */
async function meldeAlle(liste) { try { imHintergrund(() => unterwegsMerken((liste || []).map((x) => x && x.id), notificationsRepository.sendeAlle(liste)), "[unterkunft] notification"); } catch (e) { console.warn("[unterkunft] notification", e); } }   // 26.10 : le lot, une seule écriture — même contrat best-effort
async function melde(n, ausser = null) {
  try { imHintergrund(async () => { if (ausser && await ausser()) return; await unterwegsMerken(n && n.id, notificationsRepository.sende(n)); }, "[unterkunft] notification"); }   // NUIT 21.11 (n°158) · règle du train n°1 : la cloche part en tâche de fond (file ordonnée, voir imHintergrund) — une cloche muette figeait le geste ET la file du magasin ; `ausser` : la lecture « déjà là ? » (UK-10) se fait à la place de la cloche dans la file, derrière celles qui la précèdent
  catch (e) { console.warn("[unterkunft] notification", e); }
} function ukZieheZurueck(ids) { if (!glockeErledigtRaeumtAn()) return; for (const id of ids) { try { imHintergrund(() => nachUnterwegs(id, () => notificationsRepository.zurueckziehen(id)), "[unterkunft] zurückziehen"); } catch (e) { console.warn("[unterkunft] zurückziehen", e); } } }   /* n°1061-a · même file que l'émission, après elle (nachUnterwegs) ; AUS : rien */ /* NUIT 21.11 (n°158, n°212) — LA FILE DES CLOCHES DU MODULE vit dans glockenReihe.js : UNE file pour repository.js, aufenthaltEntfernen.js, elPrime.js et kautionSchluessel.js (deux files perdraient l'ordre entre elles). */ import { imHintergrund, unterwegsMerken, nachUnterwegs } from "./glockenReihe.js"; export { UK_GLOCKE_FRIST_MS, _ukGlockenRuhe } from "./glockenReihe.js";
/** AUDIT-KOSTEN K10/K10b — la cloche de l'homme (même id que `belegen` : remplacée, jamais doublée). */
async function meldeBelegungMa(u, b, titel) {
  if (b.still) return;   // T4 24.12 : pas encore annoncé (stilleBetten.js)
  await melde({ id: `uk-belegt:${b.maId}:${b.id}`, an: "ma:" + b.maId, typ: "unterkunft_zugewiesen", prioritaet: "wichtig",
    titel, text: `${[u.name, clean(u.adresse)].filter(Boolean).join(" · ")} — ${datumDe(b.von)} → ${b.bis ? datumDe(b.bis) : "offen"}.`, ziel: { view: "unterkunft" } });
}

/** ============================================================
 *  21.08 · DÉFAUT n°315 — L'ALERTE RESTAIT APRÈS LE PROBLÈME.
 *
 *  Le dépôt des notifications écrit la règle, mot pour mot (§11.1,
 *  `notifications/repository.js` l.400-404) :
 *
 *      « la notification disparaît quand le problème est RÉSOLU […]
 *        L'émetteur du fait est celui qui la retire, avec l'id
 *        déterministe qu'il avait utilisé pour l'envoyer. »
 *
 *  `pruefeKapazitaet` est l'émetteur. Il n'a jamais rien retiré. Mesuré à
 *  l'écran le 21.08 (semis `P-L176-20260821-001`, 1 place, 3 planifiés) :
 *  la Zuordnung est CLOSE par son vrai bouton `⏹ beenden`, l'écran repasse
 *  à `ZUORDNUNGEN (0)` et `0/1 · 1 Platz frei` — et la cloche répète encore
 *  « Kapazität überschritten […] 3 geplant, 0 untergebracht — 1 Plätze »,
 *  badge immobile à **88**. L'avis survit au fait.
 *
 *  Et ce n'est pas théorique : les DEUX `uk-kap` de production nomment
 *  `FINALTEST-UK-02`, une maison **supprimée par l'écran le 13.08** (le
 *  commentaire du n°125 le raconte, dix lignes plus bas). Elles sonnent
 *  depuis huit jours pour un logement qui n'existe plus.
 *
 *  FAMILLE (iii) — UN DÉCLENCHEUR MANQUANT : le fait « le débordement est
 *  résolu » se produit à `beenden` et à `loeschen`, et là AUCUN code
 *  n'était appelé. Doublée de la forme (ii) sur `anlegen`/`aendern` :
 *  `b.ueberplant === false` était calculé ici même, et personne ne le
 *  lisait.
 *
 *  CE QUI N'EST PAS FAIT, ET POURQUOI : on ne pose AUCUNE cloche neuve.
 *  Les chemins ajoutés ne peuvent que RETIRER — `beenden` ne fait que
 *  sortir une Zuordnung du bilan (geplant ne peut que baisser), `loeschen`
 *  emporte la maison. Annoncer là où on n'annonçait pas serait un
 *  changement de comportement, pas une réparation.
 *  ============================================================ */

/** ============================================================
 *  n°359 — LA CLOCHE « BELEGUNG OHNE MITARBEITER-KONTO » NE SE TAIT QUE
 *  QUAND L'OCCUPATION DISPARAÎT (Wortlaut 168, décision de Proprietaire du
 *  26.08, verbatim « q14)b »).
 *
 *  SEULS les gestes qui RETIRENT l'occupation retirent la cloche :
 *  `loeschen` (la maison part, ses occupations avec) et `tagSetzen`
 *  quand il vide une période entière. `freigeben` et `belegungAendern`
 *  (fin de séjour) ne la retirent PAS — une occupation vivante sans
 *  compte sonne pour toujours, c'est le but : la personne n'a jamais
 *  été prévenue, et clore le séjour ne l'a pas prévenue davantage.
 *  « A un compte » se juge par `gleicherName`, insensible à la casse
 *  (Wortlaut 169). §39 : la cloche est actionnable — son texte dit
 *  QUOI compléter et OÙ.
 *  ============================================================ */
async function zieheBelegungOhneKontoZurueck(belegungIds = []) {
  for (const bid of (belegungIds || []).filter(Boolean))
    for (const drole of UNTERKUNFT_BELEGUNG_EMPFAENGER)
      try { imHintergrund(() => nachUnterwegs(`uk-belegt-namenlos:${drole}:${bid}`, () => notificationsRepository.zurueckziehen(`uk-belegt-namenlos:${drole}:${bid}`)), "[unterkunft] Belegung-ohne-Konto zurückziehen"); }
      catch (e) { console.warn("[unterkunft] Belegung-ohne-Konto zurückziehen", e); }
}

/** L'annonce du même fait — partagée par `belegen` et `tagSetzen` (n°359 :
 *  une journée posée sans compte est une Belegung ohne Konto comme une
 *  autre ; l'émission divergeait entre les deux portes). Id déterministe
 *  par destinataire ET par Belegung : rejouer remplace, ne s'empile pas. */
async function meldeBelegungOhneKonto(u, b) {
  const wo = [u.name, clean(u.adresse)].filter(Boolean).join(" · ");
  const zeitraum = `${datumDe(b.von)} → ${b.bis ? datumDe(b.bis) : "offen"}`;   // NUIT-1121 : comme les autres avis (P027-2)
  for (const drole of UNTERKUNFT_BELEGUNG_EMPFAENGER)
    await melde({ id: `uk-belegt-namenlos:${drole}:${b.id}`, an: "dispo:" + drole,
      typ: "unterkunft_belegung_ohne_konto", prioritaet: "info",
      titel: "Belegung ohne Mitarbeiter-Konto",
      text: `${b.name || "—"}: ${wo} — ${zeitraum}. Diese Person wurde NICHT benachrichtigt.`,
      ziel: { view: "unterkunft" } });
}

/* ============================================================
 *  05.09.2026 · S53 — LE DOUBLE LOYER QUI NE SE DISAIT NULLE PART.
 *
 *  Mesuré à l'écran : deux têtes einquartiert à la Rosenstraße 14→18.09
 *  alors qu'elles occupent le Lindenweg 14→30.09. Écrit, tracé « belegt »,
 *  et RIEN qui dise que la même tête dort déjà ailleurs ces nuits-là. Le
 *  lit doublé avait sa phrase depuis S98 ; la MAISON doublée n'en avait
 *  aucune, alors qu'elle coûte deux loyers pleins au lieu d'un.
 *
 *  Même forme que `bett_doppelt_belegt` (04.09, décision C1), pour que les
 *  deux avertissements se lisent au même endroit et de la même façon :
 *  sa propre ligne de Verlauf (elle doit se relire quand la ligne
 *  « belegt » a été lue et oubliée) + une cloche au profil Unterkunft, le
 *  seul qui puisse déplacer quelqu'un. Id déterministe (règle 19) :
 *  rejouer le geste REMPLACE l'avis. Règle 15 : on ne refuse rien.
 *
 *  L'id porte l'occupation NOUVELLE (`hausId:belegungId`) : quand elle est
 *  raccourcie et que le chevauchement disparaît, le même id se retire —
 *  l'avis meurt avec son problème, comme celui de la capacité (n°315).
 * ============================================================ */
async function meldeHausDoppelt({ unterkunftId, haus, belegung, konflikte, akteur }) {
  const warnung = hausWarnungText(konflikte);
  if (!warnung) return "";
  const wer = (belegung && (belegung.name || belegung.maId)) || "—";
  await logEreignis({ domaene: "unterkunft", aktion: "haus_doppelt_belegt", akteur,
    ref: unterkunftId, vorher: null, nachher: warnung,
    grund: "Warnung, keine Sperre — Regel 15: melden statt blockieren",
    details: { haus, wer, von: belegung.von, bis: belegung.bis || "offen",
      konflikte } });
  await melde({ id: `uk-haus-doppelt:${unterkunftId}:${belegung.id}`, an: "dispo:unterkunft",
    typ: "unterkunft_haus_doppelt", prioritaet: "wichtig",
    titel: `Zweimal Miete für denselben Kopf: ${wer}`,
    text: `${wer} ist ${datumDe(belegung.von)} → ${belegung.bis ? datumDe(belegung.bis) : "offen"} in ${haus} eingetragen `
      + `und schläft dieselben Nächte auch hier: ${warnung} — `
      + "der Eintrag bleibt (Regel 15: melden, nicht sperren).",
    ziel: { view: "unterkunft" } });
  return warnung;
}

/** Le retrait du même avis : l'occupation a été raccourcie / déplacée et la
 *  tête ne dort plus deux fois. Best-effort, comme toute cloche. */
async function zieheHausDoppeltZurueck(unterkunftId, belegungId) {
  if (!unterkunftId || !belegungId) return;
  try { imHintergrund(() => nachUnterwegs(`uk-haus-doppelt:${unterkunftId}:${belegungId}`, () => notificationsRepository.zurueckziehen(`uk-haus-doppelt:${unterkunftId}:${belegungId}`)), "[unterkunft] Haus-doppelt-Meldung zurückziehen"); }
  catch (e) { console.warn("[unterkunft] Haus-doppelt-Meldung zurückziehen", e); }
}

/** APRÈS un raccourcissement (le `bis` recule, les dates glissent, l'homme
 *  s'en va aujourd'hui) : les avis « deux fois la même tête » qui n'ont plus
 *  d'objet s'en vont — DES DEUX CÔTÉS. L'avis porte l'id de l'occupation
 *  saisie en SECOND ; selon l'ordre des gestes, ce peut être celle qu'on
 *  vient de modifier ou son jumeau. On relit donc l'état écrit, on ne
 *  devine pas. */
async function raeumeHausDoppelt(alleNeu, unterkunftId, belegungId, alteZwillinge = []) {
  const finde = (uid, bid) => {
    const u = (alleNeu || []).find((x) => x && x.id === uid);
    return (u && (u.belegungen || []).find((b) => b && b.id === bid)) || null;
  };
  const ziele = [{ unterkunftId, belegungId },
    ...(alteZwillinge || []).map((z) => ({ unterkunftId: z.unterkunftId, belegungId: z.belegungId }))];
  for (const z of ziele) {
    const b = finde(z.unterkunftId, z.belegungId);
    if (!b || !hausKonflikte(alleNeu, b,
      { ausserHaus: z.unterkunftId, ausser: z.belegungId }).length)
      await zieheHausDoppeltZurueck(z.unterkunftId, z.belegungId);
  }
}

/* ============================================================
 *  05.09.2026 · S98 — LA RELANCE 168 h : UNE SEULE AUTORITÉ POUR SON ID,
 *  SON DESTINATAIRE ET SA PHRASE.
 *
 *  Cellule mesurée du tableau d'impact : « Unterkunft (cloche) | relance
 *  168 h armée pour B3/B4 seulement | UnterkunftUebersicht | 2 armées,
 *  B1/B2 muets ». La RÈGLE (qui est armé, quand ça échoit) vit dans
 *  `logic.js#nachfassLage` et n'est pas réécrite ici. Ce bloc-ci ne fait
 *  que trois choses, et les trois se lisent au même endroit : à qui la
 *  question s'adresse, sous quel id, et avec quels mots.
 *
 *  POURQUOI L'ID EST ICI ET PAS À L'ÉCRAN. C'est la leçon du n°318 : la
 *  sentinelle qui BALAIE et la porte qui RETIRE doivent composer le MÊME
 *  id, sinon la cloche survit à sa réponse. L'écran (`UnterkunftUebersicht`)
 *  et la porte (`nachfassBestaetigen`) appellent tous deux ces fonctions ;
 *  aucun des deux ne construit une chaîne à la main.
 *
 *  UN SEUL DESTINATAIRE. La question « ce lit est-il encore d'actualité ? »
 *  n'a qu'une réponse possible et un seul métier pour la donner : celui qui
 *  peut déplacer quelqu'un. Élargir ferait sonner deux profils pour un
 *  geste qu'un seul peut faire — le contraire du §39.
 * ============================================================ */
export const UNTERKUNFT_NACHFASS_EMPFAENGER = ["unterkunft"];
export const UK_NACHFASS_PRAEFIX = "uk-nachfass:";
export const UK_NACHFASS_TYP = "unterkunft_nachfass";

/** L'id déterministe de la question, par destinataire ET par occupation :
 *  rejouer le balayage REMPLACE l'avis (règle 19), il ne l'empile pas. */
export function nachfassGlockenId(drole, unterkunftId, belegungId) {
  return `${UK_NACHFASS_PRAEFIX}${drole}:${unterkunftId}:${belegungId}`;
}

/** CE QUI DOIT SONNER AUJOURD'HUI, et rien d'autre. `armée` (l'échéance
 *  court) ne sonne pas : seule `fällig` (les 168 h sont écoulées) devient
 *  une cloche. Un lit VIDE n'a pas d'occupation, donc pas de ligne ici —
 *  c'est « B1/B2 muets », obtenu par la règle et non par une exception. */
export function nachfassGlocken(unterkuenfte = [], datum = new Date()) {
  const lot = [], sollIds = [];
  for (const u of unterkuenfte || []) {
    if (!u || !u.id) continue;
    for (const z of nachfassLage(u, datum).scharf) {
      if (!z.faellig) continue;
      const wo = [u.name, clean(u.adresse)].filter(Boolean).join(" · ");
      for (const drole of UNTERKUNFT_NACHFASS_EMPFAENGER) {
        const id = nachfassGlockenId(drole, u.id, z.belegungId);
        sollIds.push(id);
        lot.push({ id, an: "dispo:" + drole, typ: UK_NACHFASS_TYP, prioritaet: "info",
          // Titre en allemand, traduit chez le lecteur par `tt()` (n°23).
          titel: `Noch aktuell? ${z.bett || "ohne Bett"} · ${ukName(u)}`,
          text: `${z.wer} · ${datumDe(z.von)} → ${z.bis ? datumDe(z.bis) : "offen"} — ${wo}. `
            + `Seit ${NACHFASS_STUNDEN / 24} Tagen nicht mehr nachgefragt (fällig seit ${datumDe(z.faelligAm)}).`,
          ziel: { view: "unterkunft" } });
      }
    }
  }
  return { lot, sollIds };
}

/** La question a sa réponse : elle se retire, avec l'id qu'elle avait.
 *  Best-effort — une cloche qui échoue ne fait jamais échouer le geste. */
async function zieheNachfassZurueck(unterkunftId, belegungId) {
  if (!unterkunftId || !belegungId) return;
  for (const drole of UNTERKUNFT_NACHFASS_EMPFAENGER)
    try { imHintergrund(() => nachUnterwegs(nachfassGlockenId(drole, unterkunftId, belegungId), () => notificationsRepository.zurueckziehen(nachfassGlockenId(drole, unterkunftId, belegungId))), "[unterkunft] Nachfass-Meldung zurückziehen"); }
    catch (e) { console.warn("[unterkunft] Nachfass-Meldung zurückziehen", e); }
}

/** Le pendant de l'annonce : la même cloche, retirée. L'id est déterministe
 *  par maison ET par destinataire, donc ce qui a été posé se retrouve sans
 *  registre. Best-effort comme `melde` : un échec de cloche ne fait jamais
 *  échouer l'acte métier, et `zurueckziehen` sur un id absent ne fait rien. */
async function zieheKapazitaetZurueck(unterkunftId) {
  if (!unterkunftId) return;
  for (const drole of UNTERKUNFT_KAPAZITAET_EMPFAENGER)
    try { imHintergrund(() => nachUnterwegs(`uk-kap:${drole}:${unterkunftId}`, () => notificationsRepository.zurueckziehen(`uk-kap:${drole}:${unterkunftId}`)), "[unterkunft] Kapazität-Meldung zurückziehen"); }
    catch (e) { console.warn("[unterkunft] Kapazität-Meldung zurückziehen", e); }
}

/** ③ La capacité au moment d'écrire : dépassée → l'Einsatzleitung est
 *  alertée, l'écriture PASSE (règle 15 : « une alerte, pas un blocage »).
 *  Id déterministe par maison : l'alerte se remplace, ne s'empile pas.
 *  n°315 : et quand elle n'est plus dépassée, l'alerte S'EN VA. */
async function pruefeKapazitaet(unterkunftId, zuordnungen) {
  const u = (await _roh.liste()).find((x) => x.id === unterkunftId);
  // n°315 : la maison est partie — son avis n'a plus d'objet. Le `return`
  // muet d'avant laissait l'orphelin sonner pour toujours.
  if (!u) return zieheKapazitaetZurueck(unterkunftId);
  const b = kapazitaetsBilanz(u, zuordnungen, new Date());
  if (!(b.ueberplant || b.ueberbelegt)) return zieheKapazitaetZurueck(unterkunftId);
  // n°60 : « Belegung & Kapazität » est la fiche de poste du profil
  // Unterkunft — et il n'apprenait pas qu'une de ses maisons déborde.
  // L'id porte le destinataire : sans lui, le second avis écraserait le
  // premier et un seul profil recevrait quoi que ce soit.
  for (const drole of UNTERKUNFT_KAPAZITAET_EMPFAENGER)
    await melde({ id: `uk-kap:${drole}:${unterkunftId}`, an: "dispo:" + drole,
      typ: "unterkunft_kapazitaet_unzureichend", prioritaet: "warnung",
      titel: `Kapazität überschritten: ${ukName(u)}`,
      text: `${ukName(u)}: ${b.geplant} geplant, ${b.tatsaechlich} untergebracht — ${b.kapazitaet} Plätze.`,
      ziel: { view: "unterkunft" } });
}

// ------------------------------------------------------------
//  §5B — LES ZUORDNUNGEN : quelle Baustelle loge combien, où, quand.
//  { id, unterkunftId, baustelle, von, bis, geplant, tatsaechlich,
//    anteilProzent?, quelle: "einsatzplanung"|"manuell", notiz, beendet }
// ------------------------------------------------------------
const _zuordnungen = {
  async liste() {
    const s = await sGet(UNTERKUNFT_ZUORDNUNG_KEY, {});
    return Array.isArray(s.zuordnungen) ? s.zuordnungen : [];
  },

  async anlegen(daten, akteur) {
    const fehler = zuordnungFehler(daten);
    if (fehler) throw new Error(fehler);
    if (!(await _roh.liste()).some((u) => u.id === daten.unterkunftId))
      throw new Error("Unterkunft nicht gefunden.");
    // ============================================================
    //  24.10.2026 · GATE SWEEP ① — LA CLEF DE L'ENVOI, MOITIÉ MAGASIN.
    //  Même idiome que `belegen` (l.281) et `zahlungErfassen` (l.587) de ce
    //  fichier, lui-même recopié de `zeitbefundRepository.abrechnungNachtragen`
    //  (zeitbefund/repository.js:992-999) : la clef vient de l'APPELANT, une
    //  clef déjà vue rend l'écriture déjà faite — sans erreur rendue, sans
    //  second effet, sans seconde cloche. Elle se lit APRÈS les gardes de
    //  forme et AVANT le verrou du mois : un non-geste ne se demande pas.
    //  Deux envois DÉLIBÉRÉS restent deux actes : ils portent deux clefs.
    // ============================================================
    //  CE QUE LE SECOND CLIC POSAIT ICI : une SECONDE affectation de la même
    //  Baustelle sur la même maison, donc une seconde clé de répartition du
    //  loyer sur les mêmes nuits — la capacité se croyait dépassée contre
    //  elle-même (`pruefeKapazitaet`), et Q24 refusait ensuite tout crayon
    //  manuel parce que les parts ne faisaient plus 100 %. La clef se lit
    //  AVANT la somme des parts : rejuger Q24 contre un monde qui porte déjà
    //  l'affectation refuserait un geste qui a déjà réussi.
    const ruf = clean(daten && daten.clientRequestId) || null;
    const alt = await _zuordnungen.liste();
    if (ruf) {
      const schon = alt.find((x) => x && x.clientRequestId === ruf);
      if (schon) return schon;
    }
    const z = { id: rid(), clientRequestId: ruf, unterkunftId: daten.unterkunftId, baustelle: clean(daten.baustelle),
      von: daten.von, bis: daten.bis || "", geplant: +daten.geplant || 0,
      tatsaechlich: +daten.tatsaechlich || 0,
      anteilProzent: daten.anteilProzent != null ? +daten.anteilProzent : null,
      quelle: daten.quelle === "einsatzplanung" ? "einsatzplanung" : "manuell",
      notiz: daten.notiz || "", beendet: false, ts: new Date().toISOString() };
    // Q24 — 02.09.2026, agents · PROPRIETAIRE A TRANCHÉ : les parts « manuell »
    // sont des pourcentages ABSOLUS du loyer, et une maison dont elles ne font
    // pas 100 % ne s'enregistre pas. Le calcul ne les étire plus ; sans ce
    // refus, la moitié d'un loyer resterait non imputée sans décision.
    const gleich = zuordnungDoppel([...alt, z]).find((d) => d.doppel === z); if (gleich) throw new Error(`Diese Zuordnung besteht bereits (${gleich.original.baustelle || "—"}, ${anzeigeTag(gleich.original.von)} → ${gleich.original.bis ? anzeigeTag(gleich.original.bis) : "offen"}, ${+gleich.original.geplant || 0} geplant) — bitte die bestehende ändern statt eine zweite anzulegen.`); const anteilFehler = anteilSummeFehler(alt, z); // 04.11.2026 · AUD-D12-002 — la clef d'envoi ne couvre que le double clic ; deux envois DÉLIBÉRÉS de la même affectation (maison, Baustelle, von, bis) posaient deux clés de répartition sur les mêmes nuits (staging 49409da8… : 168,75 € de Leerstand passés au chantier). Garde métier : la copie est refusée, l'existante nommée. Sur une ligne existante : le compte de lignes de ce fichier est épinglé (sim5-t6u).
    if (anteilFehler) throw new Error(anteilFehler); for (const m of anlegenMonate({ von: z.von, bis: z.bis })) await monatSperrePruefen(m, "Zuordnung anlegen", ZEITRAUM_RAT); // TRAIN 5 · famille de la porte ⑨ : une affectation qui NAÎT pose la clé de répartition du loyer dans chacun de ses mois — ses jumelles beenden (l.1258) et wiederOeffnen (l.1306) demandent déjà ; derrière la forme ET Q24
    const neu = [...alt, z];
    await sSet(UNTERKUNFT_ZUORDNUNG_KEY, { zuordnungen: neu });
    await logEreignis({ domaene: "unterkunft", aktion: "zuordnung_angelegt", akteur, ref: z.id,
      details: { baustelle: z.baustelle, geplant: z.geplant, von: z.von, bis: z.bis || "offen" } });
    invalidiere();
    await pruefeKapazitaet(z.unterkunftId, neu);
    for (const drole of UNTERKUNFT_ZUORDNUNG_EMPFAENGER)
      await melde({ ...glockeIdWennAn(`uk-zuordnung-angelegt:${drole}:${z.id}`), an: "dispo:" + drole, typ: "unterkunft_zuordnung_geaendert", prioritaet: "info",   // n°1061-a : sous AN, un id (Zuordnung + destinataire), retiré quand elle se termine
        titel: `Unterkunft zugeordnet: ${z.baustelle}`,
        text: `${z.geplant} Mitarbeiter geplant, ${String(z.von || "").replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3.$2.$1")} → ${z.bis ? String(z.bis).replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3.$2.$1") : "offen"}.`,   // P027-2
        ziel: { view: "unterkunft" } });
    return z;
  },

  async aendern(id, patch, akteur) {
    const alt = await _zuordnungen.liste();
    const z = alt.find((x) => x.id === id);
    if (!z) throw new Error("Zuordnung nicht gefunden.");
    const nz = { ...z, ...patch, id: z.id, unterkunftId: z.unterkunftId };
    const fehler = zuordnungFehler(nz);
    if (fehler) throw new Error(fehler);
    // Q24 (02.09.2026, agents) — même règle qu'à la création : la somme des
    // parts manuelles de la maison doit faire 100 %, sinon rien ne s'écrit.
    const anteilFehler = anteilSummeFehler(alt, nz);
    if (anteilFehler) throw new Error(anteilFehler);
    // AUDIT 1111 · aup-uk-05 (M1.ba-06) : la garde de `anlegen` (AUD-D12-002) vaut aussi pour le crayon —
    // une ligne qui devient la copie d'une autre sortirait des comptes (zuordnungenOhneDoppel).
    { const g = zuordnungDoppel(alt.map((x) => (x.id === id ? nz : x))).find((d) => d.doppel === nz || d.original === nz);
      if (g) { const o = g.doppel === nz ? g.original : g.doppel; throw new Error(`Diese Zuordnung besteht bereits (${o.baustelle || "—"}, ${anzeigeTag(o.von)} → ${o.bis ? anzeigeTag(o.bis) : "offen"}, ${+o.geplant || 0} geplant) — bitte die bestehende ändern.`); } }
    for (const m of belegungPatchMonate({ alt: z, neu: nz, patch })) await monatSperrePruefen(m, "Zuordnung ändern"); // VERROU ABSENT 23.10 : ce crayon deplace des nuits donc la cle de repartition du loyer, et ne demandait AUCUN mois — alors que son voisin belegungAendern (l.460) le demande depuis le train 4. Meme geste, meme calcul
    const neu = alt.map((x) => (x.id === id ? nz : x));
    await sSet(UNTERKUNFT_ZUORDNUNG_KEY, { zuordnungen: neu });
    await logEreignis({ domaene: "unterkunft", aktion: "zuordnung_geaendert", akteur, ref: id,
      vorher: `${z.geplant}/${z.tatsaechlich} · ${z.von}→${z.bis || "offen"}`,
      nachher: `${nz.geplant}/${nz.tatsaechlich} · ${nz.von}→${nz.bis || "offen"}`,
      details: { baustelle: nz.baustelle, felder: Object.keys(patch || {}) } });
    invalidiere();
    await pruefeKapazitaet(nz.unterkunftId, neu);
    return nz;
  },

  /** Clore : la Zuordnung reste, bornée — l'histoire des coûts en a besoin. */
  /** @rueckweg wiederOeffnen — une affectation close se rouvre. */
  async beenden(id, bis, akteur, grund) {
    const alt = await _zuordnungen.liste();
    const z = alt.find((x) => x.id === id);
    if (!z) throw new Error("Zuordnung nicht gefunden.");
    if (!clean(grund)) throw new Error("Grund ist Pflicht");   // AUDIT 1111 · aup-uk-07 (VT #111) : comme wiederOeffnen et l'écran
    // AUDIT 1111 · aup-uk-04 : clore une ligne DÉJÀ expirée ne la prolonge pas jusqu'à aujourd'hui.
    const ende = !z.beendet && clean(z.status) !== "Beendet" && z.bis && String(z.bis).slice(0, 10) < (bis || heuteIso()) ? String(z.bis).slice(0, 10) : (bis || heuteIso());   // (une ligne déjà Beendet dont on corrige la date reste un acte neuf : w6 ③)
    // 05.11.2026 (W6, sonde LAUF 4 du 10.12) — LE REJEU NE MANGE PLUS LE TERME D'AVANT : une Zuordnung déjà close à cette date est rendue telle quelle (même règle que `_vertraege.beenden`, Gate Sweep ①).
    if (z.beendet && clean(z.bis) === ende) return z;
    // 03.09.2026, agents (R13 · A5 / T-integrite) — meme asymetrie que
    // `freigeben` : `zuordnungFehler` refuse une fin avant le debut a
    // `anlegen` et a `aendern`, et `beenden` ecrivait `bis` en direct. Une
    // Zuordnung a l'envers ne compte plus AUCUNE nuit (`naechteImMonat` rend
    // 0) : sa part du loyer s'evapore et la maison passe en Leerstand total
    // sans qu'aucun geste ne l'ait dit. Le garde du module tranche, une
    // seule fois ecrit.
    const zFehler = zuordnungFehler({ ...z, bis: ende });
    if (zFehler) throw new Error(zFehler); for (const m of auszugMonate({ alt: z, ende })) await monatSperrePruefen(m, "Zuordnung beenden"); // VERROU ABSENT 23.10 : cette porte ne demandait AUCUN mois, alors que sa jumelle wiederOeffnen (l.1306) le demande — on vidait un mois clos librement sans pouvoir le remplir
    // 04.09.2026, ronde ABC : le terme d'AVANT est gardé sur la pièce — sans
    // lui, `wiederOeffnen` devrait deviner ce que la clôture a écrasé
    // (modèle `_vertraege.beenden`, ronde 7).
    const nz = { ...z, beendet: true, bis: ende, beendetVorherBis: z.bis || "" };
    const neu = alt.map((x) => (x.id === id ? nz : x));
    await sSet(UNTERKUNFT_ZUORDNUNG_KEY, { zuordnungen: neu });
    await logEreignis({ domaene: "unterkunft", aktion: "zuordnung_beendet", akteur,
      grund: grund || null, ref: id, vorher: z.bis || "offen", nachher: ende,
      details: { baustelle: z.baustelle } });
    invalidiere();
    // n°315 : clore une Zuordnung ne peut que RETIRER du bilan (`beendet`
    // la sort des actives, `geplant` ne peut que baisser) — donc ce chemin
    // ne pose jamais d'avis neuf, il n'en retire que. C'est ici que le fait
    // se règle le plus souvent, et c'est ici qu'on n'appelait rien.
    await pruefeKapazitaet(z.unterkunftId, neu);
    // ------------------------------------------------------------
    //  24.10.2026 · LOT T10 (gate sweep ⑩) — LA CLÔTURE DÉPLAÇAIT LE LOYER
    //  SANS PRÉVENIR PERSONNE.
    //
    //  Mesuré : BEWEIS-BANC-2026-11-28.jsonl:472, `avis: []`. Et c'est la
    //  DOCTRINE DE CE BLOC qui réclame la correction : la porte de retour
    //  (`wiederOeffnen`, plus bas) pose en condition ④ du 04.09 « la cloche
    //  aux mêmes profils que la clôture avait prévenus » — une clôture qui ne
    //  prévenait personne. Le retour sonnait, l'aller non.
    //
    //  CE QUE LA CLÔTURE FAIT, dans les mots de ce fichier : « une Zuordnung
    //  bornée sort des actives : sa part du loyer cesse d'être imputée au
    //  chantier, la maison bascule en Leerstand sur les nuits suivantes, et
    //  le coût retombe sur le compte général ». C'est de l'argent, et le seul
    //  avis qui partait d'ici était un RETRAIT : `pruefeKapazitaet` ne peut,
    //  sur ce chemin, que retirer l'alerte de débordement (n°315, juste au-
    //  dessus) — aucun lecteur n'était donc atteint par le fait lui-même.
    //
    //  MÊME LISTE que son retour (`UNTERKUNFT_ZUORDNUNG_EMPFAENGER`) : ce qui
    //  se dit à l'aller se dit au retour, aux mêmes. L'identifiant porte la
    //  Zuordnung ET le destinataire — sans le destinataire, le second avis
    //  écraserait le premier et un seul profil recevrait quoi que ce soit
    //  (la leçon de `uk-kap:`, n°60).
    // ------------------------------------------------------------
    ukZieheZurueck(UNTERKUNFT_ZUORDNUNG_EMPFAENGER.flatMap((drole) => [`uk-zuordnung-angelegt:${drole}:${nz.id}`, `uk-zuordnung-offen:${drole}:${nz.id}`])); /* n°1061-a · glocke:erledigt_raeumt_1123 : beendet → « zugeordnet » et « wieder offen » s'éteignent */ for (const drole of UNTERKUNFT_ZUORDNUNG_EMPFAENGER)
      await melde({ id: `uk-zuordnung-beendet:${drole}:${nz.id}`, an: "dispo:" + drole,
        typ: "unterkunft_zuordnung_beendet", prioritaet: "wichtig",
        titel: `Unterkunft-Zuordnung beendet: ${nz.baustelle}`,
        text: `${datumDe(nz.von)} → ${datumDe(ende)}${clean(grund) ? " — " + clean(grund) : ""}.`,
        ziel: { view: "unterkunft" } });
    return nz;
  },

  /** ============================================================
   *  04.09.2026, ronde ABC (liste A n°7) — `beenden` POSAIT `beendet:true`
   *  ET PERSONNE NE LE LEVAIT.
   *
   *  C'EST DE L'ARGENT. Une Zuordnung bornée sort des actives : sa part du
   *  loyer cesse d'être imputée au chantier (`kapazitaetsBilanz`,
   *  `naechteImMonat`), la maison bascule en Leerstand sur les nuits
   *  suivantes, et le coût retombe sur le compte général. Un ⏹ cliqué sur la
   *  mauvaise carte transférait donc silencieusement des euros d'un chantier
   *  à l'autre, sans aucun retour dans tout le dépôt.
   *
   *  LES CINQ CONDITIONS DU 04.09 : ① un rôle habilité (l'écran ne montre le
   *  bouton qu'à `darfSchreiben("unterkunft", …)`) ② un MOTIF Pflicht ③ une
   *  ligne de Verlauf avant → après ④ la cloche aux mêmes profils que la
   *  clôture avait prévenus ⑤ le verrou du mois CLOS — le mois retenu est
   *  celui du terme effacé (`bis`), celui dont le loyer a déjà été réparti.
   *
   *  ELLE NE RÉÉCRIT PAS L'HISTOIRE : la Zuordnung retrouve le `bis` qu'elle
   *  avait AVANT la clôture (`beendetVorherBis`, posé par `beenden`), et
   *  l'ancien terme reste lisible au Verlauf. La somme des parts manuelles
   *  est revalidée (Q24) : rouvrir ne peut pas faire passer une maison à
   *  120 % de son loyer en silence. */
  async wiederOeffnen(id, grund, akteur) {
    const alt = await _zuordnungen.liste();
    const z = alt.find((x) => x.id === id);
    if (!z) throw new Error("Zuordnung nicht gefunden.");
    if (!z.beendet) return z; // non-geste : aucune trace, aucune cloche
    if (!clean(grund))
      throw new Error("Grund der Wiedereröffnung ist Pflicht — eine Zuordnung entscheidet über die Miete der Baustelle.");
    for (const m of wiederOeffnenMonate({ bis: z.bis, neuBis: z.beendetVorherBis })) await monatSperrePruefen(m, "Zuordnung wieder öffnen"); // ÉTENDUES 23.10 : le terme EFFACÉ ET le terme REPOSÉ, et tous les mois entre eux
    const nz = { ...z, beendet: false,
      bis: z.beendetVorherBis != null ? z.beendetVorherBis : "",
      wiederGeoeffnetVon: akteur || null, wiederGeoeffnetGrund: clean(grund),
      wiederGeoeffnetTs: new Date().toISOString() };
    delete nz.beendetVorherBis;
    const fehler = zuordnungFehler(nz);
    if (fehler) throw new Error(fehler);
    // Q24 : la maison ne dépasse pas 100 % parce qu'on rouvre une part.
    const anteilFehler = anteilSummeFehler(alt, nz);
    if (anteilFehler) throw new Error(anteilFehler);
    const neu = alt.map((x) => (x.id === id ? nz : x));
    await sSet(UNTERKUNFT_ZUORDNUNG_KEY, { zuordnungen: neu });
    await logEreignis({ domaene: "unterkunft", aktion: "zuordnung_wieder_geoeffnet", akteur,
      grund: clean(grund), ref: id,
      vorher: `beendet · ${z.bis || "offen"}`, nachher: `aktiv · ${nz.bis || "offen"}`,
      details: { baustelle: nz.baustelle, geplant: nz.geplant,
        anteilProzent: nz.anteilProzent != null ? nz.anteilProzent : null } });
    invalidiere();
    // Rouvrir REMET des têtes dans la maison : le débordement peut renaître,
    // et c'est le seul chemin qui le crée sans passer par `anlegen`/`aendern`.
    await pruefeKapazitaet(nz.unterkunftId, neu);
    for (const drole of UNTERKUNFT_ZUORDNUNG_EMPFAENGER)
      await melde({ ...glockeIdWennAn(`uk-zuordnung-offen:${drole}:${nz.id}`), an: "dispo:" + drole, typ: "unterkunft_zuordnung_wieder_geoeffnet",   // n°1061-a : idem
        prioritaet: "wichtig", titel: `Unterkunft-Zuordnung wieder offen: ${nz.baustelle}`,
        text: `${datumDe(nz.von)} → ${nz.bis ? datumDe(nz.bis) : "offen"} — ${clean(grund)}.`,
        ziel: { view: "unterkunft" } });
    return nz;
  },
};
export const unterkunftZuordnungRepository =
  seriellesRepository(UNTERKUNFT_ZUORDNUNG_KEY, _zuordnungen, { nurLesen: ["liste"],
  wache: torWache("unterkunft"),
});

// ------------------------------------------------------------
//  §5C — LES VERTRÄGE. Règle 13 : un contrat ne se SUPPRIME pas —
//  il se termine (Beendet) et reste lisible. Pas de `loeschen` ici, exprès.
// ------------------------------------------------------------
const _vertraege = {
  async liste() {
    const s = await sGet(UNTERKUNFT_VERTRAG_KEY, {});
    return Array.isArray(s.vertraege) ? s.vertraege : [];
  },

  async anlegen(daten, akteur) {
    const fehler = vertragFehler(daten);
    if (fehler) throw new Error(fehler);
    if (!(await _roh.liste()).some((u) => u.id === daten.unterkunftId))
      throw new Error("Unterkunft nicht gefunden.");
    // ============================================================
    //  24.10.2026 · GATE SWEEP ① — LA CLEF DE L'ENVOI, MOITIÉ MAGASIN.
    //  Même idiome que `belegen` (l.281) et `zahlungErfassen` (l.587) de ce
    //  fichier, lui-même recopié de `zeitbefundRepository.abrechnungNachtragen`
    //  (zeitbefund/repository.js:992-999) : la clef vient de l'APPELANT, une
    //  clef déjà vue rend l'écriture déjà faite — sans erreur rendue, sans
    //  second effet, sans seconde cloche. Elle se lit APRÈS les gardes de
    //  forme et AVANT le verrou du mois : un non-geste ne se demande pas.
    //  Deux envois DÉLIBÉRÉS restent deux actes : ils portent deux clefs.
    // ============================================================
    //  CE QUE LE SECOND CLIC SIGNAIT ICI : un SECOND BAIL sur la même maison,
    //  aux mêmes dates. Et le terme fait autorité sur le montant (n°253) :
    //  `monatsKostenAm` lit le contrat ACTIF, donc deux contrats actifs font
    //  deux loyers possibles pour un même mois, et la règle 13 (« un contrat
    //  ne se supprime pas ») interdit même d'effacer le double.
    const ruf = clean(daten && daten.clientRequestId) || null;
    if (ruf) {
      const schon = (await _vertraege.liste()).find((x) => x && x.clientRequestId === ruf);
      if (schon) return schon;
    }
    for (const m of anlegenMonate({ von: daten.von, bis: daten.bis })) await monatSperrePruefen(m, "Vertrag anlegen", ZEITRAUM_RAT); const v = { id: rid(), clientRequestId: ruf, unterkunftId: daten.unterkunftId, // TRAIN 5 · famille de la porte ⑩ : monatsKostenAm lit betrag+nebenkosten DU CONTRAT ACTIF, le repli kostenMonat seulement sans contrat — un bail qui NAÎT change le coût de chaque mois recouvert, même à 0 €
      partner: daten.partner || "", von: daten.von, bis: daten.bis || "",
      betrag: +daten.betrag || 0, nebenkosten: +daten.nebenkosten || 0,
      kaution: +daten.kaution || 0,
      zyklus: daten.zyklus || "monatlich",
      kuendigungsfristTage: +daten.kuendigungsfristTage || 0,
      status: "Aktiv", notiz: daten.notiz || "",
      dateien: Array.isArray(daten.dateien) ? daten.dateien : [],
      ts: new Date().toISOString() };
    const vorher = await _vertraege.liste(); await sSet(UNTERKUNFT_VERTRAG_KEY, { vertraege: [...vorher, v] });
    await logEreignis({ domaene: "unterkunft", aktion: "vertrag_angelegt", akteur, ref: v.id,
      details: { partner: v.partner, betrag: v.betrag, von: v.von, bis: v.bis || "offen" } });
    invalidiere();
    Object.defineProperty(v, "ueberschneidung", { value: vertraegeImZeitraum(vorher, v.unterkunftId, v.von, v.bis || monatsEnde("9999-12")), enumerable: false }); return v; // 04.11.2026 · AUD-D12-001 — un second bail qui touche un mois déjà tenu par un autre contrat de la même maison : le plan posera DEUX échéances, le Soll du mois n'en compte qu'UN (sollKostenMonat, règle de la simulation). Le geste reste permis (la prolongation d'un séjour en est un, s.164) mais l'écran le DIT au moment où il se fait : `ueberschneidung` nomme les contrats touchés, comme `planErzeugen` nomme ses `uebersprungen`.
  },

  async aendern(id, patch, akteur) {
    const alt = await _vertraege.liste();
    const v = alt.find((x) => x.id === id);
    if (!v) throw new Error("Vertrag nicht gefunden.");
    if (patch && patch.status !== undefined && (clean(patch.status) === "Storniert") !== vertragStorniert(v)) throw new Error("Stornieren nur über „Stornieren“ (vor Beginn, mit Grund) — nicht über den Stift."); // AUDIT-KOSTEN K17
    const nv = vertragGeldNorm({ ...v, ...patch, id: v.id, unterkunftId: v.unterkunftId }); // LOT C ⑨⑩ (train 5) : « 900,00 » se range 900 — l'argent en nombre, comme anlegen le range
    const fehler = vertragFehler(nv);
    if (fehler) throw new Error(fehler); for (const m of vertragPatchMonate({ alt: v, neu: nv, patch })) await monatSperrePruefen(m, "Vertrag ändern"); // VERROU ABSENT 23.10 : ce crayon change les DATES mais aussi le MONTANT, et `monatsKostenAm` lit betrag+nebenkosten pour CHAQUE mois recouvert — le coût d'un mois clos changeait sans que rien ne le demande
    await sSet(UNTERKUNFT_VERTRAG_KEY, { vertraege: alt.map((x) => (x.id === id ? nv : x)) });
    await _zahlungenNeu.planAbgleichen(nv, akteur); // AUDIT-KOSTEN F2-3 : le plan suit le loyer
    await logEreignis({ domaene: "unterkunft", aktion: "vertrag_geaendert", akteur, ref: id,
      vorher: `${euro(v.betrag)} · ${v.von}→${v.bis || "offen"}`,
      nachher: `${euro(nv.betrag)} · ${nv.von}→${nv.bis || "offen"}`,
      details: { felder: Object.keys(patch || {}), partner: nv.partner, unterkunftId: nv.unterkunftId } });
    invalidiere();
    return nv;
  },

  /** ============================================================
   *  04.09.2026, constructeur R7 (ronde-6-offen, [material+fuhrpark+
   *  unterkunft+fahrgemeinschaft] n°15 : « vertragWiederOeffnen — un contrat
   *  terminé PAR ERREUR met le loyer dû à ZÉRO (monatsKostenAm) »).
   *
   *  C'EST DE L'ARGENT. Depuis le n°253, le TERME fait autorité sur le
   *  MONTANT : `status: "Beendet"` + `bis` bornent le loyer, et
   *  `monatsKostenAm` rend 0 pour les mois d'après. Un ⏹ cliqué sur la
   *  mauvaise carte effaçait donc une dette réelle — sans aucun retour, la
   *  règle 13 (« un contrat ne se supprime pas ») interdisant même de le
   *  recréer proprement.
   *
   *  LE RETOUR NE RÉÉCRIT PAS L'HISTOIRE : le contrat redevient « Aktiv »
   *  et retrouve le `bis` qu'il avait AVANT la clôture (`beendetVorherBis`,
   *  posé par `beenden`) ; l'ancien terme reste lisible au Verlauf. Motif
   *  Pflicht, verrou du mois du terme effacé — le loyer d'un mois clos ne
   *  se rallume pas en silence.
   *  ============================================================ */
  async wiederOeffnen(id, grund, akteur) {
    const alt = await _vertraege.liste();
    const v = alt.find((x) => x.id === id);
    if (!v) throw new Error("Vertrag nicht gefunden.");
    if ((v.status || "Aktiv") !== "Beendet") return v; // non-geste : aucune trace
    if (!clean(grund)) throw new Error("Grund der Wiedereröffnung ist Pflicht — ein Vertrag entscheidet über die Miete.");
    for (const m of wiederOeffnenMonate({ bis: v.bis, neuBis: v.beendetVorherBis })) await monatSperrePruefen(m, "Vertrag wieder öffnen"); // ÉTENDUES 23.10 : le terme fait autorité sur le montant (n°253), donc chaque mois recouvert se demande — et aucun au-delà
    const nv = { ...v, status: "Aktiv",
      bis: v.beendetVorherBis != null ? v.beendetVorherBis : "",
      wiederGeoeffnetVon: akteur || null, wiederGeoeffnetGrund: clean(grund),
      wiederGeoeffnetTs: new Date().toISOString() };
    delete nv.beendetVorherBis;
    const fehler = vertragFehler(nv);
    if (fehler) throw new Error(fehler);
    await sSet(UNTERKUNFT_VERTRAG_KEY, { vertraege: alt.map((x) => (x.id === id ? nv : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "vertrag_wieder_geoeffnet", akteur,
      grund: clean(grund), ref: id,
      vorher: `Beendet · ${v.bis || "offen"}`, nachher: `Aktiv · ${nv.bis || "offen"}`,
      details: { partner: v.partner, betrag: v.betrag } });
    invalidiere();
    // La cloche va à ceux que la clôture avait prévenus (n°328 : on nomme le
    // contrat, jamais l'UUID) — le fait est démenti auprès des mêmes gens.
    const haus = (await _roh.liste()).find((x) => x.id === v.unterkunftId);
    for (const drole of UNTERKUNFT_VERTRAG_EMPFAENGER)
      await melde({ ...glockeIdWennAn(`uk-vertrag-offen:${drole}:${v.id}`), an: "dispo:" + drole, typ: "unterkunft_vertrag_wieder_geoeffnet",   // n°1061-a : sous AN, un id, retiré quand le Vertrag finit
        prioritaet: "wichtig", titel: "Unterkunft-Vertrag wieder geöffnet",
        text: `${vertragBezeichnung(v, haus)}: wieder aktiv — ${clean(grund)}.`,
        ziel: { view: "unterkunft" } });
    return nv;
  },

  /** @rueckweg wiederOeffnen — un contrat clos se rouvre. */
  async beenden(id, bis, akteur, grund, clientRequestId = null) {
    const alt = await _vertraege.liste();
    const v = alt.find((x) => x.id === id);
    if (!v) throw new Error("Vertrag nicht gefunden.");
    if (vertragStorniert(v)) throw new Error("Ein stornierter Vertrag wird nicht beendet.");
    if (!clean(grund)) throw new Error("Grund ist Pflicht");   // AUDIT 1111 · aup-uk-07 (VT #111) : comme wiederOeffnen et l'écran
    // AUDIT 1111 · aup-uk-04 : clore un bail DÉJÀ expiré ne le prolonge pas (un mois de loyer naissait).
    const ende = !v.beendet && clean(v.status) !== "Beendet" && v.bis && String(v.bis).slice(0, 10) < (bis || heuteIso()) ? String(v.bis).slice(0, 10) : (bis || heuteIso());   // (une ligne déjà Beendet dont on corrige la date reste un acte neuf : w6 ③)
    // 03.09.2026, agents (R13 · A5 / T-integrite) — la troisieme porte de la
    // meme famille. `vertragFehler` refuse une fin avant le debut ; `beenden`
    // ne le demandait pas. Or le TERME fait autorite sur le MONTANT depuis le
    // n°253 : un contrat termine AVANT son propre debut rend `monatsKostenAm`
    // a 0 pour tous ses mois, et la dette deja planifiee cesse d'etre
    // reclamee. Un loyer ne s'efface pas parce qu'on ferme mal un contrat.
    const vFehler = vertragFehler({ ...v, bis: ende });
    if (vFehler) throw new Error(vFehler);
    // ============================================================
    //  24.10.2026 · GATE SWEEP ① — LE REJEU MANGEAIT LE CHEMIN DE RETOUR.
    //
    //  Cette porte n'EMPILE rien : elle POSE un état. Rejouée, elle ne signait
    //  donc pas une seconde clôture — elle faisait pire, en silence. Le
    //  second passage relit un contrat dont `bis` vaut DÉJÀ `ende`, et
    //  recopie cette valeur dans `beendetVorherBis` : le terme d'AVANT, la
    //  seule chose que `wiederOeffnen` (l.1412) a pour défaire la clôture,
    //  était remplacé par la clôture elle-même. Mesuré au banc : un bail au
    //  31.10.2027 clos au 31.12.2026 puis rejoué rend `beendetVorherBis =
    //  2026-12-31` — rouvrir le contrat ne rendait plus les dix mois de loyer
    //  dû, et c'est de l'argent (n°253 : le terme fait autorité sur le
    //  montant). Le Verlauf prenait de surcroît une seconde ligne
    //  « vertrag_beendet » et l'équipage une seconde cloche.
    //
    //  LA CLEF VIENT DE L'APPELANT, comme pour les deux `anlegen` de ce
    //  fichier, et elle vit SUR LA PIÈCE : la pièce porte déjà la décision,
    //  on la rend telle quelle. Elle se lit après les gardes de forme et
    //  avant le verrou du mois — un non-geste ne se demande pas. Une clôture
    //  DÉLIBÉRÉE à une autre date est un acte neuf : clef neuve, et
    //  `beendetVorherBis` se repose depuis le `bis` courant, comme avant.
    // ============================================================
    const ruf = clean(clientRequestId) || null;
    if (ruf && v.beendetClientRequestId === ruf) return v;
    for (const m of auszugMonate({ alt: v, ende })) await monatSperrePruefen(m, "Vertrag beenden"); // VERROU ABSENT 23.10 : cette porte ETEIGNAIT du loyer dans un mois clos sans rien demander, alors que sa jumelle wiederOeffnen (l.1412) refuse de le RALLUMER — le terme fait autorite sur le montant (n°253)
    // 04.09.2026, constructeur R7 : le terme d'AVANT est gardé sur la pièce —
    // sans lui, `wiederOeffnen` devrait deviner ce que la clôture a écrasé.
    const nv = { ...v, status: "Beendet", bis: ende, beendetVorherBis: v.bis || "",
      ...(ruf ? { beendetClientRequestId: ruf } : {}) };
    await sSet(UNTERKUNFT_VERTRAG_KEY, { vertraege: alt.map((x) => (x.id === id ? nv : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "vertrag_beendet", akteur,
      grund: grund || null, ref: id, vorher: v.bis || "offen", nachher: ende, details: { partner: v.partner, unterkunftId: v.unterkunftId } });
    await _zahlungenNeu.planAbgleichen(nv, akteur); // AUDIT-KOSTEN F2-2 : pas d'échéance après le terme
    invalidiere();
    // n°328, même famille : l'avis nommait le seul `partner`, et retombait sur
    // l'UUID quand il est vide — alors que la maison, elle, est toujours là.
    const haus = (await _roh.liste()).find((x) => x.id === v.unterkunftId);
    ukZieheZurueck(UNTERKUNFT_VERTRAG_EMPFAENGER.map((drole) => `uk-vertrag-offen:${drole}:${v.id}`)); /* n°1061-a : beendet → « wieder geöffnet » s'éteint */ for (const drole of UNTERKUNFT_VERTRAG_EMPFAENGER)
      await melde({ an: "dispo:" + drole, typ: "unterkunft_vertrag_beendet", prioritaet: "info",
        titel: "Unterkunft-Vertrag beendet",
        text: `${vertragBezeichnung(v, haus)}: beendet zum ${datumDe(ende)}.`, ziel: { view: "unterkunft" } });
    return nv;
  },

  /** R33 · décision du 27.10 — L'ANNULATION AVANT LE DÉBUT. Rien ne se
   *  supprime (règle 13) : le contrat reste lisible, « Storniert », sans Soll
   *  (`vertragAktivAm` l'écarte), motif Pflicht, trace et avis. */
  async stornieren(id, grund, akteur, clientRequestId = null) {
    const alt = await _vertraege.liste();
    const v = alt.find((x) => x.id === id);
    const ruf = clean(clientRequestId) || null;
    if (v && ruf && v.storniertClientRequestId === ruf) return v;
    if (!clean(grund)) throw new Error("Grund der Stornierung ist Pflicht.");
    if (v) for (const m of anlegenMonate({ von: v.von, bis: v.bis })) await monatSperrePruefen(m, "Vertrag stornieren"); // TRAIN 32 (r28) : le verrou des sept autres portes du bail — le mois COURANT se clôt (abschluss, règle de Proprietaire), donc un bail qui commence plus tard dans ce mois a déjà un mois clos, et le storno retire son Soll (vertragAktivAm) ; derrière le motif, comme « Zahlung löschen »
    const fehler = vertragStornoFehler(v, heuteIso(), await _zahlungenNeu.liste());
    if (fehler) throw new Error(fehler);
    const nv = { ...v, status: VERTRAG_STORNIERT, storniertAm: heuteIso(), storniertGrund: clean(grund),
      storniertVorherStatus: v.status || "Aktiv", ...(ruf ? { storniertClientRequestId: ruf } : {}) };
    await sSet(UNTERKUNFT_VERTRAG_KEY, { vertraege: alt.map((x) => (x.id === id ? nv : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "vertrag_storniert", akteur,
      grund: clean(grund), ref: id, vorher: `${v.status || "Aktiv"} · ab ${v.von}`, nachher: VERTRAG_STORNIERT, details: { partner: v.partner, unterkunftId: v.unterkunftId } });
    await _zahlungenNeu.planAbgleichen(nv, akteur); invalidiere();   // MOD-1111 : ses échéances ouvertes partent avec lui, comme à `beenden`
    const haus = (await _roh.liste()).find((x) => x.id === v.unterkunftId);
    ukZieheZurueck(UNTERKUNFT_VERTRAG_EMPFAENGER.map((drole) => `uk-vertrag-offen:${drole}:${v.id}`)); /* n°1061-a : storniert → idem */ for (const drole of UNTERKUNFT_VERTRAG_EMPFAENGER)
      await melde({ an: "dispo:" + drole, typ: "unterkunft_vertrag_storniert", prioritaet: "info",
        titel: "Unterkunft-Vertrag storniert",
        text: `${vertragBezeichnung(v, haus)}: vor Beginn (${datumDe(v.von)}) storniert — ${clean(grund)}.`,
        ziel: { view: "unterkunft" } });
    return nv;
  },
};
export const unterkunftVertragRepository =
  seriellesRepository(UNTERKUNFT_VERTRAG_KEY, _vertraege, { nurLesen: ["liste"],
  wache: torWache("unterkunft"),
});

// ------------------------------------------------------------
//  §5D — LES ZAHLUNGEN : Soll contre Ist, échéance par échéance.
//  { id, unterkunftId, vertragId?, monat, faelligAm, betragSoll, betragIst,
//    bezahltAm, status?, notiz }
//  L'id d'une échéance de contrat est DÉTERMINISTE (uz:<vertragId>:<monat>) :
//  regénérer un plan ne crée jamais de doublon (règle 19).
// ------------------------------------------------------------
const _zahlungenNeu = {
  async liste() {
    const s = await sGet(UNTERKUNFT_ZAHLUNG_KEY, {});
    return Array.isArray(s.zahlungen) ? s.zahlungen : [];
  },

  async planen(daten, akteur) {
    const fehler = zahlungFehler(daten);
    if (fehler) throw new Error(fehler);
    const id = daten.vertragId && daten.monat ? `uz:${daten.vertragId}:${daten.monat}` : rid();
    const alt = planKontext.aktiv ? planKontext.aktiv.liste : await _zahlungenNeu.liste();   // S-CHANTIER uk-07 : dans un plan, la liste du plan (planSammel.js)
    const schon = alt.find((x) => x.id === id);
    if (schon) return schon;                     // anti-doublon : l'existante fait foi
    // 17.09.2026 (Gate Sweep ④) — l'echeance NAIT dans le mois qu'elle porte.
    // Apres l'anti-doublon, comme partout ici : un plan rejoue rend ses
    // echeances deja plantees sans rien juger de neuf.
    await (planKontext.aktiv ? planKontext.aktiv.sperre(daten.monat, "Zahlung planen") : monatSperrePruefen(daten.monat, "Zahlung planen"));
    const z = { id, unterkunftId: daten.unterkunftId || "", vertragId: daten.vertragId || "",
      monat: daten.monat || "", faelligAm: daten.faelligAm,
      betragSoll: +daten.betragSoll, betragIst: 0, bezahltAm: "",
      status: "", notiz: daten.notiz || "", ts: new Date().toISOString() };
    if (planKontext.aktiv) planKontext.aktiv.liste = [...alt, z]; else await sSet(UNTERKUNFT_ZAHLUNG_KEY, { zahlungen: [...alt, z] });
    if (!planKontext.aktiv) await logEreignis({ domaene: "unterkunft", aktion: "zahlung_geplant", akteur, ref: z.id,   // dans un plan : la trace part APRÈS l'écriture unique (planSammel.js)
      details: { monat: z.monat, betragSoll: z.betragSoll, faelligAm: z.faelligAm } });
    if (!planKontext.aktiv) invalidiere();
    return z;
  },

  /** AUDIT-KOSTEN F2-2/F2-3 — le plan suit le CONTRAT (n°253 : le terme et le
   *  montant font autorité). Une échéance OUVERTE (rien versé, pas « In Klärung »,
   *  mois non clos) hors du terme se retire, tracée ; dans le terme, son Soll
   *  reprend betrag+nebenkosten, même payée d'avance (le Soll suit, l'Ist reste).
   *  Une échéance déjà payée ne se retire jamais : l'argent encaissé reste lisible. */
  async planAbgleichen(v, akteur) {
    if (!v || !v.id) return;
    const alt = await _zahlungenNeu.liste();
    const von = String(v.von || "").slice(0, 7); const bis = String(v.bis || "").slice(0, 7);
    const imTerm = { has: (m) => !vertragStorniert(v) && !!m && (!von || m >= von) && (!bis || m <= bis) };   // MOD-1111 : un bail storniert n'a plus de terme
    const soll = (+v.betrag || 0) + (+v.nebenkosten || 0);
    const neu = []; const weg = []; const geaendert = [];
    for (const z of alt) {
      const eigen = z && z.vertragId === v.id && z.status !== "In Klärung";
      let frei = eigen;
      if (eigen) try { await monatSperrePruefen(z.monat, "Zahlungsplan abgleichen"); } catch (e) { if (!e || !e.monatGeschlossen) throw e; frei = false; }
      if (frei && !(+z.betragIst > 0) && !imTerm.has(z.monat)) { weg.push(z); continue; }
      if (frei && +z.betragSoll !== soll) { geaendert.push(z); neu.push({ ...z, betragSoll: soll }); continue; }
      neu.push(z);
    }
    if (!weg.length && !geaendert.length) return;
    await sSet(UNTERKUNFT_ZAHLUNG_KEY, { zahlungen: neu });
    await logEreignis({ domaene: "unterkunft", aktion: "zahlungsplan_abgeglichen", akteur, ref: v.id,
      details: { entfernt: weg.map((z) => z.monat), sollNeu: soll, angepasst: geaendert.map((z) => z.monat), partner: v.partner, unterkunftId: v.unterkunftId } });
    invalidiere();
  },

  /** Le plan d'échéances d'un contrat, mois par mois jusqu'à `bisMonat` —
   *  idempotent grâce aux ids déterministes : les mois déjà plantés restent. */
  /** @rueckweg loeschen — une échéance du plan se retire. */
  async planErzeugen(vertragId, bisMonat, akteur) {
    const v = (await _vertraege.liste()).find((x) => x.id === vertragId);
    if (!v) throw new Error("Vertrag nicht gefunden."); if (vertragStorniert(v)) throw new Error("Ein stornierter Vertrag hat keinen Zahlungsplan.");
    const proxy = { vertragsBeginn: v.von, vertragsEnde: v.bis, belegungen: [], zahlungen: [] };
    await _zahlungenNeu.planAbgleichen(v, akteur); // AUDIT-KOSTEN F2-3 : « l'existante fait foi » sauf contre le contrat
    // LOT 524 (09.10.2026, audit LAUF 3, classe B) : LE MOIS CLOS EST SAUTE,
    // PAS LA SUITE. Mesure au code : `planen` refuse un mois clos (verrou du
    // mois, juste), et ce refus sortait de la boucle ; les mois OUVERTS qui
    // suivaient ne recevaient jamais leur echeance, sans que personne le
    // sache. Desormais le mois clos est nomme avec son motif et la boucle
    // continue ; toute autre panne s'arrete comme avant. Le retour reste la
    // liste des echeances (ses appelants lisent `.length`) et porte en plus
    // `uebersprungen` : [{ monat, grund }].
    // S-CHANTIER uk-07 (12.11.2026, M1.ba-13) — LE PLAN ENTIER EN UNE ÉCRITURE. `planen` mois par mois relisait
    // la liste ENTIÈRE state:unterkunft_zahlungen, relisait le verrou, et RÉÉCRIVAIT la liste — 24 fois pour
    // un bail de deux ans. `zahlungenPlanenMehrere` (planSammel.js) lit la liste une fois, le verrou une fois,
    // applique la règle de `planen` à chaque mois (même id, même anti-doublon AVANT le verrou, même échéance),
    // saute le mois clos avec le motif de `monatSperrePruefen` (LOT 524, ci-dessus : la suite continue),
    // écrit la liste UNE fois, puis une trace `zahlung_geplant` par échéance neuve, comme avant.
    const { fertig: erzeugt, uebersprungen } = await zahlungenPlanenMehrereMit({ liste: () => _zahlungenNeu.liste(), planen: (d, a) => _zahlungenNeu.planen(d, a), stand: () => abschlussRepository.list(), einzeln: monatSperrePruefen, speicher: sSet, schluessel: UNTERKUNFT_ZAHLUNG_KEY, spur: logEreignis, invalidiere },
      monateVon(proxy, bisMonat).map((monat) => ({ unterkunftId: v.unterkunftId, vertragId: v.id,
        monat, faelligAm: `${monat}-01`, betragSoll: planSollImMonat(v, monat) })),   // UK-05 · QCM A6 + K17.8 : au jour près et selon le cycle ; éteint, c'est `soll`, au centime
      akteur);
    // Toute autre panne (forme de l'échéance) s'arrête comme avant — ici AVANT toute écriture : le plan est
    // posé entier ou pas du tout (avant : les mois déjà plantés restaient, sans les suivants).
    Object.defineProperty(erzeugt, "uebersprungen", { value: uebersprungen, enumerable: false });
    return erzeugt;
  },

  /** Encaisser : les paiements S'AJOUTENT — un acompte fait un Teilbezahlt,
   *  le solde fait un Bezahlt. La différence reste lisible, jamais gommée. */
  async erfassen(id, { betrag, bezahltAm = "", notiz = "", clientRequestId = null, erwartetIst = undefined, ueberzahlungBestaetigt = false }, akteur) {
    if (!(+betrag > 0)) throw new Error("Betrag muss positiv sein.");
    const alt = await _zahlungenNeu.liste();
    const z = alt.find((x) => x.id === id);
    if (!z) throw new Error("Zahlung nicht gefunden.");
    // 17.09.2026 (Gate Sweep ④) — l'acompte s'ajoute au mois DE L'ECHEANCE
    // (`z.monat`, que la ligne de Verlauf nomme plus bas) : ses deux voisines,
    // `korrigieren` et `loeschen`, refusent deja sur un mois clos.
    await monatSperrePruefen(zahlungMonat(z), "Zahlung erfassen");   // UK-10 : sans mois, le mois de l'échéance (AUS unterkunft:zahlung_monat_fallback)
    // ============================================================
    //  BUGS-947 · LA MEME MAIN, L'AUTRE PORTE — ET C'EST LA ROUTE NORMALE.
    //
    //  POURQUOI CETTE PORTE-CI EST TOUCHEE ALORS QUE LE BALAYAGE NOMMAIT
    //  `zahlungErfassen`. Les deux sont le MEME geste a l'ecran :
    //  `UnterkunftHaeuser.jsx#zahlungSpeichern` choisit `erfassen` quand une
    //  echeance tient le mois, et `zahlungErfassen` seulement SANS echeance
    //  (« la porte legacy reste — une maison sans plan doit pouvoir
    //  encaisser »). Une maison planifiee passe donc TOUJOURS par ici.
    //  Garder le repli et laisser la route principale ouverte aurait rendu
    //  le correctif trompeur : le bouton aurait paru garde en encaissant
    //  toujours deux fois. L'unite a proteger est LE GESTE, pas la porte.
    //
    //  ET ELLE CUMULE, ce qui est pire qu'empiler : `betragIst` s'ADDITIONNE.
    //  Un rejeu ne pose pas une ligne de trop qu'on verrait — il GONFLE un
    //  montant deja juste, et rien a l'ecran ne distingue le resultat d'un
    //  versement plus gros.
    //
    //  LA CLEF SE GARDE SUR LA LIGNE, en liste, parce que l'echeance recoit
    //  legitimement PLUSIEURS versements (acompte, puis solde) : retenir
    //  seulement la derniere clef laisserait repasser un rejeu arrive apres
    //  un versement suivant. La liste reste courte par nature — un acompte
    //  et un solde, pas un journal.
    // ============================================================
    const ruf = clean(clientRequestId) || null;
    if (ruf && (z.zahlRufe || []).includes(ruf)) return z;
    // PR-verw-c-05 — DEUX POSTES, LE MÊME LOYER. La clef ne garde que le geste
    // d'UN poste ; deux postes qui voyaient « offen 900 € » encaissaient tous
    // deux (Ist 1800 pour Soll 900, deux « ✓ »). Deux gardes, après la clef
    // (un rejeu du même geste reste un succès muet) :
    //  ① l'écran envoie l'Ist qu'il AFFICHAIT (`erwartetIst`, même idiome que
    //    `erwartetMaId` de fuhrpark.zuordnen) : s'il a bougé, on refuse ;
    //  ② une échéance déjà soldée ne s'encaisse plus sans confirmation
    //    (`ueberzahlungBestaetigt`) — l'écran la demande, rien n'est retiré.
    const istJetzt = Math.round((+z.betragIst || 0) * 100) / 100;
    if (erwartetIst !== undefined && erwartetIst !== null
      && Math.round((+erwartetIst || 0) * 100) / 100 !== istJetzt) {
      const e = new Error("Zahlung wurde inzwischen erfasst — bitte neu laden.");
      e.code = "zahlung_veraltet"; throw e;
    }
    if (!ueberzahlungBestaetigt && (+z.betragSoll || 0) > 0 && istJetzt >= (+z.betragSoll || 0)) {
      const e = new Error("Diese Fälligkeit ist bereits bezahlt — bitte neu laden.");
      e.code = "bereits_bezahlt"; throw e;
    }
    const nz = { ...z, betragIst: Math.round(((+z.betragIst || 0) + +betrag) * 100) / 100,
      bezahltAm: bezahltAm || heuteIso(),
      zahlRufe: ruf ? [...(z.zahlRufe || []), ruf] : (z.zahlRufe || []),
      notiz: notiz || z.notiz };
    await sSet(UNTERKUNFT_ZAHLUNG_KEY, { zahlungen: alt.map((x) => (x.id === id ? nz : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "zahlung_erfasst", akteur, ref: id,
      vorher: String(z.betragIst || 0), nachher: String(nz.betragIst),
      details: { monat: z.monat, betrag: +betrag, bezahltAm: nz.bezahltAm, unterkunftId: z.unterkunftId } });
    invalidiere();
    return nz;
  },

  /** « In Klärung » est une DÉCISION — posée et levée explicitement, tracée. */
  /** @rueckweg korrigieren — une clarification se corrige. */
  async klaerung(id, an, akteur, grund) {
    const alt = await _zahlungenNeu.liste();
    const z = alt.find((x) => x.id === id);
    if (!z) throw new Error("Zahlung nicht gefunden.");
    const nz = { ...z, status: an ? "In Klärung" : "" };
    await sSet(UNTERKUNFT_ZAHLUNG_KEY, { zahlungen: alt.map((x) => (x.id === id ? nz : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: an ? "zahlung_in_klaerung" : "zahlung_klaerung_aufgehoben",
      akteur, grund: grund || null, ref: id, details: { monat: z.monat, unterkunftId: z.unterkunftId } });
    invalidiere();
    await zahlungKlaerungMelden({ an, zahlung: nz, grund, hausLesen: async () => (await _roh.liste()).find((u) => u && u.id === nz.unterkunftId) || null,   // F4 (vague 3, C17) : la Klärung sonne chez le décideur, « geklärt » la retire — unterkunft:zahlung_klaerung_1130 (AUS), zahlungKlaerung.js
      senden: (n) => melde(n), zurueckziehen: async (gid) => imHintergrund(() => nachUnterwegs(gid, () => notificationsRepository.zurueckziehen(gid)), "[unterkunft] zurückziehen") });
    return nz;
  },

  /** ============================================================
   *  04.09.2026, constructeur R7 (ronde-6-offen n°14 : « paiement PARTIEL
   *  corrigeable — une ligne saisie à un mauvais MONTANT ne se corrige que
   *  par suppression + ressaisie »).
   *
   *  `erfassen` AJOUTE (l.812, doctrine « la différence reste lisible,
   *  jamais gommée ») : un acompte tapé 1.500 au lieu de 150 ne se reprend
   *  pas — il faudrait détruire l'échéance entière, donc son Soll, son id
   *  déterministe et son histoire. La correction porte donc son NOM.
   *
   *  CE QU'ELLE CORRIGE, ET RIEN D'AUTRE : `betragIst` (le versé),
   *  `bezahltAm`, `monat`. Le SOLL ne bouge pas ici — il vient du contrat
   *  (n°253), et le changer serait décider d'un loyer, pas corriger une
   *  saisie. Motif Pflicht, avant → après chiffré au Verlauf, verrou du
   *  mois : ni le mois d'origine ni le mois visé ne doivent être clos.
   *  ============================================================ */
  async korrigieren(id, patch, grund, akteur) {
    const alt = await _zahlungenNeu.liste();
    const z = alt.find((x) => x.id === id);
    if (!z) throw new Error("Zahlung nicht gefunden.");
    if (!clean(grund)) throw new Error("Grund der Korrektur ist Pflicht — ein Euro ändert sich nie stumm.");
    const p = patch || {};
    const betragIst = p.betragIst != null && p.betragIst !== ""
      ? Math.round(+p.betragIst * 100) / 100 : (+z.betragIst || 0);
    if (!(betragIst >= 0) || Number.isNaN(betragIst))
      throw new Error("Betrag darf nicht negativ sein.");
    const monat = clean(p.monat) || z.monat || "";
    const bezahltAm = p.bezahltAm != null ? clean(p.bezahltAm) : (z.bezahltAm || "");
    const nz = { ...z, betragIst, monat, bezahltAm,
      korrigiertVon: akteur || null, korrigiertGrund: clean(grund),
      korrigiertTs: new Date().toISOString() };
    if (betragIst === (+z.betragIst || 0) && monat === (z.monat || "")
      && bezahltAm === (z.bezahltAm || "")) return z; // non-geste : aucune trace
    await monatSperrePruefen(zahlungMonat(z), "Zahlung korrigieren");   // UK-10 : sans mois, le mois de l'échéance
    if (monat !== z.monat) await monatSperrePruefen(monat, "Zahlung korrigieren");
    const fehler = zahlungFehler({ ...nz, betragSoll: nz.betragSoll, faelligAm: nz.faelligAm });
    if (fehler) throw new Error(fehler);
    // AUDIT-KOSTEN F2-4 — l'id d'une échéance de contrat NOMME son mois
    // (uz:<v>:<mois>). Corriger le mois, c'est porter le VERSEMENT sur l'échéance
    // du mois visé ; celle d'origine reste due (le contrat la réclame).
    const zielId = z.vertragId && monat !== z.monat ? `uz:${z.vertragId}:${monat}` : null;
    if (zielId) {
      const ziel = alt.find((x) => x.id === zielId);
      const nziel = ziel ? { ...ziel, betragIst: Math.round(((+ziel.betragIst || 0) + betragIst) * 100) / 100,
        bezahltAm: bezahltAm || ziel.bezahltAm || "", korrigiertVon: nz.korrigiertVon, korrigiertGrund: nz.korrigiertGrund,
        korrigiertTs: nz.korrigiertTs } : { ...nz, id: zielId, faelligAm: `${monat}-01` };
      const quelle = { ...z, betragIst: 0, bezahltAm: "", korrigiertVon: nz.korrigiertVon,
        korrigiertGrund: nz.korrigiertGrund, korrigiertTs: nz.korrigiertTs };
      const rest = alt.filter((x) => x.id !== zielId).map((x) => (x.id === id ? quelle : x));
      await sSet(UNTERKUNFT_ZAHLUNG_KEY, { zahlungen: ziel ? [...rest, nziel] : rest.concat(nziel) });   // MOD-1111 : l'échéance d'origine reste due, cible présente ou non
      Object.assign(nz, nziel);
    } else
    await sSet(UNTERKUNFT_ZAHLUNG_KEY, { zahlungen: alt.map((x) => (x.id === id ? nz : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "zahlung_korrigiert", akteur,
      grund: clean(grund), ref: id,
      vorher: `${z.monat || "?"}: ${euro(+z.betragIst || 0)} (${z.bezahltAm || "—"})`,
      nachher: `${monat || "?"}: ${euro(betragIst)} (${bezahltAm || "—"})`,
      details: { monat, betragIst, betragSoll: z.betragSoll, bezahltAm } });
    invalidiere();
    return nz;
  },

  /** Une échéance saisie par erreur peut partir — motivée, tracée.
   *  04.09.2026, constructeur R7 (G8 ROUGE ⑨ : « une échéance de logement ne
   *  se retire par AUCUN écran ») : la porte a désormais son 🗑 dans
   *  l'échéancier (UnterkunftVertraege.jsx), et les deux verrous que
   *  `zahlungLoeschen` (legacy, l.348) porte déjà — le MOTIF Pflicht, et le
   *  mois clos qui refuse. Un Soll qui disparaît est une dette qui
   *  disparaît : la même exigence, à la même hauteur. */
  async loeschen(id, akteur, grund) {
    const alt = await _zahlungenNeu.liste();
    const z = alt.find((x) => x.id === id);
    if (!z) return false;
    if (!clean(grund)) throw new Error("Grund der Löschung ist Pflicht — eine Forderung verschwindet nie stumm.");
    await monatSperrePruefen(zahlungMonat(z), "Zahlung löschen");   // UK-10 : sans mois, le mois de l'échéance
    await sSet(UNTERKUNFT_ZAHLUNG_KEY, { zahlungen: alt.filter((x) => x.id !== id) });
    await logEreignis({ domaene: "unterkunft", aktion: "zahlung_geloescht", akteur,
      grund: clean(grund), ref: id,
      vorher: `${z.monat || "?"}: Soll ${euro(+z.betragSoll || 0)} · Ist ${euro(+z.betragIst || 0)}`,
      nachher: "gelöscht",
      details: { monat: z.monat, betragSoll: z.betragSoll, betragIst: z.betragIst || 0 } });
    invalidiere();
    return true;
  },
};
export const unterkunftZahlungRepository =
  seriellesRepository(UNTERKUNFT_ZAHLUNG_KEY, _zahlungenNeu, { nurLesen: ["liste"],
  // 17.09.2026 — domaine `unterkunft`, SANS EXCEPTION. `planen` avait ete
  // exceptee comme « porte interne » : c'est faux au sens de la garde.
  // `planErzeugen` passe par l'objet brut (`_zahlungenNeu.planen`) et ne la
  // voit donc jamais, et personne d'autre ne l'appelle du dehors (mesure du
  // 17.09 : deux appelants, tous deux sur `planErzeugen`). L'exception
  // n'ouvrait rien a la cascade — elle ne faisait qu'ouvrir la porte a qui
  // n'en a pas le droit.
  wache: torWache("unterkunft"),
});

// ------------------------------------------------------------
//  §17 — LES REGELN : les seuils du module se règlent DANS l'app.
// ------------------------------------------------------------
const _regeln = {
  async lesen() { return regelnMitStandard(await sGet(UNTERKUNFT_REGELN_KEY, null)); },

  async setzen(patch, akteur) {
    const p = patch || {};
    if (p.bedarfAbStufe != null && !["fern", "mittel"].includes(p.bedarfAbStufe))
      throw new Error(`bedarfAbStufe: „fern" oder „mittel".`);
    if (p.warnAuslastung != null && !(+p.warnAuslastung > 0 && +p.warnAuslastung <= 1))
      throw new Error("warnAuslastung: Wert zwischen 0 und 1.");
    if (p.vertragWarnTage != null && !(+p.vertragWarnTage > 0))
      throw new Error("vertragWarnTage: positive Zahl.");
    const alt = await _regeln.lesen();
    const neu = regelnMitStandard({ ...alt, ...p });
    // 17.09.2026 (Gate Sweep ⑦) — LES MEMES SEUILS, REPOSES, NE SONT PAS UN
    // REGLAGE. Un formulaire renvoye sans rien changer ecrivait une ligne de
    // Verlauf « regeln_geaendert » avec un avant et un apres identiques : le
    // journal racontait une decision qui n'a pas eu lieu (n°158 a l'envers).
    if (JSON.stringify(neu) === JSON.stringify(alt)) return alt;
    await sSet(UNTERKUNFT_REGELN_KEY, neu);
    await logEreignis({ domaene: "unterkunft", aktion: "regeln_geaendert", akteur,
      vorher: JSON.stringify(alt), nachher: JSON.stringify(neu),
      details: { felder: Object.keys(p) } });
    invalidiere();
    return neu;
  },
};
export const unterkunftRegelnRepository =
  seriellesRepository(UNTERKUNFT_REGELN_KEY, _regeln, { nurLesen: ["lesen"],
  wache: torWache("unterkunft"),
});

// ════════════════════════════════════════════════════════════
//  F2 — UPDATE 13 DU CONCEPT (Wortlaut 219) : CE QUI S'ENREGISTRE D'UNE
//  DÉCISION D'UNTERKUNFT, ET CE QUI LE REPREND.
//
//  CE QUE LA PORTE FAIT. Elle garde le FAIT : l'offre choisie, son coût, sa
//  source, la date, QUI a décidé, et si une réservation a été faite. Rien de
//  plus. C'est le concept mot pour mot : « Offre choisie, coût, source, date,
//  décision humaine, réservation et annulation enregistrées ».
//
//  CE QU'ELLE NE FAIT JAMAIS, et ce n'est pas une omission :
//   · elle ne réserve rien. « Aucun achat automatique » (update 13), et la
//     clause 224 ⑥ le redit : la réservation automatique « reste de toute
//     façon exclue du concept ». Le champ `gebucht` est un CONSTAT que
//     l'humain pose, jamais un ordre que la porte exécute ;
//   · elle ne touche AUCUN Vertrag. Une décision reprise laisse le contrat
//     exactement où il est (recette : « annulation ou replanification =
//     coût et urgence recalculés, contrat préservé ») ;
//   · elle n'écrit aucune adresse privée. Ce qu'elle garde du salarié, c'est
//     son identifiant et son nom d'affichage, comme partout ailleurs dans ce
//     fichier.
//
//  LE DOUBLON EST UN REFUS, PAS UN AVERTISSEMENT. La recette demande :
//  « logement déjà réservé = pas de doublon ». Une deuxième décision vivante
//  pour le même homme, la même Baustelle et le même début est donc refusée
//  avec son motif, et le geste à faire est nommé : reprendre d'abord.
// ════════════════════════════════════════════════════════════
/** Qui apprend qu'une décision d'Unterkunft est posée ou reprise. Les mêmes
 *  trois profils que la Belegung : celui qui tient l'écran, celle qui tient
 *  les Stammdaten et le coût, celui qui a envoyé l'homme sur le chantier. */
export const UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER = ["unterkunft", "verwaltung", "einsatzleiter"];

// 30.09.2026 · concept Unterkunft et Tankgeld (Wortlaut 269) — LA CLÉ PORTE
// DEUX LISTES : les décisions et les candidats ajoutés à la main. Toute
// écriture repart de l'objet ENTIER relu, sinon écrire l'une effacerait
// l'autre (la leçon de l'import Excel qui écrasait le blob).
async function entscheidungRoh() {
  const s = await sGet(UNTERKUNFT_ENTSCHEIDUNG_KEY, {});
  return s && typeof s === "object" ? s : {};
}
async function entscheidungSchreiben(patch) {
  const alt = await entscheidungRoh();
  await sSet(UNTERKUNFT_ENTSCHEIDUNG_KEY, { ...alt, ...patch });
}

/** Une prévision reçue de l'écran : des nombres ou `null`, rien d'autre. */
function prognoseSauber(p) {
  if (!p || typeof p !== "object") return null;
  const z = (v) => (v == null || v === "" || !Number.isFinite(+v) ? null : +v);
  const out = { pendelnEuro: z(p.pendelnEuro), anAbreiseEuro: z(p.anAbreiseEuro),
    unterkunftEuro: z(p.unterkunftEuro), mitUnterkunftEuro: z(p.mitUnterkunftEuro),
    ersparnisEuro: z(p.ersparnisEuro), tage: z(p.tage),
    quelle: ["tank", "regel"].includes(clean(p.quelle)) ? clean(p.quelle) : null };
  return out.pendelnEuro == null ? null : out;
}

const _entscheidungen = {
  async liste() {
    const s = await sGet(UNTERKUNFT_ENTSCHEIDUNG_KEY, {});
    return Array.isArray(s.entscheidungen) ? s.entscheidungen : [];
  },

  /** UK-08 (audit 08-B4) : LES DEUX LISTES EN UNE LECTURE. `liste()` et
   *  `kandidatenListe()` lisaient la même clé chacune de son côté ; les écrans
   *  et le veilleur passent par ici et trient avec les `select` de
   *  entscheidungRoh.js. Les deux anciennes portes restent : rien d'autre ne bouge. */
  async beides() {
    const s = await entscheidungRoh();
    return { entscheidungen: Array.isArray(s.entscheidungen) ? s.entscheidungen : [],
      kandidaten: Array.isArray(s.kandidaten) ? s.kandidaten : [] };
  },

  /** Les candidats ajoutés à la main (concept §3), retirés compris : un
   *  retrait garde son motif, il ne s'efface pas. */
  async kandidatenListe() {
    const s = await entscheidungRoh();
    return Array.isArray(s.kandidaten) ? s.kandidaten : [];
  },

  async kandidatHinzufuegen(daten, akteur) {
    const fehler = kandidatFehler(daten);
    if (fehler) throw new Error(fehler);
    // 30.09.2026, Gate Sweep D1 : l'état se relit ICI, dans la porte, pour
    // que le refus du doublon (ci-dessous) soit visiblement posé ENTRE la
    // relecture et l'écriture — un second clic trouve le candidat déjà là.
    const roh = await sGet(UNTERKUNFT_ENTSCHEIDUNG_KEY, {});
    const alle = Array.isArray(roh.kandidaten) ? roh.kandidaten : [];
    const doppelt = alle.find((k) => k && !k.entfernt
      && gleicherName(k.baustelle, daten.baustelle)
      && gleicherName(k.mitarbeiterName, daten.mitarbeiterName)
      && clean(k.von) === clean(daten.von).slice(0, 10));
    if (doppelt) throw new Error("Dieser Kandidat ist bereits eingetragen.");
    const k = {
      id: rid(),
      mitarbeiterId: clean(daten.mitarbeiterId) || null,
      mitarbeiterName: clean(daten.mitarbeiterName),
      baustelle: clean(daten.baustelle),
      von: clean(daten.von).slice(0, 10),
      bis: clean(daten.bis).slice(0, 10),
      grund: clean(daten.grund),
      angelegtVon: clean(akteur) || null,
      angelegtAm: isoDay(new Date()),
      // WORTLAUT 322 — QUI A SÉLECTIONNÉ. « le prüfung se fait
      // automatiquement et selectionne les canditats.. ensuite un examen se
      // fait humainement. » Un candidat inscrit par la Prüfung doit se
      // reconnaître, pour trois raisons qui comptent toutes :
      //  · l'homme qui ouvre la liste sait ce qu'il examine et ce qu'il a
      //    lui-même posé ;
      //  · le tour suivant ne retire QUE ses propres inscriptions, jamais le
      //    travail d'une main ;
      //  · et la trace ne laisse pas croire qu'une personne a jugé.
      // Le défaut est « hand » : une inscription dont la source n'est pas dite
      // est tenue pour humaine, donc la machine n'y touche pas.
      quelle: KANDIDAT_QUELLEN.includes(clean(daten.quelle)) ? clean(daten.quelle) : "hand",
      entfernt: false,
    };
    await entscheidungSchreiben({ kandidaten: [...alle, k] });
    await logEreignis({ domaene: "unterkunft", aktion: "unterkunft_kandidat_angelegt",
      akteur, ref: k.id,
      details: { baustelle: k.baustelle, person: k.mitarbeiterName, von: k.von, bis: k.bis,
        grund: k.grund || "ohne Grund" } });
    invalidiere();
    return k;
  },

  // @rueckweg kandidatHinzufuegen
  async kandidatEntfernen({ id, grund, akteur = null } = {}) {
    if (!clean(grund)) throw new Error("Ein Entfernen braucht einen Grund.");
    // 30.09.2026, Gate Sweep D1 : même relecture dans la porte ; le second
    // clic trouve `entfernt` déjà posé et se fait refuser ci-dessous.
    const roh = await sGet(UNTERKUNFT_ENTSCHEIDUNG_KEY, {});
    const alle = Array.isArray(roh.kandidaten) ? roh.kandidaten : [];
    const k = alle.find((x) => x && x.id === id);
    if (!k) throw new Error("Kandidat nicht gefunden.");
    if (k.entfernt) throw new Error("Dieser Kandidat wurde bereits entfernt.");
    const neu = { ...k, entfernt: true, entferntGrund: clean(grund), entferntVon: akteur || null,
      entferntAm: new Date().toISOString() };
    await entscheidungSchreiben({ kandidaten: alle.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "unterkunft_kandidat_entfernt",
      akteur, ref: id, grund: clean(grund),
      details: { baustelle: k.baustelle, person: k.mitarbeiterName, von: k.von } });
    invalidiere();
    return neu;
  },

  /** Wortlaut 271 : le retour de fin de séjour. Reprendrait-on ce logement
   *  (« wieder » oui ou non, avec une remarque) et combien a-t-il coûté
   *  réellement. Seulement quand le séjour est terminé : juger un logement
   *  avant d'y avoir dormi serait deviner. Un nouveau retour remplace le
   *  précédent, et l'ancien reste au Verlauf. */
  async rueckblickSetzen({ id, wieder = null, notiz = "", istUnterkunftEuro = null, akteur = null } = {}) {
    const alle = await _entscheidungen.liste();
    const e = alle.find((x) => x && x.id === id);
    if (!e) throw new Error("Entscheidung nicht gefunden.");
    if (e.zurueckgenommen) throw new Error("Diese Entscheidung wurde zurückgenommen.");
    if (clean(e.wahl) !== "unterkunft") throw new Error("Ein Rückblick gibt es nur für eine Unterkunft.");
    if (clean(e.schritt) !== "beendet") throw new Error("Rückblick erst nach „Aufenthalt beendet“.");
    if (wieder !== true && wieder !== false) throw new Error("Bitte sagen: wieder buchen, ja oder nein.");
    if (wieder === false && !clean(notiz)) throw new Error("„Nicht wieder“ braucht einen Grund.");
    const ist = istUnterkunftEuro == null || istUnterkunftEuro === "" ? null : +istUnterkunftEuro;
    if (ist != null && !(Number.isFinite(ist) && ist >= 0)) throw new Error("Tatsächliche Kosten: Zahl ab 0.");
    await monatSperrePruefen(entscheidungMonat(e), "Unterkunft-Rückblick");
    const neu = { ...e, rueckblick: { wieder, notiz: clean(notiz), von: akteur || null, am: isoDay(new Date()) },
      istUnterkunftEuro: ist != null ? ist : (e.istUnterkunftEuro == null ? null : e.istUnterkunftEuro) };
    await entscheidungSchreiben({ entscheidungen: alle.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "unterkunft_rueckblick_gesetzt",
      akteur, ref: id, vorher: e.rueckblick ? (e.rueckblick.wieder ? "wieder" : "nicht_wieder") : "ohne",
      nachher: wieder ? "wieder" : "nicht_wieder", grund: clean(notiz) || undefined,
      details: { baustelle: e.baustelle, angebot: e.angebotName,
        kosten: ist == null ? "wie Angebot" : euro(ist) } });
    invalidiere();
    return neu;
  },

  /** Concept §6 : une étape à la fois, datée, et le retour avec motif. La
   *  réservation n'est « erfolgt » qu'à l'étape « gebucht » : une offre
   *  choisie n'est pas un lit réservé. */
  async schrittSetzen({ id, schritt, grund = "", akteur = null } = {}) {
    const alle = await _entscheidungen.liste();
    const e = alle.find((x) => x && x.id === id);
    if (!e) throw new Error("Entscheidung nicht gefunden.");
    if (e.zurueckgenommen) throw new Error("Diese Entscheidung wurde zurückgenommen.");
    if (clean(e.wahl) !== "unterkunft") throw new Error("Schritte gibt es nur für eine Unterkunft.");
    const f = schrittFehler(e.schritt, schritt, grund);
    if (f) throw new Error(f);
    await monatSperrePruefen(entscheidungMonat(e), "Unterkunft-Schritt setzen");
    const jetzt = new Date().toISOString();
    const iNeu = UNTERKUNFT_SCHRITTE.indexOf(schritt);
    const neu = { ...e, schritt,
      gebucht: iNeu >= UNTERKUNFT_SCHRITTE.indexOf("gebucht") ? true : (e.gebucht === true ? null : e.gebucht),
      schritte: [...(Array.isArray(e.schritte) ? e.schritte : []),
        { schritt, am: jetzt, von: akteur || null, grund: clean(grund) || null }] };
    await entscheidungSchreiben({ entscheidungen: alle.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "unterkunft_schritt_gesetzt",
      akteur, ref: id, vorher: e.schritt || "ohne", nachher: schritt, grund: clean(grund) || undefined,
      details: { baustelle: e.baustelle, person: e.mitarbeiterName,
        schritt: SCHRITT_TEXT[schritt] || schritt } });
    invalidiere();
    return neu;
  },

  async entscheidungFesthalten(daten, akteur) {
    const fehler = entscheidungFehler(daten);
    if (fehler) throw new Error(fehler);
    // LE VERROU DU MOIS CLOS. Une décision porte une date ET un coût : posée
    // sur un mois déjà payé, elle déplacerait de l'argent que la paie a
    // arrêté. Le mois du DÉBUT fait foi, comme pour les Zahlungen.
    await monatSperrePruefen(entscheidungMonat(daten), "Unterkunft-Entscheidung festhalten");
    const alle = await _entscheidungen.liste();
    const vorhanden = alle.find((x) => x && !x.zurueckgenommen
      && gleicherName(x.baustelle, daten.baustelle)
      && (clean(daten.mitarbeiterId) && clean(x.mitarbeiterId)   // MOD-1111 : l'id ne tranche que si les DEUX le portent
        ? clean(x.mitarbeiterId) === clean(daten.mitarbeiterId)
        : gleicherName(x.mitarbeiterName, daten.mitarbeiterName))
      && clean(x.von).slice(0, 10) === clean(daten.von).slice(0, 10));
    if (vorhanden)
      throw new Error(`Für ${clean(daten.mitarbeiterName) || clean(daten.mitarbeiterId)} `
        + `ab dem ${anzeigeTag(clean(daten.von).slice(0, 10))} ist bereits eine Entscheidung festgehalten `
        + `(${vorhanden.wahl}). Erst zurücknehmen, dann neu entscheiden.`);
    const jetztIso = new Date().toISOString();
    const e = {
      id: rid(),
      mitarbeiterId: clean(daten.mitarbeiterId) || null,
      mitarbeiterName: clean(daten.mitarbeiterName),
      baustelle: clean(daten.baustelle),
      von: clean(daten.von).slice(0, 10),
      bis: clean(daten.bis).slice(0, 10),
      wahl: clean(daten.wahl),
      angebotName: clean(daten.angebotName),
      // L'offre est-elle UNE DE NOS MAISONS ? Si oui, la Zuordnung se
      // prépare toute seule (`zuordnungAusEntscheidung`) et personne ne
      // retape la période. Si non, ce champ reste `null` : une offre externe
      // n'est pas une maison, et ce n'est pas ici qu'on en fabrique une.
      unterkunftId: clean(daten.unterkunftId) || null,
      // La SOURCE de l'offre : d'où vient le prix. Sans elle, un chiffre n'a
      // pas d'auteur, et personne ne peut le revérifier.
      quelle: clean(daten.quelle),
      kostenEuro: daten.kostenEuro == null ? null : +daten.kostenEuro,
      naechte: daten.naechte == null ? null : +daten.naechte,
      // La FORMULE et ses hypothèses, telles que l'écran les a montrées :
      // une décision se relit avec le calcul qui l'a fondée, pas seulement
      // avec son résultat.
      formel: clean(daten.formel),
      annahmen: Array.isArray(daten.annahmen) ? daten.annahmen.map((a) => clean(a)) : [],
      // `null` n'est pas `false` : une réservation non renseignée n'est pas
      // une réservation refusée.
      gebucht: daten.gebucht == null ? null : !!daten.gebucht,
      entschiedenVon: clean(daten.entschiedenVon),
      entschiedenAm: clean(daten.entschiedenAm) || isoDay(new Date()),
      notiz: clean(daten.notiz),
      // Concept du 30.09 (§5, §6, §7) : l'offre se relit (lien, capacité,
      // annulation, date de vérification), le budget se garde, et le Tank
      // qui reste permis avec un lit (Anreise, lokale Fahrten, Abreise) est
      // ce que la Freigabe relira. `null` = non dit, jamais zéro.
      signalStark: daten.signalStark === true,
      // CONCEPT §8 — LES DEUX PRÉMISSES QUE LA DÉCISION NE GARDAIT PAS, et
      // sans lesquelles la réévaluation ciblée ne pouvait pas les comparer :
      // les horaires (jour ou nuit) et la mobilité (conduit ou passager). Une
      // comparaison a besoin des DEUX côtés, celui d'aujourd'hui et celui du
      // moment du choix ; il manquait le second.
      //
      // « null » QUAND L'APPELANT NE LE DIT PAS, et c'est tout l'intérêt : les
      // décisions prises AVANT aujourd'hui portent « null », et la
      // réévaluation dira « non comparable » au lieu de « inchangé » ou
      // « changé ». Un inconnu ne rouvre pas un dossier, et il ne se taît pas
      // non plus.
      //
      // (Deux mots de ce commentaire avaient disparu à l'écriture : mes
      // accents graves, passés dans une chaîne de shell, y ont été exécutés
      // comme des commandes. Même famille que « un heredoc mange les
      // antislashs », et le shell n'a même pas bronché.)
      nachtSchicht: daten.nachtSchicht == null ? null : !!daten.nachtSchicht,
      mobilitaet: MOBILITAET.includes(clean(daten.mobilitaet)) ? clean(daten.mobilitaet) : null,
      // Wortlaut 273 ④ : la limite du dossier au moment du choix, et si le
      // choix la dépassait (alors le motif est dans `notiz`).
      ueberGrenze: daten.ueberGrenze === true,
      grenzeProNacht: daten.grenzeProNacht == null || !Number.isFinite(+daten.grenzeProNacht)
        ? null : +daten.grenzeProNacht,
      lien: clean(daten.lien),
      kapazitaet: daten.kapazitaet == null || daten.kapazitaet === "" ? null : +daten.kapazitaet,
      stornoBedingungen: clean(daten.stornoBedingungen),
      geprueftAm: clean(daten.geprueftAm).slice(0, 10),
      budgetEuro: daten.budgetEuro == null || daten.budgetEuro === "" ? null : +daten.budgetEuro,
      tankBudget: daten.tankBudget && typeof daten.tankBudget === "object" ? {
        anreiseEuro: daten.tankBudget.anreiseEuro == null ? null : +daten.tankBudget.anreiseEuro,
        lokaleFahrtenEuro: daten.tankBudget.lokaleFahrtenEuro == null ? null : +daten.tankBudget.lokaleFahrtenEuro,
        abreiseEuro: daten.tankBudget.abreiseEuro == null ? null : +daten.tankBudget.abreiseEuro,
      } : null,
      // Wortlaut 271 ⑤ : la PRÉVISION du moment du choix, gardée telle
      // quelle pour être comparée au réel après le séjour.
      prognose: prognoseSauber(daten.prognose),
      // A15 : UNE SEULE AUTORITE pour ce defaut — `schrittVon` (entscheidung.js),
      schritt: clean(daten.wahl) === "unterkunft" ? schrittVon(daten) : null,  // que `entscheidungFehler` lit aussi.
      schritte: [],
      zurueckgenommen: false,
      ts: jetztIso,
    };
    await entscheidungSchreiben({ entscheidungen: [...alle, e] });
    await logEreignis({ domaene: "unterkunft", aktion: "unterkunft_entscheidung_festgehalten",
      akteur, ref: e.id,
      details: { baustelle: e.baustelle, person: e.mitarbeiterName, wahl: e.wahl,
        angebot: e.angebotName, quelle: e.quelle, von: e.von, bis: e.bis || "offen",
        kosten: e.kostenEuro == null ? "unbekannt" : euro(e.kostenEuro) } });
    invalidiere();
    await meldeAlle(UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER.map((drole) => ({   // 26.10 : UN lot, et un id PAR profil — avec un id commun, chaque avis écrasait le précédent : seul l'Einsatzleiter recevait
      an: "dispo:" + drole, typ: "unterkunft_entscheidung",
        prioritaet: "info", id: "uk-entscheidung:" + e.id + ":" + drole,
        titel: `Unterkunft-Entscheidung: ${e.baustelle}`,
        text: `${e.mitarbeiterName || e.mitarbeiterId || "?"} — ${({ unterkunft: "Unterkunft", fahrt: "Fahrt", offen: "offen" })[e.wahl] || e.wahl}`   // P027-2
          + (e.kostenEuro == null ? "" : `, ${euro(e.kostenEuro)}`)
          + `, ab ${String(e.von || "").replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3.$2.$1")}. Entschieden von ${e.entschiedenVon}.`,
        ziel: { view: "unterkunft" } })));
    return e;
  },

  // @rueckweg entscheidungFesthalten
  async entscheidungZuruecknehmen({ id, grund, akteur = null } = {}) {
    // UN RETOUR SANS MOTIF N'EST PAS UN RETOUR, c'est un effacement. La règle
    // de la maison, et la cinquième question du Gate Sweep.
    if (!clean(grund))
      throw new Error("Eine Rücknahme braucht einen Grund — bitte die Notiz ausfüllen.");
    const alle = await _entscheidungen.liste();
    const e = alle.find((x) => x && x.id === id);
    if (!e) throw new Error("Entscheidung nicht gefunden.");
    if (e.zurueckgenommen)
      throw new Error("Diese Entscheidung wurde bereits zurückgenommen.");
    await monatSperrePruefen(entscheidungMonat(e), "Unterkunft-Entscheidung zurücknehmen");
    const jetztIso = new Date().toISOString();
    // LE CONTRAT RESTE. Rien ici ne lit ni n'écrit `UNTERKUNFT_VERTRAG_KEY` :
    // reprendre une décision de logement ne résilie pas le bail de la maison
    // qui l'aurait accueilli. Le coût et l'urgence, eux, se RECALCULENT à la
    // lecture suivante, parce qu'ils ne sont stockés nulle part.
    const neu = { ...e, zurueckgenommen: true, ruecknahmeGrund: clean(grund),
      ruecknahmeVon: akteur || null, ruecknahmeAm: jetztIso };
    await entscheidungSchreiben({ entscheidungen: alle.map((x) => (x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "unterkunft_entscheidung_zurueckgenommen",
      akteur, ref: id, vorher: e.wahl, nachher: "zurueckgenommen", grund: clean(grund),
      details: { baustelle: e.baustelle, person: e.mitarbeiterName, von: e.von } });
    invalidiere();
    await meldeAlle(UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER.map((drole) => ({   // 26.10 : un lot, un id par profil (même défaut qu'au festhalten)
      an: "dispo:" + drole, typ: "unterkunft_entscheidung",
        prioritaet: "wichtig", id: "uk-entscheidung-zurueck:" + id + ":" + drole,
        titel: `Unterkunft-Entscheidung zurückgenommen: ${e.baustelle}`,
        text: `${e.mitarbeiterName || e.mitarbeiterId || "?"} — ${clean(grund)}`,
        ziel: { view: "unterkunft" } })));
    return neu;
  },
};
export const unterkunftEntscheidungRepository =
  seriellesRepository(UNTERKUNFT_ENTSCHEIDUNG_KEY, _entscheidungen, { nurLesen: ["liste", "kandidatenListe", "beides"],
  wache: torWache("unterkunft"),
});

// ------------------------------------------------------------
//  F2 — LES PARAMÈTRES DE LA CLAUSE 224, ET LEUR MARQUE.
//
//  400 km, 3 h 00, deux jours, 15 % : Proprietaire les a corrigés le 29.09 et il a
//  dit lui-même ce qu'ils valent, « valeurs proposées … elles entrent comme
//  réglages datés, marqués vorläufig jusqu'à confirmation explicite ». Cette
//  porte les règle et DATE leur confirmation ; tant que `bestaetigtAm` est
//  vide, `parameterMarken()` (entscheidung.js) rend « Vorschlag, von JOSAN
//  zu bestätigen » et l'écran l'écrit à côté de chaque chiffre.
//
//  LE PLAFOND PAR NUIT RESTE ABSENT tant que personne ne le fixe. On ne le
//  remplace pas par un grand nombre : un plafond inventé serait une politique
//  inventée, et c'est exactement ce que la clause 224 ⑥ refuse.
// ------------------------------------------------------------
const _entscheidungRegeln = {
  async lesen() {
    const p = parameterMitStandard(await sGet(UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY, null));
    // ORDRE DE PROPRIETAIRE (24.10, suite) : la Weg-Toleranz du Tankgeld s'applique
    // aussi au comparatif « logement contre navette ». La règle vit au module
    // KRAFTSTOFF (verbrauchRegeln.wegToleranzProzent) et est INJECTÉE ici à
    // CHAQUE lecture — jamais stockée dans ce magasin (pas de jumeau, pas de
    // seconde valeur) : `parameterSetzen` la refuse et ne l'écrit pas. Une
    // lecture Kraftstoff qui échoue ne casse pas les Regeln du logement :
    // 0 = la formule d'hier, et l'échec se voit en console.
    try {
      const ks = await kraftstoffRepository.verbrauchRegeln();
      p.wegToleranzProzent = wegToleranzWert(ks);
    } catch (e) { p.wegToleranzProzent = 0; console.warn("[unterkunft] Weg-Toleranz (Kraftstoff) nicht lesbar", e); }
    return p;
  },

  async parameterSetzen(patch, akteur) {
    const p = patch && typeof patch === "object" ? patch : {};
    const positiv = (feld) => {
      if (p[feld] == null) return;
      if (!(+p[feld] > 0)) throw new Error(`${feld}: positive Zahl.`);
    };
    positiv("kandidatAbKm"); positiv("kandidatAbMinuten");
    positiv("mindestTageInFolge"); positiv("entscheidungsVorlaufTage");
    // Wortlaut 269 : les seuils Tankgeld et Repos, même règle.
    for (const f of TANK_PRUEFUNG_FELDER) positiv(f);
    if (p.empfehlungAbErsparnisProzent != null
      && !(+p.empfehlungAbErsparnisProzent >= 0 && +p.empfehlungAbErsparnisProzent <= 100))
      throw new Error("empfehlungAbErsparnisProzent: Wert zwischen 0 und 100.");
    // LA RÈGLE DU TRAJET : l'une OU l'autre, jamais les deux. Un mot inconnu
    // n'est pas toléré en silence — il se lirait plus tard comme « Regel
    // fehlt » sans que personne sache qu'un mot a été mal écrit.
    if (p.fahrtRegel != null && clean(p.fahrtRegel)
      && !FAHRT_REGELN.includes(clean(p.fahrtRegel)))
      throw new Error(`fahrtRegel: „tankgeld" oder „km_satz".`);
    if (p.maxProNachtEuro != null && p.maxProNachtEuro !== "" && !(+p.maxProNachtEuro > 0))
      throw new Error("maxProNachtEuro: positive Zahl oder leer lassen (kein Deckel).");
    // 07.10.2026 — LES RÉGLAGES DE LA SÉLECTION. Un mot inconnu, une raison
    // inventée ou un nom qui n'est pas une chaîne ne passent pas en silence.
    if (p.kandidatVerknuepfung != null && !KANDIDAT_VERKNUEPFUNGEN.includes(clean(p.kandidatVerknuepfung)))
      throw new Error(`kandidatVerknuepfung: „oder" oder „und".`);
    if (p.auswahlGruende != null) {
      const g = p.auswahlGruende;
      if (!g || typeof g !== "object" || Array.isArray(g))
        throw new Error("auswahlGruende: ein Objekt aus Auswahlgründen.");
      for (const [k, v] of Object.entries(g)) {
        if (!AUSWAHL_GRUENDE.includes(k)) throw new Error(`auswahlGruende: unbekannter Grund „${k}".`);
        if (typeof v !== "boolean") throw new Error(`auswahlGruende.${k}: ja oder nein.`);
      }
      // ALLES ABZUSCHALTEN HIESSE, DIE AUTOMATISCHE PRÜFUNG ABZUSCHALTEN, und
      // das ist eine andere Entscheidung (Wortlaut 322) als ein Parameter.
      if (!AUSWAHL_GRUENDE.some((k) => g[k] !== false))
        throw new Error("auswahlGruende: mindestens ein Auswahlgrund bleibt eingeschaltet, sonst wählt die automatische Prüfung niemanden mehr aus.");
    }
    if (p.nieKandidat != null
      && (!Array.isArray(p.nieKandidat) || p.nieKandidat.some((n) => typeof n !== "string" || !clean(n))))
      throw new Error("nieKandidat: eine Liste von Namen.");
    // DÉCISION 37 — QUI CONFIRME POUR JOSAN A UN NOM, ET LA GARDE EST ICI.
    //
    // Ce registre dit « la maison a tranché ces sept seuils ». Un libellé de
    // rôle y entrerait comme un nom et personne ne saurait plus qui a décidé
    // (Wortlaut 260). La garde vit à la PORTE et pas seulement dans l'écran
    // qui l'appelle : une garde chez l'appelant est une garde qu'on oublie.
    //
    // Et la confirmation porte TOUJOURS ses deux champs ensemble. Un nom sans
    // jour, ou un jour sans nom, se lirait comme une confirmation à moitié —
    // or `bestaetigungStand` la tient pour nulle, donc l'écran reviendrait à
    // « Vorschlag » sans dire pourquoi.
    if (p.bestaetigtVon != null || p.bestaetigtAm != null) {
      const wer = bestaetigerPruefen(p.bestaetigtVon);
      if (!wer.ok) throw new Error(wer.grund);
      const tag = clean(p.bestaetigtAm);
      if (!tag || !revDate(tag))
        throw new Error("bestaetigtAm: Tag im Format JJJJ-MM-TT.");
    }
    // La Weg-Toleranz n'appartient PAS à ce magasin : elle se règle aux
    // Kraftstoff-Einstellungen, et un refus se nomme — il ne se tait pas.
    if (p.wegToleranzProzent != null)
      throw new Error("wegToleranzProzent: wird in den Kraftstoff-Einstellungen eingestellt, nicht hier.");
    const alt = await _entscheidungRegeln.lesen();
    // Le champ injecté à la lecture ne doit JAMAIS s'écrire ici (jumeau).
    const altOhne = { ...alt }; delete altOhne.wegToleranzProzent;
    const neu = parameterMitStandard({ ...altOhne, ...p }); delete neu.wegToleranzProzent;
    // LES MÊMES SEUILS, REPOSÉS, NE SONT PAS UN RÉGLAGE (Gate Sweep ⑦, la
    // même leçon que `_regeln.setzen` juste au-dessus).
    if (JSON.stringify(neu) === JSON.stringify(altOhne)) return alt;
    await sSet(UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY, neu);
    await logEreignis({ domaene: "unterkunft",
      aktion: "unterkunft_entscheidung_regeln_geaendert", akteur,
      vorher: JSON.stringify(altOhne), nachher: JSON.stringify(neu),
      details: { felder: Object.keys(p) } });
    invalidiere();
    return neu;
  },
};
export const unterkunftEntscheidungRegelnRepository =
  seriellesRepository(UNTERKUNFT_ENTSCHEIDUNG_REGELN_KEY, _entscheidungRegeln,
    { nurLesen: ["lesen"], wache: torWache("unterkunft") });

// ------------------------------------------------------------
//  §16 — SIGNALER UN PROBLÈME : l'acte est tracé, la Verwaltung et
//  l'Einsatzleitung sont prévenues — personne d'autre.
// ------------------------------------------------------------
// ------------------------------------------------------------
//  Test final 10.08 · DÉFAUT n°53 — LE PROFIL QUI TIENT L'ÉCRAN N'ÉTAIT PAS
//  PRÉVENU. La notification ouvre `view: "unterkunft"` — l'écran du profil
//  Unterkunft — et la liste des destinataires ne le contenait pas. On envoyait
//  quelqu'un chez lui sans jamais l'avertir chez lui.
//
//  La liste est EXPORTÉE : « qui est prévenu » est une règle métier, elle se
//  lit et s'éprouve, elle ne se devine pas au milieu d'une boucle.
//  L'Unterkunft vient en premier — c'est son métier ; les deux autres sont
//  informés parce que le logement touche la paie et la planification.
// ------------------------------------------------------------
export const UNTERKUNFT_PROBLEM_EMPFAENGER = ["unterkunft", "verwaltung", "einsatzleiter"];

// n°60 — deux autres avis du logement n'atteignaient pas le profil Unterkunft,
// alors qu'ils ouvrent SON écran. Sa fiche de poste dit « Belegung & Kapazität ·
// Verträge & Zahlungen » : les deux sujets exacts qu'on ne lui disait pas.
export const UNTERKUNFT_KAPAZITAET_EMPFAENGER = ["unterkunft", "einsatzleiter"];
export const UNTERKUNFT_ZAHLUNG_EMPFAENGER = ["unterkunft", "verwaltung"];

// n°56 (11.08) — MEME FAUTE QUE LE n°53, SUR D'AUTRES EVENEMENTS.
// Ces deux avis ouvrent `view: "unterkunft"` — l'ecran du profil Unterkunft —
// et ne lui etaient PAS adresses. On envoyait quelqu'un chez lui sans l'avertir
// chez lui, exactement comme pour le probleme de logement.
// Exportees pour qu'un test puisse les lire : une regle qu'un test ne peut pas
// lire est une regle que personne ne relit.
export const UNTERKUNFT_ZUORDNUNG_EMPFAENGER = ["unterkunft", "einsatzleiter"];
export const UNTERKUNFT_VERTRAG_EMPFAENGER = ["unterkunft", "verwaltung"];

// n°102 (12.08) — quand une Belegung ne porte qu'un nom écrit à la main, il
// n'y a aucune boîte aux lettres à qui écrire. Le silence ne doit pas passer
// pour un envoi : c'est le profil Unterkunft qui apprend que cette place-là
// n'a prévenu personne, et qui décidera d'appeler.
//
// 05.09.2026 — S55 « Die Glocke des Namenlosen », mesuré à l'écran (2 laufs
// SCHIRM, 2 maisons P-UK-HAUS-*-S55) : la cloche n'atteignait QUE le profil
// Unterkunft. Le scénario la veut chez TROIS profils, dans son récit (« Elle
// part à la Disposition, à la Verwaltung et à l'Unterkunft ») ET dans son
// tableau d'impact (« Cloches unterkunft, verwaltung, Dispo — 1 cloche par
// occupation et par rôle »). Le n°102 n'avait pas tranché ces deux-là : il
// avait constaté que le profil qui TIENT l'écran n'apprenait rien, et l'avait
// ajouté seul. Or les deux manquants sont ceux qui peuvent AGIR (§39, une
// cloche est actionnable) : la `verwaltung` tient `stamm`, l'écran où le
// compte manquant se crée ; l'`einsatzleiter` (Disposition) est celui qui a
// envoyé la personne sur le chantier et qui peut la joindre. Les deux ont
// `unterkunft` dans leur DISPO_ALLOW (roles.js) — la cible de la cloche
// s'ouvre chez eux, on n'envoie personne devant une porte fermée.
// Le retrait suit la MÊME liste (`zieheBelegungOhneKontoZurueck`) : ce qui
// est posé pour trois se retire pour trois, y compris par cascade.
export const UNTERKUNFT_BELEGUNG_EMPFAENGER = ["unterkunft", "verwaltung", "einsatzleiter"];

// ============================================================
//  UK-10 · 14.11.2026 (l4c-d1) — LE MÊME PROBLÈME, SIGNALÉ DEUX FOIS,
//  N'EST PAS DEUX PROBLÈMES.
//
//  Sous `unterkunft:problem_fall` (T03), le signalement devient un CAS et
//  le cas OUVERT identique est rendu tel quel : rien ne s'empile, et la
//  cloche porte alors un `id` stable (`ukProblemGlockenId`), donc `melde`
//  la remplace au lieu de l'ajouter. INTERRUPTEUR ÉTEINT, il ne reste
//  AUCUNE garde : deux clics, ou deux personnes qui décrivent la même
//  panne, posaient deux fois trois cloches identiques.
//
//  Et cette porte ne peut pas se garder par un `id` : la seule clef stable
//  serait le TEXTE LIBRE, et la maison n'a pas d'empreinte partagée pour
//  en dériver une (en fabriquer une troisième copie privée serait
//  exactement ce que la doctrine S-072 interdit). Elle se garde donc en
//  LISANT sa boîte, comme `dokumentation#senden` : tant que la cloche
//  identique y est encore, on n'en pose pas une seconde. Le problème
//  traité et sa cloche retirée, le signaler à nouveau est un acte neuf —
//  et il sonne.
//
//  Une lecture qui échoue ne fait taire personne : on sonne.
// ============================================================
export const PROBLEM_KEINE_DUBLETTE_SCHALTER = "unterkunft:problem_keine_dublette";
async function ukProblemGlockeSchonDa(drole, titel, text) {
  try { if (!schalterAn(PROBLEM_KEINE_DUBLETTE_SCHALTER)) return false; } catch { return false; }
  try {
    const l = await notificationsRepository.list({ art: "dispo", drole });
    return (l || []).some((n) => n && n.typ === "unterkunft_problem"
      && n.titel === titel && clean(n.text) === clean(text));
  } catch (e) { console.warn("[unterkunft] Problem-Glocke lesen", e); return false; }
}

export async function unterkunftProblemMelden({ unterkunftId, text, viewAs = false, maId = null, fotoId = null }, akteur) {
  // 17.10.2026 (BUGS-947 · train 4, W1) — L'ECRAN CACHAIT, LA PORTE NE
  // REFUSAIT PAS. Le panneau MA desarme le bouton quand la vue est EMPRUNTEE
  // (nurLesen, MA_ANSICHT_SPERRWORT) ; la porte, elle, acceptait tout appel :
  // des yeux etrangers pouvaient signaler un probleme AU NOM d'un homme. La
  // garde est celle de la maison (n°300, roles.js) : une vue empruntee
  // n'ecrit rien au nom de la personne regardee.
  const recht = maAnsichtSchreibrecht(viewAs);
  if (!recht.darfSchreiben) throw new Error(MA_ANSICHT_SPERRWORT);
  if (!clean(text)) throw new Error("Beschreibung ist Pflicht.");
  const u = (await _roh.liste()).find((x) => x.id === unterkunftId); meldenOhneHausPruefen(u);  const { p, schon } = await ukFallAnlegen({ unterkunftId, text, fotoId, maId, akteur, u }); if (schon) return schon;   // M1.ba-01 12.11 (T03) : sous l'interrupteur, le signalement devient un CAS (fin de fichier)
  await logEreignis({ domaene: "unterkunft", aktion: "problem_gemeldet", akteur,
    ref: p ? p.id : (unterkunftId || null), details: { text: clean(text), haus: u ? u.name : null, ...(p ? { unterkunftId: unterkunftId || null } : {}) } });
  const titel = `Unterkunft-Problem${u ? ": " + u.name : ""}`;
  for (const drole of UNTERKUNFT_PROBLEM_EMPFAENGER) {
    const schonDa = p ? null : () => ukProblemGlockeSchonDa(drole, titel, text);   // NUIT 21.11 : lue DANS la file, à la place de la cloche (le geste n'attend pas) · UK-10 : la même panne ne sonne pas deux fois (AUS unterkunft:problem_keine_dublette)
    await melde({ ...(p ? { id: ukProblemGlockenId(p.id, drole) } : {}), an: "dispo:" + drole, typ: "unterkunft_problem", prioritaet: "warnung",
      titel, text: clean(text), ziel: { view: "unterkunft" } }, schonDa);
  }
  if (p) queryClient.invalidateQueries({ queryKey: UK_PROBLEM_QK }); pontEnde("unterkunft.ablauf.problemMa", p && p.id, p); return p || true;
}

// ------------------------------------------------------------
//  WORTLAUT 322 — LE DERNIER TOUR DE LA PRÜFUNG, VISIBLE.
//
//  LE DÉFAUT QUE J'AI TROUVÉ À L'ÉCRAN, le 01.10 à 23 h 30, en cherchant la
//  preuve que le veilleur travaille : RIEN NE SE VOYAIT. Aucun candidat
//  inscrit, aucune trace, et donc aucun moyen de distinguer deux situations
//  opposées :
//   · le veilleur a tourné et s'est ABSTENU à juste titre (personne du monde
//     de démonstration n'a d'adresse de chantier, donc la question n'a pas
//     d'objet) ;
//   · le veilleur n'a PAS tourné du tout.
//
//  J'avais bâti le compte rendu que la fenêtre intégratrice avait demandé
//  (« ce que le tour écarte, il le NOMME »), et je l'avais laissé mourir dans
//  la mémoire du veilleur. C'est mon propre reproche favori : la règle est
//  juste, et rien ne l'appelle.
//
//  Ce que cette porte garde est donc un ÉTAT, pas un acte : l'heure du dernier
//  tour, ce qu'il a pu lire, ce qu'il a inscrit, retiré, et écarté avec les
//  causes. Elle n'écrit PAS au Verlauf : un veilleur passe toutes les
//  secondes, et le registre des actes humains ne doit pas être noyé par le
//  battement d'une machine.
// ------------------------------------------------------------
// ============================================================
//  LE COMPTE RENDU DU TOUR N'EST PAS UN MAGASIN — retiré le 02.10.
//
//  Il a vécu ici une nuit, sous `state:unterkunft_pruefung`, et trois
//  gardes de la maison ont rougi d'un coup, chacune avec raison :
//   · n°158 — une porte qui écrit sans laisser de trace au Verlauf ;
//   · la garde des écritures muettes — `unterkunft` figure parmi les
//     modules qui tracent TOUT, et je lui avais fait perdre ce rang ;
//   · la portée de la sauvegarde — une clé `state:` hors de BACKUP_KEYS
//     se perd sans bruit à la restauration.
//
//  Les trois disent la même chose, et elles ont raison : ce compte rendu
//  n'est l'acte de personne et ne survit à rien. Il décrit le DERNIER tour
//  de CETTE session ; après un rechargement, le veilleur repasse dans la
//  seconde et le réécrit. Le persister n'achetait rien et créait une dette.
//  Il vit maintenant dans le cache de React Query (`UNTERKUNFT_LAUF_QK`,
//  pruefung.js), posé par le veilleur et lu par l'écran.
// ============================================================


// ------------------------------------------------------------
//  M1.ba-01 · 12.11.2026 — LE CAS « Unterkunft-Problem » (FAUTE ba-05 …062958Z-3ahu), sur le modèle
//  de la Fahrgemeinschaft (fahrgemeinschaft/repository.js _probleme). Interrupteur :
//  read_from["unterkunft:meldung_status"] = "an" ; absent = ÉTEINT, l'écran et la porte d'aujourd'hui.
//  Serveur : migration 20261113432590 (ex-418420) (le MA ajoute SES signalements, ne lit que les siens ;
//  les profils du domaine Unterkunft lisent et ferment tout).
// ------------------------------------------------------------
export { UK_PROBLEM_KEY, UK_PROBLEM_SCHALTER, UK_PROBLEM_QK, ukProblemFallAn, ukProblemGlockenId, ukProblemeListe, ukMeineMeldungen } from "./problemFall.js";
import { gleichzeitigAn, gleichzeitigeFelder, gleichzeitigFehler } from "../fuhrpark/gleichzeitig.js"; import { UK_PROBLEM_KEY, UK_PROBLEM_QK, ukProblemFallAn, ukProblemGlockenId, ukProblemeListe } from "./problemFall.js";
async function ukMaIdVonName(name) {
  try { const sd = await sGet("app:stammdaten", {}); const m = ((sd && sd.mitarbeiter) || []).find((x) => gleicherName(x.name, name));
    return m && m.id != null ? String(m.id) : null; } catch { return null; }
}
export const UK_PROBLEM_STATUS = Object.freeze(["offen", "in_bearbeitung", "erledigt"]);   // T03 : offen → in Bearbeitung → erledigt
/** T03 · le bureau PREND un cas : statut « in_bearbeitung », commentaire facultatif (le MA le lit), Verlauf,
 *  cloche au MA. Les trois cloches du signalement restent (le cas n'est pas réglé). Idempotent sans nouveau commentaire. */
export async function unterkunftProblemUebernehmen(id, { kommentar, akteur, drole, schreibRechte } = {}) {
  if (drole && !darfSchreiben("unterkunft", drole, schreibRechte)) throw new Error("Keine Berechtigung für Unterkunft.");
  const alt = await ukProblemeListe();
  const p = alt.find((x) => x.id === id);
  if (!p) throw new Error("Problem nicht gefunden.");
  if (p.status === "erledigt") throw new Error("Problem ist schon erledigt.");
  const k = clean(kommentar);
  if (p.status === "in_bearbeitung" && (!k || k === p.kommentar)) return p;
  const neu = { ...p, status: "in_bearbeitung", ...(k ? { kommentar: k } : {}), inBearbeitungAm: new Date().toISOString(), inBearbeitungVon: akteur || null };
  await sSet(UK_PROBLEM_KEY, { probleme: alt.map((x) => (x.id === id ? neu : x)) });
  await logEreignis({ domaene: "unterkunft", aktion: "problem_in_bearbeitung", akteur, grund: k || null, ref: id,
    details: { haus: p.haus || null, text: p.text } });
  if (p.maId) await melde({ id: `uk-problem-status:${id}:in_bearbeitung`, an: "ma:" + p.maId, typ: "unterkunft_problem_status", prioritaet: "info",
    titel: `Unterkunft-Problem in Bearbeitung${p.haus ? ": " + p.haus : ""}`, text: k || "Das Büro kümmert sich darum.", ziel: { tab: "profil" } });
  queryClient.invalidateQueries({ queryKey: UK_PROBLEM_QK });
  return neu;
}
/** Le bureau clôt un cas : réponse OBLIGATOIRE (elle part au MA), Verlauf, cloche au MA, les trois cloches du signalement retirées.
 *  Idempotent : un cas déjà « erledigt » ne se clôt pas deux fois. */
export async function unterkunftProblemErledigen(id, { antwort, akteur, drole, schreibRechte } = {}) {
  if (drole && !darfSchreiben("unterkunft", drole, schreibRechte)) throw new Error("Keine Berechtigung für Unterkunft.");
  const a = clean(antwort);
  if (!a) throw new Error("Antwort ist Pflicht — der Mitarbeiter liest sie.");
  const alt = await ukProblemeListe();
  const p = alt.find((x) => x.id === id);
  if (!p) throw new Error("Problem nicht gefunden.");
  if (p.status === "erledigt") return p;
  const neu = { ...p, status: "erledigt", antwort: a, erledigtAm: new Date().toISOString(), erledigtVon: akteur || null };
  await sSet(UK_PROBLEM_KEY, { probleme: alt.map((x) => (x.id === id ? neu : x)) });
  await logEreignis({ domaene: "unterkunft", aktion: "problem_erledigt", akteur, grund: a, ref: id,
    details: { haus: p.haus || null, text: p.text } });
  if (p.maId) await melde({ id: `uk-problem-antwort:${id}`, an: "ma:" + p.maId, typ: "unterkunft_problem_erledigt", prioritaet: "info",
    titel: `Unterkunft-Problem erledigt${p.haus ? ": " + p.haus : ""}`, text: a, ziel: { tab: "profil" } });
  try { imHintergrund(() => nachUnterwegs(UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => ukProblemGlockenId(id, d)), () => notificationsRepository.zurueckziehenAlle(UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => ukProblemGlockenId(id, d)))), "[unterkunft] notification zurückziehen"); }
  catch (e) { console.warn("[unterkunft] notification zurückziehen", e); }
  queryClient.invalidateQueries({ queryKey: UK_PROBLEM_QK });
  return neu;
}
async function ukFallAnlegen({ unterkunftId, text, fotoId, maId, akteur, u }) {
  // (state:unterkunft_probleme : statut, réponse, vu par le bureau ET par le MA). Éteint : comme avant, à l'identique.
  if (!ukProblemFallAn()) return { p: null, schon: null };
  const alt = await ukProblemeListe();
  const schon = alt.find((x) => x.status !== "erledigt" && (x.unterkunftId || null) === (unterkunftId || null) && x.text === clean(text));
  if (schon) return { p: null, schon };   // le même cas OUVERT ne s'empile pas
  const p = { id: rid(), unterkunftId: unterkunftId || null, haus: u ? u.name : null, text: clean(text), fotoId: fotoId || null,
    status: "offen", von: akteur || null, maId: (maId != null && maId !== "") ? String(maId) : await ukMaIdVonName(akteur), ts: new Date().toISOString() };
  await sSet(UK_PROBLEM_KEY, { probleme: [...alt, p] });
  return { p, schon: null };
}
