// ============================================================
//  Z1 · F5b (13.12.2026) — plan (Einsatzsteuerung · Wochenplan) : les deux capacités qui manquaient au Wochenplan.
//  Clé zwilling:modul_verhalten_1213. Logique PURE, aucune lecture, aucune écriture.
//
//   · ③ « Ablauf prüfen » (planAblaufBefund) — le flux réel de la SEMAINE PROCHAINE contre son modèle :
//       ① Woche angelegt → ② jede Schicht mit Person → ③ Plan gesendet (= Zusage angefragt) → ④ Zusage da.
//     Les Fristen sont celles qui EXISTENT, aucune n'est inventée :
//       – BESTAETIGUNG_FRIST_H (bestaetigung/rueck.js, 24 h après l'envoi : la deadline du board des Bestätigungen) ;
//       – l'objectif « Plan zwei Tage vor Wochenbeginn bestätigt » (etape4/profilRegelkreis.js, seuil
//         leitstand/ziele.js SCHWELLEN["einsatzleiter:plan_bestaetigt"], vor_woche 2 Tage ; la valeur réglée dans
//         zwilling_frist, sorte « objektiv », l'emporte — schwelleFuer/istSpaet, lus tels quels).
//     ①, ② et ③ n'ont PAS de Frist propre : ils sont dits « fehlt », « ohne Frist », jamais « verspätet ». Seule la
//     Zusage (④) peut être verspätet. Un magasin non lu (state:wa, Bestätigungen) → « nicht gemessen ».
//     Définitions reprises : Schicht ohne Person = zeileUnvollstaendig (lib/woche.js, « Unvollständig: Name fehlt ») ;
//     Schicht geplant = geplanteSchicht ; envoyé = state:wa sous wKey(tag, nom) ou « <tag>#<maId> »
//     (wocheAnMaIdGesendet) ; statut d'une Schicht = wochenStatus (bestaetigung/logic.js), calculé par l'appelant.
//
//   · ⑤ « Auffälliges erkennen » (planAuffaelligBefund) — la semaine affichée contre l'HABITUDE des 8 semaines qui la
//     précèdent dans le plan déjà chargé (semaines avec des heures planifiées) : médiane, seuils écrits ci-dessous.
//     Baustelle : ±50 % ET au moins 16 h d'écart ; Person : au moins 50 % ET 10 h AU-DESSUS de sa médiane (en dessous
//     n'est pas dit : ce serait deviner une absence). Moins de 4 semaines d'habitude → « nicht gemessen ».
//     Heures = heures nettes planifiées (e.net) ; jamais un montant, jamais un motif d'absence, jamais la paie.
// ============================================================
import { weekEinsaetze, geplanteSchicht, zeileUnvollstaendig } from "../../../lib/woche.js";
import { berlinTag, montagVonWeekTag } from "../../../lib/dates.js";
import { namensSchluessel } from "../../../lib/format.js";
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { wKey, wocheAnMaIdGesendet } from "../../bestaetigung/logic.js";
import { BESTAETIGUNG_FRIST_H } from "../../bestaetigung/rueck.js";
import { schwelleFuer, istSpaet } from "../leitstand/ziele.js"; /* C4 (17.12, hotfix:du_std_1216, audit 3.3) : « 3,5 h » écrit « 3,5 Std. » dans la source ; AUS : stdTief rend l'objet reçu, à l'identique. */ import { stdTief } from "../../../lib/kohaerenz1216.js"; export const planAblaufBefund = (a) => stdTief(planAblaufBefundRoh(a)); export const planAuffaelligBefund = (a) => stdTief(planAuffaelligBefundRoh(a));

const txt = (v) => (v == null ? "" : String(v)).trim();
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n) => String(n).padStart(2, "0");
const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const fmtH = (h) => String(Math.round((Number(h) || 0) * 10) / 10).replace(".", ",");
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const utc = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)) : null; };
const plus = (iso, n) => { const d = utc(iso); if (!d) return ""; d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const kurz = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const wt = (iso) => { const d = utc(iso); return d ? TAGE[d.getUTCDay()] : ""; };
const tagText = (iso) => `${wt(iso)} ${kurz(iso)}`;
/** Le lundi (ISO) de la semaine d'un jour ISO. */
export const montagVonTag = (iso) => { const d = utc(iso); if (!d) return ""; d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
/** Le numéro de semaine ISO d'un jour ISO. */
export function isoKw(iso) {
  const d = utc(iso);
  if (!d) return 0;
  d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const j = new Date(Date.UTC(d.getUTCFullYear(), 0, 4, 12));
  return 1 + Math.round(((d - j) / 86400000 - 3 + ((j.getUTCDay() + 6) % 7)) / 7);
}
const kwText = (mo) => `KW ${pad(isoKw(mo))}`;

/** Le lundi (ISO, jour de Berlin) d'une semaine du plan : `monday` (instant stocké ou jour), sinon son `tag`. */
export function montagVon(w) {
  const m = txt(w && w.monday);
  if (ISO.test(m)) return m;
  if (m) { const t = berlinTag(m); if (t) return montagVonTag(t); }
  const d = montagVonWeekTag(w && w.tag);
  return d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "";
}

/** La semaine qui suit celle de `heute` dans le plan lu, ou null. */
export function naechsteWoche(weeks, heute) {
  if (!Array.isArray(weeks) || !ISO.test(txt(heute))) return null;
  const ziel = plus(montagVonTag(heute), 7);
  return weeks.find((w) => w && montagVon(w) === ziel) || null;
}

const leer = (titel, sub) => ({ titel, ruhig: true, ruhigText: titel, ruhigSub: sub, zahlen: [], zeilen: [] });
const EINHEIT_WORT = { tage: "Tage", werktage: "Werktage", stunden: "Stunden" };
const istPerson = (e) => !!(e && txt(e.name) && !istKeinName(e.name));
const msVon = (x) => { const t = x ? Date.parse(x) : NaN; return Number.isFinite(t) ? t : NaN; };

/** L'instant d'envoi du plan de la semaine `tag` à cette personne (state:wa), ou "" (non envoyé). */
export function gesendetAm(waState, tag, name, maId) {
  const wa = waState && typeof waState === "object" ? waState : {};
  const v = wa[wKey(tag, name)];
  if (typeof v === "string" && Number.isFinite(msVon(v))) return v;
  if (maId && wocheAnMaIdGesendet(wa, tag, maId)) return wa[`${tag}#${String(maId).trim()}`].am;
  return "";
}

/** Les cases du plan avec une fonction mais sans personne (zeileUnvollstaendig) : [{ iso, baustelle, funktion }]. */
export function zellenOhnePerson(week) {
  const out = [];
  const mo = montagVon(week);
  (week && Array.isArray(week.blocks) ? week.blocks : []).forEach((b) => (b && Array.isArray(b.pers) ? b.pers : []).forEach((p) => {
    (p && Array.isArray(p.perDay) ? p.perDay : []).forEach((pd, d) => {
      if (d > 6 || !zeileUnvollstaendig(pd)) return;
      out.push({ iso: mo ? plus(mo, d) : "", baustelle: txt(b.titles && b.titles[d]) || txt(b.title) || "Baustelle", funktion: txt(pd.funktion) });
    });
  }));
  return out.sort((a, b) => a.iso.localeCompare(b.iso));
}

// ------------------------------------------------------------------------------------------------
//  ③ Ablauf prüfen — der Wochenplan der nächsten Woche gegen sein Modell
// ------------------------------------------------------------------------------------------------
/**
 * @param weeks      le plan lu (null : non lu)
 * @param heute      jour ISO de Berlin ; jetzt : instant (ms ou ISO)
 * @param statusMap  Map e.id → { st } (wochenStatus de la semaine prochaine), ou null : non lu
 * @param waState    state:wa (heures d'envoi), ou null : non lu
 * @param fristen    les Fristen réglées (zwilling_frist), ou null : la valeur du concept vaut
 * @param oeffnen    (week) → ouvre la semaine dans le plan (facultatif)
 */
function planAblaufBefundRoh({ weeks = null, heute = "", jetzt = null, statusMap = null, waState = null, fristen = null, oeffnen = null } = {}) {
  if (!Array.isArray(weeks) || !ISO.test(txt(heute))) return leer("Ablauf der nächsten Woche: nicht gemessen", "Der Wochenplan ist nicht gelesen — kein Schritt wird angenommen.");
  const jetztMs = typeof jetzt === "number" ? jetzt : Number.isFinite(msVon(jetzt)) ? msVon(jetzt) : Date.now();
  const mo = plus(montagVonTag(heute), 7);
  const kw = kwText(mo);
  const week = weeks.find((w) => w && montagVon(w) === mo) || null;
  const schwelle = schwelleFuer("einsatzleiter", "plan_bestaetigt", fristen) || { art: "vor_woche", wert: 2, einheit: "tage", quelle: "konzept" };
  const fristTag = plus(mo, -schwelle.wert);
  const fristVorbei = istSpaet({ tag: mo }, schwelle, { heute }).spaet;
  const fristHerkunft = schwelle.quelle === "leitung" ? "von der Leitung eingestellt" : "Ziel der Einsatzleitung";
  const fristSatz = `${tagText(fristTag)} — ${schwelle.wert}\u00a0${EINHEIT_WORT[schwelle.einheit] || schwelle.einheit} vor Wochenbeginn (${fristHerkunft})`;
  const zeilen = [];
  const schritt = (nr, name, x) => zeilen.push({ key: `s${nr}`, tag: `${nr}. ${name}`, ...x });
  let offen = 0, verspaetet = 0;

  // ① Woche angelegt — ohne Frist
  const einsaetze = week ? weekEinsaetze(week).filter((e) => geplanteSchicht(e) && istPerson(e)) : [];
  const ohnePerson = week ? zellenOhnePerson(week) : [];
  if (!week) {
    offen++;
    schritt(1, "Angelegt", { klein: "ohne Frist", wer: kw, was: "nicht im Plan", grund: "fehlt — die Woche ist noch nicht angelegt", ton: "orange", warum: [`Gesucht: die Woche ab ${tagText(mo)} im gelesenen Plan.`, "Für das Anlegen gibt es keine eigene Frist — der Schritt fehlt, er ist nicht verspätet."] });
  } else if (!einsaetze.length && !ohnePerson.length) {
    offen++;
    schritt(1, "Angelegt", { klein: "ohne Frist", wer: kw, was: "angelegt", grund: "fehlt — noch keine Schicht geplant", ton: "orange", warum: ["Die Woche steht im Plan, trägt aber keine geplante Schicht.", "Für das Planen gibt es keine eigene Frist — der Schritt fehlt, er ist nicht verspätet."] });
  } else {
    schritt(1, "Angelegt", { klein: "ohne Frist", wer: kw, was: `${plural(einsaetze.length, "Schicht", "Schichten")} geplant`, grund: "erledigt", ton: "ok", warum: [`Die Woche ab ${tagText(mo)} steht im Plan.`] });
  }
  const geplant = !!week && (einsaetze.length > 0 || ohnePerson.length > 0);

  // ② jede Schicht mit Person — ohne Frist
  if (!geplant) {
    schritt(2, "Besetzt", { klein: "ohne Frist", wer: "Schichten mit Person", was: "", grund: "nicht prüfbar — kein Plan für diese Woche", ton: "info" });
  } else if (ohnePerson.length) {
    offen++;
    schritt(2, "Besetzt", { klein: "ohne Frist", wer: "Schichten mit Person", was: "", grund: `fehlt — ${plural(ohnePerson.length, "Schicht", "Schichten")} ohne Person`, ton: "orange",
      warum: [...ohnePerson.slice(0, 4).map((z) => `${tagText(z.iso)} · ${z.baustelle}${z.funktion ? ` · ${z.funktion}` : ""}: Name fehlt.`), ...(ohnePerson.length > 4 ? [`… und ${ohnePerson.length - 4} weitere.`] : []), "Eine Zeile mit Funktion, aber ohne Namen zählt nicht in Plan, LN und Lohn. Keine eigene Frist — der Schritt fehlt, er ist nicht verspätet."] });
  } else {
    schritt(2, "Besetzt", { klein: "ohne Frist", wer: "Schichten mit Person", was: "", grund: "erledigt — jede Schicht hat eine Person", ton: "ok" });
  }

  // les personnes de la semaine (une ligne par personne, comme le board des Bestätigungen)
  const personen = new Map();
  for (const e of einsaetze) {
    const k = namensSchluessel(e.name);
    if (!personen.has(k)) personen.set(k, { name: txt(e.name), maId: txt(e.maId), schichten: [] });
    const p = personen.get(k);
    if (!p.maId && e.maId) p.maId = txt(e.maId);
    p.schichten.push(e);
  }
  const liste = [...personen.values()];
  if (waState) for (const p of liste) p.gesendet = gesendetAm(waState, week.tag, p.name, p.maId);

  // ③ Plan gesendet = Zusage angefragt — ohne Frist
  if (!liste.length) {
    schritt(3, "Gesendet", { klein: "ohne Frist", wer: "Zusage angefragt", was: "", grund: "nicht prüfbar — niemand eingeplant", ton: "info" });
  } else if (!waState) {
    schritt(3, "Gesendet", { klein: "ohne Frist", wer: "Zusage angefragt", was: "", grund: "nicht gemessen — der Versandstand ist nicht gelesen", ton: "info" });
  } else {
    const nicht = liste.filter((p) => !p.gesendet);
    if (nicht.length) {
      offen++;
      schritt(3, "Gesendet", { klein: "ohne Frist", wer: "Zusage angefragt", was: `${liste.length - nicht.length}/${liste.length} Personen`, grund: `fehlt — der Plan ist an ${plural(nicht.length, "Person", "Personen")} nicht gesendet`, ton: "orange",
        warum: [`Nicht gesendet: ${nicht.slice(0, 5).map((p) => p.name).join(", ")}${nicht.length > 5 ? ` und ${nicht.length - 5} weitere` : ""}.`, "Ohne „Plan senden“ sieht die Person ihre Schichten nicht und kann nicht zusagen.", "Für das Senden selbst gibt es keine eigene Frist — der Schritt fehlt; verspätet wird erst die Zusage."] });
    } else {
      schritt(3, "Gesendet", { klein: "ohne Frist", wer: "Zusage angefragt", was: `${liste.length}/${liste.length} Personen`, grund: "erledigt — an alle Eingeplanten gesendet", ton: "ok" });
    }
  }

  // ④ Zusage da — Fristen : 24 h nach dem Versand, und das Ziel « zwei Tage vor Wochenbeginn »
  let zugesagt = 0;
  const fristWarum = [`Frist 1: ${BESTAETIGUNG_FRIST_H}\u00a0h nach dem Versand (Bestätigungsfrist des Boards).`, `Frist 2: Plan bestätigt bis ${fristSatz}.`];
  if (!week || !geplant) {
    if (fristVorbei) { verspaetet++; schritt(4, "Zugesagt", { klein: `Frist ${kurz(fristTag)}`, wer: "Zusage da", was: "", grund: `verspätet — Frist ${tagText(fristTag)} vorbei, ohne Plan keine Zusage`, ton: "rot", warum: fristWarum }); }
    else schritt(4, "Zugesagt", { klein: `Frist ${kurz(fristTag)}`, wer: "Zusage da", was: "", grund: "wartet auf den Plan", ton: "info", warum: fristWarum });
  } else if (!liste.length) {
    schritt(4, "Zugesagt", { klein: `Frist ${kurz(fristTag)}`, wer: "Zusage da", was: "", grund: "nicht prüfbar — niemand eingeplant", ton: "info", warum: fristWarum });
  } else if (!statusMap || typeof statusMap.get !== "function") {
    schritt(4, "Zugesagt", { klein: `Frist ${kurz(fristTag)}`, wer: "Zusage da", was: "", grund: "nicht gemessen — die Bestätigungen sind nicht gelesen", ton: "info", warum: fristWarum });
  } else {
    const spaet = [], wartet = [];
    let abgelehnt = 0;
    for (const p of liste) {
      const st = p.schichten.map((e) => txt((statusMap.get(e.id) || { st: "offen" }).st) || "offen");
      abgelehnt += st.filter((s) => s === "abgelehnt").length;
      const offenN = st.filter((s) => s !== "bestaetigt" && s !== "abgelehnt").length;
      if (!offenN) { if (!st.includes("abgelehnt")) zugesagt++; continue; }
      const g = msVon(p.gesendet);
      const ueber24 = Number.isFinite(g) && jetztMs > g + BESTAETIGUNG_FRIST_H * 3600000;
      const x = { ...p, offenN, ueber24, h: Number.isFinite(g) ? Math.round((jetztMs - g) / 3600000) : null };
      if (fristVorbei || ueber24) spaet.push(x); else wartet.push(x);
    }
    const wer = (x) => `${x.name} (${!waState ? "Versand nicht gelesen" : x.gesendet ? `gesendet vor ${x.h}\u00a0h` : "nicht gesendet"})`;
    const absage = abgelehnt ? ` · ${plural(abgelehnt, "Absage", "Absagen")} — Ersatz offen` : "";
    const warum = [...fristWarum, ...(spaet.length ? [`Ohne Zusage, Frist vorbei: ${spaet.slice(0, 4).map(wer).join(", ")}${spaet.length > 4 ? ` und ${spaet.length - 4} weitere` : ""}.`] : []),
      ...(wartet.length ? [`Ohne Zusage, noch in der Frist: ${wartet.slice(0, 4).map(wer).join(", ")}${wartet.length > 4 ? ` und ${wartet.length - 4} weitere` : ""}.`] : []),
      ...(abgelehnt ? ["Eine abgesagte Schicht braucht einen Ersatz im Wochenplan."] : [])];
    const was = `${zugesagt}/${liste.length} Personen`;
    if (spaet.length) {
      verspaetet += spaet.length;
      const grundFrist = fristVorbei ? `Frist ${tagText(fristTag)} vorbei` : `seit über ${BESTAETIGUNG_FRIST_H}\u00a0h ohne Antwort`;
      schritt(4, "Zugesagt", { klein: `Frist ${kurz(fristTag)}`, wer: "Zusage da", was, grund: `verspätet — ${plural(spaet.length, "Person", "Personen")} ohne Zusage, ${grundFrist}${absage}`, ton: "rot", warum });
    } else if (wartet.length || abgelehnt) {
      offen++;
      schritt(4, "Zugesagt", { klein: `Frist ${kurz(fristTag)}`, wer: "Zusage da", was, grund: wartet.length ? `offen — ${plural(wartet.length, "Person hat", "Personen haben")} noch nicht zugesagt, Frist ${tagText(fristTag)}${absage}` : `offen${absage}`, ton: "orange", warum });
    } else {
      schritt(4, "Zugesagt", { klein: `Frist ${kurz(fristTag)}`, wer: "Zusage da", was, grund: `erledigt — alle ${plural(liste.length, "Person hat", "Personen haben")} zugesagt`, ton: "ok", warum: fristWarum });
    }
  }

  const ORD = { rot: 0, orange: 1, info: 2, ok: 3 };
  const ruhig = !offen && !verspaetet && zeilen.every((z) => z.ton === "ok");
  const sub = `Die Woche ab ${tagText(mo)} gegen ihr Modell: angelegt → jede Schicht mit Person → Plan gesendet (Zusage angefragt) → Zusage da. „Verspätet“ heißt: eine bestehende Frist ist vorbei; Schritte ohne eigene Frist heißen nur „fehlt“.`;
  return {
    titel: verspaetet ? `${kw}: Zusage verspätet — ${plural(verspaetet, "Person", "Personen")} ohne Zusage nach der Frist` : offen ? `${kw}: ${plural(offen, "Schritt", "Schritte")} des Wochenplans offen` : `${kw} läuft nach Plan`,
    sub,
    zahlen: [
      { n: offen, text: "Schritte offen", ton: offen ? "orange" : "ok" },
      { n: verspaetet, text: "verspätet", ton: verspaetet ? "rot" : "ok" },
      { n: statusMap && liste.length ? `${zugesagt}/${liste.length}` : "–", text: "zugesagt", ton: "info" },
    ],
    zeilen: zeilen.map((z, i) => [z, i]).sort(([a, i], [b, j]) => (ORD[a.ton] - ORD[b.ton]) || (i - j)).map(([z]) => z),
    listeLabel: "Schritte des Wochenplans",
    ruhig, ruhigText: `${kw} läuft nach Plan — angelegt, besetzt, gesendet, zugesagt`, ruhigSub: `Frist der Zusage: ${fristSatz}.`,
    aktion: week && !ruhig && typeof oeffnen === "function" ? { text: `${kw} im Plan öffnen`, anker: "zwilling.plan-ablauf-oeffnen", los: () => oeffnen(week) } : null,
  };
}

// ------------------------------------------------------------------------------------------------
//  ⑤ Auffälliges erkennen — die Woche gegen die Gewohnheit der letzten 8 Wochen
// ------------------------------------------------------------------------------------------------
export const GEWOHNHEIT = Object.freeze({ wochen: 8, mindestWochen: 4, baustelleAnteil: 0.5, baustelleMinH: 16, personAnteil: 0.5, personMinH: 10 });

export function median(werte) {
  const a = werte.filter((x) => Number.isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

/** Les heures planifiées d'une semaine : { baustellen: Map, personen: Map(clé → { name, h }), schichten, ohneZeit }. */
export function wochenStunden(week) {
  const baustellen = new Map(), personen = new Map();
  let schichten = 0, ohneZeit = 0;
  let liste;
  try { liste = weekEinsaetze(week); } catch { liste = []; }
  for (const e of liste) {
    if (!geplanteSchicht(e) || !istPerson(e)) continue;
    schichten++;
    const h = Number(e.net) > 0 ? Number(e.net) / 60 : 0;
    if (!h) { ohneZeit++; continue; }
    const b = txt(e.baustelle) && txt(e.baustelle) !== "—" ? txt(e.baustelle) : "ohne Baustelle";
    baustellen.set(b, (baustellen.get(b) || 0) + h);
    const k = namensSchluessel(e.name);
    const p = personen.get(k) || { name: txt(e.name), h: 0 };
    p.h += h;
    personen.set(k, p);
  }
  return { baustellen, personen, schichten, ohneZeit };
}

const prozent = (x, med) => Math.round(((x - med) / med) * 100);
const vorzeichen = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");

/**
 * @param weeks  le plan lu (null : non lu) ; week : la semaine affichée
 */
function planAuffaelligBefundRoh({ weeks = null, week = null } = {}) {
  const G = GEWOHNHEIT;
  if (!Array.isArray(weeks) || !week) return leer("Gewohnheit der Woche: nicht gemessen", "Der Wochenplan ist nicht gelesen — nichts wird verglichen.");
  const mo = montagVon(week);
  if (!mo) return leer("Gewohnheit der Woche: nicht gemessen", "Die Woche trägt kein lesbares Datum — nichts wird verglichen.");
  const kw = kwText(mo);
  const von = plus(mo, -7 * G.wochen);
  const gesehen = new Set();
  const refs = weeks
    .map((w) => ({ w, m: montagVon(w) }))
    .filter(({ m }) => m && m < mo && m >= von && !gesehen.has(m) && gesehen.add(m))
    .sort((a, b) => a.m.localeCompare(b.m))
    .map(({ w, m }) => ({ m, ...wochenStunden(w) }))
    .filter((r) => r.baustellen.size > 0);
  const ziel = wochenStunden(week);
  if (!ziel.schichten) return leer(`${kw}: keine Schicht geplant`, "Ohne geplante Stunden gibt es nichts mit der Gewohnheit zu vergleichen.");
  if (!ziel.baustellen.size) return leer(`Gewohnheit ${kw}: nicht gemessen`, `${plural(ziel.ohneZeit, "Schicht", "Schichten")} ohne Uhrzeit — die Stunden der Woche sind unbekannt.`);
  if (refs.length < G.mindestWochen) return leer(`Gewohnheit ${kw}: nicht gemessen`, `Nur ${refs.length} der letzten ${G.wochen} Wochen tragen geplante Stunden im geladenen Plan — für eine Gewohnheit braucht es mindestens ${G.mindestWochen}.`);

  const zeilen = [];
  let ohneGewohnheit = 0, bAuff = 0, pAuff = 0;
  const schwelleB = `Schwelle: ±${G.baustelleAnteil * 100}\u00a0% und mindestens ${G.baustelleMinH}\u00a0h Abweichung vom Median.`;
  const schwelleP = `Schwelle: mindestens ${G.personAnteil * 100}\u00a0% und ${G.personMinH}\u00a0h über dem eigenen Median.`;
  const gezaehlt = "Gezählt: geplante Schichten (zählend oder noch unbestätigt), Nettostunden laut Plan.";
  // Baustellen
  for (const [name, x] of ziel.baustellen) {
    const werte = refs.map((r) => r.baustellen.get(name) || 0).filter((h) => h > 0);
    if (werte.length < G.mindestWochen) { ohneGewohnheit++; continue; }
    const med = median(werte);
    const diff = x - med;
    if (Math.abs(diff) < G.baustelleAnteil * med || Math.abs(diff) < G.baustelleMinH) continue;
    bAuff++;
    const p = prozent(x, med);
    zeilen.push({ key: `b:${name}`, tag: "Baustelle", klein: `${vorzeichen(p)}\u00a0%`, wer: name, was: `${fmtH(x)}\u00a0h geplant`, grund: `üblich ${fmtH(med)}\u00a0h — deutlich ${diff > 0 ? "mehr" : "weniger"} als gewohnt`, ton: "orange", _r: Math.abs(p),
      warum: [`Median der letzten ${plural(werte.length, "Woche", "Wochen")} mit Stunden: ${fmtH(med)}\u00a0h (${werte.map(fmtH).join(" · ")}\u00a0h).`, `Diese Woche: ${fmtH(x)}\u00a0h, Abweichung ${diff > 0 ? "+" : "−"}${fmtH(Math.abs(diff))}\u00a0h (${vorzeichen(p)}\u00a0%).`, schwelleB, gezaehlt] });
  }
  // Baustellen, die sonst jede Woche laufen und diese Woche fehlen
  const letzte = refs[refs.length - 1];
  for (const name of letzte.baustellen.keys()) {
    if (ziel.baustellen.has(name)) continue;
    const werte = refs.map((r) => r.baustellen.get(name) || 0).filter((h) => h > 0);
    if (werte.length < G.mindestWochen) continue;
    const med = median(werte);
    if (med < G.baustelleMinH) continue;
    zeilen.push({ key: `b0:${name}`, tag: "Baustelle", klein: "−100\u00a0%", wer: name, was: "keine Stunde geplant", grund: `üblich ${fmtH(med)}\u00a0h — diese Woche nicht im Plan`, ton: "info", _r: 0,
      warum: [`Median der letzten ${plural(werte.length, "Woche", "Wochen")} mit Stunden: ${fmtH(med)}\u00a0h; zuletzt in der Woche ab ${tagText(letzte.m)} geplant.`, "Vielleicht beendet oder noch nicht geplant — der Plan sagt es nicht.", gezaehlt] });
  }
  // Personen — nur deutlich ÜBER der eigenen Gewohnheit
  for (const [k, p] of ziel.personen) {
    const werte = refs.map((r) => (r.personen.get(k) || { h: 0 }).h).filter((h) => h > 0);
    if (werte.length < G.mindestWochen) { ohneGewohnheit++; continue; }
    const med = median(werte);
    const diff = p.h - med;
    if (diff < G.personAnteil * med || diff < G.personMinH) continue;
    pAuff++;
    const pr = prozent(p.h, med);
    zeilen.push({ key: `p:${k}`, tag: "Person", klein: `${vorzeichen(pr)}\u00a0%`, wer: p.name, was: `${fmtH(p.h)}\u00a0h geplant`, grund: `üblich ${fmtH(med)}\u00a0h — weit über der eigenen Gewohnheit`, ton: "orange", _r: Math.abs(pr),
      warum: [`Median der letzten ${plural(werte.length, "Woche", "Wochen")} mit Stunden: ${fmtH(med)}\u00a0h (${werte.map(fmtH).join(" · ")}\u00a0h).`, `Diese Woche: ${fmtH(p.h)}\u00a0h, ${fmtH(diff)}\u00a0h mehr (${vorzeichen(pr)}\u00a0%).`, schwelleP, gezaehlt] });
  }
  const RANG = { orange: 0, info: 1 };
  zeilen.sort((a, b) => (RANG[a.ton] - RANG[b.ton]) || (b._r - a._r));
  const n = bAuff + pAuff;
  const hinweise = [
    ...(ohneGewohnheit ? [`${plural(ohneGewohnheit, "Baustelle oder Person", "Baustellen oder Personen")} ohne Gewohnheit (weniger als ${G.mindestWochen} Wochen) — nicht gemessen.`] : []),
    ...(ziel.ohneZeit ? [`${plural(ziel.ohneZeit, "Schicht", "Schichten")} ohne Uhrzeit — nicht mitgezählt.`] : []),
  ].join(" ");
  return {
    titel: n ? `${kw}: ${plural(n, "Abweichung", "Abweichungen")} von der Gewohnheit` : `${kw}: ${plural(zeilen.length, "Baustelle fehlt", "Baustellen fehlen")} gegenüber der Gewohnheit`,
    sub: `Geplante Stunden je Baustelle und je Person gegen den Median der letzten ${refs.length} Wochen mit Stunden (höchstens ${G.wochen}). Auffällig: Baustelle ±${G.baustelleAnteil * 100}\u00a0% und mindestens ${G.baustelleMinH}\u00a0h; Person mindestens ${G.personAnteil * 100}\u00a0% und ${G.personMinH}\u00a0h über ihrem Median.${hinweise ? ` ${hinweise}` : ""}`,
    zahlen: [
      { n: bAuff, text: "Baustellen auffällig", ton: bAuff ? "orange" : "ok" },
      { n: pAuff, text: "Personen über Gewohnheit", ton: pAuff ? "orange" : "ok" },
      { n: ohneGewohnheit, text: "nicht gemessen", ton: "info" },
    ],
    zeilen: zeilen.map((z) => { const o = { ...z }; delete o._r; return o; }),
    listeLabel: "Abweichungen von der Gewohnheit",
    ruhig: !zeilen.length,
    ruhigText: `${kw} entspricht der Gewohnheit der letzten ${refs.length} Wochen`,
    ruhigSub: `Stunden je Baustelle und je Person im üblichen Rahmen (Median, ±${G.baustelleAnteil * 100}\u00a0%).${hinweise ? ` ${hinweise}` : ""}`,
  };
}
