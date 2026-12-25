/* ---------- Mit der Stadt sprechen (T1, ZWILLING-SMART-1, 24.12.2026) ----------
   „Zeig mir, was morgen gefährlich ist.“ Josan antwortet im Fenster (josan-antwort.js), und die Stadt handelt von selbst:
   Sie geht zum Fall, und die Kette dessen, was daran hängt, leuchtet auf (dieselbe Ansicht wie „Folgen“). Das Fenster von Josan bleibt offen und rückt an den Rand (stil-zzd-sprechen.css), damit man die Stadt sieht.
   Die Antwort der App trägt dafür `zeig`: { fall }, { ausfall: { wie, name } } oder { haus } (App: planspielFassung/stadtSprechen/, Schalter zwilling:stadt_sprechen_1224).
   Ohne `zeig` (Schalter aus, oder die Person hat nicht „zeig mir“ gesagt) bleibt alles, wie es war. Nichts wird geschrieben. */
const SPRICH = (() => {
  let LETZT = null, NR = -1;
  /* Ein Fall: Jetzt, dieser Fall, seine Folgen. Wie act('fallId') und act('folgen'), nur bleibt das Fenster offen. */
  function fall(id) {
    if (!FALLE(id) || !faelle().some(f => f.id === id)) return false;
    S.modus = 0; S.merk = null; if (fallSetzen(id, null) === false) return false; kopf(); act('folgen'); return true;
  }
  /* Ein Haus: Die Karte fliegt hin; das Haus selbst öffnet der Knopf der Antwort. */
  function haus(h) { if (!HAUS[h]) return false; const o = ort(h); if (!o || o.x == null) return false; S.folgen = 0; flug(o, Math.max(S.zoom || 1, 2)); return true; }
  /* „Was wäre, wenn Ali fehlt?“: Die Annahme wird in der Simulation gesetzt und gespielt, in der Ansicht „Was wäre wenn?“ (was-waere.js, wie ihr Knopf „fällt aus“).
     Die Tafel „Was wäre wenn?“ tritt an die Stelle von Josans Fenster: Sie zeigt Vorher und Nachher aus derselben Rechnung.
     Nur eine Annahme dieser Seite: Am Plan ändert sich nichts. Unbekannter Name, oder die Person steht diese Woche nicht im Plan: Die Stadt bleibt, wo sie ist. */
  function ausfall(a) {
    const K = ZUSATZ.kern, name = String(a.name || ''); if (!K || K.ohne || !K.welt || !name) return false;
    const i = a.wie === 'fahrzeug' ? (K.f || []).find(x => FZN(x) === name) : (K.p || []).find(x => x >= 0 && MA[x] && MA[x].n === name); if (i == null) return false;
    if (a.wie !== 'fahrzeug' && MA.filter(m => m.n === name).length > 1) return false;   /* zwei Personen mit demselben Namen: nicht raten */
    act(`faelltAus:${a.wie === 'fahrzeug' ? 'fz' : 'ma'}:${i}`); return true;
  }
  const zeig = z => { try { return !!z && (z.fall ? fall(String(z.fall)) : z.ausfall ? ausfall(z.ausfall) : Number.isInteger(z.motor) && MOTOR[z.motor] ? (S.haus = '', act('motor:' + z.motor), true) : z.haus ? haus(String(z.haus)) : false); } catch (e) { console.warn('[planspiel] Mit der Stadt sprechen: ' + (e && e.message)); return false; } };
  /* Nach josan-antwort.js (steht in reihenfolge.txt davor): Die Antwort steht im Fenster, jetzt geht die Stadt hin. Jede Antwort nur einmal (ihre Nummer). */
  addEventListener('message', e => {
    const d = e.data; if (parent === window || e.source !== parent || e.origin !== location.origin || !d || d.von !== 'josan-app' || d.art !== 'josan-hier-stand' || d.stand !== 'antwort') return;
    const st = typeof JOSANHIER !== 'undefined' ? JOSANHIER.stand : null, a = st && st.stand === 'da' ? st.a : null; if (!a || !a.zeig || d.nr === NR) return;
    NR = d.nr; LETZT = a; const tun = () => { if (zeig(a.zeig) && $('fenster').open) $('fenster').classList.add('josanrand'); }; if (window.FERTIG) tun(); else setTimeout(tun, 400);
  });
  /* „Zeig mir …“ im Assistenten der App gesagt: Die App öffnet die Stadt mit dem Ziel { fall, zeig: true }. josan.js (steht davor) wählt den Fall; hier leuchtet dazu die Kette dessen, was daran hängt. Ohne `zeig`: wie bisher. */
  addEventListener('ps-app', e => { const d = e.detail, z = d && d.art === 'josan-ziel' && d.ziel; if (!z || z.zeig !== true || typeof z.fall !== 'string') return; setTimeout(() => fall(z.fall), window.FERTIG ? 0 : 450); });
  /* „Das brennt“ steht an der Tafel, und die Person öffnet Wily: Er beginnt mit dem ersten Fall dieser Liste, nicht mit dem zuletzt gewählten (in Produktion gesehen, 24.12.: Wily sprach zuerst von wartenden Zusagen, die Tafel von einer Baustelle ohne Leute).
     Derselbe Schnitt wie ueberblick.js#faelleT: der gewählte Bereich, die eigenen Fälle zuerst, dann UEBER.ordne. Seine Knöpfe („Zeig es mir“) meinen denselben Fall. Ist ein Fall offen, spricht er weiter von diesem. */
  const erster = () => { const p = S.profil, l = faelle(), w = S.uebw && l.some(f => f.werc === S.uebw) ? l.filter(f => f.werc === S.uebw) : l, m = KLAR.leitung(p) ? [] : w.filter(f => f.werc === p), q = UEBER.ordne(m.length ? m : w)[0]; return q ? q.f : null; };
  const act0 = act; act = (s, ...x) => { if (s === 'josan' && UEBER.offen()) { const f = erster(); if (f) { S.fall = f.id; S.t = f.j * DAU + .02; } } return act0(s, ...x); };
  /* „Mach das“ im Fenster von Wily, getippt oder gesprochen: Hat seine Antwort einen Vorschlag („Ja, …“), geht dieser Auftrag in den Assistenten der App. Dort steht er im Feld, und die Karte „Ja“ fragt, bevor etwas geschrieben wird.
     Dieselben Worte wie in der App (assistent/unterwegs.js#JA). „Nein“ schließt das Fenster. Ohne Vorschlag: wie bisher. */
  const JA = /^(?:ja|jawohl|jep|ja bitte|ja gerne?|gerne?|ok|okay|(?:(?:ja|ok|okay) )?mach(?: das| es)?(?: bitte)?|genau|passt|ja ausführen|einverstanden)$/iu, NEIN = /^(?:nein|nein danke|nee|nö|lass(?: es)?|nicht nötig|abbrechen|stopp)$/iu;
  if (typeof JOSANHIER !== 'undefined') { const nimm0 = JOSANHIER.nimm; JOSANHIER.nimm = (text, ...x) => {
    const st = JOSANHIER.stand, v = $('fenster').open && st && st.stand === 'da' && st.a && (st.a.fragen || [])[0], o = v && /^Ja\b/.test(v.text) && !st.a.fragen.some(q => q.haupt) /* Wily führt es hier selbst aus (S2): Ja und Nein gehen an ihn, die Stadt bleibt */ ? v.frage : '', k = String(text || '').replace(/\s*,\s*/g, ' ').replace(/\s+/g, ' ').trim().replace(/[.!]+$/, '');
    if (o && (JA.test(k) || k === o)) { JOSAN.app(o); return true; } if (o && NEIN.test(k)) { zuF(); return true; }
    return nimm0(text, ...x);
  }; }
  return { zeig, erster, get letzt() { return LETZT; } };
})();
window.SPRICH = SPRICH;   /* für die Prüfung von außen */
