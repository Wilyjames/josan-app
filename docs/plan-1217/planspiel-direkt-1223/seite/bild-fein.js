/* ---------- Telefon: zuerst die Bilder in Schirmgröße, dann die scharfen (25.12.2026) ----------
   stadt.html nennt je Bild zwei Dateien (direkt-bauen.py): 1300 Punkte reichen für die ganze Stadt auf einem Telefon und sind nach einem Drittel der Zeit da. Steht die Stadt, holt die Seite die großen für den Zoom und tauscht sie erst, wenn sie fertig entpackt sind. */
{
  const l = [...document.querySelectorAll('#welt>img[srcset]')].filter(e => e.currentSrc && e.currentSrc !== e.src), vorn = () => !window.frameElement || window.frameElement.className === '';
  const fein = e => { const i = new Image(); i.src = e.src; const da = () => { e.removeAttribute('srcset'); e.removeAttribute('sizes'); }; (i.decode ? i.decode() : new Promise((j, n) => { i.onload = j; i.onerror = n; })).then(da, () => { /* ohne Netz bleibt das kleine Bild stehen */ }); };
  const warte = () => (vorn() ? setTimeout(() => l.forEach(fein), 1200) : setTimeout(warte, 400)); if (l.length) setTimeout(warte, 0);
}
