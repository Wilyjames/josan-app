// S2-HANDELN 23.12.2026 — « Wochenkontingent für alle ohne Vertrag setzen » dans l'APP MONTÉE : build local, base PGlite INVENTÉE, clés de la prod. Aucun hôte réel.
//  node scripts/zwilling-neu-1223/kontingent-einmal.mjs --karte <CLES-PROD.tsv> --aus <dossier> [--breite 360|1440]
//  Vrais clics sur « Mein Zwilling » : une seule question ; Nein n'écrit rien ; Ja écrit exactement les fiches demandées ; Rückgängig les rend. La base est relue après chaque geste.
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, aus = arg("aus");
let gut = 0, rot = 0; const pruefe = (n, ok, mehr = "") => { if (ok) gut++; else rot++; console.log(`${ok ? "OK " : "ROT"} ${n}${mehr ? ` · ${mehr}` : ""}`); };
for (const [breite, hoehe] of [[360, 780], [1440, 900]].filter(([x]) => !arg("breite") || +arg("breite") === x)) for (const weg of ["nein", "ja"]) {
  const b = await bankStarten({ karte: arg("karte"), dist: undefined, an: ["zwilling:nach_planspiel_1223", "zwilling:kontingent_einmal_1223", "zwilling:vorschlag_ja_1223"] });
  const eins = async (sql) => (await b.db.query(sql)).rows, stamm = async () => (await eins("select value from public.app_state where key = 'app:stammdaten'"))[0].value;
  const werte = async () => { const v = await stamm(), d = typeof v === "string" ? JSON.parse(v) : v; return Object.fromEntries(d.mitarbeiter.map((m) => [m.id, m.planKontingentH ?? null])); };
  const anders = async () => { const w = await werte(); return [...new Set([...Object.keys(w), ...Object.keys(vor)])].filter((k) => (w[k] ?? null) !== (vor[k] ?? null)).map((k) => ` ${k} ${vor[k]} → ${w[k]}`); };
  const ordres = () => eins("select id, status, stufe, entwurf, ergebnis from public.zwilling_auftraege where geste like 'st.wochenkontingent%'");
  const vor = await werte(), s = await b.sitzung({ breite, hoehe, planspiel: false, skala: 2 }), p = s.page, n = `${breite} ${weg}`;
  let o = []; for (let i = 0; i < 90 && !o.length; i++) { await p.waitForTimeout(1000); o = await ordres(); }
  pruefe(`${n} : une seule question au serveur, elle attend un Ja`, o.length === 1 && o[0].status === "wartet_ja", o.map((x) => `${x.status} Stufe ${x.stufe} ${x.entwurf && x.entwurf.Personen} Personen, ${x.entwurf && x.entwurf["Stunden je Woche"]} Std.`).join(" | ") || "keine");
  pruefe(`${n} : ohne Antwort ist nichts geschrieben`, JSON.stringify(await werte()) === JSON.stringify(vor));
  await s.geh("/mein_zwilling"); await s.ruhig();
  const g = p.locator("li.zn-ordnung", { hasText: "Wochenkontingent für alle ohne Vertrag setzen" }).first(), da = await g.waitFor({ timeout: 30000 }).then(() => true, () => false);
  pruefe(`${n} : die Frage steht in „Mein Zwilling“`, da); if (!da) { console.log((await p.evaluate(() => document.body.innerText)).slice(0, 1500)); console.log(s.konsole.slice(0, 5), s.http4.slice(0, 5)); await s.bild(`${aus}/kontingent-${breite}-rot.png`); await s.zu(); await b.zu(); continue; }
  if (!(await g.locator("[data-auftrag]").count())) await g.locator("[data-geste=zn-ansehen]").first().click();
  await g.locator("[data-auftrag]").first().waitFor(); await g.scrollIntoViewIfNeeded(); await s.bild(`${aus}/kontingent-${breite}-${weg}-1-frage.png`);
  const text = await g.innerText(); pruefe(`${n} : sie nennt Zahl und Wert, keinen Schlüssel`, /Personen: \d+/.test(text) && /Stunden je Woche: \d+/.test(text) && !/st\.|\bma\b/.test(text), text.replace(/\s+/g, " ").slice(0, 220));
  const mass = await g.evaluate((e) => [...e.querySelectorAll("button")].map((x) => x.getBoundingClientRect()).filter((r) => r.width).map((r) => Math.round(r.height))); pruefe(`${n} : Knöpfe groß genug, nichts ragt hinaus`, (breite > 700 || Math.min(...mass) >= 44) && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), mass.join(", "));
  await g.locator(`[data-auftrag] [data-geste=zn-${weg}]`).first().click();
  let q = o; const ziel = weg === "ja" ? "ausgefuehrt" : "abgelehnt"; for (let i = 0; i < 25 && !(q[0] && q[0].status === ziel); i++) { await p.waitForTimeout(600); q = await ordres(); }
  await s.ruhig(); await p.waitForTimeout(600); await s.bild(`${aus}/kontingent-${breite}-${weg}-2-danach.png`);
  const nach = await werte(), neu = Object.keys(nach).filter((k) => nach[k] !== vor[k]), gefragt = String(o[0].entwurf.maId || "").split("|").sort();
  if (weg === "nein") { pruefe(`${n} : abgelehnt, nichts geschrieben`, q[0].status === "abgelehnt" && !neu.length, q[0].status);
    await p.reload(); await s.ruhig(20000); await p.waitForTimeout(20000); const z = await ordres(); pruefe(`${n} : nach neuem Laden fragt niemand noch einmal`, z.length === 1 && z[0].status === "abgelehnt", z.map((x) => x.status).join(", ")); }
  else { pruefe(`${n} : ausgeführt, genau die gefragten Personen haben den Wert`, q[0].status === "ausgefuehrt" && JSON.stringify(neu.sort()) === JSON.stringify(gefragt) && neu.every((k) => nach[k] === o[0].entwurf["Stunden je Woche"]), `${q[0].status}, ${neu.length} von ${gefragt.length} ${JSON.stringify(q[0].ergebnis || {}).slice(0, 160)}`);
    const spur = []; for (const { t } of await eins("select format('%I.%I', table_schema, table_name) t from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' and table_name <> 'app_state'")) { const m = (await eins(`select count(*)::int n from ${t} x where to_jsonb(x)::text like '%planKontingentH%' and to_jsonb(x)::text like '%mitarbeiter_geaendert%'`))[0].n; if (m) spur.push(`${t} ${m}`); }
    pruefe(`${n} : eine Zeile je Person im Verlauf`, spur.some((x) => +x.split(" ")[1] === gefragt.length), spur.join(", ") || "keine");
    const z = p.locator("[data-geste=zn-zurueck], button:has-text('Rückgängig')").first(), dz = await z.waitFor({ timeout: 8000 }).then(() => true, () => false); pruefe(`${n} : „Rückgängig“ ist da`, dz);
    if (dz) { await z.click(); for (let i = 0; i < 25 && q[0].status !== "rueckgaengig"; i++) { await p.waitForTimeout(600); q = await ordres(); if (i === 4) { const w = p.locator("button:visible", { hasText: /^Ja/ }).first(); if (await w.count()) await w.click().catch(() => {}); } } await s.bild(`${aus}/kontingent-${breite}-${weg}-3-zurueck.png`); pruefe(`${n} : zurückgenommen, alles wie vorher`, q[0].status === "rueckgaengig" && !(await anders()).length, `${q[0].status}${(await anders()).slice(0, 4).join(", ")}`); } }
  pruefe(`${n} : kein fremder Host, kein Fehler der Seite`, !s.fremd.length && !s.konsole.some((x) => x.startsWith("pageerror")), [...s.fremd, ...s.konsole.filter((x) => x.startsWith("pageerror"))].join(" | "));
  await s.zu(); await b.zu();
}
console.log(`${gut} OK, ${rot} ROT`); process.exit(rot ? 1 : 0);
