// rahmen.js — die Rahmen der App um die Plattform herum.
// Der Rahmen (Kopf, Menü, Navigation) gehört der App und bleibt, wie er ist: hier wird er nur nachgezeichnet.
//   rahmen "buero"  : Büro-App (Seitenmenü + Kopfzeile ; am Telefon : Kopfzeile + Reiter unten)
//   rahmen "tel-ma" : Telefon des Mitarbeiters (Reiter unten, „Team“ aktiv)
//   rahmen "tel-va" : Telefon des Vorarbeiters
//   rahmen "ohne"   : kein Rahmen
// meta.profil : chef | dispo | vorarbeiter | mitarbeiter …   meta.aktiv : aktiver Menüpunkt   meta.pfad : Titel in der Kopfzeile

const LOGO_ZUEGE = [
  ['M580 150 C 460 130, 330 120, 250 127 C 175 135, 118 167, 92 199 C 81 214, 92 227, 118 225 L 580 186', 8, false],
  ['M206 106 C 290 86, 400 88, 490 112', 6, true],
  ['M134 168 C 150 150, 172 142, 204 140 L 192 160 C 172 162, 152 166, 134 168 Z', 6, true],
  ['M232 158 C 330 141, 450 143, 580 160', 5.5, false],
  ['M188 190 C 300 167, 430 163, 580 174', 5.5, false],
  ['M84 242 C 220 232, 400 214, 580 196', 7, false],
  ['M36 264 L 330 227', 5.5, false],
  ['M58 286 L 440 232', 5.5, false],
  ['M180 302 L 580 214', 6.5, true],
];
const stops = (l) => l.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"></stop>`).join('');
const MATT = [[0, '#B8995E', .3], [.14, '#CDB585', .9], [.72, '#BFA36E', .9], [1, '#A88B55', 0]];
const GOLD = [[0, '#C29A4B', .4], [.14, '#F3E3B8', 1], [.42, '#D9B36A', 1], [.72, '#C29A4B', 1], [1, '#A9823D', 0]];
function logo(breite) {
  const h = Math.round(breite * 236 / 560);
  return `<svg viewBox="24 76 560 236" width="${breite}" height="${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display: block; overflow: visible"><defs><linearGradient id="wp-logo-w" gradientUnits="userSpaceOnUse" x1="24" y1="0" x2="584" y2="0">${stops(MATT)}</linearGradient><linearGradient id="wp-logo-g" gradientUnits="userSpaceOnUse" x1="24" y1="0" x2="584" y2="0">${stops(GOLD)}</linearGradient></defs><g stroke="url(#wp-logo-w)">${LOGO_ZUEGE.map(([d, w, g]) => `<path d="${d}" stroke-width="${w}"${g ? ' stroke="url(#wp-logo-g)"' : ''}></path>`).join('')}</g></svg>`;
}

// Menü der Büro-App je Profil : [Schlüssel, Zeichen, Wort, Zahl]
const MENUE = {
  chef: [
    ['cockpit', 'star', 'Cockpit', '11'], ['koordination', 'grid', 'Koordination'], ['zwilling', 'doc', 'Mein digitaler Zwilling'],
    ['tagesbericht', 'doc', 'Mein Tagesbericht'], ['disposition', 'calendar', 'Disposition', '3'], ['kommunikation', 'chat', 'Kommunikation', '11'],
    ['projektierung', 'doc', 'Projektierung'], ['controlling', 'chart', 'Controlling'], ['qm', 'shield', 'Qualitätsmanagement'],
    ['material', 'city', 'Material'], ['fuhrpark', 'truck', 'Fuhrpark'], ['unterkunft', 'bed', 'Unterkunft'],
  ],
};
MENUE.dispo = MENUE.chef.filter(([k]) => !['controlling', 'qm'].includes(k));
MENUE.vorarbeiter = MENUE.chef.filter(([k]) => ['cockpit', 'zwilling', 'tagesbericht', 'kommunikation', 'material', 'fuhrpark'].includes(k));

function buero(meta) {
  const profil = MENUE[meta.profil] ? meta.profil : 'chef';
  const aktiv = meta.aktiv || 'zwilling';
  const punkte = MENUE[profil].map(([k, ic, wort, zahl]) =>
    `<span class="wp-app-punkt${k === aktiv ? ' wp-app-punkt-an' : ''}">[[ic:${ic}:18]]<span>${wort}</span>${zahl ? `<em>${zahl}</em>` : ''}</span>`).join('\n');
  const pfad = (meta.pfad || ['Mein digitaler Zwilling']);
  const pfadHtml = pfad.map((p, i) => i < pfad.length - 1 ? `<span>${p}</span><i>›</i>` : `<b>${p}</b>`).join('');
  const vor = `<aside class="wp-app-seite" aria-hidden="true">
<div class="wp-app-logo">${logo(136)}<div class="wp-app-name"><b>JOSAN</b><i>COCKPIT</i></div></div>
<div class="wp-app-suche">[[ic:search:16]]<span>Suchen …</span><kbd>Ctrl K</kbd></div>
<div class="wp-app-menue">
${punkte}
</div>
<div class="wp-app-unten">
<div class="wp-app-zoom">[[ic:moon:17]]<span class="wp-app-zoom-m">−</span><span>100 %</span><span class="wp-app-zoom-m">+</span>[[ic:lock:17]]</div>
<div class="wp-app-wahl"><span>Schriftart</span><b>Standard ▾</b></div>
<div class="wp-app-ab">[[ic:logout:15]]<span>Abmelden</span></div>
</div>
</aside>
<div class="wp-app-haupt">
<div class="wp-app-kopf" aria-hidden="true">
<div class="wp-app-tel-menue">[[ic:menu:22]]</div>
<div class="wp-app-pfad">${pfadHtml}</div>
<div class="wp-app-zeichen">
<span class="wp-app-z">[[ic:cap:20]]<em class="wp-app-z-gold">0 / 1</em></span>
<span class="wp-app-z wp-app-z-tel">[[ic:users:20]]</span>
<span class="wp-app-z wp-app-z-tel">[[ic:bell:20]]<em class="wp-app-z-rot">3</em></span>
<span class="wp-app-z wp-app-z-tel">[[ic:search:20]]</span>
<span class="wp-app-z">[[ic:moon:20]]</span>
<span class="wp-app-z">[[ic:lock:20]]</span>
<span class="wp-app-z">[[ic:logout:20]]</span>
<span class="wp-app-z wp-app-z-klein">[[ic:star:14]]</span>
<span class="wp-app-link">[[ic:link:16]]<span>Link kopieren</span></span>
</div>
</div>
<main class="wp-inhalt">`;
  const nach = `</main>
<div class="wp-app-reiter" aria-hidden="true">
<span class="wp-app-reiter-p">[[ic:grid:20]]<span>Lage</span><em>11</em></span>
<span class="wp-app-reiter-p">[[ic:time:20]]<span>Bestätigungen</span><em>4</em></span>
<span class="wp-app-reiter-p wp-app-reiter-an">[[ic:menu:20]]<span>Mehr</span></span>
</div>
</div>`;
  return { vor, nach, klasse: 'wp-profil-' + profil };
}

function ohne() { return { vor: '<main class="wp-inhalt">', nach: '</main>', klasse: '' }; }

// Telefon des Mitarbeiters (und Sakra) : der echte Rahmen der App (.maapp) — Kopf mit Datum, Gruß, Glocke, Avatar ; unten sechs Reiter.
function telMa(meta) {
  const reiter = [['heute', 'sun', 'Heute'], ['plan', 'calendar', 'Plan'], ['stunden', 'time', 'Stunden'], ['team', 'chat', 'Team'], ['tank', 'fuel', 'Tank'], ['material', 'layers', 'Material']];
  const aktiv = meta.aktiv || 'team';
  const kopf = meta.kopf === false ? '' : `<header class="wp-ma-kopf" aria-hidden="true"><div class="wp-ma-kopf-t"><span class="wp-ma-datum">Do, 24. Dez. · KW 52</span><b class="wp-ma-gruss">Guten Morgen, Enno</b></div><span class="wp-ma-rund">[[ic:bell:20]]<i class="wp-ma-punkt"></i></span><span class="wp-ma-ich">ES</span></header>`;
  const vor = `${kopf}
<main class="wp-inhalt wp-ma-inhalt">`;
  const nach = `</main>
<div class="wp-ma-reiter" aria-hidden="true">
${reiter.map(([k, ic, wort]) => `<span class="wp-ma-reit${k === aktiv ? ' wp-ma-reit-an' : ''}">[[ic:${ic}:22]]<span>${wort}</span>${k === 'team' && meta.teamZahl ? `<i class="wp-ma-zahl">${meta.teamZahl}</i>` : ''}</span>`).join('\n')}
</div>`;
  return { vor, nach, klasse: 'wp-tel wp-ma' };
}

exports.bauen = function (meta) {
  switch (meta.rahmen) {
    case 'buero': return buero(meta);
    case 'tel-ma': case 'tel-va': return telMa(meta);
    case 'ohne': return ohne();
    default: throw new Error('rahmen inconnu : ' + meta.rahmen);
  }
};
exports.logo = logo;
