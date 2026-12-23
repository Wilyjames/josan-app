// ============================================================
//  PLANSPIEL 1222 · K7 — L'AUTOPILOTE DANS L'APP MONTÉE, vrais clics, base PGlite inventée (aucune requête hors 127.0.0.1).
//  S'appuie sur le banc commun scripts/planspiel-abnahme-1222/bank.mjs (branche c2/plan-abnahme-1222 ; à poser à côté s'il manque).
//  node scripts/planspiel-ville-autopilot-1222/essai.mjs --karte <CLES-PROD….tsv> [--aus <captures>] [--dist <build déjà fait>]
//  Prouve : clé AUS → rien ; AN → le bâtiment dit les traces de la base ; un jour filtre ; « Übernehmen » écrit au serveur
//  (zwilling_autonomie + zwilling_regler_verlauf), « Rückgängig » rend l'ancien niveau.
// ============================================================
import { bank, KEY, BILD, AUS, arg, q, soll, kat, stufe, hinein, rot, rotPlus } from "./saat.mjs";
try {
  { const s = await bank.sitzung({ drole: "chefin", breite: 1440 }); const wie = await hinein(s, "ap.netz"); await s.ruhig(8000); soll("clé AUS : le lieu s'ouvre, rien de K7", !!(await s.page.$(".pli")) && !(await s.page.$(".va")), wie); await s.zu(); }
  await bank.kartePosen([KEY, BILD], ["planspiel:fassung_1223"]);
  for (const breite of [1440, 390]) {
    await q("update public.zwilling_regler_verlauf set am = am - interval '40 days' where art = 'autonomie' and am > now() - interval '28 days'");   // chaque largeur repart à neuf : une action qu'on vient de régler n'est plus proposée sans mesure nouvelle
    const s = await bank.sitzung({ drole: "chefin", breite, skala: breite === 390 ? 2 : 1 }), p = s.page, wie = await hinein(s, "ap.netz");
    const da = await p.waitForSelector(".va .gb-raum", { timeout: 20000 }).then(() => true, () => false); soll(`${breite} : le bâtiment de l'autopilote est là`, da, wie); if (!da) { if (AUS) await s.bild(`${AUS}/rot-${breite}.png`); await s.zu(); continue; }
    await s.ruhig(8000); await p.waitForTimeout(500);
    soll(`${breite} : traces de la base`, /4 Aktionen in 2 Fällen in 28 Tagen/.test(await p.textContent(".va h2")), await p.textContent(".va .el-kopf"));
    soll(`${breite} : passage`, /etwa \d\d:\d\d Uhr/.test(await p.textContent(".va-lauf")), await p.textContent(".va-lauf dl"));
    if (AUS) await s.bild(`${AUS}/app-ap-netz-${breite}.png`);
    const zur = await p.evaluate(() => { const b = document.querySelector('.pli button'), r = b.getBoundingClientRect(); return [b.textContent.trim(), Math.round(r.top - document.querySelector('.va').getBoundingClientRect().top) < 0]; }); soll(`${breite} : « Zurück » avant le bloc`, /Zurück/.test(zur[0]) && zur[1], zur);
    const drin = (sel) => p.locator(sel).first();
    const tag = p.locator('.va [data-tag]').last(); await tag.scrollIntoViewIfNeeded(); await tag.click(); soll(`${breite} : le jour filtre`, /am \d\d\.\d\d\.\d{4}/.test(await p.textContent(".va h2")), await p.textContent(".va h2")); await p.click(".va-alle");
    await drin('.va .gb-schild[data-oid^="ausfuehrung|"]').click(); const f = await p.textContent(".va .el-fiche"); soll(`${breite} : quoi, pourquoi, résultat`, /Was hat er getan\?.*Warum\?.*Mit welchem Ergebnis\?/.test(f), f.slice(0, 240)); if (AUS) { await p.locator(".va .el").scrollIntoViewIfNeeded(); await s.bild(`${AUS}/app-ap-netz-fiche-${breite}.png`); }
    s.schreiben.length = 0; await drin(`.va [data-oid="stufe:${kat[0]}"]`).click(); await p.locator('[data-geste="autopilot-stufe"]').scrollIntoViewIfNeeded(); if (AUS) await s.bild(`${AUS}/app-ap-netz-stufe-${breite}.png`);
    await p.click('[data-geste="autopilot-stufe"]'); await p.waitForSelector(".va-meldung", { timeout: 10000 }); soll(`${breite} : Übernehmen écrit Stufe 3`, (await stufe()) === 3, await p.textContent(".va-meldung"));
    const j = (await q("select vorher, nachher, grund from public.zwilling_regler_verlauf where art = 'autonomie' and ziel = $1 order by am desc limit 1", [kat[0]]))[0]; soll(`${breite} : journal du serveur avec la raison`, j && j.nachher.stufe === 3 && /14 ausgeführt/.test(j.grund), j);
    await s.ruhig(8000); await p.locator('[data-geste="autopilot-zurueck"]').scrollIntoViewIfNeeded(); if (AUS) await s.bild(`${AUS}/app-ap-netz-uebernommen-${breite}.png`); await p.click('[data-geste="autopilot-zurueck"]'); await p.waitForFunction(() => /3 → 2 gespeichert/.test(document.querySelector(".va-meldung")?.textContent || ""), null, { timeout: 10000 }).catch(() => {}); soll(`${breite} : Rückgängig rend Stufe 2`, (await stufe()) === 2);
    soll(`${breite} : seulement zwilling_autonomie_setzen écrit un niveau`, s.schreiben.filter((x) => /autonomie|selbststaendigkeit|regler/.test(x.pfad)).every((x) => /zwilling_autonomie_setzen$/.test(x.pfad)), [...new Set(s.schreiben.map((x) => x.pfad))]);
    const quer = await p.evaluate(() => { const v = document.querySelector(".va"), r = v.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right - innerWidth)]; }); soll(`${breite} : rien ne déborde`, quer[0] >= 0 && quer[1] <= 0, quer);
    await p.evaluate(() => document.querySelector('.pli button').scrollIntoView({ block: 'center' })); await p.locator('.pli button').first().click(); await p.waitForTimeout(400); soll(`${breite} : « Zurück » rend la ville`, !(await p.$('.pli')));
    soll(`${breite} : console sans erreur du morceau`, !s.konsole.some((x) => /ville-autopilot|pageerror/.test(x)), s.konsole.slice(0, 4)); await s.zu();
  }
  for (const breite of [1440, 390]) {   // la rue : un vrai clic dans la ville, puis dans la maison
    const s = await bank.sitzung({ drole: "chefin", breite, skala: breite === 390 ? 2 : 1 }), p = s.page, wie = await hinein(s, "org.haende"); const da = await p.waitForSelector('[data-haus="ap.netz"]', { timeout: 20000 }).then(() => true, () => false); await s.ruhig(8000);
    soll(`${breite} : les Hände s'ouvrent par un vrai ${breite === 390 ? "toucher" : "clic"} sur la carte`, /^clic/.test(wie), wie);
    soll(`${breite} : la rue des huit maisons`, da && (await p.locator("[data-haus]").count()) === 8, wie); if (!da) { await s.zu(); continue; }
    await p.locator(".va-strasse").scrollIntoViewIfNeeded(); if (AUS) await s.bild(`${AUS}/app-strasse-${breite}.png`); soll(`${breite} : la maison Netz dit ses traces`, /4 ausgeführt/.test(await p.textContent('[data-haus="ap.netz"]')), await p.textContent('[data-haus="ap.netz"]'));
    await p.click('[data-haus="ap.netz"]'); await p.waitForTimeout(500); soll(`${breite} : un clic entre chez l'autopilote du Netz`, (await p.textContent(".va h3")) === "Autopilot Netz" && /4 Aktionen/.test(await p.textContent(".va h2")), await p.textContent(".va h3")); if (AUS) await s.bild(`${AUS}/app-strasse-netz-${breite}.png`);
    const lohn = await p.textContent(".va-treppe"); await p.click('[data-stufe="2"]'); await p.locator(".vt-stufen").scrollIntoViewIfNeeded(); soll(`${breite} : l'escalier dit l'historique de chaque action`, /14 ausgeführt, 1 korrigiert, 0 Fehler/.test(await p.textContent(".vt-liste")) && (await p.locator("[data-stufe]").count()) === 5, lohn.slice(0, 300)); if (AUS) await s.bild(`${AUS}/app-treppe-${breite}.png`);
    await p.click('[data-geste="autopilot-alle"]'); await p.waitForTimeout(300); soll(`${breite} : retour dans la rue`, (await p.locator("[data-haus]").count()) === 8);
    const quer = await p.evaluate(() => { const r = document.querySelector(".va-strasse").getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right - innerWidth)]; }); soll(`${breite} : la rue ne déborde pas`, quer[0] >= 0 && quer[1] <= 0, quer); await s.zu();
  }
  for (const o of ["org.haende", "ap.plan", "ap.geld"]) { const s = await bank.sitzung({ drole: "chefin", breite: 1440 }), wie = await hinein(s, o); const da = await s.page.waitForSelector(".va .gb-raum", { timeout: 20000 }).then(() => true, () => false); await s.ruhig(6000); soll(`${o} : là`, da, `${wie} · ${da ? await s.page.textContent(".va .el-kopf") : await s.page.evaluate(() => (document.querySelector(".pli")?.innerText || "aucun intérieur").slice(0, 300))}`); if (AUS && !da) await s.bild(`${AUS}/rot-${o}.png`); if (AUS && da) { await s.page.locator(".va").scrollIntoViewIfNeeded(); await s.bild(`${AUS}/app-${o.replace(".", "-")}-1440.png`); } await s.zu(); }
  { const s = await bank.sitzung({ drole: "einsatzleiter", breite: 1440 }), wie = await hinein(s, "ap.netz"); const da = await s.page.waitForSelector(".va .gb-raum", { timeout: 15000 }).then(() => true, () => false); soll("Einsatzleitung : ce qu'elle n'a pas le droit de lire est nommé, aucun geste de niveau", !da || (/Nicht gelesen/.test(await s.page.textContent(".va")) && !(await s.page.$('[data-geste="autopilot-stufe"]'))), `${wie} · ${da ? "ouvert" : "pas ouvert"}`); await s.zu(); }
} catch (e) { rotPlus(); console.log("ROT", e); }
console.log(rot ? `${rot} rouge(s)` : "tout vert"); await bank.zu(); process.exit(rot ? 1 : 0);
