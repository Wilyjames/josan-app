/* ---------- Verbunden ist nicht dasselbe wie vollständig gelesen (Audit 23.12., Seite 5) ----------
   „Live“ sagt nur, dass die App verbunden ist. Wie viel sie gelesen hat, steht daneben, gleich groß: „vollständig gelesen“ oder „teilweise gelesen“.
   Hier steht, was dahinter liegt: je Quelle, wann sie gelesen wurde, wie viel sie enthält, und seit wann etwas fehlt ; dazu jede Zahl, die in einer neueren Lesung anders ist,
   mit vorher, jetzt und der Quelle, die sich geändert hat. Zwei Lesungen sind zwei Zählungen: Ihr Unterschied heißt nie, dass Arbeit verloren oder dazugekommen ist.
   Gemerkt wird nur in diesem Fenster des Browsers (sessionStorage): Zahlen und Uhrzeiten, keine Namen von Personen. */
const LESUNG = (() => {
  const K = 'ps-lesung', L = x => (Array.isArray(x) ? x : []), alleIn = h => (HAUS[h] ? HAUS[h].r.reduce((a, r) => a + r[3].length, 0) : 0), da = f => { try { const n = f(); return typeof n === 'number' && n >= 0 ? n : null; } catch (e) { return null; } };
  /* [Quelle, so nennt die App ihre Teile, wie viel die Seite davon hat, eins, viele, Quellenwort an den Zahlen der Profile] */
  const QU = [
    ['Wochenplan', /Wochenplan|Schichten der Baustellen|^Woche|der Woche|diese Stunde|Zahlen der Stadt|Stunden der anderen/, () => Object.keys(ZUSATZ.kern.eo || {}).length, 'Schicht', 'Schichten', /Wochenplan|Kette der Stunde|Bestätigung/],
    ['Kosten und Rechnungen', /Kosten|Erlöse|Rechnung/, () => L(((RE.m.kosten || {}).c || {}).p).length, 'Projekt', 'Projekte', /Rechnung|LV-Tracker/],
    ['Fälle', /^Fälle|Fällen?\b|Absagen|gerade dran|Übergaben|Handgriffe/, () => faelleVon('gf').length, 'offener Fall', 'offene Fälle', /Offene Fälle|Aufgabenliste|Liste des Profils/],
    ['Personen und Nachweise', /Stammdaten|Dokumente|Personen|Rechte|Zuständigkeiten/, () => MA.length, 'Person', 'Personen', /Nachweise|Mitarbeiter|Rechte/],
    ['Baustellen und Wege', /Baustelle/, () => BS.length, 'Baustelle', 'Baustellen', /Baustelle/],
    ['Motoren und Proben', /Motor|Simulation|Probe|Rechenkern|Prüfung|Nächstes|Führung|Vergleich/, () => MOTOR.filter(m => !/nicht gelesen/i.test(RE.m[m[2]].wort || '')).length, 'Motor', 'Motoren', /Motor/],
    ['Signale und Abläufe', /Signal|Abläufe|Steuerpult/, () => (SI ? SI.l.length : 0) + (AB ? AB.k.length : 0), 'Eintrag', 'Einträge', /Signal|Ablauf/],
    ['Gebäude der App', /Häuser|Dinge|Verbindungen|Sakra|Ressourcen/, () => OBJ.length, 'Sache', 'Sachen', /Kraftstoff|Unterkunft|Material|Fahrgemeinschaft|Leistungsnachweis|Projekte|Sakra/],
    ['Verlauf', /Verlauf|frühere|vergangene|Zeitreise|Zeitachse/, () => NE, 'Eintrag', 'Einträge', /Verlauf/],
    ['Einstellungen', /Einstellung|Regler|Betriebswerte|Autopilot/, () => (RE.ei && RE.ei.g ? Object.values(RE.ei.g).reduce((n, g) => n + L(g.l).length, 0) : 0), 'Wert', 'Werte', /Einstellung/],
    ['Profile', /Profil|Funktionen|Aufgaben/, () => Object.keys(RE.pr.l || {}).length, 'Profil', 'Profile', /Profil/],
  ];
  const REST = QU.length, gruppe = was => { const i = QU.findIndex(q => q[1].test(was)); return i < 0 ? REST : i; }, vonWort = w => { const i = QU.findIndex(q => q[5].test(w || '')); return i < 0 ? REST : i; }, name = i => (QU[i] ? QU[i][0] : 'Weitere Angaben');
  let M = null; try { M = JSON.parse(sessionStorage.getItem(K)); } catch (e) { M = null; }
  if (!M || !M.zahl) M = { gelesen: null, fehlt: {}, zahl: {}, n: {}, teil: {}, aend: [] };
  const sichern = () => { try { sessionStorage.setItem(K, JSON.stringify(M)); } catch (e) { /* ohne Speicher: gilt nur bis zum nächsten Tausch */ } };
  /* Die Zahlen dieser Lesung: je Profil [Name, Wert, Quelle] ; für die Leitung dazu die ganze Woche */
  function zahlen() {
    const a = {}; for (const p in RE.pr.l || {}) for (const [n, v, , q] of RE.pr.l[p].z) if (/\d/.test(v || '') && !/Aktionen im Katalog/.test(n)) a[p + '|' + n] = [v, q || ''];
    const wo = RE.sh && RE.sh.wo; if (wo && typeof wo.bestaetigt === 'number') for (const p of ['gf', 'ad']) a[p + '|Bestätigt, KW ' + KWH] = [komma(wo.bestaetigt) + ' Std.', 'Wochenplan']; return a;
  }
  /** Eine Lesung ist zu sehen: merken, was fehlt und was anders ist. m = { gelesen, ng } ; ohneRecht zählt nicht als fehlend */
  function nimm(m, fehlt) {
    const w = L(fehlt).map(q => q.was), alt = M.fehlt, um = m.gelesen; M.fehlt = Object.fromEntries(w.map(x => [x, alt[x] || um])); if (M.gelesen === um) return sichern();
    const z = zahlen(), n = {}, teil = {}; QU.forEach((q, i) => { n[i] = da(q[2]); }); w.forEach(x => { const i = gruppe(x); teil[i] = (teil[i] || 0) + 1; });
    if (M.gelesen && M.kw === KWH) for (const k in z) { const v = M.zahl[k]; if (!v || v[0] === z[k][0]) continue; const i = vonWort(z[k][1]); M.aend = M.aend.filter(q => q.k !== k); M.aend.unshift({ k, v: v[0], j: z[k][0], vu: M.gelesen, ju: um, q: z[k][1], i, vn: M.n[i] ?? null, jn: n[i] ?? null, vt: M.teil[i] || 0, jt: teil[i] || 0 }); }
    M.aend = M.aend.slice(0, 60); Object.assign(M, { gelesen: um, zahl: z, n, teil, kw: KWH }); sichern();
  }
  /* Warum die Zahl anders ist: nur, was die beiden Lesungen über diese Quelle sagen */
  const warum = a => {
    const nm = a.q || name(a.i), z = v => (v == null ? 'nicht gezählt' : zahl(v, QU[a.i] ? QU[a.i][3] : 'Eintrag', QU[a.i] ? QU[a.i][4] : 'Einträge'));
    return a.vt && !a.jt ? `${nm}: war in der ersten Lesung nur teilweise da, jetzt ist sie vollständig.` : a.jt && !a.vt ? `${nm}: fehlt in der neuen Lesung zum Teil.` : a.vt && a.jt ? `${nm}: in beiden Lesungen nur teilweise da.` : a.vn != null && a.jn != null && a.vn !== a.jn ? `${nm}: vorher ${z(a.vn)}, jetzt ${z(a.jn)}.` : `${nm}: neu gezählt, ${a.jn == null ? 'Anzahl nicht gelesen' : 'weiter ' + z(a.jn)}.`;
  };
  const WORT = n => n.replace(/^Offen: (.+)$/, 'Offene Stunden, $1').replace(/^Offen in der Liste$/, 'Offene Einträge');
  /** Der Teil des Fensters: jede Quelle mit Uhrzeit, Anzahl und dem, was fehlt. uhr(iso) schreibt die Zeit, fehlt = [{ was, grund, stand }] */
  function quellen(m, fehlt, uhr) {
    const je = new Map(); L(fehlt).forEach(q => { const i = gruppe(q.was); if (!je.has(i)) je.set(i, []); je.get(i).push(q); });
    const zl = i => { const l = je.get(i) || [], q = QU[i], n = q ? da(q[2]) : null, seit = l.map(x => M.fehlt[x.was]).filter(Boolean).sort()[0], alt = l.map(x => x.stand).filter(Boolean).sort()[0], kommt = l.length && l.every(x => x.grund === 'wird gelesen'), gr = [...new Set(l.map(x => x.grund).filter(g => g && g !== 'wird gelesen'))];
      return `<div class="dq ${l.length ? 'dqf' : ''}" data-fehlt="${l.length}"><i class="dpkt"></i><span><b>${name(i)}</b><small>${l.length ? `${zahl(l.length, 'Angabe fehlt', 'Angaben fehlen')}${kommt ? ', wird gerade gelesen' : seit ? ' seit ' + uhr(seit) + ' Uhr' : ''}: ${l.map(x => x.was).join(', ')}.${gr.length ? ' ' + gr.map(g => g.replace(/^nicht gelesen: /, '').replace(/^./, c => c.toUpperCase()).replace(/\.?$/, '.')).join(' ') : ''}${alt ? ` Du siehst dort den Stand von ${uhr(alt)} Uhr.` : ''}` : `gelesen um ${uhr(m.gelesen)} Uhr`}</small></span><em>${n == null || (l.length && !n) ? '–' : zahl(n, q[3], q[4]).replace(/^\d+/, x => (+x).toLocaleString('de-DE'))}</em></div>`; };
    return `<div class="dql">${[...QU.map((_, i) => i), ...(je.has(REST) ? [REST] : [])].sort((a, b) => (je.has(b) ? 1 : 0) - (je.has(a) ? 1 : 0) || a - b).map(zl).join('')}</div>`;
  }
  /** Zahlen, die in einer neueren Lesung anders sind: vorher, jetzt, Quelle */
  function unterschied(p, uhr) {
    const l = M.aend.filter(a => a.k.startsWith(p + '|')); if (!l.length) return '';
    return `<h3 class="grp">Andere Zahl als in der Lesung davor <small>${l.length}</small></h3><p>Zwei Lesungen, zwei Zählungen. Der Unterschied heißt nicht, dass Arbeit verloren oder dazugekommen ist.</p><div class="dul">${l.map(a => `<div class="du"><b>${WORT(a.k.slice(p.length + 1))}</b><span><small>vorher, ${uhr(a.vu)}</small>${a.v}</span><span><small>jetzt, ${uhr(a.ju)}</small>${a.j}</span><p><small>Quelle, die sich geändert hat</small>${warum(a)}</p></div>`).join('')}</div>`;
  }
  return { nimm, quellen, unterschied, gruppe: w => name(gruppe(w)), zahlen, get merk() { return M; } };
})();
window.LESUNG = LESUNG;
