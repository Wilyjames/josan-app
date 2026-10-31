// ============================================================
//  UMZUG Los U8/D8 (31.10.2026) — BETRIEB : 26 Domänen inventarisiert, 19 angemeldet (Write-Skew (a) 4, ohne id 3) ; sie schreiben die ZEILE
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
import { zeileSchreiben, zeileSchreibenAn, ZEILEN_DOMAENEN } from "../schreibZeile.js";
import { zeilenTuerSetzen, ZEILE_BLOB } from "../storage.js";

const L = (teil, pfad, extra = {}) => ({ teil, pfad, form: "liste", ...extra });
const O = (teil, pfad) => ({ teil, pfad, form: "objekt" });
const W = (pfad) => ({ teil: pfad, pfad, form: "wert" });
const D = (domaene, key, teile, schreibstellen, notiz = "", extra = {}) => ({ domaene, key, teile, schreibstellen, notiz, ...extra });

// ------------------------------------------------------------
//  WRITE-SKEW (Pflicht-Nachtrag Review U5, BRIEF.md) — Regeln über MEHRERE
//  Einträge, die bisher das CAS des ganzen Schlüssels schützte. Je Regel :
//   (a) `blob` : die Domäne wird nicht angemeldet, der Schlüssel bleibt beim CAS
//       des ganzen Werts ;
//   (b) `waechter` : je Regel ein BEREICH (z. B. Unterkunft, Tag × Baustelle,
//       Person × Baustelle × Beginn). Jede Geste, die einen Eintrag eines
//       Bereichs anlegt, ändert oder entfernt, schreibt die Wächter-Zeile
//       `waechter[<bereich>]` mit (Teil `waechter`, Objekt, eine Zeile je
//       Bereich). Zwei gleichzeitige Gesten im selben Bereich kollidieren an
//       dieser Zeile (benannt), die zweite wird auf dem frischen Stand neu
//       gerechnet (seriellesRepository) und sieht die Regel. Gesten in zwei
//       Bereichen : zwei Zeilen, 0 Kollision.
//  Die Wächter-Zeile setzt die Anmeldung (u8Anmelden → mitWaechter), keine
//  Geste muss davon wissen. Regel-Liste : docs/schalter/umzug-u8.md.
// ------------------------------------------------------------
const nz = (x) => String(x == null ? "" : x).trim().toLowerCase().replace(/\s+/g, " ");
const tag = (x) => String(x == null ? "" : x).slice(0, 10);
/** Ein Bereich ; leer (alle Teile leer) = kein Bereich. */
const B = (praefix, ...teile) => (teile.some((t) => nz(t) !== "") ? [praefix + ":" + teile.map(nz).join("|")] : []);
const beide = (fn) => (alt, neu) => [...(alt ? fn(alt) : []), ...(neu ? fn(neu) : [])];
const belegungsPersonen = (alt, neu) => {   // Unterkunft : wer in diesem Haus neu/anders/nicht mehr belegt ist
  const m = (h) => new Map(((h && h.belegungen) || []).filter((b) => b && b.id).map((b) => [b.id, JSON.stringify(b)]));
  const a = m(alt), n = m(neu), aus = [];
  for (const [id, t] of n) if (a.get(id) !== t) aus.push(JSON.parse(t));
  for (const [id, t] of a) if (!n.has(id)) aus.push(JSON.parse(t));
  return aus.flatMap((b) => B("ma", b.maId || b.name));
};
const W_SPEC = O("waechter", "waechter");

export const U8_DOMAENEN = Object.freeze([
  D("unterkunft", "state:unterkunft", [L("", "unterkuenfte")],
    ["src/modules/unterkunft/repository.js", "src/modules/unterkunft/aufenthaltEntfernen.js"], "",
    { waechter: { "": (alt, neu) => [...beide((h) => B("haus", h.name, h.adresse))(alt, neu), ...belegungsPersonen(alt, neu)] } }),
  D("unterkunft_elmarke", "state:unterkunft:elmarke", [L("", "marken")], ["src/modules/unterkunft/elMarke.js"]),
  D("unterkunft_entscheidungen", "state:unterkunft_entscheidungen", [L("entscheidungen", "entscheidungen"), L("kandidaten", "kandidaten")],
    ["src/modules/unterkunft/repository.js"], "Entscheidungen werden nie entfernt, nur markiert (Repository) ; Entfernen nur Kaskade/Reset",
    { waechter: {
      entscheidungen: beide((e) => [...B("e-n", e.mitarbeiterName, e.baustelle, tag(e.von)), ...(e.mitarbeiterId ? B("e-i", e.mitarbeiterId, e.baustelle, tag(e.von)) : [])]),
      kandidaten: beide((k) => B("k", k.mitarbeiterName, k.baustelle, tag(k.von))),
    } }),
  D("unterkunft_entscheidung_regeln", "state:unterkunft_entscheidung_regeln", [O("", null)], ["src/modules/unterkunft/repository.js"],
    "Einstellungen", { blob: "Regeln über mehrere Felder (Schwellen gegeneinander) : der ganze Wert, CAS des Schlüssels" }),
  D("unterkunft_regeln", "state:unterkunft_regeln", [O("", null)], ["src/modules/unterkunft/repository.js"],
    "Einstellungen", { blob: "Regeln über mehrere Felder (bedarfAbStufe, warnAuslastung, vertragWarnTage) : der ganze Wert, CAS des Schlüssels" }),
  D("unterkunft_vertraege", "state:unterkunft_vertraege", [L("", "vertraege")], ["src/modules/unterkunft/repository.js"], "Verträge werden nie gelöscht (Repository)",
    { waechter: { "": beide((v) => B("u", v.unterkunftId)) } }),
  D("unterkunft_zahlungen", "state:unterkunft_zahlungen", [L("", "zahlungen")], ["src/modules/unterkunft/repository.js"], "",
    { waechter: { "": beide((z) => B("u-monat", z.unterkunftId || z.vertragId, z.monat)) } }),
  D("unterkunft_zuordnungen", "state:unterkunft_zuordnungen", [L("", "zuordnungen")], ["src/modules/unterkunft/repository.js"], "",
    { waechter: { "": beide((z) => B("u", z.unterkunftId)) } }),
  D("fahrgemeinschaft", "state:fahrgemeinschaft", [L("", "fahrten")], ["src/modules/fahrgemeinschaft/repository.js"], "MA-Eigen-Weg (kvEigen) unverändert",
    { waechter: { "": beide((f) => [...B("tag-bs", f.datum, f.baustelle),
      ...[f.fahrerId, ...((f.mitfahrer || []).map((m) => m && (m.maId || m.name)))].flatMap((p) => B("tag-ma", f.datum, p))]) } }),
  D("fahrgemeinschaften", "state:fahrgemeinschaften", [L("", "fahrgemeinschaften")], ["src/modules/fahrgemeinschaft/repository.js"], "MA-Eigen-Weg (kvEigen) unverändert",
    { waechter: { "": beide((g) => [...B("quelle", g.quelleVorschlagId), ...B("tag-bs", g.datum, g.baustelle),
      ...[g.fahrer, ...(g.mitfahrer || [])].flatMap((p) => B("tag-ma", g.datum, p && (p.maId || p.name)))]) } }),
  D("fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft_vorschlaege", [L("vorschlaege", "vorschlaege"), W("stand"), O("staende", "staende")],
    ["src/modules/fahrgemeinschaft/repository.js"], "Stand je Tag × Baustelle (staende, Migration 20261031530000) ; `stand` wird nicht mehr geschrieben, vorschlaegeStand() leitet ihn ab"),
  D("fahrgemeinschaft_probleme", "state:fahrgemeinschaft_probleme", [L("", "probleme")], ["src/modules/fahrgemeinschaft/repository.js"], "",
    { waechter: { "": beide((pr) => B("fg", pr.fgId)) } }),
  D("fahrgemeinschaft_papierkorb", "state:fahrgemeinschaft_papierkorb", [L("", null)], ["src/modules/fahrgemeinschaft/repository.js"]),
  D("fahrgemeinschaft_regeln", "state:fahrgemeinschaft_regeln", [O("", null)], ["src/modules/fahrgemeinschaft/repository.js"],
    "Einstellungen", { blob: "Schwellen über mehrere Felder : der ganze Wert, CAS des Schlüssels" }),
  D("koordination", "state:koordination",
    [L("todos", "todos"), L("ziele", "ziele"), L("berichte", "berichte"), L("entscheidungen", "entscheidungen"), L("entscheidungAufschuebe", "entscheidungAufschuebe", { id: "lfd" })],
    ["src/modules/koordination/repository.js"], "todos (trg_60_zuweisung) schreibt der KV-Weg nicht"),
  D("notation", "state:notation",
    [L("bewertungEreignisse", "bewertungEreignisse"), L("stellungnahmen", "stellungnahmen"), L("notenVorschlaege", "notenVorschlaege"), W("regeln")],
    ["src/modules/notation/repository.js"], "stellungnahmen (trg_60_stell_aktiv) schreibt der KV-Weg nicht",
    { waechter: {
      bewertungEreignisse: beide((e) => B("bew", e.quelle, e.refId, e.mitarbeiterId)),
      notenVorschlaege: beide((v) => B("nv", v.quelle, v.refId)),
    } }),
  D("dokumentationen", "state:dokumentationen", [L("eintraege", "eintraege"), O("zaehler", "zaehler")],
    ["src/modules/dokumentation/repository.js", "src/modules/projekte/repository.js"], "zaehler (nicht gespiegelt) : eine Zeile je Zähler — zwei Geburten am selben Zähler kollidieren benannt",
    { waechter: {
      eintraege: beide((e) => B("linie", e.schluesselLinie || e.nummer)),
      // KERN v2d ③ (Idempotenz) : zwei Geräte, die denselben Zähler auf DENSELBEN Wert heben, wären beide « ok »
      // (doppelte Nummer). Der Nummernkreis bekommt deshalb seine Wächter-Zeile (Wert einmalig je Geste).
      zaehler: beide((z) => B("nk", z.id)),
    } }),
  D("dokumentregister", "state:dokumentregister", [L("", null, { id: "wurzel" })], ["src/modules/datencenter/registerRepository.js"]),
  D("dokumentregister_zeiger", "state:dokumentregister_zeiger", [L("", null)], ["src/modules/datencenter/registerRepository.js"]),
  D("datencenter", "state:datencenter", [O("dokumente", "dokumente"), W("sortFeld"), W("sortRichtung"), W("kategorien")],
    ["src/modules/datencenter/repository.js"]),
  D("bareme", "state:bareme", [L("", "historie", { id: ["abIso", "baremId"] })], ["src/modules/einsatzsteuerung/repository.js"]),
  D("rechnreg", "state:rechnreg", [L("rows", "rows", { id: "nr" }), W("stand")], ["src/legacy/App.jsx"]),
  D("rechnungzuordnung", "state:rechnungzuordnung", [O("", null)], ["src/modules/ln/rechnungRepository.js"], "rechnung_zuordnungen (trg_45_erloes) schreibt der KV-Weg nicht"),
  D("planungsfaelle", "state:planungsfaelle", [L("", null)], ["src/modules/bestaetigung/repository.js"], "",
    { blob: "Doppelt-Prüfung offener Fälle (tag|name|schichtKey) über die ganze Liste ; Wurzel-Liste ohne Platz für eine Wächter-Zeile" }),
  D("smart_bilanz", "state:smart-bilanz", [L("wochen", "wochen", { id: "woche" }), W("v")], ["src/modules/smart/bilanzRepository.js"]),
  D("sentinelle", "state:sentinelle", [L("konstate", "konstate", { id: ["art", "schluessel", "am"] })], ["src/lib/sentinelle.js"]),
]);

/** Teile, deren Entität nicht `id` heißt : warten auf einen KERN, der `id` der Spezifikation liest. */
export const U8_WARTET_AUF_ID = Object.freeze(U8_DOMAENEN.flatMap((d) => d.teile.filter((t) => t.id != null).map((t) => d.domaene + (t.teil ? "." + t.teil : ""))));

const reFuer = (key) => new RegExp("^" + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$");
export const u8Domaene = (key) => U8_DOMAENEN.find((d) => d.key === String(key || "").replace(/^demo:/, "")) || null;
/** Die Teile, die der KERN heute trägt (Entität an `id`), dazu die Wächter-Zeilen. */
export const u8Teile = (d) => [...d.teile.filter((t) => t.id == null), ...(d.waechter ? [W_SPEC] : [])];
/** Die angemeldeten Domänen (mindestens ein Teil, nicht « blob » wegen Write-Skew). */
export const U8_ANGEMELDET = Object.freeze(U8_DOMAENEN.filter((d) => !d.blob && d.teile.some((t) => t.id == null)));
/** Write-Skew (a) : bleiben beim ganzen Wert. */
export const U8_BLOB = Object.freeze(U8_DOMAENEN.filter((d) => d.blob).map((d) => d.domaene));

const istObjekt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const sammlung = (wert, t) => {
  const s = t.pfad == null ? wert : istObjekt(wert) ? wert[t.pfad] : null;
  if (t.form === "objekt") return istObjekt(s) ? Object.entries(s).map(([id, w]) => ({ id, wert: w })) : [];   // Objekt-Teil : eine Zeile je Schlüssel
  return Array.isArray(s) ? s : [];
};
/** Die Bereiche, die eine Geste (basis → wert) berührt. */
export function waechterBereiche(d, basis, wert) {
  const aus = new Set();
  for (const t of d.teile) {
    const fn = d.waechter && d.waechter[t.teil];
    if (!fn) continue;
    const a = new Map(sammlung(basis, t).filter((e) => e && e.id != null).map((e) => [String(e.id), e]));
    const n = new Map(sammlung(wert, t).filter((e) => e && e.id != null).map((e) => [String(e.id), e]));
    for (const [id, e] of n) if (!a.has(id) || JSON.stringify(a.get(id)) !== JSON.stringify(e)) for (const b of fn(a.get(id) || null, e)) aus.add(b);
    for (const [id, e] of a) if (!n.has(id)) for (const b of fn(e, null)) aus.add(b);
  }
  return [...aus].sort();
}
/** Basis und Wert mit Wächter-Zeilen : die Wächter, die dieser Browser kennt (`gesehen`), bleiben ; jeder
 *  berührte Bereich bekommt `jetzt`. Nur für Domänen mit Wächter und Werte-Objekte ; sonst unverändert. */
// Der Wert einer Wächter-Zeile ist je Geste EINMALIG (Zeit + Zufall) : KERN v2d ③ nimmt eine Zeile, die schon
// genau so dasteht, als erledigt an — zwei Gesten in derselben Millisekunde dürfen sich nicht gleichen.
const einmalig = () => new Date().toISOString() + "~" + Math.random().toString(36).slice(2, 10);
export function mitWaechter(d, basis, wert, gesehen, jetzt = einmalig()) {
  if (!d.waechter || !istObjekt(wert) || (basis != null && !istObjekt(basis))) return { basis, wert, bereiche: [] };
  const w = istObjekt(gesehen) ? gesehen : istObjekt(basis) && istObjekt(basis.waechter) ? basis.waechter : {};
  const bereiche = waechterBereiche(d, basis, wert);
  const neuW = { ...w };
  for (const b of bereiche) neuW[b] = jetzt;
  return { basis: basis == null ? basis : { ...basis, waechter: w }, wert: { ...wert, waechter: neuW }, bereiche };
}
/** Die Spezifikation in der Form des Servers (kv_zeilen_domaenen.spec : pfad als Array). */
export const u8ServerSpec = (d) => u8Teile(d).map((t) => ({ teil: t.teil, pfad: t.pfad == null ? [] : [t.pfad], form: t.form }));

/** Hat DIESES Konto den Schlüssel « en part » gelesen (Eigen-Weg, lib/kvEigen.js — Mitarbeiter-Konto) ?
 *  Dann bleibt er beim Eigen-Weg (app_state_eigen_schreiben) : die Tür schreibt die KV-Kopie mit den
 *  Rechten des Aufrufers, ein MA-Konto bekäme 42501 und verlöre seinen heutigen Weg. Betrifft in U8
 *  state:notation, state:fahrgemeinschaft, state:fahrgemeinschaften, state:fahrgemeinschaft_vorschlaege,
 *  state:fahrgemeinschaft_probleme (EIGEN_SCHLUESSEL). Gleiche Wache wie D5 (d5Zeilen.js). */
export const alsTeilGelesen = (key) => {
  try { const st = typeof window !== "undefined" && window.storage; return !!(st && typeof st.alsTeilGelesen === "function" && st.alsTeilGelesen(key)); }
  catch { return false; }
};

const GESEHEN = new Map(); const mitBlobPruefung = (p) => [...(Array.isArray(p) ? p.filter((x) => x && x.teil !== "*blob") : []), { teil: "*blob", id: "" }];   // KERN v2h (D) : Wächter-Gesten prüfen « *blob »
/** Anmeldung wie zeilenDomaeneAnmelden des KERN (v2c), mit den Wächter-Zeilen. Die Wache des Eigen-Wegs
 *  steht seit KERN v2c ZENTRAL in storage.js (zeileEigen) ; sie bleibt hier zusätzlich (Koordinator R13 A1). */
export function u8Anmelden() {
  for (const d of U8_ANGEMELDET) {
    const re = reFuer(d.key), teile = u8Teile(d), spec = { domaene: d.domaene, teile };
    ZEILEN_DOMAENEN.set(d.domaene, { domaene: d.domaene, re, teile });
    zeilenTuerSetzen({
      domaene: d.domaene,
      passt: (key) => !/^demo:/.test(String(key || "")) && re.test(String(key || "")) && !alsTeilGelesen(key),
      an: () => zeileSchreibenAn(d.domaene),
      schreiben: async (key, wert, basis, ent, pruefen) => {
        if (!d.waechter || basis === undefined) return zeileSchreiben(key, wert, basis, spec, ent, pruefen);
        // Was dieser Browser zuletzt geschrieben hat, kennt storage.js ohne die Wächter (ZEILE_STAND = der Wert
        // der Geste) : sie kommen aus GESEHEN, solange die Basis genau dieser Wert ist ; sonst aus der Basis.
        const m = GESEHEN.get(key);
        const g = m && JSON.stringify(basis) === m.text ? m.waechter : null;
        const x = mitWaechter(d, basis, wert, g);
        const r = await zeileSchreiben(key, x.wert, x.basis, spec, ent, mitBlobPruefung(pruefen));   // v2h (D) : keine Schreibung an der Tür vorbei seit meiner Basis
        if (r && r.ok) GESEHEN.set(key, { text: JSON.stringify(wert), waechter: x.wert.waechter });
        return r;
      },
      // KERN v2 (D5 e) : die wartende Schreibung geht als Zeilen nach, von der Basis vor der Unterbrechung
      // (mit Wächter-Zeilen wie die Geste) ; ohne Basis der heutige Rejeu.
      nachsenden: (key, json, eintrag) => {
        if (!eintrag || typeof eintrag.zeileBasis !== "string") return ZEILE_BLOB;
        let wert, basis;
        try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
        const x = mitWaechter(d, basis, wert, null);
        return zeileSchreiben(key, x.wert, x.basis, spec, eintrag.entfernen || null, d.waechter ? mitBlobPruefung(eintrag.zeilePruefen) : eintrag.zeilePruefen || null);   // wie KERN v2c ② / v2e / v2h (D)
      },
    });
  }
}
u8Anmelden();
