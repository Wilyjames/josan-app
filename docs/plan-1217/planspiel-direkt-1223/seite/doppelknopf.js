/* Zwei Knöpfe mit demselben Wort untereinander (LOTS-VILLE, 26.12.2026): „Bestellung eintragen“ stand voll und noch einmal blass darunter. Es bleibt der, der es gleich tut ; der andere öffnete nur den Bildschirm der App.
   Ist die Lösung getan oder nicht da, steht der andere wieder da. */
{ const t = document.getElementById('tafelR'), wort = b => b.textContent.replace(/\s+/g, ' ').trim();
  const sehen = () => { const ja = new Set([...t.querySelectorAll('.loes:not([hidden]) .loes-ja')].map(wort)); for (const b of t.querySelectorAll('.tun button')) { const weg = ja.has(wort(b)) && !b.closest('.loes'); if (weg !== (b.dataset.doppelt === '1')) { if (weg) { b.dataset.doppelt = '1'; b.style.display = 'none'; } else { delete b.dataset.doppelt; b.style.display = ''; } } } };
  if (t) new MutationObserver(sehen).observe(t, { childList: true, subtree: true }); }
