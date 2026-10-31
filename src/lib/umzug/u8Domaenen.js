// ============================================================
//  UMZUG Los U8/D8 (31.10.2026) — BETRIEB : 26 Domänen schreiben die ZEILE
//  statt des Blobs, über den KERN von K1-UMZUG-U1 (lib/schreibZeile.js,
//  rpc kv_zeilen_setzen, Migration 20261031160000).
//
//  · Anmeldung Server : je Domäne eine Zeile in kv_zeilen_domaenen
//    (Migration 20261031530000, dieselbe Spezifikation, pfad als Array).
//  · Anmeldung Client : zeilenDomaeneAnmelden() für jede Domäne beim Laden
//    dieses Moduls (main.jsx, Zeile der frühen Importe).
//  · Schalter je Domäne : app_config.read_from["schreib_zeile.<domaene>"]
//    = "ein" (KERN), Standard AUS : ohne ihn ändert sich nichts.
//  · Jede Schreibstelle (Module, Kaskade, Backup, Demo, Duplikation) schreibt
//    über sSet/sSeriell : bei EIN läuft sie durch den Haken des KERNS
//    (storage.js zeilenTuerSchreiben). Nichts daran wurde umgebaut.
//
//  ID-FELD. Der KERN erkennt einen Listeneintrag an `id`. Wo die Entität
//  anders heißt (bareme abIso|baremId, sentinelle art|schluessel|am,
//  smart-bilanz woche, rechnreg nr, dokumentregister wurzel, koordination
//  entscheidungAufschuebe lfd), steht das Feld als `id` in der Spezifikation
//  (wie kv_lese_quellen). Der KERN von heute liest es nicht : diese Teile
//  werden (noch) NICHT angemeldet, weder hier noch am Server. Ihre Gesten
//  sind nicht je Zeile ausdrückbar und bleiben beim heutigen Weg (Blob, CAS
//  des Schlüssels), byte-gleich ; ganz ohne angemeldeten Teil (bareme,
//  sentinelle, dokumentregister) wird die Domäne nicht angemeldet. Sobald
//  der KERN `id` liest : Teile in die Anmeldung nehmen. Liste : U8_WARTET_AUF_ID.
//
//  state:akten gehört zu U2, state:material zu U4 : nicht hier.
// ============================================================
import { zeilenDomaeneAnmelden } from "../schreibZeile.js";

const L = (teil, pfad, extra = {}) => ({ teil, pfad, form: "liste", ...extra });
const O = (teil, pfad) => ({ teil, pfad, form: "objekt" });
const W = (pfad) => ({ teil: pfad, pfad, form: "wert" });
const D = (domaene, key, teile, schreibstellen, notiz = "") => ({ domaene, key, teile, schreibstellen, notiz });

export const U8_DOMAENEN = Object.freeze([
  D("unterkunft", "state:unterkunft", [L("", "unterkuenfte")],
    ["src/modules/unterkunft/repository.js", "src/modules/unterkunft/aufenthaltEntfernen.js"]),
  D("unterkunft_elmarke", "state:unterkunft:elmarke", [L("", "marken")], ["src/modules/unterkunft/elMarke.js"]),
  D("unterkunft_entscheidungen", "state:unterkunft_entscheidungen", [L("entscheidungen", "entscheidungen"), L("kandidaten", "kandidaten")],
    ["src/modules/unterkunft/repository.js"], "Entscheidungen werden nie entfernt, nur markiert (Repository) ; Entfernen nur Kaskade/Reset"),
  D("unterkunft_entscheidung_regeln", "state:unterkunft_entscheidung_regeln", [O("", null)], ["src/modules/unterkunft/repository.js"], "Einstellungen : eine Zeile je Feld"),
  D("unterkunft_regeln", "state:unterkunft_regeln", [O("", null)], ["src/modules/unterkunft/repository.js"], "Einstellungen : eine Zeile je Feld"),
  D("unterkunft_vertraege", "state:unterkunft_vertraege", [L("", "vertraege")], ["src/modules/unterkunft/repository.js"], "Verträge werden nie gelöscht (Repository)"),
  D("unterkunft_zahlungen", "state:unterkunft_zahlungen", [L("", "zahlungen")], ["src/modules/unterkunft/repository.js"]),
  D("unterkunft_zuordnungen", "state:unterkunft_zuordnungen", [L("", "zuordnungen")], ["src/modules/unterkunft/repository.js"]),
  D("fahrgemeinschaft", "state:fahrgemeinschaft", [L("", "fahrten")], ["src/modules/fahrgemeinschaft/repository.js"], "MA-Eigen-Weg (kvEigen) unverändert"),
  D("fahrgemeinschaften", "state:fahrgemeinschaften", [L("", "fahrgemeinschaften")], ["src/modules/fahrgemeinschaft/repository.js"], "MA-Eigen-Weg (kvEigen) unverändert"),
  D("fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft_vorschlaege", [L("vorschlaege", "vorschlaege"), W("stand")],
    ["src/modules/fahrgemeinschaft/repository.js"], "`stand` ändert jede Geste : zwei gleichzeitige Gesten kollidieren an DIESER Zeile"),
  D("fahrgemeinschaft_probleme", "state:fahrgemeinschaft_probleme", [L("", "probleme")], ["src/modules/fahrgemeinschaft/repository.js"]),
  D("fahrgemeinschaft_papierkorb", "state:fahrgemeinschaft_papierkorb", [L("", null)], ["src/modules/fahrgemeinschaft/repository.js"]),
  D("fahrgemeinschaft_regeln", "state:fahrgemeinschaft_regeln", [O("", null)], ["src/modules/fahrgemeinschaft/repository.js"], "Einstellungen : eine Zeile je Feld"),
  D("koordination", "state:koordination",
    [L("todos", "todos"), L("ziele", "ziele"), L("berichte", "berichte"), L("entscheidungen", "entscheidungen"), L("entscheidungAufschuebe", "entscheidungAufschuebe", { id: "lfd" })],
    ["src/modules/koordination/repository.js"], "todos (trg_60_zuweisung) schreibt der KV-Weg nicht"),
  D("notation", "state:notation",
    [L("bewertungEreignisse", "bewertungEreignisse"), L("stellungnahmen", "stellungnahmen"), L("notenVorschlaege", "notenVorschlaege"), W("regeln")],
    ["src/modules/notation/repository.js"], "stellungnahmen (trg_60_stell_aktiv) schreibt der KV-Weg nicht"),
  D("dokumentationen", "state:dokumentationen", [L("eintraege", "eintraege"), O("zaehler", "zaehler")],
    ["src/modules/dokumentation/repository.js", "src/modules/projekte/repository.js"], "zaehler (nicht gespiegelt) : eine Zeile je Zähler — zwei Geburten am selben Zähler kollidieren benannt"),
  D("dokumentregister", "state:dokumentregister", [L("", null, { id: "wurzel" })], ["src/modules/datencenter/registerRepository.js"]),
  D("dokumentregister_zeiger", "state:dokumentregister_zeiger", [L("", null)], ["src/modules/datencenter/registerRepository.js"]),
  D("datencenter", "state:datencenter", [O("dokumente", "dokumente"), W("sortFeld"), W("sortRichtung"), W("kategorien")],
    ["src/modules/datencenter/repository.js"]),
  D("bareme", "state:bareme", [L("", "historie", { id: ["abIso", "baremId"] })], ["src/modules/einsatzsteuerung/repository.js"]),
  D("rechnreg", "state:rechnreg", [L("rows", "rows", { id: "nr" }), W("stand")], ["src/legacy/App.jsx"]),
  D("rechnungzuordnung", "state:rechnungzuordnung", [O("", null)], ["src/modules/ln/rechnungRepository.js"], "rechnung_zuordnungen (trg_45_erloes) schreibt der KV-Weg nicht"),
  D("planungsfaelle", "state:planungsfaelle", [L("", null)], ["src/modules/bestaetigung/repository.js"]),
  D("smart_bilanz", "state:smart-bilanz", [L("wochen", "wochen", { id: "woche" }), W("v")], ["src/modules/smart/bilanzRepository.js"]),
  D("sentinelle", "state:sentinelle", [L("konstate", "konstate", { id: ["art", "schluessel", "am"] })], ["src/lib/sentinelle.js"]),
]);

/** Teile, deren Entität nicht `id` heißt : warten auf einen KERN, der `id` der Spezifikation liest. */
export const U8_WARTET_AUF_ID = Object.freeze(U8_DOMAENEN.flatMap((d) => d.teile.filter((t) => t.id != null).map((t) => d.domaene + (t.teil ? "." + t.teil : ""))));

const reFuer = (key) => new RegExp("^" + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$");
export const u8Domaene = (key) => U8_DOMAENEN.find((d) => d.key === String(key || "").replace(/^demo:/, "")) || null;
/** Die Teile, die der KERN heute trägt (Entität an `id`). */
export const u8Teile = (d) => d.teile.filter((t) => t.id == null);
/** Die angemeldeten Domänen (mindestens ein Teil). */
export const U8_ANGEMELDET = Object.freeze(U8_DOMAENEN.filter((d) => u8Teile(d).length > 0));
/** Die Spezifikation in der Form des Servers (kv_zeilen_domaenen.spec : pfad als Array). */
export const u8ServerSpec = (d) => u8Teile(d).map((t) => ({ teil: t.teil, pfad: t.pfad == null ? [] : [t.pfad], form: t.form }));

for (const d of U8_ANGEMELDET) zeilenDomaeneAnmelden({ domaene: d.domaene, re: reFuer(d.key), teile: u8Teile(d) });
