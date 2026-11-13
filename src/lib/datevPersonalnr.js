// ============================================================
//  28.10.2026 · EXT-06b · DATEV-PERSONALNUMMER (Koordinator #10 03:22Z,
//  #23 04:40Z « Ja, so »).
//
//  Les trois portes DATEV du Lohn (Lohn-Monat, Büro, Grundlage) écrivaient
//  dans la colonne « Personalnummer » `ma.personalnr || ma.id || nom` : un
//  identifiant interne ou un NOM là où le Lohnbüro attend son numéro DATEV
//  (1–5 chiffres, unique). Le Steuerberater rangeait l'homme sous une clé
//  que DATEV ne connaît pas.
//
//  LA RÈGLE : un champ à lui, `datevPersonalnr`, dans la fiche Stammdaten
//  (aucune migration : le bloc garde les champs inconnus). Saisi à la main
//  (Stundenlöhne, colonne « DATEV-PNr. ») OU confirmé ligne par ligne depuis
//  une liste DATEV collée (« DATEV-PNr. übernehmen », décision du 05.11.2026 :
//  seules les lignes cochées, même garde, même trace) — jamais attribué
//  automatiquement ni converti. Le
//  fichier ne lit QUE ce champ — aucun repli. Avant chaque téléchargement,
//  la Prüfliste : une seule entrée manquante, invalide ou en double, et
//  AUCUN fichier ne sort ; la liste nomme la personne, la raison, et ouvre
//  sa ligne (Stundenlöhne, `{view:"loehne", name}`).
// ============================================================
import { gleicherName } from "./format.js";
import { lohnStamm } from "./lohn.js";
import { ausgeschiedenerStamm, austritte } from "./stammdaten.js";
import { tt } from "../i18n.js";
import { hatRecht } from "./rechte.js";
import { verlaufAkteur } from "./akteurKarte.js";   // T40 B : posé par verlauf.js

/** Ce que le champ laisse entrer pendant la frappe : des chiffres, cinq au plus. */
export function datevPnrEingabe(roh) {
  return String(roh ?? "").replace(/\D/g, "").slice(0, 5);
}

/** 1–5 chiffres, valeur 1–99999. */
export function datevPnrGueltig(v) {
  const s = String(v ?? "").trim();
  return /^\d{1,5}$/.test(s) && Number(s) >= 1;
}

/** Le numéro DATEV d'une fiche, tel que saisi — ou "" s'il manque ou est invalide. */
export function datevPnr(ma) {
  const s = String((ma && ma.datevPersonalnr) ?? "").trim();
  return datevPnrGueltig(s) ? s : "";
}

/** Le numéro DATEV d'un nom du mois — fiche vivante d'abord, registre des départs ensuite. */
export function datevPnrVon(sd, name) {
  return datevPnr(((lohnStamm(sd || {}, name) || {}).ma) || null);
}

// Qui porte quoi : les fiches vivantes et le registre des départs.
function halter(sd) {
  const h = [];
  for (const m of (sd && sd.mitarbeiter) || []) if (m) h.push({ id: m.id, name: m.name || "", wert: datevPnr(m) });
  for (const [id, e] of Object.entries(austritte(sd)))
    if (e && e.datum) h.push({ id, name: e.name || "", wert: datevPnr(e), aus: true });
  return h.filter((x) => x.wert);
}
const gleich = (a, b) => Number(a) === Number(b);

/** La garde de l'enregistrement. `{ok:true, wert}` (""= effacer) ou
 *  `{ok:false, grund, hinweis}` — jamais d'écrasement silencieux. */
export function datevPnrSpeichern(sd, maId, roh) {
  const s = String(roh ?? "").trim();
  if (!s) return { ok: true, wert: "" };
  if (!datevPnrGueltig(s))
    return { ok: false, grund: "ungueltig", hinweis: tt("DATEV-Personalnummer: nur Ziffern, 1–5 Stellen, 1–99999.") };
  const ich = ((sd && sd.mitarbeiter) || []).find((m) => m && m.id === maId);
  const andere = halter(sd).find((x) => x.id !== maId && gleich(x.wert, s)
    && !(x.aus && ich && gleicherName(x.name, ich.name)));
  if (andere)
    return { ok: false, grund: "doppelt", mit: andere.name,
      hinweis: tt("DATEV-Personalnummer") + " " + s + " " + tt("ist schon vergeben an") + " " + andere.name + "." };
  return { ok: true, wert: s };
}

const GRUND = { fehlt: "DATEV-Personalnummer fehlt", ungueltig: "DATEV-Personalnummer ungültig", doppelt: "DATEV-Personalnummer doppelt" };

/** LA PRÜFLISTE. `leute` = les personnes du fichier : noms, ou `{name, maId}`.
 *  Rend `[{name, maId, wert, grund, mit?, text, ziel}]` — vide = le fichier peut sortir. */
export function datevPnrPruefliste(leute, sd) {
  const liste = [];
  const imFile = [];
  for (const p of leute || []) {
    const ein = typeof p === "string" ? { name: p } : (p || {});
    let ma = ein.maId != null ? ((sd && sd.mitarbeiter) || []).find((m) => m && m.id === ein.maId) : null;
    if (!ma && ein.maId != null) ma = ausgeschiedenerStamm(sd, ein.maId);
    if (!ma && ein.name) ma = (lohnStamm(sd || {}, ein.name) || {}).ma || null;
    const name = (ma && ma.name) || ein.name || String(ein.maId ?? "");
    const roh = String((ma && ma.datevPersonalnr) ?? "").trim();
    imFile.push({ name, maId: (ma && ma.id) ?? ein.maId ?? null, roh });
  }
  const alle = halter(sd);
  for (const p of imFile) {
    let grund = null; let mit;
    if (!p.roh) grund = "fehlt";
    else if (!datevPnrGueltig(p.roh)) grund = "ungueltig";
    else {
      const d = alle.find((x) => x.id !== p.maId && gleich(x.wert, p.roh) && !gleicherName(x.name, p.name))
        || imFile.find((x) => x !== p && x.roh && gleich(x.roh, p.roh) && !gleicherName(x.name, p.name));
      if (d) { grund = "doppelt"; mit = d.name; }
    }
    if (grund) liste.push({ name: p.name, maId: p.maId, wert: p.roh, grund, ...(mit ? { mit } : {}),
      text: p.name + " — " + tt(GRUND[grund]) + (mit ? " (" + tt("auch") + " " + mit + ")" : "") + (p.roh && grund !== "fehlt" ? ": " + p.roh : ""),
      ziel: { view: "loehne", name: p.name } });
  }
  return liste;
}

/** Die Prüfliste der Büro-Datei: wer mit validiertem Betrag hineinginge. */
export function datevPnrPrueflisteBuero(lohn, sd) {
  return datevPnrPruefliste(Object.entries(lohn || {})
    .filter(([, k]) => k && +k.betrag > 0).map(([maId]) => ({ maId })), sd);
}

/** LE REFUS. Aucune ligne écrite : la liste se montre, et « Zur Akte » ouvre la
 *  ligne de la première personne. Rend toujours `false` (pas de fichier). */
export async function datevPnrVerweigern(liste, { frage = null, oeffne = null, toast = null } = {}) {
  if (!Array.isArray(liste) || !liste.length) return false;   // P098-5 (revue) : rien à dire → ni boîte ni plantage sur liste[0]
  const details = liste.map((x) => x.text).join("\n"); const zurAkte = typeof oeffne === "function";
  if (typeof frage === "function") {   // P098-5 : un refus n'est pas une suppression → `gefahr: false` (icône « ? », bouton normal)
    const ja = await frage({ titel: tt("DATEV-Export — keine Datei"), gefahr: false,
      text: tt("Ohne gültige, eindeutige DATEV-Personalnummer (1–5 Ziffern) wird keine Datei erstellt. Bitte in den Stundenlöhnen eintragen:"),
      details, okLabel: zurAkte ? tt("Zur Akte") + ": " + liste[0].name : tt("OK") });
    if (ja && zurAkte) oeffne(liste[0].ziel);
  } else if (typeof toast === "function") toast(tt("DATEV-Export — keine Datei") + ": " + details, "warn");
  return false;
}

// ============================================================
//  28.10.2026 · EXT-06 Nachzug 3.5 (Koordinator #20 09:42Z) — QUI ÉCRIT LE
//  NUMÉRO. Au serveur, `datevPersonalnr` est une part du groupe « lohn » de
//  app:stammdaten (20261030060000) : `lohn.write`. L'écran pose LA MÊME
//  question à LA MÊME table (`role_permissions`, lue par `hatRecht`) ; le
//  repli, tant que la table n'est pas lue, est le semis du serveur.
//  Hors session (pas de profil), l'écran se tait et le serveur juge.
// ============================================================
export const DATEV_PNR_RECHT = "lohn.write";
export const LOHN_WRITE_SERVER = ["master", "chefin", "lohn"];

/** `null` si ce profil peut écrire le numéro, sinon la raison (champ en lecture). */
export function datevPnrSperre(drole = (verlaufAkteur() || {}).drole) {
  const d = String(drole ?? "").trim();
  if (!d) return null;
  return hatRecht(DATEV_PNR_RECHT, d, LOHN_WRITE_SERVER) ? null
    : tt("Nur lesen — die DATEV-Personalnummer ist ein Lohn-Datum; ändern darf sie nur, wer das Recht „lohn.write“ hat (Lohnbuchhaltung, Geschäftsführung, Administrator).");
}
