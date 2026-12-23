/* ---------- Zeichnen ---------- */
/* Beträge sieht nur die Geschäftsführung */
/* vor dem Zeigen: kein doppelter Punkt nach „Std.“ ; und außerhalb der Geschäftsführung kein Betrag */
/* Zahl und Einheit bleiben auf einer Zeile (12,5 Std. · 1.011,25 € · 55,8 km · 14:03 Uhr): nur im Text, nie in einem Tag. Der Text selbst bleibt Zeichen für Zeichen gleich. */
const EINH = /(\d[\d.]*(?:,\d+)?|•••) (€|Std\.|km|Min\.|%|Uhr)(?![\p{L}\p{N}])/gu, kleb = h => h.replace(/<[^>]*>|[^<]+/g, m => (m[0] === '<' ? m : m.replace(EINH, '<span class="nb">$1 $2</span>')));
const geh = h => { h = String(h).replace(/(Std|Min|Uhr)\.((?:<\/(?:b|strong|em|span)>)*)\.(?!\.)/g, (m, w, z) => w + '.' + z); return kleb(S.profil === 'gf' ? h : h.replace(/[−-]?\d[\d.]*(?:,\d+)?\s?€/g, '••• €')); };
/* TAFEL: [wann(), zeichne()] – das erste, das zutrifft, stellt die rechte Tafel. SIGX: () => Text – ändert er sich, wird die Karte neu gezeichnet. */
function tafelR(oben) { const a = $('seite'), y = a.scrollTop, x = TAFEL.find(q => q[0]()); let h = x ? x[1]() : S.einst ? pEinst() : S.auto ? pAuto() : S.haus ? pHaus() : S.live ? pLive() : S.folgen && S.modus === 0 && hatFall() ? pFolgen() : [pJetzt, pVerlauf, pSim, pVoraus][S.modus](); if (AN.zahl() && !h.includes('class="anband')) h = anBand(S.modus === 3 && !S.haus && !S.einst && !S.auto ? 'neu' : 'echt') + h; $('tafelR').innerHTML = geh(h); a.scrollTop = oben ? 0 : y; }
let LETZT = '';
function malen(o = {}) { const sig = [S.live ? 'L' + S.live.i : '', S.modus, S.folgen, S.fall, S.modus ? 0 : stufe(), S.vf, S.sim, S.opt, S.wert, S.schock, S.art4, S.szen, S.sz, S.zi, S.zh, S.zk, S.fv, S.hor, S.profil, JSON.stringify(S.eb), AN.nr, R.laeuft, ...SIGX.map(f => f())].join('|'); werte(); meldung(); if (o.tafel !== false) tafelR(o.oben); if (sig !== LETZT || o.alles) { LETZT = sig; boden(); lage(); akteure(); zeitleiste(); } else takt(); if (o.innen !== false) innen(o.dach); tourKopf(); wecken(); }
