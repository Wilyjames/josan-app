/* ---------- LEITSTAND, C und G: neun Instrumente, eine Form (ZWILLING-LEITSTAND-1226.md ; Schalter zwilling:leitstand_1226, LEIT.an) ----------
   Hier wird nichts entschieden und nichts nachgerechnet: Stufe, Schwelle, Sinn, „seit gestern“ und Lücken kommen aus dem gemeinsamen Modul der App (leitstand/instrumente1226.js, über KERN).
   Diese Datei holt nur die Zahlen der Motoren, zeigt sie im Band und oben in der Ansicht, und legt die genaue Liste darunter: so viele Zeilen, wie die Zahl sagt. */
const LEITI = window.LEITI = (() => {
  if (!LEIT.an || typeof KERN.instrument !== 'function') return { an: false };
  const L = x => (Array.isArray(x) ? x : []), rein = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;'), JZ = () => ZUSATZ.kern.jetzt, heute = () => ZUSATZ.kern.heute, ART = KERN.INSTRUMENTE, WORT = KERN.STUFENWORT;
  const FARBE = { gut: C.mint, achten: C.gelb, handeln: C.rot, rechnet: C.lila, fehlt: C.soft, zu: C.soft }, gross = t => t && t[0].toUpperCase() + t.slice(1);
  const wann = t => (t <= JZ() ? 'läuft schon' : `${gross(KERN.tagWort(t, JZ()))}, ${KERN.berlinTeile(t).uhr} Uhr`), schicht = (x, gr) => ({ t: rein(x.bn || 'Baustelle ohne Namen'), u: [wann(x.von), rein(gr)].filter(Boolean).join(' · '), do: x.d >= 0 && OBJ[x.d] ? 'dingX:' + x.d : '' });
  const plan = () => KOMB()[0] || null, namen = s => L(s.bes).filter(p => p.p >= 0).map(p => NM(p.p));

  /* ---- EINE Lage der Woche: Was der Rechner offen findet, steht auch in der Tafel als „in Gefahr“, nie als „sicher“ (KERN.eineLage). Nur der echte Stand, nie eine Annahme ---- */
  let OFFEN = null, lageAlt = null, lageNeu = null;
  const offenLesen = () => { if (AN.zahl()) return false; const z = R.ziel('woche'); if (!z || !z.gelesen) return false; const eo = ZUSATZ.kern.eo || {}, l = [...L(z.stunden).filter(x => x.off > 0).map(x => ({ ...x, gr: x.art === 'fahrzeug' ? 'Fahrzeug fehlt' : 'Person fehlt' })), ...STUNDEN.ohneFn().l.map(x => ({ ...x, gr: 'niemand eingeteilt, Funktion fehlt' }))]
      .map(x => { const d = eo[x.id] == null ? -1 : eo[x.id]; return { d, bn: x.bn, von: x.von, bis: x.bis, tag: KERN.tagVon(x.von), std: d >= 0 && OBJ[d] ? OBJ[d].s : 0, gr: x.gr, f: '' }; }), k = l.map(x => x.d).join(); if (OFFEN && OFFEN.k === k) return false; OFFEN = { k, l }; lageAlt = null; return true; };
  const DIESE = () => ({ sonntag: RECHNER.stand().sonntag });   // eine Schicht nach Sonntag zählt nicht zu dieser Woche, wie in Wilys Antwort (SMART-2, 26.12.)
  let gefAlt = null, gefNeu = null, gefO = null; KLAR.gefMit(g => { if (!OFFEN) return g; if (gefAlt !== g || gefO !== OFFEN) { gefAlt = g; gefO = OFFEN; gefNeu = KERN.eineLage({ rot: g, gelb: [], ok: [], n: g.length }, OFFEN.l, DIESE()).rot; } return gefNeu; });
  UEBER.eineLage(A => { if (!A || !OFFEN) return A; if (lageAlt !== A) { lageAlt = A; lageNeu = KERN.eineLage(A, OFFEN.l, DIESE()); } return lageNeu; });

  /* ---- die Fakten je Motor: [Fakten, Liste je Maß] ---- */
  const FAKT = [
    () => { const q = zielSchritte(), y = MZ(), o = STUNDEN.ohneFn({ id: y.id, ids: y.ids0 }), b = q.n.length ? Math.min(...q.n.map(ANFAHRT.bis)) : null, tag = b == null ? '' : KERN.tagVon(b);
      return [{ offen: ZIELP.offenVon(y), geht: q.n.length > 0, jetzt: b != null && b <= JZ(), heute: b != null && tag <= heute(), bis: b == null ? '' : `${KERN.tagWort(b, JZ())} ${KERN.berlinTeile(b).uhr} Uhr` }, () => { const eo = ZUSATZ.kern.eo || {}; return [...L(q.z.stunden).filter(x => x.off > 0).map(x => schicht({ ...x, d: eo[x.id] == null ? -1 : eo[x.id] }, x.art === 'fahrzeug' ? 'Fahrzeug fehlt' : 'Person fehlt')), ...o.l.map(x => schicht(x, 'Funktion fehlt'))]; }]; },
    () => { const A = UEBER.lage(), G = STUNDEN.gefahr(); return [{ gefahr: G.n, ohneZusage: G.gelb, schichten: A.n }, m => (m === 'gefahr' ? L(G.rot).map(x => schicht(x, x.gr)) : m === 'zusage' ? A.gelb.map(x => schicht(x, 'Zusage fehlt')) : L(A.ok).map(x => schicht(x, 'zugesagt')))]; },
    () => { const e = RE.m.folgen.e, l = L(e.li), alt = q => /überfällig/.test(q[4] || ''); return [{ offen: +e.v, gelesen: l.length, ueberfaellig: l.filter(alt).length }, () => [...l.filter(alt), ...l.filter(q => !alt(q))].map(q => ({ t: rein(q[0]), u: [rein(String(q[4] || '').replace(/, 00:00 Uhr/, '')), rein(q[1]), (d => (d ? 'dran: ' + rein(d[1]) : ''))(L(q[5]).find(d => d[2] === 'handelt'))].filter(Boolean).join(' · ') }))]; },
    () => { const w = R.woche(), k = plan(); return [{ noetig: !!STUNDEN.abJetzt(w) || STUNDEN.ohneFn().n > 0 || STUNDEN.gefahr().n > 0, geloest: k ? k.x.wahl.length : 0, restMin: k && k.of > .04 ? k.of * 60 : 0 }, () => (k ? k.x.wahl.slice().sort((a, b) => a.von - b.von).map(s => schicht({ ...s, d: (ZUSATZ.kern.eo || {})[s.id] ?? -1 }, namen(s).join(', ') || (s.fz && s.fz.f >= 0 ? 'Fahrzeug ' + FZN(s.fz.f) : ''))) : [])]; },
    () => { const h = R.halt(), o = h.p.filter(x => x.verl), k = h.p.filter(x => !x.verl), z = x => ({ t: rein(x.art === 'person' ? NM(x.i) : x.art === 'fahrzeug' ? 'Fahrzeug ' + FZN(x.i) : x.hn ? 'Unterkunft ' + x.hn : 'Ausfall'), u: [`${zahl(x.n, 'Schicht hängt', 'Schichten hängen')} daran`, rein(L(x.bn).slice(0, 2).join(', '))].filter(Boolean).join(' · ') }); return [{ geprueft: h.n, ohneErsatz: o.length, ungefragt: k.length }, m => (m === 'ohne' ? o : m === 'ungefragt' ? k : []).slice().sort((a, b) => b.verl - a.verl || b.betr - a.betr).map(z)]; },
    () => { const da = r => !L(r.l).length || L(r.l).some(x => !x.bis || x.bis > JZ()), l = i => VORAUSK.liste(i).filter(da), H = [...l(0), ...l(1)], W = l(2), u = +((RE.m.kommt || {}).k || {}).ue || 0; return [{ heute: H.length, woche: W.length, vorbei: u }, m => (m === 'heute' ? H : m === 'woche' ? W : []).map(r => ({ t: rein(r.t), u: rein(r.folge || (r.tun ? 'zu tun: ' + r.tun : '')), do: MKLAR.an ? MKLAR.zielV(r) : '' }))]; },
    () => { const o = plan(), k = o ? KOSTEN.von(o.x) : null, geld = KOSTEN.darf(); if (!k) return [{ geld }, () => []]; const U = k.U; return [{ plan: true, geld, euro: k.eur, km: k.km, grenze: S.zd, ohneKm: U[0], ohnePreis: U[1], ohneBett: U[2], ohneWechsel: U[3] },
      () => [...k.z.map(q => ({ t: rein(`${NM(q.p)} nach ${q.bn}`), u: `${zahl(q.fahrten, 'Fahrt', 'Fahrten')}, ${q.km == null || !q.km ? 'Entfernung fehlt' : Math.round(q.km).toLocaleString('de-DE') + ' km'}`, w: geld ? (q.eur == null ? 'fehlt' : KOSTEN.zahlE(q.eur)) : '' })), ...(geld && k.bettEur ? [{ t: 'Unterkunft', u: zahl(k.naechte, 'Nacht', 'Nächte'), w: KOSTEN.zahlE(k.bettEur) }] : []), ...(k.wechsel ? [{ t: 'Fahrzeugwechsel', u: `${k.wechsel} im Plan`, w: geld ? (k.wechselEur == null ? 'fehlt' : KOSTEN.zahlE(k.wechselEur)) : '' }] : [])]]; },
    () => { const l = MA.map((_, i) => i).filter(i => (GED.erfahrung(i) || {}).abzug > 0), k = plan(), P = new Set(k ? k.x.p : []); return [{ personen: l.length, imPlan: l.filter(i => P.has(i)).length }, () => l.slice().sort((a, b) => P.has(b) - P.has(a) || GED.erfahrung(b).abzug - GED.erfahrung(a).abzug).map(i => ({ t: rein(NM(i)), u: rein(GED.erfahrung(i).satz) + (P.has(i) ? ' Steht im Plan.' : '') }))]; },
    () => { const s = AUTO.stand(), A = ZUSATZ.ged.auto.auftraege, du = RE.m.selbst.a.du || {}; return [{ pause: s.z === 2, warten: A.status.wartet_ja || 0, einzeln: 0, naechster: du.n || '' }, () => []]; },
  ];
  /* Was der Motor sagt, bleibt Bedingung: rechnet er, ist er zu oder nicht gelesen, gibt es keine Zahl. q = das Ergebnis des Motors (motoren-vorn.js, ERG) */
  const LISTE = [], I = ART.map(a => KERN.instrument(a, null, { ohne: 'rechnet' }));
  const erg = (i, q) => {
    let x = null, l = null; const ohne = q.s === 'rechnet' || q.s === 'zu' ? q.s : q.s === 'fehlt' && !q.z && !(i === 6 && plan()) ? 'fehlt' : i === 4 && !q.z ? 'fehlt' : '';
    if (!ohne) try { const [f, li] = FAKT[i](); x = KERN.instrument(ART[i], f); l = li; } catch (e) { console.warn('[leit-instrumente]', i, e); }
    if (!x) x = KERN.instrument(ART[i], null, { ohne: ohne || 'fehlt', grund: q.t || '' });
    const s = { handeln: 'ruft', achten: 'ruhig', gut: 'ruhig' }[x.stufe] || x.stufe; return { s, z: x.wert, e: x.einheit, t: x.sinn, I: x, l, w: WORT[x.stufe] };
  };

  /* ---- seit gestern: Zahl und Maß, je Profil auf diesem Gerät. Kein Betrag, kein Name. Nur der echte Stand von heute zählt ---- */
  const KEY = () => 'josan-ps-leitstand-' + S.profil, lies = () => { try { return JSON.parse(localStorage.getItem(KEY()) || 'null'); } catch (e) { return null; } }; let AB = null, abP = '';
  const ablage = () => { if (abP !== S.profil) { abP = S.profil; AB = lies(); } return AB; }, seit = x => (AN.zahl() ? null : KERN.trend(x, KERN.gestern(ablage(), x.art), heute()));
  const merke = () => { if (AN.zahl() || S.modus > 1 || S.bezug) return; const n = KERN.merken(ablage(), I, heute()); if (JSON.stringify(n) === JSON.stringify(AB)) return; AB = n; try { localStorage.setItem('josan-ps-leitstand-' + S.profil, JSON.stringify(n)); } catch (e) { /* ohne Speicher gibt es kein „seit gestern“ */ } };

  /* ---- das Schild im Band und sein Feld ---- */
  const kurzE = e => e.replace(' mindestens', ' mind.'), pkt = s => `<i class="lipkt" data-stufe="${s}"></i>`;
  const schild = (i, q, name) => { const x = q.I; I[i] = x; return `<span class="mvn">${pkt(x.stufe)}<b>${name}</b></span><span class="liw">${x.wert ? `<b>${x.wert}</b> <span>${kurzE(x.einheit)}</span>` : `<em>${x.stufe === 'zu' ? ico('lock') : x.stufe === 'rechnet' ? 'rechnet …' : x.stufe === 'achten' ? 'unbekannt' : BALD ? 'liest …' : 'fehlt'}</em>`}</span>${x.sinn && x.stufe !== 'rechnet' ? `<span class="lisn">${gross(x.sinn)}</span>` : ''}`; };   /* lisn: der Sinn steht nur im hohen Band (ohne zwilling:ruhe_1224), sonst im Feld */
  const alter = () => { const m = AUTO.stand().alter; return [`Stand ${UM} Uhr`, KERN.alterT(Number.isFinite(+m) ? +m : NaN)].filter(Boolean).join(', '); }, trendH = x => { const t = seit(x); return t ? `<span class="litr" data-besser="${t.besser == null ? '' : t.besser ? 1 : 0}">${t.d ? `<i>${t.d > 0 ? '↑' : '↓'}</i>` : ''}${t.text}</span>` : ''; };
  const satz = x => `${x.wert ? `<b>${x.wert} ${x.einheit}</b> ` : ''}${x.sinn}`, chip = x => `<span class="list" data-stufe="${x.stufe}">${pkt(x.stufe)}${gross(WORT[x.stufe])}</span>`;
  const blase = (i, q, name) => { const x = q.I, t = trendH(x); return `<p class="mvbn">${name}</p><p class="lib">${satz(x)}</p><p class="lib2">${chip(x)}${t}</p>${x.dazu ? `<p>${x.dazu}</p>` : ''}${x.luecken.map(l => `<p class="lil">${l.was}</p>`).join('')}<p id="mvbs">${alter()}</p>`; };

  /* ---- in der Ansicht: oben Wert, Sinn, Stufe ; unten die genaue Liste, was fehlt mit seinem Griff, die Schwelle, das Alter ---- */
  const GRIFF = { entfernung: () => 'mkOrt', preis: () => 'liGeld', bett: () => 'liGeld', wechsel: () => 'liGeld', vorgaenge: () => 'apLesen', auftraege: () => (ANTWAPP.da() ? 'antwAuf' : 'mkAuftrag') }, OFFENL = () => String(S.dt || '').split(',').includes('lialle');
  const kopf = (x, t = trendH(x)) => `<div class="lik" data-stufe="${x.stufe}"><p class="liz">${x.wert ? `<b>${x.wert}</b><span>${x.einheit}</span>` : ''}${chip(x)}</p><p class="lis">${x.wert ? x.sinn : gross(x.sinn)}${x.dazu ? `<small>${x.dazu}</small>` : ''}</p>${t}</div>`;
  const zeile = r => { const h = `<span>${r.t}${r.u ? `<small>${r.u}</small>` : ''}</span>${r.w ? `<b>${r.w}</b>` : ''}`; return r.do ? `<button type="button" class="lir" data-do="${r.do}">${h}${ico('next')}</button>` : `<div class="lir">${h}</div>`; };
  const fuss = (i, x) => {
    let l = []; const f = MOTV.stand[i].l; if (f && x.mass) try { l = f(x.mass); } catch (e) { console.warn('[leit-instrumente] Liste', i, e); } LISTE[i] = l; const auf = OFFENL(), zeig = auf ? l : l.slice(0, 3), geld = x.mass === 'euro' || x.mass === 'km';
    const G = x.luecken.map(q => { const d = (GRIFF[q.griff] || (() => ''))(); return `<div class="lig"><span>${q.was}</span>${d ? `<button type="button" class="mini" data-do="${d}">${q.knopf}${ico('next')}</button>` : ''}</div>`; }).join('');
    return `<div class="lif" data-liste="${l.length}">${l.length ? `<h3>${geld ? 'So setzt es sich zusammen' : l.length < x.zahl ? `Einzeln gelesen: ${l.length} von ${x.wert}` : `Diese ${x.zahl > 1 ? x.wert + ' ' : ''}${x.einheit}`.replace('Diese Vorgang', 'Dieser Vorgang').replace('Diese Ausfall', 'Dieser Ausfall')}</h3>${zeig.map(zeile).join('')}${l.length > 3 ? `<button type="button" class="limehr" data-do="liAlle">${auf ? 'Weniger zeigen' : `Alle ${l.length} zeigen`}</button>` : ''}` : ''}${G ? `<h3>Was noch fehlt</h3>${G}` : ''}<p class="lisw"><b>${x.schwelle}</b> ${x.warum}</p><p class="lisw">${alter()}</p></div>`;
  };
  ACT.liAlle = () => { const l = String(S.dt || '').split(',').filter(Boolean); S.dt = (l.includes('lialle') ? l.filter(k => k !== 'lialle') : [...l, 'lialle']).join(); tafelR(); };
  /* Die Angaben zum Geld stehen unter „Mehr“: aufklappen und dorthin */
  ACT.liGeld = () => { S.dt = [...new Set([...String(S.dt || '').split(',').filter(Boolean), 'mkmehr'])].join(); tafelR(); const e = [...document.querySelectorAll('#tafelR .zp-mehr h3')].find(x => x.textContent.startsWith('Annahmen der Probe zum Geld')); if (!e) return toast('Das gibt es in diesem Stand gerade nicht.'); for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; e.tabIndex = -1; e.scrollIntoView({ block: 'start' }); e.focus({ preventScroll: true }); };
  const mit = h => { const i = S.haus || S.einst || S.live || S.bezug || S.tour ? -1 : MOTV.offen(); if (i < 0 || !/<section class="zp/.test(h)) return h; const x = I[i] = (MOTV.stand[i] || {}).I || I[i], a = h.indexOf('</h2>'); if (a < 0) return h; h = h.slice(0, a + 5) + kopf(x) + h.slice(a + 5); const m = h.indexOf('<details class="zp-mehr"'), e = m < 0 ? h.indexOf('</section>') : m; return h.slice(0, e) + fuss(i, x) + h.slice(e); };
  const huelle = f => (...a) => { const h = f(...a); try { return mit(h); } catch (e) { console.warn('[leit-instrumente]', e); return h; } };
  pSim = huelle(pSim); pFolgen = huelle(pFolgen); pVoraus = huelle(pVoraus); pVerlauf = huelle(pVerlauf); pAuto = huelle(pAuto);
  /* „Heute noch“ steht bei den Fristen, vollständig ; die anderen Ansichten wiederholen es nicht. Eine Grenze, die überschritten ist (w), bleibt immer stehen */
  LEITKLAR = (i, q) => { const x = I[i]; if (!x || x.zahl == null) return q; const o = { ...q, h: '' }; if (i !== 8 && !q.w && (i !== 1 || x.mass === 'gefahr') && !(i === 5 && !x.zahl)) o.n = ''; if (i === 6 && x.mass === 'euro' && !q.w && x.zahl) o.a = ''; if (i === 8) o.n = String(q.n || '').replace(/^[\d.]+ Auftr\S+ warte\S* auf ein Ja\.\s*/, ''); return o; };
  /* jedes neue Ergebnis des Rechners: dieselbe Lage für alle, dann merken */
  const nach = () => { if (offenLesen() && window.FERTIG) { werte(); tafelR(); } if (MOTV.fertig) merke(); }; R.hoerer.push(nach); setTimeout(nach, 0);
  return { an: true, lageGelesen: () => !!OFFEN, erg, schild, blase, merke, FARBE, get instrumente() { return I; }, liste: i => LISTE[i] || [], alter };
})();
MOTV.leit();
