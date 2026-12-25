// ZWILLING-SMART-3 (25.12.2026, ordre du Chef : « tous les 9 moteurs … ultra précis ») — les moteurs lus dans l'app montée, un clic après l'autre, avec le temps de la première réponse.
//   BANK_TMP=<dossier> node scripts/motoren-1225/schirm.mjs --karte <CLES.tsv> --dist <d> [--breite 1440|390] [--bilder d] [--schau]      rc 0 = tout vert. Base inventée.
//   Téléphone (390) : le processeur est freiné quatre fois (CPU ×4). --schau : écrit seulement ce que l'écran montre.
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const { MATRIX_ART, matrixSchreiben } = await import("../../src/modules/einsatzsteuerung/logic.js"), { BAUSTELLEN } = await import("../planspiel-abnahme-1222/woche.mjs"), { LEER } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
// ---- les cas inventés posés dans la base ; l'attendu est compté plus bas, à part, sans rien importer des moteurs ----
const KM = {}, HEUTE0 = new Date(`${new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })}T00:00:00`).getTime(), TAG = 864e5, vorTagen = (n, h, m = 0) => new Date(HEUTE0 - n * TAG + h * 36e5 + m * 6e4).toISOString();
const TATEN = [["allein, heute", 4, "ausgefuehrt", 0, 0.01], ["allein, gestern kurz vor Mitternacht", 4, "ausgefuehrt", 1, 23, 50], ["nach Ja", 3, "ausgefuehrt", 2, 9], ["nach Ja", 3, "ausgefuehrt", 8, 9], ["gewählt", 2, "ausgefuehrt", 7, 21], ["Fehler", 4, "fehler", 3, 9], ["zurückgenommen", 4, "rueckgaengig", 4, 9], ["27 Tage alt", 4, "ausgefuehrt", 27, 6], ["28 Tage alt: zählt nicht", 4, "ausgefuehrt", 28, 23, 30], ["wartet: zählt nicht", 3, "wartet_ja", 1, 9]];
const welt = async (db) => {
  const w0 = await weltFaelle({})(db); await db.query("select set_config('request.jwt.claims', '', false)");
  const hol = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : {}; }, setz = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  const sd = await hol("app:stammdaten"), orte = [...new Set([...BAUSTELLEN.map((b) => b.name), LEER, ...Object.keys(sd.baustellenAdr || {})])]; let mx = {};
  sd.mitarbeiter = sd.mitarbeiter.map((m, i) => ({ ...m, start: m.start || `Erfundene Straße ${i + 1}, 90001 Musterstadt` })); await setz("app:stammdaten", sd);
  sd.mitarbeiter.forEach((m, i) => { KM[m.name] = 31 + 3 * i; for (const nach of new Set(orte.flatMap((o) => { const a = (sd.baustellenAdr || {})[o]; return [o, o === LEER ? "Abzweig Lindental" : null, typeof a === "string" ? a : a && a.adresse].filter(Boolean); }))) mx = matrixSchreiben(mx, { art: MATRIX_ART.MA_BAU, von: m.start, nach }, { km: KM[m.name], lage: "gemessen", quelle: "Übung" }); });
  if (!process.argv.includes("--ohne-km")) await setz("state:distanzmatrix", { eintraege: mx });
  const ablauf = (await db.query("select id from public.tagesbericht_ablaeufe where id !~* 'lohn|abwesen|geld|rechnung' order by id limit 1")).rows[0]?.id || null;
  for (const [i, [, stufe, status, t, h, m]] of TATEN.entries()) { const um = vorTagen(t, h, m); await db.query("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, erstellt_am, entschieden_am, ausgefuehrt_am) values ($1, 'probe', $2, $3, $4, $5, $5, $6)", [`schirm:${i}`, ablauf, stufe, status, um, status === "wartet_ja" ? null : um]); }
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch(() => {});
  return `${w0} ; ${orte.length} Orte, ${Object.keys(mx).length} Entfernungen, ${TATEN.length} Handgriffe`;
};
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt, an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224"] });
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).slice(0, 400)}` : ""}`); if (!w) rot += 1; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const breite = Number(arg("breite", "1440")), schau = process.argv.includes("--schau");
const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false }), p = s.page;
await s.geh("/mein_zwilling"); const K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K, { timeout: 90000 }); await s.ruhig(8000); await p.click(K);
let f = await stadtFinden(p, 240000); const js = async (g, a) => { for (let i = 0; i < 60; i += 1) { try { f = await stadtFinden(p, 20000); return await f.evaluate(g, a); } catch (e) { if (i > 40) throw e; await warte(150); } } };
for (let i = 0; i < 120 && !(await js(() => !REST.wird)); i += 1) await warte(1000);
if (schau) {
  console.log(await js(() => JSON.stringify({ M: typeof D2 !== "undefined" && D2.motoren ? Object.keys(D2.motoren) : typeof D2, knoepfe: [...document.querySelectorAll("#motoren [data-do]")].map((b) => [b.dataset.do, b.innerText.replace(/\s+/g, " ").slice(0, 80)]) }, null, 1)));
  for (const d of await js(() => [...document.querySelectorAll("#motoren [data-do]")].map((b) => b.dataset.do))) { await js((x) => act(x), d); await warte(1500); console.log(`\n##### ${d}\n${(await js(() => { const w = document.getElementById("fenster"); return ((w && w.open ? w : document.getElementById("tafelR")) || document.body).innerText; })).slice(0, 2500)}`); await js(() => { const w = document.getElementById("fenster"); if (w && w.open) w.close(); }); }
}
else {
  const cdp = await p.context().newCDPSession(p); if (breite <= 414) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const LIMIT = breite <= 414 ? 500 : 200, NAMEN = ["Vom Ziel zum Plan", "Machbarkeit", "Auswirkungen", "Planempfehlung", "Ausfallsicherheit", "Fristenvorschau", "Mehrkosten", "Erfahrungswerte", "Autopilot-Freigaben"];
  // ---- temps : un vrai clic sur le bouton du moteur, jusqu'à la première image peinte ----
  const zeiten = NAMEN.map(() => []);
  for (let r = 0; r < 5; r += 1) for (let i = 0; i < 9; i += 1) { zeiten[i].push(await js((x) => new Promise((ja) => { const b = document.querySelector(`#motoren [data-do="motor:${x}"]`), t = performance.now(); b.click(); requestAnimationFrame(() => setTimeout(() => ja(Math.round(performance.now() - t)), 0)); }), i)); await warte(700); }
  for (const [i, n] of NAMEN.entries()) { const l = [...zeiten[i]].sort((a, b) => a - b); ok(`${breite} Zeit ${n}`, l[4] < LIMIT, `Mitte ${l[2]} ms, höchstens ${l[4]} ms (erlaubt ${LIMIT})`); }
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const lies = async (i) => { await js((x) => act(`motor:${x}`), i); await warte(1500); const t = await js(() => document.getElementById("tafelR").innerText); if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `motor-${i}-${breite}.png`) }); } return t; };
  // ---- Autopilot ----
  const zaehlt = TATEN.filter(([, , st, t]) => t < 28 && st !== "wartet_ja"), ja = zaehlt.filter((x) => x[1] < 4).length, f1 = zaehlt.filter((x) => x[2] === "fehler").length, z1 = zaehlt.filter((x) => x[2] === "rueckgaengig").length;
  const soll9 = `In 28 Tagen hat der Zwilling ${zaehlt.length - ja} Schritte selbst gemacht, ${ja} nach einem Ja, ${f1} davon nicht gelungen, ${z1} zurückgenommen.`, t9 = (await lies(8)).replace(/\s+/g, " "); ok(`${breite} Autopilot`, t9.includes(soll9), `soll: ${soll9} da: ${(/In (?:den letzten )?28 Tagen[^.]*\./.exec(t9) || ["—"])[0]}`);
  // ---- Mehrkosten : km × 2 × 1,05 × 8 l je 100 km × 2,00 € ; die Fahrten aus der Planempfehlung ----
  const ganz = (sel) => js((x) => document.querySelector(x).textContent.replace(/\s+/g, " "), sel), euro = (x) => x.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const t7 = (await lies(6)).replace(/\s+/g, " "), wahl = await js(() => { const o = KOMB()[0]; return o.x.wahl.flatMap((w) => w.bes.map((q) => [NM(q.p), w.bn, w.von])); });
  const je = new Set(wahl.map(([n, , v]) => `${n}§${v}`)), kmZus = [...je].reduce((n, k) => n + 2 * KM[k.split("§")[0]], 0), soll7 = `${euro(kmZus * 1.05 * 0.08 * 2)} € für ${je.size} Fahrten, ${kmZus.toLocaleString("de-DE")} km`;
  ok(`${breite} Mehrkosten`, t7.includes(soll7), `soll: ${soll7} · Schritte: ${JSON.stringify(wahl.map((x) => x.slice(0, 2)))} · da: ${(/Der Plan der Woche: .{0,140}/.exec(t7) || ["—"])[0]}`); ok(`${breite} Mehrkosten : keine Fahrt ohne Entfernung`, !/ohne Entfernung/.test(t7));
  // ---- Ausfallsicherheit : dieselben Stunden wie in „Machbarkeit“ ----
  const t2 = (await lies(1)).replace(/\s+/g, " "), z = (x) => Number(x.replace(/\./g, "").replace(",", ".")), [, besetzt, alle] = /([\d.,]+) Std\. von ([\d.,]+) Std\. dieser Woche/.exec(t2) || [], offen = (/([\d.,]+) Std\. sind ab jetzt offen/.exec(t2) || [])[1];
  await lies(4); const t5 = await ganz("#tafelR"), dazu = (/Dazu ([\d.,]+) Std\.[^.]*waren/.exec(t5) || [])[1], reisst = (/Der Ausfall reißt ([\d.,]+) Std\./.exec(t5) || [])[1], proz = (/dazu\s?([\d,]+)\s?% gedeckt/.exec(t5) || [])[1];
  ok(`${breite} Ausfall : was vorher offen war`, !!offen && dazu === offen, `Machbarkeit ${offen}, Ausfall ${dazu}`); ok(`${breite} Ausfall : Deckung der Woche`, !!proz && z(proz) === Math.round((z(besetzt) - z(reisst)) / z(alle) * 1000) / 10, `(${besetzt} − ${reisst}) von ${alle} : ${proz} % · ${(/In Stunden,.{0,330}/.exec(t5) || ["—"])[0]}`);
  // ---- Erfahrungswerte : die Antworten, in der Basis gezählt ----
  const t8 = (await lies(7)).replace(/\s+/g, " "), c2 = (await bank.db.query("select value from public.app_state where key = 'state:conf2'")).rows[0].value, sts = Object.values(typeof c2 === "string" ? JSON.parse(c2) : c2).flatMap((v) => Object.values((v && v.schichten) || {})).map((x) => x && x.st), n = (w) => sts.filter((x) => x === w).length, zu = n("bestaetigt"), ab = n("abgelehnt"), un = n("pendeln");
  ok(`${breite} Erfahrung`, t8.includes(`${(zu + ab + un).toLocaleString("de-DE")} Antworten: ${zu.toLocaleString("de-DE")} Zusagen, ${ab} Absagen`), `soll: ${zu + ab + un} Antworten, ${zu} Zusagen, ${ab} Absagen · da: ${(/[\d.]+ Antworten: [^.]*(?:\.\d+)?[^.]*\./.exec(t8) || ["—"])[0]}`);
  ok(`${breite} Konsole ohne Fehler der Stadt`, !s.konsole.some((x) => /pageerror/.test(x)), s.konsole.slice(0, 3).join(" | "));
}
await s.zu?.(); await bank.zu?.(); process.exit(rot ? 1 : 0);
