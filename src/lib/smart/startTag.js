// ============================================================
//  03.11.2026 — DIE STARTSEITE SAGT, WAS HEUTE WIRKLICH IST (design/lage-real).
//
//  Inhaber, 03.11. : « La page d'accueil a des dashboards déconnectés de la
//  réalité avec des chiffres qui ne veulent rien dire dans le concret … on
//  peut et on doit facilement se repérer. » Auf seinem Bildschirmfoto standen
//  drei Kästen « 85 Offen gesamt / 40 Fällig bis heute / 0 Fällig in 6 Tagen »
//  — Zählungen der Warteschlange, keine Tatsache seines Tages.
//
//  Diese Datei rechnet NUR aus Daten, die die App schon gelesen hat, und
//  liefert TATSACHEN DES TAGES, jede mit der Tür, hinter der man sie regelt :
//   · dispoHeute    : wer heute wo arbeitet (Wochenplan `data.weeks`) —
//                     Schichten, Leute, Baustellen, Beginn, Unbestätigte ;
//   · dispoErledigen: was jetzt zu tun ist, aus denselben Zählern wie die
//                     Abzeichen des Menüs (Bestätigungen `useUnbestaetigt`,
//                     Leistungsnachweise `lnOffen`, Anträge `openA`,
//                     Nachrichten `unread`), nur für Türen, die das Profil hat ;
//   · maWoche / maCountdown : die Woche und die nächste Schicht des MA.
//  NICHT GELESEN ⇒ KEINE ZAHL (null), nie eine erfundene « 0 ». Ohne React,
//  ohne DOM : eine Bank liest es ohne Browser.
// ============================================================
import { weekEinsaetze, weekEinsaetzeSichtbar, geplanteSchicht, buildAbsences, isAbsent } from "../woche.js"; import { weekEinsaetzeGemerkt } from "../weekEinsaetzeCache.js";
import { dayDate, isoDay, isoWeek } from "../dates.js"; import { nichtAllesGeladen, QUELLE } from "../planUngelesen.js";
import { splitUhrzeit } from "../format.js"; import { schichtBestaetigt } from "../abwesendGedeckt1224.js";
import { istKeinName } from "../dispo/wocheErsetzenPlan.js"; import { ungelesenMarkieren, ungelesenVon } from "../lesbarErledigt1215.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const hm = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(txt(s)); return m ? `${m[1].padStart(2, "0")}:${m[2]}` : ""; };
const gueltig = (d) => d instanceof Date && !Number.isNaN(d.getTime());

/** Die Woche des Plans, in der `tagIso` liegt (Montag ≤ Tag ≤ Sonntag). */
export function wocheMitTag(weeks, tagIso) {
  if (!Array.isArray(weeks) || !tagIso) return null;
  for (const w of weeks) {
    if (!w || !w.monday) continue;
    const mo = dayDate(w.monday, 0), so = dayDate(w.monday, 6);
    if (!mo || !so) continue;
    if (isoDay(mo) <= tagIso && tagIso <= isoDay(so)) return w;
  }
  return null;
}

/**
 * HEUTE IM EINSATZ — aus dem Wochenplan.
 * @param weeks  `data.weeks` (ohne Array : nicht gelesen ⇒ null)
 * @param jetzt  Date
 * @returns null | { tag, kw, wocheTag, plan:boolean, schichten, leute, baustellen:[…], beginn, ende, unbestaetigt }
 *   `plan:false` heißt : für diese Woche gibt es keinen Plan (eine Tatsache, kein Zähler).
 */
export function dispoHeute({ weeks, jetzt = new Date(), antraege = null, absage = null } = {}) {
  if (!Array.isArray(weeks)) return null;
  const now = gueltig(jetzt) ? jetzt : new Date(jetzt);
  if (!gueltig(now)) return null;
  const tag = isoDay(now);
  const kw = isoWeek(now);
  const w = wocheMitTag(weeks, tag);
  const basis = { tag, kw: Number.isFinite(kw) ? kw : null, wocheTag: w ? txt(w.tag) : null };
  const nacht = nachtVonGestern(weeks, now);
  if (!w && !nacht.length) return { ...basis, plan: false, schichten: 0, leute: 0, baustellen: [], beginn: null, ende: null, unbestaetigt: 0 };
  const alle = [...nacht, ...(w ? heuteEinsaetze(w, tagIndex(w, tag)) : [])];   // P071-2 : la Schicht de nuit d'hier qui court encore compte aujourd'hui
  // A2 1223 : wer heute abwesend ist (Antrag in Kraft), steht noch im Plan, arbeitet aber nicht ; sein Platz ist leer, nicht « bestätigt ».
  //  Eine Nachtschicht von gestern zählt am Tag ihres Beginns. Ohne gelesene Anträge : wie bisher.
  const abs = Array.isArray(antraege) ? buildAbsences(antraege) : null, gestern = new Date(now); gestern.setHours(12, 0, 0, 0); gestern.setDate(gestern.getDate() - 1);
  const fehlt = (e) => !!abs && !!isAbsent(abs, txt(e.name), e.nacht ? gestern : now);
  const heute = alle.filter((e) => !fehlt(e));
  const je = new Map();
  const leute = new Set();
  for (const e of alle) {
    const weg = fehlt(e); if (!weg) leute.add(txt(e.name).toLowerCase());
    const [v, b] = splitUhrzeit(e.uhrzeit);
    const k = e.nacht ? `gestern:${e.block}` : `${e.block}`;
    const g = je.get(k) || { id: k, name: txt(e.baustelle) || "—", kunde: txt(e.kunde) || null, ...(e.nacht ? { nacht: true } : {}),
      von: hm(v) || null, bis: hm(b) || null, leute: 0, unbestaetigt: 0, namen: [], ...(e.nurPersonen ? { ohneUhrzeit: true } : {}) };   // HOTFIX 1119 : posé seulement sous AN
    if (weg) g.fehlt = (g.fehlt || 0) + 1;
    else { const ab = absage ? absage(e, e.nacht ? gestern : now) : null;   // S5 1223 : « Kann nicht » gemeldet, der Plan sagt noch « bestätigt »
      g.leute += 1; if (ab !== null) g.absagen = [...(g.absagen || []), ab]; else if (e.unbestaetigt) g.unbestaetigt += 1; g.namen.push(txt(e.name)); }
    je.set(k, g);
  }
  const baustellen = [...je.values()].sort((a, b) => ((a.nacht ? 0 : 1) - (b.nacht ? 0 : 1)) || (a.von || "99").localeCompare(b.von || "99") || a.name.localeCompare(b.name));
  const vons = baustellen.filter((b) => !b.nacht).map((b) => b.von).filter(Boolean).sort();   // « erster Beginn » = heute, nicht die Nacht von gestern
  const biss = baustellen.map((b) => b.bis).filter(Boolean).sort();
  return {
    ...basis, plan: true,
    schichten: heute.length, leute: leute.size, baustellen,
    beginn: vons[0] || null, ende: biss[biss.length - 1] || null,
    unbestaetigt: absage ? baustellen.reduce((n, b) => n + b.unbestaetigt, 0) : heute.filter((e) => e.unbestaetigt).length,
    ...(absage ? { absagen: baustellen.flatMap((b) => b.absagen || []) } : {}),
  };
}

/** A1 24.12 : `baustellen` porte une ligne par Kasten ; le même lieu peut y être trois fois (Früh, Spät, Nacht). Combien de Baustellen, vraiment. 24.12. (COORD2) : « 5 Leute auf 14 Baustellen » — un lieu où personne ne vient aujourd'hui (tous absents) reste dans la liste, mais n'est pas compté. */
export const orteZahl = (baustellen) => new Set((baustellen || []).filter((b) => !(b && b.leute === 0)).map((b, i) => txt(b && b.name).toLowerCase() || i)).size;   // ohne Namen : jede für sich

/** Index (0 = Montag) des Tages `tagIso` in der Woche `w`, sonst -1. */
const tagIndex = (w, tagIso) => { for (let d = 0; d < 7; d++) { const dd = dayDate(w.monday, d); if (dd && isoDay(dd) === tagIso) return d; } return -1; };
/** P071-1 — DER EINE RICHTER « heute im Einsatz » (Lage UND Cockpit) : die Schichten des
 *  Tages `tagIndex` der Woche, die stattfinden (nicht storniert, kein Ausfall) und eine Person tragen. */
export function heuteEinsaetze(week, tagIndex) {
  if (!week) return [];
  // HOTFIX 1119 : `weekEinsaetzeSichtbar` = `weekEinsaetze` sous AUS ; sous AN, aussi les personnes d'un jour sans heure (`nurPersonen`).
  return weekEinsaetzeSichtbar(week, weekEinsaetzeGemerkt(week)).filter((e) => e && e.tag === tagIndex && geplanteSchicht(e) && !istKeinName(e.name));
}
/** P071-2 — die Nachtschichten von GESTERN (Ende nach Mitternacht), die um `now` noch laufen, mit `nacht: true`. */
function nachtVonGestern(weeks, now) {
  const g = new Date(now); g.setHours(12, 0, 0, 0); g.setDate(g.getDate() - 1);
  const w = wocheMitTag(weeks, isoDay(g));
  if (!w) return [];
  const min = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(hm(s)); return m ? +m[1] * 60 + +m[2] : null; };
  const jetztMin = now.getHours() * 60 + now.getMinutes();
  return heuteEinsaetze(w, tagIndex(w, isoDay(g))).filter((e) => {
    const [v, b] = splitUhrzeit(e.uhrzeit); const vm = min(v), bm = min(b);
    return vm != null && bm != null && bm <= vm && jetztMin < bm;
  }).map((e) => ({ ...e, nacht: true }));
}

/** Bestätigungen der offenen Woche, aus `useUnbestaetigt` (null = nicht gelesen). */
export function dispoBestaetigung(ub, week) {
  if (!ub || !Array.isArray(ub.zeilen) || !week) return null;
  let wartend = 0, abgelehnt = 0, ueberfaellig = 0;
  for (const z of ub.zeilen) {
    wartend += Number(z.wartend) || 0;
    abgelehnt += Array.isArray(z.abgelehnt) ? z.abgelehnt.length : 0;
    if (z.ueberfaellig) ueberfaellig += 1;
  }
  const plan = weekEinsaetze(week).filter((e) => e && geplanteSchicht(e) && !istKeinName(e.name)), gesamt = plan.length;
  const offen = wartend + abgelehnt;
  // JUMEAU-1 24.12. : « offen » = à relancer (une absence n'y est pas) ; « bestätigt » = la même règle que la Kette et le Wochenplan. Une place ni confirmée ni à relancer n'est pas « bestätigt ».
  const weg = typeof ub.abwesend === "function" ? ub.abwesend : null;   // 24.12., 21:40 : l'absence se lit dans les Anträge ; la semaine ouverte ne porte pas la marque de la Kette
  const ohneJa = plan.filter((e) => !schichtBestaetigt(weg && weg(e) ? { ...e, abwesendGedeckt: true } : e, true)).length;
  const mo = dayDate(week.monday, 0);
  const kw = mo ? isoWeek(mo) : NaN;
  return {
    wocheTag: Number.isFinite(kw) ? `KW ${kw}` : (txt(week.tag) || null), leute: ub.zeilen.length, schichten: offen, abgelehnt, ueberfaellig,
    gesamt, bestaetigt: Math.max(0, gesamt - Math.max(offen, ohneJa)),
    rueckmeldungen: Array.isArray(ub.offeneRueck) ? ub.offeneRueck.length : 0,
  };
}

/**
 * JETZT ERLEDIGEN — eine Zeile je Tür, die das Profil hat. Die Zahl ist
 * dieselbe wie das Abzeichen des Menüs ; `null` (nicht gelesen) ⇒ keine Zeile.
 * @returns [{ id, view, verb, fertig, zahl, teile:[[zahl, wort]…], schwere, meter? }]
 */
export function dispoErledigen({ bestaetigung = null, lnOffen = null, antraegeOffen = null, ungelesen = null, erlaubt = null, handeln = null, antraegeEntscheidbar = null, ungelesenView = null } = {}) {
  const darf = (v) => !Array.isArray(erlaubt) || erlaubt.includes(v);
  // P071-3 : `handeln` = die Türen, hinter denen das Profil HANDELT (ohne : alle). Nur lesen ⇒ dieselbe Zeile, ein feststellendes Wort.
  const tut = (v) => !Array.isArray(handeln) || handeln.includes(v);
  // MA-3 23.12 : eine 0, deren Quelle nicht gelesen ist, ist keine 0 → « nicht gelesen » (ungelesenMarkieren), nie « Keine … offen ».
  const zahl = (n, quelle = null) => (typeof n === "number" && Number.isFinite(n) && !(n === 0 && quelle && nichtAllesGeladen(quelle)) ? n : null);
  const out = [];
  if (bestaetigung && bestaetigung.schichten === 0 && nichtAllesGeladen(QUELLE.bestaetigung)) bestaetigung = null;
  if (bestaetigung && darf("unbest")) {
    const b = bestaetigung;
    out.push({
      id: "bestaetigung", view: "unbest", ic: "haken",
      verb: b.schichten ? (tut("unbest") ? "Bestätigungen nachfassen" : "Offene Bestätigungen") : "Alle Schichten bestätigt",
      fertig: b.schichten === 0, zahl: b.schichten,
      teile: b.schichten ? [[b.leute, b.leute === 1 ? "Person" : "Leute"], ...(b.abgelehnt ? [[b.abgelehnt, "abgelehnt"]] : [])] : [],
      woche: b.wocheTag, schwere: b.abgelehnt || b.ueberfaellig ? "rot" : b.schichten ? "gelb" : "ok",
      meter: b.gesamt ? { wert: b.bestaetigt, von: b.gesamt, wort: "Schichten bestätigt" } : null,   // P071-4 : die Einheit (der Cockpit zählt Leute)
    });
    if (b.rueckmeldungen) out.push({ id: "rueckmeldungen", view: "unbest", ic: "nachricht", verb: tut("unbest") ? "Rückmeldungen prüfen" : "Offene Rückmeldungen",
      fertig: false, zahl: b.rueckmeldungen, teile: [], woche: b.wocheTag, schwere: "gelb", meter: null });
  }
  const ln = zahl(lnOffen, QUELLE.plan);
  if (ln !== null && darf("ln")) out.push({ id: "ln", view: "ln", ic: "dokument",
    verb: ln ? (tut("ln") ? "Leistungsnachweise einholen" : "Fehlende Leistungsnachweise") : "Alle Leistungsnachweise da", fertig: ln === 0, zahl: ln, teile: [], schwere: ln ? "gelb" : "ok", meter: null });
  const an = zahl(antraegeOffen, QUELLE.antraege);
  if (an !== null && darf("antr")) out.push({ id: "antr", view: "antr", ic: "kalender",
    // P015-F3 : `antraegeEntscheidbar` (ohne : wie bisher) = was dieses Profil WIRKLICH entscheiden kann ; 0 ⇒ nur feststellen.
    ...(() => { const ent = zahl(antraegeEntscheidbar); const kann = tut("antr") && (ent === null || ent > 0);
      return { verb: an ? (kann ? "Anträge entscheiden" : "Offene Anträge") : "Keine Anträge offen", zahl: an && kann && ent !== null ? Math.min(ent, an) : an }; })(), fertig: an === 0, teile: [], schwere: an ? "gelb" : "ok", meter: null });
  const ms = zahl(ungelesen, QUELLE.nachrichten);
  if (ms !== null && darf("msgs")) out.push({ id: "msgs", view: txt(ungelesenView) || "msgs", ic: "nachricht",   // P067-3 : la porte suit la source du compte (ohne : « msgs » = Team › Anfragen, KOMM-11)
    verb: ms ? (tut("msgs") ? "Mitarbeiter-Nachrichten beantworten" : "Ungelesene Mitarbeiter-Nachrichten") : "Alle Mitarbeiter-Nachrichten gelesen", fertig: ms === 0, zahl: ms, teile: [], schwere: ms ? "info" : "ok", meter: null });
  // Offenes zuerst (rot, gelb, info), Erledigtes danach — die Reihenfolge innerhalb bleibt.
  const rang = { rot: 0, gelb: 1, info: 2, ok: 3 };
  return ungelesenMarkieren(out.map((r, i) => [r, i]).sort((a, b) => (rang[a[0].schwere] - rang[b[0].schwere]) || (a[1] - b[1])).map(([r]) => r), [[bestaetigung, "unbest"], [ln, "ln"], [an, "antr"], [ms, "msgs"]].filter(([v, t]) => v == null && darf(t)).map(([, t]) => t));
}

/** A1 24.12 (COORD4) : wer heute oder morgen fehlt und noch im Plan steht, steht zuerst. `ersatz` : ersatzSchichten.js#ersatzLage ; null ⇒ dieselbe Liste. */
export function ersatzZuerst(zeilen, ersatz) {
  if (!ersatz) return zeilen;
  const teile = [[ersatz.wann, ersatz.wo], [ersatz.wer, "fehlt"], ...(ersatz.zahl > 1 ? [[`+${ersatz.zahl - 1}`, "weitere"]] : [])];
  return ungelesenMarkieren([{ id: "ersatz", view: "antr", ic: "leute", verb: "Ersatz suchen", fertig: false, zahl: ersatz.zahl, teile, schwere: "rot", meter: null }, ...zeilen], ungelesenVon(zeilen));
}

/** « in 1 Std 20 Min », « läuft seit 40 Min », « morgen », « in 3 Tagen » (Ortszeit). */
export function maCountdown(startIso, endeIso, jetzt = new Date()) {
  const s = new Date(startIso);
  if (!gueltig(s) || !gueltig(jetzt)) return null;
  const e = endeIso ? new Date(endeIso) : null;
  const min = Math.round((s.getTime() - jetzt.getTime()) / 60000);
  if (min <= 0) {
    if (e && gueltig(e) && jetzt < e) { const seit = -min; return { art: "laeuft", wort: "läuft seit", wert: dauer(seit) }; }
    if (!(e && gueltig(e)) && min > -360) return { art: "laeuft", wort: "läuft seit", wert: dauer(-min) };   // MOD-SMART 11.11 : fin connue et passée = terminée ; les six heures ne valent que sans fin
    return null;
  }
  const tagS = isoDay(s), tagJ = isoDay(jetzt);
  const morgen = (() => { const d = new Date(jetzt); d.setDate(d.getDate() + 1); return isoDay(d); })();
  if (tagS === tagJ || min < 12 * 60) return { art: "bald", wort: "beginnt in", wert: dauer(min) };
  if (tagS === morgen) return { art: "morgen", wort: "morgen", wert: "" };
  const tage = Math.round((new Date(`${tagS}T12:00:00`) - new Date(`${tagJ}T12:00:00`)) / 864e5);
  return { art: "tage", wort: "in", wert: `${tage} ${tage === 1 ? "Tag" : "Tagen"}` };
}
function dauer(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} Std${m ? ` ${m} Min` : ""}` : `${m} Min`;
}

/**
 * DIE WOCHE DES MITARBEITERS : sieben Tage ab heute, je Tag seine Schichten.
 * @param schichten  was `nextShifts` liefert (über `lage.schichten`) ; null ⇒ null
 */
export function maWoche(schichten, jetzt = new Date()) {
  if (!Array.isArray(schichten) || !gueltig(jetzt)) return null;
  const tage = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(jetzt); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i);
    const iso = isoDay(d);
    const drin = schichten.filter((s) => s && s.tag === iso);
    tage.push({
      tag: iso, heute: i === 0,
      kurz: d.toLocaleDateString("de-DE", { weekday: "short" }).replace(".", ""),
      nr: d.getDate(),
      schichten: drin.map((s) => ({ baustelle: txt(s.baustelle) || null, von: s.von || null, bis: s.bis || null, unbestaetigt: !!s.unbestaetigt })),
    });
  }
  return tage;
}
