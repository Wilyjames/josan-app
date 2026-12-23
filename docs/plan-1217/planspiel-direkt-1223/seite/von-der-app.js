/* ---------- VON EINEM BILDSCHIRM DER APP HIERHER (Recette 9.2) ----------
   „Im Leitwerk zeigen“ auf einem Bildschirm der App merkt sich seinen Namen (App: planspielFassung/host/zielMerken.js). Die Stadt öffnet dann das Haus dieses Moduls, einmal.
   Wer schon weiß, wo er war (gesten.js, zurueck), bleibt dort. Ein Bildschirm ohne eigenes Haus sagt es ; geraten wird nichts. */
const VONAPP = (() => {
  const ORT = 'josan-planspiel-ziel', FRIST = 3e5;
  const HAUSZU = { plan: 'mod.einsatzsteuerung', unbest: 'mod.bestaetigung', bestaetigungen: 'mod.bestaetigung', wa: 'mod.bestaetigung', abwesenheiten: 'mod.abwesenheit', urlaubverw: 'mod.abwesenheit', antr: 'mod.antraege', msgs: 'mod.dispoteam', koord: 'mod.koordination', todos: 'mod.aufgaben', todosall: 'mod.aufgaben', fuel: 'mod.kraftstoff', lohnauto: 'mod.lohn', lohnmonat: 'mod.lohn', loehne: 'mod.lohn', finanzen: 'mod.wirtschaft', rentab: 'mod.wirtschaft', statzuord: 'mod.zuordnung', statkosten: 'mod.kosten', matverfolgung: 'mod.material', stamm: 'mod.stammdaten', dokumente: 'verwaltung', schulungen: 'verwaltung', psakleidung: 'verwaltung', medizinisch: 'verwaltung', auditmappe: 'mod.audit', abweichungen: 'qm', qmcockpit: 'qm', konto: 'mod.rechte_konto', tagesberichte_team: 'mod.tagesbericht', tagesbericht_stand: 'mod.tagesbericht' };
  const GANZ = new Set(['cockpit', 'gfcockpit', 'lage', 'ziele', 'entscheidungen', 'mein_zwilling', 'ueberwachung']);   /* diese Bildschirme meinen den ganzen Betrieb: die ganze Stadt */
  const haus = v => { const h = HAUSZU[v] || (/^fz/.test(v) ? 'mod.fuhrpark' : 'mod.' + v); return HAUS[h] ? h : ''; };
  function nimm() {
    let q = null; try { q = JSON.parse(sessionStorage.getItem(ORT) || 'null'); if (q) sessionStorage.removeItem(ORT); } catch (e) { q = null; }
    if (!q || !q.id || !(Date.now() - q.am < FRIST)) return false; const v = String(q.id).replace(/^mod\./, ''), h = haus(v);
    if (h) { oeffnen(h); return true; } if (!GANZ.has(v)) toast('Dieser Bildschirm hat in der Stadt noch kein eigenes Haus.'); return false;
  }
  return { nimm, haus, alle: HAUSZU };
})();
window.VONAPP = VONAPP;
