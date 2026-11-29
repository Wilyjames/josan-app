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
import { schalterAn } from "../../data/backendFlag.js";
import { sGet, sSet, sSeriell } from "../../lib/storage.js";
import { prepFile, saveFile } from "../../lib/files.js";
import { sha256VonDatenUrl } from "../../lib/dokument/empreinte.js";
import { logEreignis } from "../../lib/verlauf.js";
import { euro } from "../../lib/format.js";   // n91 (M3 ek9d, 29.11) : aucun euro composé à la main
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
  const s = String(x == null ? "" : x).trim().replace(/\s/g, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const n = +s;
  return Number.isFinite(n) && n > 0 ? n : null;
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
  const bLiter = zahl(liter);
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
  const am = stv.am ? new Date(stv.am).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
  if (stv.abgelehnt) return `Früherer Beleg im Auftrag hochgeladen (${rolle}, über ${EINGANG_LABEL[stv.eingang] || "—"}, am ${am}) — abgelehnt`;   // M3 28.11 : la marque d'un Beleg REFUSÉ (kraftstoff:beleg_ablehnen) — n'existe qu'après un refus
  return `Hochgeladen durch ${rolle} im Auftrag, über ${EINGANG_LABEL[stv.eingang] || "—"}, am ${am}`;
}

/** Filtre de la liste de contrôle (direction). Pure. */
export function kontrolleFiltern(zeilen = [], { akteur = "", von = "", bis = "", mitarbeiter = "", abweichung = "" } = {}) {
  return (zeilen || []).filter((z) => (!akteur || z.akteur === akteur)
    && (!mitarbeiter || z.mitarbeiter_id === mitarbeiter)
    && (!von || String(z.am).slice(0, 10) >= von)
    && (!bis || String(z.am).slice(0, 10) <= bis)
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
  eingang, begruendung, eingangAm = null, belegDatum = null, belegBetrag = null, liter = null, abweichungGrund = null, akteurName = "" }) {
  if (!belegStellvertretendAn()) throw new Error("Stellvertretendes Hochladen ist nicht eingeschaltet");
  // AVANT toute écriture (fichier, protocole, state:fuelreq) : sans montant > 0, pas de dépôt — sinon fausse dette.
  const betrag = aktion === "entfernen" ? null : betragZahl(belegBetrag);
  if (aktion !== "entfernen" && betrag == null) throw new Error(BETRAG_PFLICHT_TEXT);
  if (!repo) repo = (await import("./repository.js")).kraftstoffRepository;
  const transaktionId = transaktion && transaktion.id;
  // M3 28.11 (kraftstoff:beleg_teilannahme_1128) : le compte bougera — garde de paie et mois clos AVANT toute écriture
  const teilannahme = aktion === "ersetzen" && belegTeilannahmeAn();
  if (teilannahme) await (await import("./repository.js")).ersetzenVorpruefen(transaktionId);
  let dateiId = null, datei = null, sha256 = null, groesse = null;
  if (aktion !== "entfernen") {
    datei = await prepFile(file, 1600, { erlaubt: ERLAUBT });   // mêmes types et même borne que le dépôt du Mitarbeiter
    sha256 = await sha256VonDatenUrl(datei.data);
    if (!sha256) throw new Error("SHA-256 nicht berechenbar — Browser ohne WebCrypto");
    groesse = dateiBytes(datei.data);
    dateiId = "ksv-" + sha256.slice(0, 16) + "-" + Date.now().toString(36);
    await saveFile(dateiId, datei);
  }
  const prot = await protokollieren({
    p_aktion: aktion, p_transaktion_id: transaktionId, p_datei_id: dateiId, p_datei_name: datei ? datei.name : null,
    p_datei_groesse: groesse, p_sha256: sha256, p_eingang: eingang, p_begruendung: begruendung, p_eingang_am: eingangAm || null,
    p_beleg_datum: belegDatum || null, p_beleg_betrag: betrag, p_liter: liter === "" ? null : liter,
    p_abweichung_grund: abweichungGrund || null,
  });
  const marke = { protokollId: prot.id, am: prot.am, rolle: prot.rolle || null, eingang, begruendung: String(begruendung).trim(),
    eingangAm: eingangAm || null, abweichung: !!prot.abweichung, abweichungGrund: prot.abweichung ? String(abweichungGrund || "").trim() : null,
    akteur: akteurName || null };
  if (aktion === "hochladen") {
    await repo.belegEinreichen({ maId: prot.mitarbeiterId || maId, transaktionId, dateiId, belegBetrag: betrag,
      clientRequestId: "ksv:" + prot.id, nurEigene: false, stellvertretend: marke });
  } else if (teilannahme) {   // le montant saisi devient celui du Beleg ; l'écart se calcule sur le non-couvert (belegTeilannahme.js)
    await (await import("./repository.js")).ersetzenMitBetrag({ transaktionId, dateiId, sha256, marke, betrag,
      archivEintrag: { am: prot.am, grund: String(begruendung).trim(), protokollId: prot.id, aktion } });
  } else {
    await sSeriell("state:fuelreq", async () => {
      const S = (await sGet("state:fuelreq", null)) || {};
      const belege = Array.isArray(S.belege) ? S.belege : [];
      const alt = belege.find((b) => b && b.transaktionId === transaktionId);
      if (!alt) throw new Error("Kein Tankbeleg zu dieser Transaktion");
      const altDateien = (alt.dateien && alt.dateien.length ? alt.dateien : [alt.dateiId]).filter(Boolean);
      const archiv = altDateien.map((d) => ({ dateiId: d, am: prot.am, grund: String(begruendung).trim(), protokollId: prot.id, aktion }));
      const neu = aktion === "ersetzen"
        ? { ...alt, dateiId, dateien: [dateiId], dateienSha256: [sha256], stellvertretend: marke, ersetzteDateien: [...(alt.ersetzteDateien || []), ...archiv] }
        : { ...alt, dateiId: null, dateien: [], status: "fehlt", stellvertretend: { ...marke, entfernt: true }, ersetzteDateien: [...(alt.ersetzteDateien || []), ...archiv] };
      await sSet("state:fuelreq", { ...S, belege: belege.map((b) => (b === alt ? neu : b)),
        anfragen: aktion === "entfernen" && Array.isArray(S.anfragen) ? S.anfragen.map((a) => (a && a.id === transaktion.anfrageId && a.status === "beleg_erhalten" ? { ...a, status: "ausgezahlt" } : a)) : S.anfragen });
    });
  }
  try {
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_stellvertretend_" + aktion, ref: transaktionId,
      grund: String(begruendung).trim(), details: { protokoll: prot.id, mitarbeiter: prot.mitarbeiterId || maId, eingang, datei: dateiId, sha256, abweichung: !!prot.abweichung } });
  } catch { /* le protocole serveur fait foi */ }
  return { protokoll: prot, dateiId, marke };
}
