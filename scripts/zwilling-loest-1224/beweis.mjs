// ZWILLING-SMART-3 · 25.12.2026 — LA PREUVE APRÈS L'APPUI, dans l'app montée (monde inventé du banc ; clés zwilling:dossier_1225 et loest_alles) : on appuie sur une solution de « Mein digitaler Zwilling », on lit ce que
// la ligne dit toute seule (« Gelöst um … · geprüft », « Zusage fehlt »), puis la base est changée à la main (le problème revient) et l'horloge avance : la ligne doit dire « Wieder offen » et rendre ses boutons ;
// enfin la source est coupée : jamais « gelöst ».
//  KARTE=<cles.tsv> BANK_TMP=<dossier> DIST=<dist> [BREITE=390] [PROFIL=einsatzleiter] node scripts/zwilling-loest-1224/beweis.mjs <dossier>
import fs from "node:fs"; import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "beweis"] = process.argv.slice(2), B = Number(process.env.BREITE) || 1440, L = {}; fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: process.env.KARTE, ohne: ["autopilot:geld_1214"], dist: process.env.DIST, an: ["zwilling:loest_alles_1224", "zwilling:dossier_1225"] });
const gut = (k, ok, was = "") => { L[k] = ok ? "ok" : `ROT ${was}`; console.log(ok ? "ok  " : "ROT ", k, ok ? "" : was); };
const q = async (x, a) => (await bank.db.query(x, a)).rows, s = await bank.sitzung({ drole: process.env.PROFIL || "einsatzleiter", breite: B, planspiel: false, skala: 2, uhr: new Date() }), p = s.page;
const bild = async (n) => { for (const d of [false, true]) { await p.evaluate((x) => { if (x) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme; }, d); await p.waitForTimeout(300); await s.bild(path.join(aus, `${B}-${d ? "dunkel" : "hell"}-${n}.png`)); } await p.evaluate(() => { delete document.documentElement.dataset.theme; }); };
const da = (sel, ms = 60000) => p.locator(sel).first().waitFor({ timeout: ms }).then(() => true, () => false), text = (sel) => p.locator(sel).first().innerText().catch(() => ""), vor = async (ms) => { await p.clock.fastForward(ms); await p.waitForTimeout(3000); };
try {
  await s.geh("/mein_zwilling"); await s.ruhig(20000, 1500);
  // ① une personne manque : un appui, la preuve vient toute seule
  const zeile = p.locator('[data-ursache="person"]', { has: p.locator('[data-loesung="person-beste-loesung"]') }).filter({ visible: true }).first(); await zeile.scrollIntoViewIfNeeded(); await zeile.locator("button").first().click();
  gut("fertig nach einem Druck", await da('[data-loesen="fertig"]', 90000), (await text("main")).slice(0, 300)); L.fertig = await text(".loes-ganz"); await bild("1-gleich"); gut("geprüft kommt von allein", await da('[data-beweis="geprueft"]', 90000), await text(".loes-ganz")); L.geprueft = await text(".loes-ganz"); await p.locator('[data-beweis="geprueft"]').first().scrollIntoViewIfNeeded().catch(() => {}); await bild("2-geprueft"); console.log(L.geprueft);
  gut("die vier Schritte sind getrennt gesagt", /Eingetragen/.test(L.geprueft) && /Gesendet|gesendet/.test(L.geprueft) && /Zusage fehlt|Zugesagt/.test(L.geprueft));
  // ② le problème revient : la case est vidée dans la base, sans l'app
  const neu = await q("select z.schicht_id s, z.zeilen_index i, w.tag, w.id wid, z.roh from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id join public.plan_bloecke b on b.id = s.block_id join public.plan_wochen w on w.id = b.woche_id where z.updated_at > now() - interval '5 minutes' and coalesce(z.abgerechnet_name, z.gemeldet_name, '') <> ''"); L.neu = neu.length; console.log("Zeilen", neu.length, JSON.stringify(neu.map((x) => x.roh)));
  await q("update public.app_state set value = $1, version = version + 1 where key = 'state:antraege'", [JSON.stringify([...JSON.parse((await q("select value from public.app_state where key = 'state:antraege'"))[0].value), ...neu.map((x, i) => ({ id: `beweis-${i}`, typ: "krank", status: "genehmigt", maId: x.roh[5] || x.roh[4], name: x.roh[2] || x.roh[1], von: "2026-12-25", bis: "2027-01-03", erstellt: new Date().toISOString() }))])]);
  await vor(301000); await vor(5000); gut("das Problem kommt zurück : wieder offen, mit Knopf", await da('[data-beweis="offen"]', 60000), await text(".loes-ganz")); L.offen = await text('[data-beweis="offen"]'); console.log(L.offen); await bild("3-wieder-offen"); gut("sein Knopf ist zurück", (await p.locator('[data-beweis="offen"] [data-loesung]').count()) > 0);
  // ③ la bitte : rappelé n'est pas zugesagt
  const z2 = p.locator('[data-loesung="zusage-erinnern"]').filter({ visible: true }).first(); if (await z2.count()) { await z2.click(); gut("erinnert ist nicht gelöst", await da('[data-beweis="wartet"]', 60000), (await text("main")).slice(0, 300)); L.wartet = await text('[data-beweis="wartet"]'); console.log(L.wartet); await p.locator('[data-beweis="wartet"]').first().scrollIntoViewIfNeeded().catch(() => {}); await bild("4-wartet");
    // ④ la source coupée
    await p.context().setOffline(true); await vor(61000); await vor(5000); gut("ohne Netz : nie « gelöst »", await da('[data-beweis="ungelesen"]', 60000) && !/Gelöst/.test(await text('[data-beweis="ungelesen"]')), await text(".loes-beweis")); await bild("5-ungelesen"); await p.context().setOffline(false); await p.locator('[data-loesen="neu-lesen"]').first().click(); gut("Neu lesen liest", await da('[data-beweis="wartet"]', 60000)); }
  else gut("eine Zeile ohne Zusage ist da", false);
} catch (e) { gut("durchgelaufen", false, String((e && e.stack) || e).slice(0, 500)); await bild("fehler").catch(() => {}); }
L.konsole = s.konsole.filter((x) => /beweis/.test(x)).slice(0, 10); fs.writeFileSync(path.join(aus, `${B}-bericht.json`), JSON.stringify(L, null, 1)); await s.zu(); await bank.zu(); process.exit(Object.values(L).some((x) => typeof x === "string" && x.startsWith("ROT")) ? 1 : 0);
