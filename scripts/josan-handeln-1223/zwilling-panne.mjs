// ============================================================
//  S2-HANDELN 24.12.2026 — LES ORDRES DU ZWILLING DANS L'APP ENTIÈRE, QUAND LE SERVEUR FAIT DÉFAUT (la vraie ville, PGlite, données inventées).
//  Ville → Raum „Vorschläge“ → Ja : ① le Ja en 503 ; ② le Ja enregistré, réponse perdue ; ③ l'écriture du geste en 503 ; ④ l'écriture faite, réponse
//  perdue ; ⑤ le résultat pas confirmé ; ⑥ „Rückgängig“ en 503 ; ⑦ deux personnes. Jamais « ausgeführt » avant le serveur, jamais deux fois.
//    BANK_TMP=<d> node scripts/josan-handeln-1223/zwilling-panne.mjs --karte <CLES.tsv> --dist <dist> [--breite 360] [--bilder <d>]
// ============================================================
import fs from "node:fs"; import path from "node:path"; process.env.TZ = "Europe/Berlin";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = +arg("breite", "1440"), VIEL = process.argv.includes("--viel"), TYP = "vw.dokumentTypen.dokumentTypLoeschen";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); let rot = 0;
const pruefe = (n, gut, mehr = "") => { if (!gut) rot += 1; console.log(`${gut ? "ok  " : "ROT "} ${breite} · ${n}${mehr && (!gut || VIEL) ? ` · ${String(mehr).replace(/\s+/g, " ").slice(0, 700)}` : ""}`); };
const warte = (ms) => new Promise((r) => setTimeout(r, ms)), bis = async (f, max = 25000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(80); } return null; };
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: ["planspiel:fassung_1223", "vernetzung:ausfuehrer_1217", "concept:vernetzung_1217", "vernetzung:wirkung_verw_1217", "planspiel:fassung_antwort_1223", "zwilling:vorschlag_ja_1223", ...(arg("an") ? arg("an").split(",") : [])] }), db = bank.db;
const vw = async () => { const w = (await db.query("select value from public.app_state where key = 'state:verwaltung'")).rows[0], v = w && w.value; return (typeof v === "string" ? JSON.parse(v) : v) || {}; };
async function frage(m) {
  await db.query("update public.zwilling_auftraege set status = 'verworfen' where status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig')");
  await db.query("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status) values ($1,$2,'D4.verwaltung.dokumentTypen','verwaltung.dokumentTypLoeschen',$3::jsonb,3,'wartet_ja')", [`stumm:${m}`, TYP, JSON.stringify({ typ: `stumm-${m}` })]);
}
/** Alle Scheine von Anfang an : die App liest sie einmal, wie im Alltag. */
{ const v = await vw(); await db.query("insert into public.app_state (key, value) values ('state:verwaltung', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ ...v, dokumentTypen: [...(v.dokumentTypen || []), ..."abcdefg".split("").map((m) => ({ id: `stumm-${m}`, name: `Übungsschein ${m}`, kategorie: "qualifikation" }))] })]); }
const status = async (m) => { const r = (await db.query("select status s, grund g, ergebnis e from public.zwilling_auftraege where schluessel = $1", [`stumm:${m}`])).rows[0] || {}; return r.s + (r.e && r.e.fehler ? "|" + r.e.fehler : ""); };
const lebt = async (m) => ((await vw()).dokumentTypen || []).some((t) => t && t.id === `stumm-${m}` && !t.deletedAt);
async function einer(drole) {
  const s = await bank.sitzung({ drole, breite, planspiel: false, skala: arg("bilder") ? 2 : 1, ...(breite <= 414 ? { hoehe: 780 } : {}) }), p = s.page, K = '[data-geste="planspiel-reiter-planspiel"]';
  await p.waitForSelector("nav", { timeout: 90000 }); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K);
  const stadt = async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
  if (!(await bis(stadt, 90000))) throw new Error("die Stadt steht nicht"); await s.ruhig(20000); await warte(3000);
  const js = async (f, a) => (await bis(stadt)).evaluate(f, a), blatt = () => p.locator("[data-pfa]").innerText({ timeout: 3000 }).then((t) => t.replace(/\s+/g, " "));
  const zu = async () => { if (await p.locator("[data-pfa]").count()) { await p.locator("[data-pfa] .psd-blatt-fuss button").last().click(); await warte(300); } };
  const auf = async (m) => { await zu(); await js(() => { oeffnen("zwilling", HAUS.zwilling.r.findIndex((r) => r[0] === "Vorschläge")); malen({ alles: true }); act("antwLesen"); }); await warte(1200);
    for (let i = 0; ; i++) try { await (await bis(stadt)).locator(`[data-antw="wartet_ja:${TYP}"] [data-do$=":ja"]`).click({ timeout: 8000 }); break; } catch (e) { if (i > 3) throw e; }
    await p.waitForSelector("[data-pfa=ja] [data-pfa-ja]", { timeout: 20000 }); await warte(300); const k = p.locator("[data-pfa] .pfa-liste input"); for (let i = 0, n = await k.count(); i < n; i++) if (await k.nth(i).isChecked()) await k.nth(i).click(); await p.locator("[data-pfa] .pfa-liste label", { hasText: `Übungsschein ${m}` }).first().click({ timeout: 8000 }).catch(async (e) => { throw new Error(`${e.message} · ${await blatt()}`); }); };
  const fertig = async () => (await bis(async () => (await p.locator("[data-pfa-ja]").count()) === 0 && (await p.locator("[data-pfa] .psd-blatt-fuss button[aria-disabled=true], [data-pfa] .psd-blatt-fuss button[disabled]").count()) === 0 && blatt(), 30000)) || blatt();
  const ja = async () => { await p.locator("[data-pfa-ja]").click(); await warte(200); return fertig(); }, rueck = async () => { await p.locator("[data-pfa-rueck]").click(); await warte(300); return bis(async () => { const t = await blatt(); return !(await p.locator("[data-pfa-rueck]").count()) && t; }, 30000); };
  const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `zwilling-${breite}-${n}.png`) }); } };
  return { s, p, auf, ja, rueck, blatt, zu, bild };
}
const JA = /zwilling_auftrag_(ja|vorschlag_ja)/, MELDEN = /zwilling_auftrag_(erledigt|einmal_abschliessen)/, RUECK = /zwilling_auftrag_rueckgaengig/, SCHREIB = (pf, m) => /app_state|kv_|verwaltung/.test(pf) && !["GET", "HEAD"].includes(m) && !/_lesen/.test(pf);
const LUEGE = /\d+ Auftr(ag|äge) ausgeführt\./, EHRLICH = /nicht geantwortet|nicht bestätigt|nicht gelesen|Netz/i;
try {
  const E = await einer("chefin"), { s } = E;
  for (const [m, was, wie, treffer, soll] of [
    ["a", "① Ja in 503", "stoerung", (pf) => JA.test(pf), (st, l) => st === "wartet_ja" && l],
    ["b", "② Ja gespeichert, Antwort verloren", "verloren", (pf) => JA.test(pf), (st, l) => l],
    ["c", "③ Schreiben in 503", "stoerung", SCHREIB, (st) => !/^ausgefuehrt/.test(st)],
    ["d", "④ geschrieben, Antwort verloren", "verloren", SCHREIB, (st) => true || st],
    ["e", "⑤ Ergebnis nicht bestätigt (503)", "stoerung", (pf) => MELDEN.test(pf), (st, l) => !l],
  ]) {
    await frage(m); await E.auf(m); let n = 0; s[wie] = (pf, me, t) => { const w = treffer(pf, me, t); if (w) { n++; if (VIEL) console.log("    ", wie, me, pf); } return w; }; const x = await E.ja(); await E.bild(m); s[wie] = null; await warte(2500); const st = await status(m), l = await lebt(m);
    pruefe(`${was} : nie „ausgeführt“, und so gesagt`, n > 0 && !LUEGE.test(x) && EHRLICH.test(x) && soll(st, l), `${n} · ${st} · ${l ? "lebt" : "weg"} · ${x}`);
    if (m === "a") { const y = await (async () => { await E.auf(m); return E.ja(); })(); await warte(800); pruefe("① danach geht dasselbe Ja, einmal", LUEGE.test(y) && !(await lebt(m)) && (await status(m)) === "ausgefuehrt", `${await status(m)} · ${y}`); }
  }
  { await frage("f"); await E.auf("f"); await E.ja(); s.stoerung = (pf, me) => RUECK.test(pf) || SCHREIB(pf, me); const y = await E.rueck(); await E.bild("f"); s.stoerung = null; await warte(2500); pruefe("⑥ Rückgängig in 503: nie „zurückgenommen“", !!y && !/^.*\b1 Auftrag zurückgenommen\.(?!,)/.test(y), `${await status("f")} · ${(await lebt("f")) ? "lebt" : "weg"} · ${y}`); }
  { const Z = await einer("master"); await frage("g"); await E.auf("g"); await Z.auf("g"); const a = await Z.ja(), b = await E.ja(); await E.bild("g"); await warte(800); pruefe("⑦ zwei Personen: einmal ausgeführt, die zweite erfährt es", LUEGE.test(a) && !LUEGE.test(b) && !(await lebt("g")), `A ${a} · B ${b}`); await Z.s.zu(); }
  const f = s.konsole.filter((x) => /pageerror/.test(x)); pruefe("keine Fehler der Seite", !f.length, f.join(" | "));
} catch (e) { pruefe("Ablauf", false, e && e.stack); } finally { await bank.zu(); }
console.log(rot ? `${rot} rot` : "alles gut"); process.exit(rot ? 1 : 0);
