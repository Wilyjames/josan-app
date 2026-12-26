// WARUM NENNT DER BESTE PLAN JE PROFIL ANDERE STUNDEN ? Schreibt je Profil, was die Seite dem Rechner schickt und was er antwortet (nur Bank, erfundene Welt).
//   node scripts/wily-team-1226/plan-eingang.mjs --karte <tsv> --dist <dist> --aus <ordner> [--profile a,b] [--an schalter,…]
import fs from "node:fs"; import path from "node:path"; const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, liste = (t) => String(t || "").split(",").filter(Boolean), AUS = arg("aus", "/tmp/plan-eingang"); fs.mkdirSync(AUS, { recursive: true });
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["josan:zwilling_eins_1223", "josan:wily_plattform_1224", "team:wily_buero_1225", "team:wily_alles_1226", ...liste(arg("an"))] });
if (arg("medizin") === "1") {   // eine Welt mit einer medizinischen Bescheinigung, die bei allen Helfern abgelaufen ist
  const v = JSON.parse((await bank.db.query("select value from public.app_state where key='state:verwaltung'")).rows[0].value), wer = [...new Set(v.maDokumente.map((d) => d.mitarbeiterId))].slice(0, 12);
  v.dokumentTypen.push({ id: "dt-med", name: "Eignung (Übung)", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["100 SI", "200 HELFER"] }); wer.forEach((m, i) => v.maDokumente.push({ id: `med-${i}`, mitarbeiterId: m, typId: "dt-med", ablaufAm: "2026-12-01", createdAt: "2025-12-01T08:00:00Z" }));
  await bank.db.exec("set session_replication_role = replica"); await bank.db.query("update public.app_state set value = $1 where key='state:verwaltung'", [JSON.stringify(v)]); await bank.db.exec("set session_replication_role = origin");
}
const VERGLEICH = {};
for (const drole of liste(arg("profile", "chefin,einsatzleiter,fuhrpark"))) {
  const s = await bank.sitzung({ drole, breite: Number(arg("breite", "1440")), dunkel: arg("dunkel") === "1", planspiel: false, skala: 2 }), p = s.page;
  try {
    await s.ruhig(20000);
    await p.addInitScript(() => { const W = window.Worker; window.__plan = []; window.Worker = class extends W { constructor(...a) { super(...a); this.addEventListener("message", (e) => { const q = window.__plan.find((x) => x.w === this && !x.aus); if (q) q.aus = e.data; }); } postMessage(m, ...r) { if (m && m.EIN) window.__plan.push({ w: this, ein: m, um: Date.now() }); return super.postMessage(m, ...r); } }; });
    await p.reload(); await s.ruhig(20000); await s.geh("/showroom"); await s.ruhig(12000, 1500); await p.locator("[data-anker='team.zeile.wily']").first().click(); await s.ruhig(30000, 5000);
    await p.waitForFunction(() => window.__plan.length && window.__plan.every((x) => x.aus), null, { timeout: 60000 }).catch(() => {});
    await p.locator("[data-anker='wily.smart']").first().waitFor({ timeout: 20000 }).catch(() => {}); await s.ruhig(9000, 1500);
    console.log(drole, "· Smart:", (await p.locator("[data-anker='wily.smart']").first().innerText().catch(() => "nicht da")).replace(/\s+/g, " ").slice(0, 420)); if (arg("dunkel") === "1") await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await p.getByText(/Stunden mehr (möglich|besetzt)/).first().evaluate((e) => e.scrollIntoView({ block: "center" })).catch(() => {}); await p.waitForTimeout(500); await p.screenshot({ path: path.join(AUS, `${drole}-smart.png`) });
    const alle = await p.evaluate(() => JSON.stringify(window.__plan.map((x) => ({ um: x.um, ein: x.ein, aus: x.aus || null })))); fs.writeFileSync(path.join(AUS, `${drole}.json`), alle);
    for (const x of JSON.parse(alle)) { const V = x.aus && x.aus.wert, st = V && V.lage && V.lage.danach && V.lage.danach.stunden, vo = V && V.lage && V.lage.heute && V.lage.heute.stunden; console.log(drole, "· vorher", JSON.stringify(vo || null), "· danach", JSON.stringify(st || null), "·", (x.aus && x.aus.fehler) || "", "· lage:", V && V.lage ? Object.keys(V.lage).join(",") : "—"); }
    for (const x of JSON.parse(alle)) { const m = x.ein, w = x.aus && x.aus.wert; const k = m.woche ? "Nacht · Woche" : m.plan ? `Nacht · Plan ${m.plan.art} ${m.plan.id}` : "tag" in m ? "Nacht · morgen" : m.ereignisse ? `Folgen ${JSON.stringify([m.ereignisse, m.opt || null])}` : "Bester Plan"; (VERGLEICH[k] ||= {})[drole] = { zahl: !w ? "keine Antwort" : w.zahl ? JSON.stringify(w.zahl) : w.lage ? `${w.lage.vorher.minutenOffen}→${w.lage.danach.minutenOffen} beste ${w.optionen && w.optionen[0] ? w.optionen[0].minutenOffen : "-"}` : Array.isArray(w.tage) ? JSON.stringify(w.tage.map((t) => t.zahl)) : "?", fehlt: (w && w.nichtGelesen || []).join(", ") }; }
    if (alle === "[]") console.log(drole, "· nichts gerechnet");
  } catch (e) { console.log(drole, "· Fehler", e.message.slice(0, 200)); } await s.zu();
}
// jede Rechnung, die mehr als ein Profil gemacht hat : dieselbe Zahl ?
for (const [k, je] of Object.entries(VERGLEICH)) { const z = [...new Set(Object.values(je).map((x) => x.zahl))]; if (Object.keys(je).length > 1) console.log(z.length === 1 ? "GLEICH" : "ANDERS", "·", k.slice(0, 170), "·", Object.entries(je).map(([p, x]) => `${p} ${x.zahl} [${x.fehlt}]`).join(" | ")); }
await bank.zu(); process.exit(0);
