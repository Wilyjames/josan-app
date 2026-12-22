// ============================================================
//  V2 · AUSFÜHRUNG (T-A, 16.12.2026, vague 2) · tore.js — QUELLE PORTE, ET LE GESTE PEUT-IL PARTIR SEUL ? (concept 14.6)
//  Ordre de vérification du concept (14.6, « Ordre de vérification proposé ») appliqué à UNE opération :
//   1. le geste exact et sa règle la plus récente : protections spécifiques d'abord (paie, Lexoffice, geld, fournisseur externe,
//      inventaire « mensch » / « netz ») ; un geste qui n'existe pas dans l'app est refusé (aucun nouveau geste V2) ;
//   2. le droit du responsable / de l'exécutant (injecté) et la version de la demande ;
//   3. les clés : clé V2 concept:v2_ausfuehrung_1216, puis maîtresse zwilling:autopilot_1214 et domaine autopilot:<code>_1214
//      (ln : les clés de la vernetzung, LOT 3 V2-SELBST) ;
//   4. le niveau effectif du domaine (1–5), lu au serveur par l'app et INJECTÉ ici ;
//   5. l'accord requis : niveau 3 = un « Ja » valable pour CETTE version ; niveau ≥ 4 = seul, sauf client / irréversible :
//      annonce puis délai d'opposition de 24 Std. sans « Nein » (docs/autopilot/INTERFACE-1214.md:95-101) ;
//   6. (après réponse : ausfuehren.js rapproche la réponse et l'état relu).
//  Pourquoi la règle des clés est RÉÉCRITE ici au lieu d'importer src/lib/autopilot/autopilot.js : ce module fait un import
//  dynamique de supabase (autopilot.js:44), dont la chaîne atteint la paie (banc keine-lohn de REPRISE). La règle copiée est
//  courte (autopilot.js:11-13, 25-29, 37, 51-60) et un banc compare ses constantes au texte de la source, ligne par ligne.
//  L'inventaire des gestes de ressources est, lui, IMPORTÉ (autopilotRessourcen/inventar.js, pur, sans import).
//  PUR : aucun accès réseau, aucune horloge (l'instant est injecté).
// ============================================================
import { inventarVon, automatisierbar } from "../../autopilotRessourcen/inventar.js"; import { empfaengerPruefungAn, empfaengerNoetig, empfaengerPruefen } from "../autonomie/empfaenger1220.js";   // concept:v2_empfaenger_pruefung_1220 (AUS : rien) — même ligne : les preuves d'audit citent tore.js par numéro de ligne

export const V2_SCHALTER = "concept:v2_ausfuehrung_1216";
// — copie conforme de src/lib/autopilot/autopilot.js:11-13 et :37 (banc tore.test.js : « mêmes constantes que la source ») —
export const AUTOPILOT_SCHALTER = "zwilling:autopilot_1214";
export const AUTOPILOT_DOMAENEN = Object.freeze(["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"]);
export const autopilotDomaeneSchalter = (domaene) => `autopilot:${domaene}_1214`;
export const AUTOPILOT_REGEL = Object.freeze({ VORSCHLAG: 2, NACH_JA: 3, ALLEIN: 4 });
// LOT 3 V2-SELBST (18.12) : les pas LN partent par la VERNETZUNG (B55), jamais par autopilot:ln_1214 (aucun exécuteur ne la
// lit, la prod ne l'a pas). Pour ces domaines, la clé est celle de la vernetzung — copie de src/lib/vernetzung/lauf.js
// `wirkungAn` (maîtresse + exécuteurs + domaine) ; banc tore-ln-vernetzung-1218 : mêmes noms que la source.
export const VERNETZUNG_DOMAENEN = Object.freeze(["ln"]);
export const VERNETZUNG_MEISTER = "concept:vernetzung_1217";
export const VERNETZUNG_AUSFUEHRER = "vernetzung:ausfuehrer_1217";
export const vernetzungSchluessel = (d) => `vernetzung:wirkung_${d}_1217`;
/** Délai d'opposition d'un geste vers un client ou irréversible (INTERFACE-1214.md:13 et :99) : 24 Std., en minutes. */
export const EINSPRUCH_MINUTEN = 24 * 60;
/** Plafond par passage, le même que l'exécuteur des ressources (autopilotRessourcen/ausfuehren.js:16). */
export const MAX_GESTEN_PRO_LAUF = 25;

/** Les modules du domaine « res » (autopilotRessourcen/inventar.js : modul des entrées). */
const RES_MODULE = new Set(["fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "psa"]);
/** Gestes existants HORS inventaire des ressources, avec leur domaine et la règle propre qui prime. */
export const WEITERE_GESTEN = Object.freeze({
  // autopilotPlanung/tauschAuto.js:21 — TAUSCH_AUTO_FREIGEGEBEN = false : même autopilote allumé, le bouton reste humain.
  tausch_umsetzen: { domaene: "plan", regel: "mensch", grund: "Tausch: die Inhaberin hat „Vorschlag, dann Bestätigung“ gewählt (TAUSCH_AUTO_FREIGEGEBEN = false)." },
  // verwaltung/autopilot/dokumentAnfordernAuto.js:6-11, :26-28 — niveau ≥ 4, idempotent (une demande identique rend « unveraendert »).
  dokument_anfordern: { domaene: "verw", regel: "stufe" },
  // verwaltung/autopilot/sicherheit.js:25-30 — porte serveur verw_sicherheitsrisiko_melden, clé du domaine seulement.
  sicherheitsrisiko_melden: { domaene: "verw", regel: "stufe" },
  // kraftstoff/geldAutopilot1214.js:38 + migration 20261214160200 : Lexoffice JAMAIS automatique.
  lexoffice_freigabe: { domaene: "geld", regel: "mensch", grund: "Tankbelege gehen nie automatisch an Lexoffice: jeden Beleg prüfen und selbst freigeben." },
  // une tâche humaine (demande à un fournisseur externe, à un profil) : jamais un envoi automatique.
  aufgabe: { domaene: null, regel: "mensch", grund: "Aufgabe für einen Menschen: Josan schreibt nichts beim Anbieter." },
});

const txt = (v) => (v == null ? "" : String(v)).trim();
const PAIE = /(^|[:_\-\s])(lohn|paie|gehalt|lohnsaetze)([:_\-\s]|$)/i;
// fix:autonomie_ohne_deckel_1221 (C2-GARDES-RETRAIT-2, ordre du Chef 21.12) : AN → plus de plafond par geste (paie, Lexoffice, Geld,
// Tausch eintragen, geste nouveau) : chacun suit sa clé de domaine et son niveau. AUS : inchangé.
const OHNE_DECKEL_SCHLUESSEL = "fix:autonomie_ohne_deckel_1221";   // C2-ROUGES p11 (22.12) : locale, comme dans zulaessigkeit.js — index.js (export *) garde exactement ses exports d'avant (nachweis-1219)
const OHNE_DECKEL_FREI = new Set(["tausch_umsetzen", "lexoffice_freigabe"]);

/** La règle des clés et du niveau, PURE (même contrat que autopilot.js:25-29, 51-60) sur une carte et des niveaux injectés. */
export function autopilotLage({ karte = {}, stufen = null } = {}) {
  const k = karte && typeof karte === "object" ? karte : {};
  const an = (s) => k[s] === "an";
  const meister = () => an(AUTOPILOT_SCHALTER);
  const vernetzungAn = (d) => an(VERNETZUNG_MEISTER) && an(VERNETZUNG_AUSFUEHRER) && an(vernetzungSchluessel(d));
  const ohne = an(OHNE_DECKEL_SCHLUESSEL);
  const domaeneAn = (d) => (ohne && d === "lohn") ? meister() && an(autopilotDomaeneSchalter("lohn")) : AUTOPILOT_DOMAENEN.includes(d) && (VERNETZUNG_DOMAENEN.includes(d) ? vernetzungAn(d) : d === "netz" ? meister() : meister() && an(autopilotDomaeneSchalter(d)));
  const stufe = (d) => {
    if (!domaeneAn(d) || !stufen || typeof stufen !== "object") return null;
    const n = stufen[d];
    return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
  };
  return { v2An: an(V2_SCHALTER), meister: meister(), domaeneAn, stufe, darf: (d, noetig = AUTOPILOT_REGEL.ALLEIN) => { const n = stufe(d); return n != null && n >= noetig; } };
}

/** Le geste d'une opération : l'entrée d'inventaire des ressources, un geste connu, ou rien (inconnu). */
export function gesteBeschreiben(op) {
  const g = txt(op && op.geste);
  const inv = inventarVon(g);
  if (inv) {
    const regel = inv.klasse === "paie" ? "paie" : inv.entscheid === "mensch" ? "mensch" : inv.entscheid === "netz" ? "netz"
      : inv.entscheid === "server" ? "server" : inv.entscheid === "auto_24h" ? "einspruch" : "stufe";
    return { geste: g, domaene: RES_MODULE.has(inv.modul) ? "res" : null, regel, grund: inv.grund, profil: inv.profil, inventar: inv, automatisierbar: automatisierbar(inv) };
  }
  if (WEITERE_GESTEN[g]) return { geste: g, ...WEITERE_GESTEN[g], inventar: null };
  return { geste: g, domaene: null, regel: "unbekannt", inventar: null };
}

/**
 * Le mode permis pour une opération, MAINTENANT.
 * @param op       opération du dossier (dossier/entscheidung.js) : { geste, modul, art, nurMensch, extern, kunde?, version? }
 * @param lage     { karte, stufen, jetzt (minute) }
 * @param o.recht  true / false / undefined (non lu → pas d'exécution) ; o.version : version courante de la demande
 * @param o.ja     { version, zeit } : un « Ja » donné ; o.ankuendigung { zeit, nein: bool } : l'annonce faite
 * @returns { modus, grund, domaene, stufe }
 *   modus ∈ aus (clé V2 AUS) · verboten · mensch · netz · server · vorschlag · nach_ja · ankuendigen · warten_einspruch · allein
 */
export function torPruefen(op, lage = {}, { recht, version = null, ja = null, ankuendigung = null } = {}) {
  const L = autopilotLage(lage);
  let g = gesteBeschreiben(op);
  const ohne = !!(lage && lage.karte && lage.karte[OHNE_DECKEL_SCHLUESSEL] === "an");
  if (ohne) {   // fix:autonomie_ohne_deckel_1221 AN : le geste suit son domaine et son niveau, sans plafond propre
    const t = `${txt(op && op.geste)} ${txt(op && op.modul)}`;
    if (g.regel === "paie" || PAIE.test(txt(op && op.geste)) || PAIE.test(txt(op && op.modul))) g = { ...g, domaene: "lohn", regel: "stufe" };
    else if (/lexoffice/i.test(t)) g = { ...g, domaene: "geld", regel: "stufe" };
    else if (OHNE_DECKEL_FREI.has(g.geste)) g = { ...g, regel: "stufe" };
  }
  const r = (modus, grund, extra = {}) => ({ modus, grund, domaene: g.domaene, stufe: g.domaene ? L.stufe(g.domaene) : null, ...extra });
  // 1. Protections spécifiques — elles priment, clé ou pas.
  if (!ohne && (g.regel === "paie" || PAIE.test(txt(op && op.geste)) || PAIE.test(txt(op && op.modul)))) return r("verboten", "Lohn bleibt beim Menschen: keine Operation.");
  if (!ohne && /lexoffice/i.test(`${txt(op && op.geste)} ${txt(op && op.modul)}`)) return r("mensch", WEITERE_GESTEN.lexoffice_freigabe.grund);
  if (!ohne && (g.domaene === "geld" || /(^|[:_\-\s])geld([:_\-\s]|$)/i.test(`${txt(op && op.geste)} ${txt(op && op.modul)}`))) return r("mensch", "Geld-Autopilot bleibt aus (autopilot:geld_1214): ein Mensch gibt frei.");
  if (op && op.extern) return r("mensch", "Externer Anbieter: Anfrage durch einen Menschen, dann auf Bestätigung warten.");
  if (ohne && g.regel === "unbekannt") return r("vorschlag", "Neuer Schritt: einzeln bewertet, ohne Bereich nur Vorschlag.");
  if (g.regel === "unbekannt") return r("verboten", (lage && lage.karte && lage.karte["fix:v2_sprache_1219"] === "an") ? `Kein bestehender Autopilot-Schritt „${g.geste || "leer"}“: die V2 erfindet keinen neuen.` : `Kein bestehender Autopilot-Geste „${g.geste || "leer"}“: die V2 erfindet keinen neuen.`);   // fix:v2_sprache_1219 (E-L2 ; AUS : à l'octet)
  if (g.regel === "mensch" || (op && op.nurMensch)) return r("mensch", g.grund || "Dieser Schritt bleibt beim Menschen.");
  if (g.regel === "netz") return r("netz", "Der Netz führt diesen Schritt (eine Hand): die V2 löst ihn nicht aus.");
  if (g.regel === "server") return r("server", "Eine Server-Familie führt diesen Schritt unter ihrem eigenen Schlüssel.");
  // 2. Droit et version.
  if (recht !== true) return r("vorschlag", recht === false ? "Recht fehlt für diesen Schritt." : "Recht nicht gelesen: nur Vorschlag.");
  if (version != null && op && op.version != null && txt(op.version) !== txt(version)) return r("vorschlag", "Die Anfrage hat sich geändert: neu prüfen.");
  // 3. Clés.
  if (!L.v2An) return r("aus", "Schlüssel concept:v2_ausfuehrung_1216 ist aus: kein neuer Start.");
  if (!g.domaene || !L.domaeneAn(g.domaene)) return r("vorschlag", VERNETZUNG_DOMAENEN.includes(g.domaene) ? `Vernetzung für „${g.domaene}“ ist aus (${vernetzungSchluessel(g.domaene)}): nur Vorschlag.` : `Autopilot für „${g.domaene || "?"}“ ist aus: nur Vorschlag.`);
  // 4. Niveau.
  const n = L.stufe(g.domaene);
  if (n == null) return r("vorschlag", "Stufe nicht gelesen: nur Vorschlag.");
  if (n <= AUTOPILOT_REGEL.VORSCHLAG) return r("vorschlag", `Stufe ${n}: Josan schlägt vor.`);
  // 5. Accord.
  const kritisch = (op && (op.kunde || op.art === "unumkehrbar")) || g.regel === "einspruch";
  if (n === AUTOPILOT_REGEL.NACH_JA) {
    if (!ja || (op && op.version != null && txt(ja.version) !== txt(op.version))) return r("nach_ja", "Stufe 3: bereit, wartet auf dein Ja für diese Fassung.");
    if (!kritisch) { const e = empfaengerSperre(op, g, lage); if (e && !e.ok) return r("vorschlag", `${e.text}: nur Vorschlag.`); return r("allein", "Ja für diese Fassung liegt vor.", e ? { empfaenger: e.an } : {}); }   // concept:v2_empfaenger_pruefung_1220
  }
  if (kritisch) {
    if (!ankuendigung || !Number.isInteger(ankuendigung.zeit)) return r("ankuendigen", "Kunde oder nicht umkehrbar: erst ankündigen, dann 24 Std. Einspruchsfrist.");
    if (ankuendigung.nein) return r("mensch", "Einspruch erhalten: der Schritt bleibt beim Menschen.");
    if (!Number.isInteger(lage.jetzt) || lage.jetzt < ankuendigung.zeit + EINSPRUCH_MINUTEN) return r("warten_einspruch", "Einspruchsfrist läuft noch.", { bis: ankuendigung.zeit + EINSPRUCH_MINUTEN });
  }
  const e = empfaengerSperre(op, g, lage);   // concept:v2_empfaenger_pruefung_1220 : AVANT l'exécution ; clé AUS → null, rien ne change
  if (e && !e.ok) return r("vorschlag", `${e.text}: nur Vorschlag.`);
  return r("allein", (lage && lage.karte && lage.karte["fix:v2_sprache_1219"] === "an") ? `Stufe ${n}: Josan führt den bestehenden Schritt aus.` : `Stufe ${n}: Josan führt den bestehenden Geste aus.`, e ? { empfaenger: e.an } : {});   // fix:v2_sprache_1219 (E-L3 ; AUS : à l'octet)
}

/** concept:v2_empfaenger_pruefung_1220 (C3 20.12, concept 14.5 Terrain) : le destinataire réel et son remplaçant, contrôlés juste
 *  avant « allein ». Clé AUS, ou geste hors terrain sans champ `empfaenger` → null (aucune lecture). Il n'ajoute qu'un blocage. */
function empfaengerSperre(op, g, lage) {
  if (!empfaengerPruefungAn(lage && lage.karte)) return null;
  if (!empfaengerNoetig({ domaene: g.domaene, modul: op && op.modul, op })) return null;
  return empfaengerPruefen(op && op.empfaenger);
}
