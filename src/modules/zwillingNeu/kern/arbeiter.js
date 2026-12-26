// ZWILLING NEU — le côté de l'écran : ouvrir le Worker, lui prêter la session (sans le jeton de renouvellement), les clés et ce que l'app sait déjà, recevoir FAELLE et DRAN.
// Même visage que dauerlaufNeu : lauf({ fertig, stueck }) → { start, geaendert, halt }. `bereit` : ses tables, ou null s'il ne démarre pas (alors le moteur tourne ici).
import { ohneErneuern } from "../../planspielFassung/direkt/arbeiter/zugang.js"; import { stillZeugnis } from "../../../lib/frische.js";

/** Au plus ce temps pour démarrer ; ensuite, le fil de l'écran. */
export const ANLAUF_MS = 15000;
const fabrik = () => new Worker(new URL("../../planspielFassung/direkt/arbeiter/motor.worker.js", import.meta.url), { type: "module" });

export function arbeiterNeu({ profil, sitzung, aufSitzung = () => () => {}, karte = () => ({}), akteur = () => null, leihe = () => null, vorrat = () => null, rechte = () => null, gelesen = () => null, huelle = null, nur = "liste", neu = fabrik }) {   // nur : was der Worker rechnet (motor.worker.js) ; « josan » = Wilys Lesung der Stadt (josan/lesungHinten.js)
  let W = null, ab = null, frist = null, karteText = "", hoerer = null, tabellen = null, da = null, sagen, neben = new Set();
  const bereit = new Promise((ok) => { sagen = ok; });
  const schick = (x) => { if (W) W.postMessage(x); }, geliehen = () => { try { return leihe(); } catch (e) { console.error(e); return null; } };
  // was die Seite eben gelesen hat (oeffnungsFenster.js) : er liest es nicht noch einmal
  const eben = () => { try { return vorrat() || null; } catch (e) { console.error(e); return null; } };
  // und alles, was sie seit dem Öffnen kennt, mit seiner Version (supabase.js#gelesenLeihen) : er fragt nur noch, ob es sich geändert hat
  const schonGelesen = () => { try { return gelesen() || null; } catch (e) { console.error(e); return null; } };
  // SRV2 : die Rechte-Tabelle der Seite ; beim ersten « los » nur, wenn sie sich seit dem Start geändert hat. Danach hört der Worker selbst und liest neu : nie mehr verleihen, sie könnte älter sein als seine
  let attestiert = false, verliehen = null, hoertSelbst = false; const rechteNeu = () => { let r = null; try { r = rechte() || null; } catch (e) { console.error(e); } if (!r || r.zeilen === verliehen) return null; verliehen = r.zeilen; return r; };
  const karteNeu = () => { const k = karte() || {}, t = JSON.stringify(k); if (t === karteText) return null; karteText = t; return k; };
  const weg = () => { clearTimeout(frist); if (ab) ab(); ab = null; hoerer = null; if (W) { W.onmessage = W.onerror = W.onmessageerror = null; W.terminate(); W = null; } sagen(null); };
  const nein = (grund) => { if (da) { console.error(`[zwilling-neu] Worker: ${grund}`); return; } console.warn(`[zwilling-neu] Worker geht nicht, gerechnet wird in der Seite: ${String(grund).slice(0, 300)}`); weg(); };
  const auffrischen = () => { const k = karteNeu(); if (k) schick({ art: "karte", karte: k }); const l = geliehen(); if (l) schick({ art: "geliehen", geliehen: l }); const z = stillZeugnis(); if (z || attestiert) schick({ art: "still", zeugnis: z }); attestiert = !!z; };
  const hoeren = (e) => {
    const d = e.data || {};
    if (d.art === "tabellen") { tabellen = d.t; return; }
    if (d.art === "bereit") { clearTimeout(frist); da = true; sagen(tabellen || []); return; }
    if (d.art === "geht_nicht") { nein(d.grund); return; }
    if (d.art === "frage") { const w = W; Promise.resolve().then(() => (d.was === "sitzung" ? sitzung() : null)).then(ohneErneuern).catch(() => null).then((wert) => { if (W && W === w) schick({ art: "antwort", id: d.id, wert }); }); return; }
    if (d.art === "stueck") { if (hoerer && hoerer.stueck) hoerer.stueck({ werte: { AS: { appStand: () => d.stand } }, woche: d.woche || null, gelesen: d.gelesen }); return; }
    if (d.art === "fertig" && hoerer) hoerer.fertig({ K: { jetzt: d.jetzt, werte: new Map([["FAELLE", d.FAELLE], ["DRAN", d.DRAN]]) }, nichtGelesen: d.nichtGelesen });
    if (d.nr != null && String(d.art).startsWith("gruppe_")) for (const f of [...neben]) f(d);
  };
  (async () => {
    try { W = neu(); } catch (e) { nein((e && e.message) || e); return; }
    W.onmessage = hoeren; W.onmessageerror = () => nein("Nachricht nicht lesbar"); W.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); nein((e && e.message) || "Datei nicht geladen"); };
    frist = setTimeout(() => nein("keine Antwort"), ANLAUF_MS);
    let s = null; try { s = await sitzung(); } catch { /* il redemande lui-même */ }
    if (!W) return;
    const g = geliehen(), r = g ? rechteNeu() : null;
    schick({ art: "start", nur, profil, sitzung: ohneErneuern(s), karte: karteNeu() || {}, akteur: akteur(), geliehen: r ? { ...g, rechte: r } : g, vorrat: eben(), gelesen: schonGelesen(), huelle });
    ab = aufSitzung((n) => schick({ art: "sitzung", sitzung: ohneErneuern(n) }));
  })();
  return { bereit, weg, /** le même Worker pour un calcul de plus (entscheidung/arbeiter.js) : ses messages portent un numéro à eux. */ nebenan: { schicken(x) { auffrischen(); schick(x); }, hoeren(f) { neben.add(f); return () => neben.delete(f); } },
    lauf({ fertig, stueck = null }) { hoerer = { fertig, stueck }; return { async start(schon = false) { auffrischen(); const r = hoertSelbst ? null : rechteNeu(); hoertSelbst = true; schick({ art: "los", schon, vorrat: eben(), ...(r ? { rechte: r } : {}) }); }, geaendert(t) { auffrischen(); schick({ art: "geaendert", tabellen: [...t] }); }, halt: weg }; } };
}
