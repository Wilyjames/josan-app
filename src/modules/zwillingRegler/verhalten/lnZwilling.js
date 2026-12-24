// ============================================================
//  Z1 · F5b (13.12.2026) — LN & PROJEKTE · LEISTUNGSNACHWEISE et LN-POSTFACH (concept ch. 6 : « LN préparé depuis le
//  plan et la Durchführung. Contrôle avant envoi (signature, fonctions, lettres). Rücklauf prévu, relance au bon
//  moment. » ; Postfach : « Erwartete LN, die noch nicht da sind, mit dem richtigen Zeitpunkt zum Nachfassen. »).
//  Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  Matière : les lignes du LN-Management (ln/management.js#lnManagementListe : un Kasten-jour = un chantier, un jour,
//  son équipe avec ses fonctions, la Sicherungsaufsicht, la ANr, le dépôt `rec`) — de la semaine, et de toutes les
//  semaines connues pour apprendre les délais de retour.
//   · PRÉPARÉ : un jour passé qui compte, sans LN, dont la fiche est complète → « aus Plan vorbereitet » (équipe et
//     fonctions déjà connues) ;
//   · CONTRÔLE AVANT ENVOI : ANr absente ou sans chiffre (« lettres »), fonction manquante sur une personne, aucune
//     Sicherungsaufsicht pour signer, client absent → à compléter AVANT que le LN parte ;
//   · RÜCKLAUF PRÉVU : délai habituel de retour du client = médiane (jours) entre le jour et le dépôt, sur ses LN
//     passés, dès le premier ; sinon sur tous les clients ; sans aucun retour : aucun délai inventé. Retour attendu = jour + délai.
//     Dépassé d'un jour ou plus → « jetzt nachfassen » ; sinon « erwartet bis … » ;
//   · un LN refusé (« abgelehnt ») est à refaire, avec son motif tel que le LN-Management le montre déjà.
//  Aucun montant, aucune donnée de santé ; les destinataires d'une relance restent ceux du geste existant (anmahnen).
// ============================================================

import { lnSchonDa1215, lnTitel1215 } from "../../../lib/hotfixChiffresRessourcen1215.js"; const TAG = 86400000;   // hotfix:chiffres_ressourcen_1215 R8
const MIN_PROBEN = 1;   // ordre du Chef, 24.12.2026 : plus de minimum inventé (hier 3) ; le nombre de LN est dit
const LN_DA = new Set(["hochgeladen", "digital", "whatsapp", "excel", "geprueft"]);

const iso = (d) => (d instanceof Date && !Number.isNaN(d.getTime()) ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "");
const tagMs = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || "")); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
const median = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : Math.round((s[n / 2 - 1] + s[n / 2]) / 2)) : NaN; };
const kurz = (ms) => { const d = new Date(ms); return `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.`; };
const kundeK = (e) => String((e && e.kunde) || "").trim().toLowerCase();
const da = (e) => !!(e && e.rec && LN_DA.has(e.rec.st) && !(e.rec.st === "digital" && !e.rec.fileId && !e.fileId && !e.rec.dokumentId));

/** Le délai de retour (jours) d'un LN déposé : jour du dépôt − jour du Kasten ; NaN si illisible. */
export function ruecklaufTage(e) {
  if (!da(e) || !e.rec.ts) return NaN;
  const a = tagMs(iso(e.dd)), b = tagMs(String(e.rec.ts).slice(0, 10));
  return Number.isFinite(a) && Number.isFinite(b) && b >= a ? Math.round((b - a) / TAG) : NaN;
}

/** Les délais habituels : par client, et pour tous. → { je(e) → { tage, proben, quelle } | null } */
export function ruecklaufGewohnheit(alle = []) {
  const jeKunde = new Map(), gesamt = [];
  for (const e of Array.isArray(alle) ? alle : []) {
    const t = ruecklaufTage(e);
    if (!Number.isFinite(t)) continue;
    gesamt.push(t);
    const k = kundeK(e);
    if (k) { if (!jeKunde.has(k)) jeKunde.set(k, []); jeKunde.get(k).push(t); }
  }
  return {
    je(e) {
      const k = jeKunde.get(kundeK(e)) || [];
      if (k.length >= MIN_PROBEN) return { tage: median(k), proben: k.length, quelle: "kunde" };
      if (gesamt.length >= MIN_PROBEN) return { tage: median(gesamt), proben: gesamt.length, quelle: "alle" };
      return null;
    },
  };
}

/** Le contrôle avant envoi d'un Kasten-jour : la liste de ce qui manque (vide = prêt). */
export function vorVersandPruefen(e) {
  const fehlt = [];
  const anr = String((e && e.anr) || "").trim();
  if (!anr) fehlt.push("Auftragsnummer fehlt");
  else if (!/\d/.test(anr)) fehlt.push(`Auftragsnummer „${anr}“ enthält keine Ziffer`);
  const ohneFn = (e && e.teamFns ? e.teamFns : []).filter((t) => t && t.name && !String(t.funktion || "").trim()).map((t) => t.name);
  if (ohneFn.length) fehlt.push(`Funktion fehlt bei ${[...new Set(ohneFn)].join(", ")}`);
  if (!String((e && e.sakra) || "").trim()) fehlt.push("keine Sicherungsaufsicht zum Unterschreiben");
  if (!String((e && e.kunde) || "").trim()) fehlt.push("Auftraggeber fehlt");
  return fehlt;
}

/**
 * Le Befund du LN-Management (ou du Postfach : `postfach: true` ne garde que les LN attendus).
 * @param {{ liste, alle, heute (YYYY-MM-DD), anmahnen?, darf?, postfach? }} p
 */
export function lnBefund({ liste = [], alle = null, heute = "", anmahnen = null, darf = true, postfach = false } = {}) {
  const h = tagMs(heute);
  const gew = ruecklaufGewohnheit(alle && alle.length ? alle : liste);
  const zeilen = [];
  let vorbereitet = 0, ergaenzen = 0, nachfassen = 0, erwartet = 0, abgelehnt = 0;
  for (const e of Array.isArray(liste) ? liste : []) {
    if (!e || e.zaehlt === false) continue;
    const t = tagMs(iso(e.dd));
    if (!Number.isFinite(t) || !Number.isFinite(h) || t > h) continue;          // seulement les jours passés ou d'aujourd'hui
    const wann = `${kurz(t)}`, wo = e.title || "Baustelle";
    if (e.rec && e.rec.st === "abgelehnt") {
      if (postfach) continue;
      abgelehnt++;
      zeilen.push({ key: e.key, tag: wann, klein: "abgelehnt", wer: wo, was: e.kunde || "", grund: e.motiv ? `abgelehnt — ${e.motiv}` : "abgelehnt — neu einreichen", ton: "rot", rang: 0 });
      continue;
    }
    if (da(e) || lnSchonDa1215(e)) continue;
    const fehlt = vorVersandPruefen(e);
    if (fehlt.length && !postfach) {
      ergaenzen++;
      zeilen.push({ key: e.key, tag: wann, klein: "vor dem Versand", wer: wo, was: e.kunde || "", grund: fehlt[0], warum: fehlt.slice(1), ton: "rot", rang: 1 });
      continue;
    }
    if (!fehlt.length) vorbereitet++;
    const g = gew.je(e);
    if (!g) {
      zeilen.push({ key: e.key, tag: wann, klein: "ohne Gewohnheit", wer: wo, was: e.kunde || "", grund: "noch kein LN da — kein Rücklauf-Zeitpunkt bekannt", warum: ["Noch kein früherer Rücklauf — der Zwilling nimmt keinen an."], ton: "info", rang: 4 });
      continue;
    }
    const bis = t + g.tage * TAG;
    const quelle = g.proben === 1 ? `${g.quelle === "kunde" ? "dieser Auftraggeber schickte" : "ein LN kam"} einmal nach ${g.tage} Tag${g.tage === 1 ? "" : "en"} zurück (1 LN)` : g.quelle === "kunde" ? `dieser Auftraggeber schickt meist nach ${g.tage} Tag${g.tage === 1 ? "" : "en"} zurück (${g.proben} LN)` : `LN kommen meist nach ${g.tage} Tag${g.tage === 1 ? "" : "en"} zurück (${g.proben} LN, alle Auftraggeber)`;
    if (h - bis >= TAG) {
      nachfassen++;
      zeilen.push({ key: e.key, tag: wann, klein: "jetzt nachfassen", wer: wo, was: e.kunde || "", grund: ((n) => `seit ${n} Tag${n === 1 ? "" : "en"} überfällig`)(Math.round((h - bis) / TAG)), warum: [quelle, `erwartet bis ${kurz(bis)}`], ton: "orange", rang: 2, t: bis });
    } else {
      erwartet++;
      zeilen.push({ key: e.key, tag: wann, klein: `bis ${kurz(bis)}`, wer: wo, was: e.kunde || "", grund: `Rücklauf erwartet bis ${kurz(bis)}`, warum: [quelle], ton: "info", rang: 3, t: bis });
    }
  }
  zeilen.sort((a, b) => (a.rang - b.rang) || ((a.t || 0) - (b.t || 0)));
  const titel = postfach
    ? (nachfassen ? `${nachfassen} erwartete${nachfassen === 1 ? "r LN ist" : " LN sind"} überfällig — jetzt nachfassen` : erwartet ? `${erwartet} LN erwartet, noch im üblichen Zeitraum` : "Kein erwarteter LN offen")
    : (ergaenzen + abgelehnt ? `${ergaenzen + abgelehnt} LN vor dem Versand zu klären` : nachfassen ? `${nachfassen} LN jetzt nachfassen` : "Alle LN geprüft und im Zeitplan");
  return lnTitel1215({
    titel,
    ruhig: !zeilen.length,
    ruhigText: postfach ? "Alle erwarteten Leistungsnachweise sind da" : "Alle Leistungsnachweise dieser Woche sind da oder geprüft",
    sub: postfach
      ? "Erwartet aus dem Plan; der richtige Zeitpunkt zum Nachfassen folgt dem üblichen Rücklauf des Auftraggebers."
      : "Aus Plan und Durchführung vorbereitet, vor dem Versand geprüft (Auftragsnummer, Funktionen, Unterschrift), Rücklauf nach der Gewohnheit des Auftraggebers vorhergesagt.",
    zahlen: postfach
      ? [{ n: nachfassen, text: "jetzt nachfassen", ton: nachfassen ? "orange" : "ok" }, { n: erwartet, text: "im üblichen Zeitraum", ton: "info" }]
      : [
        { n: ergaenzen + abgelehnt, text: "vor dem Versand zu klären", ton: ergaenzen + abgelehnt ? "rot" : "ok" },
        { n: nachfassen, text: "jetzt nachfassen", ton: nachfassen ? "orange" : "ok" },
        { n: vorbereitet, text: "aus dem Plan vorbereitet", ton: "info" },
      ],
    zeilen,
    listeLabel: "Leistungsnachweise nach Dringlichkeit",
    aktion: typeof anmahnen === "function"
      ? { text: nachfassen ? `Fehlende LN anmahnen (${nachfassen} überfällig)` : "Fehlende LN anmahnen", anker: "zwilling.ln-anmahnen", grund: !darf ? "Kein Schreibrecht für Leistungsnachweise." : !nachfassen ? "Noch kein LN überfällig — der Zwilling meldet den richtigen Zeitpunkt." : "", los: anmahnen }
      : null,
  });
}
