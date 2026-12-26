// ============================================================
//  Repository Antraege (sonstige) — Tausch/Vorschuss + check-ins. Backend
//  'kv' sur state:sonstige_antraege (mode démo = même code que la prod).
//  Le check-in alimente la note : à chaque pointage on écrit l'écart au
//  début de Schicht comme composante PÜNKTLICHKEIT (module notation) —
//  dépendance à sens unique antraege → notation (pas de cycle).
// ============================================================
import { sGet, sSet, DEMO, seriellesRepository } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { torWache } from "../../lib/torwache.js";
import { notificationsRepository } from "../notifications/repository.js";
import { queryClient } from "../../data/queryClient.js";
import { clean, euro } from "../../lib/format.js";
import { demoSonstigeAntraege } from "./demoSonstige.js";   // P067-6 : une seule source pour la démo
// S092-1 : le verrou du mois de paie doit lire le mois BERLINOIS d'un
// horodatage UTC. `berlinTag` est l'autorite de la maison sur cette lecture.
import { berlinTag, berlinDatum } from "../../lib/dates.js";
import { betragZahl,
  antragFehler, puenktlichkeit, abzugFaelligkeit, naechsteFaelligkeit,
  antragOffen, kannBearbeiten, vorschussBetragSichtbar,   // `schonEingecheckt` war hier importiert und nirgends benutzt (eslint no-unused-vars, schon auf der Basis rot) — der Schirm liest sie weiter aus logic.js
  // 06.09.2026 · S30 — ⑫ la porte de la DÉCISION juge enfin le rôle qu'on lui
  // nomme, et son refus NOMME l'Abteilung compétente (voir plus bas).
  zustaendigFuer, typInfo,
  // Q-144 (ABW.6, 30.10.2026) : die Empfänger einer Antrags-Glocke stehen
  // nicht mehr hier, sondern im Rechte-Schirm — `logic.js` stellt dieselbe
  // Frage wie der Knopf am Schirm, und sie allein nennt die Schlüssel.
  antragEntscheider, antragGlockenEmpfaenger, antragGlockenId, antragGlockenIds,
  kreisGlockenId, kreisGlockenIds, checkinPlanName, checkinWort, altTauschVorschuss } from "./logic.js";
// 04.09.2026 — les portes de RETOUR (voir plus bas). Le droit se lit dans la
// matrice de la maison, jamais dans une liste recopiée ; le verrou du mois de
// paie refuse de défaire une coupe dans un mois arrêté.
import { darfSchreiben, DROLE_LABEL, istProfil } from "../../lib/roles.js";
// 05.09.2026 · S19 — couper un Vorschuss est le domaine « lohn_abzuege », et
// il se lit AVEC la surcharge de la maison (voir `vorschussAbziehen`).
import { darfLohn, lohnSchreibRollen, rechtEntzogenText } from "../lohn/rechte.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { stornoGleicherMonat, neueFaelligkeitNoetig } from "./schalter.js"; import { vorschussZielMonat, vorschussSperrstandPruefen, loeschSperre, stornoFreigabePruefen, abzugStelle } from "./lohnAuditFix1208.js";   // E1 (M1.ba-09) · M3 08.12 audit Lohn (n°16, 22, 27)
// §7 — les quatre interdits du Vorschuss, et le chemin autorisé des statuts.
import { vorschussAbzugFehler, antragUebergangFehler, vorschussRest,
  tauschKollegeFehler, tauschUmsetzbarFehler, abzugKappung,
  // 05.09.2026 · S10 — le geste répété reconnu sans `id` (voir timeline.js).
  wiederholterVorschuss,
  // 05.09.2026 · décision 9 — « un Vorschuss par jour », jugé à CETTE porte
  // et non plus au brouillon (voir le bloc de timeline.js qui la porte).
  offenerVorschussAmTag, vorschussHeuteSchonText } from "./timeline.js";
import { tauschPruefungAn } from "./tauschPruefung1213.js"; import { tauschZusageSperre, tauschGenehmigenSperre } from "./tauschPruefungLesen1213.js"; /* N3 Q2 (13.12) : le Tausch vérifié, clé n3:q2_reste_1213 — posé sur une ligne existante (bancs qui citent ce fichier par numéro de ligne) */ import { notationRepository } from "../notation/repository.js"; import { eigenerVorschussFehler } from "./vorschussNichtSelbst.js";   // zéro S2 client (audit komm 1111) : son propre Vorschuss se décide par une autre personne
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
// DÉCISION n°245 : une règle qui filtre une Schicht vit AU MAGASIN — l'écran
// garde le refus motivé, il n'est plus la seule serrure. Voir schichtTor.js
// pour la décision, son motif et ce qu'elle ne dit volontairement pas.
import { schichtTorFehler, schichtOrt, schichtLage } from "../../data/schichtTor.js";
import { deckendeAbwesenheit, einsatzIso } from "../abwesenheit/deckung.js";
export const CHECKIN_ABWESEND = "Für diesen Tag ist eine Abwesenheit genehmigt — kein Check-in";
/** AUD-D07-G2-009 — le refus « absence accordée ce jour », ou null. */
export async function checkinAbwesenheitFehler(zuweisungRef, mitarbeiterId, name = "") {   // F15 (11.11.2026) : l'Antrag réel ne porte que `name` — on compare aussi le nom (donné par l'écran, sinon lu au plan)
  if (!zuweisungRef || !mitarbeiterId) return null;
  try {
    const lage = await schichtLage(zuweisungRef);
    if (!lage || !lage.week || !lage.ort) return null;
    const tag = einsatzIso({ tag: lage.ort.tag }, lage.week.monday);
    const antraege = await sGet("state:antraege", []);
    let freigaben = null;
    try { const v = await sGet("state:verwaltung", null); freigaben = (v && v.urlaubFreigaben) || null; } catch { freigaben = null; }
    return deckendeAbwesenheit({ antraege: Array.isArray(antraege) ? antraege : [], freigaben,
      maId: mitarbeiterId, name: clean(name) || checkinPlanName(lage.week, lage.ort, mitarbeiterId), iso: tag }) ? CHECKIN_ABWESEND : null;
  } catch { return null; }
}

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

// ------------------------------------------------------------
//  06.09.2026 · S30 — ⑫ LE RÔLE NOMMÉ AU GUICHET DE LA DÉCISION.
//
//  `bearbeitetVon` porte, DEPUIS L'ÉCRAN, la clé du profil (`drole` —
//  SonstigeAntraegeBereich.jsx l.76 et l.112) ; les bancs de la maison, eux,
//  y écrivent souvent le nom d'une PERSONNE (« Vera Klein », « Frau Josan »).
//  Une garde inconditionnelle refuserait ces cinquante appels-là et ne dirait
//  rien de vrai sur eux — un nom propre n'est pas un droit. On ne juge donc
//  que ce que la maison RECONNAÎT comme un rôle : une clé, exactement, de
//  `DROLE_LABEL`. C'est le précédent du 04.09 sur `vorschussAbziehen`
//  (« `rolle` facultative — quand l'écran la nomme, elle tranche »).
// ------------------------------------------------------------
const genannteRolle = (x) => {
  const s = String(x == null ? "" : x);
  return Object.prototype.hasOwnProperty.call(DROLE_LABEL, s) ? s : null;
};

/** Le refus de la porte de décision — il NOMME le type et l'Abteilung
 *  compétente, au lieu de renvoyer à « la zuständige Stelle » sans dire
 *  laquelle (signature d'échec de S19 : « un message générique qui ne nomme
 *  pas le droit »). La phrase générique reste en tête : c'est elle qui porte
 *  les cinq traductions de la maison, et le complément la précise. La liste
 *  des Abteilungen vient de `zustaendigFuer` — jamais recopiée. */
const nichtZustaendigText = (typ) =>
  "nur die zuständige Stelle entscheidet über diesen Antrag — "
  + `${typInfo(typ).label}: ${zustaendigFuer(typ).map((r) => DROLE_LABEL[r] || r).join(" / ")}`;

/** §7 — les coupes d'UN Vorschuss, y compris celles enregistrées avant que
 *  la liste n'existe (un seul champ `abzugMonat`/`abzugBetrag`). Sans cette
 *  lecture rétrocompatible, un ancien Vorschuss soldé repasserait pour
 *  entièrement dû. */
const abzuegeVon = (x) => {
  if (x && Array.isArray(x.abzuege) && x.abzuege.length) return x.abzuege;
  if (!x || x.status !== "abgezogen") return [];
  return [{ monat: x.abzugMonat || "", betrag: x.abzugBetrag != null ? +x.abzugBetrag : (+x.betrag || 0),
    am: x.abgezogenAm || null, von: x.abgezogenVon || null, grund: x.abzugGrund || null }];
};

/** Trace best-effort (Bloc 2, mission 48) : création/validation/refus d'un
 *  Antrag dans le Verlauf central — sans jamais faire échouer l'action. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "antraege", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[antraege] Verlauf", err); }
}

/** Notification best-effort : une cloche muette ne fait jamais échouer
 *  l'action métier (miroir des benachrichtige_* serveur). */
async function melde(n) {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[antraege] notification", e); }
} async function zieheGlockenZurueck(ids) { const l = (ids || []).filter(Boolean); if (!l.length) return; try { if (DEMO || typeof notificationsRepository.zurueckziehenAlle !== "function") { for (const mId of l) { try { await notificationsRepository.zurueckziehen(mId); } catch (e) { console.warn("[antraege] Meldung zurückziehen", e); } } } else await notificationsRepository.zurueckziehenAlle(l); } catch (e) { console.warn("[antraege] Meldung zurückziehen", e); } }   // L1 (11.11.2026) : hors démo, UN appel serveur pour toutes les clefs (avant : 15 à 64 à la suite) ; best-effort comme avant

export const SONSTIGE_KEY = "state:sonstige_antraege";

// ============================================================
//  03.09.2026 — « ENTFALLEN » : CE QUI TOMBE SANS QUE PERSONNE NE DÉCIDE.
//
//  Trois faits extérieurs faisaient dormir une demande dans un état qui
//  mentait sur ce qui l'attendait :
//   ① la Schicht annulée pendant l'examen (R18/A10) — le bout du circuit
//     REFUSAIT, l'Antrag restait « genehmigt », le badge du décideur le
//     comptait encore, et NI le demandeur NI le décideur n'apprenaient rien.
//     Le dossier disait pourtant « la demande se met à JOUR ».
//   ② la case déjà échangée par une AUTRE demande accordée (R18/A5) — deux
//     demandes croisées vivaient côte à côte jusqu'à écrire l'une sur l'autre.
//   ③ le Mitarbeiter retiré (R18/A10, frontière verwaltung) — ses demandes
//     ouvertes survivaient à leur objet.
//
//  Chacun de ces faits produit la MÊME fin : `entfallen`, avec son motif, sa
//  trace (n°158) et UNE cloche pour le demandeur et UNE pour le décideur. Le
//  travail qui n'a plus d'objet cesse de sonner (§11.1). Un seul écrivain
//  pour les trois : trois copies auraient donné trois fins légèrement
//  différentes, et c'est ainsi que naissent les demandes qui dorment.
// ============================================================
/** Les motifs — visibles par le Mitarbeiter, donc rendus par `tt()` à
 *  l'écran (`MaSonstigeAntraege.jsx` traduit `e.message` et `statusInfo`).
 *  Leurs cinq traductions vivent dans `src/i18n.auto.js` (hors propriété du
 *  03.09) : elles sont rendues en `i18n_manquant`. */
export const ENTFALLEN_SCHICHT_STORNIERT =
  "Die Schicht findet nicht mehr statt — der Antrag ist entfallen";
export const ENTFALLEN_SCHON_GETAUSCHT = "Schicht bereits getauscht";
export const ENTFALLEN_MITARBEITER_WEG =
  "Der Mitarbeiter wurde entfernt — der Antrag ist entfallen";
export const ENTFALLEN_KOLLEGE_WEG =
  "Der angefragte Kollege wurde entfernt — der Antrag ist entfallen";
export const SCHICHT_HAT_SCHON_ANTRAG = "Für diese Schicht läuft schon ein Antrag";

export function sonstigeBackend() {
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
    : "sa-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const LEER = { antraege: [], checkins: [] };
const norm = (s) => ({ ...LEER, ...(s || {}) });
const jetzt = () => new Date().toISOString();

/** L'adresse d'une case du plan, sous la forme comparable — deux demandes
 *  « sur la même Schicht » sont deux demandes qui rendent la même clé.
 *  `schichtOrt` (n°245) traduit les TROIS formes de référence qui circulent :
 *  on ne compare donc jamais des objets bruts, qui diffèrent par leur label. */
const schichtSchluessel = (ref) => {
  const o = schichtOrt(ref);
  return o ? `${o.weekTag}|${o.block}|${o.tag}` : null;
}; const zeileVon = (ref) => (ref && typeof ref === "object" && ref.pi != null && ref.pi !== "" && Number.isFinite(+ref.pi) ? +ref.pi : null); const gleicheTauschCase = (r1, r2) => { const k = schichtSchluessel(r1); if (!k || k !== schichtSchluessel(r2)) return false; const p1 = zeileVon(r1), p2 = zeileVon(r2); return p1 == null || p2 == null || p1 === p2; };   // R3.3 : la même case = même Schicht ET même ligne du Kasten (deux hommes de la même équipe ne se bloquent plus) ; une référence ancienne sans `pi` reste comparée au bloc

/** Le lecteur HISTORIQUE d'une demande tombée : celui qui portait seul la
 *  clé courte avant Q-144. Il la garde ; les autres reçoivent la leur. */
const entfallenAltLeser = (typ) => (typ === "vorschuss" ? "verwaltung" : "einsatzleiter");

/** Q-144 (ABW.6) : wer den Vorschuss vom Lohn abzieht — das Recht, das
 *  `vorschussAbziehen` an seiner Tür prüft, nicht eine Liste im Code. */
const abzugLeser = () => lohnSchreibRollen("lohn_abzuege", null).filter(istProfil);

/** LES CLOCHES SEMÉES PAR LE CYCLE D'UNE DEMANDE — la liste du n°Q33
 *  (`antragLoeschen`), réutilisée telle quelle : une demande tombée est un
 *  fait réglé, exactement comme une demande supprimée. */
//  Q-144 (ABW.6) : seit die Empfänger aus dem Rechte-Schirm kommen, hängt die
//  Glocke bei JEDEM Profil unter einem eigenen Schlüssel. Der Rückzug geht
//  darum über ALLE Profile und nicht über die von heute: ein Recht, das
//  gestern galt, hat gestern eine Glocke gehängt, und sie überlebte sonst
//  ihren Antrag (§11.1, n°266).
const zyklusMeldungen = (id) => [...antragGlockenIds(id),
  "tausch-anfrage:" + id, "tausch-kollege:" + id,
  ...kreisGlockenIds("tausch-entscheiden:" + id, "einsatzleiter"),
  ...kreisGlockenIds("tausch-umsetzen:" + id, "einsatzleiter"),
  ...kreisGlockenIds("antrag-lohn:" + id, "lohn"), "antrag-rueckfrage:" + id];

/** L'ÉCRIVAIN UNIQUE DE `entfallen` (voir l'en-tête ci-dessus).
 *
 *  `trifft` désigne les demandes concernées ; seules les demandes OUVERTES
 *  tombent — une décision prise, une coupe faite ou un plan déjà écrit sont
 *  des faits, et un fait ne s'annule pas rétroactivement.
 *
 *  Il relit le magasin lui-même (`sGet`) : ses appelants ont déjà écrit avant
 *  lui, et il ne doit pas réécrire un état périmé. Tous ses appels vivent
 *  DANS la file d'écriture du dépôt (`seriellesRepository`), donc cette
 *  relecture voit toujours la dernière vérité.
 *
 *  Rend les lignes fermées — le voisin qui appelle la cascade sait ainsi ce
 *  qu'elle a coûté, au lieu de deviner. */
async function antraegeEntfallenLassen({ trifft, grund, akteur = null,
  ausser = null, demandeurMelden = true }) {
  const S = norm(await sGet(SONSTIGE_KEY, null));
  // 04.09.2026 (ronde 7) — une pièce à la corbeille ne se referme pas : elle
  // n'est plus dans aucune liste, et la cascade n'a rien à y annoncer.
  const treffer = S.antraege.filter((a) => a && !a.geloescht && antragOffen(a.status)
    && (!ausser || a.id !== ausser) && trifft(a));
  if (!treffer.length) return [];
  const jetztIso = jetzt();
  const ids = new Set(treffer.map((a) => a.id));
  const neue = S.antraege.map((a) => (ids.has(a.id) ? entfallenMarke(a, { grund, akteur, jetztIso }) : a));
  await sSet(SONSTIGE_KEY, { ...S, antraege: neue });
  await entfallenFolgen(treffer, { grund, akteur, demandeurMelden });
  return neue.filter((a) => ids.has(a.id));
}

/** 24.09.2026 — LA MARQUE « entfallen », une seule forme pour tous les
 *  ecrivains (la cascade ci-dessus et le retrait d un Tausch par
 *  `tauschZurueckziehen`, qui ecrit lui-meme par sSet : le Gate Sweep ⑥ lit
 *  la version dans la porte qui ecrit). */
function entfallenMarke(a, { grund, akteur = null, jetztIso }) {
  return { ...a, status: "entfallen", entfallenAm: jetztIso, entfallenGrund: grund,
    entfallenVon: akteur || null, updatedAt: jetztIso };
}

/** Les suites d une demande tombee : trace n°158, cloches du cycle retirees,
 *  une cloche au demandeur (sauf s il est l auteur), une au decideur. */
async function entfallenFolgen(treffer, { grund, akteur = null, demandeurMelden = true, spur = true }) {
  for (const alt of treffer) {
    // n°158 — l'ancien ET le nouveau, l'auteur, et le MOTIF : une demande
    // tombée sans motif serait exactement le défaut n°221 déplacé d'un cran.
    // (`spur: false` : la porte appelante a deja ecrit la trace elle-meme.)
    if (spur) await spure({ aktion: "antrag_entfallen", akteur: akteur || null,
      vorher: alt.status, nachher: "entfallen", grund,
      ref: { antragId: alt.id, typ: alt.typ, name: alt.name } });
    // §11.1 — le travail qui n'a plus d'objet cesse de sonner.
    await zieheGlockenZurueck(zyklusMeldungen(alt.id));


    // (L1 : retrait en un appel)
    const was = alt.typ === "vorschuss" ? "Vorschuss-Antrag" : "Schichttausch-Antrag";
    // UNE cloche au demandeur (sauf s'il est justement celui qui est parti :
    // on ne sonne pas chez quelqu'un que l'application vient de retirer)…
    if (demandeurMelden && alt.mitarbeiterId)
      await melde({ an: "ma:" + alt.mitarbeiterId, typ: "antrag_entfallen",
        prioritaet: "wichtig", id: "antrag-entfallen:" + alt.id,
        titel: `${was} entfallen`, text: grund, ziel: { tab: "antr" } });
    // …et UNE au décideur : sa liste vient de perdre une ligne, il doit
    // savoir pourquoi plutôt que de la chercher.
    for (const drole of antragGlockenEmpfaenger(alt.typ))
      await melde({ an: "dispo:" + drole, typ: "antrag_entfallen",
        prioritaet: "info",
        id: kreisGlockenId("antrag-entfallen:" + alt.id + ":dispo", drole, entfallenAltLeser(alt.typ)),
        titel: `${was} entfallen`,
        text: `${alt.name || "Mitarbeiter"} · ${grund}`, ziel: { view: "antr" } });
  }
}

/** S1 26.12 (Auftrag von COORD) — EIN VORSCHUSS FÜR VIELE. 22 Personen waren 22-mal eintragen, läuten, genehmigen, 15 Sekunden.
 *  Dieselben Prüfungen je Person wie `antragStellen` und `antragBearbeiten`, dieselben Zeilen : beantragt, dann genehmigt (der Server sieht denselben Weg). Fällt eine Person durch, wird für niemanden etwas eingetragen.
 *  Die Glocke « Neuer Vorschuss-Antrag » entfällt : sie wurde im selben Atemzug zurückgezogen. Spur und die übrigen Glocken gehen danach im Hintergrund. → { zeilen, offen: [Namen, die noch auf ein Ja warten] } */
async function vorschuesseStellen({ viele, bearbeitetVon = null, abzugMonat = null }) {
  const S = norm(await sGet(SONSTIGE_KEY, null)), jetztIso = jetzt(), rolle = genannteRolle(bearbeitetVon), neue = [], fertig = [];
  if (rolle && !kannBearbeiten(rolle, "vorschuss")) throw new Error(nichtZustaendigText("vorschuss"));
  for (const a of viele) {
    const da = S.antraege.find((x) => x.id === a.id); if (da) { fertig.push(da); continue; }
    const v = { ...a, typ: "vorschuss" }, fehler = antragFehler(v); if (fehler) throw new Error(`${clean(a.name)}: ${fehler}`);
    const heute = offenerVorschussAmTag([...S.antraege, ...neue], v, jetztIso); if (heute) throw new Error(`${clean(a.name)}: ${vorschussHeuteSchonText(heute)}`);
    neue.push({ id: a.id, mitarbeiterId: a.mitarbeiterId || null, name: clean(a.name) || null, typ: "vorschuss", betrag: betragZahl(a.betrag), schichtRef: null, zielMitarbeiterId: null, grund: clean(a.grund) || null, status: "beantragt",
      kollegeAntwort: null, kollegeAm: null, kollegeGrund: null, dateiId: null, fname: null, bearbeitetVon: null, bearbeitungNotiz: null, createdAt: jetztIso, updatedAt: jetztIso });
  }
  if (!neue.length) return { zeilen: fertig, neu: [], offen: [] };
  await sSet(SONSTIGE_KEY, { ...S, antraege: [...S.antraege, ...neue] });
  const monat = /^\d{4}-\d{2}$/.test(abzugMonat || "") ? `${abzugMonat}-15` : "", ja = new Map(), offen = [];
  for (const a of neue) { if (eigenerVorschussFehler(a, "genehmigt")) { offen.push(a.name); continue; } const am = jetzt(), faellig = abzugFaelligkeit(am); ja.set(a.id, { ...a, status: "genehmigt", bearbeitetVon, updatedAt: am, entschiedenAm: am, abzugFaellig: monat > faellig ? monat : faellig }); }
  let gescheitert = null; if (ja.size) try { const S2 = norm(await sGet(SONSTIGE_KEY, null)); await sSet(SONSTIGE_KEY, { ...S2, antraege: S2.antraege.map((x) => ja.get(x.id) || x) }); } catch (e) { gescheitert = e; }
  (async () => { for (const a of neue) {
    const g = gescheitert ? null : ja.get(a.id); await spure({ aktion: "antrag_gestellt", akteur: a.name, rolle: "mitarbeiter", nachher: a.status, ref: { antragId: a.id, typ: a.typ }, grund: a.grund, dateien: null }); if (!g) continue;
    await spure({ aktion: "antrag_genehmigt", akteur: bearbeitetVon, vorher: a.status, nachher: g.status, grund: null, ref: { antragId: a.id, typ: a.typ, name: a.name } });
    if (g.mitarbeiterId) await melde({ an: "ma:" + g.mitarbeiterId, typ: "antrag_entschieden", prioritaet: "info", id: "antrag-entscheid:" + g.id, titel: "Vorschuss-Antrag genehmigt", text: bearbeitetVon ? `(${DROLE_LABEL[bearbeitetVon] || bearbeitetVon})` : "", ziel: { tab: "antr" } });
    for (const drole of abzugLeser()) await melde({ an: "dispo:" + drole, typ: "vorschuss_genehmigt", prioritaet: "wichtig", id: kreisGlockenId("antrag-lohn:" + g.id, drole, "lohn"), titel: "Vorschuss genehmigt — vom Lohn abziehen", text: `${g.name || "Mitarbeiter"} — ${euro(g.betrag)} · fällig ${berlinDatum(g.abzugFaellig)}`, ziel: { view: "lohnauto" } });
  } })().catch((e) => console.warn("[antraege-viele]", e));
  return { zeilen: [...fertig, ...neue.map((a) => (gescheitert ? a : ja.get(a.id) || a))], neu: neue.map((a) => a.id), offen: gescheitert ? neue.map((a) => a.name) : offen, ...(gescheitert ? { fehler: gescheitert } : {}) };
}
/** Das Zurück : alle in den Papierkorb oder keiner. */
async function vorschuesseLoeschen(ids, grund) {
  if (!clean(grund)) throw new Error("Grund ist Pflicht"); const S = norm(await sGet(SONSTIGE_KEY, null)), W = new Set(ids), weg = S.antraege.filter((x) => W.has(x.id) && !x.geloescht); if (!weg.length) return [];
  for (const a of weg) loeschSperre(abzuegeVon(a)); const am = jetzt();
  await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => (W.has(x.id) && !x.geloescht ? { ...x, geloescht: true, deletedAt: am, updatedAt: am, loeschGrund: clean(grund) } : x)) });
  (async () => { await zieheGlockenZurueck(weg.flatMap((a) => [...zyklusMeldungen(a.id), "antrag-entscheid:" + a.id])); for (const a of weg) { await spure({ aktion: "antrag_geloescht", vorher: a.status, nachher: "geloescht", grund: clean(grund), ref: { antragId: a.id, typ: a.typ, name: a.name } }); if (a.mitarbeiterId) await melde({ an: "ma:" + a.mitarbeiterId, typ: "antrag_geloescht", prioritaet: "wichtig", id: "antrag-geloescht:" + a.id, titel: "Vorschuss-Antrag zurückgezogen", text: "Der Antrag ist nicht mehr im System." + (a.grund ? ` · ${a.grund}` : ""), ziel: { tab: "antr" } }); } })().catch((e) => console.warn("[antraege-viele]", e));
  return weg.map((a) => a.id);
}

const kv = {
  async uebersicht(gelesen = null) {
    const S = gelesen || norm(await sGet(SONSTIGE_KEY, null));
    // 04.09.2026 (ronde 7) — LA CORBEILLE. `antragLoeschen` détruisait la
    // ligne (`filter` sec) : une demande de Vorschuss porte un MONTANT et le
    // motif d'un homme, un Schichttausch porte l'accord d'un collègue. La
    // maison sait faire autrement (Papierkorb + wiederherstellen) ; ici, la
    // pièce est simplement MARQUÉE, elle sort des listes, et elle revient.
    //
    // Elle sort d'ICI, et la corbeille se lit par SA porte (`papierkorb`) :
    // le modèle de lecture courant reste « deux collections, pas une de
    // plus » (banc R18/A7 — les clés du territoire).
    return { antraege: S.antraege.filter((a) => !a.geloescht), checkins: S.checkins };
  },

  /** LE PAPIERKORB — ce qui a été supprimé, du plus récent au plus ancien.
   *  Lecture pure : elle n'entre pas dans la file d'écriture. */
  async papierkorb() {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    return S.antraege.filter((a) => !!a.geloescht)
      .sort((a, b) => String(b.deletedAt || "").localeCompare(String(a.deletedAt || "")));
  },

  // ---------- Anträge ----------
  /** Côté MA : déposer un Antrag (status beantragt). */
  async antragStellen(a) {
    if (a && Array.isArray(a.viele)) return vorschuesseStellen(a);   // S1 26.12 : ein Vorschuss für viele, zwei Schreiben statt vier je Person
    const fehler = antragFehler(a);
    if (fehler) throw new Error(fehler);
    // n°245 — `antragFehler` est une règle de FORME (le Grund ET la Schicht,
    // depuis la décision 37) : elle ne connaît pas le statut du jour qu'on
    // lui nomme, seulement les champs qui manquent. On
    // n'échange pas une Schicht qui n'a lieu pour personne, même si le geste
    // n'est pas venu de l'écran qui le refuse.
    const torFehler = await schichtTorFehler(a && a.schichtRef);
    if (torFehler) throw new Error(torFehler);
    const S = norm(await sGet(SONSTIGE_KEY, null));
    // « Le rejeu du même dépôt crée deux Anträge partageant un id » —
    // 02.09.2026, agents (R18/A6, « la double soumission : UNE demande »).
    // `id: a.id || uid()` puis un simple `[...S.antraege, neu]` : rien ne
    // regardait si cet id était déjà dans la liste. Un double clic, un retry
    // réseau ou la file hors-ligne qui repart écrivaient DEUX lignes portant
    // le même id — et `antragBearbeiten` (`find` puis `map`) n'en voyait
    // qu'une tout en écrasant les deux. Le rejeu rend la demande DÉJÀ déposée :
    // pas de seconde ligne, pas de seconde cloche chez le décideur.
    if (a && a.id) {
      const schon = S.antraege.find((x) => x.id === a.id);
      if (schon) return schon;
    }
    // 05.09.2026 · S10 — LA MÊME DOCTRINE POUR QUI N'A PAS D'`id`. La garde
    // ci-dessus attendait un identifiant que l'écran du Mitarbeiter ne
    // donnait pas : le double clic mesuré (300,00 € « Miete », 19:40 puis
    // 19:41) écrivait DEUX Vorschüsse chez la gestion. `wiederholterVorschuss`
    // reconnaît le geste répété sur ce que la demande PORTE (homme, montant,
    // motif, statut encore à décider, quelques minutes) — et rend la demande
    // déjà déposée, exactement comme le rejeu par `id` : pas de seconde
    // ligne, pas de seconde cloche, l'homme garde son « ✓ Antrag gesendet ».
    //
    // ET SEULEMENT SANS `id` : un identifiant explicite est une identité
    // AFFIRMÉE par l'appelant. Deux id différents sont deux dépôts, et c'est
    // à l'id — pas à la ressemblance — de trancher quand on l'a. L'écran du
    // Mitarbeiter porte désormais celui de son brouillon ; cette garde-ci
    // reste le filet des appelants qui n'en nomment aucun.
    if (!(a && a.id)) {
      const schonVor = wiederholterVorschuss(S.antraege, a, jetzt());
      if (schonVor) return schonVor;
    }
    // ------------------------------------------------------------
    //  05.09.2026 — DÉCISION 9 DE PROPRIETAIRE, ENFIN À LA PORTE : « UN PAR JOUR ».
    //
    //  Le bilan des 100 l'a mesuré (§ 5, point 6) : la fenêtre de 24 h posée
    //  au matin ne juge que les appelants SANS `id`, et l'écran du
    //  Mitarbeiter en porte un depuis S10. La décision de Proprietaire vivait donc
    //  dans une constante que la seule porte d'entrée réelle ne consultait
    //  jamais — un second Vorschuss identique déposé deux heures plus tard
    //  passait encore, avec ses deux accords et ses deux coupes possibles.
    //
    //  La garde vient AU-DESSUS du brouillon, pas à sa place : l'identifiant
    //  garde exactement son rôle (le double clic et le retry rendent la
    //  demande déjà déposée, deux lignes plus haut) ; ce qui change, c'est
    //  qu'un identifiant NEUF ne dispense plus de la règle du jour.
    //
    //  Et ce refus PARLE : il nomme le Vorschuss du jour — son montant, son
    //  heure de Berlin — et propose de le MODIFIER. Un « non » muet aurait
    //  envoyé le Mitarbeiter recliquer ; celui-ci lui dit où est son argent.
    // ------------------------------------------------------------
    const heuteSchon = offenerVorschussAmTag(S.antraege, a, jetzt());
    if (heuteSchon) throw new Error(vorschussHeuteSchonText(heuteSchon));
    // ------------------------------------------------------------
    //  03.09.2026 — DEUX DEMANDES CROISÉES SUR LA MÊME SCHICHT.
    //
    //  Mesuré le 03.09 (R18/A5) : elles coexistaient jusqu'au bout, les deux
    //  allaient jusqu'à l'accord, et les deux s'écrivaient au plan l'une sur
    //  l'autre — la case revenait au DERNIER qui cliquait. Le dossier nommait
    //  le bord sans donner la règle ; Proprietaire a tranché sur recommandation.
    //
    //  LA RÈGLE : une Schicht ne porte qu'UN échange en cours. Au dépôt, la
    //  seconde demande est REFUSÉE avec son motif — c'est le moment le moins
    //  coûteux pour le dire, et le demandeur peut encore choisir un autre
    //  jour. (À l'accord, le balayage de `antragBearbeiten` ferme ce qu'une
    //  base plus ancienne ou une course auraient laissé passer.)
    //
    //  Un « — egal — » sans `schichtRef` ne vise aucune case : il n'entre pas
    //  dans cette règle, et le doute ne refuse jamais (n°245) — une référence
    //  illisible rend une clé nulle, donc laisse passer.
    // ------------------------------------------------------------
    const schluessel = a.typ === "tausch" ? schichtSchluessel(a.schichtRef) : null;
    //  16.10.2026 · BUGS-947 (S092-2) — UNE PIÈCE À LA CORBEILLE NE TIENT
    //  PLUS LA SCHICHT EN OTAGE. `antragLoeschen` pose `geloescht: true` et
    //  LAISSE le statut à « beantragt » — c'est voulu, le retour de corbeille
    //  rend la pièce « DANS L'ÉTAT où le clic l'a prise ». Mais ce test-ci
    //  lisait `antragOffen(x.status)` SEUL : une demande retirée, invisible
    //  dans toutes les listes, refusait pour toujours tout nouvel échange sur
    //  sa Schicht, sans que personne puisse voir ce qui bloquait. Le filtre
    //  `!x.geloescht` est celui que `antraegeEntfallenLassen` (l.187) applique
    //  déjà à la même question.
    if (schluessel && S.antraege.some((x) => x && x.typ === "tausch" && !x.geloescht
      && antragOffen(x.status) && gleicheTauschCase(x.schichtRef, a.schichtRef)))
      throw new Error(SCHICHT_HAT_SCHON_ANTRAG);
    const neu = {
      id: a.id || uid(), mitarbeiterId: a.mitarbeiterId || null,
      name: clean(a.name) || null, typ: a.typ,
      // S091-4 : la MEME lecture que `antragFehler` juste au-dessus. Deux
      // lectures differentes du meme champ, et la porte accepte un montant
      // que la validation vient de declarer bon, puis en ecrit un autre
      // (NaN, pour « 249,50 »).
      betrag: a.typ === "vorschuss" ? betragZahl(a.betrag) : null,
      schichtRef: a.schichtRef || null, zielMitarbeiterId: a.zielMitarbeiterId || null,
      grund: clean(a.grund) || null,
      // 11.08 — un Tausch qui NOMME un collègue commence chez LUI, pas à la
      // Disposition : on n'échange pas la Schicht de quelqu'un sans son
      // accord. Un « — egal — » ne vise personne et part directement en
      // décision, comme avant.
      status: (a.typ === "tausch" && a.zielMitarbeiterId) ? "kollege" : "beantragt",
      kollegeAntwort: null, kollegeAm: null, kollegeGrund: null,
      dateiId: a.dateiId || null, fname: a.fname || null,
      bearbeitetVon: null, bearbeitungNotiz: null,
      createdAt: jetzt(), updatedAt: jetzt(),
    };
    await sSet(SONSTIGE_KEY, { ...S, antraege: [...S.antraege, neu] });
    // 11.08 : le Verlauf ecrivait « beantragt » en dur, meme quand la demande
    // naissait « kollege ». Un journal qui nomme un autre etat que celui
    // qu il vient d ecrire ne prouve plus rien — il raconte.
    await spure({ aktion: "antrag_gestellt", akteur: neu.name, rolle: "mitarbeiter",
      nachher: neu.status, ref: { antragId: neu.id, typ: neu.typ },
      grund: neu.grund, dateien: neu.dateiId ? [neu.dateiId] : null });
    // AUDIT 24.07 : un Antrag déposé n'alertait PERSONNE — il attendait qu'un
    // profil ouvre l'écran par hasard. Un Vorschuss ou un Tausch non traité
    // bloque le Mitarbeiter sans que personne ne le sache.
    const meldung = {
      typ: "antrag_neu", prioritaet: "wichtig",
      titel: neu.typ === "vorschuss" ? "Neuer Vorschuss-Antrag" : "Neuer Schichttausch-Antrag",
      text: `${neu.name || "Mitarbeiter"}`
        + (neu.typ === "vorschuss" && neu.betrag != null ? ` — ${euro(neu.betrag)}` : "")
        + (neu.grund ? ` · ${neu.grund}` : ""),
      ziel: { view: "antr" },
    };
    // Q-144 (ABW.6, 30.10.2026) : « Cloches des demandes selon l'écran Droits,
    // pour tous les types ». Wer den Typ entscheiden darf, erfährt von ihm —
    // dazu die Verwaltung, die jede Demande sieht (n°96). Die drei alten
    // Schlüssel bleiben bei ihren alten Lesern (`antrag:<id>` Verwaltung,
    // `:lohn` n°114, `:gf` R3.3 · F3), jeder weitere bekommt `:p:<profil>`.
    for (const drole of antragGlockenEmpfaenger(neu.typ))
      await melde({ ...meldung, ...(vorschussBetragSichtbar(drole) ? {} : { text: `${neu.name || "Mitarbeiter"}` + (neu.grund ? ` · ${neu.grund}` : "") }), an: "dispo:" + drole, id: antragGlockenId(neu.id, drole) });   // audit 10.11 Écrans M2 (G40) : jamais le montant à l'Einsatzleitung
    // 11.08 — LE COLLÈGUE NOMMÉ N'APPRENAIT RIEN. `zielMitarbeiterId` était
    // stocké et affiché à la Disposition, mais celui qu'on voulait faire
    // travailler à sa place ne recevait aucune notification. Il doit répondre
    // AVANT l'Einsatzleitung : c'est lui qui prendra la Schicht.
    if (neu.typ === "tausch" && neu.zielMitarbeiterId)
      await melde({ an: "ma:" + neu.zielMitarbeiterId, typ: "tausch_anfrage",
        prioritaet: "wichtig", id: "tausch-anfrage:" + neu.id,
        titel: "Schichttausch — deine Zusage fehlt",
        text: `${neu.name || "Ein Kollege"} möchte mit dir tauschen`
          + (neu.schichtRef && neu.schichtRef.label ? ` · ${neu.schichtRef.label}` : "")
          + (neu.grund ? ` · ${neu.grund}` : ""),
        ziel: { tab: "antr" } });
    return neu;
  },

  /** 11.08 — LA RÉPONSE DU COLLÈGUE, AVANT TOUTE DÉCISION.
   *
   *  Proprietaire a tranché : « il doit accepter d'abord ». Ce n'est pas une
   *  politesse — c'est SA Schicht qui change. Un refus ferme l'Antrag avec
   *  son motif (décision du 09.08 : un refus exige son motif) ; un accord le
   *  remet à l'Einsatzleitung, qui reste seule à décider.
   *
   *  La garde vit ici et pas dans l'écran : seul le collègue NOMMÉ répond. */
  async tauschKollegeAntwort({ id, mitarbeiterId, antwort, grund = null }) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    if (a.typ !== "tausch") throw new Error("Nur ein Schichttausch braucht die Zusage eines Kollegen");
    if (!a.zielMitarbeiterId) throw new Error("Dieser Tausch nennt keinen Kollegen");
    if (a.zielMitarbeiterId !== mitarbeiterId)
      throw new Error("Nur der angefragte Kollege kann zusagen oder ablehnen");
    if (a.status !== "kollege") throw new Error("Diese Anfrage wartet nicht mehr auf dich");
    if (!["ja", "nein"].includes(antwort)) throw new Error("Unbekannte Antwort");
    if (antwort === "nein" && !clean(grund))
      throw new Error("Eine Absage braucht einen Grund — sonst weiss niemand, was zu suchen ist");
    if (antwort === "ja" && tauschPruefungAn()) { const q2 = await tauschZusageSperre(a); if (q2) throw new Error(q2); } const jetztIso = jetzt();   // N3 Q2 (13.12) · clé n3:q2_reste_1213 : pas de Zusage d'un collègue sans la fonction de la case ou au Nachweis échu ce jour-là (AUS : rien lu)
    const neu = { ...a, kollegeAntwort: antwort, kollegeAm: jetztIso,
      kollegeGrund: clean(grund) || null, updatedAt: jetztIso,
      status: antwort === "ja" ? "beantragt" : "abgelehnt" };
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "tausch_kollege_" + antwort, akteur: mitarbeiterId,
      rolle: "mitarbeiter", vorher: a.status, nachher: neu.status, grund: neu.kollegeGrund,
      ref: { antragId: id, typ: "tausch", name: a.name } });
    // MA-3 (23.12) : il a répondu — SA cloche « deine Zusage fehlt » n'attend plus rien (avant, elle restait rouge s'il répondait sans passer par elle).
    try { await notificationsRepository.markGelesen({ art: "ma", id: mitarbeiterId }, "tausch-anfrage:" + id); } catch (e) { console.warn("[antraege] Meldung gelesen", e); }
    // Le demandeur apprend la réponse — sans elle il attend sans savoir quoi.
    if (neu.mitarbeiterId)
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "tausch_kollege",
        prioritaet: antwort === "nein" ? "wichtig" : "info",
        id: "tausch-kollege:" + neu.id,
        titel: antwort === "ja" ? "Dein Kollege sagt zu" : "Dein Kollege sagt ab",
        text: neu.kollegeGrund ? `Begründung: ${neu.kollegeGrund}` : "",
        ziel: { tab: "antr" } });
    // Et l'Einsatzleitung : c'est maintenant à elle de trancher.
    if (antwort === "ja")
      for (const drole of antragEntscheider("tausch"))
        await melde({ an: "dispo:" + drole, typ: "tausch_entscheiden", prioritaet: "wichtig",
          id: kreisGlockenId("tausch-entscheiden:" + neu.id, drole, "einsatzleiter"),
          titel: "Schichttausch — beide sind einverstanden",
          text: `${neu.name || "Mitarbeiter"} ↔ Kollege${neu.grund ? ` · ${neu.grund}` : ""}`,
          ziel: { view: "antr" } });
    return neu;
  },

  /** Côté Dispo : traiter (genehmigt/abgelehnt + documentation). */
  async antragBearbeiten({ id, status, notiz, bearbeitetVon, darfEntscheiden = true, einweisungBestaetigt = false, abzugMonat = null }) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    // « Une seconde décision efface la première, et sans droit de décider » —
    // 02.09.2026, agents (R18/A6 : « la double décision — la PREMIÈRE fait
    // foi »). Une décision déjà prise ne se reprend pas : le second appel ne
    // réécrit ni le nom du décideur, ni le motif, ni l'échéance de la coupe,
    // n'ajoute pas de ligne au Verlauf et ne renvoie pas une seconde
    // notification au demandeur. Il rend la décision qui fait foi. Rouvrir
    // une décision reste possible — mais par le chemin nommé
    // (`abgelehnt → pruefung`), pas en re-signant la même.
    if ((status === "genehmigt" || status === "abgelehnt") && a.status === status)
      { if (a.typ === "tausch" && status === "genehmigt" && schichtSchluessel(a.schichtRef)) await antraegeEntfallenLassen({ trifft: (x) => x.typ === "tausch" && gleicheTauschCase(x.schichtRef, a.schichtRef), grund: ENTFALLEN_SCHON_GETAUSCHT, akteur: a.bearbeitetVon || null, ausser: id }); return a; }   // PR-gf-c-16 (11.11.2026) : rejouée après collision, la décision est déjà là — le balayage « entfallen » (idempotent, ouvertes seules) repart quand même
    // ============================================================
    //  06.09.2026 · S30 — ⑫ LA TROISIÈME FOIS QUE LE RETOUR EST MIEUX GARDÉ
    //  QUE L'ALLER, SUR LE MÊME ARGENT.
    //
    //  Le 04.09, S30 constatait : « `vorschussAbziehen` n'avait AUCUNE garde
    //  de rôle, `abzugStornieren` en avait une — le retour était mieux gardé
    //  que la coupe ». Le 05.09 (KONF2), le rapport s'était inversé d'un cran
    //  plus bas. Voici le MÊME défaut UN CRAN PLUS HAUT, sur la porte qui
    //  CRÉE la dette : `genehmigungZuruecknehmen` (REPRENDRE l'accord, l.816)
    //  exige `kannBearbeiten(rolle, a.typ)` ; `antragBearbeiten` (DONNER
    //  l'accord — les 300,00 € du scénario, l'échéance du 15, la cloche chez
    //  le Lohn) n'exigeait rien. Reprendre était mieux gardé que donner.
    //
    //  Le trou n'était pas l'oubli d'une règle : elle existe et elle est
    //  écrite (`antragUebergangFehler` … `darfEntscheiden`, timeline.js l.83,
    //  qui refuse PAR DÉFAUT). C'est le guichet qui la désarmait en la
    //  déclarant `darfEntscheiden = true` — et AUCUN appelant de l'application
    //  ne la contredisait jamais. Le refus « nur die zuständige Stelle
    //  entscheidet » n'était donc atteignable QUE par un appelant qui se
    //  déclare lui-même sans droit : du code mort en production. L'écran, lui,
    //  cachait bien les quatre boutons (`kannBearbeiten`, l.174) — c'est
    //  exactement le bord (2) de S19 : « le refus existe AUSSI côté porte, pas
    //  seulement en cachant le bouton ». Un appel réseau direct sous
    //  Einsatzleitung, Lohnbuchhaltung ou Verwaltung accordait un Vorschuss.
    //
    //  Le tableau d'impact de S30 le demande mot pour mot : « seuls
    //  chefin/master (et lohn pour l'Abzug) décident — tentative sous
    //  einsatzleiter : refus écran ET RÉSEAU ».
    //
    //  CE QUI NE BOUGE POUR PERSONNE : `darfEntscheiden` garde son défaut et
    //  son sens (les ~150 appels de bancs qui signent d'un nom propre passent
    //  comme avant, et `darfEntscheiden:false` refuse comme avant, avec la
    //  même phrase) ; les deux étapes du MILIEU (`pruefung`, `rueckfrage`) ne
    //  tranchent rien et ne sont pas gardées ici, exactement comme la règle
    //  de `timeline.js` ne les compte pas pour des décisions ; et une décision
    //  DÉJÀ prise se rend toujours telle quelle, sans rien écrire (R18/A6,
    //  la garde est donc posée APRÈS ce retour-là : il n'écrit pas).
    // ============================================================
    const rolleGenannt = genannteRolle(bearbeitetVon);
    if ((status === "genehmigt" || status === "abgelehnt")
      && rolleGenannt && !kannBearbeiten(rolleGenannt, a.typ))
      throw new Error(nichtZustaendigText(a.typ)); const selbstFehler = eigenerVorschussFehler(a, status); if (selbstFehler) throw new Error(selbstFehler);   // zéro S2 client : sous read_from["antraege.vorschuss_nicht_selbst"] = "ein", pas de décision sur son propre Vorschuss (même refus que le serveur, 20261111429100) ; AUS : rien
    // §7 — le chemin autorisé est tenu ICI aussi : l'écran peut se tromper
    // de bouton, le magasin ne doit pas suivre. « Rückfrage » exige une
    // question écrite — sinon le demandeur reçoit une attente sans objet.
    const wegFehler = antragUebergangFehler(a.status, status, { darfEntscheiden });
    if (wegFehler) throw new Error(wegFehler);
    // 11.08 — on n'accorde pas un échange que le collègue n'a pas accepté.
    // Le bouton peut se cacher, le magasin doit refuser (leçon de S050).
    const kollegeFehler = tauschKollegeFehler(a, status);
    if (kollegeFehler) throw new Error(kollegeFehler); const q2Einweisung = a.typ === "tausch" && status === "genehmigt" && tauschPruefungAn() ? (einweisungBestaetigt === true ? { von: bearbeitetVon || null } : (a.einweisungBestaetigt || null)) : undefined; if (q2Einweisung !== undefined) { const q2 = await tauschGenehmigenSperre(a, { bestaetigt: q2Einweisung }); if (q2) throw new Error(q2); }   // N3 Q2 (13.12) · clé n3:q2_reste_1213 : le Tausch vérifié (fonction, Nachweis, Einweisung confirmée) — AUS : rien lu, rien écrit
    if (status === "rueckfrage" && !clean(notiz))
      throw new Error("Eine Rückfrage braucht eine Frage — bitte die Notiz ausfüllen"); if (a.status === "abgelehnt" && status === "pruefung" && !clean(notiz)) throw new Error("Grund ist Pflicht");   // PR-gf-c-10 (11.11.2026) : un refus motivé ne se défait pas d'un clic sans motif (écran périmé) — seul « Entscheidung zurücknehmen », motivé, rouvre
    // n°221 : la même règle, un cran plus haut — décision du 09.08, déjà
    // portée par n214 (Anträge) et n220 (Tausch-Absage) : un refus exige son
    // motif. Mesuré en production : un Vorschuss refusé en un clic, notiz
    // null, et le demandeur recevait « abgelehnt · (master) » — un motif VIDE.
    if (status === "abgelehnt" && !clean(notiz))
      throw new Error("Eine Ablehnung braucht einen Grund — bitte die Notiz ausfüllen");
    const jetztIso = jetzt();
    const neu = { ...a, status, bearbeitungNotiz: clean(notiz) || null,
      bearbeitetVon: bearbeitetVon || null, updatedAt: jetztIso }; if (q2Einweisung !== undefined && einweisungBestaetigt === true && !a.einweisungBestaetigt) neu.einweisungBestaetigt = { von: bearbeitetVon || null, am: jetztIso };   // N3 Q2 : la confirmation de l'Einweisung reste sur l'Antrag (qui, quand)
    // n°115 : un Vorschuss accordé porte AUSSITÔT sa date de coupe — le 15
    // de ce mois s'il est accordé jusqu'au 15, sinon le 15 du mois suivant.
    // « Le second accord déplace l'échéance de la coupe du Vorschuss » —
    // 02.09.2026, agents (R18/A6-A11). Cette pose s'exécutait à CHAQUE
    // passage « genehmigt », sans jamais demander si une échéance existait :
    // un accord re-signé la recalculait sur l'horodatage du jour. Or
    // `vorschussAbzugFehler` s'appuie exactement sur `abzugFaellig` pour tenir
    // l'interdit ③ du §7 (« JAMAIS la mauvaise période ») — déplacer
    // l'échéance déplace la barrière elle-même, et le Mitarbeiter est coupé un
    // mois plus tôt ou plus tard que la date que la notification lui a
    // annoncée. Une échéance déjà fixée est un fait : elle ne se rejoue pas.
    if (a.typ === "vorschuss" && status === "genehmigt" && (!neu.abzugFaellig || neueFaelligkeitNoetig(a) || (/^\d{4}-\d{2}$/.test(abzugMonat || "") && `${abzugMonat}-15` > neu.abzugFaellig))) {   // lohn:vorschuss_neue_faelligkeit_1223 : repris puis accordé de nouveau = une nouvelle échéance
      neu.entschiedenAm = jetztIso;
      neu.abzugFaellig = abzugFaelligkeit(jetztIso);
      // S1 26.12 : wer genehmigt, kann einen SPÄTEREN Lohnmonat nennen (« Abzug im Februar »), nie einen früheren.
      if (/^\d{4}-\d{2}$/.test(abzugMonat || "") && `${abzugMonat}-15` > neu.abzugFaellig) neu.abzugFaellig = `${abzugMonat}-15`;
    }
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => x.id === id ? neu : x) }); if (status === "genehmigt" || status === "abgelehnt") await zieheGlockenZurueck(antragGlockenIds(id));   // P065-G1 (11.11.2026) : la décision est prise — la cloche « Neuer …-Antrag » n'a plus d'objet (§11.1, comme tauschUmsetzen)
    await spure({ aktion: "antrag_" + status, akteur: bearbeitetVon || null,
      vorher: a.status, nachher: status, grund: neu.bearbeitungNotiz,
      ref: { antragId: id, typ: a.typ, name: a.name } });
    // AUDIT 24.07 : la décision restait dans la liste. Le demandeur devait la
    // chercher lui-même — et un refus sans motif reçu ne lui apprend rien.
    if (neu.mitarbeiterId && (status === "genehmigt" || status === "abgelehnt")) {
      const was = neu.typ === "vorschuss" ? "Vorschuss-Antrag" : "Schichttausch-Antrag";
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "antrag_entschieden",
        prioritaet: status === "abgelehnt" ? "wichtig" : "info",
        id: "antrag-entscheid:" + neu.id,
        titel: `${was} ${status === "genehmigt" ? "genehmigt" : "abgelehnt"}`,
        text: [neu.bearbeitungNotiz ? `Begründung: ${neu.bearbeitungNotiz}.` : "",   // P065-G2 : le libellé du rôle, jamais sa clé ; pas d'espace en tête
          neu.bearbeitetVon ? `(${DROLE_LABEL[neu.bearbeitetVon] || neu.bearbeitetVon})` : ""].filter(Boolean).join(" "),
        ziel: { tab: "antr" } });
    }
    // §7 — une RÜCKFRAGE attend le Mitarbeiter : sans notification, il ne
    // sait pas qu'on lui a posé une question et l'Antrag dort pour rien.
    if (neu.mitarbeiterId && status === "rueckfrage")
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "antrag_rueckfrage", prioritaet: "wichtig",
        id: "antrag-rueckfrage:" + neu.id,
        titel: "Rückfrage zu deinem Antrag",
        text: neu.bearbeitungNotiz || "Bitte melde dich — es fehlt eine Angabe.",
        ziel: { tab: "antr" } });
    // 11.08 — L'ACCORD NE MENAIT NULLE PART.
    //
    // Le Vorschuss accordé sonnait chez le Lohn avec « vom Lohn abziehen » et
    // le lien vers l'écran (dix lignes plus bas). Le Tausch accordé, lui, ne
    // sonnait NULLE PART : le plan devait être corrigé de mémoire. C'est la
    // troisième forme de défaut du journal — la règle est juste, mais rien ne
    // l'appelle quand le fait arrive.
    //
    // Désormais l'accord produit un VORSCHLAG : la cloche de l'Einsatzleitung
    // ouvre la case exacte du Wochenplan, où un clic écrit l'échange. Rien ne
    // bouge dans son dos ; c'est SON geste qui change le plan.
    if (neu.typ === "tausch" && status === "genehmigt") {
      const r = neu.schichtRef || {};
      for (const drole of antragEntscheider("tausch"))
        await melde({ an: "dispo:" + drole, typ: "tausch_umsetzen", prioritaet: "wichtig",
          id: kreisGlockenId("tausch-umsetzen:" + neu.id, drole, "einsatzleiter"),
          titel: "Schichttausch genehmigt — jetzt im Plan eintragen",
          text: `${neu.name || "Mitarbeiter"}${r.label ? ` · ${r.label}` : ""}`,
          ziel: r.weekTag
            ? { view: "plan", weekTag: r.weekTag, bi: r.block, tag: r.tag }
            : { view: "antr" } });
      // 03.09.2026 — LA PREMIÈRE ACCEPTÉE GAGNE LA CASE. Toute AUTRE demande
      // encore ouverte sur la même Schicht tombe ici, avec son motif et sa
      // cloche : sans ce balayage, son demandeur attendrait une décision sur
      // une case qui ne lui reviendra jamais (règle tranchée le 03.09, voir
      // le refus au dépôt dans `antragStellen`).
      const schluessel = schichtSchluessel(neu.schichtRef);
      if (schluessel)
        await antraegeEntfallenLassen({
          trifft: (x) => x.typ === "tausch" && gleicheTauschCase(x.schichtRef, neu.schichtRef),
          grund: ENTFALLEN_SCHON_GETAUSCHT, akteur: bearbeitetVon || null, ausser: id });
    }
    // n°114 : un Vorschuss GENEHMIGT re-sonne chez le Lohn — à déduire.
    // Q-144 (ABW.6) : « à déduire » est le travail de QUI PEUT déduire — le
    // domaine `lohn_abzuege`, exactement das Recht, das `vorschussAbziehen`
    // an der Tür prüft (`darfLohn`). Nicht `antraege.vorschuss_entscheiden`:
    // die GF entscheidet den Vorschuss, sie schneidet ihn nicht vom Lohn.
    if (neu.typ === "vorschuss" && status === "genehmigt")
      for (const drole of abzugLeser())
        await melde({ an: "dispo:" + drole, typ: "vorschuss_genehmigt", prioritaet: "wichtig",
          id: kreisGlockenId("antrag-lohn:" + neu.id, drole, "lohn"),
          titel: "Vorschuss genehmigt — vom Lohn abziehen",
          text: `${neu.name || "Mitarbeiter"}${neu.betrag != null ? ` — ${euro(neu.betrag)}` : ""}`
            + (neu.abzugFaellig ? ` · fällig ${berlinDatum(neu.abzugFaellig)}` : ""),
          ziel: { view: "lohnauto" } });
    return neu;
  },

  /** 11.08 — LE VORSCHLAG DEVIENT UN ÉCHANGE RÉEL.
   *
   *  Proprietaire a tranché : « Vorschlag puis confirmation ». L'accord ne touche
   *  pas le plan ; c'est CE geste-ci qui l'écrit, et il est tracé.
   *
   *  `anwenden` est fourni par l'appelant — lui seul tient la semaine et son
   *  écriture. On l'exécute AVANT de changer le statut : si le plan refuse,
   *  l'Antrag reste « genehmigt » et le Vorschlag reste à faire. L'inverse
   *  aurait produit un Antrag marqué « fait » sur un plan inchangé —
   *  exactement le genre de mensonge que le test final traque.
   */
  async tauschUmsetzen({ id, umgesetztVon, anwenden = null }) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    const fehler = tauschUmsetzbarFehler(a);
    if (fehler) throw new Error(fehler);
    // « La porte de la Schicht n'est plus consultée après le dépôt » —
    // 03.09.2026, vague de rejeu (R18/A10, frontières R8 et R10). `antragStellen`
    // et `checkinBuchen` appellent la porte n°245 ; le BOUT du circuit ne la
    // rejouait pas. Or entre le dépôt et l'inscription au plan il se passe des
    // jours : le collègue répond, l'Einsatzleitung examine, accorde, puis clique
    // « im Plan eintragen ». Si la Schicht est stornierte dans cet intervalle —
    // le cas nommé mot pour mot par R18/A10 — l'échange s'écrivait sur un jour
    // que personne ne travaille. Wortlaut du 06.08 : « lorsque un schicht est
    // storniert … tout ce qui concerne le schicht doit etre storniert ou
    // geloscht dans toute l application ». Le doute ne refuse jamais
    // (schichtTor.js) : un plan illisible laisse passer, seul un jour LU et
    // annulé arrête le geste — avant `anwenden`, donc sans rien écrire au plan.
    const torFehler = await schichtTorFehler(a.schichtRef);
    if (torFehler) {
      // 03.09.2026 — LA DEMANDE NE DORT PLUS EN « GENEHMIGT ».
      //
      // Le refus était juste (rien ne s'écrit sur un jour que personne ne
      // travaille) mais il ne faisait que BLOQUER : l'Antrag restait
      // « genehmigt », le badge du décideur le comptait, et personne n'était
      // prévenu tant que l'Einsatzleitung ne re-cliquait pas. Le dossier
      // R18/A10 dit « la demande se MET À JOUR » — elle tombe donc ici, avec
      // son motif, sa trace et ses deux cloches. Le refus, lui, RESTE : le
      // geste demandé n'a pas eu lieu, et l'appelant doit l'apprendre par une
      // erreur, pas par un retour silencieux.
      await antraegeEntfallenLassen({ trifft: (x) => x.id === id,
        grund: ENTFALLEN_SCHICHT_STORNIERT, akteur: umgesetztVon || null });
      throw new Error(torFehler);
    }
    // ------------------------------------------------------------
    //  03.09.2026 — LE REJEU N'APPLIQUE PLUS DEUX FOIS.
    //
    //  Mesuré (R18/A7) : `anwenden` réussissait, l'écriture du statut tombait
    //  en panne, et le rejeu RAPPELAIT `anwenden`. Ici c'était sans dommage —
    //  l'écriture mesurée est idempotente — mais le magasin ne savait pas, en
    //  se relisant, qu'un plan avait DÉJÀ été écrit pour lui : un `anwenden`
    //  non idempotent écrit par un autre Revier n'avait aucun garde-fou.
    //
    //  La marque s'écrit AVANT `anwenden`, dans sa propre écriture : après
    //  une panne, le rejeu la trouve et n'applique plus. Et si `anwenden`
    //  REFUSE (semaine verrouillée), la marque est retirée aussitôt — sans
    //  quoi un rejeu poserait « umgesetzt » sur un plan jamais touché, c'est-
    //  à-dire le mensonge que ce circuit entier existe pour éviter.
    //
    //  Le statut, lui, ne bouge pas encore : `umgesetzt` ne se dit qu'après.
    // ------------------------------------------------------------
    if (!a.planGeschrieben && anwenden) {
      await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => (x.id === id
        ? { ...x, planGeschrieben: true, planGeschriebenAm: jetzt() } : x)) });
      try { await anwenden(a); }
      catch (e) {
        const Sz = norm(await sGet(SONSTIGE_KEY, null));
        await sSet(SONSTIGE_KEY, { ...Sz, antraege: Sz.antraege.map((x) => (x.id === id
          ? { ...x, planGeschrieben: false, planGeschriebenAm: null } : x)) });
        throw e;
      }
    }
    // On relit : la marque (et rien d'autre) vient d'être posée par-dessus
    // l'état lu au début — écrire `S` tel quel l'effacerait.
    const Sn = norm(await sGet(SONSTIGE_KEY, null));
    const aktuell = Sn.antraege.find((x) => x.id === id) || a;
    const jetztIso = jetzt();
    const neu = { ...aktuell, status: "umgesetzt", umgesetztVon: umgesetztVon || null,
      umgesetztAm: jetztIso, updatedAt: jetztIso };
    await sSet(SONSTIGE_KEY, { ...Sn, antraege: Sn.antraege.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "tausch_umgesetzt", akteur: umgesetztVon || null,
      vorher: "genehmigt", nachher: "umgesetzt",
      ref: { antragId: id, typ: "tausch", name: a.name } });
    // Les DEUX concernés l'apprennent : leur semaine vient de changer.
    for (const maId of [neu.mitarbeiterId, neu.zielMitarbeiterId].filter(Boolean))
      await melde({ an: "ma:" + maId, typ: "tausch_umgesetzt", prioritaet: "wichtig",
        id: "tausch-fertig:" + neu.id + ":" + maId,
        titel: "Schichttausch eingetragen — dein Plan hat sich geändert",
        text: (neu.schichtRef && neu.schichtRef.label) || "",
        ziel: { tab: "plan" } });
    // §11.1 : le fait est réglé — la cloche « jetzt im Plan eintragen » n'a
    // plus d'objet. La laisser sonner ferait chercher un travail déjà fait.
    await zieheGlockenZurueck(kreisGlockenIds("tausch-umsetzen:" + neu.id, "einsatzleiter"));


    // (L1 : retrait en un appel)
    return neu;
  },

  /** n°115 : LA COUPE AU SALAIRE DU 15 — le geste du Lohn-Managers.
   *  Seul un Vorschuss GENEHMIGT peut être coupé ; l'acte est tracé et
   *  le Mitarbeiter en est informé (il verra le montant en moins). */
  /**
   * §7 (Konzept Optimierung 08.08) — LES QUATRE INTERDITS DU VORSCHUSS.
   * « JAMAIS : déduction sans approbation, double, mauvaise période,
   * modification silencieuse du montant. » Ils vivent ICI et non dans
   * l'écran : un garde-fou sur l'argent ne doit pas pouvoir être
   * contourné en appelant le repository autrement.
   */
  // ============================================================
  //  05.09.2026 · S30 — DEUX BARRIÈRES MANQUAIENT À CETTE PORTE.
  //
  //  Le scénario terrain S30 (« Vorschuss : der 15., der schneidet, und die
  //  Lohnart 2000 ») demande deux choses de cette porte-ci, et le code ne les
  //  portait ni l'une ni l'autre :
  //
  //   ⑤ LE RÔLE. Ligne « Rôles & droits » du tableau d'impact : « seuls
  //     chefin/master (et lohn pour l'Abzug) décident — tentative sous
  //     `einsatzleiter` : refus écran ET RÉSEAU ». `abzugStornieren`, sa porte
  //     de RETOUR écrite le 04.09, exige `darfSchreiben("abschluss", rolle)` ;
  //     la porte d'ALLER — celle qui retire l'argent — n'exigeait rien. Le
  //     retour était mieux gardé que la coupe.
  //     La garde suit le précédent de la maison (`koordination#zielStatus`) :
  //     `rolle` est FACULTATIVE, et quand l'écran la nomme elle décide. Poser
  //     une garde inconditionnelle ici désarmerait une trentaine de bancs
  //     voisins qui appellent la porte sans nommer de rôle ; l'écran, lui,
  //     nomme désormais `drole` (LohnabzuegeTab).
  //
  //   ⑥ LE MOIS CLOS. Bord (2) du scénario : « l'agent tente de couper le
  //     second tiers sur 09/2026 APRÈS la clôture : refus ». Les quatre
  //     interdits de §7 comparent des mois entre eux, jamais l'état du mois :
  //     une coupe entrait dans un mois ARRÊTÉ, dont la fiche est déjà partie
  //     chez le Steuerberater — l'écart se serait corrigé dans le dos de la
  //     clôture. C'est mot pour mot le verrou que `abzugStornieren` pose déjà
  //     sur le retour, et il se lit ici de la même façon : le doute (magasin
  //     illisible, mois non daté) ne fabrique jamais un refus.
  // ============================================================
  // ============================================================
  //  05.09.2026 · S19 — LA PORTE JUGEAIT UN AUTRE DROIT QUE CELUI QU'ON RETIRE.
  //
  //  Le scénario S19 retire à la Lohnbuchhaltung, en pleine semaine de paie,
  //  le droit `lohn.abzuege` (`SCHREIB_BEREICHE.lohn_abzuege`), puis exige —
  //  bord (2) — que « le refus existe AUSSI côté porte, pas seulement en
  //  cachant le bouton ». Deux mesures à la source :
  //
  //   ⑦ LE MAUVAIS DOMAINE. La garde ⑤ (S30) lisait `abschluss` — la serrure
  //     du MOIS. Retirer `lohn_abzuege` ne fermait donc rien ici : la coupe
  //     passait à la porte, et l'écran restait la seule serrure. Les deux
  //     listes standard sont pourtant identiques ([master, chefin, lohn]) :
  //     changer de domaine ne donne ni ne retire un droit à personne — ce qui
  //     change, c'est QUEL interrupteur de la matrice agit sur cette porte.
  //
  //   ⑧ LA SURCHARGE N'ÉTAIT PAS LUE. `darfSchreiben(bereich, rolle)` sans
  //     troisième argument juge contre la liste GRAVÉE : la matrice réglée
  //     dans Stammdaten n'atteignait pas la porte, quel que soit le domaine.
  //     Un droit retiré à l'écran restait entier au dépôt. `schreibRechte`
  //     arrive donc de l'écran, comme partout ailleurs dans la maison.
  //
  //  La garde reste FACULTATIVE sur `rolle` (précédent `koordination#zielStatus`)
  //  pour ne pas désarmer les bancs voisins qui appellent sans nommer de rôle.
  //  Le refus NOMME le droit : « Recht Lohnabzüge (lohn_abzuege) … » — un refus
  //  générique oblige à deviner ce qu'il aurait fallu être (signature d'échec
  //  de S19 : « un message générique qui ne nomme pas le droit »).
  // ============================================================
  async vorschussAbziehen({ id, abgezogenVon, monat = null, betrag = null,
    aenderungsGrund = "", verfuegbar = null, rolle = null, schreibRechte = null, ausweg = false }) {   // M3 08.12 (n°2) : `ausweg` = le mois vient de « Auf <Folgemonat> buchen? »
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    // ⑤⑦⑧ le rôle, quand l'écran le nomme — domaine `lohn_abzuege`, surcharge lue.
    if (rolle !== undefined && rolle !== null && rolle !== ""
      && !darfLohn("lohn_abzuege", rolle, schreibRechte))
      throw new Error(rechtEntzogenText("lohn_abzuege", schreibRechte));
    const jetztIso = jetzt();
    const faellig = a.abzugFaellig || abzugFaelligkeit(a.entschiedenAm || a.updatedAt || a.createdAt);
    // Le mois de paie visé : celui demandé, sinon l'échéance de ce Vorschuss.
    const lohnMonat = await vorschussZielMonat(String(monat || faellig || jetztIso).slice(0, 7), a.mitarbeiterId, { ausweg: !!(ausweg && monat) });   // M3 08.12 (n°2 hors clé : mois du Ausweg ; n°16 sous lohn:audit_fix_1208) : un mois « freigegeben » pour cet homme est sauté ; AUS hors Ausweg : tel quel
    // ⑥ le mois de paie ARRÊTÉ ne reçoit plus d'argent retiré.
    if (/^\d{4}-\d{2}$/.test(lohnMonat)) {
      let zu; await vorschussSperrstandPruefen(lohnMonat, abschlussRepository);   // M3 08.12 (n°27, clé + lohn:sperre_failclosed) : verrou illisible → « Sperrstand nicht lesbar », jamais « abgeschlossen »
      try { zu = await abschlussRepository.istGeschlossen(lohnMonat); }
      catch { zu = false; } // magasin illisible : le doute ne fabrique pas un refus
      if (zu) throw zuFehler(`Monat ${lohnMonat} ist abgeschlossen — zuerst den Monat wieder öffnen`);
    }
    // L'historique des coupes déjà faites — c'est lui qui interdit la seconde
    // DANS LE MÊME MOIS, et qui dit ce qu'il reste à prendre.
    const schonAbgezogen = S.antraege
      .filter((x) => x && x.typ === "vorschuss")
      .flatMap((x) => abzuegeVon(x)
        .map((z) => ({ antragId: x.id, monat: z.monat || "", betrag: +z.betrag || 0 })));
    const verboten = vorschussAbzugFehler({ antrag: { ...a, abzugFaellig: faellig },
      monat: lohnMonat, schonAbgezogen, betragJetzt: betrag, aenderungsGrund });
    if (verboten) throw new Error(verboten);
    // Le montant réellement coupé : celui demandé s'il a été justifié, sinon
    // TOUT CE QUI RESTE. Jamais une valeur silencieuse.
    const vorher = vorschussRest(a, schonAbgezogen);
    const gewuenscht = betrag == null ? vorher.rest : R2(+betrag || 0);
    // ------------------------------------------------------------
    //  11.08 — LE PLAFOND DU MOIS.
    //
    //  Mesuré à l'écran : 450,12 € retenus sur un mois qui produit 333,28 €,
    //  et un versement de −116,84 €. Décision de Proprietaire : « refuse la coupe
    //  qui dépasse, reporte le reste au mois suivant ».
    //
    //  On ne renonce à rien : la dette reste entière, elle s'étale. Et si le
    //  mois ne porte RIEN, on refuse au lieu d'écrire une coupe de 0 € — un
    //  « 0 € abgezogen » dans le magasin ferait croire à un remboursement.
    // ------------------------------------------------------------
    const kappe = abzugKappung({ rest: gewuenscht, verfuegbar: typeof verfuegbar === "function" ? verfuegbar(lohnMonat) : verfuegbar });   // P7-LOHN 23.12 (lohn:vorschuss_grenze_monat_1223) : la fonction reçoit le mois qui porte la coupe
    if (kappe.gekappt && kappe.betrag <= 0)
      throw new Error(kappe.grund);
    const abzugBetrag = kappe.betrag;
    // Le motif de l'écrêtage n'est pas demandé à l'utilisateur : c'est la
    // règle qui l'impose, donc c'est elle qui l'écrit. Un motif fourni par le
    // Lohn-Manager reste devant — les deux se lisent.
    const abzugNotiz = [clean(aenderungsGrund), kappe.grund].filter(Boolean).join(" — ");
    // §7 — UNE COUPE PARTIELLE NE SOLDE PAS L'ENGAGEMENT. Le statut passait
    // à « abgezogen » dès la première tranche : les 200 € encore dus
    // disparaissaient de l'écran, et la règle « jamais deux fois » interdisait
    // ensuite de les reprendre. L'argent restait chez le Mitarbeiter et
    // personne ne le voyait plus.
    const abzuege = [...abzuegeVon(a), { monat: lohnMonat, betrag: abzugBetrag,
      am: jetztIso, von: abgezogenVon || null, grund: abzugNotiz || null,
      gekappt: kappe.gekappt || undefined }];
    const nachher = vorschussRest(a, abzuege.map((z) => ({ antragId: a.id, betrag: z.betrag })));
    const neu = { ...a, abzuege, status: nachher.vollstaendig ? "abgezogen" : "genehmigt",
      abgezogenAm: jetztIso,
      abgezogenVon: abgezogenVon || null, abzugMonat: lohnMonat,
      abzugBetrag, abzugGrund: abzugNotiz || null,
      // Le reste change d'echeance : il redevient du le 15 du mois SUIVANT.
      // Sans ce deplacement il resterait « ueberfaellig » pour toujours, et
      // l ecran reclamerait chaque jour une coupe que le mois ne peut pas
      // porter.
      abzugFaellig: !nachher.vollstaendig   // M3 08.12 (audit Lohn n°1) : aussi la coupe PARTIELLE voulue — sinon la tranche suivante, sans mois nommé, butait sur « bereits im Lohn … abgezogen »
        ? naechsteFaelligkeit(lohnMonat) : faellig,
      updatedAt: jetztIso };
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => x.id === id ? neu : x) });
    // n°73 — LES MONTANTS DE PAIE NE SONT PAS DANS CE JOURNAL.
    //
    // Proprietaire : « enlève ça du protokol global … ça doit être dans Lohn ».
    // J'avais écrit ici « Lohn ohne Abzüge X €, mit Abzügen Y € ». C'était le
    // mauvais endroit : le Protokoll dit QUI a fait QUOI, pas ce que quelqu'un
    // touche. Les deux montants vivent dans le Mitarbeiter-Verlauf du module
    // Lohn, où ils se lisent à côté des heures qui les produisent.
    //
    // Ce qui reste ici est ce qui appartient à un journal : l'acte, son
    // auteur, le mois de paie visé, et le montant COUPÉ — pas le salaire.
    // S092-4 : le journal dit le statut RÉEL, pas celui qu'on espérait. Une
    // coupe partielle — ou plafonnée par le Brutto du mois — laisse l'Antrag
    // « genehmigt », parce qu'il reste du. Le Verlauf écrivait « abgezogen » :
    // relu plus tard, il affirmait une affaire close sur un engagement encore
    // ouvert, et c'est le journal qu'on croit en cas de litige.
    await spure({ aktion: "vorschuss_abgezogen", akteur: abgezogenVon || null,
      vorher: "genehmigt", nachher: neu.status,
      grund: `Vom Lohn abgezogen (Gehalt ${neu.abzugMonat}-15)`
        + (clean(aenderungsGrund) ? ` — ${clean(aenderungsGrund)}` : ""),
      ref: { antragId: id, typ: "vorschuss", name: a.name,
        betrag: a.betrag, abgezogen: abzugBetrag } });
    if (neu.mitarbeiterId)
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "vorschuss_abgezogen", prioritaet: "info",
        id: "vorschuss-abzug:" + neu.id,
        titel: "Vorschuss vom Lohn abgezogen",
        text: `${euro(abzugBetrag)} wurde mit dem Gehalt am 15. verrechnet.`
          // ce qu'il RESTE se dit au Mitarbeiter : c'est son argent.
          + (nachher.vollstaendig ? "" : ` Offen bleiben ${euro(nachher.rest)} von ${euro(nachher.soll)}.`),
        ziel: { tab: "antr" } });
    // §11.1 — LE FAIT EST RÉGLÉ : la cloche « Vorschuss genehmigt — vom
    // Lohn abziehen » n'a plus d'objet. Elle se retire, elle n'attend pas
    // qu'on la lise. Tant qu'il reste quelque chose à couper, elle RESTE :
    // le fait n'est pas réglé.
    if (nachher.vollstaendig) {
      await zieheGlockenZurueck(kreisGlockenIds("antrag-lohn:" + neu.id, "lohn"));   // F1 (11.11.2026) : chez TOUS ceux qui l'ont reçue (Lohn, GF, Administrator), pas la seule clef historique
      // (L1 : retrait en un appel)
    }
    return neu;
  },

  // ============================================================
  //  04.09.2026 — PROPRIETAIRE TRANCHE : UNE DÉCISION SE ROUVRE.
  //
  //  Le module écrit déjà la doctrine, en toutes lettres (timeline.js) :
  //  `abgelehnt: ["pruefung"]` — « une décision se rouvre, elle ne s'efface
  //  pas ». Elle valait pour le REFUS, et pour lui seul : `genehmigt` ne mène
  //  qu'à `abgezogen / umgesetzt / entfallen` (audit ENTSCHEIDUNGEN-OHNE-
  //  RUECKWEG, § 2 : « IRRÉVERSIBLE »). Un accord donné par erreur — mauvaise
  //  personne, mauvais mois, montant erroné — ne pouvait plus être repris : il
  //  fallait attendre que la coupe tombe sur la paie.
  //
  //  La porte NE PASSE PAS par `antragUebergangFehler` : elle ne relâche pas
  //  le chemin des boutons ordinaires (une décision ne se re-signe toujours
  //  pas, R18/A6). Elle est un acte NOMMÉ, avec son droit, son motif, sa trace
  //  et ses cloches — comme `abschluss#oeffnen` pour le mois.
  //
  //  DEUX CHOSES QU'ELLE NE FAIT PAS :
  //   · elle ne touche pas à un accord DÉJÀ EXÉCUTÉ — une coupe écrite ou un
  //     plan modifié sont des faits ; ils ont leurs propres portes de retour
  //     (`abzugStornieren` ci-dessous, et le Wochenplan pour le Tausch) ;
  //   · elle n'efface pas `abzugFaellig`. L'échéance posée le jour de l'accord
  //     est un fait daté que la notification a annoncé au Mitarbeiter (n°115) ;
  //     tant que la demande est en Prüfung, `vorschussAbzugFehler` la protège
  //     de toute coupe. La rejouer déplacerait la barrière elle-même.
  // ============================================================
  async genehmigungZuruecknehmen({ id, grund, akteur, rolle }) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    if (!kannBearbeiten(rolle, a.typ))
      throw new Error("nur die zuständige Stelle entscheidet über diesen Antrag");
    if (!clean(grund))
      throw new Error("Eine Rücknahme braucht einen Grund — bitte die Notiz ausfüllen");
    // L'ARGENT D'ABORD. Une coupe partielle laisse le statut à `genehmigt`,
    // une coupe complète le met à `abgezogen` : poser la garde de statut
    // devant renverrait « nur eine genehmigte Entscheidung » à quelqu'un dont
    // le vrai problème est que 300 € sont déjà partis. Le refus doit nommer le
    // geste à faire, pas l'état qu'il constate.
    if ((Array.isArray(a.abzuege) ? a.abzuege : []).length)
      throw new Error("Vom Lohn wurde bereits abgezogen — zuerst den Abzug stornieren");
    if (a.status !== "genehmigt")
      throw new Error("nur eine genehmigte Entscheidung wird zurückgenommen");
    const jetztIso = jetzt();
    const neu = { ...a, status: "pruefung",
      bearbeitungNotiz: clean(grund), bearbeitetVon: akteur || null,
      ruecknahmeGrund: clean(grund), ruecknahmeVon: akteur || null, ruecknahmeAm: jetztIso,
      updatedAt: jetztIso };
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => (x.id === id ? neu : x)) });
    await spure({ aktion: "antrag_genehmigung_zurueckgenommen", akteur: akteur || null,
      rolle: rolle || null, vorher: "genehmigt", nachher: "pruefung", grund: clean(grund),
      ref: { antragId: id, typ: a.typ, name: a.name } });
    // §11.1 — le travail annoncé n'a plus lieu d'être : les deux cloches de
    // l'accord se retirent, sinon le Lohn cherche une coupe à faire et
    // l'Einsatzleitung un plan à écrire pour une décision qui n'existe plus.
    await zieheGlockenZurueck([...kreisGlockenIds("antrag-lohn:" + id, "lohn"),
      ...kreisGlockenIds("tausch-umsetzen:" + id, "einsatzleiter")]);
    // (L1 : retrait en un appel)


    // Le demandeur l'apprend — il avait reçu « genehmigt » : le silence ici
    // le laisserait compter sur un argent ou un échange qui ne viendra pas.
    if (neu.mitarbeiterId)
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "antrag_entschieden", prioritaet: "wichtig",
        id: "antrag-entscheid:" + id,
        titel: (a.typ === "vorschuss" ? "Vorschuss-Antrag" : "Schichttausch-Antrag") + " wird erneut geprüft",
        text: `Begründung: ${clean(grund)}.` + (akteur ? ` (${DROLE_LABEL[akteur] || akteur})` : ""),   // P065-G2
        ziel: { tab: "antr" } });
    return neu;
  },

  // ============================================================
  //  24.09.2026 — ORDRE DE PROPRIETAIRE (« fais tout pour avoir 100 % de
  //  Seitenabdeckung ») : LE DEMANDEUR NE POUVAIT PAS RETIRER SA PROPRE
  //  DEMANDE.
  //
  //  MESURÉ À L'ÉCRAN : un Schichttausch au statut « kollege » (« wartet auf
  //  die Zusage des Kollegen ») n'offrait AUCUN bouton à la Disposition
  //  (SonstigeAntraegeBereich.jsx : le bloc d'actions ne s'affiche que pour
  //  beantragt/pruefung/rueckfrage, l.173) et le demandeur n'avait, lui,
  //  strictement aucun geste (MaSonstigeAntraege.jsx, « MEINE
  //  TAUSCHANTRÄGE » n'affichait que la carte). Deux Tausch de sonde sont
  //  restés ouverts depuis le 17.09, bloquant leur case
  //  (`schichtSchluessel`, plus haut) sans qu'aucune des deux Abteilungen
  //  puisse y toucher.
  //
  //  QUI : le demandeur lui-même (`akteur === a.mitarbeiterId`), ou qui
  //  déciderait ce Tausch — `kannBearbeiten`, la MÊME porte que
  //  `antragBearbeiten` et `genehmigungZuruecknehmen` (master/teamleiter/
  //  chefin toujours, einsatzleiter pour un Tausch) : ce n'est pas un
  //  second droit sur le même Antrag, c'est celui qui existe déjà.
  //
  //  QUAND : seulement AVANT toute décision — `kollege` ou `beantragt`. Une
  //  demande déjà en Prüfung, en Rückfrage ou tranchée a sa PROPRE porte de
  //  retour (`genehmigungZuruecknehmen`, ou `antragBearbeiten` vers
  //  `pruefung`) — S30 : « une décision se rouvre, elle ne s'efface pas ».
  //
  //  ÉCRIT : `entfallen` — `statusInfo` (logic.js) ne connaît aucun mot
  //  séparé pour « retirée par son auteur » ; c'est la MÊME fin non décidée
  //  par un tiers, avec SON motif. `antraegeEntfallenLassen`, l'écrivain
  //  UNIQUE de cette sortie (voir son en-tête, plus haut dans ce fichier),
  //  porte déjà l'idempotence (seules les demandes OUVERTES tombent), le
  //  Verlauf et les deux cloches habituelles (demandeur, décideur). Elle
  //  apprend ici, EN PLUS, au COLLÈGUE NOMMÉ que la question qu'on lui
  //  posait n'a plus d'objet — `entscheiderAdresse` ne le connaît pas, elle
  //  ne parle qu'au décideur.
  //
  //  GATE SWEEP (RÜCKWEG, ⑪) — aucune annotation `@rueckweg` n'est posée
  //  ici : le nom de cette porte contient déjà « zurueckzieh », l'un des
  //  idiomes que le balayage reconnaît seul (R0 — « ce Tor EST un
  //  retour ») ; l'ajouter aurait nommé une fausse sœur sans rien vérifier
  //  de plus.
  // ============================================================
  async tauschZurueckziehen({ id, akteur, grund, rolle = null }) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    if (a.typ !== "tausch") throw new Error("Nur ein Schichttausch lässt sich so zurückziehen");
    // Idempotent : un second retrait sur un antrag déjà tombé — le sien ou
    // un autre (Schicht stornierte entretemps) — ne réécrit rien et ne
    // resonne pas deux fois (même doctrine que `antragBearbeiten` sur une
    // décision déjà prise, R18/A6).
    if (a.status === "entfallen") return a;
    const istDemandeur = !!(akteur && a.mitarbeiterId && String(akteur) === String(a.mitarbeiterId));
    const rolleGenannt = genannteRolle(rolle);
    const istDispo = !!(rolleGenannt && kannBearbeiten(rolleGenannt, a.typ));
    if (!istDemandeur && !istDispo)
      throw new Error("nur der Antragsteller oder die zuständige Stelle zieht diesen Antrag zurück");
    if (!["kollege", "beantragt"].includes(a.status))
      throw new Error("dieser Antrag lässt sich nicht mehr zurückziehen — die Entscheidung läuft bereits");
    if (!clean(grund))
      throw new Error("Ein Rückzug braucht einen Grund — bitte die Notiz ausfüllen");
    // Le demandeur qui retire sa propre demande n'a pas besoin d'apprendre
    // ce qu'il vient de faire ; la Disposition, elle, apprend ce que sa file
    // vient de perdre — exactement la même nuance que `demandeurMelden` sert
    // déjà pour un Mitarbeiter retiré (voir plus haut).
    // La porte ecrit ELLE-MEME, par sSet, sur l etat qu elle vient de lire
    // (la file seriellesRepository garantit qu il est le dernier) ; la marque
    // et les suites sont celles de l ecrivain unique.
    const neu = entfallenMarke(a, { grund: clean(grund), akteur: akteur || null, jetztIso: jetzt() });
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => (x.id === id ? neu : x)) });
    // n°158 : la trace est ecrite PAR LA PORTE (Gate Sweep ⑨ la lit ici).
    await spure({ aktion: "antrag_entfallen", akteur: akteur || null,
      vorher: a.status, nachher: "entfallen", grund: clean(grund),
      ref: { antragId: a.id, typ: a.typ, name: a.name, tausch_zurueckgezogen: true } });
    await entfallenFolgen([a], { grund: clean(grund), akteur: akteur || null, demandeurMelden: !istDemandeur, spur: false });
    const ergebnis = neu;
    if (a.zielMitarbeiterId)
      await melde({ an: "ma:" + a.zielMitarbeiterId, typ: "tausch_zurueckgezogen",
        prioritaet: "info", id: "tausch-zurueckgezogen:" + id,
        titel: "Schichttausch zurückgezogen",
        text: `${a.name || "Ein Kollege"} hat die Anfrage zurückgezogen`
          + (clean(grund) ? ` · ${clean(grund)}` : ""),
        ziel: { tab: "antr" } });
    return ergebnis;
  },

  /** 04.09.2026 — ANNULER UNE COUPE DE VORSCHUSS DÉJÀ ÉCRITE SUR LA PAIE.
   *
   *  Rang 1 de l'audit : `vorschussAbziehen` écrit une ligne d'`abzuege` ;
   *  l'écran ne montrait plus qu'une puce (`LohnabzuegeTab`), et « argent,
   *  montant non corrigeable après écriture ». La ligne est RETIRÉE de
   *  `abzuege` — c'est elle que la paie additionne (`lohn/logic.js`), la
   *  marquer sans la retirer laisserait le salarié coupé pour de bon — et elle
   *  est CONSERVÉE dans `abzugStornos`, avec son montant, son mois, son auteur
   *  et le motif du retrait. Rien n'est détruit : c'est un déplacement tracé.
   *  La dette redevient due, l'échéance repart au 15 du mois suivant. */
  // ============================================================
  //  05.09.2026 · S30 (CONFIRMATION KONF2) — S19 S'EST ARRÊTÉ À LA COUPE.
  //  LE RETOUR DU MÊME ARGENT EST RESTÉ SUR L'ANCIEN DROIT.
  //
  //  Le 04.09, S30 constatait l'inverse : « le retour était mieux gardé que la
  //  coupe » — `vorschussAbziehen` n'avait aucune garde, `abzugStornieren` en
  //  avait une. S19 a corrigé la porte d'ALLER le 05.09, et l'a corrigée TROIS
  //  fois (⑦ le domaine, ⑧ la surcharge, le refus qui NOMME le droit). Il n'a
  //  pas touché la porte de RETOUR. L'asymétrie a donc simplement changé de
  //  côté, et elle porte le même argent — le ↩ de la carte est UNE LIGNE sous
  //  les trois boutons qui coupent (`LohnabzuegeTab`, même section, même carte).
  //
  //   ⑨ LE MAUVAIS DOMAINE, ENCORE. La garde lisait `abschluss` — la serrure du
  //     MOIS, déjà tenue vingt lignes plus bas par `istGeschlossen`. Retirer
  //     `lohn_abzuege` fermait donc la coupe (trois boutons + refus nommé) et
  //     laissait le ↩ ARMÉ : la Lohnbuchhaltung pouvait DÉFAIRE une retenue
  //     qu'elle n'avait plus le droit de POSER. Les deux listes standard sont
  //     identiques ([master, chefin, lohn]) : changer de domaine ne donne ni ne
  //     retire un droit à personne — ce qui change, c'est QUEL interrupteur de
  //     la matrice agit sur ce bouton-ci, et c'est le même que pour l'aller.
  //
  //   ⑩ LA SURCHARGE N'ÉTAIT PAS LUE — la SEULE porte de ce dépôt encore dans
  //     ce cas (`lohn_abzuege` l.686 la lit, `durchfuehrung` l.1286 la lit).
  //     `darfSchreiben(bereich, rolle)` sans troisième argument juge contre la
  //     liste GRAVÉE. L'écran, lui, gardait déjà le ↩ avec `rechteDienst.darf(
  //     …, schreibRechte)` : un droit retiré dans Stammdaten faisait
  //     DISPARAÎTRE le bouton et laissait la porte OUVERTE. C'est mot pour mot
  //     le bord (2) de S19 — « le refus existe AUSSI côté porte, pas seulement
  //     en cachant le bouton ». L'écran nomme donc `schreibRechte`, comme pour
  //     la coupe.
  //
  //   ⑪ LE REFUS ÉTAIT GÉNÉRIQUE. « Nur die Lohnbuchhaltung storniert einen
  //     Lohnabzug » — dit à la Lohnbuchhaltung, à qui l'on VIENT de retirer le
  //     droit, qu'elle devrait être ce qu'elle est déjà. Signature d'échec de
  //     S19, « un message générique qui ne nomme pas le droit ». Le refus vient
  //     désormais de `rechtEntzogenText` : la MÊME phrase que la coupe, car
  //     deux formulations pour un seul droit divergent au premier correctif.
  //
  //  La garde reste INCONDITIONNELLE (`rolle` manquante = refus), comme depuis
  //  le 04.09 : cette porte-ci n'a jamais eu de bancs voisins qui l'appellent
  //  sans nommer de rôle, et l'argent déjà écrit sur une paie ne se défait pas
  //  sous un profil anonyme.
  // ============================================================
  async abzugStornieren({ id, abzugIndex = 0, abzug = null, grund, akteur, rolle, schreibRechte = null }) {
    if (!darfLohn("lohn_abzuege", rolle, schreibRechte))
      throw new Error(rechtEntzogenText("lohn_abzuege", schreibRechte));
    if (!clean(grund))
      throw new Error("Eine Rücknahme braucht einen Grund — bitte die Notiz ausfüllen");
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    // Le mot est celui que `vorschussAbzugFehler` emploie deja pour la meme
    // question (timeline.js) : une seule phrase pour un seul refus, et elle
    // porte deja ses cinq traductions.
    if (a.typ !== "vorschuss") throw new Error("kein Vorschuss");
    // 16.10.2026 · BUGS-947 (S091-7) — LA COUPE HÉRITÉE SE DÉFAIT AUSSI.
    //
    //  Cette porte lisait `a.abzuege` cru, pendant que TOUT le reste du module
    //  — `vorschussAbziehen`, `vorschussRest`, l'écran — passe par
    //  `abzuegeVon`, qui couvre les coupes écrites AVANT que la liste
    //  n'existe (un seul `abzugMonat`/`abzugBetrag`). Sur un Vorschuss de
    //  cette époque, l'argent était bien retiré du salaire et la porte de
    //  retour répondait « Dieser Abzug existiert nicht » : une coupe sans
    //  chemin de retour, c'est-à-dire celle qu'on ne peut pas corriger.
    //
    //  `abzuegeVon` MATÉRIALISE l'ancienne coupe en ligne de liste, et le
    //  `neu` ci-dessous réécrit `abzuege` : la pièce ressort donc au format
    //  courant, l'héritage ne se propage pas.
    const liste = abzuegeVon(a); abzugIndex = abzugStelle(liste, abzugIndex, abzug);   // A6 24.12 : la coupe choisie, pas son rang
    const z = liste[abzugIndex];
    if (!z) throw new Error("Dieser Abzug existiert nicht");
    // Le verrou du mois de PAIE : on ne défait pas une coupe dans un mois
    // arrêté — la fiche est partie, l'écart se corrigerait dans le dos de la
    // clôture. Le doute (mois illisible) ne fabrique jamais un refus.
    const monat = String(z.monat || "").slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(monat)) {
      let zu;
      try { zu = await abschlussRepository.istGeschlossen(monat); }
      catch { zu = false; } // magasin illisible : le doute ne fabrique pas un refus
      if (zu) throw zuFehler(`Monat ${monat} ist abgeschlossen — zuerst den Monat wieder öffnen`); await stornoFreigabePruefen(a, monat);   // A6 24.12 : lohnAuditFix1208.js
    }
    const jetztIso = jetzt();
    const rest = liste.filter((_, i) => i !== abzugIndex);
    const storno = { ...z, storniertAm: jetztIso, storniertVon: akteur || null,
      stornoGrund: clean(grund) };
    const neu = { ...a, abzuege: rest,
      abzugStornos: [...(a.abzugStornos || []), storno],
      // Une coupe retirée rouvre l'engagement : la demande redevient un accord
      // à exécuter, jamais une affaire close.
      status: a.status === "abgezogen" ? "genehmigt" : a.status,
      abzugBetrag: rest.length ? rest[rest.length - 1].betrag : null,
      abzugMonat: rest.length ? rest[rest.length - 1].monat : null,
      // E1 (MAJEURE, M2.audit-lohn ; repris par M1.ba-09 11.11) : la reprise repoussait l'échéance au mois SUIVANT —
      // la coupe corrigée du même mois était refusée (« fällig erst im Lohn … »). Règle de paie : derrière l'interrupteur
      // AUS `antraege:vorschuss_storno_gleicher_monat` ; AN, l'échéance redevient le mois de la coupe reprise.
      abzugFaellig: (stornoGleicherMonat() && /^\d{4}-\d{2}$/.test(monat) ? `${monat}-15` : naechsteFaelligkeit(monat)) || a.abzugFaellig,
      updatedAt: jetztIso };
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => (x.id === id ? neu : x)) });
    await spure({ aktion: "vorschuss_abzug_storniert", akteur: akteur || null,
      rolle: rolle || null, vorher: a.status, nachher: neu.status, grund: clean(grund),
      ref: { antragId: id, typ: a.typ, name: a.name,
        betrag: z.betrag, monat: z.monat || null } });
    // C'est SON salaire : il apprend que la coupe ne vaut plus.
    if (neu.mitarbeiterId)
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "vorschuss_abgezogen", prioritaet: "wichtig",
        id: "vorschuss-abzug:" + id,
        titel: "Lohnabzug zurückgenommen",
        text: `${euro(z.betrag)} (${z.monat || "—"}) wurde storniert — ${clean(grund)}.`,
        ziel: { tab: "antr" } });
    // …et le Lohn retrouve le travail à faire : la cloche de l'accord revient.
    for (const drole of abzugLeser())
      await melde({ an: "dispo:" + drole, typ: "vorschuss_genehmigt", prioritaet: "wichtig",
        id: kreisGlockenId("antrag-lohn:" + id, drole, "lohn"),
        titel: "Vorschuss genehmigt — vom Lohn abziehen",
        text: `${a.name || "Mitarbeiter"}${a.betrag != null ? ` — ${euro(a.betrag)}` : ""}`
          + (neu.abzugFaellig ? ` · fällig ${berlinDatum(neu.abzugFaellig)}` : ""),
        ziel: { view: "lohnauto" } });
    return neu;
  },

  // ============================================================
  //  04.09.2026 (ronde 7) — LA CORBEILLE, À LA PLACE DU `filter` SEC.
  //
  //  Rang 4 de l'audit : « une suppression = corbeille, jamais un filter sec
  //  sur une pièce qui porte de l'argent ou une preuve ». Un Antrag de
  //  Vorschuss porte un MONTANT et le motif d'un homme ; un Schichttausch
  //  porte l'accord écrit d'un collègue. La ligne partait pour de bon : le
  //  Verlauf gardait le fait, mais la pièce elle-même — montant, motif,
  //  document joint, réponse du collègue — n'existait plus nulle part, et
  //  aucune main ne pouvait défaire un clic.
  //
  //  Ce qui NE change pas : les cloches se retirent, le demandeur l'apprend,
  //  la trace s'écrit. La demande sort de toutes les listes (`uebersicht`
  //  filtre `geloescht`) et de la cascade du storno. Ce qui change : elle est
  //  dans le Papierkorb, et `antragWiederherstellen` la ramène telle quelle.
  // ============================================================
  async antragLoeschen(id, grund) {
    if (Array.isArray(id)) return vorschuesseLoeschen(id, grund);   // S1 26.12 : das Zurück für viele, ein Schreiben
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const alt = S.antraege.find((x) => x.id === id && !x.geloescht);
    // 23.09.2026 (Gate Sweep ⑦) — UN ANTRAG DÉJÀ À LA CORBEILLE N'Y RETOURNE
    // PAS. Le second clic réécrivait le magasin (et sa version) pour ne rien
    // changer ; il trouve désormais la pièce déjà partie et le dit.
    if (!alt) return { id, geloescht: true, schon: true };
    // 23.09.2026 (Gate Sweep ⑤) — ET LE RETRAIT DIT POURQUOI. Sa porte de
    // retour (`antragWiederherstellen`) exige déjà le motif (« Pflicht comme
    // partout ») ; l'aller le taisait, et le décideur qui voyait disparaître
    // une demande de Vorschuss pendant son examen ne savait pas pourquoi.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const jetztIso = jetzt(); loeschSperre(abzuegeVon(alt));   // M3 08.12 (n°22, lohn:audit_fix_1208) : AN, un Vorschuss déjà coupé ne part pas à la corbeille
    await sSet(SONSTIGE_KEY, { ...S,
      antraege: S.antraege.map((x) => (x.id === id && !x.geloescht
        ? { ...x, geloescht: true, deletedAt: jetztIso, updatedAt: jetztIso, loeschGrund: clean(grund) }
        : x)) });
    // Suppression tracée — l'entrée du Verlauf survit à l'Antrag (Bloc 2 :
    // « Conserve les historiques, même lorsque l'élément n'est plus actif »).
    if (alt) await spure({ aktion: "antrag_geloescht", vorher: alt.status, nachher: "geloescht",
      grund: clean(grund), ref: { antragId: id, typ: alt.typ, name: alt.name } });
    // ------------------------------------------------------------
    //  Q33 · « L'Antrag supprimé laisse ses cloches sonner, et personne n'est
    //  prévenu » — 02.09.2026, agents (R18/A10-A4). Proprietaire : bug franc, on
    //  répare comme recommandé.
    //
    //  La ligne partait, ses cloches restaient : le collègue nommé continuait
    //  de recevoir « Schichttausch — deine Zusage fehlt » pour un Antrag qui
    //  n'existe plus, et son clic ouvrait un écran vide ; le Lohn gardait
    //  « vom Lohn abziehen » pour une dette sans existence. Le module SAIT
    //  faire — `tauschUmsetzen` et `vorschussAbziehen` retirent les leurs en
    //  citant §11.1 : « le fait est réglé — la laisser sonner ferait chercher
    //  un travail déjà fait ». Une demande supprimée est un fait réglé de la
    //  façon la plus définitive qui soit. On retire donc TOUTES celles que son
    //  cycle a pu semer, et le demandeur l'apprend : rien ne meurt en silence
    //  (la famille du n°220).
    // ------------------------------------------------------------
    if (alt) {
      await zieheGlockenZurueck([...zyklusMeldungen(id), "antrag-entscheid:" + id]);


      // (L1 : retrait en un appel)
      if (alt.mitarbeiterId)
        await melde({ an: "ma:" + alt.mitarbeiterId, typ: "antrag_geloescht",
          prioritaet: "wichtig", id: "antrag-geloescht:" + id,
          titel: alt.typ === "vorschuss" ? "Vorschuss-Antrag zurückgezogen"
            : "Schichttausch-Antrag zurückgezogen",
          text: "Der Antrag ist nicht mehr im System."
            + (alt.grund ? ` · ${alt.grund}` : ""),
          ziel: { tab: "antr" } });
    }
    return { id, geloescht: true, deletedAt: jetztIso };
  },

  /** LE RETOUR DE LA CORBEILLE. La pièce revient DANS L'ÉTAT où le clic l'a
   *  prise — statut, montant, document, réponse du collègue : rien n'a été
   *  réécrit, seule la marque tombe. Le motif est Pflicht comme partout, et
   *  le demandeur l'apprend : sa demande est de nouveau en vie. */
  async antragWiederherstellen({ id, grund, akteur = null, rolle = null }) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const alt = S.antraege.find((x) => x.id === id);
    if (!alt) throw new Error("Antrag nicht gefunden");
    if (!alt.geloescht) throw new Error("Dieser Antrag liegt nicht im Papierkorb");
    if (!kannBearbeiten(rolle, alt.typ))
      throw new Error("nur die zuständige Stelle entscheidet über diesen Antrag");
    if (!clean(grund))
      throw new Error("Eine Wiederherstellung braucht einen Grund — bitte die Notiz ausfüllen");
    // ============================================================
    //  16.10.2026 · BUGS-947 (S091-8) — LE RETOUR DE CORBEILLE PASSE LES
    //  MÊMES PORTES QUE LE DÉPÔT.
    //
    //  La pièce revenait « DANS L'ÉTAT où le clic l'a prise » — et le monde,
    //  lui, avait bouge entre-temps. Deux règles d'unicité gardent le dépôt :
    //  un seul Vorschuss à décider par homme et par jour de Berlin
    //  (décision 9), un seul échange en cours par Schicht (03.09, R18/A5).
    //  Le retour ne les consultait PAS : retirer sa demande, en déposer une
    //  seconde, puis sortir la première de la corbeille produisait les deux
    //  pièces jumelles que ces portes existent pour interdire. Et sur le
    //  Tausch, les deux allaient jusqu'à l'accord et s'écrivaient au plan
    //  l'une sur l'autre : la case revenait au dernier qui cliquait.
    //
    //  Les deux tests sont ceux d'`antragStellen`, pas des variantes. Une
    //  pièce que personne n'attend plus (abgelehnt, entfallen, abgezogen,
    //  umgesetzt) ne bloque rien et ne se fait donc pas refuser : seul un
    //  statut OUVERT se heurte à une porte d'unicité.
    //
    //  Le jour mesuré est celui de SA création (`alt.createdAt`), pas celui du
    //  clic de retour : c'est avec cette date-là qu'elle rentre dans les
    //  listes, donc c'est elle qui décide avec qui elle fait doublon.
    // ============================================================
    if (antragOffen(alt.status)) {
      const schonHeute = offenerVorschussAmTag(S.antraege, alt, alt.createdAt || jetzt());
      if (schonHeute) throw new Error(vorschussHeuteSchonText(schonHeute));
      const sk = alt.typ === "tausch" ? schichtSchluessel(alt.schichtRef) : null;
      if (sk && S.antraege.some((x) => x && x.id !== id && x.typ === "tausch" && !x.geloescht
        && antragOffen(x.status) && gleicheTauschCase(x.schichtRef, alt.schichtRef)))
        throw new Error(SCHICHT_HAT_SCHON_ANTRAG);
    }
    const jetztIso = jetzt();
    const neu = { ...alt, geloescht: false, deletedAt: null,
      wiederhergestelltAm: jetztIso, wiederhergestelltVon: akteur || null,
      wiederherstellungGrund: clean(grund), updatedAt: jetztIso };
    await sSet(SONSTIGE_KEY, { ...S,
      antraege: S.antraege.map((x) => (x.id === id ? neu : x)) });
    await spure({ aktion: "antrag_wiederhergestellt", akteur: akteur || null,
      rolle: rolle || null, vorher: "geloescht", nachher: neu.status, grund: clean(grund),
      ref: { antragId: id, typ: alt.typ, name: alt.name } });
    if (neu.mitarbeiterId)
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "antrag_wiederhergestellt",
        prioritaet: "wichtig", id: "antrag-geloescht:" + id,
        titel: (alt.typ === "vorschuss" ? "Vorschuss-Antrag" : "Schichttausch-Antrag")
          + " wiederhergestellt",
        text: `${clean(grund)}`, ziel: { tab: "antr" } });
    return neu;
  },

  /** 04.09.2026 (ronde 7) — LA RÉPONSE DU COLLÈGUE SE REPREND.
   *
   *  Audit §2, « RÉVISABLE SANS ÉCRAN » : le refus du collègue ferme l'Antrag
   *  (`abgelehnt`) et la Dispo peut déjà le rouvrir — mais `kollegeAntwort` /
   *  `kollegeGrund` restaient GRAVÉS sur la ligne : le collègue qui a cliqué
   *  « nein » par erreur, ou qui s'est libéré depuis, ne pouvait pas revenir
   *  dessus, et l'échange redémarrait avec sa vieille absence à l'écran.
   *
   *  QUI : le collègue NOMMÉ lui-même (c'est sa parole), ou la stelle qui
   *  décide de ce type d'Antrag (elle est plus haut). Ce qui est déjà EXÉCUTÉ
   *  — tausch inscrit au plan — n'est pas ici : c'est un fait, il a sa porte.
   *  La demande retourne exactement où elle attendait : `kollege`. */
  async tauschKollegeAntwortZuruecknehmen({ id, grund, akteur = null, rolle = null,
    mitarbeiterId = null }) {
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    if (a.typ !== "tausch") throw new Error("Nur ein Schichttausch braucht die Zusage eines Kollegen");
    const istKollege = !!mitarbeiterId && a.zielMitarbeiterId === mitarbeiterId;
    if (!istKollege && !kannBearbeiten(rolle, a.typ))
      throw new Error("Nur der angefragte Kollege oder die zuständige Stelle nimmt die Antwort zurück");
    if (!clean(grund))
      throw new Error("Eine Rücknahme braucht einen Grund — bitte die Notiz ausfüllen");
    if (!a.kollegeAntwort) throw new Error("Dieser Kollege hat noch nicht geantwortet");
    if (a.umgesetztVon || a.status === "umgesetzt")
      throw new Error("Der Tausch steht bereits im Plan — zuerst den Plan zurücknehmen");
    if (a.status === "genehmigt")
      throw new Error("Die Einsatzleitung hat schon entschieden — zuerst die Genehmigung zurücknehmen");
    // BUGS-947 · JOSAN-V2-R20 — UNE FIN N'EST PAS UNE ATTENTE. La reprise
    // remet le statut à `kollege` : sur un Antrag ETEINT (`entfallen` — la
    // Schicht n'a pas lieu, le Mitarbeiter ou le collègue est parti — ou
    // supprimé), `kollegeAntwort` est toujours gravée, donc rien ne
    // l'arrêtait : le dossier RESSUSCITAIT en attente d'une réponse que
    // personne ne doit plus donner. Les deux portes au-dessus ne gardent que
    // `umgesetzt` et `genehmigt` ; il manquait la fin qui n'est ni un oui ni
    // un non.
    if (a.status === "entfallen")
      throw new Error("Der Antrag ist entfallen — die Antwort lässt sich nicht mehr zurücknehmen");
    if (a.geloescht)
      throw new Error("Der Antrag ist gelöscht — die Antwort lässt sich nicht mehr zurücknehmen");
    // …et le refus de la DISPO après un « ja » du collègue est une décision,
    // pas une absence de réponse : la reprendre ici effacerait ce refus en
    // silence. Le cas légitime reste `abgelehnt` PAR le collègue (« nein »),
    // celui que cette fonction a été écrite pour rouvrir.
    if (a.status === "abgelehnt" && a.kollegeAntwort === "ja")
      throw new Error("Die Einsatzleitung hat schon entschieden — zuerst die Entscheidung zurücknehmen");
    const jetztIso = jetzt();
    const ruecknahme = { antwort: a.kollegeAntwort, kollegeGrund: a.kollegeGrund || null,
      am: a.kollegeAm || null, zurueckAm: jetztIso, zurueckVon: akteur || mitarbeiterId || null,
      grund: clean(grund), statusVorher: a.status };
    const neu = { ...a, kollegeAntwort: null, kollegeAm: null, kollegeGrund: null,
      status: "kollege", kollegeRuecknahmen: [...(a.kollegeRuecknahmen || []), ruecknahme],
      updatedAt: jetztIso };
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((x) => (x.id === id ? neu : x)) });
    await spure({ aktion: "tausch_kollege_antwort_zurueckgenommen",
      akteur: akteur || mitarbeiterId || null, rolle: rolle || (istKollege ? "mitarbeiter" : null),
      vorher: a.status, nachher: "kollege", grund: clean(grund),
      ref: { antragId: id, typ: "tausch", name: a.name },
      details: { antwortAlt: ruecknahme.antwort, kollegeGrundAlt: ruecknahme.kollegeGrund } });
    // §11.1 — l'Einsatzleitung n'a plus rien à trancher tant que la réponse
    // manque : sa cloche se retire, sinon elle chercherait un dossier vide.
    await zieheGlockenZurueck(kreisGlockenIds("tausch-entscheiden:" + id, "einsatzleiter"));


    // (L1 : retrait en un appel)
    // Le DEMANDEUR l'apprend — il avait lu « dein Kollege sagt ab » et cessé
    // de compter dessus ; sans ce mot, l'échange repartirait sans lui.
    if (neu.mitarbeiterId)
      await melde({ an: "ma:" + neu.mitarbeiterId, typ: "tausch_kollege", prioritaet: "wichtig",
        id: "tausch-kollege:" + id,
        titel: "Antwort deines Kollegen zurückgenommen",
        text: `${clean(grund)}`, ziel: { tab: "antr" } });
    // …et le COLLÈGUE : la question lui revient, elle attend de nouveau.
    if (neu.zielMitarbeiterId)
      await melde({ an: "ma:" + neu.zielMitarbeiterId, typ: "tausch_anfrage", prioritaet: "wichtig",
        id: "tausch-anfrage:" + id,
        titel: "Schichttausch — deine Zusage fehlt",
        text: `${clean(grund)}`, ziel: { tab: "antr" } });
    return neu;
  },

  // ------------------------------------------------------------
  //  03.09.2026 — LA PORTE DE LA CASCADE DU STORNO (frontière R10/PLAN).
  //
  //  Wortlaut du 06.08 : « lorsque un schicht est storniert ou manuellement
  //  gelöscht.. tout ce qui concerne le schicht doit etre storniert ou
  //  geloscht dans toute l application..MEME CHEZ LES MITARBEITER ».
  //  R18 tenait déjà les trois portes d'ENTRÉE (dépôt, pointage, écriture au
  //  plan) : elles REFUSENT. Il manquait le sens inverse — que le jour annulé
  //  vienne lui-même fermer ce qui le portait, sans attendre qu'un décideur
  //  re-clique. C'est cette porte-ci, et elle appartient au voisin qui annule.
  //
  //  ELLE NE DÉTRUIT RIEN : elle ferme les demandes OUVERTES portant la case,
  //  avec motif, trace et cloches. Une demande déjà décidée, coupée ou
  //  inscrite au plan reste telle quelle — c'est un fait, pas une attente.
  //  Et le doute ne refuse jamais, donc ne détruit jamais : une référence
  //  illisible rend une clé nulle et la cascade ne touche à rien.
  //
  //  `{ tag, schichtKey }` est la forme que le plan a sous la main :
  //  `tag` = la semaine (le `tag` de `planungRepository`), `schichtKey` =
  //  l'adresse de la case, dans l'une des trois formes que `schichtOrt`
  //  connaît, complète ou relative à la semaine. `schichtRef` (l'objet
  //  { weekTag, block, tag } du Tausch) est accepté tel quel.
  // ------------------------------------------------------------
  async schichtStorniert({ tag = null, schichtKey = null, schichtRef = null,
    akteur = null, grund = null } = {}) {
    const schluessel = schichtSchluessel(schichtRef || schichtKey)
      || (tag && schichtKey ? schichtSchluessel(`${tag}_${schichtKey}`) : null)
      || (tag ? schichtSchluessel(tag) : null);
    if (!schluessel) return [];
    return antraegeEntfallenLassen({
      trifft: (x) => schichtSchluessel(x.schichtRef) === schluessel,
      grund: clean(grund) || ENTFALLEN_SCHICHT_STORNIERT, akteur });
  },

  // ------------------------------------------------------------
  //  03.09.2026 — K-1724 : LA CASCADE QUE PERSONNE N'APPELAIT.
  //
  //  MESURÉ (banc agenten-fix-k1724) : la porte `schichtStorniert` ci-dessus
  //  existe, elle est prouvée, et le grep sur tout `src/modules` ne lui
  //  trouvait AUCUN appelant hors de sa propre définition. Le seul écrivain
  //  du plan (`planungRepository.writeWeek`) ne la connaît pas ; l'écran non
  //  plus. Écrire un jour « Storniert » laissait donc le Tausch ouvert sur
  //  cette case — le Wortlaut du 06.08 dit l'inverse, mot pour mot :
  //  « tout ce qui concerne le schicht doit etre storniert ... MEME CHEZ LES
  //  MITARBEITER ».
  //
  //  OÙ POSER L'APPEL. Le voisin qui annule n'appelle pas, et sa porte
  //  (`planungRepository`) n'est pas de ce module. On ferme donc du côté qui
  //  SAIT : à chaque fois que ce magasin regarde le monde, il vérifie que les
  //  demandes encore ouvertes portent des cases qui ont encore lieu. Une
  //  demande ne peut pas être vue « ouverte » plus longtemps que sa Schicht.
  //
  //  MÊME AUTORITÉ QUE LES TROIS PORTES D'ENTRÉE (n°245) : `schichtLage` →
  //  `niemandVorOrt`. Pas une copie de la règle, la règle elle-même.
  //  · LE DOUTE NE FERME JAMAIS : `gefunden:false` (plan illisible, semaine
  //    purgée, référence d'une autre forme) laisse la demande vivante — une
  //    panne de lecture ne doit pas coûter un Tausch.
  //  · Une demande DÉJÀ décidée, coupée ou inscrite au plan n'est pas
  //    touchée : `antraegeEntfallenLassen` ne prend que les ouvertes.
  //  · CONVERGENT : après la fermeture, la demande n'est plus ouverte, donc
  //    le passage suivant ne réécrit rien (et ne resonne pas).
  //  Motif, trace n°158 et cloches : ceux de `schichtStorniert`, à l'identique.
  // ------------------------------------------------------------
  async schichtenAbgleichen({ akteur = null, gelesen = null } = {}) {
    const S = norm(await sGet(SONSTIGE_KEY, null)); if (gelesen) gelesen.S = S;   // R3.5 : la lecture, rendue à `uebersicht` (une seule par vue)
    const offene = S.antraege.filter((a) => a && antragOffen(a.status) && a.schichtRef);
    if (!offene.length) return [];
    // Une seule lecture du plan par case : deux demandes sur la même Schicht
    // ne font pas deux allers-retours.
    const gesehen = new Map(), wochen = new Map();   // AUD-D06-G2-005 (04.11.2026) : et une seule lecture par SEMAINE (trois Schichten d'une semaine = un aller, pas trois)
    const tote = new Set();
    for (const a of offene) {
      const schluessel = schichtSchluessel(a.schichtRef);
      if (!schluessel) continue;                   // référence illisible : on ne touche à rien
      if (!gesehen.has(schluessel)) {
        let lage = null;
        try { lage = await schichtLage(a.schichtRef, { wochen }); }
        catch (e) { console.warn("[antraege] Plan nicht lesbar", e); }
        gesehen.set(schluessel, !!(lage && lage.gefunden && !lage.findetStatt));
      }
      if (gesehen.get(schluessel)) tote.add(a.id);
    }
    if (!tote.size) return [];
    return antraegeEntfallenLassen({
      trifft: (x) => tote.has(x.id), grund: ENTFALLEN_SCHICHT_STORNIERT, akteur });
  },

  // ------------------------------------------------------------
  //  03.09.2026 — LA PORTE DE LA CASCADE DU MITARBEITER RETIRÉ.
  //
  //  Mesuré le 03.09 (R18/A10) : « le magasin n'expose AUCUN geste "ce
  //  Mitarbeiter est parti" ». `antragLoeschen(id)` existait, une ligne à la
  //  fois, et l'appelant devait connaître les ids — donc personne n'appelait.
  //  La voici, nommée, pour que la cascade de `verwaltung` ait une seule
  //  adresse à appeler : `mitarbeiterEntfernt(maId, akteur)`.
  //
  //  ON FERME, ON NE SUPPRIME PAS. Le Verlauf survit à l'Antrag (Bloc 2), et
  //  une demande d'un homme parti reste lisible dans son état FINAL — c'est
  //  ce qui permet de savoir, six mois plus tard, qu'elle n'a pas été refusée.
  //
  //  DEUX RÔLES tombent, et pas avec le même mot : ses propres demandes, et
  //  les Tausch qui l'attendaient LUI comme collègue (leur demandeur, lui,
  //  est encore là et doit l'apprendre — famille du n°220).
  // ------------------------------------------------------------
  async mitarbeiterEntfernt(maId, akteur = null) {
    const objekt = maId && typeof maId === "object" ? maId : null;
    const id = objekt ? (objekt.mitarbeiterId || objekt.id || null) : maId;
    const wer = (objekt && objekt.akteur) || akteur || null;
    if (!id) return [];
    // Le parti ne reçoit pas de cloche : l'application vient de le retirer.
    const seine = await antraegeEntfallenLassen({
      trifft: (x) => x.mitarbeiterId === id && !(x.typ === "vorschuss" && x.status === "genehmigt"), grund: ENTFALLEN_MITARBEITER_WEG,   // R3.3 : un Vorschuss GENEHMIGT est une dette, pas une demande — il reste ouvert pour la dernière paie (Lohn › Abzüge)
      akteur: wer, demandeurMelden: false });
    const alsKollege = await antraegeEntfallenLassen({
      trifft: (x) => x.zielMitarbeiterId === id, grund: ENTFALLEN_KOLLEGE_WEG, akteur: wer });
    return [...seine, ...alsKollege];
  },

  // ---------- Check-ins ----------
  /** MA « ich bin vor Ort » : am = maintenant (jamais antidaté, comme le
   *  serveur) ; l'écart au début planifié alimente la note (Pünktlichkeit). */
  async checkinBuchen({ zuweisungRef, mitarbeiterId, startIso, baustelle, mitarbeiterName = "" }) {
    // n°245 — un check-in écrit une PRÉSENCE, et la présence est « die
    // Grundlage der LN-Prüfung » (n°95) : elle entre dans la chaîne qui finit
    // en euros. Sa seule serrure ne peut pas être une condition d'affichage.
    const torFehler = await schichtTorFehler(zuweisungRef);
    if (torFehler) throw new Error(torFehler);
    // 04.11.2026 · AUD-D07-G2-009 — UN HOMME EN CONGÉ NE POINTE PAS. Mesuré :
    // un Urlaub genehmigt et freigegeben, et le « vor Ort » s'écrivait quand
    // même (présence = base du LN). La porte relit les absences accordées ;
    // le doute ne refuse jamais (lecture ratée → on laisse passer).
    const abwFehler = await checkinAbwesenheitFehler(zuweisungRef, mitarbeiterId, mitarbeiterName);
    if (abwFehler) throw new Error(abwFehler);
    const S = norm(await sGet(SONSTIGE_KEY, null));
    // « Le check-in n'est pas idempotent, et la note double avec lui » —
    // 02.09.2026, agents (R18/A6). La garde existait dans le même module —
    // `schonEingecheckt` (logic.js) — et seul l'ÉCRAN la consultait : un
    // double tap sur « 📍 Ich bin vor Ort », ou un rejeu de la file
    // hors-ligne, écrivait DEUX présences pour la même Zuweisung, et la note
    // objective recevait deux fois le delta d'un seul pointage. C'est la leçon
    // de S050, déjà écrite quinze lignes plus haut pour un autre geste : « le
    // bouton peut se cacher, le magasin doit refuser ». Le rejeu rend le
    // pointage déjà écrit — on ne pointe pas deux fois la même Schicht.
    // 17.10.2026 (train 4) — la MEME garde, dans la forme canonique de la
    // maison : UNE lecture qui nomme la piece (avant : `schonEingecheckt`,
    // un `.some` sur le meme predicat, puis un second `.find` pour la rendre).
    // L'ecran garde `schonEingecheckt` pour cacher le bouton ; le magasin,
    // lui, cherche et rend la piece en un geste.
    const schon = zuweisungRef
      ? S.checkins.find((c) => c.zuweisungRef === zuweisungRef) : null;
    if (schon) return schon;
    const am = jetzt();                                    // horodaté serveur-like
    const p = startIso ? puenktlichkeit(am, startIso) : { minuten: 0, stufe: "unbekannt" };   // H1 (11.11.2026) : sans heure de début planifiée, rien n'est mesuré — ni « pünktlich », ni proposition de note
    const neu = {
      id: uid(), zuweisungRef: zuweisungRef || null, mitarbeiterId: mitarbeiterId || null,
      am, startIso: startIso || null, baustelle: clean(baustelle) || null,
      minuten: p.minuten, stufe: p.stufe,
    };
    await sSet(SONSTIGE_KEY, { ...S, checkins: [...S.checkins, neu] });
    // « Le check-in écrit une présence sans aucune trace au Verlauf » —
    // 02.09.2026, agents (R18/A13, « qui a demandé, qui a décidé »). Les six
    // autres gestes de ce magasin tracent tous ; celui-ci — le SEUL qui
    // écrive une PRÉSENCE, « die Grundlage der LN-Prüfung » — n'écrivait rien.
    // Qui a pointé, à quelle heure, sur quelle Schicht, avec quel retard : la
    // note en gardait le delta, le Verlauf central ne gardait rien, donc un
    // pointage contesté n'avait aucun ancien→nouveau à relire. Doctrine
    // n°158 : une écriture sans logEreignis est une faute.
    await spure({ aktion: "checkin_gebucht", akteur: mitarbeiterId || null,
      rolle: "mitarbeiter", nachher: neu.stufe,
      ref: { checkinId: neu.id, zuweisungRef: neu.zuweisungRef, baustelle: neu.baustelle },
      details: { am: neu.am, startIso: neu.startIso, minuten: neu.minuten } });
    // 05.09.2026 — DÉCISION n°20 DE PROPRIETAIRE : cette cascade ne POSE plus le
    // point de note, elle le PROPOSE (`notation#puenktlichkeitBuchen` écrit
    // désormais un `notenVorschlag`, la note ne bouge qu'après un OK humain).
    // Rien ne change ici sauf DEUX CHAMPS : le chantier et le jour voyagent
    // avec la proposition, parce que celui qui la tranchera, trois jours plus
    // tard, doit lire de QUEL pointage il s'agit — un « −5, à décider » sans
    // chantier ni date ne se tranche pas, il se reporte. Best-effort inchangé :
    // une note muette n'annule pas un pointage déjà écrit.
    if (mitarbeiterId && p.stufe !== "zu_frueh" && p.stufe !== "andere_schicht" && p.stufe !== "unbekannt") {   // AUD-D07-G2-009 : trop tôt n'est pas « pünktlich +1 » ; AUD-D15-006 : un pointage d'un autre jour ne propose aucun Notenpunkt
      try {
        await notationRepository.puenktlichkeitBuchen({
          mitarbeiterId, minutenVerspaetung: p.minuten, refId: neu.id,
          baustelle: neu.baustelle, am: neu.am,
        });
      } catch (e) { console.warn("[antraege] puenktlichkeit", e); }
    }
    return neu;
  },

  // ============================================================
  //  04.09.2026 — LA DIGNITÉ : LE POINTAGE FAUX SE CORRIGE.
  //
  //  `checkinBuchen` horodate au serveur (« jamais antidaté »), calcule l'écart
  //  au début planifié et fait descendre ce retard dans la NOTE du Mitarbeiter
  //  (`notation#puenktlichkeitBuchen`). Tout cela est juste — tant que l'heure
  //  du clic est l'heure d'arrivée.
  //
  //  Elle ne l'est pas toujours : pas de réseau sur le chantier à 6 h et le
  //  clic part à 6 h 25 ; la Schicht a été décalée après coup ; l'homme a
  //  pointé de la voiture, garé devant, cinq minutes après être entré. Le
  //  pointage était GRAVÉ : aucune porte du dépôt ne le touchait, et le malus
  //  restait sur sa note pour un retard qui n'a pas eu lieu. Il n'avait aucun
  //  moyen de le faire corriger — la définition même d'une décision sans
  //  chemin de retour.
  //
  //  RÈGLE DU 04.09, appliquée mot pour mot : rôle habilité (`durchfuehrung` —
  //  le constat d'après la Schicht, celui qui commande la paie), MOTIF
  //  obligatoire, verrou du mois de paie, ligne de Verlauf avant/après avec
  //  l'auteur, et la cloche au MITARBEITER : c'est SA note qui bouge, il
  //  l'apprend. Rien n'est effacé — l'heure d'origine descend dans
  //  `korrekturen`, le pointage reste le sien.
  //
  //  L'ancien point de note est RETIRÉ (`puenktlichkeitStornieren`) et le
  //  nouveau posé : sans le retrait, les deux s'additionneraient et la
  //  correction PUNIRAIT au lieu de réparer (leçon R18/A6, le check-in doublé).
  // ============================================================
  async checkinKorrigieren({ checkinId, amNeu, grund, akteur, rolle, schreibRechte = null }) {
    if (!darfSchreiben("durchfuehrung", rolle, schreibRechte))
      throw new Error("Nur die Einsatzleitung korrigiert einen Check-in");
    if (!clean(grund))
      throw new Error("Eine Korrektur braucht einen Grund — bitte die Notiz ausfüllen");
    const neuIso = String(amNeu || "").trim();
    if (!neuIso || Number.isNaN(new Date(neuIso).getTime()))
      throw new Error("Neue Uhrzeit fehlt oder ist unlesbar");
    const S = norm(await sGet(SONSTIGE_KEY, null));
    const c = S.checkins.find((x) => x.id === checkinId);
    if (!c) throw new Error("Check-in nicht gefunden");
    // Le verrou du mois de PAIE, des DEUX côtés : on ne déplace pas une
    // présence hors d'un mois arrêté, et on ne la fait pas entrer dans un
    // autre mois arrêté. Le doute (mois illisible) ne fabrique pas un refus.
    //  16.10.2026 · BUGS-947 (S092-1) — LE MOIS DU VERROU EST LE MOIS BERLINOIS.
    //
    //  `c.am` et `neuIso` sont des horodatages UTC (`jetzt()`, et la valeur
    //  d'un `datetime-local` convertie). Les tronquer à sept caractères lit le
    //  mois DE GREENWICH : « 2026-08-31T22:30Z » est le 1er septembre à
    //  Berlin, et le verrou vérifiait août. Un septembre déjà arrêté se
    //  laissait donc corriger entre minuit et deux heures du matin du 1er —
    //  exactement les heures où l'on rattrape un pointage de la veille.
    //  `berlinTag` est l'autorité de la maison sur « quel jour était-ce à
    //  Berlin » ; un horodatage illisible rend « », et le doute ne fabrique
    //  toujours pas un refus.
    const monatVon = (iso) => (berlinTag(iso) || String(iso || "")).slice(0, 7);
    for (const monat of new Set([monatVon(c.am), monatVon(neuIso)])) {
      if (!/^\d{4}-\d{2}$/.test(monat)) continue;
      let zu;
      try { zu = await abschlussRepository.istGeschlossen(monat); }
      catch { zu = false; }
      if (zu) throw zuFehler(`Monat ${monat} ist abgeschlossen — zuerst den Monat wieder öffnen`);
    }
    const p = c.startIso ? puenktlichkeit(neuIso, c.startIso) : { minuten: 0, stufe: "unbekannt" };   // H1
    // Un no-op ne se journalise pas et ne sonne pas (doctrine `durchfuehrung`) :
    // la même heure re-signée n'est pas une décision.
    if (neuIso === c.am) return c;
    const jetztIso = jetzt();
    const korrektur = { amAlt: c.am, amNeu: neuIso, minutenAlt: c.minuten,
      minutenNeu: p.minuten, stufeAlt: c.stufe, stufeNeu: p.stufe,
      grund: clean(grund), akteur: akteur || null, rolle: rolle || null, ts: jetztIso };
    const neu = { ...c, am: neuIso, minuten: p.minuten, stufe: p.stufe,
      korrigiert: true, korrekturen: [...(c.korrekturen || []), korrektur],
      updatedAt: jetztIso };
    await sSet(SONSTIGE_KEY, { ...S,
      checkins: S.checkins.map((x) => (x.id === checkinId ? neu : x)) });
    // La NOTE suit le fait : l'ancien point tombe, le nouveau se pose. Le
    // module notation trace les deux mouvements de son côté (n°158).
    //
    // 05.09.2026 — DÉCISION n°20 : « l'ancien point » veut désormais dire LES
    // DEUX — le point posé (si la proposition avait été acceptée) ET la
    // proposition encore ouverte. `puenktlichkeitStornieren` retire les deux et
    // retire la cloche de celle qui n'était pas tranchée : sans cela,
    // l'Einsatzleitung se retrouverait à décider d'un retard qui n'a jamais eu
    // lieu. `punkteZurueck` ne compte que les points RENDUS À LA NOTE — donc
    // zéro quand rien n'avait encore été décidé, ce qui est la vérité.
    let punkteZurueck = 0;
    if (c.mitarbeiterId) {
      try {
        const r = await notationRepository.puenktlichkeitStornieren(checkinId);
        punkteZurueck = (r && r.punkte) || 0;
        if (p.stufe !== "andere_schicht" && p.stufe !== "zu_frueh" && p.stufe !== "unbekannt") await notationRepository.puenktlichkeitBuchen({   // AUD-D15-006 (+ AUD-D07-G2-009 à la correction)
          mitarbeiterId: c.mitarbeiterId, minutenVerspaetung: p.minuten, refId: checkinId,
          baustelle: c.baustelle, am: neuIso,
        });
      } catch (e) { console.warn("[antraege] puenktlichkeit", e); }
    }
    await spure({ aktion: "checkin_korrigiert", akteur: akteur || null, rolle: rolle || null,
      vorher: c.stufe, nachher: neu.stufe, grund: clean(grund),
      ref: { checkinId, zuweisungRef: c.zuweisungRef, baustelle: c.baustelle },
      details: { mitarbeiterId: c.mitarbeiterId, amAlt: c.am, amNeu: neuIso,
        minutenAlt: c.minuten, minutenNeu: p.minuten, punkteZurueck } });
    // C'est SA note : il apprend que le pointage a bougé, et pourquoi.
    if (c.mitarbeiterId)
      await melde({ an: "ma:" + c.mitarbeiterId, typ: "checkin_korrigiert", prioritaet: "wichtig",
        id: "checkin-korrektur:" + checkinId,
        titel: "Dein Check-in wurde korrigiert",
        text: `${c.baustelle || "Schicht"}: ${checkinWort(c.minuten, c.startIso ? c.stufe : "unbekannt")}`
          + ` → ${checkinWort(p.minuten, p.stufe)} — ${clean(grund)}.`,
        ziel: { tab: "antr" } });
    return neu;
  },

  /** 25.12.2026 — LE RETOUR D'UN ÉCHANGE DÉJÀ INSCRIT (« Rückgängig » du Zwilling, après « Genehmigen und Ersatz übernehmen »). Même ordre qu'à l'aller : le plan d'abord (`zuruecktragen`, de l'appelant ;
   *  il ne fait rien si la place est déjà revenue), le statut ensuite. Refusé : l'Antrag reste « umgesetzt ». La demande retourne « in Prüfung », comme chaque décision reprise ; les deux l'apprennent. */
  async tauschUmsetzungZuruecknehmen({ id, grund, akteur, rolle, zuruecktragen }) {
    const S = norm(await sGet(SONSTIGE_KEY, null)), a = S.antraege.find((x) => x.id === id);
    if (!a) throw new Error("Antrag nicht gefunden");
    if (!kannBearbeiten(rolle, a.typ)) throw new Error("nur die zuständige Stelle entscheidet über diesen Antrag");
    if (!clean(grund)) throw new Error("Eine Rücknahme braucht einen Grund — bitte die Notiz ausfüllen");
    if (a.typ !== "tausch" || a.status !== "umgesetzt") throw new Error("nur ein eingetragener Tausch wird zurückgenommen");
    if (typeof zuruecktragen !== "function") throw new Error("Der Plan ist von hier aus nicht erreichbar");
    await zuruecktragen(a);
    const Sn = norm(await sGet(SONSTIGE_KEY, null)), aktuell = Sn.antraege.find((x) => x.id === id) || a, am = jetzt();
    const neu = { ...aktuell, status: "pruefung", planGeschrieben: false, planGeschriebenAm: null, umgesetztVon: null, umgesetztAm: null, bearbeitungNotiz: clean(grund), bearbeitetVon: akteur || null,
      ruecknahmeGrund: clean(grund), ruecknahmeVon: akteur || null, ruecknahmeAm: am, updatedAt: am };
    await sSet(SONSTIGE_KEY, { ...Sn, antraege: Sn.antraege.map((x) => (x.id === id ? neu : x)) });
    await spure({ aktion: "tausch_zurueckgenommen", akteur: akteur || null, rolle: rolle || null, vorher: "umgesetzt", nachher: "pruefung", grund: clean(grund), ref: { antragId: id, typ: "tausch", name: a.name } });
    const wer = [a.mitarbeiterId, a.zielMitarbeiterId].filter(Boolean);
    await zieheGlockenZurueck(wer.map((maId) => `tausch-fertig:${id}:${maId}`));
    for (const maId of wer) await melde({ an: "ma:" + maId, typ: "tausch_umgesetzt", prioritaet: "wichtig", id: `tausch-zurueck:${id}:${maId}`, titel: "Schichttausch zurückgenommen: dein Plan ist wieder wie vorher", text: (a.schichtRef && a.schichtRef.label) || "", ziel: { tab: "plan" } });
    return neu;
  },
};

const _sonstigeAntraegeRepositoryRoh = {
  // 03.09.2026 — K-1724. La vue est le moment où ce magasin regarde le monde :
  // avant de rendre la liste, il ferme les demandes dont la Schicht n'a plus
  // lieu (voir `kv.schichtenAbgleichen`).
  // ON N'ENTRE PAS DANS LA FILE ICI. `uebersicht` est déclarée `nurLesen` :
  // elle est appelée AUSSI depuis l'intérieur d'écritures déjà sérialisées, et
  // y remettre un jeton de la même file rendrait la lecture suspendue derrière
  // l'écriture qui l'attend — mesuré : cinq bancs R18 en timeout à 20 s.
  // On appelle donc la porte brute, exactement comme `kv.uebersicht()` juste
  // en dessous. La demande fermée ne l'est jamais deux fois (l'abgleich ne
  // prend que les OUVERTES), donc une course ne peut pas doubler une cloche.
  // Il ne lève JAMAIS : une liste doit s'afficher même si le plan est muet.
  async uebersicht() {
    // R3.5 Lohn-Perf : rien fermé → la lecture de l'abgleich EST la vue (avant :
    // la même clé relue juste après, un aller-retour de plus à chaque ouverture).
    const gelesen = {};
    try { const zu = await kv.schichtenAbgleichen({ gelesen }); if (gelesen.S && !(zu && zu.length)) return kv.uebersicht(gelesen.S); }
    catch (e) { console.warn("[antraege] Schicht-Abgleich", e); }
    return kv.uebersicht();
  },
  async antragStellen(a) { return kv.antragStellen(a); },
  async antragBearbeiten(a) { return kv.antragBearbeiten(a); },
  async antragLoeschen(id, grund) { return kv.antragLoeschen(id, grund); },
  // 04.09.2026 (ronde 7) — la corbeille et la reprise de la parole du collègue.
  async antragWiederherstellen(a) { return kv.antragWiederherstellen(a); },
  async papierkorb() { return kv.papierkorb(); },
  async tauschKollegeAntwortZuruecknehmen(a) { return kv.tauschKollegeAntwortZuruecknehmen(a); },
  // 04.09.2026 — les deux portes de retour (Proprietaire : « une décision tranchée
  // reste révisable »). Sérialisées comme leurs voisines : une reprise et une
  // décision simultanées ne se chevauchent pas.
  async genehmigungZuruecknehmen(a) { return kv.genehmigungZuruecknehmen(a); },
  // 24.09.2026 — la troisième porte de retour de cette façade (même piège
  // que le 06.08 et le 11.08 cités ci-dessus : absente d'ici, elle
  // n'existerait pour aucun appelant, quel que soit ce que porte `kv`).
  async tauschZurueckziehen(a) { return kv.tauschZurueckziehen(a); },
  async abzugStornieren(a) { return kv.abzugStornieren(a); },
  async checkinBuchen(a) { return kv.checkinBuchen(a); },
  // 04.09.2026 — la correction d'un pointage (motif, rôle, mois clos, cloche).
  // Sérialisée comme le reste : une correction et un pointage lancés ensemble
  // ne se chevauchent pas.
  async checkinKorrigieren(a) { return kv.checkinKorrigieren(a); },
  // AUDIT 06.08 (JOSAN-P0-003) — cette ligne MANQUAIT. `kv.vorschussAbziehen`
  // existait, mais la délégation ne la reprenait pas : `seriellesRepository`
  // ne réexpose que les clés de CET objet, donc le bouton « am 15. abgezogen »
  // levait `is not a function` à chaque clic. La coupe du n°115 était
  // inapplicable — le Vorschuss restait « à déduire » tous les mois.
  /** @rueckweg abzugStornieren — la coupe du 15 se rend (n°115). */
  async vorschussAbziehen(a) { return kv.vorschussAbziehen(a); },
  // 11.08 — MÊME PIÈGE QUE CI-DESSUS, ÉVITÉ PARCE QU'IL EST ÉCRIT ICI.
  // Le banc du Schichttausch a levé `tauschKollegeAntwort is not a function`
  // avant que l'écran n'existe : la délégation doit nommer chaque geste.
  async tauschKollegeAntwort(a) { return kv.tauschKollegeAntwort(a); },
  // 03.09.2026 — LES DEUX PORTES DE CASCADE, nommées ici comme les autres
  // (même piège qu'au 06.08 : une méthode absente de cette délégation
  // n'existe pas pour l'appelant). Elles sont SÉRIALISÉES comme le reste :
  // un storno et une décision lancés ensemble ne se chevauchent pas.
  async schichtStorniert(a) { return kv.schichtStorniert(a); },
  // 03.09.2026 — K-1724 : le SENS INVERSE de `schichtStorniert`, pour les
  // annulations que personne n'a annoncées (le plan est écrit ailleurs).
  async schichtenAbgleichen(a) { return kv.schichtenAbgleichen(a); },
  async mitarbeiterEntfernt(maId, akteur) { return kv.mitarbeiterEntfernt(maId, akteur); },
  async tauschUmsetzungZuruecknehmen(a) { return kv.tauschUmsetzungZuruecknehmen(a); },
  // `tauschUmsetzen` reste la DERNIÈRE ligne de cette façade : le détecteur
  // de la clause ⑦ (n158-kein-akt-ohne-spur) coupe chaque corps à la méthode
  // suivante, la dernière avale la queue du fichier, et la dette connue du
  // module la nomme pour cette raison précise. Insérer après elle ferait
  // rougir ⑩ sans qu'un seul acte ait cessé de tracer.
  async tauschUmsetzen(a) { return kv.tauschUmsetzen(a); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const sonstigeAntraegeRepository = seriellesRepository(SONSTIGE_KEY, _sonstigeAntraegeRepositoryRoh, { nurLesen: ["uebersicht", "papierkorb"],
  // 17.09.2026 — domaine `antraege` (vue « antr »). TROIS PORTES RESTENT
  // DEHORS, et elles sont verifiees par le balayage : `mitarbeiterEntfernt`
  // (cascade de l'Austritt, verwaltung/repository.js), `schichtenAbgleichen`
  // et `schichtStorniert` (rapprochement du plan, joue par la maison).
  wache: torWache("antraege", {
    ohneWache: ["mitarbeiterEntfernt", "schichtenAbgleichen", "schichtStorniert"],
  }),
});

// ============================================================
//  Seed DÉMO — 1 Tausch (→ Einsatzleiter) + 1 Vorschuss (→ Lohn/GF), tous
//  deux « beantragt », plus des check-ins (un pünktlich, un verspätet) qui
//  ont déjà alimenté la note (voir seedeDemoNotation pour la Pünktlichkeit).
// ============================================================
export function seedeDemoSonstigeAntraege(mitarbeiter = [], week = null) {
  // P067-6 (11.11.2026) : le contenu vit dans demoSonstige.js, que demoData lit aussi (monde de banc).
  const { antraege, checkins } = demoSonstigeAntraege(mitarbeiter, week, jetzt());
  sSet(SONSTIGE_KEY, { antraege, checkins });
  try { queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] }); } catch { /* hors React */ }
}

/** P095-Q1 (11.11.2026) — lit les anciens Tausch/Vorschuss de state:antraege pour ce profil. N'écrit RIEN ;
 *  une lecture ratée ou une clef illisible rend une liste vide (la section reste simplement absente). */
export async function altTauschVorschussLesen(drole) {
  try { return altTauschVorschuss(await sGet("state:antraege", []), drole); }
  catch { return []; }
}
