// C2-ANTWORTEN · G2 · la fiche d'une Schicht reste ouverte quand son heure change pendant qu'on la lit (K11 : fermée 3 fois sur 3). App entière montée, base inventée :
// un collègue change l'heure dans le plan, la sonnette du serveur part, la fiche ouverte dans la ville doit rester et dire « Beginn geändert ».
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/schicht-uhrzeit-live.mjs --dist <dist avec la page bâtie> --karte <CLES.tsv> [--breite 1440] [--bild p.png]     rc 0 = tout vert
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), warte = (ms) => new Promise((r) => setTimeout(r, ms)); let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).slice(0, 400)}` : ""}`); if (!w) rot++; };
const bis = async (f, max = 90000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(200); } return null; };
try {
  const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223"], dist: arg("dist") }), db = bank.db, s = await bank.sitzung({ drole: "chefin", breite: +arg("breite", 1440), planspiel: false, skala: 1 }), p = s.page, K = '[data-geste="planspiel-reiter-planspiel"]';
  await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K);
  const js = async (f, a) => { for (const q of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(q.url()) && await q.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "").catch(() => false)) return q.evaluate(f, a); return null; };
  await bis(() => js(() => !RE.wird && OBJ.some((o) => o.kn))); await s.ruhig(20000); await warte(3000);
  ok("jede Schicht trägt ihre Kennung", await js(() => { const l = HAUS.wochenplan.r.concat(HAUS.einsatzleitung.r).flatMap((r) => r[3]).filter((d) => OBJ[d].a === "schicht"); return l.length > 10 && l.every((d) => /^\d+-\d$/.test(OBJ[d].kn || "")); }));
  // une Schicht de cette semaine, à venir, dans le plan même
  const key = "plan:week:" + (await js(() => { const [j, m, t] = ZUSATZ.kern.heute.split("-").map(Number), d = new Date(Date.UTC(j, m - 1, t)); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); const f = (x) => String(x.getUTCDate()).padStart(2, "0") + "." + String(x.getUTCMonth() + 1).padStart(2, "0"), e = new Date(+d + 6 * 864e5); return `${f(d)}-${f(e)}.${String(e.getUTCFullYear()).slice(2)}`; }));
  const r0 = (await db.query("select value from public.app_state where key = $1", [key])).rows[0].value, plan = typeof r0 === "string" ? JSON.parse(r0) : r0;
  for (const haus of ["wochenplan", "einsatzleitung"]) {
    const wahl = await js((h) => { for (let r = 0; r < HAUS[h].r.length; r++) for (const d of HAUS[h].r[r][3]) { const o = OBJ[d], z = ZEITNEU.zeit(o); if (o.a === "schicht" && +o.kn.split("-")[1] >= 3 && z[0] && z[1]) { oeffnen(h, r); S.ding = r + ":" + HAUS[h].r[r][3].indexOf(d); malen({ alles: true }); return { kn: o.kn, n: o.n, z }; } } return null; }, haus);
    const [b, t] = wahl.kn.split("-").map(Number), day = plan.blocks[b].d[t], [h, m] = wahl.z[0].split(":"), neu = `${String((+h + 1) % 24).padStart(2, "0")}:${m}`; ok(`${haus}: dieselbe Schicht im Plan gefunden`, String(day[0]).startsWith(wahl.z[0]), `${wahl.kn} ${day[0]}`); day[0] = String(day[0]).replace(wahl.z[0], neu);
    const T0 = Date.now(); const wer = (await db.query("select id from public.profiles where drole = 'master' and aktiv limit 1")).rows[0]; await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: wer.id, role: "authenticated" })]); await db.exec("set role authenticated");
    let r; try { const g = (await db.query("select public.plan_woche_lesen($1) r", [key.slice(10)])).rows[0].r; r = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) r", [key.slice(10), JSON.stringify(plan), JSON.stringify(g.gelesen)])).rows[0].r; } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    ok(`${haus}: der Kollege hat gespeichert`, r && r.ok, JSON.stringify(r).slice(0, 200)); await s.klingel(key);
    const k = await bis(() => js((z) => { const e = document.querySelector(".dkarte"), d = S.ding ? HAUS[S.haus].r[+S.ding.split(":")[0]][3][+S.ding.split(":")[1]] : -1, y = OBJ.find((o) => o.kn === z.kn && ZEITNEU.zeit(o)[0] === z.neu); return y ? { offen: !!e, kn: d >= 0 ? OBJ[d].kn : "", satz: e && e.querySelector(".zeitneu") ? e.querySelector(".zeitneu").innerText.trim() : "", haus: S.haus } : null; }, { kn: wahl.kn, neu }), 75000);
    ok(`${haus}: die Karte bleibt offen und sagt es`, !!k && k.offen && k.kn === wahl.kn && k.haus === haus && k.satz.startsWith(`Beginn geändert: ${wahl.z[0]} → ${neu}`), `${JSON.stringify(k)} nach ${Math.round((Date.now() - T0) / 1000)} s`);
    if (haus === "wochenplan" && arg("bild")) await p.screenshot({ path: arg("bild") }); await js(() => { act("dingZu"); act("raus"); });
  }
  await s.zu(); await bank.zu();
} catch (e) { ok("Ablauf ganz", false, String((e && e.stack) || e).slice(0, 1500)); }
console.log(rot ? `ROT: ${rot}` : "ALLES GRÜN"); process.exit(rot ? 1 : 0);
