// ============================================================
//  M1.ba-01 · 12.11.2026 — T10 · UNTERKUNFT : KAUTION, CLÉS, ÉTAT DES LIEUX.
//  Constat sur la 33a @bcf6e6d236 (UnterkunftVertraege.jsx:307, 416) : la Kaution n'est qu'un
//  montant affiché ; rien ne dit si elle a été versée, rendue ou retenue, qui tient quelle clé,
//  ni dans quel état la maison a été prise et rendue.
//
//  OÙ C'EST RANGÉ : sur le CONTRAT lui-même (state:unterkunft_vertraege, ligne par contrat —
//  la Kaution et les clés se remettent au bailleur du contrat). Trois listes, jamais effacées :
//    kautionBuchungen [{ id, art: gezahlt|zurueck|einbehalten, betrag, datum, grund, belegId, ts, von }]
//    schluessel       [{ id, bezeichnung, inhaber, inhaberMaId, seit, zurueckAm, ts, von }]   (l'historique EST la liste)
//    protokolle       [{ id, art: einzug|auszug, datum, zustand, maengel, zaehler, fotoIds, ts, von }]
//  Aucune clé nouvelle, aucune migration : la ligne du contrat porte déjà des champs libres
//  (kv_zeilen_domaenen D8 : pfad vertraege, form liste). `monatsKostenAm` ne lit pas la Kaution
//  (monatsTore.js:175) : ces gestes ne touchent aucun mois, aucun verrou.
//
//  RETENUE → LOHN : « Lohnabzug vorschlagen » ne retient RIEN. Il pose une proposition sur
//  l'écriture et une cloche au Lohnmanager (dispo:lohn), qui décide (chemin T07, M1.ba-14).
//
//  Sous l'interrupteur read_from["unterkunft:kaution_schluessel"] = "an" ; éteint : l'app d'aujourd'hui.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean, euro } from "../../lib/format.js";
import { logEreignis } from "../../lib/verlauf.js";
import { darfSchreiben } from "../../lib/roles.js";
import { schalterAn } from "../../data/backendFlag.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js"; import { imHintergrund } from "./glockenReihe.js";   // NUIT 21.11 (n°212) : la file des cloches du module

export const UK_KS_SCHALTER = "unterkunft:kaution_schluessel";
export const UK_VERTRAG_KEY = "state:unterkunft_vertraege";
export const KAUTION_ARTEN = ["gezahlt", "zurueck", "einbehalten"];
export const PROTOKOLL_ARTEN = ["einzug", "auszug"];

export function ukKautionSchluesselAn() {
  try { return !!schalterAn(UK_KS_SCHALTER); } catch { return false; }
}

const rid = () => (typeof crypto !== "undefined" && crypto.randomUUID)
  ? crypto.randomUUID() : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
const cent = (x) => Math.round((+x || 0) * 100);
const istTag = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ""));
const liste = (v, k) => (v && Array.isArray(v[k]) ? v[k] : []);

/** Ce que la Kaution vaut aujourd'hui : versé, rendu, retenu, et ce qui reste chez le bailleur. */
export function kautionSaldo(v) {
  const s = { soll: cent(v && v.kaution), gezahlt: 0, zurueck: 0, einbehalten: 0 };
  for (const b of liste(v, "kautionBuchungen")) if (b && KAUTION_ARTEN.includes(b.art)) s[b.art] += cent(b.betrag);
  const r = (c) => c / 100;
  return { soll: r(s.soll), gezahlt: r(s.gezahlt), zurueck: r(s.zurueck), einbehalten: r(s.einbehalten),
    offen: r(s.gezahlt - s.zurueck - s.einbehalten) };
}

/** Les clés actuellement sorties (pas encore rendues). */
export function schluesselAusgegeben(v) {
  return liste(v, "schluessel").filter((k) => k && !k.zurueckAm);
}

/** L'historique d'UNE clé (par sa désignation), du plus ancien au plus récent. */
export function schluesselHistorie(v, bezeichnung) {
  const b = clean(bezeichnung).toLowerCase();
  return liste(v, "schluessel").filter((k) => k && clean(k.bezeichnung).toLowerCase() === b)
    .slice().sort((x, y) => String(x.seit).localeCompare(String(y.seit)) || String(x.ts).localeCompare(String(y.ts)));
}

async function vertraege() {
  const s = await sGet(UK_VERTRAG_KEY, {});
  return Array.isArray(s.vertraege) ? s.vertraege : [];
}

async function schreibeVertrag(id, aendere, { drole, schreibRechte } = {}) {
  if (drole && !darfSchreiben("unterkunft", drole, schreibRechte)) throw new Error("Keine Berechtigung für die Unterkunft.");
  const alt = await vertraege();
  const v = alt.find((x) => x && x.id === id);
  if (!v) throw new Error("Vertrag nicht gefunden.");
  const nv = aendere(v);
  await sSet(UK_VERTRAG_KEY, { vertraege: alt.map((x) => (x.id === id ? nv : x)) });
  try { queryClient.invalidateQueries({ queryKey: ["unterkunft", "vertraege"] }); } catch { /* hors React */ }
  return nv;
}

async function melde(n) {
  try { imHintergrund(() => notificationsRepository.sende(n), "[unterkunft] notification"); } catch (e) { console.warn("[unterkunft] notification", e); }   // NUIT 21.11 (n°212) : le geste n'attend pas sa cloche
}

/**
 * Une écriture de Kaution. `einbehalten` : motif OBLIGATOIRE, pièce recommandée.
 * Le rendu + le retenu ne dépassent jamais le versé.
 * `lohnabzug: { maId, name }` (retenue seulement) : PROPOSITION au Lohnmanager, rien n'est retenu.
 */
async function _kautionBuchen(vertragId, { art, betrag, datum, grund = "", belegId = null, lohnabzug = null } = {}, akteur = "", rechte = {}) {
  if (!KAUTION_ARTEN.includes(art)) throw new Error("Unbekannte Kautionsbuchung.");
  if (!(cent(betrag) > 0)) throw new Error("Betrag muss größer als 0 sein.");
  if (!istTag(datum)) throw new Error("Datum fehlt.");
  const g = clean(grund);
  if (art === "einbehalten" && !g) throw new Error("Grund ist Pflicht beim Einbehalt.");
  if (lohnabzug && art !== "einbehalten") throw new Error("Lohnabzug nur bei einem Einbehalt.");
  let buchung = null;
  const nv = await schreibeVertrag(vertragId, (v) => {
    const s = kautionSaldo(v);
    if (art !== "gezahlt" && cent(betrag) > cent(s.offen))
      throw new Error(`Mehr als die hinterlegte Kaution (${euro(s.offen)}).`);
    buchung = { id: rid(), art, betrag: cent(betrag) / 100, datum, grund: g, belegId: belegId || null,
      ts: new Date().toISOString(), von: akteur || "" };
    if (lohnabzug && clean(lohnabzug.maId))
      buchung.lohnabzugVorschlag = { maId: clean(lohnabzug.maId), name: clean(lohnabzug.name), status: "vorgeschlagen" };
    return { ...v, kautionBuchungen: [...liste(v, "kautionBuchungen"), buchung] };
  }, rechte);
  await logEreignis({ domaene: "unterkunft", aktion: "kaution_" + art, akteur, ref: vertragId,
    details: { betrag: buchung.betrag, datum, grund: g || undefined, beleg: buchung.belegId ? "ja" : "nein", unterkunftId: nv.unterkunftId } });
  if (buchung.lohnabzugVorschlag)
    await melde({ id: `uk-kaution-lohnabzug:${buchung.id}`, an: "dispo:lohn", typ: "unterkunft_kaution", prioritaet: "wichtig",
      titel: "Lohnabzug vorgeschlagen (Kaution einbehalten)",
      text: `${buchung.lohnabzugVorschlag.name || buchung.lohnabzugVorschlag.maId}: ${euro(buchung.betrag)} — ${g}. Entscheidung beim Lohn.`,
      ziel: { view: "lohn" } });
  return { vertrag: nv, buchung };
}

/** A4 25.12.2026 — le « Rückgängig » d'une écriture de Kaution : seulement la DERNIÈRE, et jamais celle qui a proposé un Lohnabzug (le Lohn la tient déjà). */
async function _kautionZuruecknehmen(vertragId, buchungId, grund, akteur = "", rechte = {}) {
  if (!clean(grund)) throw new Error("Grund ist Pflicht.");
  let weg = null;
  const nv = await schreibeVertrag(vertragId, (v) => {
    const l = liste(v, "kautionBuchungen");
    weg = l.at(-1);
    if (!weg || weg.id !== buchungId) throw new Error("Danach wurde schon wieder gebucht. Es wird nichts zurückgenommen.");
    if (weg.lohnabzugVorschlag) throw new Error("Der Lohn hat diesen Einbehalt schon bekommen.");
    return { ...v, kautionBuchungen: l.slice(0, -1) };
  }, rechte);
  await logEreignis({ domaene: "unterkunft", aktion: "kaution_zurueckgenommen", akteur, grund: clean(grund), ref: vertragId,
    details: { art: weg.art, betrag: weg.betrag, datum: weg.datum, unterkunftId: nv.unterkunftId } });
  return { vertrag: nv, buchung: weg };
}

/** Une clé remise à quelqu'un. La même clé ne peut être chez deux personnes à la fois. */
async function _schluesselAusgeben(vertragId, { bezeichnung, inhaber, inhaberMaId = null, seit } = {}, akteur = "", rechte = {}) {
  const b = clean(bezeichnung), i = clean(inhaber);
  if (!b) throw new Error("Welcher Schlüssel?");
  if (!i) throw new Error("An wen?");
  if (!istTag(seit)) throw new Error("Datum fehlt.");
  let k = null;
  const nv = await schreibeVertrag(vertragId, (v) => {
    const draussen = schluesselAusgegeben(v).find((x) => clean(x.bezeichnung).toLowerCase() === b.toLowerCase());
    if (draussen) throw new Error(`„${b}“ ist noch bei ${draussen.inhaber} — erst zurücknehmen.`);
    k = { id: rid(), bezeichnung: b, inhaber: i, inhaberMaId: inhaberMaId || null, seit, zurueckAm: null,
      ts: new Date().toISOString(), von: akteur || "" };
    return { ...v, schluessel: [...liste(v, "schluessel"), k] };
  }, rechte);
  await logEreignis({ domaene: "unterkunft", aktion: "schluessel_ausgegeben", akteur, ref: vertragId, details: { schluessel: b, an: i, seit, unterkunftId: nv.unterkunftId } });
  return { vertrag: nv, schluessel: k };
}

/** La clé revient. La ligne reste (c'est l'historique) ; seule la date de retour s'y ajoute. */
async function _schluesselZurueck(vertragId, schluesselId, { datum } = {}, akteur = "", rechte = {}) {
  if (!istTag(datum)) throw new Error("Datum fehlt.");
  let k = null;
  const nv = await schreibeVertrag(vertragId, (v) => {
    const alt = liste(v, "schluessel").find((x) => x && x.id === schluesselId);
    if (!alt) throw new Error("Schlüssel nicht gefunden.");
    if (alt.zurueckAm) throw new Error("Schon zurückgegeben.");
    if (datum < alt.seit) throw new Error("Rückgabe vor der Ausgabe?");
    k = { ...alt, zurueckAm: datum, zurueckVon: akteur || "" };
    return { ...v, schluessel: liste(v, "schluessel").map((x) => (x.id === schluesselId ? k : x)) };
  }, rechte);
  await logEreignis({ domaene: "unterkunft", aktion: "schluessel_zurueck", akteur, ref: vertragId, details: { schluessel: k.bezeichnung, von: k.inhaber, am: datum, unterkunftId: nv.unterkunftId } });
  return { vertrag: nv, schluessel: k };
}

/** Protocole d'entrée ou de sortie : état obligatoire, défauts, compteurs, photos (ids de fichiers). */
async function _protokollAnlegen(vertragId, { art, datum, zustand, maengel = "", zaehler = "", fotoIds = [] } = {}, akteur = "", rechte = {}) {
  if (!PROTOKOLL_ARTEN.includes(art)) throw new Error("Einzug oder Auszug?");
  if (!istTag(datum)) throw new Error("Datum fehlt.");
  const z = clean(zustand);
  if (!z) throw new Error("Zustand ist Pflicht.");
  let p = null;
  const nv = await schreibeVertrag(vertragId, (v) => {
    p = { id: rid(), art, datum, zustand: z, maengel: clean(maengel), zaehler: clean(zaehler),
      fotoIds: (Array.isArray(fotoIds) ? fotoIds : []).filter(Boolean), ts: new Date().toISOString(), von: akteur || "" };
    return { ...v, protokolle: [...liste(v, "protokolle"), p] };
  }, rechte);
  await logEreignis({ domaene: "unterkunft", aktion: "protokoll_" + art, akteur, ref: vertragId,
    details: { datum, fotos: p.fotoIds.length, maengel: p.maengel ? "ja" : "nein", unterkunftId: nv.unterkunftId } });
  return { vertrag: nv, protokoll: p };
}

// ------------------------------------------------------------
//  LA PORTE : la même que celle des Verträge (torWache("unterkunft"), même file sSeriell
//  sur state:unterkunft_vertraege — un geste T10 et un « aendern » ne se croisent pas).
//  Le droit est jugé deux fois : par la garde (session) et par `rechte.drole` (écran).
// ------------------------------------------------------------
export const ukKautionSchluesselRepository = seriellesRepository(UK_VERTRAG_KEY, {
  async kautionBuchen(...a) { return _kautionBuchen(...a); },
  async kautionZuruecknehmen(...a) { return _kautionZuruecknehmen(...a); },
  async schluesselAusgeben(...a) { return _schluesselAusgeben(...a); },
  async schluesselZurueck(...a) { return _schluesselZurueck(...a); },
  async protokollAnlegen(...a) { return _protokollAnlegen(...a); },
}, { wache: torWache("unterkunft") });
export const kautionBuchen = (...a) => ukKautionSchluesselRepository.kautionBuchen(...a);
export const kautionZuruecknehmen = (...a) => ukKautionSchluesselRepository.kautionZuruecknehmen(...a);
export const schluesselAusgeben = (...a) => ukKautionSchluesselRepository.schluesselAusgeben(...a);
export const schluesselZurueck = (...a) => ukKautionSchluesselRepository.schluesselZurueck(...a);
export const protokollAnlegen = (...a) => ukKautionSchluesselRepository.protokollAnlegen(...a);
