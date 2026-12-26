// 25.12.2026 — josan:ohr_server_1225. Was der Server gehört hat (T) und was das Gerät gehört hat (V), zusammen EIN Satz.
//  Der Server schreibt nach dem Klang und kennt weder die Namen noch die Sätze dieses Hauses (« Wo ist er nur heute » für « Wo ist Enno heute ») ; das kleine Ohr des Geräts kennt sie, irrt aber bei freien Sätzen.
//  Die Namen verlassen das Gerät nicht : gerichtet wird hier, NACH dem Text. Ist es nicht entschieden, stehen beide Lesarten zum Antippen. Rein, ohne Netz, ohne Speicher.
import { klangVon, klangWeit } from "./ohrSuche1225.js";
import { kernFuer, mitZahl } from "./kernSatz1226.js";
import { zahlGesagt } from "./ohrHaus1225.js";

export const GRENZE = Object.freeze({ geraet: 0.42, nahe: 0.3, fern: 0.45, weit: 0.62, gleich: 0.15, haus: 0.2, vor: 0.05, frage: 0.36, name: 0.3 });
export const klein = (t) => String(t || "").toLowerCase().normalize("NFC").replace(/\d+/g, (z) => ` ${zahlGesagt(Number(z))} `).replace(/[^a-zäöüß ]+/g, " ").replace(/\s+/g, " ").trim();
const klang = (w) => w.map(klangVon).join("").replace(/x|C/g, "S");
const weit = (a, b, grenze = 1) => { const n = Math.max(a.length, b.length, 1); return klangWeit(a, b, grenze * n) / n; };
/** Diese Worte ändern etwas : ein solcher Satz wird nie nur nach dem Klang eingesetzt, er wird gefragt. */
const TAT = /^(streich|lösch|stornier|lehn|genehmig|verschieb|tausch|ersetz|send|bestätig|entfern|kündig|nimm|setz|plan|trag|schreib|schick|erinner|ruf)/;

/** Whisper hängt manchmal fest (« was ich, was ich, was ich ») : das hat niemand gesagt. */
export const haengt = (t) => /(\b\S+(?: \S+){0,3})(?: \1){2,}(?: |$)/.test(klein(t));
//  Zahlen schreiben beide Ohren verschieden (« 04.01. », « null vier punkt null eins ») : sie zählen beim Vergleich nicht.
const ohneZahl = (w) => { const o = w.filter((x) => !/^(null|eins?|zwei|zwo|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|punkte?|uhr|\S*(zehn|zig|ßig|hundert))$/.test(x)); return o.length ? o : w; };
/** `haus` : ohrHaus(namen) ; `kennt(wort)` : gibt es das Wort (Wörterbuch des Geräts) ? Ohne Wörterbuch gilt jedes Wort. */
export function fernBauen(haus, namen = {}, kennt = null) {
  const kurz86 = kernFuer(false), { ganz: KERN_GANZ, kernNah } = kernFuer(!(namen.personen || []).length), { istKern } = kurz86, kernFern = (t) => kurz86.kernFern(t) || (KERN_GANZ === kurz86.ganz ? null : kernFuer(true).kernFern(t, 0.2));   // ohne Namen : die App der Mitarbeiter, mit der langen Liste ; fragen darf sie nur, was fast gleich klingt
  const art = new Map(haus.klassen), rufe = [], W = (x) => klein(String(x).replace(/\([^)]*\)/g, " ")).split(" ").filter(Boolean);
  for (const p of namen.personen || []) { const w = W(p); if (w.length) { rufe.push({ art: "{P}", w }); if (w.length > 1) rufe.push({ art: "{P}", w: [w[0]] }, { art: "{P}", w: w.slice(1) }); } }
  for (const o of [...(namen.baustellen || namen.orte || []), ...(namen.haeuser || [])]) { const w = W(o); if (w.length) { rufe.push({ art: "{O}", w }); if (w.length > 1 && w[0].length > 3) rufe.push({ art: "{O}", w: [w[0]] }); } }
  for (const r of rufe) r.k = klang(r.w);
  const lang = rufe.slice().sort((a, b) => b.w.length - a.w.length);
  /** Wörter → Stellen : { art, w } ; ein ganzer Name ist eine Stelle. */
  const stellen = (w) => { const aus = []; for (let i = 0; i < w.length;) { const r = lang.find((x) => x.w.every((y, k) => w[i + k] === y)); if (r) { aus.push({ art: r.art, w: r.w }); i += r.w.length; } else { aus.push({ art: art.get(w[i]) || w[i], w: [w[i]] }); i++; } } return aus; };
  const muster = new Map(), drei = new Set(), eigen = new Set();
  for (const s of [...haus.saetze, ...KERN_GANZ]) { const t = stellen(s.split(" ")); muster.set(t.map((x) => x.art).join(" "), t); const a = ["<", "<", ...t.map((x) => x.art), ">"]; for (let i = 2; i < a.length; i++) { drei.add(a[i - 2] + " " + a[i - 1] + " " + a[i]); eigen.add(a[i]); } }
  const fest = [...muster.values()].filter((t) => t.length > 1).map((t) => ({ t, frei: t.some((x) => x.art[0] === "{"), k: klang(t.flatMap((x) => x.w)) }));
  /** So sagt man es hier : 2 ein Satz der Liste, 1 jede Folge von drei Wörtern kommt vor, 0 fremd. */
  const hier = (w) => { const t = stellen(w), k = t.map((x) => x.art); if (muster.has(k.join(" "))) return 2; const a = ["<", "<", ...k, ">"]; for (let i = 2; i < a.length; i++) if (!drei.has(a[i - 2] + " " + a[i - 1] + " " + a[i])) return 0; return k.length > 2 ? 1 : 0; };
  const gibtEs = (w) => eigen.has(w) || art.has(w) || !kennt || kennt(w);
  /** Namen dieses Hauses, die im Text stehen oder so ähnlich klingen. */
  function namenIn(w, grenze = GRENZE.name) {
    const aus = []; for (let i = 0; i < w.length; i++) for (let n = 1; n <= 4 && i + n <= w.length; n++) { const f = w.slice(i, i + n), k = klang(f); if (k.length < 3 || f.every((x) => eigen.has(x) && !art.has(x))) continue; for (const r of rufe) { const d = weit(k, r.k, grenze); if (d <= grenze) aus.push({ i, n, r, d }); } }
    return aus.sort((a, b) => a.d - b.d || b.n - a.n);
  }
  /** Die Sätze des Hauses, die am ähnlichsten klingen ; Namen aus `namenHier` eingesetzt. */
  function naechste(k, namenHier, grenze) {
    const aus = []; for (const m of fest) { if (!m.frei) { if (Math.abs(m.k.length - k.length) > grenze * 1.6 * k.length) continue; const d = weit(k, m.k, grenze); if (d <= grenze) aus.push({ d, w: m.t.flatMap((x) => x.w) }); continue; }
      const f = m.t.filter((x) => x.art[0] === "{"); if (f.length > 1) continue; for (const r of namenHier) { if (r.art !== f[0].art) continue; const w = m.t.flatMap((x) => (x.art[0] === "{" ? r.w : x.w)), kw = klang(w); if (Math.abs(kw.length - k.length) > grenze * 1.6 * k.length) continue; const d = weit(k, kw, grenze); if (d <= grenze) aus.push({ d, w }); } }
    for (const x of aus) x.r = x.d - (istKern(x.w.join(" ")) ? 0.06 : 0); return aus.sort((a, b) => a.r - b.r).slice(0, 6);   // klingen zwei fast gleich, zuerst der häufige Satz (« heute krank » vor « am Mittwoch krank »)
  }
  /** Wie gut kennt dieses Haus den Satz ? 2, 1 (hier) ; 0 : lauter echte Wörter ; -1 : Wörter, die es nicht gibt. */
  const wert = (w) => { const h = hier(w); return h || (w.every(gibtEs) ? 0 : -1); };
  /** → { art: "gut" | "frage" | "schlecht" | "leer", text | meinst } ; `server` : der Text des Servers, unverändert ; `vomGeraet` : der des Geräts, unverändert. `V` : { text, gleich } oder null. */
  function zusammen(T, V, G = GRENZE) {
    const u = richten(T, V, G); if (u.art !== "gut" || u.vomGeraet) return u;   // `unsicher` : ein freier Satz, den kein Satz dieses Hauses und kein zweites Ohr bestätigt (assistent/voll1224/stimmtDas1226.js)
    const w = klein(u.text).split(" ").filter(Boolean); return hier(w) > 0 || (V && V.text && weit(klang(w), klang(klein(V.text).split(" "))) <= G.gleich) ? u : { ...u, unsicher: true };
  }
  function richten(T, V, G) {
    const t = (haengt(T) ? "" : klein(T)).split(" ").filter(Boolean), zwei = V && V.gleich && V.gleich.meinst ? V.gleich.meinst : null, v = V && V.text ? klein(V.text).split(" ").filter(Boolean) : [], kt = klang(t), kv = klang(v), seins = () => ({ art: "gut", text: T, server: true }), meins = () => ({ art: "gut", text: V.text, vomGeraet: true });
    if (!t.length) return zwei ? { art: "frage", meinst: zwei } : v.length && wert(v) >= 0 && (V.haus || hier(v)) ? meins() : { art: T ? "schlecht" : v.length ? "schlecht" : "leer" }; if (t.join("") === v.join("")) return seins();
    const wT = wert(t), wV = v.length ? (V.haus && !zwei ? 2 : wert(v)) : -2, d = v.length ? weit(klang(ohneZahl(t)), klang(ohneZahl(v))) : 0, nT = stellen(t).filter((x) => x.art[0] === "{"), nV = stellen(v).filter((x) => x.art[0] === "{");
    if (zwei && V.gleich.kern) {   // ein kurzer Satz, halb verstanden (kernSatz1226.js) : der Server darf wählen ; einen anderen Satz nur, wenn beide Ohren ihn frei so hörten
      const f = klang(klein(V.frei).split(" ")), m = [...new Set(zwei.map((y) => mitZahl(y, T)))], z = m.map((x) => ({ x, d: weit(kt, klang(klein(x).split(" "))) })).sort((a, b) => a.d - b.d); if (z[0].d <= 0.12 && (z.length < 2 || z[1].d - z[0].d >= G.vor)) return { art: "gut", text: klein(z[0].x) };
      const kurz = kernNah(T); if (kurz) return { art: "gut", text: kurz }; return wT >= 0 && weit(kt, f) <= 0.2 ? seins() : m.length < 2 ? { art: "frage", meinst: [m[0], T], gehoert: true, schlecht: true } : { art: "frage", meinst: m, schlecht: true };
    }
    if (zwei) {   // das Gerät schwankt zwischen zwei Sätzen : der Server entscheidet, wenn er deutlich näher an einem liegt
      const z = zwei.map((x) => ({ x, w: klein(x).split(" ") })).map((x) => ({ ...x, d: weit(kt, klang(x.w)), h: hier(x.w) })).sort((a, b) => a.d - b.d);
      if (wT === 2) return seins(); if (z[0].d <= G.geraet && z[1].d - z[0].d >= G.vor && z[0].h) return { art: "gut", text: z[0].w.join(" ") }; if (z[0].d <= G.weit) return { art: "frage", meinst: z.map((x) => x.w.join(" ")) };
    } else if (V && V.anderer) {   // das Gerät war im Lärm nur recht sicher : ein ganzer Satz vom Server gilt, sonst müssen beide ähnlich klingen ; nie allein nach dem Gerät
      return wT === 2 ? seins() : d <= G.nahe ? meins() : { art: "frage", meinst: [v.join(" "), wT >= 0 ? T : klein(V.anderer)], ...(wT >= 0 ? { gehoert: true } : {}), schlecht: true };
    } else if (wV > 0) {   // ein Satz dieses Hauses : er gilt, außer der Server hat ebenso klar einen anderen gehört
      if (wT < 1 || (wT === 1 && wV === 2 && d <= G.geraet) || (nV.length > nT.length && d <= G.geraet)) return d <= G.weit || wT < 0 ? meins() : { art: "frage", meinst: [v.join(" "), T], gehoert: true };
      return d <= G.gleich || nT.length >= nV.length ? seins() : { art: "frage", meinst: [v.join(" "), T], gehoert: true };
    }
    if (wT < 0 && wV === 0 && d <= 0.05 && t.length < 9) return meins();   // gleicher Klang, aber nur das Gerät schreibt echte Wörter (« Frey », « frei »)
    //  Das Gerät hat keinen Satz des Hauses : der Server führt ; nur Namen, und was hier sicher so gesagt wird, wird gerichtet.
    if (wT === 2) return seins(); const kurz = kernNah(T); if (kurz) return { art: "gut", text: kurz };
    const nahe = wT < 1 && !(v.length && weit(kt, kv) <= 0.12) ? kernFern(T) : null; if (nahe) return klein(nahe) === t.join(" ") ? seins() : { art: "frage", meinst: [nahe, T], gehoert: true, schlecht: true };   // ein kurzer Satz der Mitarbeiter, halb verhört : fragen statt Unsinn verschicken
    const w = t.slice(); let neu = false;
    for (const x of namenIn(t)) { const alt = w.slice(x.i, x.i + x.n); if (alt.includes(null) || alt.every((y) => art.has(y)) || (x.d > 0.12 && t.slice(x.i, x.i + x.n).every(gibtEs) && !v.some((y) => art.has(y)))) continue; for (let i = x.i; i < x.i + x.n; i++) w[i] = null; w[x.i] = x.r.w.join(" "); neu = true; }
    const rein = neu ? w.filter((x) => x != null).join(" ") : null, mit = () => (rein ? { art: "gut", text: rein } : seins()); if (wT === 1 || (rein && hier(rein.split(" ")))) return mit();
    const rufen = [...nV.map((x) => ({ art: x.art, w: x.w })), ...namenIn(t).slice(0, 4).map((x) => x.r)], nah = naechste(kt, rufen, G.frage), erst = nah[0], zweit = nah.find((x) => x !== erst && x.w.join(" ") !== erst.w.join(" "));
    const fremd = t.filter((x) => !gibtEs(x)).length, eigenes = t.every((x) => eigen.has(x) || art.has(x));
    if (erst && !eigenes) {
      const klar = !zweit || zweit.d - erst.d >= G.vor, kv2 = v.length ? weit(kv, klang(erst.w)) : 1;
      if (klar && (erst.d <= G.haus / 2 || (fremd && erst.d <= G.haus) || (erst.d <= G.haus * 1.3 && kv2 <= G.haus * 1.3)) && (!TAT.test(erst.w[0]) || TAT.test(t[0]))) return { art: "gut", text: erst.w.join(" ") };
      if (fremd || erst.d <= G.haus) return fremd && zweit ? { art: "frage", meinst: [erst.w.join(" "), zweit.w.join(" ")], schlecht: true } : { art: "frage", meinst: [erst.w.join(" "), T], gehoert: true, schlecht: fremd > 0 };
    }
    //  Zwei Ohren, zwei ganz verschiedene Sätze : dann stimmt fast immer keiner. Nie Unsinn als Frage.
    if ((d > G.fern && !(fremd === 0 && (T.match(/\d+/g) || []).length > 1)) || (fremd && d > G.nahe)) return nah.length > 1 && zweit ? { art: "frage", meinst: [erst.w.join(" "), zweit.w.join(" ")], schlecht: true } : { art: "schlecht", text: T };
    return fremd / t.length > 0.3 && t.length < 9 ? { art: "schlecht", text: T } : mit();
  }
  return { zusammen, hier, namenIn, naechste };
}
