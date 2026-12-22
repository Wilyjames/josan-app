// C2-PLAN-REGLER · 22.12.2026 — mes lignes de l'audit du Chef (AU-1.6, 5.8, 6.14, 9.5, 9.6, 9.7) par de vrais clics dans l'APP MONTÉE.
// Base PGlite inventée ; rien hors de 127.0.0.1.  node scripts/planspiel-abnahme-1222/regler-audit.mjs <CLES….tsv> <dossier captures> [largeurs]
import { bankStarten } from "./bank.mjs";
const [karte, aus, breiten = "1440,390"] = process.argv.slice(2);
const bank = await bankStarten({ karte, an: ["planspiel:plan_konzept_1222", "fix:frist_kunde_1222"] }), db = bank.db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
// ---------- le passé inventé : huit semaines closes, les cas des dernières semaines, deux décisions anciennes ----------
const spalten = (await q("select column_name c from information_schema.columns where table_name = 'zwilling_kette_woche'")).map((x) => x.c);
const montag = new Date(); montag.setUTCDate(montag.getUTCDate() - ((montag.getUTCDay() + 6) % 7));
const vor = (n) => { const d = new Date(montag); d.setUTCDate(d.getUTCDate() - 7 * n); return d.toISOString().slice(0, 10); };
for (let n = 1; n <= 12; n += 1) for (const [glied, h] of [[1, 400], [2, 392], [3, 380], [4, 372], [5, 300], [7, 280]]) await q("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1, $2, $3) on conflict (montag, glied) do update set stunden = excluded.stunden", [vor(n), glied, h]);
let nr = 0; const fall = (regel, inhaber, alt, dauer, std, frist = null) => q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, frist, inhaber, offen, erste_am, geschlossen_am)
  values ($1, 'kompass', 'banc', $2, 'Erfundener Fall', $3::jsonb, case when $7::int is null then null else current_date - $7::int end, $4::text[], $6::numeric is null, now() - make_interval(days => $5), case when $6::numeric is null then null else now() - make_interval(days => $5) + make_interval(hours => $6::int) end)`,
[`kompass:regler_audit_${nr += 1}`, regel, JSON.stringify({ sid: `ra-${nr}`, stunden: std, baustelle: nr % 2 ? "Musterstadt Gbf" : "Beispielhausen Bf" }), inhaber, alt, dauer, frist]);
for (let i = 0; i < 12; i += 1) await fall("ln_fehlt", ["lnb"], 5 + i * 1.7 | 0, 24 * (2 + i % 6), 8, 4 + i * 1.7 | 0);
for (let i = 0; i < 6; i += 1) await fall("aufgabe_blockiert", ["teamleiter"], 3 + i * 3, 30 + i * 20, 7.5);
const am = new Date(Date.now() - 75 * 864e5).toISOString();
await q("insert into public.zwilling_soll (ziel, wert, einheit, art, geaendert_am) values ('glied:5', 0.9, 'anteil', 'ersetzt', $1) on conflict (ziel) do update set wert = 0.9, einheit = 'anteil', aktiv = true, geaendert_am = $1", [am]).catch((e) => console.log("SOLL", e.message));
console.log("Spalten soll_verlauf", (await q("select column_name c from information_schema.columns where table_name = 'zwilling_soll_verlauf' order by ordinal_position")).map((x) => x.c).join(), "| kette", spalten.join());
await q("insert into public.zwilling_soll_verlauf (ziel, vorher, nachher, von_profil, am) values ('glied:5', null, $1::jsonb, 'chefin', $2)", [JSON.stringify({ geste: "ersetzen", wert: 0.9 }), am]).catch((e) => console.log("VERLAUF", e.message));
await q("insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit) values ('objektiv', 'plan_bestaetigt', 'firma', '', 3, 'tage')").catch((e) => console.log("FRIST", e.message));
console.log("Spalten frist-journal", (await q("select table_name t, string_agg(column_name, ',' order by ordinal_position) c from information_schema.columns where table_schema = 'public' and column_name = 'ziel' and table_name like 'zwilling%verlauf%' group by 1").catch(() => [])).map((x) => x.t).join());
await q("insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von_profil, am) values ('frist', 'objektiv:plan_bestaetigt@firma', $1::jsonb, $2::jsonb, 'chefin', $3)", [JSON.stringify({ wert: 2, einheit: "tage" }), JSON.stringify({ wert: 3, einheit: "tage" }), am]).catch((e) => console.log("FRIST-VERLAUF", e.message));
// les réponses et les Nachweise des semaines closes à des jours différents : 5, 3 ou 1 jour avant le lundi ; 1, 3 ou 5 Werktage après le dimanche
const tagMo = (t) => { const m = /^(\d\d)\.(\d\d)-\d\d\.(\d\d)\.(\d\d)$/.exec(t); if (!m) return null; const j = 2000 + Number(m[4]) - (Number(m[2]) === 12 && Number(m[3]) === 1 ? 1 : 0); return Date.UTC(j, Number(m[2]) - 1, Number(m[1]), 9); };
for (const key of ["state:conf2", "state:ln"]) {
  const z = (await q("select value from public.app_state where key = $1", [key]))[0]; if (!z) continue; const alsText = typeof z.value === "string", v = alsText ? JSON.parse(z.value) : z.value; let i = 0;
  for (const [k, e] of Object.entries(v)) { const mo = tagMo(k.split(/[_|]/)[0]); if (mo == null || mo >= montag.getTime() - 36e5 * 24 || !e) continue; i += 1;
    if (key === "state:conf2") for (const r of Object.values(e.schichten || {})) r.ts = new Date(mo - [5, 3, 1][i % 3] * 864e5).toISOString(); else if (e.ts) e.ts = new Date(mo + (6 + [1, 3, 5][i % 3]) * 864e5).toISOString(); }
  await q("update public.app_state set value = $2 where key = $1", [key, alsText ? JSON.stringify(v) : v]).catch((e) => console.log("ZEITEN", key, e.message)); console.log("Zeiten gesetzt", key, i);
}
const fristen = async () => JSON.stringify(await q("select element, portee, portee_ref, wert::float w, aktiv from public.zwilling_frist where element = 'ln_3t' order by portee, portee_ref"));

for (const breite of breiten.split(",").map(Number)) {
  const s = await bank.sitzung({ drole: "chefin", breite }), p = s.page, n = `${aus}/regler-${breite}`, sag = (...x) => console.log(breite, ...x);
  try {
    if (s.griff) { sag("GRIFF", s.griff, s.konsole, s.http4.slice(0, 5)); continue; }
    // un vrai clic au milieu de la partie visible ; la ville redessine le panneau quand une lecture arrive : on vise de nouveau
    const k = async (l, versuche = 8) => { let warum = "";
      for (let i = 0; i < versuche; i += 1) {
        const x = await l.evaluate((e) => { e.scrollIntoView({ block: "center", behavior: "instant" }); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, t = document.elementFromPoint(x, y); return { x, y, frei: !!t && (t === e || e.contains(t) || t.contains(e)), da: t && (t.className || t.tagName), zu: !!e.disabled }; }, null, { timeout: 5000 }).catch((e) => ({ da: e.message.slice(0, 80) }));
        if (x.frei && !x.zu) { await (breite < 600 ? p.touchscreen.tap(x.x, x.y) : p.mouse.click(x.x, x.y)); await p.waitForTimeout(250); return true; }
        warum = `${x.da}${x.zu ? " (gesperrt)" : ""}`; await p.waitForTimeout(700);
      }
      throw new Error(`Klick nicht möglich: ${warum}`); };
    const eins = (t) => t.replace(/\n+/g, " | ");
    await s.ruhig(30000, 3000); s.schreiben.length = 0;
    const oeffne = async (ort) => { await p.evaluate((o) => { const m = /^kat\.(.+)$/.exec(o); if (m) window.PL_SEITE.oeffneZeile(window.PL.kat().findIndex((z) => z.id === m[1])); else window.PL_SEITE.oeffne(o, "stellen"); }, ort); await p.waitForSelector(".e22-ort", { timeout: 15000 }).catch(() => {}); await s.ruhig(10000, 1200); const m = p.locator(".e22-ort > button", { hasText: "Mehr" }); if (await m.count()) { await k(m.first()).catch(() => {}); await p.waitForTimeout(400); if (await m.count()) await k(m.first()).catch(() => {}); } };
    const R = (id) => p.locator(`[data-e22-regler="${id}"]`).first();
    const probieren = async (ort, id, tun) => {
      await oeffne(ort); const r = R(id); if (!(await r.count())) return sag("FEHLT", ort, id, eins(await s.text(".e22-ort")).slice(0, 300));
      await tun(r); await s.ruhig(8000); await p.waitForFunction((i) => { const e = document.querySelector(`[data-e22-regler="${i}"]`); return e && !/wird gerechnet/.test(e.textContent); }, id, { timeout: 45000 }).catch(() => {}); await p.waitForTimeout(300); sag(`PROBE ${id}:`, eins(await r.innerText()).slice(0, 900)); await r.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await p.waitForTimeout(300); await s.bild(`${n}-probe-${id.replace(/[^a-z0-9]+/gi, "-")}.jpg`);
      const v = p.getByText("Verwerfen", { exact: true }); if (await v.count()) await k(v.first());
    };
    const mehr = (r) => k(r.getByRole("button", { name: "mehr", exact: true })), wenig = (r) => k(r.getByRole("button", { name: "weniger", exact: true }));
    // AU-5.8, AU-9.7 : d'où vient le Ziel, quand il change
    for (const g of [5, 3]) { await oeffne(`g${g}`); const r = R(`soll.glied.${g}`); if (await r.count()) { await k(r.locator(".e22-woher summary")); sag(`WOHER g${g}:`, eins(await r.innerText())); await s.bild(`${n}-woher-g${g}.jpg`); } else sag("FEHLT soll", g); }
    // AU-6.14, AU-9.5 : six réglages
    await probieren("g5", "soll.glied.5", wenig);
    await probieren("g5", "frist.objektiv.ln_3t", wenig);
    // AU-9.5 : aucun cas inventé pour celle-ci ; l'app n'écrit qu'un fait groupé, le rejeu lit les Schichten et leurs réponses
    sag("Fakten schicht_unbestaetigt:", JSON.stringify(await q("select id, frist, daten->'stunden' std from public.zwilling_fakten where regel = 'schicht_unbestaetigt'")));
    await probieren("g3", "frist.objektiv.plan_bestaetigt", mehr);
    await probieren("prof.lnb", "vertretung.lnb", async (r) => { const v = r.locator("[data-e22-vorschlag]"); if (await v.count()) return k(v); await k(r.locator(".e22-wahl")); await k(r.locator(".e22-option input:not(:checked)").first()); });
    await probieren("prof.lnb", "traeger.lnb", async (r) => { const o = r.locator(".e22-option"); sag("Personen:", await o.count()); if (await o.count()) await k(o.first()); });
    const kat = "kat.e1653ac7cc";
    await probieren(kat, "verteilung.e1653ac7cc", (r) => k(r.locator(".e22-option input:not(:checked)").first()));
    await probieren(kat, "autonomie.e1653ac7cc", async (r) => { await k(r.locator(".e22-wahl")); await k(r.locator(".e22-option input:not(:checked)").first()); });
    sag("geschrieben beim Ausprobieren:", JSON.stringify(s.schreiben.map((x) => x.pfad.split("/").pop()).filter((x) => /setzen|speichern|anwenden/.test(x) && x !== "zwilling_messung_stunden_setzen")));
    // AU-9.6 : la Frist d'un client, depuis une Baustelle
    sag("Frist vorher", await fristen());
    const bau = await p.evaluate(() => { const b = Object.values(window.PL_APP).find((x) => x && Array.isArray(x.wochen)), m = {}; for (const w of (b && b.wochen) || []) for (const x of [...(w.mit || []), ...(w.ohne || [])]) m[x.name] = x.id; return Object.entries(m); }); sag("Orte:", JSON.stringify(bau));
    const innen = async (name) => { const id = (bau.find(([n]) => n.includes(name)) || [])[1]; if (!(await p.evaluate((x) => window.PL_SEITE.innen(x), id))) return false; await p.locator(".pli [data-e22-hier]").first().waitFor({ timeout: 150000 }); await s.ruhig(12000, 1500); await k(p.locator(".pli [data-e22-hier]").first()); await p.locator(".pli .e22-ort").first().waitFor({ timeout: 15000 }); const m = p.locator(".pli .e22-ort > button", { hasText: "Mehr" }); if (await m.count()) await k(m.first()).catch(() => {}); return true; };
    await innen("Musterstadt"); const f = p.locator('[data-e22-regler^="frist.objektiv.ln_3t@projekt:"]').first();
    if (await f.count()) {
      await k(f.getByRole("button", { name: /Alle von/ })); await wenig(f); await s.ruhig(8000); sag("KUNDE:", eins(await f.innerText()).slice(0, 900)); await f.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await s.bild(`${n}-kunde.jpg`);
      s.schreiben.length = 0; await k(p.locator("[data-e22-uebernehmen]").first()); await p.waitForSelector('[data-e22-leiste="fertig"],.e22-fehler', { timeout: 30000 }); await s.ruhig(15000);
      sag("KUNDE geschrieben:", JSON.stringify(s.schreiben.map((x) => [x.pfad, x.body])), eins(await s.text(".e22-leiste,.e22-fehler")), await fristen()); await s.bild(`${n}-kunde-fertig.jpg`);
      await p.evaluate(() => window.PL_SEITE.innenZu()); await p.waitForTimeout(500); await innen("Beispielhausen"); const b = p.locator('[data-e22-regler^="frist.objektiv.ln_3t@projekt:"]').first(); await k(b.locator(".e22-woher summary")); sag("ANDERE BAUSTELLE:", eins(await b.innerText())); await s.bild(`${n}-kunde-andere.jpg`);
      await k(p.locator("[data-e22-zurueck]").first()).catch((e) => sag("kein Rückgängig", e.message.slice(0, 80))); await p.getByText("Rückgängig gemacht").first().waitFor({ timeout: 60000 }).catch(() => {}); await s.ruhig(15000, 2500); sag("nach Rückgängig", await fristen());
    } else sag("FEHLT Baustelle", eins(await s.text(".pli")).slice(0, 900));
    // AU-1.6 : la promesse face au résultat, la correction
    await p.evaluate(() => { try { window.PL_SEITE.innenZu(); } catch { /* rien d'ouvert */ } }); await p.waitForTimeout(600); await k(p.locator(".pl-fragen button", { hasText: "Einstellen" }).first()); await p.waitForTimeout(500); await s.ruhig(8000); await k(p.getByRole("tab", { name: "Hat es gewirkt" })); await p.waitForTimeout(400);
    sag("GEWIRKT:", eins(await s.text(".e22-verlauf")).slice(0, 2200)); const ko = p.locator("[data-e22-korrektur] button").first(); if (await ko.count()) { await k(ko); await s.ruhig(6000); sag("KORREKTUR:", eins(await s.text(".e22-leiste"))); } await s.bild(`${n}-gewirkt.jpg`);
  } catch (e) { sag("FEHLER", String(e.message).slice(0, 700)); sag("Liste danach:", (await s.text(".e22-verlauf").catch(() => "")).replace(/\n+/g, " | ").slice(0, 1500)); await s.bild(`${n}-fehler.jpg`).catch(() => {}); }
  finally { const b = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth).catch(() => null);  sag("Konsole", s.konsole.slice(0, 6), "4xx", [...new Set(s.http4)].slice(0, 8), "fremd", s.fremd.length, "Überlauf", b); await s.zu(); }
}
await bank.zu(); process.exit(0);
