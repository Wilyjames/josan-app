// PROFILS 1111 · Teamleiter · axe C — Koordination : « ＋ Aufgabe zuweisen » et « ＋ Ziel anlegen ».
// Scénarios : double clic sur « Zuweisen » / « Speichern », Entrée ×2, réponse lente + second clic, deux utilisateurs qui créent en même temps.
// TZ=UTC node scripts/profils-1111/tl-c-koordination.mjs → docs/PROFILS-1111/mesures/tl-c-koordination.json
import { weltStarten, menue, relevé } from "./tl-c-lib.mjs";
const B = { width: 1440, height: 900 };
const aus = { sonde: "tl-c-koordination", faelle: [] };
const w = await weltStarten();
const tl = await w.sitzung("teamleiter", { viewport: B }); const p = tl.page;
const gf = await w.sitzung("chefin", { viewport: B, name: "GF" });
const kv = async () => new Map((await w.sql("select key, version from public.app_state")).map((z) => [z.key, Number(z.version)]));
const tabellen = ["todos", "aufgaben", "ziele", "koordination_kv_eintraege"];
const zeilen = async () => { const o = {}; for (const t of tabellen) { try { o[t] = (await w.sql(`select count(*)::int n from public.${t}`))[0].n; } catch { /* table absente */ } } return o; };
async function fall(id, titel, erwartet, fn) {
  const k0 = await kv(), z0 = await zeilen(), t0 = Date.now();
  let extra = {}; try { extra = (await fn(t0)) || {}; } catch (e) { extra = { sondenFehler: String(e).slice(0, 300) }; }
  await p.waitForTimeout(1500);
  const k1 = await kv(), z1 = await zeilen(); const bewegt = {};
  for (const [k, v] of k1) if (k0.get(k) !== v && !/^(state:eventlog|state:notifv2|state:smart|state:dokumente|state:anschl)/.test(k)) bewegt[k] = v - (k0.get(k) || 0);
  const r = { id, titel, erwartet, kvBewegt: bewegt, zeilenDelta: Object.fromEntries(Object.keys(z1).map((t) => [t, z1[t] - (z0[t] || 0)])), schreibenTL: tl.schreibungen(t0).filter((e) => !/eventlog|notifv2|dokument/.test(e.key || e.pfad)).map((e) => e.methode + " " + (e.key || e.pfad) + " " + e.status), ...extra };
  aus.faelle.push(r); console.log(JSON.stringify(r)); return r;
}
const jw = async (page, knopfText, option) => { await page.locator(".taa-form .jw-knopf", { hasText: knopfText }).first().click(); await page.waitForTimeout(250); const o = page.locator("[role=option]"); if (option) await o.filter({ hasText: option }).first().click(); else await o.nth(1).click(); await page.waitForTimeout(200); };
const aufgabeFormular = async (page, titel) => {
  await menue(page, "Alle Aufgaben"); await page.waitForTimeout(800);
  if (!(await page.locator(".taa-form").count())) { await page.getByText("＋ Aufgabe zuweisen").first().click(); await page.waitForTimeout(800); }
  if (await page.locator(".taa-form .jw-knopf", { hasText: "— wählen —" }).count()) await jw(page, "— wählen —");
  const t = page.locator(".taa-form input.inp:not([type]):not([placeholder])").first(); await t.fill(titel);
  return page.getByRole("button", { name: "Zuweisen", exact: true });
};
const titelZaehlen = async (titel) => { const r = await w.sql("select key, value from public.app_state where value like $1", ["%" + titel + "%"]); let n = 0; for (const z of r) if (!/^state:(eventlog|notifv2)/.test(z.key)) n += (z.value.split('"' + titel + '"').length - 1); const t = []; for (const tb of tabellen) { try { const q = await w.sql(`select count(*)::int n from public.${tb} t where t::text like $1`, ["%" + titel + "%"]); if (q[0].n) t.push(tb + ":" + q[0].n); } catch { /* absente */ } } return { kvVorkommen: n, kvKeys: r.map((z) => z.key), tabellen: t }; };

await fall("K1", "Aufgabe zuweisen : double clic sur « Zuweisen »", "1 Aufgabe", async () => {
  const z = await aufgabeFormular(p, "Sonde K1 Doppelklick"); await z.dblclick(); await p.waitForTimeout(3000);
  return { titel: await titelZaehlen("Sonde K1 Doppelklick"), toasts: await tl.toasts() };
});
await fall("K2", "Aufgabe zuweisen : Entrée ×2 dans le titre", "1 Aufgabe", async () => {
  await aufgabeFormular(p, "Sonde K2 Enter"); const t = p.locator(".taa-form input.inp:not([type]):not([placeholder])").first(); await t.press("Enter"); await t.press("Enter").catch(() => {}); await p.waitForTimeout(3000);
  return { titel: await titelZaehlen("Sonde K2 Enter"), toasts: await tl.toasts() };
});
await fall("K3", "Aufgabe zuweisen : réponse lente (4 s), second clic avant le retour", "1 Aufgabe", async () => {
  const z = await aufgabeFormular(p, "Sonde K3 Langsam"); const los = tl.netz.verzoegern(/(POST|PATCH) \/rest\/v1\//, 4000);
  await z.click(); await p.waitForTimeout(600); const nochDa = await z.count(); if (nochDa) await z.click().catch(() => {}); await p.waitForTimeout(9000); los();
  return { zweiterKlickMoeglich: !!nochDa, titel: await titelZaehlen("Sonde K3 Langsam"), toasts: await tl.toasts() };
});
await fall("K4", "TL et GF créent chacun une Aufgabe au même instant (bases périmées)", "2 Aufgaben, aucune perdue", async () => {
  w.echtzeit = false;
  const a = await aufgabeFormular(p, "Sonde K4 TL"); const b = await aufgabeFormular(gf.page, "Sonde K4 GF");
  await Promise.all([a.click(), b.click()]); await p.waitForTimeout(5000); w.echtzeit = true;
  return { tl: await titelZaehlen("Sonde K4 TL"), gf: await titelZaehlen("Sonde K4 GF"), toastsTL: await tl.toasts(), toastsGF: await gf.toasts() };
});
await fall("Z1", "Ziel anlegen : double clic sur « Speichern »", "1 Ziel", async () => {
  await menue(p, "Ziele"); await p.waitForTimeout(800); await p.getByText("＋ Ziel anlegen").first().click(); await p.waitForTimeout(800);
  await p.locator(".content input.inp:not([type=date]):not([type=checkbox]):not([type=file]):not([placeholder])").last().fill("Sonde Z1 Ziel");
  await p.getByRole("button", { name: "Speichern", exact: true }).first().dblclick(); await p.waitForTimeout(3000);
  return { titel: await titelZaehlen("Sonde Z1 Ziel"), toasts: await tl.toasts() };
});
aus.fremd = w.fremd.length; aus.fehler = tl.log.fehler;
relevé("tl-c-koordination.json", aus);
await w.schliessen();
