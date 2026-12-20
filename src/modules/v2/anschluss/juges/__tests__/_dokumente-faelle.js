// V2-RACCORD LOT 4c · CAS D'ÉQUIVALENCE du dossier personnel (données seules) — `maPlanbarOhneLohn` ↔ verwaltung/logic.js
// `maPlanbar(maDokumente, dokumentTypen, funktionen, now, einstellungen, { maId })` (profil sans masque médical, lecture
// de state:verwaltung réussie, clés de la maison AUS sauf indication). On compare `planbar` (et `gesperrteFunktionen`).
// `now` : Date locale à midi du jour donné. Types et pièces inventés.
const SIPO = { id: "t-sipo", name: "Prüfungsschein Sicherungsposten", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["100"] };
const SAKRA = { id: "t-sakra", name: "Prüfungsschein SAKRA", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["150"] };
const ERSTE = { id: "t-eh", name: "Erste Hilfe", kategorie: "schulung", pflicht: true };
const BAHNARZT = { id: "t-ba", name: "Bahnärztliche Untersuchung", kategorie: "qualifikation", pflicht: true };
const NUR_INFO = { id: "t-info", name: "Info", kategorie: "sonstiges" };
const TYPEN = [SIPO, SAKRA, ERSTE, BAHNARZT, NUR_INFO];
const G = (x) => ({ id: "d1", typId: "t-sipo", ablaufAm: "2027-06-30", pruefung: { status: "geprueft" }, createdAt: "2026-10-01T10:00:00Z", ...x });
const OK_PFLICHT = [G({ id: "p1", typId: "t-eh" }), G({ id: "p2", typId: "t-ba" })];
const T = "2026-12-16";

export const DOKUMENT_FAELLE = [
  { id: "D01", warum: "aucune pièce, régime par défaut (nur_abgelaufen)", docs: [], typen: TYPEN, fn: ["100"], tag: T, erwartet: true },
  { id: "D02", warum: "aucune pièce, régime auch_fehlend", docs: [], typen: TYPEN, fn: ["100"], tag: T, einst: { dokumentRegel: "auch_fehlend" }, erwartet: false },
  { id: "D03", warum: "SIPO valable et contrôlé", docs: [G(), ...OK_PFLICHT], typen: TYPEN, fn: ["100"], tag: T, einst: { dokumentRegel: "auch_fehlend" }, erwartet: true },
  { id: "D04", warum: "SIPO expiré la veille", docs: [G({ ablaufAm: "2026-12-15" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: false },
  { id: "D05", warum: "SIPO expirant le jour même", docs: [G({ ablaufAm: "2026-12-16" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: true },
  { id: "D06", warum: "SIPO sans date de fin", docs: [G({ ablaufAm: null })], typen: TYPEN, fn: ["100"], tag: T, erwartet: true },
  { id: "D07", warum: "SIPO non contrôlé (après le Stichtag)", docs: [G({ pruefung: null, createdAt: "2026-09-01T10:00:00Z" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: false },
  { id: "D08", warum: "SIPO de Bestand (avant 04.08.2026) sans contrôle : vaut contrôlé", docs: [G({ pruefung: null, createdAt: "2026-07-01T10:00:00Z" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: true },
  { id: "D09", warum: "contrôle « unklar »", docs: [G({ pruefung: { status: "unklar" } })], typen: TYPEN, fn: ["100"], tag: T, erwartet: false },
  { id: "D10", warum: "contrôle « ungueltig »", docs: [G({ pruefung: { status: "ungueltig" } })], typen: TYPEN, fn: ["100"], tag: T, erwartet: false },
  { id: "D11", warum: "renouvellement : ancien expiré + nouveau valable", docs: [G({ id: "alt", ablaufAm: "2026-01-01" }), G({ id: "neu" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: true },
  { id: "D12", warum: "pièce supprimée : ne compte pas (nur_abgelaufen → planbar)", docs: [G({ ablaufAm: "2026-01-01", deletedAt: "2026-12-01T10:00:00Z" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: true },
  { id: "D13", warum: "SIPO expiré, mais question pour 150 seulement", docs: [G({ ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["150"], tag: T, erwartet: true },
  { id: "D14", warum: "SAKRA expiré, question 150", docs: [G({ typId: "t-sakra", ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["150"], tag: T, erwartet: false },
  { id: "D15", warum: "libellé « 100 SI »", docs: [G({ ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["100 SI"], tag: T, erwartet: false },
  { id: "D16", warum: "Pflicht Erste Hilfe expirée : ferme toutes les fonctions", docs: [G({ typId: "t-eh", ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["150"], tag: T, erwartet: false, gesperrt: [] },
  { id: "D17", warum: "Pflicht Erste Hilfe expirée, aussi pour Helfer", docs: [G({ typId: "t-eh", ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["200"], tag: T, erwartet: false },
  { id: "D18", warum: "Pflicht Bahnarzt expiré : Helfer (200) exempté", docs: [G({ typId: "t-ba", ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["200"], tag: T, erwartet: true },
  { id: "D19", warum: "Pflicht Bahnarzt expiré : SAS (300) exempté", docs: [G({ typId: "t-ba", ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["300"], tag: T, erwartet: true },
  { id: "D20", warum: "Pflicht Bahnarzt expiré : Sipo (100) fermé", docs: [G({ typId: "t-ba", ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: false },
  { id: "D21", warum: "Pflicht Bahnarzt manquant, auch_fehlend, Helfer : exempté", docs: [G({ typId: "t-eh" })], typen: TYPEN, fn: ["200"], tag: T, einst: { dokumentRegel: "auch_fehlend" }, erwartet: true },
  { id: "D22", warum: "Pflicht Bahnarzt manquant, auch_fehlend, Sipo : fermé", docs: [G(), G({ id: "p1", typId: "t-eh" })], typen: TYPEN, fn: ["100"], tag: T, einst: { dokumentRegel: "auch_fehlend" }, erwartet: false },
  { id: "D23", warum: "type sans exigence (Info) expiré : ne compte pas", docs: [G({ typId: "t-info", ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: true },
  { id: "D24", warum: "pièce d'un type inconnu", docs: [G({ typId: "t-xyz", ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: true },
  { id: "D25", warum: "régime inconnu → défaut nur_abgelaufen", docs: [], typen: TYPEN, fn: ["100"], tag: T, einst: { dokumentRegel: "streng?" }, erwartet: true },
  { id: "D26", warum: "deux fonctions, une seule fermée : gesperrteFunktionen = [150]", docs: [G(), G({ id: "d2", typId: "t-sakra", ablaufAm: "2026-01-01" })], typen: TYPEN, fn: ["100", "150"], tag: T, erwartet: false, gesperrt: ["150"] },
  { id: "D27", warum: "fin le 31.12, jugé le 01.01 suivant", docs: [G({ ablaufAm: "2026-12-31" })], typen: TYPEN, fn: ["100"], tag: "2027-01-01", erwartet: false },
  { id: "D28", warum: "fin le 31.12, jugé le 31.12", docs: [G({ ablaufAm: "2026-12-31" })], typen: TYPEN, fn: ["100"], tag: "2026-12-31", erwartet: true },
  { id: "D29", warum: "fin stockée avec heure (minuit Berlin = 23:00Z la veille) : lue en heure locale", docs: [G({ ablaufAm: "2026-12-15T23:00:00Z" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: { UTC: false, "Europe/Berlin": true } },   // comme la maison : échéance lue en heure LOCALE
  { id: "D30", warum: "renouvellement non contrôlé + ancien expiré : bloque (aucun exemplaire ne satisfait)", docs: [G({ id: "alt", ablaufAm: "2026-01-01" }), G({ id: "neu", pruefung: null, createdAt: "2026-11-01T10:00:00Z" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: false },
  { id: "D31", warum: "contrôle explicite « geprueft » sur une pièce récente", docs: [G({ createdAt: "2026-12-01T10:00:00Z" })], typen: TYPEN, fn: ["100"], tag: T, erwartet: true },
  { id: "D32", warum: "aucune fonction demandée (null) : la question « pour quelqu'un »", docs: [G({ ablaufAm: "2026-01-01" })], typen: TYPEN, fn: null, tag: T, erwartet: false },
];
