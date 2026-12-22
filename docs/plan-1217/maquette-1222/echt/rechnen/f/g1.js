const V = await L("/src/lib/verlauf.js"); const R = await L("/src/lib/rechte.js"); const RS = await L("/src/lib/rechteSpeicher.js");
V.setVerlaufAkteur ? V.setVerlaufAkteur({ name: "Geschäftsführung", rolle: "chefin", drole: "chefin" }) : null; R.setRechteProfil("chefin");
let rl = null; try { rl = await R.rechteLaden(SB); } catch (e) { rl = String(e && e.message || e); }
const Z = await L("/src/lib/v2Zufuhr.js"); let zu = null; try { zu = await Z.v2ZusatzLaden({ an: () => true, sofort: true }); } catch (e) { zu = String(e); }
const s = AS.appStand(); const art = (v) => (v == null ? "null" : Array.isArray(v) ? "[" + v.length + "]" : typeof v === "object" ? Object.keys(v).slice(0, 6).join(",") : String(v).slice(0, 20));
const ZL = await L("/src/modules/zwillingZustand/laden.js"), ZZ = await L("/src/modules/zwillingZustand/zustand.js"); let z = null; try { z = await ZL.zustandLesen(); } catch (e) { z = String(e); }
const SI = await L("/src/modules/v2/anschluss/sicht.js");
return { rl, rechte: RS.rechteGeladen(), akt: Object.keys(V).filter((k) => /kteur/.test(k)), zu: art(zu), stand: Object.fromEntries(Object.entries(s).map(([k, v]) => [k, art(v)])), zustand: z && z.fakten ? { n: z.fakten.length, ich: z.ich, am: z.gelesenAm, k: Object.keys(z.fakten[0] || {}) } : z, zAn: ZZ.zustandAn(), darf: SI.aktuellerLeser().darf, info: INFO() };
