// ============================================================
//  S2-HANDELN 24.12.2026 — APRÈS LE « JA », DANS L'APP ENTIÈRE, QUAND LE SERVEUR FAIT DÉFAUT (monde de banc PGlite, personnes inventées, aucun hôte réel).
//  Pour chaque famille de gestes de Josan : ① la prise ne répond pas (rien ne part, le même Ja marche ensuite) ; ② l'écriture tombe en 503 ;
//  ③ l'écriture est faite mais sa réponse se perd ; ④ le fait change pendant la question. L'écran ne dit jamais « ausgeführt » avant le serveur,
//  et la base ne porte jamais deux fois la même chose.
//    BANK_TMP=<d> node scripts/josan-handeln-1223/ja-panne.mjs --karte <CLES.tsv> [--breite 360] [--bilder <d>]
// ============================================================
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; const breite = +arg("breite", "1440"), KLE = "josan:zwilling_eins_1223";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); const { HEUTE } = await import("../planspiel-abnahme-1222/woche.mjs");
const DARIO = "00000000-0000-4000-8000-00000000f1a3";
const KARTE = path.join(process.env.BANK_TMP || "/tmp", `ja-panne-karte-${process.pid}.tsv`); fs.writeFileSync(KARTE, `${fs.readFileSync(arg("karte"), "utf8").trimEnd()}\nsmart.staffelstab_lage\tein\nsmart.dauerauftrag_server\tein\n`);   // ces deux clés se disent « ein »
const bank = await bankStarten({ karte: KARTE, an: [KLE], ohne: [], weltFertig: async (db) => {
  await db.query("insert into auth.users (id, email) values ($1, 'dario.probe@bank.test') on conflict do nothing", [DARIO]); await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv, name) values ($1, 'dario.probe@bank.test', 'mitarbeiter', null, 'pa-ma-04', true, 'Dario Beispiel') on conflict (id) do update set mitarbeiter_id = excluded.mitarbeiter_id, role = excluded.role, aktiv = true", [DARIO]);
  const v0 = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value; for (const m of (typeof v0 === "string" ? JSON.parse(v0) : v0).mitarbeiter) await db.query("insert into public.mitarbeiter (source_key, name) values ($1, $2) on conflict do nothing", [m.id, m.name]);
} });
let rot = 0; const pruefe = (n, gut, mehr = "") => { if (!gut) rot += 1; console.log(`${gut ? "ok  " : "ROT "} ${breite} · ${n}${mehr && !gut ? ` · ${String(mehr).replace(/\s+/g, " ").slice(0, 700)}` : ""}`); };
const A = (x) => `[data-anker="assistent.${x}"]`; const plus = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10).split("-").reverse().join("."); };
const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1, ...(breite <= 414 ? { hoehe: 780 } : {}) }), p = s.page;
const karte = () => p.locator(A("befehl")).last(), JA = () => karte().locator(A("befehl.ja")), lies = () => karte().innerText().catch(() => "");
const bild = async (n) => { if (!arg("bilder")) return; fs.mkdirSync(arg("bilder"), { recursive: true }); await karte().scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(200); await p.screenshot({ path: path.join(arg("bilder"), `${breite}-${n}.png`) }); };
const warte = async (f, ms = 25000) => { const t0 = Date.now(); let x = ""; while (Date.now() - t0 < ms) { x = await lies(); if (f(x)) return x; await p.waitForTimeout(120); } return x; };
const frage = async (t) => { if (!(await p.locator(`${A("frage")} input, ${A("eingabe")}`).count())) { await s.geh("/assistent"); await s.ruhig(8000, 600); } const n0 = await p.locator(A("befehl")).count(); const f = p.locator(`${A("frage")} input, ${A("eingabe")}`).last(); await f.fill(t); await f.press("Enter"); await p.waitForFunction(([q, n]) => document.querySelectorAll(q).length > n, [A("befehl"), n0], { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500); return warte((x) => x && !/liest nach|wird geprüft/.test(x)); };
const nachJa = async () => { await JA().click(); await p.waitForTimeout(150); return warte((x) => /was geschehen ist|nicht ausgeführt\.|etwas geändert|nicht geklappt/i.test(x) && !/^$/.test(x)); };
const zahl = async (sql, w = []) => (await bank.db.query(sql, w)).rows[0].n;
const kv = async (key) => { const r = (await bank.db.query("select value from public.app_state where key = $1", [key])).rows[0]; const v = r && r.value; return typeof v === "string" ? JSON.parse(v) : v || {}; };
const NEHMEN = /josan_lauf_nehmen|josan_vorbereitung_nehmen/, NEBEN = /josan_lauf_melden|ereignis|event_log|smart_konto|zaehlen|_lesen|_lage|sentinelle|ohne_konto|\/auth\/|stempel|messen/;
const schreibt = (pfad, m, t) => !["GET", "HEAD"].includes(m) && !NEHMEN.test(pfad) && !NEBEN.test(pfad + t.slice(0, 300));
const GELOGEN = /(?<!nicht )(?<!teilweise )durchgeführt|(?<!nicht )(?<!vollständig )(?<!schon )ausgeführt\. was|Alles erledigt/i, EHRLICH = /nicht bestätigt|wartet auf netz|noch nicht auf dem server|nicht geantwortet/i;
const N = Date.now() % 100000;
/** wort : ce qui rend le geste unique ; n(wort) : combien de fois la base le porte. */
const DO = [
  ["erinnere", (w) => `Erinnere mich morgen um 8 Uhr: ${w}`, (w) => zahl("select count(*)::int n from public.josan_wachen where satz like $1 and stand = 'offen'", [`%${w}%`])],
  ["dauer", (w) => `Jeden Freitag um 15 Uhr: ${w} vorbereiten`, (w) => zahl("select count(*)::int n from public.smart_dauerauftraege where satz like $1 and stand = 'aktiv'", [`%${w}%`])],
  ["fragen", (w) => `Frag die Lohnbuchhaltung: Ist ${w} fertig?`, (w) => zahl("select count(*)::int n from public.smart_relais where frage like $1", [`%${w}%`])],
  ["aufgabe", (w) => `Weise der Verwaltung eine Aufgabe zu: ${w}, bis ${plus(5)}`, async (w) => ((await kv("state:koordination")).todos || []).filter((t) => t && String(t.titel).includes(w)).length],
  ["nachricht", (w) => `Schick Dario Beispiel eine Nachricht: ${w} bitte melden`, async (w) => { const l = await kv("state:notifv2"); return (await zahl("select count(*)::int n from public.notifications where text like $1 and empfaenger_id = $2", [`%${w}%`, DARIO])) + (Array.isArray(l) ? l : []).filter((x) => x && String(x.text || "").includes(w)).length; }],
];
try {
  await s.ruhig(20000, 2500); await s.geh("/assistent"); await s.ruhig(15000, 1500);
  for (const [id, satz, n] of DO) {
    let w = `Probe${N}A${id}`, x = await frage(satz(w)); if (!(await JA().isEnabled({ timeout: 1500 }).catch(() => false))) { pruefe(`${id} : la carte est là`, false, x); continue; }
    s.stoerung = (pf) => NEHMEN.test(pf); x = await nachJa(); s.stoerung = null; pruefe(`${id} ① la prise muette : rien n'est parti, et c'est dit`, /nicht geantwortet/.test(x) && !GELOGEN.test(x) && (await n(w)) === 0, x);
    x = await nachJa(); await s.ruhig(6000, 600); x = await warte((y) => /ausgeführt\. was/i.test(y), 9000); pruefe(`${id} ① le Ja suivant part, une fois`, /ausgeführt\. was/i.test(x) && !/nicht (vollständig )?ausgeführt/i.test(x) && (await n(w)) === 1, `${await n(w)} · ${x}`);
    w = `Probe${N}B${id}`; await frage(satz(w)); let m = 0; s.verloren = (pf) => NEHMEN.test(pf) && (m += 1) === 1; x = await nachJa(); s.verloren = null; await s.ruhig(6000, 600); pruefe(`${id} ① la réponse de la prise se perd : l'ordre part quand même, une fois`, /ausgeführt\. was/i.test(x) && !/nicht (vollständig )?ausgeführt/i.test(x) && (await n(w)) === 1, `${await n(w)} · ${x}`);
    w = `Probe${N}C${id}`; await frage(satz(w)); s.stoerung = schreibt; x = await nachJa(); await bild(`${id}-503`); pruefe(`${id} ② 503 à l'écriture : jamais « durchgeführt »`, EHRLICH.test(x) && !GELOGEN.test(x), x); pruefe(`${id} ② rien ne sort de l'écran`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); s.stoerung = null; await p.waitForTimeout(1500);
    w = `Probe${N}D${id}`; await frage(satz(w)); s.verloren = schreibt; x = await nachJa(); s.verloren = null; await bild(`${id}-verloren`); pruefe(`${id} ③ réponse perdue : jamais « durchgeführt »`, EHRLICH.test(x) && !GELOGEN.test(x), x); await s.ruhig(8000, 800); await p.waitForTimeout(2500); pruefe(`${id} ③ la base le porte une fois au plus`, (await n(w)) <= 1, await n(w));
    if (id === "dauer" || id === "erinnere") { await frage(satz(w)); x = await nachJa(); pruefe(`${id} ③ redire la phrase n'en pose pas un second`, (await n(w)) === 1 && /schon/.test(x), `${await n(w)} · ${x}`); }
  }
  {   // ④ Dario perd son accès entre la question et le Ja
    let x = await frage("Fordere die fehlenden Ist-Zeiten von Dario Beispiel an"); const da = await JA().isEnabled({ timeout: 1500 }).catch(() => false); pruefe("ist : la carte est là", da && /Dario Beispiel/.test(x), x);
    if (da) { await bank.db.query("update public.profiles set aktiv = false where id = $1", [DARIO]); const vor = await zahl("select count(*)::int n from public.team_anforderung"); x = await nachJa(); await bild("ist-geaendert"); pruefe("④ le fait a changé : rien n'est parti, la carte montre le nouvel état", (await zahl("select count(*)::int n from public.team_anforderung")) === vor && /etwas geändert/.test(x) && /Ohne Konto/.test(x) && !GELOGEN.test(x), x);
      await bank.db.query("update public.profiles set aktiv = true where id = $1", [DARIO]);
      await frage("Fordere die fehlenden Ist-Zeiten von Dario Beispiel an"); s.verloren = (pf) => /team_anforderung_stellen/.test(pf); x = await nachJa(); s.verloren = null; const n1 = await zahl("select count(*)::int n from public.team_anforderung"); pruefe("ist ③ réponse perdue : nicht bestätigt, une seule demande", /nicht bestätigt/i.test(x) && !GELOGEN.test(x) && n1 === vor + 1, `${n1 - vor} · ${x}`); }
  }
  const f = s.konsole.filter((x) => !/status of (400|404|503)|net::ERR_|CORS|Failed to fetch/.test(x)); console.log("     console :", f.slice(0, 6).join(" || ") || "rien");
} finally { await bank.zu(); fs.rmSync(KARTE, { force: true }); }
console.log(rot ? `${rot} rot` : "alles gut"); process.exit(rot ? 1 : 0);
