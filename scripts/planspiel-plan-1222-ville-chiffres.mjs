// PLAN 1222 · ville-chiffres (compte 4, K9) — l'essai dans l'app montée (banc C2-PLAN-ABNAHME : base et semaine INVENTÉES), avec de vrais clics.
//  node scripts/planspiel-plan-1222-ville-chiffres.mjs <CLES-PROD….tsv> <dossier de sortie> [--dist <build déjà fait>] [--aus | --warum]
import fs from "node:fs"; import path from "node:path"; import { chromium } from "playwright"; import { bankStarten } from "./planspiel-abnahme-1222/bank.mjs";
const CH = "/opt/pw-browsers/chromium", start = chromium.launch.bind(chromium); if (fs.existsSync(CH)) chromium.launch = (o) => start({ executablePath: CH, ...o });   // le navigateur déjà là dans la session cloud
const [karte, aus] = process.argv.slice(2).map((x) => path.resolve(x)), i = process.argv.indexOf("--dist"), AUS = process.argv.includes("--aus"); fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte, an: ["planspiel:plan_konzept_1222", ...(AUS ? [] : ["planspiel:ville_chiffres_1222"])], dist: i > 0 ? process.argv[i + 1] : undefined });
const erg = await Promise.all([390, 1440].map(async (breite) => {
  const s = await bank.sitzung({ drole: "chefin", breite, skala: 2 }), p = s.page, was = { breite, text: {}, klicks: {} };
  const bild = (n) => s.bild(path.join(aus, `${n}-${breite}.png`)), text = async (sel = ".vc") => (await p.locator(sel).allInnerTexts()).join(" | ").replace(/\s+/g, " ").slice(0, 2600);
  const auf = async (k) => { const x = p.locator(`.vc details[data-vc-k="${k}"]>summary`).first(); if (!(await x.count())) return "fehlt"; await x.scrollIntoViewIfNeeded(); await x.click(); await p.waitForTimeout(250); return p.locator(`.vc details[data-vc-k="${k}"]`).first().evaluate((e) => e.open); };
  const zurueck = async () => { for (let k = 0; k < 8; k++) { const zu = p.locator(".pl-innen .pli-kopf button").first(); if (await zu.count()) await zu.click({ timeout: 2000 }).catch(() => {}); else if (await p.locator(".pl-blatt .vc").count() === 0 && k > 1) break; else await p.keyboard.press("Escape"); await p.waitForTimeout(250); } };
  try {
    if (s.griff) throw new Error(s.griff);
    if (AUS) { was.nichts = await p.evaluate(() => !window.PL.p22Chiffren && !document.querySelector(".vc,style[data-vc]")); return was; }
    await p.waitForFunction(() => window.PL && window.PL.p22Chiffren, null, { timeout: 20000 });
    was.faelle = await p.waitForFunction(() => window.PL_APP.stunde.bedingungen.some((b) => b.faelle > 0 && b.key !== "kraftstoff"), null, { timeout: 50000 }).then(() => true, () => false);   // la file des cas arrive après la ville
    was.malen5s = await p.evaluate(() => new Promise((ok) => { const K = window.PL.karte, alt = K.neuZeichnen; let n = 0; K.neuZeichnen = (...x) => { n += 1; return alt.apply(K, x); }; setTimeout(() => { K.neuZeichnen = alt; ok(n); }, 5000); }));   // la ville au repos ne se repeint pas en boucle
    for (let k = 0; k < 6 && !(await p.locator(".vc").count()); k++) { const b = await p.locator('.ps1215 [data-frage="ueberblick"]').first().boundingBox(); if (b) await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await p.waitForTimeout(1500); } await p.waitForSelector(".vc"); await p.waitForTimeout(500); await bild("ueberblick"); was.text.kurz = await text();
    for (const k of ["ub.distinkt", "ub.zuerst", "ub.frist", "ub.quellen"]) { was.klicks[k] = await auf(k); await p.locator(`.vc details[data-vc-k="${k}"]`).first().evaluate((e) => e.scrollIntoView({ block: "start" })); await p.waitForTimeout(200); await bild(k.replace("ub.", "ueberblick-")); was.text[k] = await text(`.vc details[data-vc-k="${k}"]`); await auf(k); }
    if (process.argv.includes("--warum")) {   // lots 2 et 3 : tableau, deux chiffres, puis Schicht → véhicule → retour, tout par vrais clics
      for (const k of ["ub.tafel", "ub.gleich"]) { was.klicks[k] = await auf(k); await p.locator(`.vc details[data-vc-k="${k}"]`).first().evaluate((e) => e.scrollIntoView({ block: "start" })); await bild(k.replace("ub.", "ueberblick-")); was.text[k] = await text(`.vc details[data-vc-k="${k}"]`); if (k === "ub.tafel") await auf(k); }
      const tipp = async (sel) => { const e = p.locator(`${sel} >> visible=true`).first(); if (!(await e.count())) return `nicht da: ${sel}`; await e.scrollIntoViewIfNeeded(); await e.click({ timeout: 4000 }); await p.waitForTimeout(300); return true; };
      await auf("vg.b"); was.klicks.zweite = await tipp('.vc [data-vc-b="bed.unterkunft"]'); was.text.verglichen = await text('.vc details[data-vc-k="ub.gleich"]'); await p.locator('.vc [data-vc-b="bed.unterkunft"]').evaluate((e) => e.scrollIntoView({ block: "start" })); await bild("gleicher-umfang"); await auf("ub.gleich");
      await auf("ub.distinkt"); const start = await p.locator(".vc [data-vc-schicht] >> visible=true").first().getAttribute("data-vc-schicht").catch(() => null);
      was.klicks.schicht = await tipp(".vc [data-vc-schicht]"); await p.waitForFunction(() => !/werden noch gelesen/.test(document.querySelector(".vc")?.textContent || ""), null, { timeout: 15000 }).catch(() => {}); await bild("warum-schicht"); was.text.schicht = await text();
      was.klicks.verbindung = await auf("wa.fahrzeug"); await p.locator('.vc details[data-vc-k="wa.fahrzeug"]').first().evaluate((e) => e.scrollIntoView({ block: "start" })).catch(() => {}); await bild("warum-verbindung");
      was.klicks.fahrzeug = await tipp(".vc [data-vc-ding]"); if (was.klicks.fahrzeug === true) { await bild("warum-ding"); was.text.ding = await text(); was.klicks.zurueck1 = await tipp(".vc [data-vc-zurueck]"); }
      was.klicks.zurueck2 = await tipp(".vc [data-vc-zurueck]"); was.startBleibt = await p.locator(".vc [data-vc-schicht][aria-current]").first().getAttribute("data-vc-schicht").catch(() => null) === start && !!start; await bild("warum-zurueck");
      was.ueberlauf = await p.evaluate(() => [...document.querySelectorAll(".vc")].map((e) => e.scrollWidth - e.clientWidth)); return { ...was, konsole: s.konsole.slice(0, 8), fremd: s.fremd.length };
    }
    for (const id of ["g3", "g4", "g5", "bed.fahrzeug", "bed.unterkunft"]) {   // un vrai clic sur le lieu ouvre son intérieur ; la fiche ensuite
      await zurueck();
      was.klicks[id] = await s.klick(id); const v = p.locator(".pl-innen .vc"); if (was.klicks[id] !== true) { was.text[id] = "nicht versucht: verdeckt"; await bild(`verdeckt-${id.replace(".", "-")}`); continue; }
      if (await v.waitFor({ timeout: 6000 }).then(() => true, () => false)) { await v.evaluate((e) => e.scrollIntoView({ block: "start" })); await p.waitForTimeout(250); await bild(`innen-${id.replace(".", "-")}`); was.text[id] = await text(".pl-innen .vc"); } else { was.text[id] = `kein Block im Inneren: ${(await text(".pl-innen, .pl-blatt")).slice(0, 160)}`; await bild(`fehlt-${id.replace(".", "-")}`); }
      if (id === "g3") {   // dans l'intérieur aussi : « Warum? » s'ouvre à sa place et rend la ligne de départ
        for (const k of ["g3.ueberfaellig", "g3.wartet"]) { const d = p.locator(`.pl-innen .vc details[data-vc-k="${k}"] > summary`); if (await d.count()) { await d.click(); break; } }
        const r = p.locator(".pl-innen .vc [data-vc-schicht] >> visible=true").first(), war = await r.count() ? await r.getAttribute("data-vc-schicht") : null;
        if (war) { await r.click(); await p.waitForTimeout(500); await bild("innen-warum"); const z = p.locator(".pl-innen .vc [data-vc-zurueck]"); was.innenWarum = await z.count() === 1; if (was.innenWarum) { await z.click(); await p.waitForTimeout(300); was.innenZurueck = await p.locator(".pl-innen .vc [aria-current]").first().getAttribute("data-vc-schicht").catch(() => null) === war; } }
      }
      if (id === "g3") { await zurueck(); await p.evaluate((x) => window.PL_SEITE.oeffne(x, "was"), id); await p.waitForTimeout(400); const f = p.locator(".pl-blatt .vc"); await f.evaluate((e) => e.scrollIntoView({ block: "start" })); await bild("fiche-g3"); was.fiche = await text(".pl-blatt .vc"); was.wahrheit = (await p.locator(".pl-blatt .pl-eng").first().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 600); }
    }
    was.ueberlauf = await p.evaluate(() => [...document.querySelectorAll(".vc")].map((e) => e.scrollWidth - e.clientWidth));
  } catch (e) { was.abbruch = String(e).slice(0, 500); await bild("abbruch").catch(() => {}); }
  return { ...was, zeiten: s.zeiten, konsole: s.konsole.slice(0, 8), fremd: s.fremd.length, schreiben: s.schreiben.map((x) => x.pfad).slice(0, 5) };
}));
await bank.zu(); console.log(JSON.stringify(erg, null, 1)); process.exit(erg.some((e) => e.abbruch) ? 1 : 0);
