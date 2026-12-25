/* ---------- Vollbild ----------
   Ein echtes Vollbild: Der Browser gibt den ganzen Bildschirm frei, die Stadt liegt unter allem, Kopf und Leisten schweben darüber.
   Kann oder darf der Browser das nicht (iPhone, eingebettete Seite), füllt die Stadt wenigstens das ganze Fenster.
   S.voll = 1: an ; S.tafel = 1: Die Tafel rechts („Details“) ist aufgeklappt. In einem Gebäude, bei Einstellungen, in der Tour und in der Bezugsminute klappt sie von selbst auf: Dort steht, was du siehst. */
ART.tafel = 'M4 5H20V19H4ZM14.5 5V19'; ART.klein = 'M9 4V9H4M15 4V9H20M9 20V15H4M15 20V15H20';
const VOLL = {
  war: false,
  still: 0,   /* 1: Gleich zeichnet malen() alles, das Blatt am Telefon (blatt.js) merkt nur vor (2). So entsteht je Handgriff alles einmal. */
  echt: () => !!(document.fullscreenElement || document.webkitFullscreenElement),
  muss: () => !!(S.haus || S.einst || S.auto || S.tour || S.bezug),
  offen: () => !!(S.voll && (S.tafel || VOLL.muss())),
  an() { const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (!f || VOLL.echt()) return; try { const p = f.call(d, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } catch (e) { /* bleibt beim ganzen Fenster */ } },
  aus() { const f = document.exitFullscreen || document.webkitExitFullscreen; if (!f || !VOLL.echt()) return; try { const p = f.call(document); if (p && p.catch) p.catch(() => {}); } catch (e) { /* schon draußen */ } },
  setzen(n) { S.voll = n ? 1 : 0; S.tafel = S.voll && innerHeight > 520 && innerWidth > 950 ? 1 : 0;   /* die Tafel sagt, worum es geht: Im Vollbild steht sie gleich mit da, „Details“ klappt sie zu. Am Telefon und Tablet gehört das Vollbild der Stadt (Chef, 25.12.): Dort klappt „Details“ sie auf */ if (S.voll) VOLL.an(); else VOLL.aus(); VOLL.stand(); VOLL.still = 1; try { kopf(); } finally { VOLL.still = 0; } S.zoom = 1; S.px = S.py = 0; malen({ alles: true }); },
  /* Rahmen an den Zustand anpassen ; true = der Platz für die Stadt ist ein anderer, die Karte muss neu liegen */
  stand() { const k = $('rahmen').classList, v = !!S.voll, t = VOLL.offen(); if (k.contains('voll') === v && k.contains('tafel') === t) return false; k.toggle('voll', v); k.toggle('tafel', t); werkzeug(); return true; },
};
/* Der Browser verlässt das Vollbild auch von selbst (Escape, Taste F11, Wischgeste): Die Seite geht mit. */
['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, () => { if (VOLL.echt()) { VOLL.war = true; return; } const mit = VOLL.war && S.voll; VOLL.war = false; if (mit) VOLL.setzen(0); }));
/* Die Leiste über der Karte. Im Vollbild steht statt „Vollbild“ der Knopf für die Tafel ; „Vollbild beenden“ steht oben im Kopf, überall sichtbar. */
function werkzeug() {
  const v = !!S.voll, t = VOLL.offen(), k = (d, i, n, x = '') => `<button data-do="${d}" title="${n}" aria-label="${n}"${x}>${ico(i)}</button>`;
  $('werkzeug').innerHTML = k('minus', 'minus', 'Kleiner', ' class="zoomk"') + k('plus', 'plus', 'Größer', ' class="zoomk"') + k('mitte', 'focus', 'Ganze Stadt') + '<i></i>' + k('suche', 'search', 'Alles finden') + k('glocke', 'bell', 'Mitteilungen', ' class="nurbreit"') + k('ebenen', 'layers', 'Ebenen') + '<i></i>'
    + (v ? `<button class="wt${t ? ' an' : ''}" data-do="tafel" aria-pressed="${t}" title="Details zum Fall ${t ? 'schließen' : 'öffnen'}">${ico('tafel')}<span>Details</span></button>` : `<button class="wt" data-do="voll" title="Vollbild (Taste F)">${ico('expand')}<span>Vollbild</span></button>`);
}
