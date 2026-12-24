// ============================================================
//  M3 · 27.11.2026 — LE TANKBELEG DÉPOSÉ AU NOM DU MITARBEITER (« stellvertretend »).
//  Le Kraftstoff-Manager reçoit le ticket par WhatsApp, E-Mail, papier… et le range sur la
//  transaction du Mitarbeiter, sous une documentation stricte (protocole serveur EN AJOUT SEUL,
//  migration 20261127140000_kraftstoff_beleg_stellvertretend.sql).
//  Interrupteur read_from["kraftstoff:beleg_stellvertretend"] = "an" ; absent/autre : AUS,
//  aucun bouton, aucune marque nouvelle, la porte serveur refuse — l'app d'aujourd'hui.
//  Fiche : docs/schalter/kraftstoff-beleg-stellvertretend.md
//
//  Ordre d'un dépôt : ① fichier au magasin (file:<id>, sha256 posé par saveFile) ;
//  ② porte serveur `kraftstoff_beleg_stellvertretend_protokollieren` (droit, auto-validation,
//  canal, motif, taille + sha256 recalculés, plausibilité) → ligne de protocole ;
//  ③ écriture KV de state:fuelreq avec la marque `stellvertretend.protokollId` — la garde
//  serveur refuse une marque sans ligne de protocole, et une marque qui s'efface.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { prepFile, saveFile } from "../../lib/files.js";
import { sha256VonDatenUrl } from "../../lib/dokument/empreinte.js";
import { logEreignis } from "../../lib/verlauf.js";
import { euro, zahlAusDe } from "../../lib/format.js";   // n91 (M3 ek9d, 29.11) : aucun euro composé à la main
import { berlinTag, heuteIso } from "../../lib/dates.js";   // B3 (M3 t39p/b3cl, 29.11) : les jours se comptent à Berlin, comme la porte 901700
import { belegTeilannahmeAn } from "./belegTeilannahme.js";   // M3 28.11 : « ersetzen » au montant du non-couvert (clé kraftstoff:beleg_teilannahme_1128, AUS = rien ne change)

export const BELEG_STELLVERTRETEND_SCHALTER = "kraftstoff:beleg_stellvertretend";
export function belegStellvertretendAn() { try { return schalterAn(BELEG_STELLVERTRETEND_SCHALTER) === true; } catch { return false; } }

export const EINGANG = Object.freeze([
  ["whatsapp", "WhatsApp"], ["email", "E-Mail"], ["papier", "Papier"], ["sonstiges", "Sonstiges"],
]);
export const EINGANG_LABEL = Object.fromEntries(EINGANG);
export const BEGRUENDUNG_MIN = 10;
export const DATUM_TOLERANZ_TAGE = 3;
/** Les mêmes types que le dépôt du Mitarbeiter (« Foto oder PDF »). La taille : celle de prepFile. */
export const ERLAUBT = ["image/", "application/pdf"];
const ROLLE_LABEL = { kraftstoff: "Kraftstoff-Manager", master: "Administrator", chefin: "Geschäftsführung", administrator: "Administrator", geschaeftsfuehrung: "Geschäftsführung" };

const tag = (x) => { const s = String(x || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null; };
/** B3 (29.11) — le JOUR DE BERLIN d'un instant (createdAt), comme la porte serveur 901700 :
 *  `(x::timestamptz at time zone 'Europe/Berlin')::date`. Un jour seul (« 2026-11-20 ») reste ce jour ; un instant
 *  sans fuseau se lit en UTC, comme la session du serveur ; illisible : null. Hier : les 10 premiers caractères
 *  (le jour UTC), la veille entre 00:00 et 01:00 à Berlin (02:00 l'été). */
const instantTag = (x) => {
  const s = String(x || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return null;
  const b = berlinTag(/(Z|[+-]\d{2}(:?\d{2})?)$/i.test(s) ? s : s + "Z");
  return /^\d{4}-\d{2}-\d{2}$/.test(b) ? b : null;
};
const tageZwischen = (a, b) => Math.round(Math.abs(Date.parse(a + "T00:00:00Z") - Date.parse(b + "T00:00:00Z")) / 86400000);
const zahl = (x) => (x == null || x === "" || !Number.isFinite(+x) ? null : +x);

/** 27.11.2026 (fausse dette) — LE MONTANT DU BELEG, OBLIGATOIRE pour « hochladen » et « ersetzen ».
 *  Sans lui, belegEinreichen recevait 0 et la règle existante (Beleg < montant versé → tankbeleg_differenz)
 *  inscrivait TOUTE l'avance comme dette du Mitarbeiter. Rend un nombre > 0 (virgule ou point décimal),
 *  sinon null — jamais 0, jamais NaN. La règle de paie ne change pas. Pure. */
export const BETRAG_PFLICHT_TEXT = "Betrag laut Beleg ist Pflicht";
export function betragZahl(x) {
  if (typeof x === "number") return Number.isFinite(x) && x > 0 ? x : null;
  const n = zahlAusDe(x);   // P1 23.12 : « 1.250 » se lisait 1,25, « 1.250,50 » était refusé
  return n != null && n > 0 ? n : null;
}

/** La plausibilité montrée AVANT de confirmer — mêmes règles que la porte serveur
 *  (même Mitarbeiter, date ±3 jours, montant ±max(1 €, 10 %), litres ±max(1 l, 5 %)). Pure.
 *  Le jour de la transaction est le même que celui du serveur (901700) : Anfrage.datum tel quel, sinon le jour de
 *  BERLIN de transaktion.createdAt, puis de anfrage.createdAt — l'écran demande le motif exactement quand la porte l'exige. */
export function plausibilitaet({ anfrage = null, transaktion = null, maId = null, belegDatum = null, belegBetrag = null, liter = null } = {}) {
  const pruefungen = [];
  const eigner = (transaktion && transaktion.maId) || (anfrage && anfrage.maId) || null;
  pruefungen.push({ regel: "mitarbeiter", ok: !maId || !eigner || maId === eigner, text: "Gleicher Mitarbeiter wie die Transaktion" });
  const txTag = tag(anfrage && anfrage.datum) || instantTag(transaktion && transaktion.createdAt) || instantTag(anfrage && anfrage.createdAt);
  const bTag = tag(belegDatum);
  if (bTag && txTag) {
    const d = tageZwischen(bTag, txTag);
    pruefungen.push({ regel: "datum", ok: d <= DATUM_TOLERANZ_TAGE, text: `Datum ±${DATUM_TOLERANZ_TAGE} Tage (Abstand ${d} Tag${d === 1 ? "" : "e"})` });
  } else pruefungen.push({ regel: "datum", ok: null, text: "Datum nicht bekannt — nicht geprüft" });
  const txBetrag = zahl(anfrage && anfrage.betragFreigegeben) ?? zahl(transaktion && transaktion.betrag);
  const bBetrag = betragZahl(belegBetrag);
  if (bBetrag != null && txBetrag != null && txBetrag > 0)
    pruefungen.push({ regel: "betrag", ok: Math.abs(bBetrag - txBetrag) <= Math.max(1, txBetrag * 0.1), text: `Betrag passt zur Transaktion (${euro(txBetrag)})` });
  else pruefungen.push({ regel: "betrag", ok: null, text: "Betrag nicht bekannt — nicht geprüft" });
  const aLiter = zahl(anfrage && (anfrage.liter ?? (anfrage.nachtraeglich && anfrage.nachtraeglich.liter)));
  const bLiter = betragZahl(liter);   // P1 23.12 : « 45,5 » passait pour « nicht bekannt »
  if (bLiter != null && aLiter != null && aLiter > 0)
    pruefungen.push({ regel: "liter", ok: Math.abs(bLiter - aLiter) <= Math.max(1, aLiter * 0.05), text: `Liter passen (${aLiter} l)` });
  else pruefungen.push({ regel: "liter", ok: null, text: "Liter nicht bekannt — nicht geprüft" });
  return { pruefungen, abweichung: pruefungen.some((p) => p.ok === false) };
}

/** Les champs obligatoires du dialogue. Rend la liste des fautes (vide = on peut confirmer). Pure. */
export function formularFehler(f = {}, { plausi = null, ersetzen = false } = {}) {
  const fehler = [];
  if (!f.datei) fehler.push({ feld: "datei", text: "Datei (Foto oder PDF) ist Pflicht" });
  if (!f.maId) fehler.push({ feld: "maId", text: "Mitarbeiter ist Pflicht" });
  if (!f.transaktionId) fehler.push({ feld: "transaktionId", text: "Transaktion ist Pflicht" });
  if (betragZahl(f.belegBetrag) == null) fehler.push({ feld: "belegBetrag", text: BETRAG_PFLICHT_TEXT });
  if (!EINGANG_LABEL[f.eingang]) fehler.push({ feld: "eingang", text: "„Eingang über“ ist Pflicht" });
  if (String(f.begruendung || "").trim().length < BEGRUENDUNG_MIN) fehler.push({ feld: "begruendung", text: `Begründung ist Pflicht (mindestens ${BEGRUENDUNG_MIN} Zeichen)` });
  if (f.eingangAm && (!tag(f.eingangAm) || f.eingangAm > heuteIso())) fehler.push({ feld: "eingangAm", text: "Eingangsdatum liegt in der Zukunft" });
  if (plausi && plausi.abweichung) {
    if (!f.abweichungBestaetigt) fehler.push({ feld: "abweichungBestaetigt", text: "„Abweichung bestätigt“ ankreuzen" });
    if (String(f.abweichungGrund || "").trim().length < BEGRUENDUNG_MIN) fehler.push({ feld: "abweichungGrund", text: `Grund der Abweichung ist Pflicht (mindestens ${BEGRUENDUNG_MIN} Zeichen)` });
  }
  if (ersetzen && String(f.begruendung || "").trim().length >= BEGRUENDUNG_MIN && !f.ersetzenBestaetigt) fehler.push({ feld: "ersetzenBestaetigt", text: "„ersetzen“ bestätigen — die alte Datei bleibt erhalten" });
  return fehler;
}

/** Le texte de la marque, partout où le Beleg apparaît. */
export function markeText(stv) {
  if (!stv || typeof stv !== "object") return null;
  const rolle = ROLLE_LABEL[stv.rolle] || stv.rolle || "Büro";
  const am = stv.am ? new Date(stv.am).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
  if (stv.abgelehnt) return `Früherer Beleg im Auftrag hochgeladen (${rolle}, über ${EINGANG_LABEL[stv.eingang] || "—"}, am ${am}) — abgelehnt`;   // M3 28.11 : la marque d'un Beleg REFUSÉ (kraftstoff:beleg_ablehnen) — n'existe qu'après un refus
  return `Hochgeladen durch ${rolle} im Auftrag, über ${EINGANG_LABEL[stv.eingang] || "—"}, am ${am}`;
}

/** Filtre de la liste de contrôle (direction). Pure. */
export function kontrolleFiltern(zeilen = [], { akteur = "", von = "", bis = "", mitarbeiter = "", abweichung = "" } = {}) {
  return (zeilen || []).filter((z) => (!akteur || z.akteur === akteur)
    && (!mitarbeiter || z.mitarbeiter_id === mitarbeiter)
    && (!von || (instantTag(z.am) || "") >= von)   // M3 t42p (29.11) : le JOUR DE BERLIN de `am` (hier : le jour UTC, la veille entre minuit et 1 h/2 h)
    && (!bis || (instantTag(z.am) || "~") <= bis)   // un `am` illisible ne passe ni « von » ni « bis » (hier : « null » passait « von »)
    && (abweichung === "" || String(!!z.abweichung) === abweichung));
}

async function sb() { return (await import("../../supabase.js")).supabase; }

async function protokollieren(p) {
  const supabase = await sb();
  const { data, error } = await supabase.rpc("kraftstoff_beleg_stellvertretend_protokollieren", p);
  if (error) throw new Error(error.message || "Protokoll abgelehnt");
  return data;
}

/** Les lignes du protocole (lecture RLS : Kraftstoff-Manager, direction, le Mitarbeiter pour les siennes). */
export async function protokollLesen({ transaktionId = null } = {}) {
  const supabase = await sb();
  let qy = supabase.from("kraftstoff_beleg_stellvertretend").select("*").order("am", { ascending: false }).limit(500);
  if (transaktionId) qy = qy.eq("transaktion_id", transaktionId);
  const { data, error } = await qy;
  if (error) throw new Error(error.message);
  return data || [];
}

const dateiBytes = (data) => { const i = String(data || "").indexOf(";base64,"); if (i < 0) return 0; const b = data.slice(i + 8).replace(/\s/g, ""); return Math.floor(b.length * 3 / 4) - (b.endsWith("==") ? 2 : b.endsWith("=") ? 1 : 0); };

/** LE GESTE. `aktion` : "hochladen" (transaction sans Beleg), "ersetzen" (Beleg eingereicht : le nouveau fichier
 *  prend la place, l'ancien reste dans `ersetzteDateien`), "entfernen" (archiver, avec motif). `repo` = kraftstoffRepository. */
export async function belegStellvertretend({ repo, aktion = "hochladen", file = null, transaktion, maId,
  eingang, begruendung, eingangAm = null, belegDatum = null, belegBetrag = null, liter = null, abweichungGrund = null, akteurName = "", versuch = null }) {
  if (!belegStellvertretendAn()) throw new Error("Stellvertretendes Hochladen ist nicht eingeschaltet");
  // AVANT toute écriture (fichier, protocole, state:fuelreq) : sans montant > 0, pas de dépôt — sinon fausse dette.
  const betrag = aktion === "entfernen" ? null : betragZahl(belegBetrag);
  if (aktion !== "entfernen" && betrag == null) throw new Error(BETRAG_PFLICHT_TEXT); if (begruendungZuKurz(begruendung)) throw new Error(BEGRUENDUNG_PFLICHT_TEXT);   // M3 c2 (29.11) ② : la Begründung jugée AVANT tout appel (repo, saveFile, protokollieren), borne de 901700 l.87 (hier : seul le serveur la jugeait, après le dépôt du fichier)
  if (!repo) repo = (await import("./repository.js")).kraftstoffRepository;
  const transaktionId = transaktion && transaktion.id;
  // M3 28.11 (kraftstoff:beleg_teilannahme_1128) : le compte bougera — garde de paie et mois clos AVANT toute écriture
  const teilannahme = aktion === "ersetzen" && belegTeilannahmeAn();
  if (teilannahme) await (await import("./repository.js")).ersetzenVorpruefen(transaktionId); else await schreibVorpruefen({ aktion, transaktionId });   // M3 c2 (29.11) ① : ce qui ferait échouer l'écriture du magasin, jugé AVANT le fichier et le protocole (hier : la ligne de protocole restait sans écriture)
  let dateiId = null, datei = null, sha256 = null, groesse = null;
  if (aktion !== "entfernen") {
    datei = await prepFile(file, 1600, { erlaubt: ERLAUBT });   // mêmes types et même borne que le dépôt du Mitarbeiter
    sha256 = await sha256VonDatenUrl(datei.data);
    if (!sha256) throw new Error("SHA-256 nicht berechenbar — Browser ohne WebCrypto");
    groesse = dateiBytes(datei.data);
    dateiId = "ksv-" + sha256.slice(0, 16) + "-" + Date.now().toString(36);
    // AUDIT 08.12 (G12) : `versuch` (un objet gardé par le dialogue, useRef) se souvient du fichier et de la
    // ligne de protocole d'un essai tombé APRÈS eux : l'essai suivant, pour la même pièce et les mêmes
    // données, les reprend — plus de seconde ligne de protocole ni de second fichier, et le même
    // clientRequestId (« ksv:<protocole> ») rend l'écriture du magasin idempotente.
    if (versuch && versuch.sha256 === sha256 && versuch.signatur === versuchSignatur({ aktion, transaktionId, betrag, eingang, begruendung, eingangAm, belegDatum, liter, abweichungGrund }) && versuch.dateiId) dateiId = versuch.dateiId;
    if (aktion === "hochladen") await einreichVorpruefen({ repo, transaktionId, maId, dateiId, sha256, belegBetrag: betrag }); await saveFile(dateiId, datei);   // M9 (30.11) : le mois clos (monatsTor) et le doublon (doppelTor) de belegEinreichen jugés AVANT le fichier et le protocole (hier : jugés après, 1 fichier + 1 ligne de protocole orphelins)
  }
  const signatur = versuchSignatur({ aktion, transaktionId, betrag, eingang, begruendung, eingangAm, belegDatum, liter, abweichungGrund });
  const wieder = versuch && versuch.prot && versuch.signatur === signatur && versuch.sha256 === sha256 ? versuch.prot : null;
  const prot = wieder || await protokollieren({
    p_aktion: aktion, p_transaktion_id: transaktionId, p_datei_id: dateiId, p_datei_name: datei ? datei.name : null,
    p_datei_groesse: groesse, p_sha256: sha256, p_eingang: eingang, p_begruendung: begruendung, p_eingang_am: eingangAm || null,
    p_beleg_datum: belegDatum || null, p_beleg_betrag: betrag, p_liter: betragZahl(liter),
    p_abweichung_grund: abweichungGrund || null,
  });
  if (versuch && typeof versuch === "object") Object.assign(versuch, { signatur, sha256, dateiId, prot });   // G12 : un essai tombé après ce point sera repris tel quel
  const marke = { protokollId: prot.id, am: prot.am, rolle: prot.rolle || null, eingang, begruendung: String(begruendung).trim(),
    eingangAm: eingangAm || null, abweichung: !!prot.abweichung, abweichungGrund: prot.abweichung ? String(abweichungGrund || "").trim() : null,
    akteur: akteurName || null };
  if (aktion === "hochladen") {
    await repo.belegEinreichen({ maId: prot.mitarbeiterId || maId, transaktionId, dateiId, belegBetrag: betrag,
      clientRequestId: "ksv:" + prot.id, nurEigene: false, stellvertretend: marke });
  } else if (teilannahme) {   // le montant saisi devient celui du Beleg ; l'écart se calcule sur le non-couvert (belegTeilannahme.js)
    await (await import("./repository.js")).ersetzenMitBetrag({ transaktionId, dateiId, sha256, marke, betrag,
      archivEintrag: { am: prot.am, grund: String(begruendung).trim(), protokollId: prot.id, aktion } });
  } else {   // B4 (29.11) : par la porte kraftstoffStellvertretend du magasin (torWache « kraftstoff », comme le « hochladen ») — calcul : stellvertretendAnwenden.js
    await (await import("./repository.js")).kraftstoffStellvertretend.belegStellvertretendAnwenden({ aktion, transaktionId, anfrageId: transaktion && transaktion.anfrageId, dateiId, sha256, marke,
      protokoll: { id: prot.id, am: prot.am, grund: String(begruendung).trim() }, mitarbeiter: prot.mitarbeiterId || maId });
  }
  if (aktion === "hochladen" || teilannahme) try {   // n°158 (30.11) : « ersetzen » sans Teilannahme et « entfernen » se tracent dans la porte
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_stellvertretend_" + aktion, ref: transaktionId,
      grund: String(begruendung).trim(), details: { protokoll: prot.id, mitarbeiter: prot.mitarbeiterId || maId, eingang, datei: dateiId, sha256, abweichung: !!prot.abweichung } });
  } catch { /* le protocole serveur fait foi */ }
  if (versuch && typeof versuch === "object") for (const k of Object.keys(versuch)) delete versuch[k];   // G12 : réussi — le prochain dépôt repart à neuf
  return { protokoll: prot, dateiId, marke };
}
/** AUDIT 08.12 (G12) : ce qui fait « le même essai » (hors fichier, comparé par SHA-256). */
function versuchSignatur(x) { return JSON.stringify([x.aktion, x.transaktionId, x.betrag, x.eingang, String(x.begruendung || "").trim(), x.eingangAm || null, x.belegDatum || null, x.liter === "" ? null : (x.liter ?? null), x.abweichungGrund || null]); }
export { instantTag };   // M3 c3ox (29.11) : le jour de Berlin réutilisé par BelegStellvertretend.jsx (l.81) et KraftstoffDossier.jsx (l.46)

// ============================================================
//  M3 c2 (29.11.2026) — LE GESTE JUGE AVANT D'APPELER. En fin de fichier pour ne décaler aucune ligne citée.
//  ② La Begründung : exactement la borne de la porte 901700 (l.87-89) — `char_length(btrim(coalesce(p, ''))) < 10`.
//     `btrim` sans second argument n'ôte que les ESPACES (pas les tabulations ni les retours) et `char_length` compte
//     les caractères (points de code), pas les unités UTF-16 : le client ne refuse rien que le serveur accepte.
//  ① L'écriture du magasin qui SUIT le protocole serveur échoue de façon prévisible dans ces cas — on les juge avant
//     le fichier et le protocole, avec le texte que la porte du magasin aurait levé :
//     · la garde torWache « kraftstoff » de la porte (belegEinreichen / belegStellvertretendAnwenden) refuse le profil ;
//     · « hochladen » (belegEinreichen) : la transaction absente de la vue du client ; un Beleg déjà là, statut ≠ « fehlt » ;
//     · « ersetzen » / « entfernen » (stellvertretendAnwenden) : aucun Beleg pour la transaction dans la vue du client.
//     « ersetzen » au montant du non-couvert (Teilannahme) a déjà son ersetzenVorpruefen ; sa porte n'a pas de torWache.
//     Ce qui reste imprévisible (collision concurrente, échec de l'écriture elle-même) : constat séparé, aucun correctif ici.
// ============================================================
export const BEGRUENDUNG_PFLICHT_TEXT = `Begründung ist Pflicht (mindestens ${BEGRUENDUNG_MIN} Zeichen)`;
export function begruendungZuKurz(x) { return [...String(x == null ? "" : x).replace(/^ +| +$/g, "")].length < BEGRUENDUNG_MIN; }
async function schreibVorpruefen({ aktion, transaktionId }) {
  const fehler = torWache("kraftstoff")(aktion === "hochladen" ? "belegEinreichen" : "belegStellvertretendAnwenden");
  if (fehler) throw new Error(fehler);
  const S = await (await import("./repository.js")).fuelreqSicht();   // la vue du client, en lecture seule (le geste n'importe aucune écriture KV)
  const alt = S.belege.find((b) => b && b.transaktionId === transaktionId);
  if (aktion === "hochladen") {
    if (!S.transaktionen.some((t) => t && t.id === transaktionId)) throw new Error("Transaktion nicht gefunden");
    if (alt && alt.status !== "fehlt") throw new Error("Tankbeleg bereits eingereicht");
  } else if (!alt) throw new Error("Kein Tankbeleg zu dieser Transaktion");;
}
import { torWache } from "../../lib/torwache.js";   // M3 c2 (29.11) ① : la même garde que la porte du magasin

// ============================================================
//  M9 (30.11.2026) — « HOCHLADEN » : CE QUE belegEinreichen REFUSERAIT APRÈS LE PROTOCOLE, JUGÉ AVANT LE FICHIER.
//  En fin de fichier pour ne décaler aucune ligne citée. Hier, l'ordre était saveFile → protokollieren → belegEinreichen,
//  et deux portes de belegEinreichen (repository.js l.719-720) ne jugeaient qu'APRÈS : un dépôt sur un mois clos ou d'une
//  photo déjà envoyée laissait un fichier et une ligne de protocole serveur (ajout seul) sans Beleg.
//  einreichVorpruefen rejoue, dans le MÊME ordre et avec les MÊMES règles, la partie de belegEinreichen qui précède
//  l'écriture (sha256 déjà calculé, dateiId déjà frappé, rien d'écrit) :
//   · la transaction, le Beleg d'avant (l.706, l.708) — les mêmes accès, donc la même levée sur un « null » de liste ;
//   · monatsTor (l.719) : le mois de paie de l'Anfrage (Schicht, sinon dépôt), au jour de Berlin pour un instant — PAS
//     « aujourd'hui » ; clos = abschlussRepository.istGeschlossen, la même lecture (P27 fail-closed compris). Le
//     serveur n'a AUCUNE garde de mois sur state:fuelreq.belege (seulement lohnabzuege, trg_17) : la porte qui refuse
//     est celle du magasin, et c'est elle qu'on reproduit, ni plus stricte ni plus large ;
//   · doppelTor (l.720) : einreichDoppel contre les Belege de la vue, puis la libération du Leitstand de CET envoi ;
//     refusé → la porte elle-même (repo.doppelVersuchVorab) trace le refus comme hier (doppelVersuche, cloche) et rend
//     SON erreur ; si elle laisse passer (l'état a changé), on passe ;
//   · les deux parcours de liste qui précèdent l'écriture du magasin (filter des Belege, map des Anfragen), mêmes accès.
//  monatAus, monatDerAnfrage et belegWer sont la copie EXACTE de repository.js (privés là-bas) ; le banc
//  stellvertretend-lohn-vorpruefung-pglite compare les textes et les verdicts.
// ============================================================
function monatAus(roh) {
  const s = String(roh || "");
  if (/^\d{4}-\d{2}-\d{2}[T ]/.test(s)) {
    const tag = berlinTag(s);
    if (tag) return tag.slice(0, 7);
  }
  if (/^\d{4}-\d{2}/.test(s)) return s.slice(0, 7);
  const m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?!\d)/);
  if (!m) return "";
  const monat = +m[2];
  if (!(monat >= 1 && monat <= 12)) return "";
  const jahr = m[3].length === 2 ? 2000 + +m[3] : +m[3];
  return `${jahr}-${String(monat).padStart(2, "0")}`;
}
function monatDerAnfrage(a) {
  return monatAus(a && a.schichtInfo && a.schichtInfo.datum) || monatAus(anfrageZeitpunkt(a)) || monatAus(a && a.createdAt);
}
function belegWer(S, b) {
  if (!b) return "";
  if (clean(b.erfasstVon)) return clean(b.erfasstVon);
  const tx = b.transaktionId ? S.transaktionen.find((t) => t.id === b.transaktionId) : null;
  const a = tx ? S.anfragen.find((x) => x.id === tx.anfrageId) : null;
  return clean(a && a.name);
}
/** monatsTor de repository.js (l.349), sans `ausweg` (belegEinreichen n'en passe pas) : même borne, même doute, même texte. */
async function monatsTorVorab(monat) {
  if (!/^\d{4}-\d{2}$/.test(String(monat || ""))) return; // date inconnue : pas un interdit
  let zu;
  try { zu = await (await import("../abschluss/repository.js")).abschlussRepository.istGeschlossen(monat); }
  catch { return; } // magasin illisible : on ne fabrique pas un refus
  if (zu) throw zuFehler(`Monat ${monat} ist abgeschlossen — zuerst den Monat wieder öffnen`);
}
export async function einreichVorpruefen({ repo = null, transaktionId, maId = null, dateiId, sha256, belegBetrag = null }) {
  const S = await (await import("./repository.js")).fuelreqSicht();
  const tx = S.transaktionen.find((t) => t.id === transaktionId);
  if (!tx) throw new Error("Transaktion nicht gefunden");
  const alt = S.belege.find((b) => b.transaktionId === transaktionId);
  if (alt && alt.status !== "fehlt") throw new Error("Tankbeleg bereits eingereicht");
  const aBeleg = S.anfragen.find((x) => x.id === tx.anfrageId) || null;
  await monatsTorVorab(aBeleg ? monatDerAnfrage(aBeleg) : monatAus(tx.createdAt));
  const dateienSha256 = sha256 ? [String(sha256).toLowerCase()] : [];
  const kandidat = { id: alt ? alt.id : null, dateiId, dateien: [dateiId], dateienSha256, ocrTickets: [], kmStand: null, belegBetrag, createdAt: new Date().toISOString() };
  const befund = einreichDoppel(kandidat, S.belege);
  if (befund) {
    const gegen = befund.andere;
    const schluessel = clean(transaktionId) ? "tx:" + clean(transaktionId) : (dateienSha256[0] ? "sha:" + dateienSha256[0] : "datei:" + clean(dateiId));
    const frei = (Array.isArray(S.doppelFreigaben) ? S.doppelFreigaben : []).find((f) => f && !f.verbrauchtVon && f.schluessel === schluessel && f.gegenBelegId === gegen.id);
    if (!frei) {
      const eigner = tx.maId || (aBeleg && aBeleg.maId) || maId || null;   // le Mitarbeiter que la porte serveur rendra (mitarbeiterId) et que belegEinreichen reçoit
      if (repo && typeof repo.doppelVersuchVorab === "function") { const e = await repo.doppelVersuchVorab({ transaktionId, maId: eigner, kandidat }); if (e) throw e; }
      else { const e = new Error(doppelSperrText(befund, { wer: belegWer(S, gegen), am: gegen.createdAt })); e.code = "DOPPELBELEG"; e.rang = befund.rang; e.gegenBelegId = gegen.id; throw e; }
    }
  }
  S.belege.filter((b) => b.transaktionId !== transaktionId); S.anfragen.map((a) => a.id === tx.anfrageId);   // les parcours de belegEinreichen avant son écriture : un « null » de liste y lève, ici aussi
}
import { clean } from "../../lib/format.js"; import { anfrageZeitpunkt } from "./logic.js"; import { einreichDoppel, doppelSperrText } from "./doppelbeleg.js";   // M9 (30.11) : einreichVorpruefen
