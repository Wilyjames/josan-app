const zeit = {}; let t0 = Date.now(); const mal = (k) => { zeit[k] = Date.now() - t0; t0 = Date.now(); };
const T = await L("/src/modules/v2/kern/appTor.js"); const Z = await L("/src/lib/v2Zufuhr.js");
T.appTorSetzen({ v2Zufuhr: () => Promise.resolve(Z) }); mal("tor");
const W = await L("/src/modules/v2/anschluss/wocheSelbst1221.js"); const AS = await L("/src/modules/v2/anschluss/appStand.js");
const sch = await L("/src/modules/v2/anschluss/schalter.js");
const ok = await W.wocheSelbstAnstossen({ sofort: true, an: () => true, darf: () => true }); mal("woche");
const s = AS.appStand();
const art = (v) => (v == null ? "null" : Array.isArray(v) ? "[" + v.length + "]" : typeof v === "object" ? Object.keys(v).slice(0, 9).join(",") : String(v).slice(0, 20));
globalThis.AS = AS;
const SI = await L("/src/modules/v2/anschluss/sicht.js"); let leser = null; try { leser = SI.aktuellerLeser(); } catch (e) { leser = String(e); }
return { zeit, ok, echt: sch.v2EchteDatenAn(), stand: s ? Object.fromEntries(Object.entries(s).map(([k, v]) => [k, art(v)])) : null, leser: leser && typeof leser === "object" ? { keys: Object.keys(leser), darf: leser.darf, profile: leser.profile } : leser, tor: typeof T.appTorTeil("supabase"), info: INFO() };
