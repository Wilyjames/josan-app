// FONCTIONS-1 · 25.12.2026 — « Einspruch » EN UN APPUI, dans l'app montée (monde inventé) : la Lage, « Mein digitaler Zwilling », la cloche ; au bureau et au téléphone.
//  Trois ordres annoncés par place ; un seul clic ; l'ordre est relu dans la base (verworfen).   KARTE=<cles.tsv> DIST=<dist> [BREITE=390] node scripts/alle-tueren-1225/einspruch.mjs <dossier>
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "einspruch"] = process.argv.slice(2), B = Number(process.env.BREITE) || 1440, pruef = {}; fs.mkdirSync(aus, { recursive: true });
const gut = (k, ok) => { pruef[k] = !!ok; console.log(ok ? "ok  " : "ROT ", k); };
const bank = await bankStarten({ karte: process.env.KARTE, ohne: ["autopilot:geld_1214", ...(process.env.OHNE || "").split(",").filter(Boolean)], ...(process.env.DIST ? { dist: process.env.DIST } : {}), an: ["vernetzung:alle_tueren_1225", "zwilling:angekuendigt_1225"] });
const q = async (s, p) => (await bank.db.query(s, p)).rows;
const spalten = (await q("select column_name from information_schema.columns where table_name = 'zwilling_auftraege'")).map((r) => r.column_name); console.log(spalten.join(","));
let n = 0;
const neu = async () => { n += 1; return (await q(`insert into public.zwilling_auftraege (geste, ablauf, schritt, entwurf, stufe, status, schluessel, einspruch_bis) values ('pl.koordination.anfrageAlsAufgabe', 'D5.koordination.anfrageAlsAufgabe', 'koordination.todoSpeichern', $1, 4, 'einspruch_frist', $2, now() + interval '20 hours') returning id`, [JSON.stringify({ anfrage: `uebung${n}` }), `uebung-${n}`]))[0].id; };
const stand = async (id) => (await q("select status from public.zwilling_auftraege where id = $1", [id]))[0].status;
try {
  const ids = [await neu(), await neu(), await neu()], s = await bank.sitzung({ drole: "master", breite: B, planspiel: false, skala: 2 });
  const orte = [["lage", "/lage", '[data-anker="lage.angekuendigt"]'], ["zwilling", "/zwilling_regler", '[data-anker="zst.angekuendigt"]'], ["glocke", null, '[data-anker="glocke.angekuendigt"]']];
  for (const [name, weg, wo] of orte) {
    if (weg) { await s.geh(weg); await s.ruhig(20000, 900); } else await s.page.locator('[data-anker="schale-glocke-knopf"]:visible').first().click();
    const k = s.page.locator(`${wo || ""} [data-geste="zwilling-einspruch"]:visible`).first(); await k.waitFor({ timeout: 20000 }).catch(() => {});
    const da = await k.count(), y = da ? (await k.boundingBox()).y : 0; if (da && weg) gut(`${name} : weit oben (${Math.round(y)} px)`, y < 2400); gut(`${name} : « Einspruch » steht da, ohne etwas aufzuklappen`, da); if (!da) { await s.bild(path.join(aus, `${B}-${name}-fehlt.png`)); continue; }
    const id = await k.locator("xpath=ancestor::li").getAttribute("data-angekuendigt"); console.log("     y =", Math.round((await k.boundingBox()).y), "px,", await s.page.locator('[data-geste="zwilling-einspruch"]:visible').count(), "Knöpfe");
    await k.scrollIntoViewIfNeeded(); await s.bild(path.join(aus, `${B}-${name}-vorher.png`));
    await k.click(); const z = s.page.locator(`${wo || ""} [data-angekuendigt="${id}"]:visible`).first(); await z.locator("[data-antwort]").waitFor({ timeout: 15000 }).catch(() => {});
    const satz = await z.innerText().catch(() => ""); console.log("    ", satz.replace(/\n+/g, " | ")); gut(`${name} : ein Druck, und die Zeile sagt « gestoppt »`, /Erledigt.*gestoppt/.test(satz)); gut(`${name} : im Server gestoppt`, ids.includes(id) && (await stand(id)) !== "einspruch_frist");
    await s.bild(path.join(aus, `${B}-${name}-nachher.png`));
  }
  gut("keine Fehler in der Konsole", !s.konsole.length); if (s.konsole.length) console.log(s.konsole.slice(0, 5)); await s.zu();
} catch (e) { gut("durchgelaufen", false); console.log(String((e && e.stack) || e).slice(0, 900)); }
await bank.zu(); process.exit(Object.values(pruef).every(Boolean) ? 0 : 1);
