// ============================================================
//  30.10.2026 · K3-ZUSCHLAG-SAETZE — DER LOHNMANAGER TRÄGT DIE ZUSCHLAGSSÄTZE
//  SELBST EIN (Inhaber Nr. 9, Koordinator #20 6521778616, Nachtrag 6521783276).
//
//  WAS ES GAB (gemessen vor dem Schreiben) :
//   · Nacht, Sonntag, Feiertag (Samstag inaktiv) sind Zuschlag-REGELN in
//     `sd.zuschlaege.regeln` (Blob `state:lohnsaetze`), Standard ZUSCHLAG_DEF
//     (lib/lohn.js). Sie tragen schon ein « gültig ab » ; zwei Regeln GLEICHEN
//     Namens sind zwei Versionen, die jüngste in Kraft gewinnt
//     (`zuschlagAusserKraftAm`). Bearbeitet in App.jsx#ZuschlagConfig und
//     LohnBereich.jsx#KonditionenTab, nur mit `lohn.write` (Server) — kein
//     eigenes Recht, und « ab Datum » hieß : die Zeile von Hand verdoppeln.
//   · Verpflegung (VMA) : `sd.vma` {modus, satz, schwelle, gueltigAb} ; das
//     « gültig ab » regierte nur den Modus, der Satz hatte KEINE Historie.
//   · ÜZ : seit n°282 (Wortlaut 154) gibt es keinen bezahlten ÜZ ; Überzeit
//     geht ins AZK. Die Spalte ÜZ des Nachweises druckt 0.
//
//  WAS DIESE DATEI SETZT : eine Version « ab Datum » je Satz, nie ein
//  Überschreiben. Vor dem Datum rechnet die Lohnberechnung wie bisher (die
//  alte Version bleibt), danach mit dem neuen Satz. Ohne Eintrag : der
//  bisherige Wert (Rückfall) — keine bestehende Abrechnung ändert sich.
//   · Zuschlag (Nacht/Sonntag/Feiertag/…) : eine neue Regel-Version gleichen
//     Namens, gleicher Lohnart, mit `gueltigAb`.
//   · ÜZ : eine Regel vom Typ `ueberstunden` (lib/lohn.js) mit
//     `referenzStunden` (Tagesreferenz, Standard 8 h) ; Satz und Referenz
//     wechseln zusammen ab ihrem Datum.
//   · VMA : `vma.versionen` [{satz, schwelle, gueltigAb}] (vmaRegelAm).
//  Ein Datum in oder vor einem GESCHLOSSENEN Monat wird verweigert.
//
//  RECHT : `lohn.zuschlaege_bearbeiten` (Katalog, einstellbar im Rechte-
//  Schirm). Der Server verweigert jede Änderung von `zuschlaege`/`vma` in
//  `state:lohnsaetze` ohne dieses Recht
//  (20261031099700_lohn_zuschlaege_bearbeiten_recht.sql).
//  Bank : src/modules/lohn/__tests__/k3-zuschlag-saetze.test.js(x)
// ============================================================
import { rechtOderStandard } from "../../lib/rechteSpeicher.js"; import { lohnSchreibrecht } from "../../lib/lohnsaetze.js"; import { euro } from "../../lib/format.js";   // QCM B1.7 ; n°91 : der Betrag geht durch euro()
import { ZUSCHLAG_DEF, UEZ_TYP, UEZ_REFERENZ_STANDARD, referenzStundenVon, gueltigAbVon, regelGiltAm,
  zuschlagAusserKraftAm, mitFestenLohnarten, naechsteFreieLohnart, prozentSatz, vmaRegelAm, eurProStundeVon, EUR_PRO_STUNDE_MAX, UEZ_NAME_GENAU, uezWochentagRegel } from "../../lib/lohn.js";

export const ZUSCHLAG_RECHT = "lohn.zuschlaege_bearbeiten";
/** Wer die Zuschlagssätze eintragen darf : die Tabelle entscheidet ; solange sie nicht gelesen ist, der Standard
 *  des Katalogs (Administrator, Geschäftsführung, Lohn) UND jedes Profil, das heute die Paie schreibt.
 *  QCM B1.7 (Inhaber 30.10.2026, Antwort b) : « ces trois, plus tous ceux qui modifient la paie aujourd'hui ».
 *  « Wer heute die Paie schreibt » ist die Frage, die die Lohn-Tür selbst stellt (`lohnSchreibrecht`,
 *  lib/lohnsaetze.js : die Paie sehen UND den Bereich « lohn » schreiben) — keine Rolle steht hier fest.
 *  Server : dieselbe Saat (20261031099700 : jede Rolle mit lohn.write). */
/*  Die Rückfallliste steht INLINE im Aufruf, in der Hausform
 *  `rechtOderStandard(recht, drole, [...])` : eine benannte Rollenliste wäre
 *  eine zweite Quelle neben dem Katalog, und das Rollen-Inventar hält sie
 *  deshalb auf (K3-PRÜFER-W, #43 6535717055 · ENTSCHIEDEN R3, Leitstand-3).
 *  Dieselben drei Rollen wie vorher — am Recht ändert sich nichts. */
export const darfZuschlaegeBearbeiten = (drole) => rechtOderStandard("lohn.zuschlaege_bearbeiten", drole,
  lohnSchreibrecht(drole)
    ? ["master", "chefin", "lohn", String(drole)]
    : ["master", "chefin", "lohn"]);

/** QCM B1.6 (Inhaber 30.10.2026, Antwort b « non ») : KEIN Samstagszuschlag. Die Regel « Samstag »
 *  (Wochentag-Regel mit Tag 5, ZUSCHLAG_DEF z-sa, aus) bekommt an diesem Schirm keinen Satz : ein Satz
 *  wäre der erste Schritt, sie einzuschalten. Sie bleibt in der Übersicht sichtbar (« aus »), nichts
 *  wird gelöscht ; die Rechnung (lib/lohn.js) und die Konditionen bleiben unverändert. */
export const istSamstagsZuschlag = (r) => !!r && r.typ === "tag" && Array.isArray(r.tage) && r.tage.map(Number).includes(5);
export const SAMSTAG_AUS = "Kein Samstagszuschlag (Inhaber-Entscheid) — für diese Regel wird kein Satz eingetragen.";

/** Ohne das Recht : lesen ja, ändern nein (Rechte-Regel #20 6491613069 ② — eine Ansicht geht nie verloren ;
 *  K3-PRÜFER-G 6522716428). Die Abschnitte stehen in einem `fieldset disabled` ; der Server (trg_12) sperrt. */
export const ZS_NUR_LESEN = "Nur lesen — Zuschlagssätze ändert nur, wer das Recht „Zuschlagssätze bearbeiten“ hat.";
export const ZS_FS = Object.freeze({ border: 0, padding: 0, margin: 0, minWidth: 0 });
export const UEZ_NAME = "Überstundenzuschlag (ÜZ)";
export const VMA_NAME = "Verpflegung (VMA)";
export const ART_ZUSCHLAG = "zuschlag", ART_UEZ = "uez", ART_VMA = "vma";
/** K1-LOHN-ZUSCHLAG (Inhaber 30.10. 20:30Z, QCM B1.2) : die Einheit eines Satzes — % vom Grundlohn (Standard) oder € pro Stunde. */
export const EINHEIT_PROZ = "proz", EINHEIT_EUR = "eur";
const einheitZeichen = (r) => (eurProStundeVon(r) != null ? "€/h" : "%");
const satzVon = (r) => { const e = eurProStundeVon(r); return e != null ? e : prozentSatz(r.proz); };

const zahl = (x) => { const s = String(x == null ? "" : x).trim().replace(",", "."); return s === "" ? NaN : Number(s); };
const nachkomma = (x) => { const s = String(x == null ? "" : x).trim().replace(",", "."); const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
const echtesDatum = (iso) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ""))) return false;
  const [j, m, t] = iso.split("-").map(Number); const d = new Date(Date.UTC(j, m - 1, t));
  return d.getUTCFullYear() === j && d.getUTCMonth() === m - 1 && d.getUTCDate() === t;
};
export const datumDe = (iso) => (iso ? String(iso).split("-").reverse().join(".") : "seit jeher");
const regelnVon = (sd) => ((sd && sd.zuschlaege) || ZUSCHLAG_DEF).regeln || [];

/** Die Versionen einer Zuschlag-Art (gleicher Name), nach « gültig ab » ; « seit jeher » zuerst. */
function versionenVon(regeln, name) {
  return regeln.map((r, i) => ({ r, i })).filter(({ r }) => r && String(r.name || "") === name)
    .sort((a, b) => gueltigAbVon(a.r).localeCompare(gueltigAbVon(b.r)));
}
/** Die Version, die an `tag` rechnet (oder `null`) — dieselbe Auswahl wie die Lohnberechnung. */
function versionAm(regeln, name, tag) {
  const raus = zuschlagAusserKraftAm(regeln, tag);
  const v = versionenVon(regeln, name).filter(({ r, i }) => r.aktiv && !raus.has(i));
  return v.length ? v[v.length - 1].r : null;
}

/** Die Übersicht für den Schirm : je Art der Satz HEUTE und die Historie. */
export function saetzeUebersicht(sd, heute) {
  const regeln = regelnVon(sd);
  const namen = [...new Set(regeln.filter((r) => r && r.typ !== UEZ_TYP).map((r) => String(r.name || "")))].filter(Boolean);
  const zeilen = namen.map((name) => {
    const jetzt = versionAm(regeln, name, heute);
    const gesperrt = regeln.some((r) => r && String(r.name || "") === name && istSamstagsZuschlag(r));   // QCM B1.6
    return { art: ART_ZUSCHLAG, name, einheit: jetzt ? einheitZeichen(jetzt) : "%", jetzt: jetzt ? satzVon(jetzt) : null, ...(gesperrt ? { gesperrt: true } : {}),
      versionen: versionenVon(regeln, name).map(({ r }) => ({ ab: gueltigAbVon(r), wert: satzVon(r), einheit: einheitZeichen(r), aktiv: !!r.aktiv })) };
  });
  const uezNamen = [...new Set(regeln.filter((r) => r && r.typ === UEZ_TYP).map((r) => String(r.name || "")))];
  const uezName = uezNamen[0] || UEZ_NAME;
  const uezJetzt = versionAm(regeln, uezName, heute);
  zeilen.push({ art: ART_UEZ, name: uezName, einheit: uezJetzt ? einheitZeichen(uezJetzt) : "%", jetzt: uezJetzt ? satzVon(uezJetzt) : null,
    referenz: uezJetzt ? referenzStundenVon(uezJetzt) : null,
    versionen: versionenVon(regeln, uezName).map(({ r }) => ({ ab: gueltigAbVon(r), wert: satzVon(r), einheit: einheitZeichen(r), aktiv: !!r.aktiv, referenz: referenzStundenVon(r) })) });
  const vma = (sd && sd.vma) || {};
  const vj = vmaRegelAm(sd || {}, heute);
  const vb = vmaRegelAm({ vma: { ...vma, versionen: [] } }, "1900-01-01");   // der Wert vor jeder Version (« seit jeher »)
  zeilen.push({ art: ART_VMA, name: VMA_NAME, einheit: "€", jetzt: vj.satz, schwelle: vj.schwelle,
    versionen: [{ ab: "", wert: vb.satz, schwelle: vb.schwelle, aktiv: true },
      ...(Array.isArray(vma.versionen) ? vma.versionen : []).filter((v) => gueltigAbVon(v))
        .sort((a, b) => gueltigAbVon(a).localeCompare(gueltigAbVon(b)))
        .map((v) => ({ ab: gueltigAbVon(v), wert: +v.satz, schwelle: +v.schwelle, aktiv: true }))] });
  return zeilen;
}

/** Die Eingabeprüfung. Rend une liste de messages (vide = gut). `geschlossen` : die geschlossenen Monate (YYYY-MM). */
export function eingabePruefen(e, { sd = null, geschlossen = [] } = {}) {
  const f = [];
  const art = e && e.art;
  if (![ART_ZUSCHLAG, ART_UEZ, ART_VMA].includes(art)) f.push("Art wählen");
  if (art === ART_ZUSCHLAG && !regelnVon(sd).some((r) => r && r.typ !== UEZ_TYP && String(r.name || "") === String(e.name || "")))
    f.push("Diesen Zuschlag gibt es nicht");
  if (art === ART_ZUSCHLAG && regelnVon(sd).some((r) => r && String(r.name || "") === String(e.name || "") && istSamstagsZuschlag(r)))
    f.push(SAMSTAG_AUS);   // QCM B1.6
  const w = zahl(e && e.wert);
  if (art === ART_VMA) {
    if (!(w >= 0 && w <= 100) || nachkomma(e.wert) > 2) f.push("Satz: 0 bis 100 €, höchstens 2 Nachkommastellen");
    if (e.schwelle != null && e.schwelle !== "") { const s = zahl(e.schwelle); if (!(s > 0 && s <= 24) || nachkomma(e.schwelle) > 2) f.push("Schwelle: mehr als 0 bis 24 h"); }
  } else if (art && e.einheit === EINHEIT_EUR) {   // K1-LOHN-ZUSCHLAG : € pro Stunde
    if (!(w >= 0 && w <= EUR_PRO_STUNDE_MAX) || nachkomma(e.wert) > 2) f.push(`Satz: 0 bis ${euro(EUR_PRO_STUNDE_MAX)} pro Stunde, höchstens 2 Nachkommastellen`);
  } else if (art) {
    if (!(w >= 0 && w <= 300) || nachkomma(e.wert) > 1) f.push("Satz: 0 bis 300 %, höchstens 1 Nachkommastelle");
  }
  if (art === ART_UEZ && e.referenz != null && e.referenz !== "") {
    const r = zahl(e.referenz); if (!(r > 0 && r <= 24) || nachkomma(e.referenz) > 2) f.push("Tagesreferenz: mehr als 0 bis 24 h");
  }
  f.push(...abDatumFehler((e && e.gueltigAb) || "", geschlossen));
  return f;
}
/** « gültig ab » : ein echtes Datum, und kein geschlossener Monat an oder nach ihm. */
function abDatumFehler(abRoh, geschlossen) {
  const ab = String(abRoh || "");
  if (!echtesDatum(ab)) return ["„gültig ab“ fehlt oder ist kein Datum"];
  const zu = (geschlossen || []).map(String).filter((m) => m >= ab.slice(0, 7)).sort()[0];
  return zu ? [`Der Monat ${zu} ist geschlossen — ein „gültig ab“ ab dem Folgemonat wählen oder den Monat wieder öffnen`] : [];
}

let _n = 0;
const neueId = (p) => `${p}-${Date.now().toString(36)}-${(++_n).toString(36)}${Math.random().toString(36).slice(2, 6)}`;   // LOT C (11.11.2026) : le compteur repart de 1 sur chaque appareil — deux naissances dans la même milliseconde avaient la même id

/** Der neue Stand nach dem Eintrag « ab Datum ». Rend `{ sd, vorher, nachher }` — `sd` ist ein NEUES Objekt ;
 *  nichts wird überschrieben ausser einer Version mit GENAU demselben Datum (Korrektur derselben Version). */
export function satzAbDatum(sd, e) {
  const ab = String(e.gueltigAb);
  if (e.art === ART_VMA) {
    const vma = { ...((sd && sd.vma) || {}) };
    const vorherR = vmaRegelAm({ ...sd, vma }, ab);
    const liste = (Array.isArray(vma.versionen) ? vma.versionen : []).filter((v) => gueltigAbVon(v) !== ab);
    const schwelle = e.schwelle != null && e.schwelle !== "" ? zahl(e.schwelle) : vorherR.schwelle;
    liste.push({ satz: zahl(e.wert), schwelle, gueltigAb: ab });
    vma.versionen = liste.sort((a, b) => gueltigAbVon(a).localeCompare(gueltigAbVon(b)));
    const neu = { ...sd, vma };
    return { sd: neu, vorher: `${euro(vorherR.satz)}/Tag ab ${vorherR.schwelle} h`, nachher: `${euro(zahl(e.wert))}/Tag ab ${schwelle} h` };
  }
  const Z = (sd && sd.zuschlaege) || ZUSCHLAG_DEF;
  let regeln = mitFestenLohnarten(Z.regeln || []);
  const uez = e.art === ART_UEZ;
  const name = uez ? (regeln.find((r) => r && r.typ === UEZ_TYP) || {}).name || UEZ_NAME : String(e.name);
  const basis = versionAm(regeln, name, ab) || (versionenVon(regeln, name).slice(-1)[0] || {}).r || null;
  const text = (r) => (r ? `${String(satzVon(r)).replace(".", ",")} ${einheitZeichen(r)}${uez ? ` über ${referenzStundenVon(r)} h/Tag` : ""}` : "—");
  const vorher = text(basis);
  const eur = e.einheit === EINHEIT_EUR;   // K1-LOHN-ZUSCHLAG : € pro Stunde ; der %-Wert der Basis bleibt als Rückfall stehen
  const felder = eur ? { einheit: EINHEIT_EUR, eurProStunde: zahl(e.wert), proz: basis ? basis.proz : 0, gueltigAb: ab, aktiv: basis ? !!basis.aktiv : true }
    : { proz: prozentSatz(zahl(e.wert)), gueltigAb: ab, aktiv: basis ? !!basis.aktiv : true,   // K4 F2 / A4 : ein Satz schaltet eine ausgeschaltete Regel NICHT ein (Frage 7 an den Inhaber)
      ...(basis && basis.einheit === EINHEIT_EUR ? { einheit: EINHEIT_PROZ } : {}) };
  if (uez) felder.referenzStunden = e.referenz != null && e.referenz !== "" ? zahl(e.referenz) : (basis ? referenzStundenVon(basis) : UEZ_REFERENZ_STANDARD);
  const gleich = regeln.findIndex((r) => r && String(r.name || "") === name && gueltigAbVon(r) === ab);
  if (gleich >= 0) regeln = regeln.map((r, i) => (i === gleich ? { ...r, ...felder } : r));
  else if (basis) regeln = [...regeln, { ...basis, id: neueId("zs"), ...felder }];
  else regeln = [...regeln, { id: neueId("zs"), name, typ: UEZ_TYP, von: "", bis: "", tage: [], lohnart: naechsteFreieLohnart(regeln), ...felder }];
  const nachherR = regeln.find((r) => r && String(r.name || "") === name && gueltigAbVon(r) === ab);
  return { sd: { ...sd, zuschlaege: { ...Z, regeln } }, vorher, nachher: text(nachherR), name };
}

/** Rechnet die Version noch nicht ? (für « noch nicht in Kraft » am Schirm) */
export const nochNichtInKraft = (ab, heute) => !!ab && !regelGiltAm({ gueltigAb: ab }, heute);

/** DIE TÜR : Recht, Prüfung, Schreiben, Verlauf. `schreiben(neuSd)` legt den Stand ab (setStammdaten → state:lohnsaetze,
 *  dort verweigert der Server ohne das Recht) ; `journal` schreibt den Verlauf ; der Verlauf hält das Schreiben nie auf. */
export async function zuschlagSatzEintragen({ sd, eingabe, drole, geschlossen = [], schreiben, journal = null }) {
  if (!darfZuschlaegeBearbeiten(drole)) {
    const err = new Error("Keine Berechtigung — Zuschlagssätze ändert nur, wer das Recht „Zuschlagssätze bearbeiten“ hat.");
    err.code = "kein_recht"; throw err;
  }
  const fehler = eingabePruefen(eingabe, { sd, geschlossen });
  if (fehler.length) { const err = new Error(fehler.join(" · ")); err.code = "eingabe"; err.fehler = fehler; throw err; }
  const r = satzAbDatum(sd, eingabe);
  if ((await schreiben(r.sd)) === false) throw new Error(NICHT_GESPEICHERT);   // 23.12 : `setStammdaten` ne rejette jamais, il rend `false` — un refus n'est pas « gespeichert », et le Verlauf n'en dit rien
  if (typeof journal === "function") {
    try {
      const vma = eingabe.art === ART_VMA;
      journal(vma ? "vma_regel_geaendert" : "zuschlag_regel_geaendert",
        { regel: vma ? "VMA" : r.name, feld: "Satz", gueltigAb: datumDe(eingabe.gueltigAb) }, r.vorher, `${r.nachher} ab ${datumDe(eingabe.gueltigAb)}`);
    } catch { /* der Verlauf hält das Schreiben nie auf */ }
  }
  return r;
}

// ============================================================
//  30.10.2026 · K1-LOHN-ZUSCHLAG — « LE UZ C'EST APRÈS 8H CORRIGE » (Inhaber 20:30Z).
//  In Prod steht eine Regel « Ü… » als WOCHENTAG-Regel über Mo–So, 25 %, aktiv.
//  `zuschlaegeFuer` (lib/lohn.js) zählt bei Typ « tag » JEDE gelebte Minute eines
//  angehakten Wochentags : diese Regel zahlt also 25 % auf ALLE Stunden, ab der
//  ersten (Bank k1-lohn-zuschlag-euro-uez ②). Der ÜZ gilt erst NACH der Tages-
//  referenz (Typ `ueberstunden`, Standard 8 h, je Einsatz : QCM B1.1 a « par mission », B1.4 a « 8 h pour tous »).
//  Der Schirm markiert eine solche Regel rot ; der Knopf legt eine NEUE Version
//  gleichen Namens ab Datum an (Typ ueberstunden, gleicher Satz, gleiche Lohnart).
//  Nichts wird gelöscht : die alte Version bleibt in der Historie und rechnet
//  weiter für alles vor dem Datum. Ein Datum in einem geschlossenen Monat wird
//  verweigert. Prod-Daten : scripts/daten/uez-nach-8h.mjs (Vorschau, --ja, --rollback).
// ============================================================
export const UEZ_NAME_RE = UEZ_NAME_GENAU;   // 18.11.2026 (M5) : un seul motif, celui de lib/lohn.js — l'ancien /^(Ü|UEZ|UEBERSTUND)/ prenait « Übernachtung »
export const UEZ_FALSCH = "ÜZ gilt erst nach 8 h — umwandeln";
export const UEZ_UMWANDELN = "In ÜZ nach 8 h umwandeln";
/** Eine ÜZ-Regel, die als Wochentag-Regel über alle 7 Tage angelegt ist (zahlt auf jede Stunde). */
export const uezAlsWochentag = uezWochentagRegel;   // la même fonction que le moteur (lib/lohn.js)

/** Die Regel `i` ist falsch angelegt UND noch nicht durch eine spätere ÜZ-Version gleichen Namens abgelöst. */
export function uezFalschAngelegt(regeln, i) {
  const liste = Array.isArray(regeln) ? regeln : [];
  const r = liste[i];
  if (!uezAlsWochentag(r)) return false;
  return !liste.some((x, j) => j !== i && x && x.typ === UEZ_TYP && String(x.name || "") === String(r.name || "")
    && gueltigAbVon(x) && gueltigAbVon(x) > gueltigAbVon(r));
}
/** Die datierte ÜZ-Version, die eine Wochentag-Regel `i` ablöst (oder `null`) — für den Vermerk « abgelöst ab … ». */
export function uezAbloesung(regeln, i) {
  const liste = Array.isArray(regeln) ? regeln : [];
  const r = liste[i];
  if (!uezAlsWochentag(r)) return null;
  const n = liste.filter((x, j) => j !== i && x && x.typ === UEZ_TYP && String(x.name || "") === String(r.name || "")
    && gueltigAbVon(x) && gueltigAbVon(x) > gueltigAbVon(r)).sort((a, b) => gueltigAbVon(a).localeCompare(gueltigAbVon(b)));
  return n[0] || null;
}
/** Vorschlag für « gültig ab » : der 1. des laufenden Monats, sonst des ersten offenen Monats danach. */
export function uezVorschlagAb(heute, geschlossen = []) {
  const zu = new Set((geschlossen || []).map(String));
  let [j, m] = String(heute).slice(0, 7).split("-").map(Number);
  for (let n = 0; n < 24 && zu.has(`${j}-${String(m).padStart(2, "0")}`); n++) { m += 1; if (m > 12) { m = 1; j += 1; } }
  return `${j}-${String(m).padStart(2, "0")}-01`;
}
/** Der neue Stand : die Regel `i` bekommt eine Version « Überstunden (nach X h/Tag) » ab `gueltigAb`. */
export function uezNach8hUmwandeln(sd, i, { gueltigAb, referenz = UEZ_REFERENZ_STANDARD, geschlossen = [] } = {}) {
  const Z = (sd && sd.zuschlaege) || ZUSCHLAG_DEF;
  const regeln = mitFestenLohnarten(Z.regeln || []);   // n°292 : die Lohnarten zuerst einfrieren
  const alt = regeln[i];
  const fehler = [];
  if (!uezFalschAngelegt(regeln, i)) fehler.push("Diese Regel ist keine ÜZ-Regel über alle Wochentage");
  fehler.push(...abDatumFehler(gueltigAb, geschlossen));
  if (alt && regeln.some((x) => x && String(x.name || "") === String(alt.name || "") && gueltigAbVon(x) === String(gueltigAb)))
    fehler.push("Für dieses Datum gibt es schon eine Version dieser Regel");
  const ref = zahl(referenz);
  if (!(ref > 0 && ref <= 24)) fehler.push("Tagesreferenz: mehr als 0 bis 24 h");
  if (fehler.length) { const err = new Error(fehler.join(" · ")); err.code = "eingabe"; err.fehler = fehler; throw err; }
  const neu = { ...alt, id: neueId("uez"), typ: UEZ_TYP, tage: [], von: "", bis: "", referenzStunden: ref, gueltigAb: String(gueltigAb) };
  return { sd: { ...sd, zuschlaege: { ...Z, regeln: [...regeln, neu] } }, name: alt.name,
    vorher: `${String(satzVon(alt)).replace(".", ",")} ${einheitZeichen(alt)} auf alle Stunden (Wochentag Mo–So)`,
    nachher: `${String(satzVon(neu)).replace(".", ",")} ${einheitZeichen(neu)} nach ${String(ref).replace(".", ",")} h/Tag ab ${datumDe(gueltigAb)}` };
}
const NICHT_GESPEICHERT = "Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte neu laden und erneut versuchen.";
/** DIE TÜR des Knopfs : Recht, Prüfung, Schreiben, Verlauf (wie zuschlagSatzEintragen). */
export async function uezUmwandelnEintragen({ sd, i, drole, gueltigAb, referenz, geschlossen = [], schreiben, journal = null }) {
  if (!darfZuschlaegeBearbeiten(drole)) {
    const err = new Error("Keine Berechtigung — Zuschlagssätze ändert nur, wer das Recht „Zuschlagssätze bearbeiten“ hat.");
    err.code = "kein_recht"; throw err;
  }
  const r = uezNach8hUmwandeln(sd, i, { gueltigAb, referenz, geschlossen });
  if ((await schreiben(r.sd)) === false) throw new Error(NICHT_GESPEICHERT);   // 23.12 : `setStammdaten` ne rejette jamais, il rend `false` — un refus n'est pas « gespeichert », et le Verlauf n'en dit rien
  if (typeof journal === "function") {
    try { journal("zuschlag_regel_geaendert", { regel: r.name || "—", feld: "Art", gueltigAb: datumDe(gueltigAb) }, r.vorher, r.nachher); }
    catch { /* der Verlauf hält das Schreiben nie auf */ }
  }
  return r;
}
