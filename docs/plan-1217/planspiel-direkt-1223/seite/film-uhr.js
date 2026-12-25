/* ---------- Zeitfilm, die Uhr (JUMEAU-1, 25.12.2026 ; ZEITFILM-1225.md ; Schalter zwilling:zeitfilm_1225: die App schickt ZUSATZ.zeitfilm1225 === true) ----------
   Die Welt ist eine Funktion der Zeit: WELT(t) sagt für jede Minute t, wo jede Person und jedes Fahrzeug ist. Nichts hängt vom Bild davor ab.
   FILM.t() Minuten seit 1970 (wie ZUSATZ.kern.jetzt), stufenlos ; FILM.tempo 1 = Echtzeit ; FILM.folgt: Der Film läuft mit der Uhr von jetzt.
   Der Rückblick (« Letzte 5 Stunden ») hat eine eigene Uhr: K = [[Minute, Sekunde], …], dazwischen gerade. So laufen leere Stunden schnell und echte Gesten in Ruhe ; FILM.sek(t) sagt, bei welcher Sekunde der Film dort ist.
   Kein Fenster, kein Haus, keine neue Lesung hält die Uhr an. Nur der Knopf „Pause“ und ein verdecktes Fenster. */
const FILM = (() => {
  const an = typeof ZUSATZ !== 'undefined' && !!ZUSATZ && ZUSATZ.zeitfilm1225 === true && typeof Element.prototype.animate === 'function'; if (an) document.documentElement.classList.add('film');
  const L = document.timeline, uhr = () => (L && L.currentTime != null ? +L.currentTime : performance.now()), jetzt = () => Date.now() / 60000, hoerer = [];
  const lin = (K, x, a, b) => { let i = 1; while (i < K.length - 1 && K[i][a] < x) i++; const u = K[i - 1], v = K[i]; return u[b] + (x - u[a]) * (v[b] - u[b]) / ((v[a] - u[a]) || 1); }; let K = null, s0 = 0;
  const nun = () => (lauf ? s0 + (uhr() - p0) / 1000 : s0), glied = () => { if (!K) return -1; const s = nun(); let i = 1; while (i < K.length - 1 && K[i][1] <= s) i++; return i; };
  let P = [], X = new Map(), t0 = jetzt(), p0 = uhr(), tempo = 1, lauf = true, folgt = true;
  const t = () => (K ? (lauf ? lin(K, Math.min(nun(), K[K.length - 1][1]), 1, 0) : t0) : lauf ? t0 + (uhr() - p0) / 60000 * tempo : t0), melden = () => hoerer.forEach(f => f());
  /** neu ansetzen: gleiche Zeit, andere Gangart (oder andere Zeit) */
  function setzen(wo, o = {}) { if (K && (o.tempo != null || o.folgt || wo < K[0][0] - .01 || wo > K[K.length - 1][0] + .01)) K = null; t0 = wo; p0 = uhr(); if (o.tempo != null) tempo = o.tempo; if (o.lauf != null) lauf = o.lauf; folgt = !!o.folgt; if (G()) { t0 = Math.max(P0, Math.min(P1, t0)); } if (K) s0 = lin(K, t0, 0, 1); melden(); }
  /** Rückblick: die Uhr k, ab Minute wo oder ab Sekunde s */
  function rueck(k, o = {}) { K = k; const e = K[K.length - 1]; s0 = o.s != null ? Math.max(0, Math.min(e[1], o.s)) : o.wo != null ? lin(K, Math.max(K[0][0], Math.min(e[0], o.wo)), 0, 1) : 0; t0 = lin(K, s0, 1, 0); p0 = uhr(); lauf = o.lauf !== false; folgt = false; melden(); }
  /** Der Verlauf reicht weiter zurück als der Wochenplan: So weit reicht auch der Film */
  const abAuch = m => { AB = m; if (m < P0) P0 = m; }; let AB = Infinity;
  let P0 = 0, P1 = 0; const G = () => P1 > P0;
  function pisten(l) { P = l; X = new Map(l.map(p => [p.id, p])); P0 = Math.min(AB, ...l.map(p => p.s.length ? p.s[0].de : Infinity)); P1 = Math.max(...l.map(p => p.s.length ? p.s[p.s.length - 1].bis : -Infinity)); }
  /** das Stück einer Piste zur Minute t (halb offen: der Beginn gehört dazu) */
  function stueck(p, w) { const s = p.s; let a = 0, b = s.length - 1; if (b < 0 || w < s[0].de) return null; while (a < b) { const m = (a + b + 1) >> 1; if (s[m].de <= w) a = m; else b = m - 1; } return s[a]; }
  const welt = w => new Map(P.map(p => { const s = stueck(p, w); return [p.id, s ? { s, q: Math.max(0, Math.min(1, (w - s.de) / ((s.bis - s.de) || 1))) } : null]; }));
  return { an, t, jetzt, welt, stueck, pisten, abAuch, setzen, uhr, piste: id => X.get(id) || null, get alle() { return P; }, get von() { return P0; }, get bis() { return P1; }, get tempo() { if (!K) return tempo; const i = glied(); return Math.max(1, (K[i][0] - K[i - 1][0]) * 60 / ((K[i][1] - K[i - 1][1]) || 1)); }, get lauf() { return lauf; }, get folgt() { return folgt; }, get anker() { if (!K || !lauf) return [t0, p0]; const i = glied(); return [K[i - 1][0], p0 + (K[i - 1][1] - s0) * 1000]; }, rueck, glied, sek: w => (K ? lin(K, w, 0, 1) : w * 60 / tempo), get gang() { return K ? 'rueck' : tempo; }, get plan() { return K && { K, s0, p0 }; }, get sekunde() { return nun(); }, get fertig() { return !!K && lauf && nun() >= K[K.length - 1][1]; }, hoeren: f => hoerer.push(f),
    live: () => setzen(jetzt(), { tempo: 1, lauf: true, folgt: true }), halt: () => setzen(t(), { lauf: false }), los: () => setzen(t(), { lauf: true, folgt: folgt }) };
})();
const WELT = FILM.welt; window.FILM = FILM; window.WELT = WELT;
