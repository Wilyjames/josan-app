// Gestes communs des sondes off-c (pas un banc). DONNÉES INVENTÉES.
/** Coupe / rend le réseau d'un contexte : navigator.onLine ET le double Supabase (page.route passe avant setOffline). */
export function netzSchalter(w) {
  const aus = new Set();
  const vorher = w.tor;
  w.tor = async (req) => (aus.has(req.kontext) ? "abbruch" : vorher ? vorher(req) : "weiter");
  return async (ctx, name, an) => { if (an) aus.delete(name); else aus.add(name); await ctx.setOffline(!an); };
}
/** Ouvre l'écran Tank une fois EN LIGNE (ses fichiers entrent au cache du service worker). */
export async function tankOeffnen(p) {
  await p.getByRole("button", { name: /^Tank/ }).first().click();
  await p.getByRole("button", { name: /Neue Anfrage/ }).first().waitFor({ timeout: 30000 });
}
/** Remplit l'assistant « Neue Kraftstoff-Anfrage » (Besonderheit « Sonstiges ») jusqu'au bouton « Anfrage senden ». */
export async function tankAnfrage(p, grund) {
  await tankOeffnen(p);
  await p.getByRole("button", { name: /Neue Anfrage/ }).first().click();
  await p.getByRole("button", { name: /^Sonstiges/ }).first().click();
  await p.locator("textarea").first().fill(grund);
  await p.locator("input[placeholder^='Wohin']").fill("Musterweg 1, Karlsruhe");
  for (let i = 0; i < 8; i++) {
    if (await p.getByRole("button", { name: /Anfrage senden/ }).count()) break;
    if (await p.getByRole("button", { name: /^Auto/ }).count()) await p.getByRole("button", { name: /^Auto/ }).first().click();
    await p.getByRole("button", { name: /Weiter/ }).first().click();
    await p.waitForTimeout(900);
  }
  await p.getByRole("button", { name: /Anfrage senden/ }).first().click();
}
/** La file locale, sans les valeurs. */
export const file = (p) => p.evaluate(() => { const o = JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}"); return Object.fromEntries(Object.entries(o).map(([k, e]) => [k, { grund: e.grund, geparkt: e.geparkt ? e.geparkt.ursache : null }])); });
/** Les demandes Kraftstoff vues par le serveur. */
export async function anfragen(w) {
  const r = (await w.db.query("select value, version from public.app_state where key = 'state:fuelreq'")).rows[0];
  return r ? JSON.parse(r.value).anfragen : [];
}
export const warteBis = async (fn, { ms = 60000, takt = 500 } = {}) => { const ende = Date.now() + ms; for (;;) { const x = await fn(); if (x) return x; if (Date.now() > ende) return null; await new Promise((r) => setTimeout(r, takt)); } };
export function urteil(name, ok, mess, datei) {
  if (datei) { try { import("node:fs").then((fs) => fs.writeFileSync(datei, JSON.stringify(mess, null, 2) + "\n")); } catch { /* relevé facultatif */ } }
  console.log(JSON.stringify({ banc: name, ergebnis: ok ? "VERT" : "ROUGE", ...mess }, null, 2));
  return ok ? 0 : 1;
}
