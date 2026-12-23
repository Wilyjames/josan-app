/* ---------- Erst lesen, wenn jemand es ansieht (K7, 23.12., Zeilen 131, 133, 149 der Liste des Chefs) ----------
   Beim Öffnen liest die App nur die letzten zwei Wochen des Verlaufs und rechnet keine Wirkung einer Einstellung: Beides kostete bei jedem Öffnen über 150 Anfragen.
   RE.vs (ms) : bis zu diesem Tag zurück ist der Verlauf gelesen ; fehlt es, ist er ganz da. RE.ei.o = 1 : Die Wirkungen sind noch nicht gerechnet.
   Die Seite bittet mit { art:'lesen', verlaufAb } oder { art:'lesen', wirkung: 1 } (app: src/modules/planspielFassung/direkt/nachfrage.js). S.vab: worum sie gebeten hat ; geht beim Tausch der Seite mit. */
const NACHLESEN = (() => {
  const ISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }), seit = () => (RE.vs ? ISO.format(RE.vs) : ''), kurz = t => t.slice(8, 10) + '.' + t.slice(5, 7) + '.';
  const app = d => { try { if (typeof BUEHNE !== 'undefined' && BUEHNE) { BUEHNE.anApp({ art: 'lesen', ...d }); return true; } } catch (e) { /* ohne App ist nichts zu holen */ } return false; }, montag = t => KERN.plusTage(t, -((new Date(t + 'T12:00:00Z').getUTCDay() + 6) % 7));
  /** Dieser Tag ist noch nicht gelesen */
  const fehlt = t => !!RE.vs && t < seit(), kommt = t => fehlt(t) && !!S.vab && t >= S.vab;
  /** Von dieser Woche an lesen, einmal ; ein Tipp darf wieder bitten (hart) */
  function ab(t, hart) { if (!fehlt(t)) return false; const m = montag(t); if (!hart && S.vab && S.vab <= m) return true; if (!S.vab || m < S.vab) S.vab = m; return app({ verlaufAb: S.vab }); }
  /** Der Tag, um den jemand gebeten hat, ist da: ihn zeigen ; steht an ihm nichts, den letzten davor */
  function hin() { const z = S.vziel; if (!z || fehlt(z)) return; S.vziel = ''; if (S.verl || !NE) return; const l = TAGWAHL.plan().iso; let i = l.length - 1; while (i > 0 && l[i] > z) i--; S.tag = i; S.vf = VERLAUFK.erste(i); S.kalM = z.slice(0, 7); }
  let gebeten = false;
  return { seit, kurz, fehlt, kommt, ab, hin, wort: t => (kommt(t) ? 'wird gelesen' : 'noch nicht gelesen'), wirkung() { if (!RE.ei || !RE.ei.o || gebeten) return; gebeten = app({ wirkung: 1 }); } };
})();
BEW.push(() => Object.assign(ACT, { vlesen: (n, v, w, s) => { const t = s.slice(7); if (!NACHLESEN.fehlt(t)) return; S.vziel = t; const ok = NACHLESEN.ab(t, true); toast(ok ? 'Der Verlauf ab ' + NACHLESEN.kurz(S.vab) + ' wird gelesen.' : 'Der Verlauf davor ist hier nicht gelesen.', null, ok ? undefined : 'w'); tafelR(); } }));
window.NACHLESEN = NACHLESEN;
