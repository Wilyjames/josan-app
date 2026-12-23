/* ---------- Kopf, Werte, Zeit ---------- */
/* Der Entwurf ist nicht verbunden: Er spielt die letzten echten Einträge der Kopie noch einmal ab. Das heißt überall „Wiedergabe“, nie „Live“. */
const WDG = 'Wiedergabe';
const chip = (t, c) => `<span class="chip" style="--t:${c}"><i class="pkt"></i>${t}</span>`, kn = (d, t, i, cl = 'haupt', e = '') => `<button class="${cl}" data-do="${d}" ${e}>${t}${i ? ico(i) : ''}</button>`, sym = (i, c) => `<span class="sym" style="--t:${c}">${ico(i)}</span>`;
const nz = (h, i, z) => HAUS[h].r[i][3].filter(d => !z || OBJ[d].z === z).length, LETZT_E = FAKT[NF - 1];
/* Minuten des Rechenkerns → „Di 23.12., 05:10“ */
const WTG = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], uhrM = m => { const [y, mo, t] = KERN.tagVon(m).split('-').map(Number); return WTG[new Date(Date.UTC(y, mo - 1, t)).getUTCDay()] + ' ' + String(t).padStart(2, '0') + '.' + String(mo).padStart(2, '0') + '., ' + KERN.berlinTeile(m).uhr; }, zeitW = (von, bis) => uhrM(von) + '–' + KERN.berlinTeile(bis).uhr, proz = (a, b) => (b ? (Math.round(a / b * 1000) / 10).toLocaleString('de-DE') + ' %' : 'nicht gelesen');
/* Alles, was diese Ansicht kann, offen in einem Feld: l = [[Befehl, Name, gewählt, Zeichen, Erklärung, Zahl], …]. Nichts davon liegt hinter „Mehr“. */
const funktionen = (name, l) => `<div class="fkt" role="group" aria-label="${name}">${l.map(([d, t, an, i, x, n]) => `<button class="${an ? 'an' : ''}" data-do="${d}"${an ? ' aria-current="true"' : ''}${x ? ` title="${x}"` : ''}>${i ? ico(i) : ''}<span>${t}</span>${n ? `<small>${n}</small>` : ''}</button>`).join('')}</div>`;
/* Mehr als vier Möglichkeiten: eine Liste in einer Zeile statt einer Wand von Knöpfen. l = [[Befehl, Text, gewählt, gesperrt], …] ; die Wahl führt den Befehl aus */
const auswahl = (name, l, id) => `<label class="wahlf"><span>${name}</span><select id="${id}" data-tu>${l.map(([d, t, an, zu]) => `<option value="${d}"${an ? ' selected' : ''}${zu ? ' disabled' : ''}>${t}</option>`).join('')}</select></label>`;
document.addEventListener('change', e => { if (e.target.dataset && 'tu' in e.target.dataset) act(e.target.value); });
/* eine Aufzählung in einem Satz: „A, B und C“ */
const und = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1]);
