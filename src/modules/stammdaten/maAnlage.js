// ============================================================
//  18.12.2026 · PRIORITÄT 1 (Chefin : « le panel où on enregistre les
//  Mitarbeiter, rien ne fonctionne ») — Stammdaten › Mitarbeiter, unter
//  read_from["stammdaten:ma_anlage_1218"] = "an" (AUS = der Schirm von gestern).
//
//  Gemessen (Verlauf prod, 18.12) : eine Fiche ohne eine einzige Zeile
//  « feld=name » — der getippte Name lebte nur im Entwurf des Feldes und
//  ging erst beim Verlassen (blur) hinaus ; ohne blur (Ansicht verlassen,
//  Zeile abgebaut) war er still verloren. Eine zweite Fiche : der Name ging
//  2 s NACH der Einladung hinaus (der blur des Klicks auf « Einladen »).
//  Eine Geburtsdatums-Eingabe schrieb bei jeder Ziffer des Jahres
//  (0001 → 0019 → 0199 → 1992 : vier Schreibvorgänge, drei falsche im Verlauf).
//  « + Mitarbeiter » legte die Fiche VOR jeder Eingabe an : ein Abbruch ließ
//  eine leere Fiche « Neuer Mitarbeiter » zurück.
//
//  AN :
//   · « + Mitarbeiter » öffnet einen Entwurf (Name Pflicht) ; die Fiche
//     entsteht erst mit « Anlegen », MIT dem Namen ;
//   · der Name wird beim Verlassen, mit Enter UND beim Abbau des Feldes
//     geschrieben ; leer / « Neuer Mitarbeiter » wird abgelehnt und gesagt ;
//     ohne Schreibrecht sagt das Feld es, statt die Eingabe zu verschlucken ;
//   · « Einladen » erst mit echtem Namen und E-Mail ; die Einladung wartet
//     auf die laufenden Schreibvorgänge ;
//   · Geburtstag : ein Entwurf, geschrieben wird nur ein vollständiges,
//     gültiges Datum (Jahr ab 1900, nicht in der Zukunft).
//  Paie : nichts gelesen, nichts geändert.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { NEUER_MITARBEITER_NAME } from "../../lib/stammdaten.js";

export const MA_ANLAGE_1218 = "stammdaten:ma_anlage_1218";
export const maAnlageAn = () => { try { return schalterAn(MA_ANLAGE_1218) === true; } catch { return false; } };

export const NAME_LEER = "Der Name darf nicht leer sein — bitte Vor- und Nachnamen eintragen.";
export const NAME_PLATZHALTER = "Bitte den echten Namen eintragen (nicht „Neuer Mitarbeiter“).";
export const NAME_OHNE_RECHT = "Den Namen ändert nur, wer das Schreibrecht Verwaltung hat.";
export const NAME_NICHT_GESPEICHERT = "Der Name wurde nicht gespeichert — bitte erneut versuchen.";
export const EINLADEN_OHNE_NAME = "Zuerst den Namen eintragen — eine Einladung geht nicht an eine Fiche ohne Namen.";
export const EINLADEN_OHNE_MAIL = "Zuerst E-Mail eintragen";
export const LINK_ERSETZT = "Erneut senden: Die Person erhält einen neuen Link, um ihr Passwort zu setzen. Ein neuer Link ersetzt den alten — ältere Links gelten nicht mehr.";
export const GEBURTSTAG_UNGUELTIG = "Geburtstag: kein gültiges Datum (Jahr ab 1900, nicht in der Zukunft).";

const sauber = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();

/** null = der Name darf so gespeichert werden ; sonst der Grund. */
export function nameUrteil(v) {
  const n = sauber(v);
  if (!n) return NAME_LEER;
  if (n === NEUER_MITARBEITER_NAME) return NAME_PLATZHALTER;
  return null;
}
export const nameNormal = (v) => sauber(v);

/** null = « Einladen » darf ; sonst der Grund (deutsch, für den Titel / Hinweis). */
export function einladenSperre(m) {
  if (!m || nameUrteil(m.name)) return EINLADEN_OHNE_NAME;
  if (!sauber(m.email)) return EINLADEN_OHNE_MAIL;
  return null;
}

// ---------------------------------------------------------------
//  Die laufenden Schreibvorgänge der Zeilen — die Einladung wartet auf sie,
//  und sie kennt den zuletzt geschriebenen Wert (die Fiche im Klick ist
//  älter als der blur, der ihn gerade schreibt).
// ---------------------------------------------------------------
const offen = new Set();
const zuletzt = new Map();   // id → { feld: wert }

export function ausstehendMerken(p, { id, feld, wert } = {}) {
  if (id && feld) zuletzt.set(id, { ...(zuletzt.get(id) || {}), [feld]: wert });
  const q = Promise.resolve(p).catch(() => false);
  offen.add(q);
  q.then((ok) => {
    offen.delete(q);
    if (ok !== true && id && feld) { const z = { ...(zuletzt.get(id) || {}) }; delete z[feld]; zuletzt.set(id, z); }
  });
  return p;
}
export async function ausstehendAbwarten() {
  while (offen.size) await Promise.all([...offen]);
}
/** Die Fiche, wie sie nach den laufenden Schreibvorgängen aussieht. */
export const ficheNachSchreiben = (m) => (m && m.id ? { ...m, ...(zuletzt.get(m.id) || {}) } : m);
export function _maAnlageLeeren() { offen.clear(); zuletzt.clear(); }

// ---------------------------------------------------------------
//  Geburtstag — der Entwurf des Datumsfeldes.
// ---------------------------------------------------------------
/** Ein `onChange` → { entwurf, schreiben (null = nichts), fehler (null = nichts) }. */
export function geburtstagSchritt(roh, heute) {
  const v = String(roh == null ? "" : roh).trim();
  if (!v) return { entwurf: v, schreiben: null, fehler: null };   // leeren : erst beim Verlassen
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return { entwurf: v, schreiben: null, fehler: null };
  if (+m[1] < 1900) return { entwurf: v, schreiben: null, fehler: null };   // das Jahr wird noch getippt
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v || (heute && v > heute))
    return { entwurf: v, schreiben: null, fehler: GEBURTSTAG_UNGUELTIG };
  return { entwurf: v, schreiben: v, fehler: null };
}
/** Beim Verlassen : "" wenn geleert und ein Datum gespeichert war ; sonst null. */
export function geburtstagBeimVerlassen(entwurf, gespeichert) {
  return entwurf === "" && gespeichert ? "" : null;
}
