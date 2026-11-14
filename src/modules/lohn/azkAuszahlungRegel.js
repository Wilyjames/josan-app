// ============================================================
//  31.10.2026 · B-13 (K1E-17) — AZK-ABBAU UND -AUFBAU: EINSTELLUNGEN DES
//  LOHN-MANAGERS, BEWERTET ZUM GRUNDLOHN.
//
//  Wortlaut des Inhabers, 31.10.2026 (docs/INHABER-ENTSCHEIDE/
//  K1-ENTSCHEIDE-2026-10-31.md:370, K1E-17, origin/docs/inhaber-entscheide,
//  Commit 3695d5c22) :
//      « l azk ab/aufbau c est par rapport au grundlohn..c est payer mais
//        laisse tout ces parametre au lohnmanager »
//      « Laisse le parametre au lohnmanager c est lui qui decide »
//
//  GEMESSEN (Bank b13 ⓪) : jede Ist-Stunde wird im Monat, in dem sie
//  gearbeitet wird, als EINSATZLOHN bezahlt (`lohnkosten.grundlohn` zahlt alle
//  Ist-Stunden, auch die über dem Soll). Ein Aufbau-Guthaben besteht also aus
//  Stunden, die SCHON BEZAHLT sind. Daraus die harte Grenze (Koordinator,
//  Delta zu ROT K1-PRÜFER-R6 #43 6540168103) : keine Stunde wird über alle
//  Monate zweimal bezahlt, keine Auszahlung über ein echtes positives Guthaben.
//
//  VIER EINSTELLUNGEN in `sd.azkAuszahlung` ; ein fehlendes Feld ist der
//  Standard (der Standard wird nicht gespeichert). Alle stellt der
//  Lohn-Manager.
//  31.10.2026 · B-13 Folge-3 — INHABER-ENTSCHEID ~09:05Z (vom Koordinator
//  wörtlich übermittelt ; Nachtrag zu K1E-17 in docs/INHABER-ENTSCHEIDE/
//  K1-ENTSCHEIDE-2026-10-31.md, origin/docs/inhaber-entscheide) :
//      « l'AZK est évalué seulement pour le personnel du baustelle ; les
//        interrupteurs AZK sur ON et le paiement seulement depuis le solde
//        payable ; […] »
//      « azk doit etre on je t ai di que le abbau/aufbau c est par rapport au
//        grundlohn »
//  Darum : abbauBezahlt und aufbauAusgezahlt Standard EIN ; abbauOhneGuthaben
//  bleibt AUS (nur aus dem bezahlbaren Guthaben). Der frühere K1-Nachtrag
//  „Standard AUS“ ist durch den Inhaber ersetzt. Bewertet und bezahlt wird
//  nur das BAUSTELLEN-Personal (nachweis.js, `azkBaustelle`).
//   · abbauBezahlt       — Standard EIN. EIN : die Stunden, die das Konto im
//                          Monat abgibt (Ist unter Soll), werden zum Grundlohn
//                          bezahlt, HÖCHSTENS bis zum bezahlbaren Guthaben :
//                          dem Teil des positiven Saldos, der NICHT schon als
//                          Einsatzlohn bezahlt ist (Startsaldo, von Hand
//                          gesetzter Vormonat, Korrektur-Zeilen des
//                          Lohn-Managers — `azkGuthabenAusJournal`). Aufbau-
//                          Stunden aus Einsätzen sind nie bezahlbar : sie
//                          wurden mit dem Einsatzlohn bezahlt. Das Konto sinkt
//                          wie bisher ; begrenzt wird nur das Geld.
//   · abbauOhneGuthaben  — Standard AUS. EIN (nur zusammen mit abbauBezahlt) :
//                          der ganze Abbau wird bezahlt, auch ohne Guthaben —
//                          ausdrücklich Geld für nicht gearbeitete, nicht im
//                          Konto liegende Stunden.
//   · aufbauAusgezahlt   — Standard EIN (Inhaber 31.10. ~09:05Z, ersetzt den
//                          Standard AUS nach dem Wortlaut 19.08.2026,
//                          docs/ANFORDERUNGEN-WORTLAUT.md:600). EIN : die
//                          Mehrstunden gehen NICHT ins Konto — sie sind mit dem
//                          Einsatzlohn schon ausgezahlt. KEIN zweites Geld.
//   · ab                 — Stichtag, Standard 01.11.2026. Ein Monat folgt den
//                          Einstellungen, wenn sein ERSTER Tag am Stichtag oder
//                          danach liegt. Frühere Monate rechnen unverändert ;
//                          keine Datenmigration, keine Rückrechnung.
//
//  BEWERTUNG : Stunden × GRUNDLOHN (`grundlohnAm`, die Grundlohn-Zeile des
//  Nachweises), nie der Stundensatz mit Funktionszusatz, nie ein Zuschlag ;
//  eine Geldzeile (`geldLinie`, n°230), Lohnart 1007 im DATEV.
//  Diese Datei ist rein : weder Magazin noch Netz.
// ============================================================
import { geldLinie } from "../../lib/lohn.js";
import { lnAbgleichGilt } from "../../lib/lnAbgleich.js";   // L21 (M1.ba-03b) : geprueftSchreiben chargé à l'appel (13.11, ba-24 …q8a7 : casse la boucle mindestGrund → lohn/logic → abschluss → ln → … → nachweis → ici → stammdatenRueckleser → mindestGrund)

export const AZK_AUSZAHLUNG_AB_STANDARD = "2026-11-01";
export const AZK_ABBAU_BEZAHLT_STANDARD = true;   // B-13 Folge-3 : Inhaber 31.10. ~09:05Z « les interrupteurs AZK sur ON »
export const AZK_ABBAU_OHNE_GUTHABEN_STANDARD = false;
export const AZK_AUFBAU_AUSGEZAHLT_STANDARD = true;   // B-13 Folge-3 : ebenso ; ausgezahlt = mit dem Einsatzlohn, nie ein zweites Mal

const ISO_TAG = /^(\d{4})-(\d{2})-(\d{2})$/;
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const bool = (v, std) => (typeof v === "boolean" ? v : std);

/** Die vier Einstellungen, mit ihren Standards aufgefüllt. */
export function azkAuszahlungEinstellungen(sd) {
  const roh = (sd && sd.azkAuszahlung && typeof sd.azkAuszahlung === "object") ? sd.azkAuszahlung : {};
  const ab = typeof roh.ab === "string" && ISO_TAG.test(roh.ab.trim()) ? roh.ab.trim() : AZK_AUSZAHLUNG_AB_STANDARD;
  return {
    abbauBezahlt: bool(roh.abbauBezahlt, AZK_ABBAU_BEZAHLT_STANDARD),
    abbauOhneGuthaben: bool(roh.abbauOhneGuthaben, AZK_ABBAU_OHNE_GUTHABEN_STANDARD),
    aufbauAusgezahlt: bool(roh.aufbauAusgezahlt, AZK_AUFBAU_AUSGEZAHLT_STANDARD),
    ab,
  };
}

/** Folgt der Monat („YYYY-MM“ oder ein Datum darin) den Einstellungen ? */
export function azkAuszahlungGilt(sd, monat) {
  const m = /^\s*(\d{4})-(\d{2})/.exec(String(monat == null ? "" : monat));
  if (!m) return false;   // ohne Monat : nichts — das heutige Verhalten
  if (lnAbgleichGilt(sd, "azkFolgemonatAb", `${m[1]}-${m[2]}`)) return false;   // LN-ABGLEICH 04.11.2026 : ab dem Stichtag rechnet das AZK der Lohnnachweise (azkFolgemonat.js) — B-13 tritt zurück
  return `${m[1]}-${m[2]}-01` >= azkAuszahlungEinstellungen(sd).ab;
}

/** Braucht die Rechnung des Monats das bezahlbare Guthaben (die Kette) ? Nur
 *  wenn Abbau bezahlt EIN ist und nicht „auch ohne Guthaben“. */
export function azkBrauchtGuthaben(sd, monat) {
  if (!azkAuszahlungGilt(sd, monat)) return false;
  const e = azkAuszahlungEinstellungen(sd);
  return e.abbauBezahlt && !e.abbauOhneGuthaben;
}

/** Wie viele Abbau-Stunden werden bezahlt ? `saldoVor` = Saldo vor dem Abbau
 *  (Vormonat + Korrekturen des Monats), `guthaben` = bezahlbares Guthaben. */
export function azkAbbauBezahltStunden(sd, monat, { abbau = 0, saldoVor = 0, guthaben = 0 } = {}) {
  if (!azkAuszahlungGilt(sd, monat)) return 0;
  const e = azkAuszahlungEinstellungen(sd);
  const h = R2(Math.max(0, +abbau || 0));
  if (!e.abbauBezahlt || !h) return 0;
  if (e.abbauOhneGuthaben) return h;
  return R2(Math.max(0, Math.min(h, +guthaben || 0, +saldoVor || 0)));
}

/** Das AZK des Monats nach den Einstellungen : `null` vor dem Stichtag oder
 *  wenn nichts eingeschaltet / nichts zu tun ist. `azk` = das Konto des
 *  Monats (aufbau/abbau/vormonat/korrektur in Stunden), `grundlohn` = €/h der
 *  Grundlohn-Zeile, `guthaben` = bezahlbares Guthaben (null = unbekannt = 0). */
export const AZK_KEIN_ZAHLWEG = "bewertet, nicht ausgezahlt – kein Zahlweg";
/*  31.10.2026 · B-13 Folge-2 (r363.6, R6-Bedingung vor dem ersten Einschalten) :
 *  `zahlweg` = zahlt ein Lohnweg dieses AZK-Geld ? Nur Lohn-Monat (und sein
 *  DATEV, Lohnart 1007) zahlt es, für das Baustellen-Personal (auch dessen
 *  Büro-Teil). Reines Büro-Personal wird über den Büro-Lohn bezahlt
 *  (`bueroLohnMonat` → „DATEV (Büro)“ `bueroCsvDatev`), und der kennt kein
 *  AZK-Geld. ENTSCHIEDEN K1 (sichere Wahl) : ohne Zahlweg ist der Abbau nur
 *  BEWERTET, nie bezahlt — 0 €, nicht in Lohnkosten-Gesamt, mit dem Grund
 *  in Worten. Kein neuer Zahlweg (neue Auszahlung = Entscheid des Inhabers).
 *  Der Aufbau („nicht ins Konto“) bleibt, wie er ist : er erzeugt kein Geld.
 *  B-13 Folge-3 (Inhaber 31.10. ~09:05Z « l'AZK est évalué seulement pour le
 *  personnel du baustelle ») : nachweis.js ruft diese Regel für Büro-Personal
 *  und den Büro-Teil gar nicht mehr (keine Bewertung, keine Zeile) ; der
 *  Schalter `zahlweg` bleibt für Aufrufer ohne Zahlweg erhalten. */
export function azkAuszahlungFuer(sd, monat, azk, grundlohn, guthaben = null, { zahlweg = true } = {}) {
  if (!azk || !azkAuszahlungGilt(sd, monat)) return null;
  const e = azkAuszahlungEinstellungen(sd);
  const abbau = R2(Math.max(0, +azk.abbau || 0));
  const aufbau = R2(Math.max(0, +azk.aufbau || 0));
  const abbauFrage = e.abbauBezahlt && abbau > 0;
  const aufbauNichtImKonto = e.aufbauAusgezahlt ? aufbau : 0;
  if (!abbauFrage && !aufbauNichtImKonto) return null;
  const satz = +grundlohn > 0 ? +grundlohn : 0;
  const saldoVor = R2((+azk.vormonat || 0) + (+azk.korrektur || 0));
  const abbauStunden = abbauFrage && satz && zahlweg ? azkAbbauBezahltStunden(sd, monat, { abbau, saldoVor, guthaben }) : 0;
  const abbauEuro = geldLinie(abbauStunden * satz);
  const abbauUnbezahlt = abbauFrage ? R2(abbau - abbauStunden) : 0;
  const grund = !abbauUnbezahlt ? null
    : !zahlweg ? AZK_KEIN_ZAHLWEG
    : !satz ? "kein Grundlohn"
    : abbauStunden > 0 ? "nur so viel bezahlbares Guthaben (Startsaldo/Korrekturen) — Aufbau-Stunden sind mit dem Einsatzlohn schon bezahlt"
    : "kein bezahlbares Guthaben — Aufbau-Stunden sind mit dem Einsatzlohn schon bezahlt";
  const aus = { ab: e.ab, grundlohn: satz, abbauStunden, abbauEuro, abbauUnbezahlt, grund, aufbauNichtImKonto, betrag: abbauEuro };
  if (!zahlweg && abbauFrage) aus.keinZahlweg = true;
  return aus;
}

/** Das bezahlbare Guthaben VOR dem Abbau des Monats `monat`, aus dem
 *  AZK-Journal (nachweis.js#azkJournalFuer, chronologisch, bis `monat`).
 *  Bezahlbar ist nur, was nicht als Einsatzlohn bezahlt wurde : das NETTO der
 *  Bewegungen „startsaldo“, „korrektur“ (Vormonat von Hand) und
 *  „korrektur-zeile“ (Plus und Minus gegeneinander, über alle Monate). Ein bezahlter Abbau verbraucht es ; am Monatsende ist es
 *  nie größer als der positive Saldo. Aufbau (aus Einsätzen) erhöht es nie. */
const HAND = new Set(["startsaldo", "korrektur", "korrektur-zeile"]);
export function azkGuthabenAusJournal(journal, monat, sd) {
  const jeMonat = new Map();
  for (const b of journal || []) {
    if (!b || !b.monat || b.monat > monat) continue;
    if (!jeMonat.has(b.monat)) jeMonat.set(b.monat, []);
    jeMonat.get(b.monat).push(b);
  }
  if (!jeMonat.has(monat)) jeMonat.set(monat, []);
  let guthaben = 0; let saldo = 0;
  for (const m of [...jeMonat.keys()].sort()) {
    const bew = jeMonat.get(m);
    let saldoVor = saldo;
    for (const b of bew) {
      if (!HAND.has(b.art)) continue;
      const d = R2((+b.danach || 0) - (+b.davor || 0));
      saldoVor = R2(saldoVor + d);
      guthaben = R2(guthaben + d);   // B3 (R6 #43 6540488282) : NETTO — eine Minus-Korrektur hebt eine Plus-Korrektur auf, auch über Monate
    }
    if (m === monat) return R2(Math.max(0, Math.min(guthaben, saldoVor)));
    const abbau = bew.filter((b) => b.art === "abbau").reduce((s, b) => s + (+b.stunden || 0), 0);
    guthaben = R2(guthaben - azkAbbauBezahltStunden(sd, m, { abbau, saldoVor, guthaben }));
    if (bew.length) saldo = R2(+bew[bew.length - 1].danach || 0);
    guthaben = R2(Math.min(guthaben, Math.max(0, saldo)));
  }
  return 0;
}

// Der Schreiber der Felder (components/AzkAuszahlungFelder.jsx).
const STANDARD = { abbauBezahlt: AZK_ABBAU_BEZAHLT_STANDARD, abbauOhneGuthaben: AZK_ABBAU_OHNE_GUTHABEN_STANDARD, aufbauAusgezahlt: AZK_AUFBAU_AUSGEZAHLT_STANDARD, ab: AZK_AUSZAHLUNG_AB_STANDARD };
export const AZK_AUSZAHLUNG_TEXT = { abbauBezahlt: "AZK-Abbau wird bezahlt", abbauOhneGuthaben: "AZK-Abbau auch ohne Guthaben bezahlen", aufbauAusgezahlt: "AZK-Aufbau wird ausgezahlt", ab: "AZK-Auszahlung gilt ab" };

/** Die Regel zuerst, der Zeuge danach (S164-5). Ein Wert gleich dem Standard
 *  wird nicht gespeichert ; ohne Feld gilt der Standard. */
export function azkAuszahlungSetzen(sd, setStammdaten, journal, feld, wert, toast = null) {
  if (!(feld in STANDARD)) return;
  if (feld === "ab" && !ISO_TAG.test(String(wert || ""))) return;
  const vorher = azkAuszahlungEinstellungen(sd)[feld];
  if (wert === vorher) return;
  const roh = { ...((sd && sd.azkAuszahlung) || {}) };
  if (wert === STANDARD[feld]) delete roh[feld]; else roh[feld] = wert;
  const neu = { ...sd }; if (Object.keys(roh).length) neu.azkAuszahlung = roh; else delete neu.azkAuszahlung;
  const wort = (x) => (typeof x === "boolean" ? (x ? "ja" : "nein") : x);
  const ok = () => { if (journal) journal("azk_auszahlung_geaendert", { regel: AZK_AUSZAHLUNG_TEXT[feld] }, wort(vorher), wort(wert)); };   // L21 (M1.ba-03b) : le journal après relecture
  const schreiben = setStammdaten(neu);   // l'écriture part tout de suite, comme avant
  if (!schreiben || typeof schreiben.then !== "function") { try { ok("ohneZusage"); } catch { /* journal */ } return Promise.resolve("ohneZusage"); }   // même branche que geprueftSchreiben, synchrone comme avant
  if (typeof schreiben.catch === "function") schreiben.catch(() => {});   // pas de rejet « non géré » pendant le chargement ; geprueftSchreiben attend la même promesse
  return import("./stammdatenRueckleser.js").then(({ geprueftSchreiben }) => geprueftSchreiben(schreiben, (f) => azkAuszahlungEinstellungen(f)[feld] === wert, { toast, was: AZK_AUSZAHLUNG_TEXT[feld], ok }));
  // (L21 : `setStammdaten` ne rejette jamais — sans relecture, le journal disait « geändert » sur un « ok » muet du serveur)
}

/*  31.10.2026 · B-13 Folge (r363.6) — DER DATEV-EXPORT WARTET AUF DIE
 *  AZK-KETTE, UND ER STEHT AUCH, WENN SIE NICHT GELADEN WERDEN KONNTE.
 *  Die Zeile 1007 (AZK-Abbau bezahlt) rechnet aus der echten Kette
 *  (Hand-Vormonat `state:nachweis`, Korrekturzeilen, AZK-Einstellungen).
 *  Lädt sie noch → kein Export (R6 A5). Ist das Laden FEHLGESCHLAGEN, wäre
 *  die Kette leer und die Zeile falsch (zu wenig oder zu viel Geld) → kein
 *  Export, mit dem Grund in Worten. Ohne „Abbau bezahlen“ : keine Sperre
 *  (es gibt keine Zeile 1007), wie bisher.
 *  `abfragen` = die Abfragen der Kette (react-query : isLoading, isError, error).
 *  Rend null (frei) oder `{ art: "laedt" | "fehler", text }`. */
export const AZK_DATEV_LAEDT = "AZK-Kette wird geladen — DATEV-Export gleich noch einmal starten.";
export const AZK_DATEV_FEHLER = "AZK-Kette konnte nicht geladen werden — DATEV-Export gesperrt, sonst wäre die Zeile „AZK-Abbau (bezahlt)“ falsch. Seite neu laden oder Verbindung prüfen.";
export function azkDatevSperre(abbauBezahlt, abfragen = []) {
  if (!abbauBezahlt) return null;
  const qs = (abfragen || []).filter(Boolean);
  const fehler = qs.find((q) => q.isError);
  if (fehler) {
    const m = fehler.error && fehler.error.message ? String(fehler.error.message) : "";
    return { art: "fehler", text: AZK_DATEV_FEHLER, detail: m };
  }
  if (qs.some((q) => q.isLoading)) return { art: "laedt", text: AZK_DATEV_LAEDT };
  return null;
}
