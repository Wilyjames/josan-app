// ============================================================
//  30.10.2026 · K3-KOLL-LOHN — DAS PANEL « LOHN-EINSTELLUNGEN » (Inhaber-Vorgabe
//  #20 6526782800 : « le lohn manager doit avoir un panel où il einstellen
//  lui-même tous les réglages de la paie … en % et en €/h pour qu'il soit
//  flexible »).
//
//  Diese Datei ist die LOGIK und die TÜR. Sie baut auf der Tür von
//  K3-ZUSCHLAG-SAETZE (`zuschlagSaetze.js` : Version « ab Datum », nie ein
//  Überschreiben, geschlossene Monate verweigert, Recht
//  `lohn.zuschlaege_bearbeiten`) und fügt hinzu :
//   · die EINHEIT je Regel : "prozent" (wie bisher) oder "eur_h" (fester
//     Betrag je Stunde, `betragEurH`) — gerechnet in lib/lohn.js
//     (`zuschlagEur`) ;
//   · die BESTÄTIGUNG vor jedem Schreiben (`bestaetigen(text)` muss « ja »
//     sagen ; ohne sie wird nie geschrieben) ;
//   · die VORSCHAU « Beispiel: 10 h … ergibt X € ».
//  Ohne Eintrag rechnet alles wie heute : eine Regel ohne `einheit` ist eine
//  Prozent-Regel ; vor dem « gültig ab » bleibt die alte Version.
//  Bank : src/modules/lohn/__tests__/k3-lohn-einstellungen-panel.test.jsx
// ============================================================
import { ZUSCHLAG_DEF, UEZ_TYP, gueltigAbVon, zuschlagAusserKraftAm, prozentSatz, referenzStundenVon,
  einheitVon, betragEurHVon, eurHText, ZUSCHLAG_EINHEIT_PROZENT, ZUSCHLAG_EINHEIT_EUR_H } from "../../lib/lohn.js";
import { darfZuschlaegeBearbeiten, eingabePruefen, satzAbDatum, saetzeUebersicht, datumDe,
  ART_ZUSCHLAG, ART_UEZ, ART_VMA } from "./zuschlagSaetze.js";

export const EINHEIT_PROZENT = ZUSCHLAG_EINHEIT_PROZENT, EINHEIT_EUR_H = ZUSCHLAG_EINHEIT_EUR_H;
export const EINHEIT_LABEL = Object.freeze({ [EINHEIT_PROZENT]: "%", [EINHEIT_EUR_H]: "€/h" });
export const LE_NUR_LESEN = "Nur lesen — Lohn-Einstellungen ändert nur, wer das Recht „Zuschlagssätze bearbeiten“ hat.";
export const BEISPIEL_STUNDEN = 10, BEISPIEL_STUNDENSATZ = 15;

const zahl = (x) => { const s = String(x == null ? "" : x).trim().replace(",", "."); return s === "" ? NaN : Number(s); };
const nachkomma = (x) => { const s = String(x == null ? "" : x).trim().replace(",", "."); const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
const komma = (n) => String(n).replace(".", ",");
const euro = (n) => `${(Math.round((+n || 0) * 100) / 100).toFixed(2).replace(".", ",")} €`;
const regelnVon = (sd) => ((sd && sd.zuschlaege) || ZUSCHLAG_DEF).regeln || [];
const mitEinheit = (e) => e && (e.art === ART_ZUSCHLAG || e.art === ART_UEZ);

function versionenVon(regeln, name) {
  return regeln.map((r, i) => ({ r, i })).filter(({ r }) => r && String(r.name || "") === name)
    .sort((a, b) => gueltigAbVon(a.r).localeCompare(gueltigAbVon(b.r)));
}
/** Die Version, die an `tag` rechnet — dieselbe Auswahl wie die Lohnberechnung (`zuschlaegeFuer`). */
function versionAm(regeln, name, tag) {
  const raus = zuschlagAusserKraftAm(regeln, tag);
  const v = versionenVon(regeln, name).filter(({ r, i }) => r.aktiv && !raus.has(i));
  return v.length ? v[v.length - 1].r : null;
}
/** Der Satz einer Regel als Text : « 25 % », « 2,50 €/h » ; ÜZ mit Tagesreferenz. */
export function satzText(r) {
  if (!r) return "—";
  const s = einheitVon(r) === EINHEIT_EUR_H ? eurHText(betragEurHVon(r)) : `${komma(prozentSatz(r.proz))} %`;
  return r.typ === UEZ_TYP ? `${s} über ${komma(referenzStundenVon(r))} h/Tag` : s;
}

/** Die Prüfung : die von `eingabePruefen` (Art, Datum, geschlossener Monat, % 0–300) — in €/h statt des
 *  Prozent-Rahmens 0 bis 100 €/h mit höchstens 2 Nachkommastellen. */
export function einstellungPruefen(e, ctx = {}) {
  if (!mitEinheit(e)) return eingabePruefen(e, ctx);
  const einheit = e.einheit == null || e.einheit === "" ? EINHEIT_PROZENT : e.einheit;
  if (einheit !== EINHEIT_PROZENT && einheit !== EINHEIT_EUR_H) return ["Einheit wählen: % oder €/h", ...eingabePruefen(e, ctx)];
  if (einheit === EINHEIT_PROZENT) return eingabePruefen(e, ctx);
  const f = eingabePruefen({ ...e, wert: "0" }, ctx);
  const w = zahl(e.wert);
  if (!(w >= 0 && w <= 100) || nachkomma(e.wert) > 2) f.unshift("Betrag: 0 bis 100 €/h, höchstens 2 Nachkommastellen");
  return f;
}

/** Der neue Stand « ab Datum » (append-only : die alte Version bleibt). Rend `{ sd, vorher, nachher, name }`. */
export function einstellungAbDatum(sd, e) {
  if (!mitEinheit(e)) return satzAbDatum(sd, e);
  const eurH = e.einheit === EINHEIT_EUR_H;
  const ab = String(e.gueltigAb);
  const r = satzAbDatum(sd, eurH ? { ...e, wert: "0" } : e);
  const vorherR = versionAm(regelnVon(sd), r.name, ab) || (versionenVon(regelnVon(sd), r.name).slice(-1)[0] || {}).r || null;
  const regeln = regelnVon(r.sd).map((x) => {
    if (!x || String(x.name || "") !== r.name || gueltigAbVon(x) !== ab) return x;
    if (eurH) return { ...x, einheit: EINHEIT_EUR_H, betragEurH: betragEurHVon({ betragEurH: e.wert }) };
    const { betragEurH: _weg, ...rest } = x;   // eine Prozent-Version erbt nie den Betrag der €/h-Version davor
    return { ...rest, einheit: EINHEIT_PROZENT };
  });
  const neu = { ...r.sd, zuschlaege: { ...r.sd.zuschlaege, regeln } };
  const nachherR = regeln.find((x) => x && String(x.name || "") === r.name && gueltigAbVon(x) === ab);
  return { sd: neu, vorher: satzText(vorherR), nachher: satzText(nachherR), name: r.name, aktiv: !!(nachherR && nachherR.aktiv) };
}

/** « Beispiel: 10 h Nachtzuschlag bei 15,00 €/h Stundenlohn ergibt 37,50 € » — oder in €/h, ohne Stundenlohn. */
export function beispielText({ name, einheit = EINHEIT_PROZENT, wert, art = ART_ZUSCHLAG, schwelle = null,
  stundensatz = BEISPIEL_STUNDENSATZ, stunden = BEISPIEL_STUNDEN }) {
  const w = zahl(wert);
  if (!Number.isFinite(w) || w < 0) return "";
  if (art === ART_VMA) return `Beispiel: ein Arbeitstag ab ${komma(schwelle == null || schwelle === "" ? 8 : zahl(schwelle))} h ergibt ${euro(w)} Verpflegung`;
  const wer = art === ART_UEZ ? `${stunden} h Überstunden` : `${stunden} h ${name || "Zuschlag"}`;
  if (einheit === EINHEIT_EUR_H) {
    const b = betragEurHVon({ betragEurH: w });
    return `Beispiel: ${wer} zu ${eurHText(b)} ergibt ${euro(stunden * b)}`;
  }
  return `Beispiel: ${wer} bei ${euro(stundensatz).replace(" €", " €/h")} Stundenlohn ergibt ${euro(stunden * stundensatz * prozentSatz(w) / 100)}`;
}

/** Die Übersicht des Panels : je Art der Satz HEUTE mit seiner Einheit, und der Verlauf (jede Version mit Einheit). */
export function einstellungenUebersicht(sd, heute) {
  const regeln = regelnVon(sd);
  return saetzeUebersicht(sd, heute).map((z) => {
    if (z.art === ART_VMA) return { ...z, versionen: z.versionen.map((v) => ({ ...v, einheit: "€" })) };
    const jetzt = versionAm(regeln, z.name, heute);
    const wert = (r) => (einheitVon(r) === EINHEIT_EUR_H ? betragEurHVon(r) : prozentSatz(r.proz));
    return { ...z, einheit: jetzt ? EINHEIT_LABEL[einheitVon(jetzt)] : "%", einheitRoh: jetzt ? einheitVon(jetzt) : EINHEIT_PROZENT,
      jetzt: jetzt ? wert(jetzt) : null,
      versionen: versionenVon(regeln, z.name).map(({ r }) => ({ ab: gueltigAbVon(r), wert: wert(r), einheit: EINHEIT_LABEL[einheitVon(r)],
        aktiv: !!r.aktiv, ...(r.typ === UEZ_TYP ? { referenz: referenzStundenVon(r) } : {}) })) };
  });
}

/** Der Text der Bestätigung : was sich ändert, ab wann, und was NICHT. */
export function bestaetigungText(e, r) {
  const ab = datumDe(e.gueltigAb);
  const zeilen = [`${r.name || "Verpflegung (VMA)"}: ${r.vorher} → ${r.nachher} ab ${ab}.`,
    "Abrechnungen vor diesem Datum bleiben unverändert; ein geschlossener Monat wird nie geändert."];
  if (r.aktiv === false) zeilen.push("Diese Regel ist ausgeschaltet: der Satz wird gespeichert, rechnet aber erst, wenn die Regel eingeschaltet ist.");
  const b = beispielText({ ...e, name: r.name });
  if (b) zeilen.push(b);
  return zeilen.join("\n");
}

/** DIE TÜR : Recht, Prüfung, BESTÄTIGUNG, Schreiben, Verlauf. `bestaetigen(text)` → true/false (am Schirm `frage`).
 *  Rend `null`, wenn nicht bestätigt (nichts geschrieben), sonst `{ sd, vorher, nachher, name }`. */
export async function einstellungEintragen({ sd, eingabe, drole, geschlossen = [], schreiben, journal = null, bestaetigen }) {
  if (!darfZuschlaegeBearbeiten(drole)) {
    const err = new Error("Keine Berechtigung — Lohn-Einstellungen ändert nur, wer das Recht „Zuschlagssätze bearbeiten“ hat.");
    err.code = "kein_recht"; throw err;
  }
  const fehler = einstellungPruefen(eingabe, { sd, geschlossen });
  if (fehler.length) { const err = new Error(fehler.join(" · ")); err.code = "eingabe"; err.fehler = fehler; throw err; }
  if (typeof bestaetigen !== "function") { const err = new Error("Bestätigung fehlt — ohne Bestätigung wird nichts geändert."); err.code = "bestaetigung"; throw err; }
  const r = einstellungAbDatum(sd, eingabe);
  if (!(await bestaetigen(bestaetigungText(eingabe, r)))) return null;
  await schreiben(r.sd);
  if (typeof journal === "function") {
    try {
      const vma = eingabe.art === ART_VMA;
      journal(vma ? "vma_regel_geaendert" : "zuschlag_regel_geaendert",
        { regel: vma ? "VMA" : r.name, feld: mitEinheit(eingabe) && eingabe.einheit === EINHEIT_EUR_H ? "Betrag (€/h)" : "Satz", gueltigAb: datumDe(eingabe.gueltigAb) },
        r.vorher, `${r.nachher} ab ${datumDe(eingabe.gueltigAb)}`);
    } catch { /* der Verlauf hält das Schreiben nie auf */ }
  }
  return r;
}
