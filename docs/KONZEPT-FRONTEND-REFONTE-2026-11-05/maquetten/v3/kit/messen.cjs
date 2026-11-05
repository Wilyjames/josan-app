// ============================================================
//  BANC DE MESURE DES MAQUETTES v3 — node kit/messen.cjs <fichier.html> [--json]
//  Mesure, pour chaque `.frame[id]` du fichier, ce que le propriétaire rejette et ce que la maison exige :
//   ueberlauf   : texte coupé (scrollWidth/Height > client avec overflow caché, ou ellipse active)   → DUR
//   ausserhalb  : élément visible qui dépasse le bord DROIT du cadre (débordement horizontal)          → DUR
//   kontrast    : texte < 4,5:1 (ou < 3:1 si ≥ 18,66 px / ≥ 14 px gras 700) contre son fond effectif  → DUR
//   ziele       : téléphone (cadre ≤ 430 px) : bouton < 44 × 44 px                                     → DUR
//   schrift     : police effective autre qu'Inter ; taille < 9 px                                      → DUR
//   farben      : couleur hexadécimale/rgb écrite dans la feuille du fichier hors jetons (kit/tokens.css exclu) → DOUX (liste)
//   emoji       : emoji dans le texte hors éléments [data-emoji-erlaubt] (Kasten : clause 422)         → DUR
//   josan       : l'élément .josan (bande « Josan denkt mit ») doit être sous la moitié du cadre       → DUR (556)
//   englisch    : mots anglais d'interface dans le texte visible                                       → DUR
//   erste-karte : y du premier .kasten (cadres Wochenplan) — mesure, pas un verdict
//  Sortie : résumé lisible + JSON dans mess/<fichier>.json. Code 1 si une mesure DURE échoue.
// ============================================================
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const V3 = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const dateien = args.filter((a) => a.endsWith('.html')).map((a) => path.resolve(a));
const liste = dateien.length ? dateien : fs.readdirSync(V3).filter((f) => f.endsWith('.html')).map((f) => path.join(V3, f));
const ENGLISCH = /\b(Search|Settings|Dashboard|Overview|Today|Week|Save|Cancel|Loading|Home|Open|Close|Edit|Delete|Submit|Profile|Logout|Login|Help|More|Next|Previous|Back|Yes|No|Team online)\b/;
const TOKENS = fs.readFileSync(path.join(__dirname, 'tokens.css'), 'utf8');
const JETON_FARBEN = new Set((TOKENS.match(/#[0-9a-fA-F]{3,8}\b/g) || []).map((h) => h.toLowerCase()));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  let hart = 0;
  fs.mkdirSync(path.join(V3, 'mess'), { recursive: true });
  for (const datei of liste) {
    const quelle = fs.readFileSync(datei, 'utf8');
    // farben : hex / rgb écrits dans le fichier (hors kit) qui ne sont pas des jetons
    const fremde = [...new Set((quelle.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])|rgba?\([^)]*\)/g) || []).map((h) => h.toLowerCase()))].filter((h) => !JETON_FARBEN.has(h));
    await page.goto('file://' + datei, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    const ergebnis = await page.evaluate((ENGLISCH_SRC) => {
      const ENGLISCH = new RegExp(ENGLISCH_SRC);
      const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B55}\u{231A}-\u{23FF}\u{1F000}-\u{1F2FF}]/u;
      const lum = (r, g, b) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const parse = (s) => { const m = s && s.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
      const mix = (fg, bg) => { const a = fg[3]; return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1]; };
      const ratio = (a, b) => { const l1 = lum(...a), l2 = lum(...b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
      // fond effectif : on remonte jusqu'à un fond opaque ; un dégradé est lu par son premier arrêt de couleur
      const hintergrund = (el) => {
        let acc = null; let e = el;
        while (e && e !== document.documentElement) {
          const cs = getComputedStyle(e);
          let c = parse(cs.backgroundColor);
          const bi = cs.backgroundImage;
          if (bi && bi !== 'none') { const g = bi.match(/rgba?\([^)]*\)/g); if (g && g.length) { const stops = g.map(parse); const mid = stops[Math.floor(stops.length / 2)]; c = mid[3] >= 1 ? mid : (c && c[3] > 0 ? mix(mid, c) : mid); } }
          if (c && c[3] > 0) { acc = acc ? mix(acc, c) : c; if (acc[3] >= 0.999 && (c[3] >= 0.999)) return acc; }
          e = e.parentElement;
        }
        return acc ? mix(acc, [255, 255, 255, 1]) : [255, 255, 255, 1];
      };
      const out = [];
      for (const frame of document.querySelectorAll('.frame[id]')) {
        const fb = frame.getBoundingClientRect();
        const r = { id: frame.id, breite: Math.round(fb.width), hoehe: Math.round(fb.height), ueberlauf: [], ausserhalb: [], kontrast: [], ziele: [], schrift: [], emoji: [], englisch: [], josan: null, ersteKarte: null, texte: 0 };
        const beschreibe = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : ''} « ${(el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 48)} »`;
        const sichtbar = (el) => { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.top < fb.bottom && b.bottom > fb.top; };
        for (const el of frame.querySelectorAll('*')) {
          if (!sichtbar(el)) continue;
          const cs = getComputedStyle(el);
          const b = el.getBoundingClientRect();
          // débordement horizontal hors du cadre
          if (b.right > fb.right + 1 && b.left < fb.right && cs.position !== 'fixed') {
            let p = el.parentElement, clipped = false;
            while (p && p !== frame) { const pc = getComputedStyle(p); if (/hidden|clip|auto|scroll/.test(pc.overflowX)) { clipped = true; break; } p = p.parentElement; }
            if (!clipped) r.ausserhalb.push(beschreibe(el) + ` (+${Math.round(b.right - fb.right)} px)`);
          }
          // texte coupé
          const hatText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          if (hatText) {
            r.texte++;
            const ox = cs.overflowX, oy = cs.overflowY;
            if ((cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1) || (/hidden|clip/.test(ox) && el.scrollWidth > el.clientWidth + 1) || (/hidden|clip/.test(oy) && el.scrollHeight > el.clientHeight + 1)) {
              if (!el.closest('[data-scroll]')) r.ueberlauf.push(beschreibe(el) + ` (${el.scrollWidth}>${el.clientWidth} / ${el.scrollHeight}>${el.clientHeight})`);
            }
            // police et taille
            const ff = cs.fontFamily || '';
            if (!/^\s*("|')?Inter/i.test(ff) && !el.closest('[data-schrift-frei]')) r.schrift.push('Schrift ' + ff.split(',')[0] + ' : ' + beschreibe(el));
            const fs_ = parseFloat(cs.fontSize);
            if (fs_ < 9) r.schrift.push(`Größe ${fs_}px : ` + beschreibe(el));
            // contraste
            if (el.getAttribute('aria-hidden') !== 'true' && !el.closest('[aria-hidden="true"]')) {
              const fg = parse(cs.color); const bg = hintergrund(el);
              if (fg) { const f2 = fg[3] < 1 ? mix(fg, bg) : fg; const q = ratio(f2, bg); const fw = parseInt(cs.fontWeight) || 400; const gross = fs_ >= 18.66 || (fs_ >= 14 && fw >= 700); const soll = gross ? 3 : 4.5; if (q < soll - 0.01) r.kontrast.push(`${q.toFixed(2)}:1 (soll ${soll}) ` + beschreibe(el)); }
            }
            // emoji
            const t = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('');
            if (EMOJI.test(t) && !el.closest('[data-emoji-erlaubt]')) r.emoji.push(beschreibe(el));
            if (ENGLISCH.test(t) && !el.closest('[data-englisch-erlaubt]')) r.englisch.push(beschreibe(el));
          }
          // cibles du pouce (téléphone)
          if (fb.width <= 430 && (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button' || (el.tagName === 'A' && el.getAttribute('href')))) {
            if ((b.width < 43.5 || b.height < 43.5) && !el.closest('[data-ziel-frei]')) r.ziele.push(`${Math.round(b.width)}×${Math.round(b.height)} ` + beschreibe(el));
          }
        }
        const j = frame.querySelector('.josan, [data-josan]');
        if (j) { const jb = j.getBoundingClientRect(); r.josan = { y: Math.round(jb.top - fb.top), anteil: +((jb.top - fb.top) / fb.height).toFixed(2), ok: (jb.top - fb.top) / fb.height >= 0.5 }; }
        const k = frame.querySelector('.kasten');
        if (k) r.ersteKarte = Math.round(k.getBoundingClientRect().top - fb.top);
        out.push(r);
      }
      return out;
    }, ENGLISCH.source);
    const name = path.basename(datei, '.html');
    const bericht = { datei: name, fremdeFarben: fremde, cadres: ergebnis };
    fs.writeFileSync(path.join(V3, 'mess', `${name}.json`), JSON.stringify(bericht, null, 1));
    console.log(`\n=== ${name}.html — ${ergebnis.length} cadre(s) ; couleurs hors jetons dans le fichier : ${fremde.length}${fremde.length ? ' → ' + fremde.slice(0, 12).join(' ') + (fremde.length > 12 ? ' …' : '') : ''}`);
    for (const r of ergebnis) {
      const fehler = r.ueberlauf.length + r.ausserhalb.length + r.kontrast.length + r.ziele.length + r.schrift.length + r.emoji.length + r.englisch.length + (r.josan && !r.josan.ok ? 1 : 0);
      hart += fehler;
      console.log(`--- ${r.id} (${r.breite}×${r.hoehe}) : ${fehler ? fehler + ' DÉFAUT(S)' : 'propre'} · ${r.texte} textes${r.ersteKarte !== null ? ' · erste Karte y=' + r.ersteKarte : ''}${r.josan ? ' · Josan y=' + r.josan.y + (r.josan.ok ? '' : ' (TROP HAUT, 556)') : ''}`);
      for (const [k, v] of Object.entries({ ueberlauf: r.ueberlauf, ausserhalb: r.ausserhalb, kontrast: r.kontrast, ziele: r.ziele, schrift: r.schrift, emoji: r.emoji, englisch: r.englisch })) {
        if (v.length) { console.log(`  ${k} (${v.length}) :`); v.slice(0, 15).forEach((x) => console.log('   · ' + x)); if (v.length > 15) console.log(`   … ${v.length - 15} de plus`); }
      }
    }
  }
  await browser.close();
  if (hart) { console.log(`\n${hart} défaut(s) dur(s).`); process.exit(1); }
  console.log('\nTout est propre.');
})().catch((e) => { console.error('ERR', e); process.exit(1); });
