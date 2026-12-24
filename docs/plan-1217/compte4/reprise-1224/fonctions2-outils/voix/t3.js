window.probe3 = async () => { const t0 = performance.now(); const w = new Worker("/vosk-worker.js"); const ev = []; const warte = (f) => new Promise((ok, no) => { const h = (e) => { if (e.data.event === "error") { w.removeEventListener("message", h); no(new Error(e.data.error)); } else if (f(e.data)) { w.removeEventListener("message", h); ok(e.data); } }; w.addEventListener("message", h); });
  w.addEventListener("message", (e) => { if (e.data.event === "ladeteil") ev.push(e.data.teil + "/" + e.data.teile); });
  w.postMessage({ action: "load", modelUrl: "/modell.tar.gz#3" }); await warte((d) => d.event === "load"); const t1 = performance.now(); const aus = [];
  for (const f of ["/s00.wav", "/s10.wav"]) { const b = await (await fetch(f)).arrayBuffer(); const f32 = Float32Array.from(new Int16Array(b.slice(44)), (x) => x * 1); const id = "r" + aus.length; const teil = [];
    const h = (e) => { if (e.data.event === "partialresult") teil.push(e.data.result.partial); }; w.addEventListener("message", h);
    w.postMessage({ action: "create", recognizerId: id, sampleRate: 16000 }); w.postMessage({ action: "set", recognizerId: id, key: "words", value: true }); const ta = performance.now();
    for (let i = 0; i < f32.length; i += 4000) { const c = f32.slice(i, i + 4000); w.postMessage({ action: "audioChunk", recognizerId: id, data: c, sampleRate: 16000 }, [c.buffer]); }
    w.postMessage({ action: "retrieveFinalResult", recognizerId: id }); const r = await warte((d) => d.event === "result" && d.recognizerId === id); w.removeEventListener("message", h);
    aus.push({ text: r.result.text, conf: (r.result.result || []).map((x) => x.conf.toFixed(2)).join(" "), ms: Math.round(performance.now() - ta), vorlaeufig: [...new Set(teil)].slice(0, 4) }); w.postMessage({ action: "remove", recognizerId: id }); }
  w.postMessage({ action: "terminate" }); return { ladeMs: Math.round(t1 - t0), teile: ev, aus }; };
