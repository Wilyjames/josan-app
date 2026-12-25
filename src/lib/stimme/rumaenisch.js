// ============================================================
//  RUMÄNISCH MIT EINEM ITALIENISCHEN OHR (FONCTIONS-2, 24.12.2026). Es gibt kein kleines rumänisches Modell für das Telefon ; Whisper « small » verstand 19 von 60 Sätzen und läuft dort nicht.
//  Rumänisch klingt dem Italienischen nah. Also bekommt das kleine italienische Modell die Sätze des Berufs in italienischen Stücken (« lucrez mâine » : « luc reza maine ») und hört NUR darin ;
//  der Weg zurück setzt die Stücke wieder zu rumänischen Wörtern zusammen, bevorzugt in Folgen, die in einem Satz des Berufs stehen. PUR, ohne Netz.
//  Grenze : ein Wort, das in keinem Satz steht, kann es nicht hören.
// ============================================================
import { fehler } from "../assistent/namen1224.js";
import { saetzeDer } from "./hausSprachen.js";

/** Ein rumänisches Wort in italienischer Schreibung. */
const italienisch = (l) => l.replace(/ș(?=[eiî])/g, "sc").replace(/ș/g, "sci").replace(/ț/g, "z").replace(/[ăâ]/g, "a").replace(/î/g, "i").replace(/j(?=[ei])/g, "g").replace(/j/g, "gi").replace(/h/g, (_m, i, a) => (/[cg]/.test(a[i - 1] || "") ? "h" : "")).replace(/x/g, "cs").replace(/k/g, "c").replace(/y/g, "i");
/** Laute, die Italienisch nicht hat (â, î, ă, h, oa) : mehrere Schreibungen, die nächste zuerst. */
function schreibungen(wort) {
  const l = wort.toLowerCase().normalize("NFC").replace(/-/g, ""), aus = [italienisch(l)];
  if (/[âî]/.test(l)) for (const v of ["i", "u", "e", "o"]) aus.push(italienisch(l.replace(/c(?=[âî])/g, /[ie]/.test(v) ? "ch" : "c").replace(/[âî]/g, v)));
  if (l.includes("ă")) aus.push(italienisch(l.replace(/ă/g, "e")), italienisch(l.replace(/ă/g, "o")));
  if (/h/.test(l) && !/[cg]h/.test(l)) aus.push(italienisch(l.replace(/h/g, "c")));
  if (l.startsWith("e")) aus.push(`i${italienisch(l)}`);
  if (l.includes("oa")) aus.push(italienisch(l.replace(/oa/g, "ua")), italienisch(l.replace(/oa/g, "o")));
  if (l.includes("un")) aus.push(italienisch(l.replace(/un/g, "on")));
  return [...new Set(aus)];
}
const MIT = "([bcdfglmnprstvz])", ENDEN = [[new RegExp(`${MIT}$`), "$1o"], [new RegExp(`${MIT}$`), "$1e"], [new RegExp(`${MIT}$`), "$1i"], [new RegExp(`${MIT}$`), "$1a"], [/a$/, "à"], [/e$/, "è"], [/e$/, "é"], [/i$/, "ì"], [/o$/, "ò"], [/u$/, "ù"], [new RegExp(`([aeiou])${MIT}([aeiou])`), "$1$2$2$3"], [new RegExp(`${MIT}\\1`), "$1"], [/z/, "zz"]];

/** kennt(wort) : steht es im italienischen Modell ? → { saetze, zurueck(text) } */
export function rumaenischListe(kennt) {
  const merk = new Map(), saetzeRo = saetzeDer("ro");
  const eins = (t) => [...new Set([t, ...ENDEN.map(([x, y]) => t.replace(x, y))])].filter((x) => kennt(x) && !/^[bcdfglmnpqrstvz]$/.test(x)).map((x) => ({ x, p: (x === t ? 0 : 0.6) + (t.length < 2 ? 2.2 : t.length < 3 ? 1.2 : 0) }));
  /** Bis zu vier Weisen, ein Wort in Stücken zu sagen, die billigste zuerst. */
  const stuecke = (w) => {
    if (merk.has(w)) return merk.get(w); const alle = [], teil = new Map(), von = (t) => { if (!teil.has(t)) teil.set(t, eins(t)); return teil.get(t); };
    for (const [nr, l] of schreibungen(w).entries()) {
      const best = Array.from({ length: l.length + 1 }, () => []); best[0] = [{ p: 0, l: "" }];
      for (let i = 1; i <= l.length; i++) { const c = []; for (let j = Math.max(0, i - 12); j < i; j++) for (const b of best[j]) for (const e of von(l.slice(j, i))) c.push({ p: b.p + 1 + e.p, l: b.l ? `${b.l} ${e.x}` : e.x }); c.sort((a, b) => a.p - b.p); const da = new Set(); best[i] = c.filter((x) => !da.has(x.l) && da.add(x.l)).slice(0, 3); }
      for (const x of best[l.length]) alle.push({ p: x.p + (nr ? 0.4 : 0), l: x.l });
    }
    const da = new Set(), aus = alle.sort((a, b) => a.p - b.p).filter((x) => !da.has(x.l) && da.add(x.l)).slice(0, 4); merk.set(w, aus); return aus;
  };
  const saetze = [], paare = new Set(), worte = new Map();
  for (const s of saetzeRo) {
    const w = s.split(" "); if (w.some((x) => !stuecke(x).length)) continue;
    for (let k = 0; k < 4; k++) saetze.push(w.map((x) => { const st = stuecke(x); return st[Math.min(k, st.length - 1)].l; }).join(" "));
    ["<", ...w].forEach((x, i) => paare.add(`${x} ${w[i] || ">"}`)); for (const x of w) if (!worte.has(x)) worte.set(x, stuecke(x).map((y) => ({ k: y.l.replace(/ /g, ""), p: y.p })));
  }
  const tafel = [...worte].flatMap(([w, l]) => l.map((x) => ({ ...x, w }))), nah = new Map();
  /** Welche rumänischen Wörter können diese Stücke sein ? */
  const kandidaten = (h) => {
    if (nah.has(h)) return nah.get(h); const k = new Map();
    for (const x of tafel) { const n = Math.max(h.length, x.k.length), max = n < 4 ? 0 : Math.floor(n * 0.34); if (Math.abs(x.k.length - h.length) > max) continue; const e = fehler(h, x.k, max); if (e > max) continue; const c = 0.1 + (e / n) * 3 + Math.min(0.3, x.p * 0.05); if (!k.has(x.w) || c < k.get(x.w)) k.set(x.w, c); }
    nah.set(h, k); return k;
  };
  const zurueck = (text) => {
    const t = String(text || "").split(" ").filter((x) => x && x !== "[unk]"), n = t.length, st = Array.from({ length: n + 1 }, () => new Map()); st[0].set("<", { p: 0, l: [] });
    for (let i = 0; i < n; i++) for (const [letztes, q] of st[i]) for (let j = i + 1; j <= Math.min(n, i + 6); j++) {
      const h = t.slice(i, j).join(""), k = kandidaten(h), setze = (w, c, l) => { const p = q.p + c, o = st[j].get(w); if (!o || p < o.p) st[j].set(w, { p, l }); };
      for (const [w, c] of k) setze(w, c + (paare.has(`${letztes} ${w}`) ? 0 : 0.7), [...q.l, w]); if (j === i + 1) setze(h, 2.3, [...q.l, h]);
    }
    let b = null; for (const [w, q] of st[n]) { const p = q.p + (paare.has(`${w} >`) ? 0 : 0.35); if (!b || p < b.p) b = { p, l: q.l }; } return b ? b.l.join(" ") : "";
  };
  return { saetze, zurueck };
}
