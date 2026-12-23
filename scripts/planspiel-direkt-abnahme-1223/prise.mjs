// C2-PLAN-ABNAHME · 23.12.2026 — la petite prise du banc sur le moteur du direct (window.__direkt), ajoutée au build du banc seulement.
export const PRISE = `
window.__direkt = async (profil) => {
  const [L, KX, D, { supabase: sb }] = await Promise.all([import("./modules/planspielFassung/direkt/lauf.js"), import("./modules/planspielFassung/direkt/kontext.js"), import("./modules/planspielFassung/direkt/dauerlauf.js"), import("./supabase.js")]);
  const { teile, fehler } = await L.alleTeile(), P = { teilZeit: {}, staende: [], formfehler: fehler, teile: teile.map((t) => ({ name: t.name, tabellen: t.tabellen, liefert: t.liefert, braucht: t.braucht })) };
  const d = D.dauerlaufNeu({ teile, kontext: async (alt) => KX.kontextNeu({ sb, profil, alt }), melde: (e) => { P.teilZeit[e.name] = Date.now(); }, fertig: (s) => { const neu = {}; for (const [w, x] of (s.K ? s.K.werte : [])) { let j; try { j = JSON.stringify(x, (k, v) => (v instanceof Map ? [...v] : v instanceof Set ? [...v] : typeof v === "function" ? undefined : v)); } catch { j = null; } neu[w] = j; } s.anders = P.alt ? Object.keys(neu).filter((w) => neu[w] !== P.alt[w]) : []; P.alt = neu; P.K = s.K; P.staende.push({ wann: Date.now(), gelesen: s.gelesen, ms: s.ms, teilweise: s.teilweise, fehler: s.fehler, bericht: s.bericht, anders: s.anders, teilZeit: { ...P.teilZeit } }); P.teilZeit = {}; } });
  const tab = [...new Set(teile.flatMap((t) => t.tabellen).map((t) => t.split("#")[0]).filter((t) => t !== "uhr" && t !== "app_state"))]; P.tab = tab;
  const k = sb.channel("abnahme:direkt"); k.on("postgres_changes", { event: "*", schema: "public", table: "app_state_signal" }, (x) => { const key = x.new && x.new.key; P.signale.push([Date.now(), "app_state", key || "?"]); d.geaendert([key ? "app_state#" + key : "app_state"]); });
  for (const t of tab) k.on("postgres_changes", { event: "*", schema: "public", table: t }, () => { P.signale.push([Date.now(), t]); d.geaendert([t]); });
  P.signale = []; k.subscribe(); P.d = d; window.__P = P; d.start(); return P.teile.length;
};`;
