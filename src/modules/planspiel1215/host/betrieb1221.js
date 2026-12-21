// ============================================================
//  HOTFIX 21.12.2026 (Chef, capture téléphone, tiroir « Zeichen · Flüsse » : « Drähte 165, Folgen 44, Signale 26 …
//  Netz-Verlauf : in 7 Tagen nichts gelaufen … Seit deinem letzten Blick : 0 » — « Est-ce que l'administrateur sait exactement ce
//  qui se passe dans l'app ? ») — clé fix:planspiel_flux_sinn_1221, AUS.
//  CAUSE DU 0 (lu en base prod, lecture seule, 21.12) : « Was passiert ist » ne lisait QUE le Netz-Motor (netz_zwilling_verlauf :
//  tagesbericht_netz_vorschlaege, netz_motor_vorgaenge, netz_motor_aktionen) — 2 Vorschläge, 4 Vorgänge, 3 Aktionen en tout, la
//  dernière le 10.12. L'activité réelle de l'app est dans le journal (event_log, quelle_key = 'verlauf', porte verlauf_seite) :
//  835 entrées métier sur 7 jours. Drähte / Folgen / Signale sont des comptes de CATALOGUE (le câblage), constants.
//  AN : l'hôte lit le journal des 7 derniers jours par LA porte de l'app (tabelleLesen, la lecture de l'écran Verlauf ; rien
//  d'écrit) et ce module le range par MÉTIER : chaque ligne dit d'où vers où (quartier → quartier), combien (7 jours, 24 h),
//  l'état (läuft / wartet / erledigt / blockiert) et l'écran de l'app à ouvrir. Le Netz-Motor (déjà lu) devient la ligne
//  « Autopilot ». La paie : jamais (lesen/fil.js#filZeile la retire, seulement comptée) ; une absence : jamais son type ni son motif.
//  Pur pour le calcul (betriebAus) ; betriebAnlegen pose l'accesseur sur PL_APP (non énumérable : Object.keys inchangé).
//  AUS : spaet.js n'appelle rien d'ici, la ville est celle d'hier à l'octet.
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";
import { filZeile, aktionWort, DOMAENE_GEBAEUDE } from "../lesen/fil.js";

export const FIX_FLUSS_SINN_SCHALTER = "fix:planspiel_flux_sinn_1221";
export const BETRIEB_TAGE = 7;
export const BETRIEB_MAX = 1500;           // 835 entrées / 7 jours en prod (21.12) : trois pages de 500 au plus
export const BETRIEB_NEU_MS = 180000;      // relire au plus toutes les 3 min, seulement tant que la ville vit (elle interroge `fluss`)

/** La clé, lue dans la carte read_from déjà chargée (lecture locale, synchrone). */
export function flussSinnAn(karte = readFromKarte) {
  try { const k = karte(); const v = k && typeof k === "object" ? k[FIX_FLUSS_SINN_SCHALTER] : null; return v === "an" || v === "ein"; } catch { return false; }
}

/** Les métiers (l'ordre du panneau). */
export const BEREICHE = Object.freeze([
  { k: "personal", name: "Personal und Schichten" },
  { k: "material", name: "Material" },
  { k: "fahrzeuge", name: "Fahrzeuge und Kraftstoff" },
  { k: "unterkunft", name: "Unterkunft" },
  { k: "fristen", name: "Fristen und Dokumente" },
  { k: "freigaben", name: "Freigaben" },
  { k: "auftraege", name: "Aufgaben und Nachrichten" },
  { k: "projekte", name: "Projekte" },
  { k: "autopilot", name: "Autopilot" },
]);
const BEREICH_NAME = Object.fromEntries(BEREICHE.map((b) => [b.k, b.name]));

const txt = (v) => (v == null ? "" : String(v)).trim();
const low = (v) => txt(v).toLowerCase();
const zahlWort = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;

/*
 * Les LIGNES métier. Chaque ligne : bereich, von → nach (bouts de la ville : un profil, « @netz », « @haende »), l'écran de l'app
 * (view, ANSICHT_LABEL), `teil(dom, akt, e)` → le compteur de la ligne que l'entrée fait monter (null : pas cette ligne),
 * `satz(c)` (c = compteurs, c.n le total) et `zustand(c)`. `immer` : la ligne reste affichée à 0 (« Diese Woche keine … »).
 */
const ABWESEND = /krank|urlaub|abwesen|au_/;
const ZEILEN = [
  { k: "abwesend", bereich: "personal", von: "mitarbeiter", nach: "einsatzleiter", view: "abwesenheiten", immer: true,
    leer: "Diese Woche keine Abwesenheit gemeldet",
    teil: (d, a, e, z) => (z.geschuetzt || d === "abwesenheit" ? "n" : null),
    satz: (c) => `${zahlWort(c.n, "Abwesenheit gemeldet", "Abwesenheiten gemeldet")} → Wochenplan`,
    zustand: () => "wartet" },
  { k: "bestaetigung", bereich: "personal", von: "mitarbeiter", nach: "einsatzleiter", view: "unbest", immer: true,
    leer: "Diese Woche keine Schicht bestätigt oder abgelehnt",
    teil: (d, a) => (!/^bestaetigung/.test(d) ? null : /abgelehnt/.test(a) ? "ab" : /woche/.test(a) ? "woche" : /pendeln/.test(a) ? "pendeln" : /bestaetigt/.test(a) ? "ok" : "sonst"),
    satz: (c) => [c.ok && zahlWort(c.ok, "Schicht bestätigt", "Schichten bestätigt"), c.ab && `${c.ab} abgelehnt → Ersatz im Wochenplan`,
      c.woche && zahlWort(c.woche, "Woche bestätigt", "Wochen bestätigt"), c.pendeln && `${c.pendeln} Pendeln gemeldet`, c.sonst && `${c.sonst} weitere Rückmeldungen`].filter(Boolean).join(", "),
    zustand: (c) => (c.ab ? "wartet" : "erledigt") },
  { k: "wochenplan", bereich: "personal", von: "einsatzleiter", nach: "mitarbeiter", view: "plan", immer: true,
    leer: "Diese Woche keine Änderung am Wochenplan",
    teil: (d, a) => (!/^(plan|planung|einsatzsteuerung|plan_index)$/.test(d) || /material|kontingent/.test(a) ? null
      : /zugewiesen/.test(a) ? "zu" : /entfernt/.test(a) ? "weg" : /freigegeben|freigabe/.test(a) ? "frei" : "aend"),
    satz: (c) => "Wochenplan: " + [c.zu && zahlWort(c.zu, "Schicht zugewiesen", "Schichten zugewiesen"), c.weg && `${c.weg} entfernt`,
      c.aend && zahlWort(c.aend, "Änderung übertragen", "Änderungen übertragen"), c.frei && zahlWort(c.frei, "Kasten freigegeben", "Kästen freigegeben")].filter(Boolean).join(", "),
    zustand: (c, j) => (j.n24 ? "läuft" : "erledigt") },
  { k: "baustelle", bereich: "personal", von: "mitarbeiter", nach: "teamleiter", view: "durchfuehrung",
    teil: (d, a) => (d === "antraege" && /checkin/.test(a) ? "checkin" : /^(durchfuehrung|praesenz|terrain|tagesbericht)$/.test(d) ? (/ist/.test(a) ? "ist" : "sonst") : null),
    satz: (c) => "Auf der Baustelle: " + [c.checkin && zahlWort(c.checkin, "Check-in", "Check-ins"), c.ist && zahlWort(c.ist, "Ist-Meldung", "Ist-Meldungen"), c.sonst && zahlWort(c.sonst, "Meldung", "Meldungen")].filter(Boolean).join(", "),
    zustand: (c, j) => (j.n24 ? "läuft" : "erledigt") },
  { k: "antrag", bereich: "personal", von: "mitarbeiter", nach: "verwaltung", view: "antr",
    teil: (d, a, e, z) => (/^(antraege|sonstige_antraege)$/.test(d) && !z.geschuetzt && !/checkin/.test(a) ? "n" : null),
    satz: (c) => `${zahlWort(c.n, "Antrag eingereicht", "Anträge eingereicht")} → Verwaltung`, zustand: () => "wartet" },
  { k: "personal", bereich: "personal", von: "verwaltung", nach: "mitarbeiter", view: "stamm",
    teil: (d, a) => (/^(stammdaten|personal|personalakte|akten|akte|zugaenge|rechte|verwaltung|verw)$/.test(d) ? (/angelegt/.test(a) ? "neu" : /eingeladen/.test(a) ? "ein" : "aend") : null),
    satz: (c) => "Personalakten: " + [c.neu && `${c.neu} neu angelegt`, c.ein && zahlWort(c.ein, "Zugang eingeladen", "Zugänge eingeladen"), c.aend && zahlWort(c.aend, "Änderung", "Änderungen")].filter(Boolean).join(", "),
    zustand: () => "erledigt" },
  { k: "material", bereich: "material", von: "material", nach: "einsatzleiter", view: "material", immer: true,
    leer: "Diese Woche keine Materialbewegung",
    teil: (d, a) => (d === "material" ? (/fehl|bestell|anforder|nachschub/.test(a) ? "fehlt" : "beweg") : /material/.test(a) ? "zu" : null),
    satz: (c) => "Material: " + [c.fehlt && `${c.fehlt} fehlt / Bestellung wartet`, c.zu && zahlWort(c.zu, "Zuordnung zur Baustelle", "Zuordnungen zu Baustellen"), c.beweg && zahlWort(c.beweg, "Bewegung", "Bewegungen")].filter(Boolean).join(", "),
    zustand: (c) => (c.fehlt ? "wartet" : "erledigt") },
  { k: "kraftstoff", bereich: "fahrzeuge", von: "mitarbeiter", nach: "kraftstoff", view: "fuel", immer: true,
    leer: "Diese Woche keine Kraftstoff-Anfrage",
    teil: (d, a) => (!/^(kraftstoff|fuelreq|fuelwk)$/.test(d) || /beleg|archiv/.test(a) ? null : /eingereicht/.test(a) ? "ein" : /angenommen|genehmigt/.test(a) ? "an" : /abgelehnt/.test(a) ? "ab" : "sonst"),
    satz: (c) => { const off = Math.max(0, (c.ein || 0) - (c.an || 0) - (c.ab || 0)); return "Kraftstoff-Anfragen: " + [c.ein && `${c.ein} eingereicht`, c.an && `${c.an} angenommen`, c.ab && `${c.ab} abgelehnt`, off && `${off} warten auf Freigabe`, c.sonst && zahlWort(c.sonst, "Korrektur", "Korrekturen")].filter(Boolean).join(", "); },
    zustand: (c) => ((c.ein || 0) > (c.an || 0) + (c.ab || 0) ? "wartet" : "erledigt") },
  { k: "tankbeleg", bereich: "fahrzeuge", von: "mitarbeiter", nach: "kraftstoff", view: "fuel", immer: true,
    leer: "Diese Woche kein Tankbeleg",
    teil: (d, a) => (/^(tankbelege|tankbelegzuordnung)$/.test(d) || (d === "kraftstoff" && /beleg|archiv/.test(a)) ? (/doppel|abgelehnt/.test(a) ? "ab" : /archiv/.test(a) ? "archiv" : /zugeordnet|zuordnung/.test(a) ? "zu" : "ein") : null),
    satz: (c) => "Tankbelege: " + [c.ein && `${c.ein} eingereicht`, c.zu && `${c.zu} zugeordnet`, c.ab && `${c.ab} abgelehnt (doppelt)`, c.archiv && zahlWort(c.archiv, "Woche archiviert", "Wochen archiviert")].filter(Boolean).join(", "),
    zustand: (c) => (!c.archiv && (c.ein || 0) > (c.zu || 0) + (c.ab || 0) ? "wartet" : "erledigt") },
  { k: "fuhrpark", bereich: "fahrzeuge", von: "fuhrpark", nach: "einsatzleiter", view: "fzliste",
    teil: (d) => (/^(fuhrpark|fahrzeug|fahrgemeinschaft)$/.test(d) ? "n" : null),
    satz: (c) => `Fahrzeuge und Fahrten: ${zahlWort(c.n, "Vorgang", "Vorgänge")}`, zustand: (c, j) => (j.n24 ? "läuft" : "erledigt") },
  { k: "unterkunft", bereich: "unterkunft", von: "unterkunft", nach: "einsatzleiter", view: "unterkunft", immer: true,
    leer: "Diese Woche keine Änderung bei den Unterkünften",
    teil: (d, a) => (/^(unterkunft|bett)$/.test(d) ? (/entscheidung/.test(a) ? "ent" : "sonst") : null),
    satz: (c) => "Unterkunft: " + [c.ent && zahlWort(c.ent, "Entscheidung festgehalten", "Entscheidungen festgehalten"), c.sonst && zahlWort(c.sonst, "Änderung", "Änderungen")].filter(Boolean).join(", "),
    zustand: () => "erledigt" },
  { k: "dokumente", bereich: "fristen", von: "verwaltung", nach: "mitarbeiter", view: "dokumente", immer: true,
    leer: "Diese Woche keine Frist und kein Dokument",
    teil: (d, a) => (/^(dateien|dokumente|dokument|dokumentation|dokumentation_regeln|qualis|nachweis|schulungen)$/.test(d) || /frist|ablauf_warn/.test(a)
      ? (/frist|ablauf|warn/.test(a) ? "frist" : /register|saat/.test(a) ? "reg" : /erzeugt|ausgang/.test(a) ? "aus" : "sonst") : null),
    satz: (c) => "Dokumente: " + [c.frist && zahlWort(c.frist, "Frist-Warnung", "Frist-Warnungen"), c.reg && `${c.reg} im Register erfasst`, c.aus && zahlWort(c.aus, "Ausgangsdokument erzeugt", "Ausgangsdokumente erzeugt"), c.sonst && zahlWort(c.sonst, "Änderung", "Änderungen")].filter(Boolean).join(", "),
    zustand: (c) => (c.frist ? "wartet" : "erledigt") },
  { k: "freigabe", bereich: "freigaben", von: "einsatzleiter", nach: "chefin", view: "plan",
    teil: (d, a) => ((/^(plan|planung)$/.test(d) && /kontingent/.test(a)) || /^(qm_freigaben|ln|nachtraege|nachtrag)$/.test(d) ? (/zurueck|abgelehnt/.test(a) ? "zurueck" : "frei") : null),
    satz: (c) => "Freigaben: " + [c.frei && zahlWort(c.frei, "Freigabe", "Freigaben"), c.zurueck && `${c.zurueck} zurückgenommen oder abgelehnt`].filter(Boolean).join(", "),
    zustand: (c) => (c.zurueck ? "blockiert" : "erledigt") },
  { k: "notation", bereich: "freigaben", von: "qm", nach: "einsatzleiter", view: "notation",
    teil: (d) => (/^(notation|erfahrung|lehren)$/.test(d) ? "n" : null),
    satz: (c) => `Notation: ${zahlWort(c.n, "Bewertung vorgeschlagen", "Bewertungen vorgeschlagen")} → warten auf Stellungnahme`, zustand: () => "wartet" },
  { k: "aufgaben", bereich: "auftraege", von: "einsatzleiter", nach: "mitarbeiter", view: "todosall",
    teil: (d, a) => (/^(koordination|aufgabenerinnerung|aufgabenerinnerung_zurueck|nachfassen)$/.test(d) ? (/erinner/.test(a) ? "erinn" : "sonst") : /^(chat|dispomsgs|dispoteam|komm|anschlaege|brett)$/.test(d) || /nachricht/.test(a) ? "msg" : null),
    satz: (c) => [c.erinn && zahlWort(c.erinn, "Aufgabe erinnert", "Aufgaben erinnert"), c.sonst && zahlWort(c.sonst, "Aufgabe", "Aufgaben"), c.msg && zahlWort(c.msg, "Nachricht gesendet", "Nachrichten gesendet")].filter(Boolean).join(", "),
    zustand: (c) => (c.erinn ? "wartet" : "erledigt") },
  { k: "projekte", bereich: "projekte", von: "projektmanager", nach: "einsatzleiter", view: "projekte",
    teil: (d) => (/^(projekte|projekt|kundenkataloge|projektierung|dossier|dossiers)$/.test(d) ? "n" : null),
    satz: (c) => `Projekte und Dossiers: ${zahlWort(c.n, "Vorgang", "Vorgänge")}`, zustand: (c, j) => (j.n24 ? "läuft" : "erledigt") },
];
// le reste, rangé par le bâtiment du domaine (lesen/fil.js DOMAENE_GEBAEUDE) — jamais deviné au-delà
const REST_BEREICH = { woche: "personal", rathaus: "personal", portal: "personal", unfall: "personal", projekte: "projekte", garage: "fahrzeuge",
  strassen: "fahrzeuge", tankstelle: "fahrzeuge", gaestehaeuser: "unterkunft", lager: "material", schule: "fristen", markt: "auftraege",
  post: "auftraege", zuege: "autopilot", zentrale: "autopilot", kiosk: "autopilot", entscheidungen: "freigaben", hinterhof: "freigaben" };
const REST_VIEW = { personal: "verlauf", projekte: "projekte", fahrzeuge: "fzliste", unterkunft: "unterkunft", material: "material", fristen: "dokumente",
  auftraege: "todosall", autopilot: "entscheidungen", freigaben: "entscheidungen" };
const REST_ENDE = { personal: ["verwaltung", "mitarbeiter"], projekte: ["projektmanager", "einsatzleiter"], fahrzeuge: ["fuhrpark", "einsatzleiter"],
  unterkunft: ["unterkunft", "einsatzleiter"], material: ["material", "einsatzleiter"], fristen: ["verwaltung", "mitarbeiter"],
  auftraege: ["einsatzleiter", "mitarbeiter"], autopilot: ["@netz", "@haende"], freigaben: ["einsatzleiter", "chefin"] };

const zeit = (iso) => { const t = Date.parse(txt(iso)); return Number.isFinite(t) ? t : null; };
const objOk = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const SCHUTZ = /(lohn|paie|vorschuss|abwesen|krank|urlaub)/i;

/** Le mot d'un geste, avec ses umlauts (certains libellés du journal sont stockés sans : « bestaetigt »). */
const UMLAUT = [[/bestaetig/g, "bestätig"], [/Bestaetig/g, "Bestätig"], [/geaendert/g, "geändert"], [/aenderung/g, "änderung"], [/Aenderung/g, "Änderung"],
  [/uebernommen/g, "übernommen"], [/uebertragen/g, "übertragen"], [/zurueck/g, "zurück"], [/Ueber/g, "Über"], [/pruef/g, "prüf"], [/Pruef/g, "Prüf"]];
const wortVon = (a) => UMLAUT.reduce((s, [r, n]) => s.replace(r, n), aktionWort(a) || "");
/** Une entrée du journal → { zeile, teil } ou null (paie, technique, cloche, démo : jamais). */
export function einordnen(e) {
  // « dateien » est de la technique pour le fil du haut (lesen/fil.js) ; ses gestes métier (registre des documents, documents
  // de sortie) comptent ici dans « Fristen und Dokumente » — jamais un document de la paie
  if (low(e && e.domaene) === "dateien" && !e.demo && /dokument|register|ausgang|nachweis|frist/.test(low(e.aktion)) && !SCHUTZ.test(low(e.aktion))) {
    return { zeile: "dokumente", teil: /frist|ablauf/.test(low(e.aktion)) ? "frist" : /register|saat/.test(low(e.aktion)) ? "reg" : /erzeugt|ausgang/.test(low(e.aktion)) ? "aus" : "sonst", wort: wortVon(e.aktion) || "Dokument" };
  }
  const z = filZeile(e);
  if (!z || z.aus) return null;
  const d = low(e.domaene), a = low(e.aktion);
  for (const Z of ZEILEN) { const t = Z.teil(d, a, e, z); if (t) return { zeile: Z.k, teil: t, wort: z.geschuetzt ? "Abwesenheit gemeldet" : wortVon(e.aktion) || "Eintrag" }; }
  const g = DOMAENE_GEBAEUDE[d], b = (g && REST_BEREICH[g]) || null;
  if (!b) return { zeile: "rest:sonst", teil: "n", wort: wortVon(e.aktion) || "Eintrag" };
  return { zeile: `rest:${b}`, teil: "n", wort: wortVon(e.aktion) || "Eintrag" };
}

/** Le Netz-Motor (déjà lu par l'hôte, steuerungRepository.verlauf) → la ligne Autopilot. */
function autopilotZeile(netz, von, bis, tag) {
  const Z = { k: "autopilot", bereich: "autopilot", von: "@netz", nach: "@haende", view: "entscheidungen" };
  if (!objOk(netz) || netz.fehler || (!Array.isArray(netz.vorschlaege) && !Array.isArray(netz.vorgaenge) && !Array.isArray(netz.aktionen))) {
    return { zeile: { ...Z, n: null, n24: null, satz: "Autopilot: nicht gelesen", zustand: null, gelesen: false }, ereignisse: [] };
  }
  const E = [], c = { vor: 0, auf: 0, zu: 0, akt: 0, offen: 0 }; let n24 = 0, letzte = null;
  const dazu = (t, k, wort) => { if (t == null) return; if (letzte == null || t > letzte) letzte = t; if (t < von || t > bis) return; c[k] += 1; if (t >= tag) n24 += 1; E.push({ t, zeile: "autopilot", bereich: "autopilot", von: Z.von, nach: Z.nach, wort }); };
  for (const v of netz.vorschlaege || []) if (objOk(v) && !SCHUTZ.test(txt(v.quelle))) dazu(zeit(v.erstellt_am), "vor", "Vorschlag gemacht");
  for (const v of netz.vorgaenge || []) { if (!objOk(v) || SCHUTZ.test(txt(v.signal))) continue; dazu(zeit(v.eroeffnet_am), "auf", "Vorgang geöffnet"); if (v.stand === "offen") c.offen += 1; else dazu(zeit(v.geschlossen_am), "zu", "Vorgang erledigt"); }
  for (const a of netz.aktionen || []) if (objOk(a) && a.simuliert !== true && !SCHUTZ.test(txt(a.signal)) && a.erledigt_am) dazu(zeit(a.erledigt_am), "akt", "Aktion ausgeführt");
  const n = c.vor + c.auf + c.zu + c.akt;
  const satz = n ? "Autopilot: " + [`${c.vor} ${c.vor === 1 ? "Vorschlag" : "Vorschläge"}`, `${c.akt} ausgeführt`, c.auf && `${c.auf} Vorgänge geöffnet`, c.zu && `${c.zu} erledigt`].filter(Boolean).join(", ")
    : `Autopilot: diese Woche nichts vorgeschlagen und nichts ausgeführt${letzte != null ? ` (zuletzt ${datum(letzte)})` : ""}`;
  return { zeile: { ...Z, n, n24, satz, zustand: c.offen ? "wartet" : n ? (n24 ? "läuft" : "erledigt") : null, gelesen: true, leer: !n }, ereignisse: E };
}

const DATUM = (() => { try { return new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" }); } catch { return null; } })();
/** TT.MM.JJJJ, heure de Berlin. */
export function datum(t) { const d = new Date(t); if (Number.isNaN(d.getTime())) return ""; return DATUM ? DATUM.format(d) : d.toISOString().slice(0, 10).split("-").reverse().join("."); }

/**
 * Le panneau « Was gerade im Betrieb läuft ».
 * verlauf : les entrées du journal lues (null = pas lu, la lecture a échoué) ; netz : le Verlauf du Netz-Motor (q.netzVerlauf) ;
 * jetzt : l'instant (ms). → { gelesen, von, bis, tage, zeilen: [...], bereiche: [{ k, name, n, zeilen: [k…] }], ereignisse: [...] }.
 * Une ligne : { k, bereich, bereichName, von, nach, view, n, n24, satz, zustand, leer, gelesen }.
 */
export function betriebAus({ verlauf = null, netz = null, jetzt = null, tage = BETRIEB_TAGE, liest = false } = {}) {
  if (!Number.isFinite(jetzt)) return null;
  const bis = jetzt, von = jetzt - tage * 86400000, tag = jetzt - 86400000;
  const gelesen = Array.isArray(verlauf);
  const zaehler = new Map(), ereignisse = [], gesehen = new Set();
  if (gelesen) {
    for (const e of verlauf) {
      if (!objOk(e) || e.demo) continue;
      const id = txt(e.id); if (id) { if (gesehen.has(id)) continue; gesehen.add(id); }
      const t = zeit(e.ts); if (t == null || t < von || t > bis) continue;
      const o = einordnen(e); if (!o) continue;
      let c = zaehler.get(o.zeile); if (!c) { c = { n: 0, n24: 0, teile: {} }; zaehler.set(o.zeile, c); }
      c.n += 1; if (t >= tag) c.n24 += 1; c.teile[o.teil] = (c.teile[o.teil] || 0) + 1;
      const Z = ZEILEN.find((x) => x.k === o.zeile), b = Z ? Z.bereich : o.zeile.slice(5), ende = Z ? [Z.von, Z.nach] : REST_ENDE[b] || ["verwaltung", "einsatzleiter"];
      ereignisse.push({ t, zeile: o.zeile, bereich: b === "sonst" ? "personal" : b, von: ende[0], nach: ende[1], wort: o.wort });
    }
  }
  const zeilen = [];
  for (const Z of ZEILEN) {
    const c = zaehler.get(Z.k);
    if (!c && !Z.immer) continue;
    const basis = { k: Z.k, bereich: Z.bereich, bereichName: BEREICH_NAME[Z.bereich], von: Z.von, nach: Z.nach, view: Z.view };
    if (!gelesen) { zeilen.push({ ...basis, n: null, n24: null, satz: liest ? "wird gelesen …" : "nicht gelesen", zustand: null, leer: false, gelesen: false, liest: !!liest }); continue; }
    if (!c) { zeilen.push({ ...basis, n: 0, n24: 0, satz: Z.leer, zustand: null, leer: true, gelesen: true }); continue; }
    const cc = { n: c.n, ...c.teile }; const j = { n24: c.n24 };
    zeilen.push({ ...basis, n: c.n, n24: c.n24, satz: Z.satz(cc), zustand: Z.zustand(cc, j), leer: false, gelesen: true });
  }
  for (const [k, c] of zaehler) {
    if (!k.startsWith("rest:")) continue;
    const b = k.slice(5) === "sonst" ? "personal" : k.slice(5), ende = REST_ENDE[b];
    zeilen.push({ k, bereich: b, bereichName: BEREICH_NAME[b], von: ende[0], nach: ende[1], view: REST_VIEW[b] || "verlauf", n: c.n, n24: c.n24,
      satz: `Weitere Einträge im Bereich ${BEREICH_NAME[b]}: ${c.n}`, zustand: c.n24 ? "läuft" : "erledigt", leer: false, gelesen: true });
  }
  for (const b of BEREICHE) {   // un métier sans aucune ligne : il le dit en clair (jamais un vide muet)
    if (b.k === "autopilot" || zeilen.some((z) => z.bereich === b.k)) continue; const ende = REST_ENDE[b.k];
    zeilen.push({ k: `leer:${b.k}`, bereich: b.k, bereichName: b.name, von: ende[0], nach: ende[1], view: REST_VIEW[b.k] || "verlauf", n: gelesen ? 0 : null, n24: gelesen ? 0 : null,
      satz: gelesen ? `Diese Woche nichts im Bereich ${b.name}` : liest ? "wird gelesen …" : "nicht gelesen", zustand: null, leer: gelesen, gelesen });
  }
  const ap = autopilotZeile(netz, von, bis, tag);
  zeilen.push({ ...ap.zeile, bereichName: BEREICH_NAME.autopilot });
  ereignisse.push(...ap.ereignisse);
  ereignisse.sort((x, y) => x.t - y.t);
  const bereiche = BEREICHE.map((b) => { const z = zeilen.filter((x) => x.bereich === b.k); return { k: b.k, name: b.name, n: z.some((x) => x.n == null) ? null : z.reduce((s, x) => s + x.n, 0), zeilen: z.map((x) => x.k) }; });
  return { gelesen, liest: !gelesen && !!liest, von, bis, tage, zeilen, bereiche, ereignisse };
}

// ---------------------------------------------------------------- hôte
/** Les portes de lecture (remplacées par les bancs). La seule lecture est celle de l'écran Verlauf de l'app. */
export const BETRIEB_PORTEN = Object.freeze({
  lesbar: async () => {
    const [{ verlaufGanzAus }, { verlaufModus }] = await Promise.all([import("../../../lib/verlaufGanzAus.js"), import("../../../lib/verlaufTabelle.js")]);
    if (verlaufGanzAus()) return false;
    const m = verlaufModus();
    return m === "tables" || m === "dual";
  },
  lesen: async (arg) => (await import("../../../lib/verlaufTabelle.js")).tabelleLesen(arg),
});

/**
 * Pose sur `app` (PL_APP) l'accesseur `fluss` enrichi de `betrieb` (le panneau métier), NON énumérable. L'accesseur `fluss`
 * d'origine (host/fluss1221.js) est gardé tel quel ; `betrieb` s'ajoute sur une copie stable (même objet tant que rien ne change,
 * la ville ne se redessine qu'au changement). La lecture du journal part au premier accès, puis au plus toutes les 3 min tant
 * que la ville interroge `fluss` (elle cesse quand la ville ne vit plus). Rien n'est écrit.
 */
export function betriebAnlegen(app, { porten = BETRIEB_PORTEN, uhr = () => Date.now() } = {}) {
  if (!app || typeof app !== "object") return app;
  const alt = Object.getOwnPropertyDescriptor(app, "fluss");
  if (!alt || typeof alt.get !== "function" || alt.get.__betrieb) return app;
  const S = { verlauf: undefined, liest: false, zuletzt: 0, rev: 0 };
  const lesen = async () => {
    S.liest = true; S.zuletzt = uhr(); S.rev += 1;
    let ok = false; try { ok = (await porten.lesbar()) === true; } catch { ok = false; }
    let r = null;
    if (ok) { try { r = await porten.lesen({ von: new Date(uhr() - BETRIEB_TAGE * 86400000).toISOString(), max: BETRIEB_MAX }); } catch { r = null; } }
    const neu = r && Array.isArray(r.eintraege) ? r.eintraege : null;
    if (neu || S.verlauf === undefined) S.verlauf = neu;   // tombée : la dernière image reste ; jamais lue : « nicht gelesen »
    S.liest = false; S.rev += 1;
  };
  let zuvor = null, zuvorRev = -1, wert = null;
  const get = function () {
    const f = alt.get.call(app);
    if (!S.liest && (S.verlauf === undefined ? S.zuletzt === 0 : uhr() - S.zuletzt >= BETRIEB_NEU_MS)) lesen();
    if (!f || typeof f !== "object") return f;
    if (f === zuvor && S.rev === zuvorRev && wert) return wert;
    zuvor = f; zuvorRev = S.rev;
    const q = app._q || app._flussQ || null;
    let b = null; try { b = betriebAus({ verlauf: S.verlauf === undefined ? null : S.verlauf, netz: q ? q.netzVerlauf : null, jetzt: uhr(), liest: S.verlauf === undefined }); } catch { b = null; }
    wert = Object.assign(Object.create(Object.getPrototypeOf(f)), f, { betrieb: b });
    return wert;
  };
  get.__betrieb = true;
  Object.defineProperty(app, "fluss", { enumerable: false, configurable: true, get });
  return app;
}
