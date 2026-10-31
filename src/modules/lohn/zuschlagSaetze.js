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
  zuschlagAusserKraftAm, mitFestenLohnarten, naechsteFreieLohnart, prozentSatz, vmaRegelAm } from "../../lib/lohn.js";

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
    return { art: ART_ZUSCHLAG, name, einheit: "%", jetzt: jetzt ? prozentSatz(jetzt.proz) : null, ...(gesperrt ? { gesperrt: true } : {}),
      versionen: versionenVon(regeln, name).map(({ r }) => ({ ab: gueltigAbVon(r), wert: prozentSatz(r.proz), aktiv: !!r.aktiv })) };
  });
  const uezNamen = [...new Set(regeln.filter((r) => r && r.typ === UEZ_TYP).map((r) => String(r.name || "")))];
  const uezName = uezNamen[0] || UEZ_NAME;
  const uezJetzt = versionAm(regeln, uezName, heute);
  zeilen.push({ art: ART_UEZ, name: uezName, einheit: "%", jetzt: uezJetzt ? prozentSatz(uezJetzt.proz) : null,
    referenz: uezJetzt ? referenzStundenVon(uezJetzt) : null,
    versionen: versionenVon(regeln, uezName).map(({ r }) => ({ ab: gueltigAbVon(r), wert: prozentSatz(r.proz), aktiv: !!r.aktiv, referenz: referenzStundenVon(r) })) });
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
  } else if (art) {
    if (!(w >= 0 && w <= 300) || nachkomma(e.wert) > 1) f.push("Satz: 0 bis 300 %, höchstens 1 Nachkommastelle");
  }
  if (art === ART_UEZ && e.referenz != null && e.referenz !== "") {
    const r = zahl(e.referenz); if (!(r > 0 && r <= 24) || nachkomma(e.referenz) > 2) f.push("Tagesreferenz: mehr als 0 bis 24 h");
  }
  const ab = String((e && e.gueltigAb) || "");
  if (!echtesDatum(ab)) f.push("„gültig ab“ fehlt oder ist kein Datum");
  else {
    const zu = (geschlossen || []).map(String).filter((m) => m >= ab.slice(0, 7)).sort()[0];
    if (zu) f.push(`Der Monat ${zu} ist geschlossen — ein „gültig ab“ ab dem Folgemonat wählen oder den Monat wieder öffnen`);
  }
  return f;
}

let _n = 0;
const neueId = (p) => `${p}-${Date.now().toString(36)}-${(++_n).toString(36)}`;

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
  const text = (r) => (r ? `${prozentSatz(r.proz)} %${uez ? ` über ${referenzStundenVon(r)} h/Tag` : ""}` : "—");
  const vorher = text(basis);
  const felder = { proz: prozentSatz(zahl(e.wert)), gueltigAb: ab, aktiv: basis ? !!basis.aktiv : true };   // K4 F2 / A4 : ein Satz schaltet eine ausgeschaltete Regel NICHT ein (Frage 7 an den Inhaber)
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
  await schreiben(r.sd);
  if (typeof journal === "function") {
    try {
      const vma = eingabe.art === ART_VMA;
      journal(vma ? "vma_regel_geaendert" : "zuschlag_regel_geaendert",
        { regel: vma ? "VMA" : r.name, feld: "Satz", gueltigAb: datumDe(eingabe.gueltigAb) }, r.vorher, `${r.nachher} ab ${datumDe(eingabe.gueltigAb)}`);
    } catch { /* der Verlauf hält das Schreiben nie auf */ }
  }
  return r;
}
