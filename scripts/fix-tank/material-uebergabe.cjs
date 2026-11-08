// FIX-TANK 08.11 · BANC NAVIGATEUR — Material, carte d'Übergabe : « ✓ Alles annehmen », « ✗ Ablehnen » et « ◐ Nur teilweise … »
// ouvrent chacun en UN clic la feuille palette MaterialBlattUebergabe (et non l'ancien MaterialMaBereich où il fallait recliquer).
// « Alles » et « Ablehnen » : la feuille s'ouvre avec SON titre, « Abbrechen » la ferme sans rien écrire (l'Übergabe reste).
// « Nur teilweise » : 1 pièce reçue + un Grund → « Teilannahme bestätigen » → la feuille se ferme, le toast « Teilannahme … »
// paraît, l'Übergabe quitte la liste. Monde palette, hôtes externes coupés.
// Si la photo du Lager doit d'abord être ouverte (n°310 ⑨), le banc l'ouvre et revient (« ‹ Material ») : ce n'est pas le geste mesuré.
// ROUGE (exit 1) : pas d'Übergabe semée, la feuille absente ou fausse après le clic, l'ancien écran ouvert, l'envoi sans effet.
// Mutant vérifié le 08.11 : le bouton remis sur setAlt({ id: null }) → « feuille absente, ancien écran ouvert » → ROUGE.
// Usage : npx vite --port 5199 --strictPort & ; node scripts/fix-tank/material-uebergabe.cjs [port]
const { chromium } = require("playwright");
const port = process.argv[2] || "5199";
const LOKAL = new Set(["127.0.0.1", "localhost"]);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin" });
  const fremd = [];
  await ctx.route("**/*", (r) => { const h = new URL(r.request().url()).hostname; if (LOKAL.has(h)) return r.continue(); fremd.push(h); return r.abort(); });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date("2026-11-09T09:00:00Z"));
  const fehler = [];
  try {
    await p.goto(`http://127.0.0.1:${port}/?dev=ma&welt=palette&mid=ma-13`);
    await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 90000 });
    await p.waitForTimeout(6500);
    await p.locator('[data-anker="ma-tab-material"]').first().click();
    await p.waitForTimeout(2500);
    const teil = p.locator('button[data-a="mtUeb"][data-v$="|teil"]').first();
    if (!(await teil.count())) throw new Error("aucune Übergabe semée (bouton « Nur teilweise » absent)");
    const v = await teil.getAttribute("data-v");
    const uid = v.split("|")[0];
    if (await teil.isDisabled()) {   // n°310 ⑨ : la photo d'abord
      await p.locator(`button[data-a="mtFoto"][data-v="${uid}"]`).first().click();
      await p.waitForTimeout(800);
      await p.getByRole("button", { name: /‹ Material/ }).click();
      await p.waitForTimeout(1200);
    }
    for (const [v, titel, ok] of [["all", "ALLES erhalten", "Ja, alles erhalten"], ["ab", "KOMPLETT ablehnen", "Ja, komplett ablehnen"]]) {
      await p.locator(`button[data-a="mtUeb"][data-v="${uid}|${v}"]`).click();   // un seul clic
      await p.waitForTimeout(700);
      const kopf = await p.locator(".mx-sheet.on .mx-sh-h b").first().textContent().catch(() => "");
      const knopf = await p.locator('.mx-sheet.on [data-a="uebSenden"]').textContent().catch(() => "");
      const alt = await p.locator(".ma-mat-card, .ma-mat-handover-info").count();
      if (!kopf.includes(titel) || !knopf.includes(ok) || alt) throw new Error(`« ${v} » après UN clic : titre « ${kopf} », bouton « ${knopf} », ancien écran ${alt ? "ouvert" : "fermé"}`);
      if (v === "ab" && !(await p.locator('.mx-sheet.on [data-a="uebSenden"]').isDisabled())) throw new Error("« Ablehnen » : envoi actif sans Grund");
      await p.locator(".mx-sheet.on .mx-sh-f .mx-btn.line").first().click();   // Abbrechen
      await p.waitForTimeout(500);
      if (await p.locator(".mx-sheet.on").count()) throw new Error(`« ${v} » : Abbrechen ne ferme pas la feuille`);
    }
    const n0 = await p.locator('button[data-a="mtUeb"][data-v$="|teil"]').count();
    await p.locator(`button[data-a="mtUeb"][data-v="${uid}|teil"]`).click();   // LE geste mesuré : un seul clic
    await p.waitForTimeout(700);
    const feuille = await p.locator('.mx-sheet.on [data-a="teilMenge"]').count();
    const alt = await p.locator(".ma-mat-card, .ma-mat-handover-info").count();
    if (!feuille || alt) throw new Error(`après UN clic : feuille ${feuille ? "présente" : "absente"}, ancien écran ${alt ? "ouvert" : "fermé"}`);
    if (!(await p.locator('.mx-sheet.on [data-a="uebSenden"]').isDisabled())) throw new Error("l'envoi est actif sans quantité ni Grund");
    await p.locator('.mx-sheet.on [data-a="teilMenge"]').fill("1");
    await p.locator('.mx-sheet.on [data-a="uebGrund"]').fill("Banc FIX-TANK : eine Teil fehlt");
    await p.locator('.mx-sheet.on [data-a="uebSenden"]').click();
    await p.waitForTimeout(1500);
    const offen = await p.locator(".mx-sheet.on").count();
    const toast = await p.evaluate(() => [...document.querySelectorAll(".toast, .toasts > *")].map((t) => t.textContent).join(" | "));
    const n1 = await p.locator('button[data-a="mtUeb"][data-v$="|teil"]').count();
    if (offen) throw new Error("la feuille reste ouverte après l'envoi · toast : " + toast.slice(0, 120));
    if (!/Teilannahme/.test(toast)) throw new Error("pas de toast « Teilannahme » : " + toast.slice(0, 120));
    if (!(n1 < n0)) throw new Error(`l'Übergabe reste dans la liste (${n0} → ${n1})`);
    console.log(`VERT · Alles / Ablehnen : un clic → leur feuille, Abbrechen ferme ; Nur teilweise : un clic → feuille ; envoi → « ${toast.slice(0, 80)} » ; Übergaben ${n0} → ${n1}`);
  } catch (e) { fehler.push(e.message); }
  if (fremd.length) fehler.push("hôtes externes demandés : " + [...new Set(fremd)].join(", "));
  await b.close();
  if (fehler.length) { console.log("ROUGE · " + fehler.join(" ; ")); process.exit(1); }
})();
