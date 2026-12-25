/* ---------- Der Knopf unter dem Finger bleibt stehen (LOTS-VILLE, 25.12.2026) ----------
   Kommt eine Antwort der App, zeichnet sich die Tafel neu. Liegt gerade ein Finger auf einem ihrer Knöpfe, wäre der Knopf beim Loslassen ein anderer, und der Druck ginge verloren.
   Darum wartet das Zeichnen, bis der Finger oben ist, höchstens 0,7 Sekunden. Was der Druck selbst auslöst, zeichnet wie immer sofort. */
{ let drauf = false, offen = null, uhr = 0; const t0 = tafelR, los = () => { clearTimeout(uhr); drauf = false; if (!offen) return; const a = offen; offen = null; tafelR(...a); };
  tafelR = (...a) => { if (drauf) { offen = offen && offen[0] ? offen : a; return undefined; } offen = null; return t0(...a); };
  addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('#tafelR button, #tafelR summary')) return; drauf = true; clearTimeout(uhr); uhr = setTimeout(los, 700); }, true);
  /* click kommt nach pointerup: erst danach nachholen */
  addEventListener('click', () => { if (drauf) { clearTimeout(uhr); drauf = false; if (offen) setTimeout(los, 0); } }, true);
  addEventListener('pointerup', () => { if (drauf) { clearTimeout(uhr); uhr = setTimeout(los, 90); } }, true); addEventListener('pointercancel', los, true); }
