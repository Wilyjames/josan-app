// 25.12.2026 — josan:stimme_ohr_1225. Aus den Lautwerten des Modells (je 80 ms : wie wahrscheinlich jedes Silbenstück ist) die Sätze, die gesagt sein können, bester zuerst.
// Ein Ohr allein schreibt « Wo ist Eo Sandmark » ; hier zählt mit, was es als Wort gibt und was in diesem Büro gesagt wird (Sätze, Namen, Baustellen). Rein, ohne Netz, ohne Speicher.
const LEER = 1024, ZEICHEN = /[^a-zäöüß0-9]/g;
export const EINST = Object.freeze({ alpha: 0.9, wort: 3, breite: 80, tiefe: 30, abstand: 14, getrennt: 2.2, lex: 1e-5, fremd: 1e-7, lang: 0.8, ende: 0.02, vorDex: 2 });

/** tokens.txt → die Stücke : { text, neu } ; `neu` : ein Wort beginnt. Satzzeichen zählen wie eine Pause. */
export function stueckeLesen(zeilen) {
  const s = zeilen.map((t) => { const neu = t.startsWith("▁"), text = t.replace(/▁/g, "").toLowerCase().replace(ZEICHEN, ""); return t === "<unk>" || t === "<blk>" ? null : text || t === "▁" ? { text, neu, paar: -1 } : null; });
  const da = new Map(); s.forEach((x, i) => { if (x && x.text) da.set((x.neu ? "_" : "") + x.text, i); }); s.forEach((x) => { if (x && x.text) { const p = da.get((x.neu ? "" : "_") + x.text); if (p != null) x.paar = p; } });
  return s;
}
const zaehle = (m, k, n) => m.set(k, (m.get(k) || 0) + n);
/** Was in diesem Haus gesagt wird. `saetze` : kleine Buchstaben, ohne Satzzeichen, Namen ganz ; `woerter` : das Wörterbuch (sortiert). */
//  Ein Bruchstück der Liste (« am montag von ») ist kein Satz : sein Ende und sein Anfang zählen nicht.
const HALB_ENDE = /(?:^| )(?:von|um|bis|in|auf|am|im|für|mit|bei|nach|ab|zum|zur|der|die|das|den|dem|des|ein|eine|einen|einem|als|und|oder|dass|ob|hat|ist|noch)$/, HALB_ANFANG = /^(?:um|von|bis|kalenderwoche|als|und|oder|auf|vom|uhr)(?: |$)/;
/** `klassen` : Wort → « {P} » oder « {O} » : ein Name wird überall erwartet, wo irgendein Name gesagt wird. */
export function modellBauen(saetze, woerter, klassen = new Map()) {
  const kl = (w) => klassen.get(w) || w, gross = new Map(); for (const k of klassen.values()) gross.set(k, (gross.get(k) || 0) + 1);
  const u = new Map(), b = new Map(), t = new Map(), bu = new Map(), tu = new Map(); let n = 0;
  for (const satz of saetze) { const w = ["<", "<", ...satz.split(" ").filter(Boolean).map(kl), ">"], ab0 = HALB_ANFANG.test(satz) ? 3 : 2, bis = HALB_ENDE.test(satz) ? w.length - 1 : w.length; for (let i = ab0; i < bis; i++) { zaehle(u, w[i], 1); n++; zaehle(b, w[i - 1] + " " + w[i], 1); zaehle(bu, w[i - 1], 1); zaehle(t, w[i - 2] + " " + w[i - 1] + " " + w[i], 1); zaehle(tu, w[i - 2] + " " + w[i - 1], 1); } }
  const eigen = [...new Set([...[...u.keys()].filter((x) => /^[a-zäöüß0-9]/.test(x)), ...klassen.keys()])].sort();
  const ab = (l, x) => { let a = 0, e = l.length; while (a < e) { const m = (a + e) >> 1; if (l[m] < x) a = m + 1; else e = m; } return a; };
  const beginnt = (l, x) => { const i = ab(l, x); return i < l.length && l[i].startsWith(x); }, drin = (x) => woerter[ab(woerter, x)] === x;
  const pre = new Map(), anfang = (x) => { let r = pre.get(x); if (r === undefined) { r = beginnt(eigen, x) ? 2 : beginnt(woerter, x) ? 1 : 0; pre.set(x, r); } return r; };
  const zahl = /^\d+$/, merk = new Map();
  const p = (w2, w1, w, E) => { const k = w2 + " " + w1 + " " + w; let r = merk.get(k); if (r !== undefined) return r;
    const W = kl(w), a1 = kl(w1), a2 = kl(w2), g = W === w ? 0 : -0.5 * Math.log(gross.get(W));
    const c3 = t.get(a2 + " " + a1 + " " + W) || 0, n3 = tu.get(a2 + " " + a1) || 0, c2 = b.get(a1 + " " + W) || 0, n2 = bu.get(a1) || 0, c1 = u.get(W) || 0;
    r = Math.log((n3 ? 0.55 * c3 / (n3 + 2) : 0) + (n2 ? 0.3 * c2 / (n2 + 4) : 0) + 0.1 * c1 / n + (w === ">" ? E.ende : c1 || drin(w) || zahl.test(w) ? E.lex : E.fremd)) - (w === ">" || c1 || drin(w) ? 0 : E.lang * w.length) + g; if (merk.size < 4e5) merk.set(k, r); return r; };
  const paar = (a, c) => b.has(kl(a) + " " + kl(c));
  /** Wie viel eines Satzes hier so gesagt wird : Anteil der Wortpaare, die in den Sätzen des Hauses stehen (0 … 1). */
  const vertraut = (text) => { const w = ["<", ...text.split(" ").filter(Boolean), ">"]; let g = 0; for (let i = 1; i < w.length; i++) if (paar(w[i - 1], w[i])) g++; return w.length > 2 ? g / (w.length - 1) : 0; };
  const ganze = [...new Set(saetze.filter((x) => !HALB_ENDE.test(x) && !HALB_ANFANG.test(x) && x.split(" ").length > 2))];
  return { p, anfang, vertraut, ganze, eigen, kennt: (w) => u.has(kl(w)) || drin(w), haus: (w) => u.has(w) || klassen.has(w), zu: (t) => paar(t.split(" ").at(-1), ">") };
}
const plus = (a, b) => (a === -Infinity ? b : b === -Infinity ? a : a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b)));

/** `lp` : Float32Array(T × 1025), Logarithmen. → [{ text, punkte, laut }], bester zuerst ; `laut` : nur der Klang, ohne das Haus. */
export function suchen(lp, stuecke, modell, einst = {}) {
  const E = { ...EINST, ...einst }, V = LEER + 1, T = lp.length / V;
  let strahl = new Map([["|", { text: "", teil: "", w1: "<", w2: "<", last: -1, pb: 0, pn: -Infinity, lm: 0, offen: 0 }]]);
  const fertigWort = (s) => { if (!s.teil) return s; return { text: s.text ? s.text + " " + s.teil : s.teil, teil: "", w2: s.w1, w1: s.teil, lm: s.lm + E.alpha * modell.p(s.w2, s.w1, s.teil, E) + E.wort, offen: 0 }; };
  const offen = (t) => { if (!t) return 0; const a = modell.anfang(t); return a === 2 ? 0 : a === 1 ? -E.alpha * E.vorDex : -E.alpha * (8 + E.lang * t.length); };
  const wert = (s) => plus(s.pb, s.pn) + s.lm + s.offen;
  for (let t = 0; t < T; t++) {
    const o = t * V; let max = -Infinity; for (let k = 1; k < V; k++) if (lp[o + k] > max) max = lp[o + k];
    if (lp[o + LEER] > -0.002) { for (const s of strahl.values()) { s.pb = plus(s.pb, s.pn) + lp[o + LEER]; s.pn = -Infinity; } continue; }   // Stille : nichts zu wählen
    const kand = new Map(); let ruhe = lp[o + LEER];
    let grenze = max - E.abstand; { const l = []; for (let k = 1; k < LEER; k++) if (lp[o + k] >= grenze) l.push(lp[o + k]); if (l.length > E.tiefe) { l.sort((a, b) => b - a); grenze = l[E.tiefe - 1]; } }
    for (let k = 1; k < LEER; k++) { const x = lp[o + k]; if (x < grenze) continue; const st = stuecke[k]; if (!st) { ruhe = plus(ruhe, x); continue; } if (!(kand.get(k) >= x)) kand.set(k, x); if (st.paar >= 0) { const y = Math.max(lp[o + st.paar], x - E.getrennt); if (!(kand.get(st.paar) >= y)) kand.set(st.paar, y); } }
    const neu = new Map(), leg = (key, basis, last, pb, pn) => { let s = neu.get(key); if (!s) { s = { ...basis, last, pb: -Infinity, pn: -Infinity }; neu.set(key, s); } s.pb = plus(s.pb, pb); s.pn = plus(s.pn, pn); };
    for (const [key, s] of strahl) {
      const alle = plus(s.pb, s.pn); leg(key, s, s.last, alle + ruhe, -Infinity); let ganz = null;
      for (const [k, x] of kand) {
        const st = stuecke[k], frisch = k === s.last ? s.pb : alle; if (k === s.last) leg(key, s, k, -Infinity, s.pn + x);
        if (frisch === -Infinity) continue;
        let z; if (st.neu) { ganz ||= fertigWort(s); z = { text: ganz.text, teil: st.text, w1: ganz.w1, w2: ganz.w2, lm: ganz.lm, offen: offen(st.text) }; } else { const tl = s.teil + st.text; z = { text: s.text, teil: tl, w1: s.w1, w2: s.w2, lm: s.lm, offen: offen(tl) }; }
        leg(z.text + "|" + z.teil + "|" + k, z, k, -Infinity, frisch + x);
      }
    }
    const l = [...neu.entries()]; for (const x of l) x[2] = wert(x[1]); l.sort((a, b) => b[2] - a[2]); strahl = new Map(); const best = l[0][2]; for (let i = 0; i < l.length && i < E.breite && l[i][2] > best - 25; i++) strahl.set(l[i][0], l[i][1]);
  }
  const aus = new Map(); for (const s of strahl.values()) { const f = fertigWort(s), laut = plus(s.pb, s.pn), a = aus.get(f.text); if (a) a.laut = plus(a.laut, laut); else aus.set(f.text, { text: f.text, laut, lm: f.lm + E.alpha * modell.p(f.w2, f.w1, ">", E) }); }
  return [...aus.values()].map((x) => ({ text: x.text, punkte: x.laut + x.lm, laut: x.laut })).sort((a, b) => b.punkte - a.punkte);
}

// ------------------------------------------------------------ was gemeint war, wenn es nur ähnlich klingt
//  Das Ohr schreibt, was es kennt : « Wo ist er nur heute » für « Wo ist Enno heute », « Wer ist Otto auf der Baustelle » bei einem französischen Akzent. Jede Stelle (ein bis drei Wörter) darf auch ein ähnlich klingendes
//  Wort oder ein Name dieses Hauses sein ; je weniger ähnlich, desto teurer. Den Ausschlag gibt der ganze Satz.
const KLANG = [[/tsch/g, "C"], [/sch/g, "S"], [/chs/g, "ks"], [/ch/g, "x"], [/ck/g, "k"], [/ph/g, "f"], [/th/g, "t"], [/dt/g, "t"], [/qu/g, "kv"], [/^st/, "St"], [/^sp/, "Sp"], [/v/g, "f"], [/w/g, "v"], [/tz|z/g, "ts"], [/ß/g, "s"], [/c/g, "k"], [/äu|eu/g, "O"], [/ei|ai|ey|ay/g, "A"], [/au/g, "U"], [/ie/g, "i"], [/([aeiouäöü])h/g, "$1"], [/ä/g, "e"], [/y/g, "ü"], [/er$/, "a"], [/(.)\1+/g, "$1"]];
export const klangVon = (w) => KLANG.reduce((x, [a, b]) => x.replace(a, b), w);
const VOKAL = "aeiouöüOAU", PAAR = new Set(["bp", "pb", "dt", "td", "gk", "kg", "fv", "vf", "sS", "Ss", "xS", "Sx", "xk", "kx", "gx", "xg", "mn", "nm", "bv", "vb"]);
const tausch = (a, b) => (a === b ? 0 : PAAR.has(a + b) ? 0.4 : VOKAL.includes(a) && VOKAL.includes(b) ? 0.5 : 1), weg = (c) => (c === "h" ? 0.35 : c === "a" || c === "r" || c === "e" ? 0.6 : 1);
export function klangWeit(a, b, grenze = 99) {
  let d = [0]; for (let j = 0; j < b.length; j++) d.push(d[j] + weg(b[j]));
  for (let i = 0; i < a.length; i++) { const n = [d[0] + weg(a[i])]; let min = n[0]; for (let j = 0; j < b.length; j++) { const x = Math.min(d[j] + tausch(a[i], b[j]), d[j + 1] + weg(a[i]), n[j] + weg(b[j])); n.push(x); if (x < min) min = x; } if (min > grenze) return 99; d = n; }
  return d[b.length];
}
export const WEGE = Object.freeze({ gamma: 3.2, sockel: 1.5, anteil: 0.45, breite: 24, satz: 8 });
/** `hyp` : [{ text, laut }] aus suchen() → dieselbe Form, mit den gemeinten Wörtern. */
export function gemeint(hyp, modell, einst = {}, wegEinst = {}) {
  const E = { ...EINST, ...einst }, W = { ...WEGE, ...wegEinst }; modell.klaenge ||= modell.eigen.filter((w) => w.length > 1 && w !== ">").map((w) => [w, klangVon(w)]); const nah = modell.nah ||= new Map(), aus = new Map();
  const aehnlich = (roh) => { let l = nah.get(roh); if (l) return l; l = []; const k = klangVon(roh); if (k.length > 1) for (const [w, kw] of modell.klaenge) { if (Math.abs(kw.length - k.length) > 3) continue; const max = W.anteil * Math.max(k.length, kw.length), d = klangWeit(k, kw, max); if (d <= max && w !== roh) l.push([w, d]); } l.sort((a, b) => a[1] - b[1]); l = l.slice(0, 20); nah.set(roh, l); return l; };
  for (const h of hyp.slice(0, W.satz)) {
    const w = h.text.split(" ").filter(Boolean); let stufen = Array.from({ length: w.length + 1 }, () => new Map()); stufen[0].set("< <", { text: [], w1: "<", w2: "<", p: h.laut, neu: 0 });
    for (let i = 0; i < w.length; i++) {
      const hier = [...stufen[i].values()].sort((a, b) => b.p - a.p).slice(0, W.breite);
      for (let n = 1; n <= 3 && i + n <= w.length; n++) { const roh = w.slice(i, i + n).join(""), l = aehnlich(roh).map(([x, d]) => [x, W.sockel + W.gamma * d]); if (n === 1) l.push([roh, 0]); else if (modell.haus(roh)) l.push([roh, 0.3]);
        for (const s of hier) for (const [x, kosten] of l) { const p = s.p - kosten + E.alpha * modell.p(s.w2, s.w1, x, E) + E.wort, k = s.w1 + " " + x, z = stufen[i + n], a = z.get(k); if (!a || p > a.p) z.set(k, { text: [...s.text, x], w1: x, w2: s.w1, p, neu: s.neu + kosten }); } }
    }
    for (const s of stufen[w.length].values()) { const t = s.text.join(" "), p = s.p + E.alpha * modell.p(s.w2, s.w1, ">", E), a = aus.get(t); if (!a || p > a.punkte) aus.set(t, { text: t, punkte: p, laut: h.laut, neu: s.neu }); }
  }
  return [...aus.values()].sort((a, b) => b.punkte - a.punkte);
}

/** Klingt das Ganze wie EIN Satz, der hier gesagt wird (« was siehst du wie tisch » : « was ist heute wichtig ») ? → die nächsten Sätze, in derselben Form wie gemeint(). Ein Akzent verbiegt oft jedes Wort ein wenig, den Satz aber nicht. */
export const SATZ = Object.freeze({ gamma: 2.1, sockel: 3, anteil: 0.34 });
export function satzNah(hyp, modell, einst = {}, satzEinst = {}) {
  const E = { ...EINST, ...einst }, Z = { ...SATZ, ...satzEinst }, aus = new Map(); modell.satzKlang ||= modell.ganze.map((x) => [x, x.split(" ").map(klangVon).join("")]);
  for (const h of hyp) { const k = h.text.split(" ").map(klangVon).join(""); if (k.length < 8) continue; let max = Z.anteil * k.length;
    const l = []; for (const [x, kx] of modell.satzKlang) { if (Math.abs(kx.length - k.length) > max * 1.4) continue; const d = klangWeit(k, kx, max); if (d <= max) l.push([x, d]); }
    l.sort((a, b) => a[1] - b[1]); for (const [x, d] of l.slice(0, 6)) { const w = x.split(" "); let lm = 0, a = "<", b = "<"; for (const y of [...w, ">"]) { lm += E.alpha * modell.p(a, b, y, E); a = b; b = y; } const neu = Z.sockel + Z.gamma * d, p = h.laut - neu + lm + E.wort * w.length, da = aus.get(x); if (!da || p > da.punkte) aus.set(x, { text: x, punkte: p, laut: h.laut, neu, satz: d / k.length }); } }
  return [...aus.values()].sort((a, b) => b.punkte - a.punkte);
}
export const WAHL = Object.freeze({ frei: 0.35, haus: 0.8, halb: 0.6 });
/** Der ganze Weg : → { text, haus, anteil, wege } ; `haus` : ein Satz, wie er hier gesagt wird ; `wege` : die Lesarten, beste zuerst ({ text, punkte }). Ein freier Satz bleibt, wie er klingt. */
export function verstehen(lp, stuecke, modell, einst = {}, wegEinst = {}) {
  const eng = suchen(lp, stuecke, modell, einst), offen = suchen(lp, stuecke, modell, { ...einst, alpha: WAHL.frei, wort: 2 }), g0 = gemeint([...eng.slice(0, 8), ...offen.slice(0, 4)], modell, einst, wegEinst);
  const m = new Map(g0.map((x) => [x.text, x])); for (const x of satzNah([...offen.slice(0, 2), ...eng.slice(0, 2)], modell, einst, wegEinst.ganz)) { const a = m.get(x.text); if (!a || x.punkte > a.punkte) m.set(x.text, x); } const g = [...m.values()].sort((a, b) => b.punkte - a.punkte);
  const a = g.length ? modell.vertraut(g[0].text) : 0; if (a >= WAHL.haus) return { text: g[0].text, haus: true, anteil: a, wege: g.slice(0, 5) };
  const e = eng[0] ? modell.vertraut(eng[0].text) : 0, l = e >= WAHL.halb ? eng : offen, text = (l[0] || { text: "" }).text, w = text.split(" ").filter(Boolean), fremd = w.filter((x) => !modell.kennt(x)).length;
  //  Mehr als jedes vierte Wort gibt es gar nicht : das ist kein Satz. `nah` : was hier so ähnlich gesagt wird.
  return { text, haus: false, anteil: e, wege: l.slice(0, 5), unklar: w.length > 0 && fremd / w.length > 0.25, nah: g.filter((x) => modell.vertraut(x.text) >= WAHL.halb).slice(0, 4) };
}
