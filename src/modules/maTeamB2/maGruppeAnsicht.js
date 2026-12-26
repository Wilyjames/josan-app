// ============================================================
//  08.11.2026 · LAUF 4 · B2 — LE GROUPE VU PAR LE MITARBEITER (carte CH-06, AU-05).
//  Modèle pur : ce que l'écran du groupe (fil, fiche Info) montre, calculé à
//  partir de la réponse de `team_gruppe_lesen` (chat/gruppen.js · gruppenServer.lesen).
//  Décision de Proprietaire (08.11, 03:40Z, G7) : dans un groupe Unterweisung, le MA
//  LIT et CONFIRME ; il n'écrit pas. « Gruppe verlassen » attend la RPC serveur
//  (carte CH-06, SERVEUR) : le geste est montré inactif, avec son mot.
//  Aucune horloge lue ici (« jetzt » est passé par l'écran), aucune écriture.
// ============================================================

import { andere } from "../wilyChat1225/empfaenger.js";
export const VERLASSEN_FEHLT = "Gruppe verlassen ist noch nicht freigeschaltet.";
export const VERLASSEN_UNTERWEISUNG = "Aus einer Unterweisung kannst du nicht austreten.";
/** Test de présence : le client du serveur porte-t-il le geste (team_gruppe_verlassen, 260200) ? */
export const verlassenVerfuegbar = (server) => !!(server && typeof server.verlassen === "function");

/** Le MA peut-il écrire dans ce groupe ? Jamais dans une Unterweisung (G7). */
export const darfSchreiben = (g) => !!(g && g.typ !== "unterweisung" && g.verwalter);

/** Une carte Unterweisung attend-elle SA confirmation ? */
export function wartetAufMich(n) {
  return !!(n && n.bestaetigung && !n.zurueckgezogen && !n.mein && !n.bestaetigt);
}

/** Le sigle de l'avatar : « MA-13 » → « 13 », « MA-4 » → « M4 », un mot → ses deux premières lettres. */
export function kuerzelVon(name) {
  const s = String(name || "").trim();
  const ma = /^MA-(\d+)$/i.exec(s);
  if (ma) return ma[1].length > 1 ? ma[1].slice(-2) : "M" + ma[1];
  const w = s.split(/\s+/).filter(Boolean);
  if (!w.length) return "?";
  return (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[1][0]).toUpperCase();
}

/** La fiche Info : « Du » d'abord, puis l'ordre du serveur ; jamais d'e-mail.
 *  `rolle` : seulement ce que le serveur donne (sinon « Verwalter » ou rien) — rien d'inventé. */
export function infoMitglieder(g) {
  const m = (g && Array.isArray(g.mitglieder) ? g.mitglieder : []).map((p) => ({
    id: p.id, name: p.ich ? "Du" : String(p.name || ""), verwalter: !!p.verwalter, ich: !!p.ich,
    kuerzel: kuerzelVon(p.name), rolle: p.rolle ? String(p.rolle) : (p.verwalter ? "Verwalter" : ""),
  }));
  return [...m.filter((p) => p.ich), ...m.filter((p) => !p.ich)];
}

const BERLIN = "Europe/Berlin";
const tagSchluessel = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: BERLIN }).format(d);
const WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

/** La pastille du jour (heure de Berlin) : Heute, Gestern, le jour de la semaine sur 6 jours, sinon la date. */
export function tagPille(am, jetzt) {
  const d = new Date(am); const j = new Date(jetzt);
  if (Number.isNaN(d.getTime()) || Number.isNaN(j.getTime())) return "";
  const k = tagSchluessel(d);
  const tage = Math.round((Date.parse(tagSchluessel(j)) - Date.parse(k)) / 86400000);
  if (tage === 0) return "Heute";
  if (tage === 1) return "Gestern";
  if (tage > 1 && tage < 7) return WOCHENTAGE[new Date(k + "T12:00:00Z").getUTCDay()];
  return new Intl.DateTimeFormat("de-DE", { timeZone: BERLIN, day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
}

/** L'heure du message, HH:MM à Berlin. */
export const uhrzeit = (am) => {
  const d = new Date(am);
  return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat("de-DE", { timeZone: BERLIN, hour: "2-digit", minute: "2-digit" }).format(d);
};

/** Le titre et le corps d'une carte : le texte se coupe au premier « — » (forme de la Dispo). */
export function titelUndText(text) {
  const s = String(text || "");
  const i = s.indexOf(" — ");
  return i < 0 ? { titel: s, rest: "" } : { titel: s.slice(0, i), rest: s.slice(i + 3) };
}

/** L'en-tête et le fil, tels que l'écran les dessine. */
export function maGruppeAnsicht(g, { jetzt = null, verlassenDa = false } = {}) {
  if (!g) return null;
  let vorher = null;
  const nachrichten = (Array.isArray(g.nachrichten) ? g.nachrichten : []).map((n) => {
    const text = n.zurueckgezogen ? null : n.text;
    const tag = jetzt ? tagPille(n.am, jetzt) : "";
    const neuerTag = !!tag && tag !== vorher;
    if (tag) vorher = tag;
    return {
      id: n.id, am: n.am, wer: n.mein ? "Du" : n.wer, text,
      zurueckgezogen: !!n.zurueckgezogen, unterweisung: !!n.bestaetigung,
      bestaetigt: !!n.bestaetigt, knopf: wartetAufMich(n),
      ...titelUndText(text), zeit: uhrzeit(n.am), tag: neuerTag ? tag : null,
      ...(n.zitat ? { zitat: n.zitat } : {}), name: n.wer || "",   // 09.11 KOMM-12 · lot ② : la citation reçue ; le nom réel (citer « Du » n'a pas de sens)
    };
  });
  const zahl = Array.isArray(g.mitglieder) ? g.mitglieder.length : 0;
  return {
    id: g.id, name: g.name, typ: g.typ, bild: typeof g.bild === "string" && g.bild.startsWith("data:image/") ? g.bild : null,   // HOTFIX 10.11 : la photo du groupe (Dispo) aussi dans l'en-tête du MA
    untertitel: `Gruppe · ${zahl} ${zahl === 1 ? "Mitglied" : "Mitglieder"}`,
    infoUntertitel: g.typ === "unterweisung" ? "Gruppe · Unterweisung" : "Gruppe",
    // Le prototype écrit « Du hast die Gruppe … erstellt » : faux pour le MA (la Dispo l'a créée).
    // Vrai pour tout membre qui n'est pas Verwalter : il y a été ajouté.
    beitritt: g.verwalter ? null
      : `Du wurdest zur Gruppe „${g.name}“ hinzugefügt${g.typ === "unterweisung" ? " · Unterweisung" : ""}`,
    mitgliederZahl: `${zahl} ${zahl === 1 ? "Mitglied" : "Mitglieder"}`,
    nachrichten,
    offen: nachrichten.filter((n) => n.knopf).length,
    schreiben: darfSchreiben(g), an: andere(g.mitglieder),
    mitglieder: infoMitglieder(g),
    verlassen: g.typ === "unterweisung" ? { aktiv: false, grund: VERLASSEN_UNTERWEISUNG }
      : verlassenDa ? { aktiv: true, grund: null } : { aktiv: false, grund: VERLASSEN_FEHLT },
  };
}
