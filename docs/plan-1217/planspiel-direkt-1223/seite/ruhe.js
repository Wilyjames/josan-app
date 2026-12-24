/* JUMEAU-1 · 24.12.2026 · Die ruhige Stadt (Auftrag des Chefs von 14:32, ZWILLING-RUHE-1224.md).
   Diese Datei ist der einzige Schalter : Ist zwilling:ruhe_1224 an (die App legt vor dem Öffnen die Marke « josan-planspiel-ruhe-an » in den sessionStorage, wie « …-qm-an »), trägt <html> die Klasse « ruhe »
   und <body> die Entfernung data-ruhe = blick | fokus | tiefe. Ohne den Schalter tut sie nichts. Namen mit MA-TELEFON vereinbart :
   #ruheSuche (die eine Leiste « Suchen oder Josan fragen »), #ruheMehr (das Menü « Mehr »), #tafelR mit data-hoehe am Telefon.
   Nichts wird entfernt : Was ruht, bleibt im Dokument und kommt mit einem Klick wieder. */
const RUHE = (() => {
  const Z = typeof ZUSATZ !== 'undefined' && ZUSATZ ? ZUSATZ : {}, marke = (() => { try { return /^https?:$/.test(location.protocol) && sessionStorage.getItem('josan-planspiel-ruhe-an') === '1'; } catch (e) { return false; } })(), an = marke || Z.ruhe === true || (Z.kern && Z.kern.ruhe === true);
  if (!an || typeof document === 'undefined') return { an: false };
  const H = document.documentElement, B = document.body;
  H.classList.add('ruhe');
  /* Die Entfernung : blick beim Öffnen, fokus bei einem Ort, einem Fall oder einer Frage, tiefe bei Gründen, Quellen und Listen */
  const entfernung = () => { const t = document.getElementById('tafelR'), m = t ? t.dataset.m || 'j' : 'j', mot = document.querySelector('#motoren button[aria-current]'); return B.dataset.ruheListe === 'alle' || (t && t.querySelector('.t-tief,[data-tief]')) ? 'tiefe' : mot || m !== 'j' ? 'fokus' : 'blick'; };
  const setzen = () => { const e = entfernung(); if (B.dataset.ruhe !== e) B.dataset.ruhe = e; };
  /* « Alle n Fälle » : Die Tafel zeigt den dringendsten Fall und zwei weitere. Der Knopf öffnet die ganze Liste, ein zweiter Klick schließt sie wieder. */
  const alleKnopf = () => {
    const t = document.getElementById('tafelR'); if (!t) return;
    const teil = [...t.querySelectorAll('.uebt')].find(x => x.querySelector('.uebf')); if (!teil || teil.querySelector('.ruhe-alle')) return;
    const n = teil.querySelectorAll('.uebf').length; if (n <= 3) return;
    const k = document.createElement('button'); k.type = 'button'; k.className = 'ruhe-alle'; k.dataset.ruheAlle = '';
    const offen = B.dataset.ruheListe === 'alle'; k.setAttribute('aria-expanded', offen ? 'true' : 'false');
    k.innerHTML = `<span>${offen ? 'Nur die dringendsten zeigen' : 'Alle ' + n + ' Fälle'}</span><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="${offen ? 'M5 15L12 8 19 15' : 'M9 5L16 12 9 19'}"></path></svg>`;
    teil.appendChild(k);
  };
  document.addEventListener('click', e => { const k = e.target && e.target.closest ? e.target.closest('[data-ruhe-alle]') : null; if (!k) return; if (B.dataset.ruheListe === 'alle') delete B.dataset.ruheListe; else B.dataset.ruheListe = 'alle'; k.remove(); alleKnopf(); setzen(); });
  let wartet = false; const nach = () => { if (wartet) return; wartet = true; requestAnimationFrame(() => { wartet = false; alleKnopf(); setzen(); }); };
  new MutationObserver(nach).observe(document.getElementById('rahmen') || B, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current', 'data-m'] });
  nach();
  /* Das Menü « Mehr » : Alles, was in « Ebenen » unter « Nachsehen » und « Lernen und üben » steht (auch was andere Dateien dort anhängen), dazu die Karte. Drei Gruppen.
     Jeder Knopf ruft den Befehl von heute (ruheGeh:<Befehl>) ; kein data-do ändert seinen Namen, die Knöpfe in « Ebenen » bleiben. */
  const mehrHtml = () => {
    const q = document.getElementById('ebAn'), gr = []; let g = null;
    if (q) [...q.children].forEach(x => { if (x.classList.contains('tt')) { g = [x.textContent, []]; gr.push(g); } else if (x.dataset && x.dataset.do) { if (!g) { g = ['Nachsehen', []]; gr.push(g); } g[1].push(`<button data-do="ruheGeh:${x.dataset.do}">${x.innerHTML}</button>`); } });
    gr.push(['Karte', [['legende', 'info', 'Legende: So liest du die Stadt'], ['ebenen', 'layers', 'Ebenen'], ['mitte', 'focus', 'Ganze Stadt']].map(([d, i, n]) => `<button data-do="ruheGeh:${d}">${ico(i)}${n}</button>`)]);
    return `<div class="ruhe-mehr" id="ruheMehr">${gr.map(([t, k]) => `<section><div class="tt">${t}</div>${k.join('')}</section>`).join('')}</div>`;
  };
  ACT.ruheMehr = () => fenster('Mehr', mehrHtml(), 'ruhe');
  ACT.ruheGeh = (n, v, w, s) => { zuF(); return act(s.slice(8)); };
  /* Der Kopf : ein Knopf « Mehr » ; Tour und Legende ruhen dort (stil-zz9-ruhe.css blendet sie im Kopf aus). */
  { const kopfR = kopf; kopf = () => { kopfR(); const r = document.getElementById('rechts'), p = r && r.querySelector('.prof'); if (r && !r.querySelector('[data-do="ruheMehr"]')) (p || r.lastChild).insertAdjacentHTML(p ? 'beforebegin' : 'afterend', `<button class="knopf ruhe-mk" data-do="ruheMehr" aria-haspopup="dialog">${ico('menu')}<span>Mehr</span></button>`); }; kopf(); }
  /* weg(k) : Darf der Name dieses Ortes ruhen ? Am Rechner entscheidet der Stil (Punkt, Name beim Überfahren) ; das Telefon setzt hier seine Regel ein (ruhe-telefon.js). */
  return { an: true, setzen, worte: ['Ziel', 'Machbar', 'Folgen', 'Bester Plan', 'Belastung', 'Was kommt', 'Kosten', 'Gelernt', 'Autopilot'], weg: () => false };
})();
