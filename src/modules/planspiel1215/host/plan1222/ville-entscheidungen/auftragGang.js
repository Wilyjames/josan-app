// ============================================================
//  PLANSPIEL 1222 · K10 — le déroulé de « Einen Auftrag annehmen » : la saisie, puis UN départ calculé par tour de la page
//  (la ville reste fluide). La semaine choisie est relue par la même porte que le reste (daten.js#wocheHolen).
// ============================================================
import { funktionenDerWoche, teamVorschlag, starttage, startPruefen, antwortAn, weltMitNachweis, basisRechnen, UHRZEITEN, MAX_TAGE, MAX_JE_FUNKTION } from "./auftrag.js";
import { montagVon } from "../../../../v2/anschluss/echt.js";
import { plusTage } from "../../../../v2/kern/index.js";
import { beideWegeLauf } from "./beideWege.js";
import { vertragLesen } from "../../vertragsRang1222.js";
import { auftragArtAn } from "../../../../v2/ansicht/lage/auftragArt1222.js";

const tt = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;

export function auftragGang({ holen, spaeter, neu, vertragHolen = vertragLesen, vertragAn = auftragArtAn }) {
  const A = { eingabe: null, spalten: [], antwort: null, laeuft: false, hinweis: "", lauf: 0, wege: null, wegeLaeuft: false };
  let h = null, basis = null, welt = null, quelle = null;
  const wochen = (s) => (s.weeks || []).map((w, nr) => ({ nr, w, mo: montagVon(w) })).filter((x) => x.mo && plusTage(x.mo, 6) >= quelle.heute).sort((a, b) => (a.mo < b.mo ? -1 : 1)).slice(0, 4)
    .map((x) => ({ ...x, text: `${tt(x.mo)} bis ${tt(plusTage(x.mo, 6))}` }));
  function setzen(nr) { h = nr === A.eingabe.woche && h ? h : holen({ stand: { ...quelle.stand, week: quelle.stand.weeks[nr] } }); A.eingabe.woche = nr; welt = null; basis = null; }
  /** La vue pour le dessin ; `s` = la semaine déjà lue par teil.js. */
  function sicht(s) {
    if (quelle !== s) {   // l'état de l'app a changé : la saisie reste, le résultat d'avant ne vaut plus
      quelle = s; h = null; welt = null; basis = null; A.lauf += 1; Object.assign(A, { spalten: [], antwort: null, laeuft: false, wege: null, wegeLaeuft: false });
      const W = wochen(s.stand), nr = (W.find((x) => x.w === s.stand.week) || W.find((x) => x.mo <= s.heute) || W[0] || { nr: 0 }).nr;
      if (!A.eingabe || !W.some((x) => x.nr === A.eingabe.woche)) A.eingabe = { ...(A.eingabe || { uhr: UHRZEITEN[1], posten: teamVorschlag(s.w.l), tage: 1, fest: null, fahrzeug: true, unterkunft: false, frist: null, art: null, prio: null, los: null }), woche: nr };
    }
    if (!h) { const n = A.eingabe.woche; h = quelle.w.von === montagVon(quelle.stand.weeks[n]) ? quelle : null; if (!h) setzen(n); }
    if (h.grund) return { ...A, wochen: wochen(s.stand), funktionen: [], tage: [], fristen: [], hinweis: h.grund };
    const tage = starttage(h.w, { tage: A.eingabe.tage, uhr: A.eingabe.uhr, jetzt: quelle.jetzt }); if (A.eingabe.fest && !tage.includes(A.eingabe.fest)) A.eingabe.fest = null;
    const F = funktionenDerWoche(h.w.l), alle = [...F, ...funktionenDerWoche(quelle.w.l).filter((f) => !F.some((x) => x.code === f.code))];
    return { ...A, mitVertrag: vertragAn(), wochen: wochen(s.stand), funktionen: alle, tage, fristen: Array.from({ length: 5 }, (_, i) => plusTage(quelle.heute, i)), hinweis: A.hinweis || (tage.length ? "" : "In dieser Woche passt der Auftrag nicht mehr. Wähle weniger Tage oder eine andere Woche.") };
  }
  function rechnen() {
    const T = sicht(quelle), E = A.eingabe, kopf = Object.values(E.posten).reduce((a, b) => a + b, 0); if (A.laeuft) return;
    A.hinweis = kopf ? "" : "Wähle mindestens eine Person."; if (!kopf || !T.tage.length || h.grund) { neu(); return; }
    const tage = E.fest ? [E.fest] : T.tage, lauf = (A.lauf += 1), S = []; Object.assign(A, { laeuft: true, spalten: [], antwort: null, wege: null, wegeLaeuft: false }); neu();
    const fertig = () => { Object.assign(A, { laeuft: false, spalten: S, antwort: antwortAn(S, E, h, { fahrzeugGelesen: !!h.w.l.welt.fahrzeug }) }); neu(); if (E.fest) beide(lauf); };
    const schritt = (i) => { if (lauf !== A.lauf) return;
      try { welt = welt || weltMitNachweis(h.w.l.welt); basis = basis || basisRechnen(welt); S.push(startPruefen(h, welt, basis, E, tage[i])); }
      catch (e) { console.error(e); Object.assign(A, { laeuft: false, spalten: [], hinweis: "Das ließ sich nicht rechnen. Nichts wird angenommen." }); neu(); return; }
      if (i + 1 < tage.length) spaeter(() => schritt(i + 1)); else fertig(); };
    spaeter(() => schritt(0));
  }
  /** Les deux sens (AU-6.20), pour la date du client : A dans toutes les semaines lues, B à cette date. Un calcul par tour. */
  function beide(lauf) {
    const E = { ...A.eingabe, posten: { ...A.eingabe.posten } }, wunsch = E.fest, s0 = A.spalten.find((x) => x.iso === wunsch), hier = { h, welt, basis }; if (!s0) return;
    const je = new Map([[E.woche, hier]]);
    const woche = (nr) => { if (!je.has(nr)) { const x = holen({ stand: { ...quelle.stand, week: quelle.stand.weeks[nr] } }), wx = x.grund ? null : weltMitNachweis(x.w.l.welt); je.set(nr, { h: x, welt: wx, basis: null }); } return je.get(nr); };
    const termine = wochen(quelle.stand).flatMap((x) => { const W = woche(x.nr); return W.h.grund ? [] : starttage(W.h.w, { tage: E.tage, uhr: E.uhr, jetzt: quelle.jetzt }).map((iso) => ({ iso, woche: x.nr })); });
    const pruefe = (e, iso, nr = E.woche) => { const W = woche(nr); W.basis = W.basis || basisRechnen(W.welt); return startPruefen(W.h, W.welt, W.basis, e, iso); };
    A.wegeLaeuft = true; neu();
    const aus = (e) => { if (e) console.error(e); if (lauf === A.lauf) { Object.assign(A, { wegeLaeuft: false, wege: e ? { fehler: true } : A.wege }); neu(); } };
    Promise.resolve(vertragHolen(quelle.stand.weeks)).then((vertrag) => {
      if (lauf !== A.lauf) return;
      const g = beideWegeLauf({ E, wunsch, s0, termine, pruefe, vertrag });
      const schritt = () => { if (lauf !== A.lauf) return; try { const x = g.next(); if (x.value) A.wege = { ...x.value, vertragStand: !vertrag ? null : vertrag.gelesen ? "gelesen" : "nicht_gelesen" }; if (x.done) aus(null); else spaeter(schritt); } catch (e) { aus(e); } };
      spaeter(schritt);
    }, aus);
  }
  function tat([was, wert = ""]) {
    const E = A.eingabe; if (!E) return; if (was === "rechnen") { rechnen(); return; }
    const n = E.posten[wert] || 0;
    if (was === "woche") setzen(+wert); else if (was === "uhr") E.uhr = UHRZEITEN.find((u) => u.replace(/:/g, "") === wert) || E.uhr; else if (was === "mehr") E.posten = { ...E.posten, [wert]: Math.min(MAX_JE_FUNKTION, n + 1) }; else if (was === "weniger") E.posten = { ...E.posten, [wert]: Math.max(0, n - 1) };
    else if (was === "tage") E.tage = Math.min(MAX_TAGE, Math.max(1, +wert || 1)); else if (was === "fest") E.fest = wert || null; else if (was === "frist") E.frist = wert || null; else if (was === "fahrzeug" || was === "unterkunft") E[was] = !E[was]; else if (was === "art" || was === "los") E[was] = wert || null; else if (was === "prio") E.prio = Number(wert) || null; else return;
    const hatte = !!A.antwort; A.lauf += 1; Object.assign(A, { laeuft: false, spalten: [], antwort: null, hinweis: "", wege: null, wegeLaeuft: false }); if (hatte) rechnen(); else neu();   // un résultat affiché suit la saisie
  }
  return { sicht, tat, A };
}
