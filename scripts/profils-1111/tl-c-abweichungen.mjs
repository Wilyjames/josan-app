// PROFILS 1111 · Teamleiter · axe C — Qualitätsmanagement › Abweichungen & Maßnahmen : « Abweichung erfassen ».
// Scénarios : double clic « Erfassen », réponse lente + second clic, réponse perdue (rejeu).
// TZ=UTC node scripts/profils-1111/tl-c-abweichungen.mjs → docs/PROFILS-1111/mesures/tl-c-abweichungen.json
import { weltStarten, menue, relevé } from "./tl-c-lib.mjs";
const aus = { sonde: "tl-c-abweichungen", faelle: [] };
const w = await weltStarten();
const tl = await w.sitzung("teamleiter", { viewport: { width: 1440, height: 900 } }); const p = tl.page;
await menue(p, "Qualitätsmanagement"); await p.waitForTimeout(1500);
const zaehlen = async (titel) => { const o = {}; for (const z of await w.sql("select key, value from public.app_state where value like $1", ["%" + titel + "%"])) if (!/eventlog|notifv2/.test(z.key)) o[z.key] = z.value.split('"' + titel + '"').length - 1;
  for (const t of (await w.sql("select table_name from information_schema.tables where table_schema='public' and table_name ~ '(nichtkonf|abweich|qm_)'")).map((x) => x.table_name)) { const n = (await w.sql(`select count(*)::int n from public.${t} x where x::text like $1`, ["%" + titel + "%"]))[0].n; if (n) o[t] = n; } return o; };
const formular = async (titel) => {
  if (!(await p.getByRole("button", { name: "Erfassen", exact: true }).count())) { await p.getByText("Abweichung erfassen").first().click(); await p.waitForTimeout(800); }
  for (const lbl of ["HERKUNFT", "WELCHER BEZUG?"]) { const k = p.locator("label", { hasText: lbl }).locator(".jw-knopf").first(); if (await k.count()) { await k.click(); await p.waitForTimeout(250); await p.locator("[role=option]").nth(1).click().catch(() => {}); await p.waitForTimeout(200); } }
  await p.locator("label", { hasText: "TITEL" }).locator("input").first().fill(titel).catch(async () => { await p.locator(".content input.inp:not([type]):not([placeholder])").last().fill(titel); });
  await p.locator("textarea").first().fill("Sonde Kollision");
  return p.getByRole("button", { name: "Erfassen", exact: true });
};
async function fall(id, titel, erwartet, name, fn) {
  const t0 = Date.now(); let extra = {}; try { extra = (await fn(t0)) || {}; } catch (e) { extra = { sondenFehler: String(e).slice(0, 300) }; }
  await p.waitForTimeout(2500);
  const r = { id, titel, erwartet, inBase: await zaehlen(name), schreiben: tl.schreibungen(t0).filter((e) => !/eventlog|notifv2|dokument/.test(e.key || e.pfad)).map((e) => e.methode + " " + (e.key || e.pfad) + " " + e.status), toasts: await tl.toasts(), ...extra };
  aus.faelle.push(r); console.log(JSON.stringify(r)); return r;
}
await fall("N1", "double clic « Erfassen »", "1 Abweichung", "SondeN1", async () => { const b = await formular("SondeN1"); await b.dblclick(); });
await fall("N2", "réponse lente (4 s), second clic sur « Erfassen »", "1 Abweichung", "SondeN2", async () => { const b = await formular("SondeN2"); const los = tl.netz.verzoegern(/(POST|PATCH) \/rest\/v1\//, 4000);
  await b.click(); await p.waitForTimeout(700); const zweiter = await b.count() && await b.isEnabled().catch(() => false); if (zweiter) await b.click().catch(() => {}); await p.waitForTimeout(9000); los(); return { zweiterKlickMoeglich: !!zweiter }; });
await fall("N3", "réponse perdue après écriture, puis nouvel essai de l'utilisateur", "1 Abweichung (le rejeu ne duplique pas)", "SondeN3", async () => { const b = await formular("SondeN3"); const weg = tl.netz.antwortVerlieren(/(POST|PATCH) \/rest\/v1\/(?!rpc\/.*lesen)/);
  await b.click(); await p.waitForTimeout(3000); weg(); const toastNach = await tl.toasts(); const noch = await b.count(); if (noch) await b.click().catch(() => {}); await p.waitForTimeout(6000); return { toastNachVerlust: toastNach, formularNochOffen: !!noch }; });
aus.fremd = w.fremd.length; aus.fehler = tl.log.fehler;
relevé("tl-c-abweichungen.json", aus);
await w.schliessen();
