// ============================================================
//  PLANSPIEL 1222 · K10 — le déroulé de « Einen Auftrag annehmen » : la saisie, puis UN départ calculé par tour de la page
//  (la ville reste fluide). La semaine choisie est relue par la même porte que le reste (daten.js#wocheHolen).
// ============================================================
import { funktionenDerWoche, funktionenUngelesen, teamVorschlag, starttage, startPruefen, antwortAn, weltMitNachweis, basisRechnen, UHRZEITEN, MAX_TAGE, MAX_JE_FUNKTION } from "./auftrag.js";
import { teamKandidaten, teamStart, teamVoll, teamAnTag, antwortA, antwortB, ARTEN, LOS, PRIORITAETEN } from "./auftragAB.js";
import { montagVon } from "../../../../v2/anschluss/echt.js";
import { plusTage } from "../../../../v2/kern/index.js";

export const MAX_WOCHEN_AB = 2;
const tt = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;

export function auftragGang({ holen, spaeter, neu }) {
  const A = { eingabe: null, spalten: [], antwort: null, laeuft: false, hinweis: "", lauf: 0, team: null, ab: null };
  let h = null, basis = null, welt = null, quelle = null;
  const wochen = (s) => (s.weeks || []).map((w, nr) => ({ nr, w, mo: montagVon(w) })).filter((x) => x.mo && plusTage(x.mo, 6) >= quelle.heute).sort((a, b) => (a.mo < b.mo ? -1 : 1)).slice(0, 4)
    .map((x) => ({ ...x, text: `${tt(x.mo)} bis ${tt(plusTage(x.mo, 6))}` }));
  function setzen(nr) { h = nr === A.eingabe.woche && h ? h : holen({ stand: { ...quelle.stand, week: quelle.stand.weeks[nr] } }); A.eingabe.woche = nr; welt = null; basis = null; }
  /** La vue pour le dessin ; `s` = la semaine déjà lue par teil.js. */
  function sicht(s) {
    if (quelle !== s) {   // l'état de l'app a changé : la saisie reste, le résultat d'avant ne vaut plus
      quelle = s; h = null; welt = null; basis = null; A.lauf += 1; Object.assign(A, { spalten: [], antwort: null, laeuft: false, ab: null });
      const W = wochen(s.stand), nr = (W.find((x) => x.w === s.stand.week) || W.find((x) => x.mo <= s.heute) || W[0] || { nr: 0 }).nr;
      if (!A.eingabe || !W.some((x) => x.nr === A.eingabe.woche)) A.eingabe = { ...(A.eingabe || { uhr: UHRZEITEN[1], posten: teamVorschlag(s.w.l), tage: 1, fest: null, fahrzeug: true, unterkunft: false, frist: null, art: null, prio: null, los: null }), woche: nr };
    }
    if (!h) { const n = A.eingabe.woche; h = quelle.w.von === montagVon(quelle.stand.weeks[n]) ? quelle : null; if (!h) setzen(n); }
    if (h.grund) return { ...A, wochen: wochen(s.stand), funktionen: [], tage: [], fristen: [], hinweis: h.grund };
    const tage = starttage(h.w, { tage: A.eingabe.tage, uhr: A.eingabe.uhr, jetzt: quelle.jetzt }); if (A.eingabe.fest && !tage.includes(A.eingabe.fest)) A.eingabe.fest = null;
    const F = funktionenDerWoche(h.w.l), alle = [...F, ...funktionenDerWoche(quelle.w.l).filter((f) => !F.some((x) => x.code === f.code))];
    if (A.antwort) kandidaten();
    return { ...A, wochen: wochen(s.stand), funktionen: alle, tage, fristen: Array.from({ length: 5 }, (_, i) => plusTage(quelle.heute, i)), hinweis: A.hinweis || (tage.length ? "" : "In dieser Woche passt der Auftrag nicht mehr. Wähle weniger Tage oder eine andere Woche.") };
  }
  /** L'équipe gardée par A : le choix de la personne tant qu'il est complet, sinon les plus habitués. */
  function kandidaten() {
    const E = A.eingabe, key = JSON.stringify([E.woche, E.posten]); if (A.kandidaten && A.kandKey === key) return;
    welt = welt || weltMitNachweis(h.w.l.welt); const K = teamKandidaten(h, welt, E.posten), P = Object.fromEntries(Object.entries(E.posten).filter(([, n]) => n > 0)); Object.assign(A, { kandidaten: K, kandKey: key }); if (!A.team || !teamVoll(A.team, P) || Object.keys(A.team).length !== Object.keys(P).length) A.team = teamStart(K, P);
  }
  /** Les deux sens sur la même commande : B d'abord (une date), puis A, un départ par tour, sur les semaines chargées. */
  function vergleichen() {
    const E = A.eingabe, lauf = (A.lauf += 1), P = Object.fromEntries(Object.entries(E.posten).filter(([, n]) => n > 0)), wunsch = E.fest || A.antwort.start.iso, ab = (A.ab = { laeuft: true, ungelesen: [], wunsch, a: null, b: null, hinweis: "" }), S = []; neu();
    const dran = (f) => spaeter(() => { if (lauf !== A.lauf) return; try { f(); } catch (e) { console.error(e); A.ab = { laeuft: false, wunsch, a: null, b: null, hinweis: "Das ließ sich nicht rechnen. Nichts wird angenommen." }; neu(); } });
    const W = wochen(quelle.stand), ab0 = Math.max(0, W.findIndex((w) => w.nr === E.woche)), dieser = { ...h, jetzt: quelle.jetzt };
    const woche = (i) => { const w = W[ab0 + i]; if (!w || i >= MAX_WOCHEN_AB) { ab.laeuft = false; neu(); return; }
      const hw = i === 0 ? dieser : holen({ stand: { ...quelle.stand, week: quelle.stand.weeks[w.nr] } }); const leer = hw.grund ? null : funktionenUngelesen(hw.w.l, E.posten); if (hw.grund || leer.length) { ab.ungelesen.push(`Woche ${w.text}${leer && leer.length ? `: für ${leer.join(", ")} ist dort nichts geplant, deshalb sind die Nachweise nicht gelesen` : ""}`); dran(() => woche(i + 1)); return; }
      const ww = i === 0 ? welt : weltMitNachweis(hw.w.l.welt), bb = i === 0 ? basis : basisRechnen(ww), T = starttage(hw.w, { tage: E.tage, uhr: E.uhr, jetzt: quelle.jetzt });
      const tag = (j) => { if (j >= T.length) { dran(() => woche(i + 1)); return; } S.push(teamAnTag(hw, ww, bb, E, A.team, T[j])); ab.a = antwortA(S, wunsch); neu(); dran(() => tag(j + 1)); }; dran(() => tag(0)); };
    dran(() => { welt = welt || weltMitNachweis(h.w.l.welt); basis = basis || basisRechnen(welt); ab.b = antwortB(h, welt, basis, E, wunsch); neu();
      if (!teamVoll(A.team, P)) { ab.laeuft = false; ab.hinweis = "Für A fehlt noch jemand im Team. Wähle zuerst das ganze Team."; neu(); return; } dran(() => woche(0)); });
  }
  function rechnen() {
    const T = sicht(quelle), E = A.eingabe, kopf = Object.values(E.posten).reduce((a, b) => a + b, 0); if (A.laeuft) return;
    A.hinweis = kopf ? "" : "Wähle mindestens eine Person."; const ohne = h.grund ? [] : funktionenUngelesen(h.w.l, E.posten); if (ohne.length) A.hinweis = `${ohne.join(", ")} ist in dieser Woche nicht geplant, deshalb sind die Nachweise dafür nicht gelesen. Wähle eine andere Woche oder Funktion.`; if (!kopf || !T.tage.length || h.grund || ohne.length) { neu(); return; }
    const tage = E.fest ? [E.fest] : T.tage, lauf = (A.lauf += 1), S = []; Object.assign(A, { laeuft: true, spalten: [], antwort: null }); neu();
    const fertig = () => { Object.assign(A, { laeuft: false, spalten: S, antwort: antwortAn(S, E, h, { fahrzeugGelesen: !!h.w.l.welt.fahrzeug }) }); neu(); };
    const schritt = (i) => { if (lauf !== A.lauf) return;
      try { welt = welt || weltMitNachweis(h.w.l.welt); basis = basis || basisRechnen(welt); S.push(startPruefen(h, welt, basis, E, tage[i])); }
      catch (e) { console.error(e); Object.assign(A, { laeuft: false, spalten: [], hinweis: "Das ließ sich nicht rechnen. Nichts wird angenommen." }); neu(); return; }
      if (i + 1 < tage.length) spaeter(() => schritt(i + 1)); else fertig(); };
    spaeter(() => schritt(0));
  }
  function tat([was, wert = "", dritte = ""]) {
    const E = A.eingabe; if (!E) return; if (was === "rechnen") { rechnen(); return; }
    if (was === "ab") { if (A.antwort) vergleichen(); return; }
    if (was === "team") { const [code, i] = [wert, +dritte], k = A.kandidaten && A.kandidaten[code] && A.kandidaten[code][i]; if (!k || !A.team) return; const T = Object.fromEntries(Object.entries(A.team).map(([c, L]) => [c, L.filter((x) => x !== k.id)])); if (!A.team[code].includes(k.id)) T[code] = [...T[code], k.id].slice(-E.posten[code]); A.team = T; A.lauf += 1; A.ab = null; neu(); return; }
    if (was === "art" || was === "prio" || was === "los") { const M = { art: ARTEN, prio: PRIORITAETEN, los: LOS }[was]; E[was] = wert in M && E[was] !== wert ? wert : null; neu(); return; }
    const n = E.posten[wert] || 0;
    if (was === "woche") setzen(+wert); else if (was === "uhr") E.uhr = UHRZEITEN.find((u) => u.replace(/:/g, "") === wert) || E.uhr; else if (was === "mehr") E.posten = { ...E.posten, [wert]: Math.min(MAX_JE_FUNKTION, n + 1) }; else if (was === "weniger") E.posten = { ...E.posten, [wert]: Math.max(0, n - 1) };
    else if (was === "tage") E.tage = Math.min(MAX_TAGE, Math.max(1, +wert || 1)); else if (was === "fest") E.fest = wert || null; else if (was === "frist") E.frist = wert || null; else if (was === "fahrzeug" || was === "unterkunft") E[was] = !E[was]; else return;
    const hatte = !!A.antwort; A.lauf += 1; Object.assign(A, { laeuft: false, spalten: [], antwort: null, ab: null, hinweis: "" }); if (hatte) rechnen(); else neu();   // un résultat affiché suit la saisie
  }
  return { sicht, tat, A };
}
