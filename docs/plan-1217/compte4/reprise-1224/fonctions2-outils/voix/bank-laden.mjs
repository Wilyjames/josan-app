// node bank-laden.mjs <arbre> <dist> <carte.tsv> <dossier images> — l'offre « Wilys Stimme laden » hors Wi-Fi, la ligne Lizenzen, la page des licences
import path from "node:path"; import { pathToFileURL } from "node:url";
const [, , ARBRE, DIST, KARTE, AUS] = process.argv; process.chdir(ARBRE);
const { bankStarten } = await import(pathToFileURL(path.join(ARBRE, "scripts/planspiel-abnahme-1222/bank.mjs")).href);
const bank = await bankStarten({ karte: path.resolve(KARTE), dist: path.resolve(DIST), bauen: false, an: ["josan:wily_stimme_1224", "josan:stimme_geraet_1224", "josan:namen_1224"] });
try {
  for (const breite of [390, 1440]) {
    const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, ruhig: 300 }); const p = s.page; const stimme = [];
    p.on("response", (r) => { if (r.url().includes("/stimme/thorsten")) stimme.push(r.url().split("/").pop().slice(0, 7)); });
    await p.addInitScript(() => { Object.defineProperty(navigator, "connection", { get: () => ({ type: "cellular", saveData: false }) }); });
    await p.reload(); await p.waitForTimeout(2500); await s.geh("/assistent"); await p.waitForTimeout(1500); await s.ruhig(4000); console.log(breite, "réseau vu par la page :", await p.evaluate(() => navigator.connection && navigator.connection.type));
    await p.locator('[data-anker="assistent.eingabe"]').fill("Wer arbeitet morgen in Musterstadt Gbf?"); await p.locator('[data-anker="assistent.fragen"]').click(); await p.waitForTimeout(2500); await s.ruhig(6000);
    await p.locator('[data-anker="assistent.vorlesen"]').last().click(); await p.waitForTimeout(1500);
    const zeile = p.locator('[data-anker="assistent.stimme-laden"]'); console.log(breite, "offre :", await zeile.count(), JSON.stringify(await zeile.innerText().catch(() => "")), "· morceaux chargés sans rien dire :", stimme.length);
    await p.locator('[data-anker="assistent.vorlesen"]').last().click().catch(() => {}); await zeile.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(400); await s.bild(path.join(AUS, `wily-laden-${breite}.jpg`));
    await p.locator('[data-anker="assistent.stimme-laden-knopf"]').click(); let n = 0; for (let i = 0; i < 300; i++) { n = await p.evaluate(async () => (await (await caches.open("josan-stimme-sprecher")).keys()).length); if (n >= 9) break; await p.waitForTimeout(100); }
    await p.waitForTimeout(500); console.log(breite, "après l'appui : fichiers gardés", n, "· la ligne reste :", await zeile.count());
    await s.geh("/konto").catch(() => {}); await p.waitForTimeout(1500); await s.ruhig(4000); const l = p.locator('[data-anker="konto.lizenzen"]'); console.log(breite, "ligne Lizenzen :", await l.count(), p.url().replace(bank.APP, ""));
    if (await l.count()) { await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await s.bild(path.join(AUS, `konto-lizenzen-${breite}.jpg`)); }
    await p.goto(bank.APP + "/lizenzen.html"); await p.waitForTimeout(600); console.log(breite, "page :", await p.title(), "· liens :", await p.locator("a").count());
    for (const a of await p.locator('a[href^="/stimme/"]').evaluateAll((x) => x.map((y) => y.getAttribute("href")))) { console.log("   ", await p.evaluate(async (u) => (await fetch(u)).status, a), a); }
    await p.screenshot({ path: path.join(AUS, `lizenzen-${breite}.jpg`), fullPage: true, type: "jpeg", quality: 80 });
  }
} catch (e) { console.log("FEHLER", String(e.stack || e).slice(0, 700)); }
await bank.zu(); process.exit(0);
