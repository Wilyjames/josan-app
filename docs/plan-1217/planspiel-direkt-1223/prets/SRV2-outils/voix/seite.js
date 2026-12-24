const hol = async (i) => new Float32Array(await (await fetch(`/a${i}.f32`)).arrayBuffer());
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
window.whisper = async (m) => {
  const w = new Worker("/w.js", { type: "module" }); w.onerror = (e) => { window.wf = e.message; };
  const frag = (x) => new Promise((r) => { w.onmessage = (e) => r(e.data); w.onerror = (e) => r({ fehler: "worker: " + e.message }); w.postMessage(x); });
  const o = { start: await frag({ lade: m }), saetze: [] }; if (o.start.fehler) return o;
  for (const i of [1, 2, 3]) o.saetze.push(await frag({ ton: await hol(i) })); return o;
};
window.vosk = async (url, liste) => {
  const t = performance.now(); let m;
  try { m = await Promise.race([Vosk.createModel(url), warte(500000).then(() => { throw Error("500 s"); })]); } catch (e) { return { start: { fehler: String(e) } }; }
  const o = { start: { ms: performance.now() - t }, saetze: [] };
  for (const i of [1, 2, 3]) {
    const ton = await hol(i), t0 = performance.now(), r = liste ? new m.KaldiRecognizer(16000, liste) : new m.KaldiRecognizer(16000), texte = []; let da;
    r.on("result", (x) => { texte.push(x.result.text); da?.(); });
    for (let k = 0; k < ton.length; k += 4000) { r.acceptWaveformFloat(ton.slice(k, k + 4000), 16000); await warte(Math.max(0, t0 + (k + 4000) / 16 - performance.now())); }
    const ende = performance.now(), n = texte.length; await new Promise((f) => { da = f; r.retrieveFinalResult(); setTimeout(f, 60000); });
    o.saetze.push({ ms: performance.now() - ende, text: texte.join(" ") }); r.remove();
  }
  return o;
};
