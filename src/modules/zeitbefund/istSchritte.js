// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG — DIE ISTZEIT DER LOHNBUCHHALTUNG HOLT DIE FEHLENDEN SCHRITTE NACH.
//  Entscheid des Inhabers (17.11.2026) : « si le Lohnbuchhaltung met le Istzeit ça doit faire automatiquement
//  toutes les étapes intermédiaires non faites, c.-à-d. bestätigen le Schicht, accepter le Durchführung usw. »
//  Regeln (M6, 17.11.) : eigener Schalter, AUS ; nur die bestehenden Türen (bestaetigungRepository.antwort über
//  `antwortDurchIstzeit` in bestaetigung/istzeitTor.js — eigenes Repository, Wache « Durchführung », das Recht der Rolle lohn ;
//  durchfuehrungRepository.setzen) — kein SQL ; der Grund steht im Verlauf (« durch Lohnbuchhaltung (Istzeit) ») ;
//  ein Stand, den ein Mensch schon gesetzt hat, wird NIE überschrieben (nur « offen » wird nachgeholt) ;
//  zweimal dieselbe Istzeit schreibt nichts zweimal ; nur die KÜNFTIGE Eingabe über den Kanal « lohn » —
//  kein Nachholen des Oktobers durch Schreiben (das deckt die Lesung : lohn:ist_gilt_bestaetigt_1117).
//  Ein Schritt, der scheitert (Recht, geschlossener Monat, Netz), nimmt die Istzeit nicht zurück : er steht im Bericht.
//  Schalter lohn:ist_schritte_schreiben_1117 (app_config.read_from = "an") ; AUS = nichts, wie heute.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";
import { clean } from "../../lib/format.js";
import { verlaufAkteur } from "../../lib/verlauf.js"; import { istDurchfuehrungAn, istNichtBestaetigt, IST_DURCHFUEHRUNG_WARTET, IST_DURCHFUEHRUNG_VON_HAND } from "./istDurchfuehrung.js"; import { stempel, nichtGesendet } from "../../lib/nichtGesendet.js";   // 18.11 : nur Durchführung

export const IST_SCHRITTE_SCHALTER = "lohn:ist_schritte_schreiben_1117";
export const IST_SCHRITTE_GRUND = "durch Lohnbuchhaltung (Istzeit)";
export function istSchritteAn() { return lohnEntscheidAn(IST_SCHRITTE_SCHALTER); }
export const IST_SCHRITTE_KEIN_LOHN = "fehler: kein_lohn";
/** Nur die Lohnbuchhaltung holt Schritte nach : die Rolle der SITZUNG ist « lohn » (und die des Aufrufs widerspricht nicht). */
export function istSchrittAkteurLohn(rolle) {
  const r = clean(rolle).toLowerCase();
  return clean((verlaufAkteur() || {}).drole).toLowerCase() === "lohn" && (!r || r === "lohn");
}

/** Die stellvertretende Bestätigung dieses Laufs : die Tür der Bestätigung lässt sie unter dem Schalter für die
 *  Rolle « lohn » durch (sonst : Schreibrecht « Bestätigungen (stellvertretend) », wie bisher). */
export function istSchrittBestaetigung(args, drole) {
  return !!(!istDurchfuehrungAn() && istSchritteAn() && args && args.durchIstzeit === true && args.status === "bestaetigt" && args.stellvertretend === true && clean(drole).toLowerCase() === "lohn");
}

/** Holt für die Zelle `ort` nach, was noch « offen » ist. Rendert `null` (AUS, anderer Kanal, Istzeit nicht
 *  freigegeben) oder `{ bestaetigung, durchfuehrung }` mit « gesetzt » | « schon » | « fehler: … ». */
export async function istSchritteNachholen({ ort, wert, kanal, akteur, rolle } = {}) {
  const nurDs = istDurchfuehrungAn(); if (!(nurDs || istSchritteAn()) || kanal !== "lohn" || !ort || !wert || clean(wert.st) !== "ok" || !wert.von || !wert.bis) return null;
  // 17.11.2026 (M6/CTRL) : der Kanal kommt vom Client — er beweist nichts. Es zählt die ROLLE DES AKTEURS der Sitzung
  // (dieselbe Quelle wie die Tür der Bestätigung) ; `rolle` des Aufrufs muss dazu passen. Sonst : kein Schritt.
  if (!istSchrittAkteurLohn(rolle)) return { bestaetigung: IST_SCHRITTE_KEIN_LOHN, durchfuehrung: IST_SCHRITTE_KEIN_LOHN }; try {   // 19.11 (R9, défaut ①) : sous 1118, une lecture qui tombe ici (semaine, modules) devient un « fehler: » du rapport — repository.js l'avalait (schritte = null, l'écran disait vert)
  const [{ planungRepository }, { weekEinsaetze, schnappschuss }, { bestaetigungRepository }, { wochenStatus, sKey, alleSchichtenVon }, { durchfuehrungRepository }, { statusVon, dsKey, DURCH_KEY }, { dayDate, isoDay }] = await Promise.all([
    import("../../data/repositories/planung.js"), import("../../lib/woche.js"), import("../bestaetigung/repository.js"), import("../bestaetigung/logic.js"),
    import("../durchfuehrung/repository.js"), import("../durchfuehrung/logic.js"), import("../../lib/dates.js")]);
  const week = await planungRepository.readWeek(ort.weekTag);
  const e = week ? weekEinsaetze(week).find((x) => x && x.id === `${ort.weekTag}_${ort.bi}_${ort.d}_${ort.pi}`) : null;
  if (!e) return { bestaetigung: "fehler: Schicht nicht gefunden", durchfuehrung: "fehler: Schicht nicht gefunden" };
  const out = {}; let ohneStatus = false;   // 19.11 (R9, défaut ③) : la Schicht n'a pas de statut de Bestätigung (wochenStatus la saute : « nicht durchgeführt », storniert)
  try {
    const d = await bestaetigungRepository.list(week.tag);
    const st = wochenStatus(week, d.conf, d.conf2).get(e.id);
    if (nurDs) { out.bestaetigung = istNichtBestaetigt(st) || "schon"; ohneStatus = !st; } else if (st && st.st !== "offen") out.bestaetigung = "schon";   // 18.11 : die Bestätigung bleibt beim Disponenten ; streng
    else if (!nurDs) {
      await (await import("../bestaetigung/istzeitTor.js")).istzeitBestaetigungRepository.antwortDurchIstzeit({ tag: week.tag, gesehen: (await import("../bestaetigung/istzeitGesehen.js")).istzeitStandAus(d, { tag: week.tag, name: e.name, maId: e.maId || null, schichtKey: sKey(e) }), name: e.name, monday: week.monday, schichtKey: sKey(e), status: "bestaetigt", grund: IST_SCHRITTE_GRUND,
        quelle: "manuell", gesteTs: new Date().toISOString(), erfasstVon: clean(akteur), snap: schnappschuss(e, week.monday), alleSchichten: alleSchichtenVon(week, e.name),
        zuweisungId: e.zuweisungId || null, maId: e.maId || null, baustelle: e.baustelle, ziel: { weekTag: week.tag, bi: e.block, tag: e.tag } });
      out.bestaetigung = "gesetzt";
    }
  } catch (x) { out.bestaetigung = "fehler: " + clean(x && x.message); }
  if (nurDs && out.bestaetigung !== "schon" && !ohneStatus) out.durchfuehrung = out.bestaetigung; else try {   // nicht « bestaetigt » (oder Fehler) : nichts versuchen
    const S = await durchfuehrungRepository.list();
    const dst = statusVon(S, week.tag, e.name, dsKey(e)); if (ohneStatus) out.durchfuehrung = dst !== "offen" ? (out.bestaetigung = IST_DURCHFUEHRUNG_VON_HAND) : out.bestaetigung; else if (dst !== "offen") out.durchfuehrung = "schon";   // ③ : posée à la main, elle reste ; sinon rien n'est tenté
    else {
      const tagDate = dayDate(week.monday, e.tag); const vorWartet = nurDs ? stempel(DURCH_KEY) : null;   // ② : la file avant le geste
      await durchfuehrungRepository.setzen({ tag: week.tag, name: e.name, maId: e.maId || null, schichtKey: dsKey(e), status: "durchgefuehrt", notiz: IST_SCHRITTE_GRUND,
        akteur: clean(akteur), rolle, baustelle: e.baustelle, schichtDatum: tagDate ? isoDay(tagDate) : null, gesehen: "offen" });
      out.durchfuehrung = nurDs && nichtGesendet(DURCH_KEY, vorWartet) ? IST_DURCHFUEHRUNG_WARTET : "gesetzt";   // ② : en file (500, coupure) = en attente, pas faite ; l'envoi automatique reste
    }
  } catch (x) { out.durchfuehrung = "fehler: " + clean(x && x.message); if (ohneStatus) out.bestaetigung = out.durchfuehrung; }
  return out; } catch (x) { if (!nurDs) throw x; const f = "fehler: " + (clean(x && x.message) || "Lesen"); return { bestaetigung: f, durchfuehrung: f }; }   // ① : AUS (1118) = comme hier, l'erreur remonte
}
