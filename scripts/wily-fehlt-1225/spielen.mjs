// ZWILLING-SMART-4 · 25.12.2026 — UN ORDRE DIT À WILY, DANS L'APP MONTÉE (monde inventé) : la carte, « Ja », ce qui a changé en base, « Rückgängig », ce qui reste changé.
//   BANK_TMP=<d> node scripts/wily-fehlt-1225/spielen.mjs --karte <CLES.tsv> --dist <d> [--saetze saetze.tsv] [--nur 1,4] [--ja] [--breite 390] [--bilder d] [--an clé,clé]
//   saetze.tsv : n° ⇥ profil ⇥ phrase. Sans --ja : seulement la réponse et la carte, rien n'est écrit.
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, hat = (n) => process.argv.includes("--" + n);
const breite = Number(arg("breite", "1440")), nur = arg("nur") ? arg("nur").split(",") : null, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const LISTE = fs.readFileSync(arg("saetze", new URL("./saetze.tsv", import.meta.url).pathname), "utf8").split("\n").filter((z) => z && !z.startsWith("#")).map((z) => z.split("\t")).filter(([n]) => !nur || nur.includes(n));
/** Was der Welt für diese Aufträge fehlt : ein Beleg zum Prüfen (Montag, 140 Liter), einer ohne Auffälliges, ein gemeldeter Spiegel, zwei Personen im selben Haus, ein Führerschein. Alles erfunden. */
async function welt(db) {
  await db.query("select set_config('request.jwt.claims', '', false)");
  const hol = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null; }, setz = (k, v) => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(v)]);
  const heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), plus = (n, t = heute) => new Date(Date.parse(`${t}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10), wt = (new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7, montag = plus(-wt), ma = (await hol("app:stammdaten")).mitarbeiter, wer = (n) => ma.find((m) => m.name.startsWith(n));
  const F = await hol("state:fuhrpark"), bus6 = F.fahrzeuge.find((f) => /Bus 6/.test(f.name)); F.ereignisse.push({ id: "zs-spiegel", fahrzeugId: bus6.id, typ: "panne", datum: plus(-2), beschreibung: "Spiegel rechts abgebrochen (Übung)", kosten: null, panneStatus: "gemeldet", createdAt: `${plus(-2)}T08:00:00.000Z` });
  for (const n of ["Dario", "Bruno"]) { const m = wer(n); if (m) F.fuehrerscheine[m.id] = { id: `zs-fs-${m.id}`, maId: m.id, nummer: "UEB-3000", klassen: "B", gueltigBis: plus(900), geprueftAm: `${plus(-20)}T08:00:00.000Z`, createdAt: `${plus(-30)}T08:00:00.000Z` }; } const dario = wer("Dario"), k7 = F.fahrzeuge.find((f) => /Kleinwagen 7/.test(f.name)), z7 = F.zuordnungen.find((z) => z.fahrzeugId === k7.id); if (dario) { k7.mitarbeiterId = dario.id; Object.assign(z7, { mitarbeiterId: dario.id, mitarbeiterName: dario.name }); } const k4 = F.fahrzeuge.find((f) => /Kombi 4/.test(f.name)); k4.mitarbeiterId = null; F.zuordnungen = F.zuordnungen.filter((z) => z.fahrzeugId !== k4.id); await setz("state:fuhrpark", F);
  const K = await hol("state:fuelreq"), beleg = (j, n, tag, betrag, mehr = {}) => { const m = wer(n), v = K.anfragen[2]; K.anfragen.push({ ...v, id: `zs-kf-${j}`, clientRequestId: `zs-kf-${j}`, maId: m.id, name: m.name, status: "beleg_erhalten", betragVorschlag: betrag, betragFreigegeben: betrag, schichtInfo: { datum: tag, baustelle: "Musterstadt Gbf" }, createdAt: `${tag}T07:00:00.000Z` }); K.transaktionen.push({ id: `zs-kt-${j}`, anfrageId: `zs-kf-${j}`, betrag, gesendetAm: `${tag}T08:00:00.000Z` }); K.belege.push({ id: `zs-kb-${j}`, transaktionId: `zs-kt-${j}`, dateiId: null, belegBetrag: betrag, betragGesendet: betrag, ocrBetrag: betrag, ocrStatus: "ok", status: "eingereicht", erinnerungsStufe: 0, createdAt: `${tag}T15:00:00.000Z`, verbuchtDifferenz: 0, kmStand: 52000 + j, ...mehr }); };
  beleg(1, "Arvid", montag, 212, { ocrTickets: [{ datum: montag, betrag: 212, liter: 140 }] }); beleg(2, "Alba", plus(1, montag), 4); await setz("state:fuelreq", K);
  const U = await hol("state:unterkunft"), [h1, , h3] = U.unterkuenfte; for (const u of U.unterkuenfte) u.belegungen = u.belegungen.filter((b) => !/^(Joris|Bruno)/.test(b.name)); const lang = (u, n, bett) => { const m = wer(n); if (m) u.belegungen.push({ id: `zs-${m.id}`, maId: m.id, name: m.name, von: plus(-9), bis: "", bett }); }; lang(h1, "Joris", "Bett 3"); lang(h1, "Bruno", "Bett 4"); void h3; await setz("state:unterkunft", U);
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch(() => {});
}
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: ["josan:zwilling_eins_1223", ...String(arg("an", "")).split(",").filter(Boolean)], weltFertig: welt }), db = bank.db;
/** Toute la base : par table, chaque ligne. Les journaux et l'horloge ne comptent pas comme un changement de l'app. */
const STUMM = /^(event_log|event_idempotenz|app_fehler|audit|sessions|presence|heartbeat|client_|kv_spiegel_log|app_state_history|metrik|telemetr)/;
const foto = async () => { const t = (await db.query("select table_name t from information_schema.tables where table_schema='public' and table_type='BASE TABLE'")).rows.map((x) => x.t).filter((x) => !STUMM.test(x)), aus = {};
  for (const x of t) { const r = (await db.query(`select to_jsonb(z) j from public."${x}" z`).catch(() => ({ rows: [] }))).rows; aus[x] = new Map(r.map(({ j }) => [j.key || j.id || JSON.stringify(j).slice(0, 80), j])); } return aus; };
const flach = (v, p = "", aus = {}) => { if (typeof v === "string" && /^[[{]/.test(v)) { try { v = JSON.parse(v); } catch { /* texte */ } } if (v && typeof v === "object") { for (const [k, w] of Object.entries(v)) flach(w, p + "." + (w && w.id ? w.id : k), aus); if (!Object.keys(v).length) aus[p] = "∅"; } else aus[p] = v; return aus; };
/** Ce que l'app fait seule pendant ce temps : ses cloches d'échéance, ses journaux de Wily. */
const NEBENBEI = /^(state:notifv2.*(?:aufgabe:kette|:erinnerung|_faellig)|state:assistent|assistent_)|einst\.letzter|gesehenAm/i;
const UHR = /\.(version|updated_at|updated_by|updatedAt|stand|ts|geaendertAm|geaendert_am|geaendertVon|writeId)$/;
const anders = (a, b) => { const z = []; for (const t of Object.keys(b)) for (const k of new Set([...a[t].keys(), ...b[t].keys()])) { const x = flach(a[t].get(k)), y = flach(b[t].get(k)); for (const f of new Set([...Object.keys(x), ...Object.keys(y)])) if (x[f] !== y[f] && !UHR.test(f) && !NEBENBEI.test(`${k}${f}`) && !((x[f] ?? null) === null && (y[f] === "∅" || y[f] == null))) z.push(`${t}/${String(k).slice(0, 40)}${f} : ${String(x[f] ?? "—").slice(0, 90)} → ${String(y[f] ?? "—").slice(0, 160)}`); } return z; };
const sitzungen = {};
/** Un cliché inventé, dessiné par le navigateur : une feuille, ou une chambre. */
const bildDatei = async (p, titel) => { const x = await p.context().newPage(); await x.setViewportSize({ width: 900, height: 1200 }); await x.setContent(`<body style="margin:60px;font:28px sans-serif;background:#f6f3ec"><h1>${titel}</h1><p>Übung, alles erfunden</p><hr><p style="margin-top:700px;font:italic 40px serif">~ Muster ~</p>`); const buffer = await x.screenshot({ type: "jpeg", quality: 80 }); await x.close(); return { name: "foto-uebung.jpg", mimeType: "image/jpeg", buffer }; }; let nr = 0;
const zeig = (t, z, n = 14) => { console.log(`   ${t} : ${z.length} changement(s)`); for (const x of z.slice(0, n)) console.log("      " + x); if (z.length > n) console.log(`      … ${z.length - n} de plus`); };
for (const [n, rolle, satz] of LISTE) {
  try {
    const s = sitzungen[rolle] || (sitzungen[rolle] = await bank.sitzung({ drole: rolle, breite, planspiel: false, skala: arg("bilder") ? 2 : 1 })), p = s.page; nr++;
    const bild = async (w) => { if (!arg("bilder")) return; fs.mkdirSync(arg("bilder"), { recursive: true }); for (const t of ["light", "dark"]) { await p.evaluate((x) => { document.documentElement.dataset.theme = x; }, t); await p.waitForTimeout(250); await p.screenshot({ path: path.join(arg("bilder"), `${n}-${w}-${breite}-${t}.png`) }); } await p.evaluate(() => { document.documentElement.dataset.theme = "light"; }); };
    if (!s.warm) { await s.geh("/plan").catch(() => {}); await s.ruhig(); s.warm = true; }
    await s.geh("/"); await s.geh("/assistent"); await s.ruhig(12000, 1200);
    const vor = await foto(), alt = await p.evaluate(() => document.querySelectorAll(".ja-antwort,[data-anker='assistent.befehl']").length);
    const e = p.locator("#assistent-eingabe").filter({ visible: true }).first(); await e.fill(satz); await e.press("Enter");
    const letzte = () => p.evaluate((a) => [...document.querySelectorAll(".ja-antwort,[data-anker='assistent.befehl']")].slice(a).filter((x) => x.getClientRects().length).map((x) => x.innerText.replace(/\s+/g, " ").trim()).join(" || "), alt);
    let r = "", gleich = 0; for (let i = 0; i < 100 && gleich < 8; i++) { await warte(250); const x = await letzte(); if (x && x === r && !/wird geladen|liest|einen Moment/i.test(x)) gleich++; else gleich = 0; r = x; }
    console.log(`\n${n} · ${rolle} · « ${satz} »\n   WILY : ${r.slice(0, 1100)}`); await bild("1-karte");
    if (!hat("ja")) continue;
    const ja = p.locator('[data-anker="assistent.befehl.ja"]').filter({ visible: true }).last();
    if (!(await ja.count())) { console.log("   PAS DE « Ja »"); continue; }
    await ja.click(); const datei = p.locator('[data-anker="wily.foto-datei"]'); await Promise.race([datei.waitFor({ state: "attached", timeout: 6000 }).catch(() => {}), /foto|unterschrieben/i.test(satz) ? new Promise(() => {}) : warte(300)]); if (await datei.count()) { await bild("2a-foto-fragen"); await datei.setInputFiles(await bildDatei(p, /unterschrieben/i.test(satz) ? "Leistungsnachweis" : "Zimmer 2")); await p.waitForTimeout(800); await bild("2b-foto-da"); await p.locator('[data-anker="wily.foto-nehmen"]').click(); }
    await s.ruhig(15000, 2500); const nach = await foto(); zeig("NACH JA", anders(vor, nach)); console.log("   FIL : " + (await letzte()).slice(-420)); await bild("2-nach-ja");
    const z = p.getByRole("button", { name: /^(?:Ja, )?rückgängig/i }).filter({ visible: true }).last();
    if (!(await z.count())) { console.log("   PAS DE « Rückgängig »"); continue; }
    await z.click(); await s.ruhig(15000, 2500);
    zeig("RESTE APRÈS RÜCKGÄNGIG", anders(vor, await foto())); console.log("   FIL : " + (await letzte()).slice(-300)); await bild("3-zurueck");
  } catch (x) { console.log(`\n${n} · ${rolle} · « ${satz} »\n   PANNE DU BANC : ${String(x.stack).slice(0, 500)}`); }
}
for (const [r, s] of Object.entries(sitzungen)) { const f = [...s.http4, ...s.konsole].filter((x) => !/assistent-ki|status of 40[04]/.test(x)); if (f.length) console.log(`\nERREURS ${r} : ${[...new Set(f)].join(" | ").slice(0, 700)}`); }
await bank.zu(); process.exit(0);
