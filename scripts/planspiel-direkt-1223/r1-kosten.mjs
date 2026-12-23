// C4-ABNAHME-2 · Réserve R1 : le Teil « kosten » rejoué sur des mondes inventés difficiles (basis | leer | ohnefz | aus:<regex → 503>), date libre.
//   BANK_NODE=<scripts/planspiel-innen-w2-1223/bank-node.mjs de l arbre à essayer> BANK_TMP=<dossier> node r1-kosten.mjs leer [2027-01-01T09:00:00+01:00]
const { bankNode } = await import((await import("node:url")).pathToFileURL(process.env.BANK_NODE).href);
process.on("unhandledRejection", (e) => console.log("nicht gefangen:", String((e && e.message) || e).slice(0, 160)));
const fall = process.argv[2] || "basis", jetzt = process.argv[3] ? Date.parse(process.argv[3]) : Date.now();
const bank = await bankNode({ saat: async (db) => {
  const weg = async (sql) => { try { const r = await db.query(sql); console.log("  Saat:", sql.slice(0, 70), r.affectedRows); } catch (e) { console.log("  Saat ging nicht:", sql.slice(0, 60), e.message.slice(0, 80)); } };
  if (fall === "leer") { for (const t of ["schicht_zeilen", "schichten", "plan_wochen"]) await weg(`delete from public.${t}`); await weg(`delete from public.app_state where key like 'plan:%'`); }
  if (fall === "ohnefz") { for (const t of ["fuhrpark_kv_eintraege", "fahrzeuge"]) await weg(`delete from public.${t}`); await weg(`delete from public.app_state where key='state:fuhrpark'`); }
} });
if (fall.startsWith("aus:")) { const re = new RegExp(fall.slice(4)), f0 = globalThis.fetch; let n = 0; globalThis.fetch = async (u, i) => { const s = typeof u === "string" ? u : u.url || String(u); if (re.test(s)) { n++; return new Response('{"message":"aus"}', { status: 503, headers: { "content-type": "application/json" } }); } return f0(u, i); }; process.on("exit", () => console.log("  503 gegeben:", n)); }
const { kontextNeu } = await bank.lade("/src/modules/planspielFassung/direkt/kontext.js"), { laufen } = await bank.lade("/src/modules/planspielFassung/direkt/lauf.js"), { teil } = await bank.lade("/src/modules/planspielFassung/direkt/teile/kosten.js");
const K = kontextNeu({ sb: bank.sb, jetzt }); const { bericht } = await laufen(K, [teil]);
const z = bericht[0]; if (z.zustand !== "fertig") console.log(z);
else { const w = K.KOSTENWELT; console.log(JSON.stringify({ fall, heute: K.heute, kw: K.kw, ms: z.ms, km: w.km.length, kmMatrix: w.kmMatrix.length, vertrag: w.vertrag.length, ist: w.vertrag.map((v) => v.ist), kosten: w.vertrag.map((v) => v.kosten === null ? "null" : typeof v.kosten), huellen: Object.keys(w.huellen).length, nacht: w.nacht.length, tarif: Object.fromEntries(Object.entries(w.tarif).map(([k, v]) => [k, Array.isArray(v) ? v : v === null ? null : k === "regel" ? v : "Wert"])), fahrt: w.vergleich.fahrt && w.vergleich.fahrt.n, nachtN: w.vergleich.nacht && w.vergleich.nacht.n, fehlt: w.fehlt })); }
await bank.zu(); process.exit(0);
