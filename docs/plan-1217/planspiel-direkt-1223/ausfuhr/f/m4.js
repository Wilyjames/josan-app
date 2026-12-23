const t = {}; let t0 = Date.now(); const mal = (k) => { t[k] = Date.now() - t0; t0 = Date.now(); };
globalThis.ZIELERG = ZIELE.ziele.map((x) => ({ ziel: x, u: OZ.umkehrenFuer(EIN, x) })); mal("ziele");
const sl = OZ.schwachLauf(EIN); let r = null, n = 0; if (sl.lauf) { r = sl.lauf.next(); while (!r.done && Date.now() - t0 < 15000) { n++; r = sl.lauf.next(); } } globalThis.SCHWACH = { fertig: r && r.done, wert: r && r.value, welt: sl.welt, grund: sl.grund, schritte: n }; mal("schwach");
const ev = [{ art: "ausfall", personId: FAELLE.find((x) => x.id === "abgesagt-‹ORT-9fd3›").personId, von: "2026-12-25", bis: "2026-12-26" }, { art: "tuev_ab", fahrzeugId: "fbde3fc2-e302-4d83-9e32-e57290a294f0", ab: "2026-12-22" }]; globalThis.KRISEECHT = KRI.kriseRechnen(EIN, ev); mal("krise");
return leise({ t, ziele: ZIELERG.map((x) => [x.ziel.titel, x.u.satz, x.u.erreichbar]), schwach: { fertig: SCHWACH.fertig, n, w: kurz(SCHWACH.wert, 0, 3, 2) }, krise: kurz(KRISEECHT, 0, 2, 2) });
