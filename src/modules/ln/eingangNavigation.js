// ============================================================
//  K3-LN-NAVI · 30.10.2026 — DIE EINGEGANGENEN LEISTUNGSNACHWEISE,
//  UNTERSCHIEDEN UND EINGEORDNET.
//
//  Inhaber-Auftrag (wörtlich, #43) : « on doit bien unterscheiden les
//  Leistungsnachweis reçus et ça doit être bien classé... avec un système de
//  recherche.. » — ein Eingang, der nicht gelesen ist, sieht einem
//  akzeptierten Nachweis heute zum Verwechseln ähnlich. Diese Datei gibt
//  jedem Eingang GENAU EIN Wort, nennt seine QUELLE, ordnet ihn nach
//  Baustelle und KW ein und zählt ihn — und sie sagt, was sie nicht weiß.
//
//  ============================================================
//  DIESE DATEI IST REIN, UND DAS IST IHR GANZER ZWECK.
//
//  Keine I/O, keine Uhr, kein localStorage, kein React. `jetzt` und die
//  Dossiers kommen vom Aufrufer, wie bei `postfach.js`. Es gibt NUR EINE
//  Lesung : jede Funktion hier baut auf `postfachLesen`/`filtern`/
//  `nachZeitraum`/`zaehlen` auf, statt eine zweite Regel zu schreiben.
//  Zwei parallele Lesungen wären beim ersten Korrektiv auseinandergelaufen —
//  genau das verbietet Klausel 266.
//
//  ============================================================
//  WAS HIER NICHT ERFUNDEN WIRD.
//  · Eine Quelle, die kein Feld belegt, bleibt `unbekannt`. Sie fällt nicht
//    stumm auf „Sakra“ zurück — ein stummer Rückfall ließe einen Eingang
//    ohne Herkunft wie einen Sakra-Upload aussehen.
//    AUSNAHME, und sie ist benannt : eine Einreichung des klassischen Flusses
//    MIT Datei und ohne `quelle` IST ein Sakra-Upload (`logic.js quelleVon`,
//    Rückwärtskompatibilität state:ln v1). `quelleGeerbt()` sagt es an.
//  · Ein unbekannter Zustand heißt `unbekannt`, nie `eingegangen`.
//  · Eine Lücke entsteht nur aus einer BESTÄTIGTEN Erwartung. Eine bloß
//    geplante Schicht wird hier nie zu einer Pflicht (`postfach.js §7`).
//  · Eine nicht gelesene Quelle gibt `null` und `nicht gemessen`, nie Null.
// ============================================================
import {
  ACHSE_WOCHE, ACHSEN, NICHT_GEMESSEN,
  HERKUNFT_DOKUMENT, HERKUNFT_KLASSISCH,
  KONTROLLE_OFFEN, KONTROLLE_KORREKTUR, KONTROLLE_ANGENOMMEN,
  KONTROLLE_ABGELEHNT, KONTROLLE_KLASSISCH,
  ERWARTUNG_STAND, Z_ARCHIVIERT,
  kwVonIso, filtern, nachZeitraum, zaehlen,
} from "./postfach.js";
import { kwSchluessel } from "../gemeinsam/modulNavigation.js"; import { lnPostfachDesign1212An, istVorbereitet, projektRepere, ZUSTAND_VORBEREITET, ZUSTAND_VORBEREITET_META } from "./lnPostfachDesign1212.js";   /* M3 12.12 (clé ln:postfach_design_1212, AUS : rien ne change) */ import { berlinTag } from "../../lib/dates.js";

const txt = (v) => String(v == null ? "" : v).trim();
const ids = (liste) => new Set((Array.isArray(liste) ? liste : []).map((d) => d && d.id).filter(Boolean));

// ------------------------------------------------------------
//  EIN WOCHENSCHLÜSSEL IM GANZEN MODUL.
//
//  K4-PRÜFER-12 (#43 6535724555) : der Schirm bildete den Schlüssel über
//  `kwSchluessel` der gemeinsamen Komponente (`2026-W40`), diese Schicht gab
//  ihn als `2026-KW40`. `includes()` war damit nie wahr, und jeder Klick auf
//  eine Woche leerte den Schirm, statt ihn einzugrenzen.
//
//  ENTSCHIEDEN (R3, Leitstand-3) : es gilt EIN Format, das der gemeinsamen
//  Komponente. Sie bleibt unberührt — sie hat GRÜN und vier Module hängen an
//  ihr. `postfach.js` behält sein `2026-KW40` ebenfalls, denn dieser
//  Schlüssel steht in der DATENSCHICHT (der Wochen-Abschluss,
//  `postfachRepository.js KW_MUSTER`) : ihn dort zu ändern hieße,
//  gespeicherte Zeilen umzudeuten. Er wird deshalb HIER, an der Grenze
//  dieser Schicht, in die Hausform gebracht — an einer Stelle, nicht an
//  sieben. Nach außen gibt diese Datei nur noch `2026-W40`.
// ------------------------------------------------------------
const KW_POSTFACH = /^(\d{4})-KW(\d{2})$/;

/** Der Wochenschlüssel des Postfachs in der Hausform. Alles andere (ein Tag,
 *  ein Monat, ein Jahr, `ohne_datum`) geht unverändert durch. */
export function kwNavSchluessel(s) {
  const m = KW_POSTFACH.exec(txt(s));
  return m ? kwSchluessel({ jahr: Number(m[1]), kw: Number(m[2]) }) : txt(s);
}

/** `nachZeitraum` des Postfachs, mit den Wochenschlüsseln dieser Schicht.
 *  Nur die Achse WOCHE kennt zwei Formate; die drei anderen sind gleich.
 *  Die Querverweise einer Gruppe (`beginntIn`, `bis`) zeigen selbst auf
 *  Gruppenschlüssel und werden mitgezogen — sonst zeigte `beginntIn` auf
 *  einen Schlüssel, den keine Gruppe mehr trägt. Nichts wird verändert:
 *  die Kopien sind flach, die Dossiers bleiben dieselben Objekte. */
function periodenNav(perioden, achse) {
  if (achse !== ACHSE_WOCHE) return perioden;
  const nav = (x) => (x == null ? x : kwNavSchluessel(x));
  return {
    ...perioden,
    gruppen: perioden.gruppen.map((g) => ({
      ...g,
      schluessel: nav(g.schluessel),
      eintraege: g.eintraege.map((e) => ({
        ...e,
        bis: nav(e.bis),
        imGruppe: e.imGruppe ? { ...e.imGruppe, beginntIn: nav(e.imGruppe.beginntIn) } : e.imGruppe,
        fortsetzungMarke: e.fortsetzungMarke
          ? { ...e.fortsetzungMarke, beginntIn: nav(e.fortsetzungMarke.beginntIn) }
          : e.fortsetzungMarke,
      })),
    })),
  };
}

// ------------------------------------------------------------
//  DIE VIER QUELLEN, DIE DER INHABER SEHEN WILL.
//
//  `logic.js` kennt drei Wörter im Speicher (`LN_QUELLE` : sakra,
//  mitarbeiter, ln_manager). Der Inhaber nennt vier Dinge : Sakra, MA, Büro
//  und digital. Das vierte ist KEIN viertes Speicherwort : ein in der App
//  entstandener und dort unterschriebener LNW hat gar keine Einreichung
//  (`eingang: null`, « une naissance n'est pas une réception »,
//  `lib/dokument/objekt.js`). Er wird hier als eigene Quelle BENANNT, damit
//  er nicht als Einreichung ohne Absender erscheint. Geschrieben wird dafür
//  nichts : die Quelle wird gelesen.
// ------------------------------------------------------------
export const QUELLE_SAKRA = "sakra";
export const QUELLE_MITARBEITER = "mitarbeiter";
export const QUELLE_BUERO = "buero";
export const QUELLE_DIGITAL = "digital";
export const QUELLE_UNBEKANNT = "unbekannt";
export const LN_EINGANG_QUELLE = Object.freeze([
  QUELLE_SAKRA, QUELLE_MITARBEITER, QUELLE_BUERO, QUELLE_DIGITAL,
]);
export const LN_EINGANG_QUELLE_META = Object.freeze({
  [QUELLE_SAKRA]: { label: "Sakra", kurz: "SA", ic: "🦺",
    satz: "Der Sakra der Schicht hat den Nachweis hochgeladen." },
  [QUELLE_MITARBEITER]: { label: "Mitarbeiter", kurz: "MA", ic: "👷",
    satz: "Ein Mitarbeiter hat den Nachweis eingereicht." },
  [QUELLE_BUERO]: { label: "Büro", kurz: "LNM", ic: "🗂",
    satz: "Das LN-Management hat den Nachweis selbst hochgeladen und nach Einsatzzeitraum zugeordnet." },
  [QUELLE_DIGITAL]: { label: "Digital", kurz: "LNW", ic: "🖊",
    satz: "In der App entstanden und dort unterschrieben — es gibt keine Einreichung von außen." },
  [QUELLE_UNBEKANNT]: { label: "Quelle unbekannt", kurz: "?", ic: "?",
    satz: "Diese Fassung kann die Quelle nicht belegen — es wird nichts daraus geschlossen." },
});
export const quelleMetaVon = (q) => LN_EINGANG_QUELLE_META[txt(q)] || LN_EINGANG_QUELLE_META[QUELLE_UNBEKANNT];

/** Die Quelle EINES Dossiers, aus den Feldern, die sie belegen. */
export function quelleVonDossier(d) {
  if (!d || typeof d !== "object") return QUELLE_UNBEKANNT;
  const roh = txt(d.eingang && d.eingang.quelle).toLowerCase();
  if (roh === "mitarbeiter") return QUELLE_MITARBEITER;
  if (roh === "ln_manager") return QUELLE_BUERO;
  if (roh === "sakra") return QUELLE_SAKRA;
  // In der App geboren : keine Einreichung, also niemand, der sie abgegeben hat.
  if (d.herkunft === HERKUNFT_DOKUMENT && !d.eingang) return QUELLE_DIGITAL;
  // state:ln v1 : eine Einreichung des klassischen Flusses MIT Datei und ohne
  // `quelle` ist ein Sakra-Upload. `logic.js quelleVon` liest sie seit v1 so.
  if (d.herkunft === HERKUNFT_KLASSISCH && Array.isArray(d.dateien) && d.dateien.length) return QUELLE_SAKRA;
  return QUELLE_UNBEKANNT;
}

/** Wahr, wenn die Quelle NICHT im Eingang steht, sondern aus der
 *  v1-Rückwärtskompatibilität gelesen wurde. Der Bildschirm sagt es an,
 *  statt eine geerbte Lesung als Beleg auszugeben. */
export const quelleGeerbt = (d) =>
  quelleVonDossier(d) === QUELLE_SAKRA && !txt(d && d.eingang && d.eingang.quelle);

// ------------------------------------------------------------
//  DIE ZUSTÄNDE DES EINGANGS, EINER JE DOSSIER.
//
//  `dossier.js` hat die acht Dossier-Status und `postfach.js` die sechs
//  Kontroll-Stände. Keiner von beiden beantwortet die Frage des Inhabers :
//  « liegt der hier vor mir schon geprüft, oder wartet er noch ? » Diese
//  Lesung antwortet mit GENAU EINEM Wort je Dossier, und jedes Wort trägt
//  den SATZ, der den Fehlschluss verbietet („verschickt“ als „akzeptiert“
//  gelesen) — dieselbe Vorsichtsmaßnahme wie `LN_DOSSIER_META`.
//
//  Geschrieben wird nichts : der Zustand wird aus Kontrolle, Zuordnung und
//  Archiv gelesen. Die Reihenfolge der Liste ist die ARBEITSREIHENFOLGE :
//  was zu tun ist, steht oben.
// ------------------------------------------------------------
export const ZUSTAND_EINGEGANGEN = "eingegangen";
export const ZUSTAND_ZUZUORDNEN = "zuzuordnen";
export const ZUSTAND_IN_KORREKTUR = "in_korrektur";
export const ZUSTAND_ABGELEHNT = "abgelehnt";
export const ZUSTAND_AKZEPTIERT = "akzeptiert";
export const ZUSTAND_ARCHIVIERT = "archiviert";
export const ZUSTAND_UNBEKANNT = "unbekannt";
export const LN_EINGANG_ZUSTAND = Object.freeze([
  ZUSTAND_EINGEGANGEN, ZUSTAND_ZUZUORDNEN, ZUSTAND_IN_KORREKTUR,
  ZUSTAND_ABGELEHNT, ZUSTAND_AKZEPTIERT, ZUSTAND_ARCHIVIERT, ZUSTAND_UNBEKANNT,
]);
export const LN_EINGANG_ZUSTAND_META = Object.freeze({
  [ZUSTAND_EINGEGANGEN]: { label: "Eingegangen, zu prüfen", farbe: "blau", ic: "⏳", offen: true,
    satz: "Da und noch ungeprüft — ein eingegangenes Dokument ist nicht akzeptiert." },
  [ZUSTAND_ZUZUORDNEN]: { label: "Zuzuordnen", farbe: "orange", ic: "📍", offen: true,
    satz: "Eingegangen, aber ohne Baustelle oder ohne bestätigten Leistungszeitraum — er zählt für keine Woche." },
  [ZUSTAND_IN_KORREKTUR]: { label: "In Korrektur", farbe: "orange", ic: "✎", offen: true,
    satz: "Zurückgegeben und erwartet eine neue Fassung." },
  [ZUSTAND_ABGELEHNT]: { label: "Abgelehnt", farbe: "rot", ic: "✕", offen: true,
    satz: "Abgelehnt — für diese Leistung liegt kein gültiger Nachweis vor." },
  [ZUSTAND_AKZEPTIERT]: { label: "Akzeptiert", farbe: "gruen", ic: "✓", offen: false,
    satz: "Geprüft und angenommen — der Nachweis ist nicht mehr geschuldet." },
  [ZUSTAND_ARCHIVIERT]: { label: "Archiviert", farbe: "grau", ic: "📦", offen: false,
    satz: "Abgelegt. Er bleibt lesbar und steht in keiner Arbeitsliste mehr." },
  [ZUSTAND_UNBEKANNT]: { label: "Unbekannter Zustand", farbe: "grau", ic: "?", offen: false,
    satz: "Diese Fassung kennt diesen Stand nicht — es wird nichts daraus geschlossen." },
});
export const zustandMetaVon = (z) => (txt(z) === ZUSTAND_VORBEREITET && lnPostfachDesign1212An() ? ZUSTAND_VORBEREITET_META : LN_EINGANG_ZUSTAND_META[txt(z)] || LN_EINGANG_ZUSTAND_META[ZUSTAND_UNBEKANNT]);
/** M3 12.12 — les zustand de la tafel, dans l'ordre du travail ; sous AN de ln:postfach_design_1212, « Vorbereitet · zu ergänzen » s'y range avant « Akzeptiert ». AUS : LN_EINGANG_ZUSTAND. */
export function eingangZustaende(an = lnPostfachDesign1212An()) {
  if (!an) return LN_EINGANG_ZUSTAND;
  const i = LN_EINGANG_ZUSTAND.indexOf(ZUSTAND_AKZEPTIERT);
  return [...LN_EINGANG_ZUSTAND.slice(0, i), ZUSTAND_VORBEREITET, ...LN_EINGANG_ZUSTAND.slice(i)];
}

/** Der EINE Zustand eines eingegangenen Nachweises. */
export function eingangsZustand(d) {
  if (!d || typeof d !== "object") return ZUSTAND_UNBEKANNT;
  if (txt(d.zustand) === Z_ARCHIVIERT || txt(d.klassischZustand) === Z_ARCHIVIERT) return ZUSTAND_ARCHIVIERT;
  const stand = d.kontrolle ? txt(d.kontrolle.stand) : "";
  if (stand === KONTROLLE_ANGENOMMEN || stand === KONTROLLE_KLASSISCH) return ZUSTAND_AKZEPTIERT;
  if (stand === KONTROLLE_ABGELEHNT) return ZUSTAND_ABGELEHNT;
  if (stand === KONTROLLE_KORREKTUR) return ZUSTAND_IN_KORREKTUR;
  if (stand !== KONTROLLE_OFFEN) return ZUSTAND_UNBEKANNT;   // auch KONTROLLE_UNBEKANNT und ein leerer Stand
  if (lnPostfachDesign1212An() && istVorbereitet(d)) return ZUSTAND_VORBEREITET;   // M3 12.12 (b) : vorbereitet ≠ eingegangen
  // Die Prüfung ist offen. Was nicht eingeordnet ist, nennt sich zuerst so :
  // es zählt für keine Woche und für keine Baustelle.
  if (!txt(d.baustelleKey) || !d.zeitraumBestaetigt) return ZUSTAND_ZUZUORDNEN;
  return ZUSTAND_EINGEGANGEN;
}

/** Was noch Arbeit ist. Keine Summe über die Zustände : sie schließen sich
 *  aus, und `offen` ist die Teilsumme der vier offenen. */
export const eingangOffen = (d) => zustandMetaVon(eingangsZustand(d)).offen === true;

// ------------------------------------------------------------
//  DIE EINGANGSLISTEN — EINE JE ZUSTAND, MIT ZÄHLERN.
// ------------------------------------------------------------
/**
 *  `null` als Dossier-Liste heißt : nicht gelesen. Dann gibt es keine Liste
 *  und keine Null, sondern `nicht gemessen`. Eine TEILWEISE Lesung
 *  (`gemessen: false`) gibt ihre Listen aus und sagt dazu, dass die Zahlen
 *  nicht vollständig sind — wie `postfachLesen` es tut.
 */
export function eingangsListen(dossiers, { gemessen = true } = {}) {
  if (!Array.isArray(dossiers)) {
    return { gemessen: false, grund: NICHT_GEMESSEN, listen: null, zaehler: null, gesamt: null, offen: null };
  }
  const ZL = eingangZustaende();   // M3 12.12 : AUS = LN_EINGANG_ZUSTAND
  const je = new Map(ZL.map((z) => [z, []]));
  for (const d of dossiers) je.get(eingangsZustand(d)).push(d);
  const listen = ZL.map((z) => {
    const teil = je.get(z);
    return {
      zustand: z, ...zustandMetaVon(z),
      anzahl: ids(teil).size, dossiers: teil,
      zaehler: zaehlen(teil, { gemessen }),
      leerSatz: `Kein Nachweis im Zustand „${zustandMetaVon(z).label}“ in diesem Bereich.`,
    };
  });
  const zaehler = {};
  for (const l of listen) zaehler[l.zustand] = l.anzahl;
  return {
    gemessen: !!gemessen, grund: gemessen ? null : NICHT_GEMESSEN,
    listen, zaehler, gesamt: ids(dossiers).size,
    offen: listen.filter((l) => l.offen).reduce((s, l) => s + l.anzahl, 0),
  };
}

/** Die Zähler je Quelle. Wurzel-Identitäten, nie Versionen. */
export function quellenZaehler(dossiers) {
  if (!Array.isArray(dossiers)) return null;
  const z = {};
  for (const q of [...LN_EINGANG_QUELLE, QUELLE_UNBEKANNT]) z[q] = 0;
  const gesehen = new Set();
  let geerbt = 0;
  for (const d of dossiers) {
    const id = d && d.id;
    if (!id || gesehen.has(id)) continue;   // eine Wurzel zählt einmal
    gesehen.add(id);
    z[quelleVonDossier(d)] += 1;
    if (quelleGeerbt(d)) geerbt += 1;
  }
  z.gesamt = gesehen.size;
  // Wie viele dieser Sakra-Lesungen aus der v1-Rückwärtskompatibilität
  // kommen und nicht aus einem Feld. Der Bildschirm sagt es an.
  z.geerbt = geerbt;
  return z;
}

// ------------------------------------------------------------
//  DIE KALENDERWOCHE EINES DOSSIERS.
//
//  Die Woche kommt aus dem LEISTUNGSZEITRAUM, wenn er bestätigt ist, sonst
//  aus dem Empfang — und dann MARKIERT (`nachEmpfang`), wie `nachZeitraum`
//  es auch tut. Ein Zeitraum über zwei Wochen gehört zu BEIDEN : der
//  KW-Filter findet ihn in jeder, der Zähler einer Gruppe zählt ihn nur
//  dort, wo er beginnt (das macht `nachZeitraum`).
// ------------------------------------------------------------
export function kwVonDossier(d) {
  if (!d || typeof d !== "object") return null;
  if (d.zeitraumBestaetigt && d.zeitraum && txt(d.zeitraum.von)) {
    const k = kwVonIso(txt(d.zeitraum.von));
    if (k) return { ...k, schluessel: kwSchluessel(k), nachEmpfang: false };
  }
  const k = kwVonIso(berlinTag(d.empfangAm));   // MOD-LN 1111 · 28 : le JOUR de Berlin, pas celui d'UTC (un scan de 00:30 tombait la veille)
  return k ? { ...k, schluessel: kwSchluessel(k), nachEmpfang: true } : null;
}

/** ALLE Wochenschlüssel, die ein Dossier berührt. */
export function kwsVonDossier(d) {
  if (!d || typeof d !== "object") return [];
  const tage = d.zeitraumBestaetigt && Array.isArray(d.tage) && d.tage.length ? d.tage : null;
  if (!tage) {
    const k = kwVonDossier(d);
    return k ? [k.schluessel] : [];
  }
  const out = [];
  for (const t of tage) {
    const k = kwVonIso(t);
    if (!k) continue;
    const s = kwSchluessel(k);
    if (s && !out.includes(s)) out.push(s);
  }
  return out;
}

/** Die KW-Schlüssel der Lesung, aufsteigend — das Angebot des KW-Schalters. */
export function kwAuswahl(dossiers) {
  if (!Array.isArray(dossiers)) return null;
  const alle = new Set();
  for (const d of dossiers) for (const s of kwsVonDossier(d)) alle.add(s);
  return [...alle].sort((a, b) => a.localeCompare(b));
}

// ------------------------------------------------------------
//  WELCHE BAUSTELLE IST DIESELBE BAUSTELLE?
//
//  `baustelleKey` eines Dossiers des klassischen Flusses ist der
//  STELLUNGS-Schlüssel `<Woche>|<Kasten>` : dieselbe Baustelle trägt in
//  KW 40 und KW 41 zwei verschiedene Schlüssel. Nach ihm zu gruppieren
//  hätte „Baustelle, dann KW“ zu „Baustelle-in-einer-Woche“ gemacht — die
//  Einordnung, die der Inhaber gerade nicht bekommt.
//
//  Das Haus hat die Antwort schon entschieden (`management.js
//  boxenGleicherBaustelle`, Entscheidung 24.07) : dieselbe Baustelle = DER
//  GLEICHE NAME UND DIE GLEICHE A-NUMMER, beides verlangt. Dieselbe
//  Normalisierung wird hier benutzt, keine zweite Regel.
//
//  Fehlt eines von beiden, wird NICHTS zusammengelegt : das Dossier bleibt
//  unter seinem Stellungs-Schlüssel, und die Gruppe sagt es an
//  (`identGenau: false`). Zwei Baustellen stumm zu verschmelzen wäre
//  schlimmer als zwei Gruppen zu zeigen.
// ------------------------------------------------------------
const DIAKRITIKA = new RegExp("[\u0300-\u036f]", "g");
const vergleichbar = (v) => txt(v).toLowerCase()
  .normalize("NFD").replace(DIAKRITIKA, "").replace(/\s+/g, " ");

/** `{ ident, identGenau, titel, anr }` — die Identität der Baustelle eines
 *  Dossiers. `identGenau: false` heißt : Name oder A-Nummer fehlt, und das
 *  Dossier bleibt bei seinem Stellungs-Schlüssel. */
export function baustelleIdent(d) {
  if (!d || typeof d !== "object") return null;
  const titel = txt(d.baustelle);
  const anr = txt(d.anr);
  const key = txt(d.baustelleKey);
  if (!titel && !anr && !key) return null;
  const T = vergleichbar(titel);
  const A = vergleichbar(anr);
  if (T && A) return { ident: `${T}|${A}`, identGenau: true, titel, anr };
  const P = T && lnPostfachDesign1212An() ? projektRepere(d) : null;   // M3 12.12 (a) : une Baustelle de projet (sans A-Nr) se regroupe par son repère
  if (P) return { ident: `${T}|${P}`, identGenau: true, titel, anr, projekt: P };
  return { ident: `schluessel:${key || T || A}`, identGenau: false, titel, anr };
}

// ------------------------------------------------------------
//  DIE EINORDNUNG : BAUSTELLE, DANN ZEITRAUM.
//
//  Die zweite Ebene ist NICHT neu geschrieben : jede Baustellen-Gruppe
//  bekommt `nachZeitraum` des Postfachs, mit seinen Fortsetzungs-Marken und
//  seinen Zählern. Vier Achsen (Tag, Woche, Monat, Jahr) kommen damit
//  umsonst mit — Klausel 266 verlangt sie, und sie sind schon gebaut.
// ------------------------------------------------------------
export function gruppenNachBaustelleUndZeitraum(dossiers, { achse = ACHSE_WOCHE } = {}) {
  if (!Array.isArray(dossiers)) {
    return { gemessen: false, grund: NICHT_GEMESSEN, achse: null, gruppen: null, ohneBaustelle: null };
  }
  const a = ACHSEN.includes(achse) ? achse : ACHSE_WOCHE;
  const je = new Map();
  const ohne = [];
  for (const d of dossiers) {
    const id = baustelleIdent(d);
    if (!id || !txt(d && d.baustelleKey)) { ohne.push(d); continue; }
    if (!je.has(id.ident)) {
      je.set(id.ident, {
        ident: id.ident, identGenau: id.identGenau,
        baustelle: id.titel || txt(d.baustelleKey), anr: id.anr || null,
        // Die Stellungs-Schlüssel, die diese eine Baustelle über die Wochen
        // trägt. Der Bildschirm braucht sie für seine Sprünge.
        baustelleKeys: [], baustelleKey: txt(d.baustelleKey), dossiers: [],
      });
    }
    const g = je.get(id.ident);
    if (!g.baustelleKeys.includes(txt(d.baustelleKey))) g.baustelleKeys.push(txt(d.baustelleKey));
    g.dossiers.push(d);
  }
  const gruppen = [...je.values()].sort((x, y) =>
    x.baustelle.localeCompare(y.baustelle, "de") || x.ident.localeCompare(y.ident));
  for (const g of gruppen) {
    g.anzahl = ids(g.dossiers).size;
    g.perioden = periodenNav(nachZeitraum(g.dossiers, a), a);
    g.zustaende = eingangsListen(g.dossiers).zaehler;
    g.quellen = quellenZaehler(g.dossiers);
    g.baustelleKeys.sort();
    if (!g.identGenau) {
      g.identSatz = "Name oder A-Nummer fehlt — diese Baustelle wird über die Wochen nicht zusammengelegt.";
    }
  }
  return {
    gemessen: true, grund: null, achse: a, gruppen,
    ohneBaustelle: {
      dossiers: ohne, anzahl: ids(ohne).size,
      satz: "Noch keiner Baustelle zugeordnet — diese Nachweise zählen für keine Woche und für keine Baustelle.",
    },
  };
}

/**
 *  DIE UMGEKEHRTE EINORDNUNG : ZEITRAUM, DANN BAUSTELLE — für den
 *  Gruppierungs-Schalter der gemeinsamen Komponente („KW“ statt
 *  „Baustelle“). Die erste Ebene ist wieder `nachZeitraum`, die zweite
 *  wieder `baustelleIdent` : keine dritte Regel.
 */
export function gruppenNachZeitraum(dossiers, { achse = ACHSE_WOCHE } = {}) {
  if (!Array.isArray(dossiers)) {
    return { gemessen: false, grund: NICHT_GEMESSEN, achse: null, gruppen: null, ohneZeitraum: null };
  }
  const a = ACHSEN.includes(achse) ? achse : ACHSE_WOCHE;
  const perioden = periodenNav(nachZeitraum(dossiers, a), a);
  const gruppen = perioden.gruppen.map((p) => {
    // Nur was in dieser Periode BEGINNT, zählt hier — eine Fortsetzung
    // wird in `nachZeitraum` eigens gezählt und doppelt nie eine Summe.
    const beginnend = p.eintraege.filter((e) => e.imGruppe.beginnt).map((e) => e.dossier);
    const je = gruppenNachBaustelleUndZeitraum(beginnend, { achse: a });
    return {
      schluessel: p.schluessel, achse: a,
      anzahl: ids(beginnend).size, fortsetzungen: p.fortsetzungen,
      zaehler: p.zaehler, zustaende: eingangsListen(beginnend).zaehler,
      quellen: quellenZaehler(beginnend),
      baustellen: je.gruppen, ohneBaustelle: je.ohneBaustelle,
    };
  });
  return {
    gemessen: true, grund: null, achse: a, gruppen,
    ohneZeitraum: {
      dossiers: perioden.ohneZeitraum, anzahl: ids(perioden.ohneZeitraum).size,
      satz: "Ohne Leistungszeitraum und ohne Empfangsdatum — diese Nachweise lassen sich in keine Periode einordnen.",
    },
  };
}

// ------------------------------------------------------------
//  DIE SUCHE.
//
//  Der Inhaber nennt sechs Dinge : Baustelle, Person, Kunde, Zeitraum,
//  Nummer, Dateiname. `postfach.js filtern` sucht heute über fünf Felder
//  (Baustelle, A-Nummer, Kunde, Nummer, Id, Akte) — PERSON, DATEINAME und
//  ZEITRAUM fehlen. Sie kommen hier dazu, und `filtern` bleibt unberührt :
//  seine Bänke bleiben grün, weil keine seiner Antworten sich ändert.
// ------------------------------------------------------------
/** Der Heuhaufen eines Dossiers, klein geschrieben. */
export function eingangSuchHeu(d) {
  if (!d || typeof d !== "object") return "";
  const personen = [];
  if (d.eingang && txt(d.eingang.von)) personen.push(txt(d.eingang.von));
  if (d.kontrolle && txt(d.kontrolle.von)) personen.push(txt(d.kontrolle.von));
  if (d.freigabe && txt(d.freigabe.von)) personen.push(txt(d.freigabe.von));
  const unterschriften = d.nachweise && Array.isArray(d.nachweise.unterschriften) ? d.nachweise.unterschriften : [];
  for (const u of unterschriften) if (u && txt(u.name)) personen.push(txt(u.name));
  const dateien = (Array.isArray(d.dateien) ? d.dateien : []).map((x) => txt(x && x.fname)).filter(Boolean);
  if (d.nachweise && d.nachweise.rueckgabe && txt(d.nachweise.rueckgabe.name)) dateien.push(txt(d.nachweise.rueckgabe.name));
  const zeit = [];
  if (d.zeitraum) for (const x of [d.zeitraum.von, d.zeitraum.bis]) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(x)); zeit.push(txt(x), m ? `${m[3]}.${m[2]}.${m[1]} ${m[3]}.${m[2]}.${m[1].slice(2)}` : ""); }   // MOD-LN 1111 · 27 : la date se cherche comme elle s'affiche (29.09.2026, 29.09.26)
  if (txt(d.empfangAm)) zeit.push(berlinTag(d.empfangAm));
  for (const s of kwsVonDossier(d)) {
    zeit.push(s);
    const m = /-W(\d{2})$/.exec(s);
    // „KW 44“, „kw44“ und „44“ sollen dieselbe Woche finden : so tippt man sie.
    // `2026-KW44` bleibt als SCHREIBWEISE suchbar — sie steht an den anderen
    // Schirmen des Postfachs und wird so getippt. Eine Schreibweise im
    // Heuhaufen ist kein zweiter Schlüssel : verglichen wird allein `s`.
    if (m) zeit.push(`kw${Number(m[1])}`, `kw ${Number(m[1])}`, `${s.slice(0, 4)}-KW${m[1]}`);
  }
  return [
    d.baustelle, d.anr, d.anrAufDemBlatt, d.kunde, d.nummer, d.id, d.akte,
    ...personen, ...dateien, ...zeit,
  ].filter(Boolean).join(" ").toLowerCase();
}

/**
 *  Die Filter des Postfachs, PLUS Quelle, KW und Eingangs-Zustand, PLUS die
 *  erweiterte Suche. Jedes fehlende Kriterium filtert NICHTS. Mehrere Wörter
 *  gelten zusammen (UND) : „muster kw44“ findet den Nachweis dieser Woche
 *  dieser Baustelle, nicht alles von beidem.
 *
 *  `null` herein heißt nicht gelesen, und dann kommt `null` heraus — nie
 *  eine leere Liste, die wie „nichts gefunden“ aussieht.
 */
export function eingangFiltern(dossiers, f = {}) {
  if (!Array.isArray(dossiers)) return null;
  const { suche, quelle, kw, zustandEingang, baustelleIdent: ident, ...fuerPostfach } = (f && typeof f === "object") ? f : {};
  let liste = filtern(dossiers, fuerPostfach);
  const q = txt(quelle);
  if (q) liste = liste.filter((d) => quelleVonDossier(d) === q);
  // Die Baustelle über ALLE Wochen : `filtern({ baustelle })` vergleicht den
  // Stellungs-Schlüssel und hätte nur eine Woche behalten.
  const bi = txt(ident);
  if (bi) liste = liste.filter((d) => { const x = baustelleIdent(d); return !!x && x.ident === bi; });
  const k = txt(kw);
  if (k) liste = liste.filter((d) => kwsVonDossier(d).includes(k));
  const z = txt(zustandEingang);
  if (z) liste = liste.filter((d) => eingangsZustand(d) === z);
  const worte = txt(suche).toLowerCase().split(/\s+/).filter(Boolean);
  if (worte.length) {
    liste = liste.filter((d) => {
      const heu = eingangSuchHeu(d);
      return worte.every((w) => heu.includes(w));
    });
  }
  return liste;
}

// ------------------------------------------------------------
//  DIE LÜCKEN : „OHNE LN“ JE BAUSTELLE UND WOCHE.
//
//  Die Quelle ist `deckung()` des Postfachs, und nur sie. Eine Lücke ist
//  eine BESTÄTIGTE Erwartung, die weder gedeckt noch ausgenommen ist. Eine
//  bloß geplante Schicht (`zu_bestaetigen`) ist KEINE Lücke : sie wird
//  gezeigt und getrennt gezählt, aber sie fordert nichts.
//
//  Ist die Deckung nicht gemessen, gibt es keine Lücken-Null : es gibt
//  `nicht gemessen`. Eine Null würde „alles vollständig“ behaupten.
// ------------------------------------------------------------
export function luecken(deckungsStand, { kaesten = null } = {}) {
  if (!deckungsStand || !deckungsStand.gemessen || !Array.isArray(deckungsStand.erwartungen)) {
    return { gemessen: false, grund: NICHT_GEMESSEN, gruppen: null, gesamtOffen: null, gesamtErwartet: null, gesamtZuBestaetigen: null };
  }
  const titelVon = new Map((Array.isArray(kaesten) ? kaesten : [])
    .filter((k) => k && txt(k.key)).map((k) => [txt(k.key), txt(k.titel) || txt(k.key)]));

  const je = new Map();
  const hol = (bk) => {
    const k = bk || "";
    if (!je.has(k)) {
      je.set(k, {
        baustelleKey: k || null,
        baustelle: k ? (titelVon.get(k) || k) : null,
        ohneBaustelle: !k,
        wochen: new Map(), offen: 0, erwartet: 0, zuBestaetigen: 0,
      });
    }
    return je.get(k);
  };
  const holWoche = (g, e) => {
    const k = kwVonIso(txt(e.datum));
    const s = k ? kwSchluessel(k) : "ohne_datum";
    if (!g.wochen.has(s)) {
      g.wochen.set(s, {
        schluessel: s, kw: k ? k.kw : null, jahr: k ? k.jahr : null,
        offen: 0, erwartet: 0, zuBestaetigen: 0, erwartungen: [],
      });
    }
    return g.wochen.get(s);
  };

  let gesamtOffen = 0; let gesamtErwartet = 0; let gesamtZuBestaetigen = 0;
  for (const e of deckungsStand.erwartungen) {
    if (!e || typeof e !== "object") continue;
    const g = hol(txt(e.baustelleKey));
    const w = holWoche(g, e);
    if (!e.bestaetigt) {
      g.zuBestaetigen += 1; w.zuBestaetigen += 1; gesamtZuBestaetigen += 1;
      continue;
    }
    g.erwartet += 1; w.erwartet += 1; gesamtErwartet += 1;
    if (e.stand === ERWARTUNG_STAND.GEDECKT || e.stand === ERWARTUNG_STAND.AUSNAHME) continue;
    g.offen += 1; w.offen += 1; gesamtOffen += 1;
    w.erwartungen.push(e);
  }

  const gruppen = [...je.values()].sort((x, y) =>
    Number(!!x.ohneBaustelle) - Number(!!y.ohneBaustelle)
    || String(x.baustelle || "").localeCompare(String(y.baustelle || ""), "de"));
  for (const g of gruppen) {
    g.wochen = [...g.wochen.values()].sort((x, y) => x.schluessel.localeCompare(y.schluessel));
    for (const w of g.wochen) {
      w.satz = w.offen === 0
        ? "Für diese Woche ist jeder bestätigte Nachweis gedeckt."
        : `${w.offen} von ${w.erwartet} bestätigten Leistungen dieser Woche sind ohne Nachweis.`;
    }
  }
  return {
    gemessen: true, grund: null, gruppen,
    gesamtOffen, gesamtErwartet, gesamtZuBestaetigen,
    // Der ANTEIL wird hier NICHT gebildet : die Einheit je Kunde/Modell ist
    // nicht entschieden (`postfach.js deckung`, Arbitrage §15), und eine
    // Quote ohne Einheit wäre eine erfundene Zahl. Die ANZAHL ist ein Fakt.
    quote: null, quoteGrund: NICHT_GEMESSEN,
  };
}

// ------------------------------------------------------------
//  DIE EINE LESUNG FÜR DEN BILDSCHIRM.
//
//  Ein Aufruf, ein Objekt : die gefilterte Liste, die Listen je Zustand, die
//  Gruppen je Baustelle und Woche, die Zähler, die Auswahl-Angebote und die
//  Lücken. Der Bildschirm rechnet nichts nach.
// ------------------------------------------------------------
export function eingangsTafel(lesung, { filter = {}, achse = ACHSE_WOCHE, deckungsStand = null, kaesten = null } = {}) {
  if (!lesung || !Array.isArray(lesung.dossiers)) {
    return {
      gemessen: false, grund: NICHT_GEMESSEN, dossiers: null, listen: null,
      gruppen: null, quellen: null, kwAuswahl: null, luecken: null, gesamt: null, gezeigt: null,
    };
  }
  const gefiltert = eingangFiltern(lesung.dossiers, filter) || [];
  return {
    gemessen: !!lesung.gemessen,
    teilweise: !!lesung.teilweise,
    grund: lesung.gemessen ? null : NICHT_GEMESSEN,
    dossiers: gefiltert,
    listen: eingangsListen(gefiltert, { gemessen: !!lesung.gemessen }),
    gruppen: gruppenNachBaustelleUndZeitraum(gefiltert, { achse }),
    quellen: quellenZaehler(gefiltert),
    kwAuswahl: kwAuswahl(lesung.dossiers),
    luecken: luecken(deckungsStand, { kaesten }),
    gesamt: ids(lesung.dossiers).size,
    gezeigt: ids(gefiltert).size,
  };
}
