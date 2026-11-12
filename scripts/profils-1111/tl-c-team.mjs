// PROFILS 1111 · Teamleiter · axe C — Kommunikation › Team, fil « Ganzes Team » (Dispo-Team).
// Scénarios : Entrée ×2, réponse lente + second message, réponse perdue (rejeu), hors ligne puis retour (file rejouée ?), deux onglets.
// TZ=UTC node scripts/profils-1111/tl-c-team.mjs → docs/PROFILS-1111/mesures/tl-c-team.json
import { weltStarten, menue, relevé } from "./tl-c-lib.mjs";
const B = { width: 1440, height: 900 };
const aus = { sonde: "tl-c-team", faelle: [] };
const w = await weltStarten();
const tl = await w.sitzung("teamleiter", { viewport: B }); const el = await w.sitzung("einsatzleiter", { viewport: B, name: "EL" });
const zumFil = async (page) => { await menue(page, "Kommunikation"); await page.waitForTimeout(1000); await page.locator(".zentrale-glied", { hasText: "Team" }).first().click(); await page.waitForTimeout(1800);
  await page.locator(".content button", { hasText: "Ganzes Team" }).last().click(); await page.waitForTimeout(1500); };
await zumFil(tl.page); await zumFil(el.page);
const feld = (page) => page.getByPlaceholder("Nachricht eingeben");
// où le texte atterrit-il ? toutes les lignes (KV + tables) qui le portent
const zaehlen = async (text) => { const o = {}; for (const z of await w.sql("select key, value from public.app_state where value like $1", ["%" + text + "%"])) if (!/eventlog/.test(z.key)) o[z.key] = z.value.split(text).length - 1;
  for (const t of ["dispo_gruppe_nachrichten", "nachrichten", "chat_kv_nachrichten", "interne_post"]) { try { const n = (await w.sql(`select count(*)::int n from public.${t} x where x::text like $1`, ["%" + text + "%"]))[0].n; if (n) o[t] = n; } catch { /* absente */ } } return o; };
const sichtbar = (page, text) => page.evaluate((t) => { const o = { feld: "", orte: [] }; const f = [...document.querySelectorAll("textarea,input")].find((x) => x.placeholder === "Nachricht eingeben"); o.feld = f ? f.value : null;
  for (const e of document.querySelectorAll(".content *")) if (e.children.length === 0 && (e.textContent || "").includes(t)) { const b = e.closest("[class]"); o.orte.push((b ? b.className : e.tagName).slice(0, 40) + " ← " + ((e.closest("[class*=blase],[class*=bubble],[class*=msg],[class*=nachricht]") || {}).innerText || "").replace(/\n+/g, " ").slice(0, 120)); } return o; }, text);
const NUR = (process.env.NUR || "").split(",").filter(Boolean);
async function fall(id, titel, erwartet, text, fn) {
  if (NUR.length && !NUR.includes(id)) return null;
  const t0 = Date.now(); let extra = {}; try { extra = (await fn(t0)) || {}; } catch (e) { extra = { sondenFehler: String(e).slice(0, 300) }; }
  await tl.page.waitForTimeout(2500);
  const r = { id, titel, erwartet, inBase: await zaehlen(text), sichtbarTL: await sichtbar(tl.page, text), sichtbarEL: await sichtbar(el.page, text), schreibenTL: tl.schreibungen(t0).filter((e) => !/eventlog|dokument/.test(e.key || e.pfad)).map((e) => e.methode + " " + (e.key || e.pfad) + " " + e.status), ...extra };
  aus.faelle.push(r); console.log(JSON.stringify(r)); return r;
}
await fall("T1", "Entrée ×2 (rafale)", "1 message", "SondeT1Enter", async () => { await feld(tl.page).fill("SondeT1Enter"); await feld(tl.page).press("Enter"); await feld(tl.page).press("Enter"); });
await fall("T2", "réponse lente (4 s) : message A puis message B avant le retour de A", "A et B, chacun une fois, dans l'ordre", "SondeT2", async () => {
  const los = tl.netz.verzoegern(/(POST|PATCH) \/rest\/v1\//, 4000);
  await feld(tl.page).fill("SondeT2-A"); await feld(tl.page).press("Enter"); await tl.page.waitForTimeout(500);
  await feld(tl.page).fill("SondeT2-B"); await feld(tl.page).press("Enter"); await tl.page.waitForTimeout(9000); los();
  return { a: await zaehlen("SondeT2-A"), b: await zaehlen("SondeT2-B"), bSichtbar: await sichtbar(tl.page, "SondeT2-B"), toasts: await tl.toasts() };
});
await fall("T3", "réponse perdue (écrit en base, le client ne le sait pas)", "1 message (pas de doublon au rejeu)", "SondeT3Verloren", async () => {
  const weg = tl.netz.antwortVerlieren(/(POST|PATCH) \/rest\/v1\/(?!rpc\/.*lesen)/); await feld(tl.page).fill("SondeT3Verloren"); await feld(tl.page).press("Enter");
  await tl.page.waitForTimeout(3000); weg(); await tl.page.waitForTimeout(15000); return { toasts: await tl.toasts() };
});
await fall("T4", "hors ligne : message, puis retour du réseau", "gardé, 1 envoi au retour", "SondeT4Offline", async () => {
  await tl.ctx.setOffline(true); const kap = tl.netz.kappen(/./); await tl.page.waitForTimeout(1200);
  await feld(tl.page).fill("SondeT4Offline"); await feld(tl.page).press("Enter"); await tl.page.waitForTimeout(4000);
  const offline = { sichtbar: await sichtbar(tl.page, "SondeT4Offline"), toasts: await tl.toasts() };
  kap(); await tl.ctx.setOffline(false); await tl.page.waitForTimeout(20000); return { offline };
});
await fall("T5", "deux onglets du même TL : le même texte envoyé depuis chacun (deux gestes voulus)", "2 messages (aucun perdu)", "SondeT5Tab", async () => {
  const p2 = await tl.neueSeite(); await zumFil(p2);
  await Promise.all([(async () => { await feld(tl.page).fill("SondeT5Tab"); await feld(tl.page).press("Enter"); })(), (async () => { await feld(p2).fill("SondeT5Tab"); await feld(p2).press("Enter"); })()]);
  await tl.page.waitForTimeout(4000); await p2.close();
});
aus.fremd = w.fremd.length; aus.fehler = tl.log.fehler;
relevé("tl-c-team.json", aus);
await w.schliessen();
