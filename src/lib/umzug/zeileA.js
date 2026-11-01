// ============================================================
//  K1-BAU-ZEILE-A (01.11.2026) — DIE LETZTEN BLOB-DOMÄNEN AUF ZEILEN.
//  Inhaber-Weisung 01.11. (~01:55 Paris, Auftrag K1-BAU-ZEILE-A) :
//  « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block »
//
//  Reine Daten (keine Importe) : die Anmeldung am Client macht d9.js (d9Anmelden),
//  die am Server die Migration 20261101565100 (dieselben Spezifikationen, Bank prüft
//  Gleichheit). Schalter je Domäne read_from["schreib_zeile.<d>"] = "ein", Standard AUS.
//
//  WÄCHTER-ZEILE (KERN v2i, Migration 20261101565000). Eine Regel über MEHRERE Einträge
//  (« höchstens einer offen », Eindeutigkeit über ein Nicht-id-Feld, Nummernkreis, Summe)
//  hielt bisher nur das CAS des ganzen Schlüssels. Jetzt : `waechter[teil](eintrag)` nennt
//  die BEREICHE eines Eintrags (z. B. « kw:2026-44 »). Jede Geste, die einen Eintrag eines
//  Bereichs anlegt, ändert oder entfernt, schickt { teil: "*waechter", id: <bereich> } mit ;
//  der Server prüft die Wächter-Zeile dieses Bereichs gegen die Basis der Geste (basis_v) und
//  setzt sie auf die neue Version. Zwei Gesten im selben Bereich : die zweite kollidiert
//  benannt, liest neu, die Regel greift. Zwei Bereiche : 0 Kollision. Die Wächter-Zeile steht
//  in kv_zeilen_waechter, NICHT im KV-Wert (der Blob bleibt byte-gleich).
//  Fehlt ein Merkmal (Altdaten), fällt der Bereich auf « <präfix>:* » (ganzer Teil) zurück —
//  nie « kein Wächter » für eine Domäne mit Regel.
// ============================================================

const nz = (x) => (x !== null && typeof x === "object" ? JSON.stringify(x) : String(x == null ? "" : x)).trim().toLowerCase().replace(/\s+/g, " ");
/** Ein Bereich aus Merkmalen ; alle leer → der ganze Teil (« präfix:* »). */
export const bereich = (praefix, ...teile) => [praefix + ":" + (teile.some((t) => nz(t) !== "") ? teile.map(nz).join("|") : "*")];
/** Ein Bereich nur, wenn das Merkmal da ist (zusätzliche Regel, z. B. clientRequestId). */
const wenn = (praefix, ...teile) => (teile.some((t) => nz(t) !== "") ? bereich(praefix, ...teile) : []);
const ganz = (praefix) => () => [praefix + ":*"];

// Die Schicht-Adresse wie data/schichtTor.js:98 schichtOrt (dieselben drei Formen ; hier abgeschrieben, weil
// dieses Modul ohne Importe bleibt — Generator der Migration). Bereich des Tauschs = antraege/repository.js:161 schichtSchluessel.
const zahl = (x) => (/^\d+$/.test(String(x)) ? +x : null);
export function schichtOrtA(ref) {
  if (!ref) return null;
  if (typeof ref === "object") {
    const weekTag = ref.weekTag || ref.tagLabel || null;
    const block = zahl(ref.block), tag = zahl(ref.tag);
    if (weekTag && block != null && tag != null) return { weekTag: String(weekTag), block, tag };
    return schichtOrtA(ref.schichtId || ref.zuweisungRef || ref.ref || null);
  }
  const s = String(ref), sep = s.includes(":") ? ":" : "_", teile = s.split(sep);
  if (teile.length < 4) return null;
  teile.pop();
  const tag = zahl(teile.pop()), block = zahl(teile.pop()), weekTag = teile.join(sep);
  return !weekTag || block == null || tag == null ? null : { weekTag, block, tag };
}
const schichtA = (ref) => { const o = schichtOrtA(ref); return o ? `${o.weekTag}|${o.block}|${o.tag}` : null; };

const L = (teil, pfad, extra = {}) => ({ teil, pfad, form: "liste", ...extra });
const O = (teil, pfad) => ({ teil, pfad, form: "objekt" });
const W = (teil, pfad) => ({ teil, pfad, form: "wert" });
const re = (key) => new RegExp("^" + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$");
const D = (gruppe, domaene, schluessel, teile, waechter, invariante, extra = {}) =>
  ({ gruppe, domaene, schluessel, re: extra.re || re(schluessel), teile, waechter, invariante, ...extra });

// gruppe : "ws" = die 17 Write-Skew-Domänen (D9) ; "offen" = D9_OFFEN (zusammengesetzte Kennung) ;
//          "w4" = W4-Spiegel ohne KERN-Anmeldung (Abhakliste Deploy 01.11. 01:05Z).
export const ZEILE_A_DOMAENEN = Object.freeze([
  // ---- 17 Write-Skew (D9) ------------------------------------------------------------
  D("ws", "chat", "chat:konv:", [L("", "messages")],
    { "": (m) => wenn("sk", m.sendeSchluessel) },
    "sendeSchluessel eindeutig je Faden (modules/chat/repository.js:81 schonGesendet, :345) ; Rückhalt CHAT_MAX (:348) entfernt den ältesten Eintrag — das CAS je Zeile des entfernten Eintrags genügt (zwei Geräte entfernen denselben : benannte Kollision)",
    { re: /^chat:konv:.+$/ }),
  D("ws", "nichtkonformitaeten", "state:nichtkonformitaeten", [L("", null)],
    { "": (x) => bereich("nk", x.titel, x.herkunft && x.herkunft.art, x.herkunft && x.herkunft.ref, x.ziel && x.ziel.art, x.ziel && x.ziel.id) },
    "schon_erfasst : eine offene NK je Titel × Herkunft × Ziel (lib/audit/nichtkonformitaeten.js:542 zwilling)"),
  D("ws", "auditmappen", "state:auditmappen", [L("", null)],
    { "": (m) => bereich("titel", m.titel) },
    "schon_angelegt : Titel eindeutig (data/repositories/auditMappe.js:181) ; Nummer aus alle.length (gleiche id = gleiche Zeile)"),
  D("ws", "statistik_befunde", "state:statistik_befunde", [L("befunde", "befunde")],
    { befunde: (b) => bereich("bf", b.baustelle, b.titel, b.besitzerRolle) },
    "ein offener Befund je Baustelle × Titel × Besitzer (modules/statistik/befunde.js:119)"),
  D("ws", "statistik_entscheidungen", "state:statistik_entscheidungen", [L("entscheidungen", "entscheidungen")],
    { entscheidungen: (e) => bereich("ent", e.baustelle, e.problem, e.massnahme, e.verantwortlich) },
    "ein « Vorgeschlagen » je Baustelle × Problem × Maßnahme × Verantwortlich (modules/statistik/entscheidungen.js:90)"),
  D("ws", "ln_postfach", "state:ln_postfach", [L("kwAbschluesse", "kwAbschluesse"), L("erwartungen", "erwartungen")],
    { kwAbschluesse: (a) => bereich("kw", a.kw), erwartungen: (e) => bereich("sid", e.sid) },
    "woche_schon_abgeschlossen : ein offener Abschluss je KW (modules/ln/postfachRepository.js:200) ; erwartung_schon_bestaetigt : die letzte Erwartung je Schicht (:303)"),
  D("ws", "lnklaerung", "state:lnklaerung", [L("", null)],
    { "": (k) => bereich("kl", k.frage) },
    "schonGefragt : eine offene Klärung je Schicht-Ref × Frage (modules/ln/klaerung.js:82) — Bereich gröber : je Frage"),
  D("ws", "sakrakanal", "state:sakrakanal", [L("messages", "messages")],
    { messages: (m) => (m.clientRequestId ? bereich("ruf", m.clientRequestId) : bereich("text", m.vonId, m.text)) },
    "clientRequestId eindeutig ; Zwilling ohne Ruf (gleicher Text, gleicher Absender, 4 s) (modules/ln/kanalRepository.js:91)"),
  D("ws", "projekte", "state:projekte", [L("", null)],
    { "": (p) => bereich("p", p.titel, p.pnr, p.kunde) },
    "Doublon Titel × Projekt-Nr × Kunde (modules/projekte/repository.js:337) ; Varianten im Eintrag (:486, zeilenlokal)"),
  D("ws", "nachtraege", "state:nachtraege", [L("", null)],
    { "": (n) => bereich("pj", n.projektId) },
    "derselbe Nachtrag « erfasst » je Projekt (modules/projekte/repository.js:614) ; Nummernkreis N-NNN je Projekt"),
  D("ws", "finanzen", "state:finanzen",
    [L("rechnungen", "rechnungen"), L("ausgaben", "ausgaben"), L("kostenmodell", "kostenmodell"), O("matpreise", "matpreise"), O("reglinks", "reglinks"), O("regZeit", "regZeit")],
    { rechnungen: ganz("summen"), ausgaben: ganz("summen"), kostenmodell: ganz("summen") },
    "Rechnungsnummern und Summen über rechnungen ↔ ausgaben ↔ kostenmodell (ein Bereich für alle drei) ; matpreise/reglinks/regZeit je Schlüssel ohne Regel"),
  D("ws", "statistik", "state:statistik",
    [O("zuordnungen", "zuordnungen"), L("eigeneKosten", "eigeneKosten"), L("papierkorb", "papierkorb"), W("einstellungen", "einstellungen")],
    { zuordnungen: ganz("summen"), eigeneKosten: ganz("summen"), einstellungen: ganz("summen") },
    "Summen über zuordnungen × eigeneKosten, einstellungen hängt an beiden (ein Bereich) ; papierkorb ohne Regel"),
  D("ws", "baustelle_delete_audit", "state:baustelle_delete_audit", [L("", null)],
    { "": (a) => bereich("kaskade", a.kaskade) },
    "alterVersuch : ein Wiederaufnahme-Versuch je Kaskade (lib/baustelleCascade.js:2118)"),
  D("ws", "buero", "state:buero", [L("", null)],
    { "": (e) => (e.clientRequestId ? bereich("ruf", e.clientRequestId) : bereich("inhalt", e.maId, e.datum)) },
    "clientRequestId eindeutig (modules/lohn/buero.js:261) ; gleicher Inhalt je Person × Tag in der Minute (:299)"),
  D("ws", "anschlaege", "state:anschlaege", [L("items", "items"), W("rufe", "rufe")],
    { items: (a) => (a.clientRequestId ? bereich("ruf", a.clientRequestId) : bereich("inhalt", a.titel)) },
    "clientRequestId / gleicher Inhalt über items (modules/anschlaege/repository.js:91, :118) ; rufe ist EIN Wert (eine Zeile, CAS je Zeile)"),
  D("ws", "admin_reset_audit", "state:admin_reset_audit", [L("", null)],
    { "": (e) => bereich("ruf", e.ruf) },
    "derselbe Ruf = derselbe Eintrag, geprüft am letzten Eintrag (lib/backup.js:1055, :1347) — Bereich je Ruf"),
  D("ws", "woerterbuch", "state:woerterbuch", [L("", null)],
    { "": (e) => bereich("wort", e.wort) },
    "ein Wort, eine Bedeutung : annehmen lehnt ab, wenn ein anderer Eintrag mit gleichem wort angenommen ist (lib/smart/woerterbuch.js:110)"),
  // ---- D9_OFFEN (zusammengesetzte Kennung : der KERN liest `id` der Spezifikation seit v2b) ----
  D("offen", "dokumentkatalog", "state:dokumentkatalog", [L("", null, { id: ["version", "beobachtetAb"] })],
    { "": (e) => bereich("v", e.version) },
    "eine Beobachtung je Katalog-Version (modules/datencenter/katalogRepository.js:76 katalogFortschreiben) — zwei Geräte, dieselbe Version, zwei Zeitpunkte"),
  D("offen", "baustellenfotos_papierkorb", "state:baustellenfotos_papierkorb", [L("", null, { id: ["baustelleKey", "id"] })],
    null,
    "keine : ein Eintrag je Kasten × Foto (Kennung), Ersetzen am Ort (modules/dateien/repository.js:539) — das CAS je Zeile ist die Regel"),
  // ---- W4-Spiegel ohne KERN-Anmeldung (kaskaden = kaskade_journal, U3 : schon am KERN) ----
  D("w4", "antraege", "state:antraege", [L("", null)],
    { "": (a) => [...bereich("p", a.name), ...wenn("ruf", a.clientRequestId)] },
    "Überschneidung Urlaub/Abwesenheit je Person — die Regel vergleicht NUR `name` (modules/abwesenheit/logic.js:673 abwesenheitUeberschneidung, :675/:683), darum der Bereich nach `name` (MA-Weg ohne maId, Büro-Weg mit maId = derselbe Bereich) ; Doppel je clientRequestId (D7_BLOB)"),
  D("w4", "azkkorrektur", "state:azkkorrektur", [L("", null)],
    { "": (k) => bereich("ma", k.maId || k.mitarbeiterId || k.name) },
    "Inhalts-Garde (gleiche Korrektur in der Minute) — AZK-Summe je Person (D7_BLOB)"),
  // K1-BAU-ZEILE-B · ZEILE-D (01.11.2026) : state:azkeinstellungen wie azkkorrektur — W4-Spiegel und KERN-Anmeldung in 20261101570200
  D("w4", "azkeinstellungen", "state:azkeinstellungen", [L("", null)],
    { "": (e) => bereich("ma", e.ziel || e.maId || e.name) },
    "Inhalts-Garde (gleiche Einstellung in der Minute) je Ziel (Standard oder maId), modules/lohn/azkEinstellungen.js (D7_BLOB)"),
  D("w4", "bareme", "state:bareme", [L("", "historie", { id: ["abIso", "baremId"] })],
    null,
    "keine über Einträge : die Kennung abIso × baremId ist die Eindeutigkeit (CAS je Zeile)"),
  D("w4", "dokumentregister", "state:dokumentregister", [L("", null, { id: "wurzel" })],
    null,
    "keine über Einträge (U8 : ein Eintrag je Wurzel, Kennung wurzel)"),
  D("w4", "fahrgemeinschaft_regeln", "state:fahrgemeinschaft_regeln", [O("", null)],
    { "": ganz("regeln") },
    "Schwellen über mehrere Felder (U8 : blob) — ein Bereich für den ganzen Wert, Felder je Zeile"),
  D("w4", "lnanfragen", "state:lnanfragen", [L("", null)],
    { "": (a) => bereich("a", a.key) },
    "eine offene Anforderung je Kasten (modules/ln/anfrageRepository.js:61) ; Mahnzähler im Eintrag (D7_BLOB)"),
  D("w4", "lohnexporte", "state:lohnexporte", [L("items", "items")],
    { items: (e) => bereich("ex", e.monat, e.typ, e.mitarbeiter) },
    "ein « aktuell » je exportSchluessel = monat|typ|mitarbeiter[|kanal] (modules/dateien/lohnexport.js:205, D7_BLOB) — Bereich ohne Kanal (gröber, nie zu fein)"),
  D("w4", "lohnklaerung", "state:lohnklaerung", [L("", null)],
    { "": ganz("nummernkreis") },
    "Nummernkreis K-<monat>-NNN, höchste + 1 (modules/lohn/klaerung.js:122, D7_BLOB)"),
  D("w4", "lohnkonditionen", "state:lohnkonditionen", [L("", null)],
    { "": (k) => bereich("kond", k.schluessel) },
    "eine Kondition je Schlüssel + gültig ab (modules/lohn/konditionen.js:245 konditionAm, D7_BLOB) — Bereich je Schlüssel"),
  D("w4", "lohnkonfig", "state:lohnkonfig", [O("", null)],
    { "": ganz("konfig") },
    "Konfigurationswerte, die zusammen gelten (Sätze, Schwellen) — ein Bereich für den ganzen Wert, Felder je Zeile"),
  D("w4", "notifstatus", "state:notifstatus", [O("", null)],
    null,
    "keine über Einträge : je Namensraum (ma:<id> / dispo:<drole>) ein Eintrag (modules/notifications/repository.js:346)"),
  D("w4", "planungsfaelle", "state:planungsfaelle", [L("", null)],
    { "": (f) => bereich("pf", f.tag, f.name, f.schichtKey) },
    "Doppelt-Prüfung offener Fälle tag × name × schichtKey über die Liste (U8 : blob, Wurzel-Liste ohne Platz — jetzt Wächter am Server)"),
  D("w4", "sentinelle", "state:sentinelle", [L("konstate", "konstate", { id: ["art", "schluessel", "am"] })],
    null,
    "keine über Einträge : die Kennung art × schluessel × am ist die Eindeutigkeit"),
  D("w4", "sonstige_antraege", "state:sonstige_antraege", [L("antraege", "antraege"), L("checkins", "checkins")],
    { antraege: (a) => (a.typ === "tausch" ? bereich("tausch", schichtA(a.schichtRef)) : wenn("ruf", a.clientRequestId)),
      checkins: (c) => bereich("ci", c.zuweisungRef) },
    "ein offener Tausch je Schicht (gleicheTauschCase über schichtSchluessel = schichtOrt, modules/antraege/repository.js:161–164 ; Bereich je Schicht, die Zeile pi gröber) ; ein Check-in je zuweisungRef (D7_BLOB)"),
  D("w4", "unterkunft_entscheidung_regeln", "state:unterkunft_entscheidung_regeln", [O("", null)],
    { "": ganz("regeln") },
    "Schwellen gegeneinander (U8 : blob) — ein Bereich für den ganzen Wert, Felder je Zeile"),
  D("w4", "unterkunft_regeln", "state:unterkunft_regeln", [O("", null)],
    { "": ganz("regeln") },
    "bedarfAbStufe, warnAuslastung, vertragWarnTage gegeneinander (U8 : blob) — ein Bereich für den ganzen Wert, Felder je Zeile"),
]);

/** Schon am KERN unter anderem Namen (Abhakliste Deploy) — Beleg in der Bank. */
export const ZEILE_A_SCHON_AM_KERN = Object.freeze({ kaskaden: { schluessel: "state:kaskade_journal", domaene: "kaskade_journal", los: "U3" } });

/** Die Spezifikation in der Form des Servers (kv_zeilen_domaenen.spec : pfad als Array, `id` wie kv_lese_quellen). */
export const zeileAServerSpec = (d) => d.teile.map((t) => ({ teil: t.teil, pfad: t.pfad == null ? [] : [t.pfad], form: t.form, ...(t.id != null ? { id: t.id } : {}) }));

const istObjekt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const eid = (e, t) => {
  if (!istObjekt(e)) return "";
  const f = t.id == null ? "id" : t.id;
  if (Array.isArray(f)) return f.every((k) => e[k] != null && e[k] !== "") ? f.map((k) => String(e[k])).join("|") : "";
  return e[f] == null ? "" : String(e[f]);
};
const sammlung = (wert, t) => {
  const s = t.pfad == null ? wert : istObjekt(wert) ? wert[t.pfad] : undefined;
  if (t.form === "wert") return s === undefined ? [] : [{ id: "", e: s }];
  if (t.form === "objekt") return istObjekt(s) ? Object.entries(s).map(([id, e]) => ({ id, e })) : [];
  return Array.isArray(s) ? s.filter(istObjekt).map((e) => ({ id: eid(e, t), e })).filter((x) => x.id) : [];
};
const merkmal = (e) => (istObjekt(e) ? e : { wert: e });
/** Die Wächter-Bereiche einer Geste (basis → wert) : jeder angelegte, geänderte oder
 *  entfernte Eintrag eines Teils mit Regel nennt seine Bereiche (alt UND neu). */
export function zeileAWaechterBereiche(d, basis, wert) {
  const aus = new Set();
  if (!d || !d.waechter) return [];
  for (const t of d.teile) {
    const fn = d.waechter[t.teil];
    if (!fn) continue;
    const a = new Map(sammlung(basis, t).map((x) => [x.id, x.e]));
    const n = new Map(sammlung(wert, t).map((x) => [x.id, x.e]));
    const nimm = (e) => { if (e !== undefined) for (const b of fn(merkmal(e))) aus.add(b); };
    for (const [id, e] of n) if (!a.has(id) || JSON.stringify(a.get(id)) !== JSON.stringify(e)) { nimm(a.get(id)); nimm(e); }
    for (const [id, e] of a) if (!n.has(id)) nimm(e);
  }
  return [...aus].sort();
}
