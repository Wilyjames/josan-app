/* JUMEAU-1 · 24.12.2026 · Die ruhige Stadt (Auftrag des Chefs von 14:32, ZWILLING-RUHE-1224.md).
   Diese Datei ist der einzige Schalter : Ist zwilling:ruhe_1224 an (die App schickt ZUSATZ.ruhe === true), trägt <html> die Klasse « ruhe »
   und <body> die Entfernung data-ruhe = blick | fokus | tiefe. Ohne den Schalter tut sie nichts. Namen mit MA-TELEFON vereinbart :
   #ruheSuche (die eine Leiste « Suchen oder Wily fragen »), #ruheMehr (das Menü « Mehr »), #tafelR mit data-hoehe am Telefon.
   Nichts wird entfernt : Was ruht, bleibt im Dokument und kommt mit einem Klick wieder. */
(() => {
  if (!RUHE.an) return;   /* ruhe-grund.js */
  const B = document.body;
  /* Die Entfernung : blick beim Öffnen, fokus bei einem Ort, einem Fall oder einer Frage, tiefe bei Gründen, Quellen und Listen */
  const entfernung = () => { const t = document.getElementById('tafelR'), m = t ? t.dataset.m || 'j' : 'j', mot = document.querySelector('#motoren button[aria-current]'); return B.dataset.ruheListe === 'alle' || (t && t.querySelector('.t-tief,[data-tief]')) ? 'tiefe' : mot || m !== 'j' ? 'fokus' : 'blick'; };
  const setzen = () => { const e = entfernung(); if (B.dataset.ruhe !== e) B.dataset.ruhe = e; };
  /* « Alle n Fälle » : Die Tafel zeigt den dringendsten Fall und zwei weitere. Der Knopf öffnet die ganze Liste, ein zweiter Klick schließt sie wieder. */
  const alleKnopf = () => {
    if (RUHE.tel()) return;   /* am Telefon zeigt die dritte Höhe des Blatts alles */
    const t = document.getElementById('tafelR'); if (!t) return;
    const teil = [...t.querySelectorAll('.uebt')].find(x => x.querySelector('.uebf')); if (!teil || teil.querySelector('.ruhe-alle')) return;
    const n = teil.querySelectorAll('.uebf').length; if (n <= 3) return;
    const k = document.createElement('button'); k.type = 'button'; k.className = 'ruhe-alle'; k.dataset.ruheAlle = '';
    const offen = B.dataset.ruheListe === 'alle'; k.setAttribute('aria-expanded', offen ? 'true' : 'false');
    k.innerHTML = `<span>${offen ? 'Nur die dringendsten zeigen' : 'Alle ' + n + ' Fälle'}</span><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="${offen ? 'M5 15L12 8 19 15' : 'M9 5L16 12 9 19'}"></path></svg>`;
    teil.appendChild(k);
  };
  /* Eine Zeile der Liste sagt zuerst, WAS fehlt, dann WO : « Auto fehlt bis 25.12. · Beispielhausen Bf – … » statt vier Zeilen Ortsname vor dem Problem. Der ganze Satz steht im Titel. */
  const zuerstWas = () => { if (RUHE.tel()) return; document.querySelectorAll('#tafelR .uebf strong:not([data-ruhe-was])').forEach(g => { g.dataset.ruheWas = ''; const t = [...g.childNodes].find(x => (x.nodeType === 3 || x.localName === 'nb-t') && x.textContent.trim()); if (!t) return;   /* nb-t : ein Satz mit Uhrzeit, der nicht mitten in der Uhrzeit umbricht */
    const q = t.textContent.trim(), i = q.lastIndexOf(': '); if (i < 12 || i > q.length - 5) return; const wo = q.slice(0, i), was = q.charAt(i + 2).toUpperCase() + q.slice(i + 3), w = document.createElement('span'), o = document.createElement('span'); w.className = 'ruhe-was'; o.className = 'ruhe-wo'; w.textContent = was; o.textContent = wo;
    t.replaceWith(w, ' ', o); const k = g.closest('button'); if (k && !k.title) k.title = q; }); };
  document.addEventListener('click', e => { const k = e.target && e.target.closest ? e.target.closest('[data-ruhe-alle]') : null; if (!k) return; if (B.dataset.ruheListe === 'alle') delete B.dataset.ruheListe; else B.dataset.ruheListe = 'alle'; k.remove(); alleKnopf(); setzen(); });
  let wartet = false; const nach = () => { if (wartet) return; wartet = true; requestAnimationFrame(() => { wartet = false; zuerstWas(); alleKnopf(); setzen(); }); };
  new MutationObserver(nach).observe(document.getElementById('rahmen') || B, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current', 'data-m'] });
  nach();
  RUHE.setzen = setzen;
  /* ---------- Schreibtisch, Auftrag der Koordination von 14:57 ---------- */
  /* Die Schilder : « Person bereit? », « Fahrzeug bereit? », « Getankt? », die Organe (« Hände », « Vorschläge » …) und die Namen der Bahnhöfe stehen nur da,
     wenn sie den Fall gerade aufhalten (rot, oder Schichten warten dort). Sonst bleibt ihr Punkt (die Nummer beim Bahnhof) ; der Name kommt beim Zeigen und beim Fokus.
     Der gewählte Ort und das Ziel (.h) und dein Platz (.ich) behalten ihren Namen immer. Wer in « Ebenen » selbst etwas anhakt, bekommt alle Namen. */
  let selbst = 0; document.addEventListener('change', e => { if (/^(namen|alle|bruecken|kette)$/.test((e.target.dataset || {}).eb || '')) selbst = e.target.checked ? 1 : 0; }, true);
  const ruhen = () => { if (RUHE.tel() || selbst || S.tour || S.zoom >= 1.38) return; const rot = String(C.rot).toLowerCase();
    document.querySelectorAll('#schilder button.s').forEach(b => { const k = b.dataset.ort || '', art = /^g\d$/.test(k) ? 'g' : k.startsWith('bed.') ? 'b' : b.classList.contains('organ') || /^(zw|org)\./.test(k) ? 'o' : ''; if (!art || b.classList.contains('h') || b.classList.contains('ich')) return;
      const haelt = (b.style.getPropertyValue('--t') || '').trim().toLowerCase() === rot || (art === 'b' && /wartet|warten/.test(b.title)); if (!haelt) b.classList.add('ruhe-pt'); });
    /* Ist kein Weg zu sehen (Probe ohne Fall, ganze Stadt), stünden sonst alle Namen da : Es bleiben der gewählte Ort, dein Platz und höchstens fünf Orte, an denen etwas hängt (roter Punkt). Die anderen sind Punkte. */
    if (document.querySelector('#schilder .s.neb, #schilder .wl')) return; let n = 0;
    document.querySelectorAll('#schilder button.s:not(.h):not(.ich):not(.ruhe-pt):not(.p)').forEach(b => { if (/^g\d$/.test(b.dataset.ort || '')) return; if (b.querySelector('.zs') && n < 5) { n++; return; } b.classList.add('ruhe-pt'); }); };
  { const alt = schilder; schilder = (...a) => { const o = alt(...a); try { ruhen(); } catch (e) { console.warn('ruhe', e); } return o; }; }
  /* Die eine Leiste « Suchen oder Wily fragen » (Taste « / ») steht rechts in der Zeile der neun Fragen, die jetzt links eng stehen ; die Glocke im Kopf, wo « Geführte Tour » und die Legende standen (beide ruhen in « Mehr »).
     Die Glocke trägt « n Änderungen » : Gibt es Neues, öffnet sie « Was sich geändert hat » (dwas), sonst die Mitteilungen (glocke). */
  const neues = () => { const d = document.querySelector('#zband .dwas'); return d ? (d.textContent.match(/\d+/) || ['•'])[0] : ''; };
  const glocke = () => { const g = document.getElementById('ruheGlocke'); if (!g) return; const n = neues(); if (g.dataset.neu === n) return; g.dataset.neu = n; g.setAttribute('aria-label', n ? (n === '•' ? 'Neues ansehen' : n + ' Änderungen ansehen') : 'Mitteilungen'); g.title = g.getAttribute('aria-label'); g.querySelector('b').textContent = n; };
  const kopfTeil = () => { const r = document.getElementById('rechts'), R = document.getElementById('rahmen'); if (!r || !R) return;
    if (!document.getElementById('ruheLeiste')) R.insertAdjacentHTML('beforeend', `<div class="ruhe-leiste" id="ruheLeiste" role="search"><button type="button" class="ruhe-such" data-do="suche" aria-keyshortcuts="/" title="Suchen oder Wily fragen (Taste /)">${ico('search')}<span>Suchen oder Wily fragen</span><kbd aria-hidden="true">/</kbd></button></div>`);
    if (!document.getElementById('ruheGlocke')) r.insertAdjacentHTML('afterbegin', `<button type="button" class="rund ruhe-gl" id="ruheGlocke" data-do="ruheGlocke" data-neu="">${ico('bell')}<b></b></button>`); glocke(); };
  ACT.ruheGlocke = () => act(document.querySelector('#zband .dwas') ? 'dwas' : 'glocke');
  /* Die Legende wohnt in « Ebenen » : unter den Haken der Karte, mit demselben Befehl wie bisher (legende). */
  const legendeIn = () => { const k = document.querySelector('#ebenen .ebk'); if (k && !k.querySelector('[data-do="legende"]')) k.insertAdjacentHTML('beforeend', `<button type="button" data-do="legende">${ico('info')}Legende: Farben und Zeichen</button>`); };
  /* « … apparaît quand on touche une couleur » (ZWILLING-RUHE-1224.md) : Ein Farbpunkt vor einer Überschrift, einem Satz oder einer Zeile, die sonst nichts öffnet, öffnet die Legende. In einem Knopf bleibt es beim Befehl des Knopfs. */
  const FREI = '[data-do],button,summary,a,label', farbe = () => document.querySelectorAll('#tafelR .pkt:not([data-do])').forEach(e => { if (e.closest(FREI)) return; e.dataset.do = 'legende'; e.setAttribute('role', 'button'); e.tabIndex = 0; e.setAttribute('aria-label', 'Was heißt diese Farbe? Legende öffnen'); e.title = 'Was heißt diese Farbe?'; e.classList.add('ruhe-farbe'); });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.ruhe-farbe')) { e.preventDefault(); act('legende'); } });
  { const alt = kopf; kopf = (...a) => { const o = alt(...a); kopfTeil(); legendeIn(); return o; }; }
  new MutationObserver(() => requestAnimationFrame(glocke)).observe(document.getElementById('zband') || B, { childList: true, subtree: true });
  document.addEventListener('keydown', e => { if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return; const f = document.getElementById('fenster'); if (f && f.open) return; e.preventDefault(); act('suche'); });
  /* ---------- Auftrag der Koordination von 15:08 ---------- */
  /* Simulation, « Bester Plan » : Eine Zahl, ein Platz. Links oben steht der Vergleich « Heute » gegen « Probe » (offene Stunden), rechts der Satz, dann die Handgriffe.
     Die vier Zahlen unter dem Satz (dieselben Stunden in anderer Schreibweise) ruhen hinter « Zahlen im Einzelnen ». */
  const vergleich = () => { if (RUHE.tel() || S.live || S.modus !== 2 || S.sim !== 3 || !R.woche()) return; const k = KOMB()[S.wert] || KOMB()[0]; if (!k) return; const W = document.getElementById('werte'), d = (W.firstElementChild || { dataset: {} }).dataset.do || 'bahnhoefe';
    W.innerHTML = [['Heute', std(k.std + k.of), C.ink, 'offen'], ['Probe', std(k.of), k.of > .04 ? C.gelb : C.mint, 'offen']].map(([n, v, c, e]) => `<button class="wert" data-do="${d}" title="Antippen zeigt, was dahinter steht"><small>${n}</small><b style="color:${c}">${v}</b> <em>${e}</em></button>`).join(''); if (typeof zahlenPassen === 'function') zahlenPassen(); };
  /* Links oben steht nur, was etwas sagt : « Vorschlag keiner » steht schon rechts, und im Verlauf eines Tages ohne Änderung bleibt der Tag allein stehen, ohne drei Nullen. */
  const stummes = () => { const W = document.getElementById('werte'); if (!W || RUHE.tel()) return; const l = [...W.children], leer = x => /^(0|keiner)$/.test(((x.querySelector('b') || {}).textContent || '').trim()); l.forEach(x => x.classList.remove('ruhe-stumm'));
    if (S.modus === 2 && l.length === 1 && leer(l[0])) l[0].classList.add('ruhe-stumm'); else if (S.modus === 1 && l.length > 1 && l.slice(1).every(leer)) l.slice(1).forEach(x => x.classList.add('ruhe-stumm')); };
  { const alt = werte; werte = (...a) => { const o = alt(...a); try { vergleich(); stummes(); } catch (e) { console.warn('ruhe', e); } return o; }; }
  const zahlenKnopf = () => { if (RUHE.tel()) return; document.querySelectorAll('#tafelR .a5st').forEach(st => { if (!st.querySelector('.kz4') || st.querySelector('.ruhe-zk')) return; const offen = B.dataset.ruheZahlen === 'alle';
    st.querySelector('.kz4').insertAdjacentHTML('afterend', `<button type="button" class="ruhe-alle ruhe-zk" data-ruhe-zahlen aria-expanded="${offen}"><span>${offen ? 'Zahlen ausblenden' : 'Zahlen im Einzelnen'}</span><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="${offen ? 'M5 15L12 8 19 15' : 'M9 5L16 12 9 19'}"></path></svg></button>`); }); };
  document.addEventListener('click', e => { const k = e.target && e.target.closest ? e.target.closest('[data-ruhe-zahlen]') : null; if (!k) return; if (B.dataset.ruheZahlen === 'alle') delete B.dataset.ruheZahlen; else B.dataset.ruheZahlen = 'alle'; document.querySelectorAll('.ruhe-zk').forEach(x => x.remove()); zahlenKnopf(); });
  /* Simulation, « Dieser Fall » : Gibt es mehrere Vorschläge, stehen A, B, C nebeneinander : Stunden, Kosten, Personen (und Fahrzeuge, wenn eines wechselt).
     Ein Klick auf den Buchstaben wählt den Vorschlag (derselbe Befehl opt:i wie auf der Karte) ; darunter steht nur die Karte des gewählten, die anderen ruhen. */
  const abc = () => { if (RUHE.tel() || S.modus !== 2 || S.sim !== 0) return; const T = document.getElementById('tafelR'), k = T && T.querySelectorAll('button.wahl.simw[data-do^="opt:"]'); if (!k || k.length < 2 || T.querySelector('.ruhe-abc')) return;
    const l = opts(); if (l.length !== k.length || l.some(x => !x || !x.x || x.x.statisch)) return; const fz = l.some(x => x.x.f.length), geld = x => { const g = simGeld(x); return !g ? 'nicht gelesen' : /^Kosten offen/.test(g) ? 'offen' : g; };
    /* Springt in jedem Vorschlag dieselbe Person mit ein, stünde dreimal derselbe abgeschnittene Name da: Dann steht bei den anderen nur, wer dazukommt (« + Name »). Der volle Name steht am Knopf und auf der Karte. */
    const alleP = l.map(x => x.x.p), gem = alleP[0].filter(i => alleP.every(q => q.includes(i))), kurzN = x => { const mehr = x.x.p.filter(i => !gem.includes(i)); return gem.length && mehr.length ? '+ ' + mehr.map(NM).join(', ') : simName(x); };
    const zl = (n, f) => `<tr><th scope="row">${n}</th>${l.map((x, i) => `<td${k[i].classList.contains('an') ? ' class="an"' : ''}>${f(x)}</td>`).join('')}</tr>`;
    k[0].insertAdjacentHTML('beforebegin', `<table class="ruhe-abc"><thead><tr><td></td>${l.map((x, i) => `<th scope="col"${k[i].classList.contains('an') ? ' class="an"' : ''}><button type="button" data-do="opt:${i}"${k[i].disabled ? ' disabled' : ''} aria-pressed="${k[i].classList.contains('an')}" title="Vorschlag ${ABC(i)} wählen: ${simName(x)}"><span class="nrb">${ABC(i)}</span><small>${kurzN(x)}</small></button></th>`).join('')}</tr></thead><tbody>${zl('Stunden', x => (x.anf && x.anf.wartet ? 'bis ' : '') + komma(x.std))}${zl('Kosten', geld)}${zl('Personen', x => x.x.p.length)}${fz ? zl('Fahrzeuge', x => x.x.f.length) : ''}</tbody></table>`); };
  new MutationObserver(() => requestAnimationFrame(() => { farbe(); document.querySelectorAll('#tafelR .uebwa').forEach(e => e.classList.toggle('ruhe-stumm', /der Grund ist nicht eingetragen$/.test(e.textContent))); zahlenKnopf(); try { abc(); } catch (e) { console.warn('ruhe', e); } })).observe(document.getElementById('tafelR') || B, { childList: true, subtree: true });
  /* Verlauf : Der Kalender des Monats ist am Schreibtisch zu, bis jemand ihn öffnet (ein Klick auf den Tag) ; wer ihn schon einmal geöffnet oder geschlossen hat, behält seine Wahl (josan-ps-kal). */
  if (!RUHE.tel()) try { if (localStorage.getItem('josan-ps-kal') == null) S.kal = 0; } catch (e) { /* ohne Speicher bleibt er, wie er ist */ }
  kopf();
})();
