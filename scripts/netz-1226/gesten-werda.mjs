// « Wer ist da ? » bei schlechtem Netz : ein « Nicht verfügbar » kommt genau einmal an, « Rückgängig » nimmt es genau einmal zurück. Aufruf mit --gesten werda --an plan:verfuegbarkeit_woche_1226
// Die Spur : Zeilen der Person, Zeilen aller anderen, Einträge im Verlauf. Ein zweiter Eintrag heißt : zweimal geschrieben.
export const drole = "einsatzleiter", person = null;
const NAME = "Gesa Platzhalter"; let vorher = 0, id = null;
const verlauf = async (b) => (await b.db.query("select count(*)::int n from public.event_log where tabelle = 'verfuegbarkeit_woche' or quelle_key like 'verfuegbarkeit%' or aktion ilike '%verf_gbar%'")).rows[0].n;
const leer = async (b) => { const v = (await b.db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value; id = (typeof v === "string" ? JSON.parse(v) : v).mitarbeiter.find((m) => m.name === NAME).id; await b.db.query("reset role").catch(() => {}); await b.db.query("delete from public.verfuegbarkeit_woche"); vorher = await verlauf(b); };
const spur = async (h) => { const n = {}; for (const z of (await h.b.db.query("select ma_id, stand from public.verfuegbarkeit_woche")).rows) { const k = z.ma_id === id ? "zeile:" + z.stand : "andere"; n[k] = (n[k] || 0) + 1; } const v = await verlauf(h.b) - vorher; if (v) n.verlauf = v; return n; };
const blatt = async (h) => { await h.geh("/plan"); await h.warte(1500); await h.p().getByRole("button", { name: /Wer ist da\?/ }).locator("visible=true").first().click({ timeout: 8000 }); const z = h.p().locator(`[data-anker="verfuegbarkeit.blatt"] [data-ma="${id}"]`); await z.waitFor({ timeout: 10000 }); await z.scrollIntoViewIfNeeded(); return z; };
const nicht = async (h) => { const z = await blatt(h); return () => z.locator(".ist-nicht").click({ timeout: 5000 }); };
const wartet = async (h, k) => { for (const e = Date.now() + 15000; Date.now() < e; await h.warte(300)) if ((await spur(h))[k]) return; throw new Error("Vorlauf fehlt : " + k); };
export const gesten = [
  { name: "nichtda", ort: "/plan", basis: leer, bereit: nicht, spur },
  { name: "zurueck", ort: "/plan", basis: leer, bereit: async (h) => { const d = await nicht(h); await d(); await wartet(h, "zeile:nicht"); return () => h.p().locator('[data-anker="verfuegbarkeit.blatt"]').getByRole("button", { name: /^Rückgängig$/ }).click({ timeout: 5000 }); }, spur },
];
