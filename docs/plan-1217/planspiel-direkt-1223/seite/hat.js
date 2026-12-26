/* ---------- HAT (LOTS-VILLE, 26.12.2026): was in der Stadt gerade da ist, steht als data-hat an body, #rahmen und #szene ----------
   Vorher fragte das der Stil selbst: body:has(#alarmb), #rahmen:has(#modi [data-do="modus:0"].an) … Damit rechnete der Browser bei JEDER Änderung irgendwo in der Seite, auch beim Text der Filmuhr,
   die Stile aller 1.000 bis 2.000 Elemente neu: am Telefon 40 bis 90 ms, beim Öffnen eines Hauses sechsmal hintereinander. Deshalb: nie wieder :has() an body, html, #rahmen, #szene oder header (abnahme/test-93).
   Im Stil: #rahmen:is([data-hat~=m0],#modi [data-do="modus:0"].an) ; der zweite Teil trifft nie, er hält nur das Gewicht der alten Regel.
   m0 m1 m2: die gewählte Ansicht · wandel: „Jetzt | Danach“ ist da · blase: das Wort zum Motor steht offen · ebenen: die Ebenen sind offen · aus: Verbindung unterbrochen · alarm: das Unfallband · teamw: die Linien des Teams · teamweg: ein Team fährt */
function hatStand() {
  const da = i => { const e = document.getElementById(i); return !!e && !e.hidden; }, an = n => !!document.querySelector(`#modi [data-do="modus:${n}"].an`), setz = (e, o) => { if (!e) return; const w = Object.keys(o).filter(k => o[k]).join(' '); if ((e.dataset.hat || '') !== w) e.dataset.hat = w; }, z = document.getElementById('zband'), aus = !!z && z.classList.contains('d-aus');
  setz(document.body, { aus, alarm: !!document.getElementById('alarmb') }); setz(document.querySelector('header'), { aus });
  setz(document.getElementById('rahmen'), { m0: an(0), m1: an(1), m2: an(2), wandel: da('wandel'), blase: da('mvblase'), ebenen: da('ebenen') });
  setz(document.getElementById('szene'), { teamw: !!document.getElementById('teamw'), teamweg: !!document.querySelector('#szene .ff[data-id^="team:"]>[data-z=unterwegs]') });
}
{   /* gleich, nicht über BEW: diese Datei kommt nach teile/d4-eingabe.js, BEW ist dann schon gelaufen (JUMEAU-3, 26.12.2026) */
  /* sofort, bevor jemand misst: nach dem Kopf und vor den Schildern ; und der Beobachter für alles, was ein einzelner Knopf ändert */
  { const alt = kopf; kopf = function (...x) { const o = alt(...x); hatStand(); return o; }; } { const alt = lage; lage = function (...x) { hatStand(); return alt(...x); }; } if (typeof zband === 'function') { const alt = zband; zband = function (...x) { const o = alt(...x); hatStand(); return o; }; }
  const M = new MutationObserver(hatStand), auf = (i, o) => { const e = document.getElementById(i); if (e) M.observe(e, o); };
  auf('modi', { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); auf('zband', { attributes: true, attributeFilter: ['class'] }); for (const i of ['wandel', 'mvblase', 'ebenen']) auf(i, { attributes: true, attributeFilter: ['hidden'] }); auf('szene', { childList: true }); auf('welt2', { childList: true }); hatStand();
}
