// PROFILS 1111 · Teamleiter · axe C — Alle Aufgaben : deux utilisateurs sur la MÊME Aufgabe (state:koordination).
// TL et Geschäftsführung (ou Einsatzleitung) ; temps réel muet pendant le geste (= écran pas encore rafraîchi).
// TZ=UTC node scripts/profils-1111/tl-c-aufgaben.mjs → docs/PROFILS-1111/mesures/tl-c-aufgaben.json
import { weltStarten, menue, relevé } from "./tl-c-lib.mjs";
const B = { width: 1440, height: 900 };
const aus = { sonde: "tl-c-aufgaben", faelle: [] };
const w = await weltStarten();
const tl = await w.sitzung("teamleiter", { viewport: B }); const gf = await w.sitzung("chefin", { viewport: B, name: "GF" });
const todos = async () => ((await w.kv("state:koordination")).wert.todos || []);
const auf = async (s) => { await menue(s.page, "Alle Aufgaben"); await s.page.waitForTimeout(1200); };
const anlegen = async (titel) => { const p = tl.page; await auf(tl);
  await p.getByText("＋ Aufgabe zuweisen").first().click(); await p.waitForTimeout(700);
  await p.locator(".taa-form .jw-knopf", { hasText: "— wählen —" }).click(); await p.waitForTimeout(200); await p.locator("[role=option]").nth(1).click();
  await p.locator(".taa-form input.inp:not([type]):not([placeholder])").first().fill(titel);
  await p.getByRole("button", { name: "Zuweisen", exact: true }).click(); await p.waitForTimeout(2500); };
const zeile = (s, titel) => s.page.locator(".taa-zeile", { hasText: titel }).first();
const knopf = (s, titel, text) => zeile(s, titel).locator("button", { hasText: text }).first();
const dlgJa = async (s) => { const d = s.page.locator("[role=dialog],[role=alertdialog]").first(); if (await d.count()) { const x = (await d.innerText()).slice(0, 160); const ta = d.locator("textarea,input[type=text]").first(); if (await ta.count()) await ta.fill("Sonde Grund"); await d.locator("button").last().click().catch(() => {}); await s.page.waitForTimeout(800); return x; } return null; };
async function fall(id, titel, erwartet, aufgabe, fn) {
  const t0 = Date.now(); let extra = {}; try { extra = (await fn(t0)) || {}; } catch (e) { extra = { sondenFehler: String(e).slice(0, 300) }; }
  await tl.page.waitForTimeout(2500);
  const l = (await todos()).filter((t) => t.titel === aufgabe);
  const r = { id, titel, erwartet, zeilen: l.map((t) => ({ status: t.status, unter: (t.unteraufgaben || []).map((u) => u.titel || u.text), geloescht: !!(t.geloescht || t.deletedAt), blockGrund: t.blockGrund })),
    schreibenTL: tl.schreibungen(t0, /koordination/).map((e) => e.methode + " " + e.status), schreibenGF: gf.schreibungen(t0, /koordination/).map((e) => e.methode + " " + e.status), ...extra };
  aus.faelle.push(r); console.log(JSON.stringify(r)); return r;
}
for (const t of ["SondeA1", "SondeA2", "SondeA3", "SondeA4"]) await anlegen(t);
await auf(gf);
await fall("A1", "même Aufgabe : TL « ⛔ Blockiert » + Grund, puis GF (écran périmé) « ✕ Stornieren »", "le second apprend que l'Aufgabe a changé (blockiert) ; pas d'écrasement muet", "SondeA1", async () => {
  w.echtzeit = false;
  await knopf(tl, "SondeA1", "Blockiert").click(); const d1 = await dlgJa(tl); await tl.page.waitForTimeout(1500);
  const mitte = (await todos()).find((x) => x.titel === "SondeA1").status;
  const spur = await gf.toastSpur(); await knopf(gf, "SondeA1", "Stornieren").click(); const d2 = await dlgJa(gf); await gf.page.waitForTimeout(2500);
  w.echtzeit = true; return { nachTL: mitte, dialogTL: d1, dialogGF: d2, toastsGF: await spur() };
});
await fall("A2", "même Aufgabe : TL ajoute une Unteraufgabe, GF (périmé) passe « ▶ In Bearbeitung »", "les deux changements tiennent", "SondeA2", async () => {
  w.echtzeit = false;
  const u = zeile(tl, "SondeA2").locator('input[placeholder="+ Unteraufgabe"]'); await u.fill("Sonde Unter"); await u.press("Enter"); await tl.page.waitForTimeout(1500);
  const spur = await gf.toastSpur(); await knopf(gf, "SondeA2", "In Bearbeitung").click(); const d = await dlgJa(gf); await gf.page.waitForTimeout(2500);
  w.echtzeit = true; return { dialogGF: d, toastsGF: await spur() };
});
await fall("A3", "double clic « ▶ In Bearbeitung »", "1 changement", "SondeA3", async () => {
  await knopf(tl, "SondeA3", "In Bearbeitung").dblclick(); const d = await dlgJa(tl); await tl.page.waitForTimeout(2000); return { dialog: d };
});
await fall("A4", "même Aufgabe : GF 🗑 supprime, TL (périmé) « ⛔ Blockiert » + Grund", "l'Aufgabe ne revient pas ; TL apprend qu'elle est supprimée", "SondeA4", async () => {
  w.echtzeit = false;
  await zeile(gf, "SondeA4").locator('[data-anker="teamleiter-aufgabe-loeschen"]').click(); await gf.page.waitForTimeout(500);
  const dg = gf.page.locator("[role=dialog],[role=alertdialog]").first(); const d1 = (await dg.innerText()).slice(0, 120); await dg.locator("textarea,input:not([type=checkbox])").first().fill("Sonde Löschgrund"); await dg.locator("button:not([disabled])").last().click(); await gf.page.waitForTimeout(800);
  const nachGF = (await todos()).filter((x) => x.titel === "SondeA4").length; await gf.page.waitForTimeout(1500);
  const spur = await tl.toastSpur(); await knopf(tl, "SondeA4", "Blockiert").click(); const d2 = await dlgJa(tl); await tl.page.waitForTimeout(2500);
  w.echtzeit = true; return { nachGF, dialogGF: d1, dialogTL: d2, toastsTL: await spur() };
});
aus.fremd = w.fremd.length; aus.fehler = [...tl.log.fehler, ...gf.log.fehler];
relevé("tl-c-aufgaben.json", aus);
await w.schliessen();
