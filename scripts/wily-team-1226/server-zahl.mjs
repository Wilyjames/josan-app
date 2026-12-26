// DIE NACHT DES SERVERS GEGEN DIE CHEFIN : dieselben Ersatzpläne ? Der Browser rechnet als Chefin, dann liest das Paket « zwilling-nacht » dieselbe Datenbank (PGlite, alles erfunden).
//   node scripts/wily-team-1226/server-zahl.mjs --karte <tsv> --dist <dist> [--medizin 1] [--an schalter,…]
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs"), N = await import("../../supabase/functions/zwilling-nacht/rechner.gen.js");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["josan:zwilling_eins_1223", "josan:wily_plattform_1224", "zwilling:nacht_server_1224", "zwilling:nacht_probe_1224", ...(arg("an", "") || "").split(",").filter(Boolean)] });
const q = async (s, p) => (await bank.db.query(s, p)).rows, eins = async (s, p) => Object.values((await q(s, p))[0])[0]; let rot = 1;
if (arg("medizin") === "1") {   // dieselbe Welt wie plan-eingang.mjs
  const v = JSON.parse((await q("select value from public.app_state where key='state:verwaltung'"))[0].value), wer = [...new Set(v.maDokumente.map((d) => d.mitarbeiterId))].slice(0, 12);
  v.dokumentTypen.push({ id: "dt-med", name: "Eignung (Übung)", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["100 SI", "200 HELFER"] }); wer.forEach((m, i) => v.maDokumente.push({ id: `med-${i}`, mitarbeiterId: m, typId: "dt-med", ablaufAm: "2026-12-01", createdAt: "2025-12-01T08:00:00Z" }));
  await bank.db.exec("set session_replication_role = replica"); await q("update public.app_state set value = $1 where key='state:verwaltung'", [JSON.stringify(v)]); await bank.db.exec("set session_replication_role = origin");
}
const s = await bank.sitzung({ drole: "chefin", planspiel: false }), p = s.page;
try {
  await s.ruhig(20000);
  await p.addInitScript(() => { const W = window.Worker; window.__plan = []; window.Worker = class extends W { constructor(...a) { super(...a); this.addEventListener("message", (e) => { const x = window.__plan.find((y) => y.w === this && !y.aus); if (x) x.aus = e.data; }); } postMessage(m, ...r) { if (m && m.EIN && "tag" in m) window.__plan.push({ w: this, ein: m }); return super.postMessage(m, ...r); } }; });
  await p.reload(); await s.ruhig(20000); await s.geh("/lage"); await p.locator("[data-anker='lage.ersatzplaene']").first().waitFor({ timeout: 60000 }); await p.waitForFunction(() => window.__plan.some((x) => x.aus), null, { timeout: 90000 });
  const da = JSON.parse(await p.evaluate(() => { const x = window.__plan.find((y) => y.aus); return JSON.stringify({ tag: x.ein.tag, wert: x.aus.wert, EIN: x.ein.EIN }); })), tag = (da.wert && da.wert.tag) || da.tag;
  const quelle = { appState: async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? r[0].value : null; }, tuer: async () => null, standardwerte: async () => [],
    praefix: async (x) => Object.fromEntries((await q("select key, value from public.app_state where key like $1", [`${x}%`])).map((z) => [z.key, typeof z.value === "string" ? JSON.parse(z.value) : z.value])),
    planWochen: () => q("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday"), planWochenLesen: async (m) => (await eins("select public.netz_plan_wochen_lesen($1::date[])", [m])) || [] };
  const karte = await eins("select value from public.app_config where key = 'read_from'"), heute = await eins("select (now() at time zone 'Europe/Berlin')::date::text");
  let stand = null;   // gelesen wie im echten Lauf : erst die Schlüsselkarte (vorbereiten), dann der Stand ; sonst fehlen die Führerscheine
  const mess = await N.nachtMessen({ karteLesen: async () => karte, standHolen: async (o) => (stand = await N.standLesen({ db: quelle, ...o })), heute, tag, vergleich: true }), n = (x) => (Array.isArray(x) ? x.length : null);
  console.log("Stand · Chefin", JSON.stringify([n(da.EIN.stand.weeks), n(da.EIN.stand.maDokumente), n(da.EIN.stand.dokumentTypen)]), "· Server", JSON.stringify([n(stand.weeks), n(stand.maDokumente), n(stand.dokumentTypen)]));
  if (arg("aus")) (await import("node:fs")).writeFileSync(arg("aus"), JSON.stringify({ tag, heute, karte, seite: da, server: stand }));   // beide Stände, um einen Unterschied zu suchen
  const Z = (w) => JSON.stringify([w && w.zahl, w && w.satz]); console.log("Chefin ·", tag, Z(da.wert), JSON.stringify(da.wert && da.wert.nichtGelesen)); console.log("Server ·", JSON.stringify(mess).slice(0, 900));
  const merk = mess.merk || mess.wert || mess; const voll = (z) => JSON.stringify(Object.entries(z || {}).filter(([, v]) => v).sort()); if (voll(merk.zahl) === voll(da.wert.zahl)) { rot = 0; console.log("GLEICH"); } else console.log("ANDERS");
} catch (e) { console.log("Fehler ·", e.message.slice(0, 300)); }
await s.zu(); await bank.zu(); process.exit(rot);
