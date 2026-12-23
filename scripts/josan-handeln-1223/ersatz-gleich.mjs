// ============================================================
//  S2-HANDELN 23.12.2026 — UNE PLACE, UNE LISTE : Josan (« wenn … ausfällt », « Wer kann … übernehmen? ») et le Planungsassistent
//  (« Such einen Ersatz … ») nomment les mêmes personnes, dans le même ordre (ABNAHME-2, 325 BÜP). App entière, monde inventé, aucun hôte réel.
//    BANK_TMP=<d> node scripts/josan-handeln-1223/ersatz-gleich.mjs --karte <CLES.tsv> [--breite 360] [--bilder <d>] [--person "Joris Fernbach"]
//  rc 1 : une liste manque, ou deux listes diffèrent, ou la question a écrit au plan.
// ============================================================
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = +arg("breite", "360"), WER = arg("person", "Joris Fernbach");
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); const { HEUTE } = await import("../planspiel-abnahme-1222/woche.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223", "planspiel:fassung_1223"], ohne: [], dist: arg("dist") }), s = await bank.sitzung({ drole: arg("drole", "chefin"), breite, planspiel: false, ...(breite <= 414 ? { hoehe: 780 } : {}), skala: arg("bilder") ? 2 : 1 }), p = s.page;
const A = (x) => `[data-anker="assistent.${x}"]`, tag = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10).split("-").reverse().join("."); };
let rot = 0; const pruefe = (n, gut, mehr = "") => { if (!gut) rot += 1; console.log(`${gut ? "ok  " : "ROT "} ${breite} · ${n}${mehr ? ` · ${String(mehr).replace(/\s+/g, " ").slice(0, 900)}` : ""}`); };
const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(arg("bilder"), `ersatz-${breite}-${n}.png`) }); } };
const plan = async () => (await bank.db.query("select md5(string_agg(key || value::text, '|' order by key)) h from public.app_state where key like 'plan:week%'")).rows[0].h;
/** « 1. Kira Vorlage: … » → les noms, sous chaque place (jour · lieu · fonction). */
const listen = (t) => Object.fromEntries([...t.matchAll(/([^·\n]+) · ([^\n]+)\n+\S+ (\d\d\.\d\d\.\d{4})\n([\s\S]*?)(?=\n[^·\n]+ · [^\n]+\n+\S+ \d\d\.\d\d\.\d{4}\n|Gerechnet, nicht ausgeführt|$)/g)].map((m) => [`${m[3]}|${m[1].trim()}|${(/\d{3}/.exec(m[2]) || [m[2]])[0]}`, { namen: [...m[4].matchAll(/^\s*\d\. ([^:\n]+)/gm)].map((x) => x[1].trim()), text: m[4] }]));
const fragen = async (f) => { await s.geh("/assistent"); await s.ruhig(8000, 600); const feld = p.locator(`${A("frage")} input, ${A("eingabe")}`).last(); await feld.fill(f); await p.locator(A("fragen")).last().click(); let t = "", alt = "x"; const t0 = Date.now();
  while (Date.now() - t0 < 60000) { await p.waitForTimeout(700); t = await p.evaluate(() => document.body.innerText); t = t.slice(t.lastIndexOf(f) + f.length); if (t === alt && !/Ich schaue in den Zwilling/.test(t) && t.trim().length > 40) break; alt = t; } return t; };
try {
  await s.ruhig(20000, 2500); const h0 = await plan();
  const a = await fragen(`Was passiert, wenn ${WER} ausfällt?`), J = listen(a); await p.evaluate(() => [...document.querySelectorAll("*")].filter((e) => /^1\. /.test(e.innerText || "")).at(-1)?.scrollIntoView({ block: "nearest" })); await bild("1-wenn");
  pruefe(`Josan : « wenn ${WER} ausfällt » rend la liste place par place`, Object.values(J).some((x) => x.namen.length), JSON.stringify(Object.fromEntries(Object.entries(J).map(([k, x]) => [k, x.namen]))) || a.slice(0, 500));
  pruefe("Josan : ni « zulässig » ni « gerettet » pour qui n'a pas de Nachweis", !/zulässig|gerettet/.test(a), a.slice(0, 700));
  const orte = Object.keys(J);
  for (const k of orte) { const [t, ort, fn] = k.split("|"), f = `Wer kann am ${t} die ${fn} in ${ort} übernehmen?`, r = listen(await fragen(f))[k]; pruefe(`Josan : « ${f} » : la même liste`, !!r && r.namen.join() === J[k].namen.join(), r ? r.namen.join(", ") : "keine Liste"); if (k === orte[0]) await bild("2-werkann"); }
  await s.geh("/plan"); await s.ruhig(12000, 1500); for (const t of [...new Set(orte.map((k) => k.split("|")[0]))]) {
    if (!(await p.locator('[data-anker="planung.satz-feld"]').first().isVisible().catch(() => false))) { await p.locator('[data-anker="planung.tiroir-oeffnen"]').first().click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(800); }
    const feld = p.locator('[data-anker="planung.satz-feld"]').first(); await feld.fill(`Such einen Ersatz für ${WER} am ${t}`); await feld.press("Enter"); for (let i = 0; i < 100; i += 1) { await p.waitForTimeout(400); if (await p.locator('[data-anker="planung.satz-ersatz"]').count()) break; }
    await bild(`3-plan-${t}`);
    const P = await p.locator('[data-anker="planung.satz-ersatz"]').evaluateAll((l) => l.map((e) => ({ kopf: e.querySelector("b").innerText, namen: [(/→ ([^\n]+)/.exec(e.innerText) || [])[1], ...[...e.querySelectorAll(".pa2-chip")].map((x) => x.innerText.trim())].filter(Boolean), text: e.innerText })));
    for (const k of orte.filter((x) => x.startsWith(t))) { const [, ort, fn] = k.split("|"), x = P.find((y) => y.kopf.includes(ort) && y.kopf.includes(fn)); pruefe(`Planungsassistent ${k} : même liste, même ordre que Josan`, !!x && x.namen.join() === J[k].namen.join(), x ? `Plan ${x.namen.join(", ")} · Josan ${J[k].namen.join(", ")}` : `keine Liste: ${JSON.stringify(P).slice(0, 300)}`);
      const nochP = x && (/Noch zu (?:bestätigen|tun): ([^\n]+)/.exec(x.text) || [])[1], nochJ = (/Noch zu (?:bestätigen|tun): ([^\n]+)/.exec(J[k].text) || [])[1]; pruefe(`${k} : la même raison`, !!x && String(nochP || "").replace(/[.\s]+$/, "").split(" · ").sort().join() === String(nochJ || "").replace(/[.\s]+$/, "").split(" · ").sort().join(), `Plan « ${nochP} » · Josan « ${nochJ} »`); }
  }
  pruefe("aucune de ces questions n'a changé le plan", h0 === (await plan()));
} catch (e) { rot += 1; console.log("ROT ", e.stack || e); }
console.log(`${rot} rouge(s) ; console ${s.konsole.length}`); await bank.zu(); process.exit(rot ? 1 : 0);
