/* ---------- Zeitfilm, die Uhr (JUMEAU-1, 25.12.2026 ; ZEITFILM-1225.md ; Schalter zwilling:zeitfilm_1225: die App schickt ZUSATZ.zeitfilm1225 === true) ----------
   Die Welt ist eine Funktion der Zeit: WELT(t) sagt für jede Minute t, wo jede Person und jedes Fahrzeug ist. Nichts hängt vom Bild davor ab.
   FILM.t() Minuten seit 1970 (wie ZUSATZ.kern.jetzt), stufenlos ; FILM.tempo 1 = Echtzeit ; FILM.folgt: Der Film läuft mit der Uhr von jetzt.
   Kein Fenster, kein Haus, keine neue Lesung hält die Uhr an. Nur der Knopf „Pause“ und ein verdecktes Fenster. */
const FILM = (() => {
  const an = typeof ZUSATZ !== 'undefined' && !!ZUSATZ && ZUSATZ.zeitfilm1225 === true && typeof Element.prototype.animate === 'function'; if (an) document.documentElement.classList.add('film');
  const L = document.timeline, uhr = () => (L && L.currentTime != null ? +L.currentTime : performance.now()), jetzt = () => Date.now() / 60000, hoerer = [];
  let P = [], X = new Map(), t0 = jetzt(), p0 = uhr(), tempo = 1, lauf = true, folgt = true;
  const t = () => (lauf ? t0 + (uhr() - p0) / 60000 * tempo : t0), melden = () => hoerer.forEach(f => f());
  /** neu ansetzen: gleiche Zeit, andere Gangart (oder andere Zeit) */
  function setzen(wo, o = {}) { t0 = wo; p0 = uhr(); if (o.tempo != null) tempo = o.tempo; if (o.lauf != null) lauf = o.lauf; folgt = !!o.folgt; if (G()) { t0 = Math.max(P0, Math.min(P1, t0)); } melden(); }
  /** Der Verlauf reicht weiter zurück als der Wochenplan: So weit reicht auch der Film */
  const abAuch = m => { AB = m; if (m < P0) P0 = m; }; let AB = Infinity;
  let P0 = 0, P1 = 0; const G = () => P1 > P0;
  function pisten(l) { P = l; X = new Map(l.map(p => [p.id, p])); P0 = Math.min(AB, ...l.map(p => p.s.length ? p.s[0].de : Infinity)); P1 = Math.max(...l.map(p => p.s.length ? p.s[p.s.length - 1].bis : -Infinity)); }
  /** das Stück einer Piste zur Minute t (halb offen: der Beginn gehört dazu) */
  function stueck(p, w) { const s = p.s; let a = 0, b = s.length - 1; if (b < 0 || w < s[0].de) return null; while (a < b) { const m = (a + b + 1) >> 1; if (s[m].de <= w) a = m; else b = m - 1; } return s[a]; }
  const welt = w => new Map(P.map(p => { const s = stueck(p, w); return [p.id, s ? { s, q: Math.max(0, Math.min(1, (w - s.de) / ((s.bis - s.de) || 1))) } : null]; }));
  return { an, t, jetzt, welt, stueck, pisten, abAuch, setzen, uhr, piste: id => X.get(id) || null, get alle() { return P; }, get von() { return P0; }, get bis() { return P1; }, get tempo() { return tempo; }, get lauf() { return lauf; }, get folgt() { return folgt; }, get anker() { return [t0, p0]; }, hoeren: f => hoerer.push(f),
    live: () => setzen(jetzt(), { tempo: 1, lauf: true, folgt: true }), halt: () => setzen(t(), { lauf: false }), los: () => setzen(t(), { lauf: true, folgt: folgt }) };
})();
const WELT = FILM.welt; window.FILM = FILM; window.WELT = WELT;
