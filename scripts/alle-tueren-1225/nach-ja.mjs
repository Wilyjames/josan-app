// FONCTIONS-1 · 25.12.2026 — DE BOUT EN BOUT, NACH EINEM JA, dans l'app montée (monde inventé, base PGlite en mémoire) : une Schicht refusée et la Dokumentation d'une semaine finie.
// L'app trouve, demande l'ordre, l'ordre se LIT (personne, jour, Baustelle), la direction dit Ja à l'écran, l'app écrit.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=<dist>] [BREITE=390] [NUR=lesen] node scripts/alle-tueren-1225/nach-ja.mjs <dossier>   (code 1 si un contrôle est faux)
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "nach-ja"] = process.argv.slice(2), B = Number(process.env.BREITE) || 1440, z = {}, pruef = {};
const IDS = ["D5.ketten.ersatzAbgelehnt", "projekte.ablauf.projektDoku"], WER = process.env.WER || "enno sandmark", WOCHE = process.env.WOCHE || "28.12-03.01.27", ZELLE = process.env.ZELLE || "b0:t1:p0";
const bank = await bankStarten({ karte: process.env.KARTE, ohne: ["autopilot:geld_1214"], ...(process.env.DIST ? { dist: process.env.DIST } : {}), an: ["vernetzung:alle_tueren_1225", "zwilling:auftrag_klartext_1223", "projekte:dokumentation_1214", "zwilling:loest_alles_1224", ...(process.env.AN || "").split(",").filter(Boolean)] });
const q = async (s, p) => (await bank.db.query(s, p)).rows, schreib = () => { fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify({ pruef, ...z }, null, 1)); };
const sag = (k, v) => { z[k] = v; schreib(); console.log(k, JSON.stringify(v).slice(0, 700)); }, gut = (k, ok) => { pruef[k] = !!ok; schreib(); console.log(ok ? "ok  " : "ROT ", k); };
const wert = async (k) => { const v = ((await q("select value from public.app_state where key = $1", [k]))[0] || {}).value; return typeof v === "string" ? JSON.parse(v) : v; }, setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
const ts = new Date().toISOString(), C = (await wert("state:conf2")) || {}, k = `${WOCHE}_${WER}`; C[k] = { ...(C[k] || {}), ts, schichten: { ...((C[k] || {}).schichten || {}), [ZELLE]: { st: "abgelehnt", ts } } }; await setzen("state:conf2", C);
for (const id of IDS) await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, 3, 'eigen') on conflict (ablauf_id) do update set stufe = 3, quelle = 'eigen'", [id]);
const auftraege = () => q("select id, ablauf, status, entwurf, ergebnis from public.zwilling_auftraege where ablauf = any($1) order by ablauf, erstellt_am", [IDS]);
const s = await bank.sitzung({ drole: "master", breite: B, planspiel: false, skala: 2 }), offen = async (w) => { await s.geh(w); await s.ruhig(15000, 900); };
try {
  await offen("/plan"); await offen("/lage"); for (let i = 0; i < 40 && new Set((await auftraege()).map((a) => a.ablauf)).size < 2; i++) await s.page.waitForTimeout(3000);
  const a1 = await auftraege(); sag("auftraege", a1.map((a) => [a.ablauf, a.status, a.entwurf])); gut("beide Funde sind Aufträge", new Set(a1.map((a) => a.ablauf)).size === 2); gut("beide warten auf ein Ja", a1.length > 0 && a1.every((a) => a.status === "wartet_ja"));
  // le chemin d'une personne : « 6 warten auf dein Ja · Öffnen », puis chaque groupe s'ouvre
  const listeAuf = async () => { await offen("/zwilling_regler"); await s.page.waitForTimeout(4000); await s.page.locator("section, div").filter({ hasText: /warte[tn]+ auf dein Ja/ }).getByText("Öffnen", { exact: true }).last().click({ timeout: 6000 }).catch((e) => sag("oeffnen", String(e).slice(0, 160))); await s.page.waitForTimeout(4000); await s.ruhig(15000, 900);
    await s.page.locator('[data-anker="zn.vorschlaege.andere"] > summary').click({ timeout: 3000 }).catch(() => {}); for (const g of await s.page.locator('li.zn-ordnung').all()) await g.locator('[data-geste="zn-ansehen"]').first().click({ timeout: 2500 }).catch(() => {}); await s.page.waitForTimeout(5000); };
  await listeAuf(); const text = await s.page.evaluate(() => document.body.innerText); fs.writeFileSync(path.join(aus, `${B}-text.txt`), text);
  const reihen = await s.page.locator("[data-auftrag]").evaluateAll((l) => l.map((x) => [x.dataset.auftrag, x.innerText])); sag("reihen", reihen); const ids = new Set(a1.map((a) => String(a.id))), eine = s.page.locator(`[data-auftrag="${(a1.find((a) => a.ablauf === IDS[0]) || {}).id}"]`).first(); await eine.scrollIntoViewIfNeeded().catch(() => {}); await s.page.waitForTimeout(500); await s.bild(path.join(aus, `${B}-vor-ja.png`)); sag("meineReihen", reihen.filter(([id]) => ids.has(id)).length);
  gut("man liest, wer welche Schicht abgelehnt hat", new RegExp(`abgelehnt von ${WER}`, "iu").test(text)); gut("kein Abdruck in der Liste", !a1.some((a) => a.entwurf.wer && text.includes(a.entwurf.wer)));
  if (process.env.NUR !== "lesen") {
    for (const id of IDS) { const a = a1.find((x) => x.ablauf === id); await s.page.locator(`[data-auftrag="${a.id}"] [data-geste="zn-ja"]`).first().click({ timeout: 6000 }).catch((e) => sag(`klick ${id}`, String(e).slice(0, 200))); await s.page.waitForTimeout(10000); await s.ruhig(15000, 900); if (id !== IDS.at(-1)) { await s.bild(path.join(aus, `${B}-ja-1.png`)); await listeAuf(); } }
    await s.bild(path.join(aus, `${B}-nach-ja.png`)); const a2 = await auftraege(); sag("danach", a2.map((a) => [a.ablauf, a.status, a.ergebnis])); for (const id of IDS) gut(`geschrieben : ${id}`, a2.some((a) => a.ablauf === id && a.status === "ausgefuehrt"));
  }
} catch (e) { gut("durchgelaufen", false); sag("fehler", String((e && e.stack) || e).slice(0, 700)); await s.bild(path.join(aus, `${B}-fehler.png`)).catch(() => {}); }
sag("konsole", s.konsole.slice(0, 12)); sag("http4", s.http4.slice(0, 12)); await s.zu().catch(() => {}); await bank.zu(); process.exit(Object.values(pruef).every(Boolean) ? 0 : 1);
