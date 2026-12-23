const t0 = Date.now(), H = "2026-12-22", P = "chefin"; const m = await L("/src/modules/planspiel1215/host/quellen.js"); const zeit = { modul: Date.now() - t0 };
const q = await m.quellenLesen({ profil: P, heute: H }); zeit.quellen = Date.now() - t0; const I = await L("/src/modules/planspiel1215/host/innen.js"); const st = await I.innenStammdatenLesen(); zeit.stamm = Date.now() - t0;
globalThis.Q = q; globalThis.ST = st; globalThis.I = I; globalThis.IQ = I.innenQuellen(q, { stammdatenMitarbeiter: st.mitarbeiter || null, baustellenNamen: st.carnet || null });
const art = (v) => (v == null ? "null" : Array.isArray(v) ? "[" + v.length + "]" : typeof v === "object" ? Object.keys(v).slice(0, 7).join(",") : String(v).slice(0, 20));
return { zeit, q: Object.fromEntries(Object.entries(q).map(([k, v]) => [k, art(v)])), iq: Object.fromEntries(Object.entries(IQ).map(([k, v]) => [k, art(v)])), info: INFO() };
