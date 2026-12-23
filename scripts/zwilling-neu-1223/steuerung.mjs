// Z2-STEUERUNG — « Zwilling-Steuerung » dans l'APP MONTÉE : build local, base PGlite INVENTÉE, clés de la prod. Aucun hôte réel.
//  node scripts/zwilling-neu-1223/steuerung.mjs --karte <CLES-PROD.tsv> --aus <dossier> [--dist <build>] [--schluessel aus] [--breite 360|768|1440]
//  Vrais clics : ouvrir, choisir un niveau, lire l'effet, übernehmen, rückgängig, alles anhalten, wieder starten ; relu dans la base après chaque geste.
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; };
const an = arg("schluessel") !== "aus", aus = arg("aus"), mal = Number(arg("langsam", 1));
// La semaine INVENTÉE du Zwilling : 9 cas de Planung que leur pas laisse aller jusqu'à « allein », 5 qui s'arrêtent au Ja ; deux faits aujourd'hui.
const GEN = JSON.parse(fs.readFileSync("src/modules/planspiel1215/lesen/pupitre.gen.json", "utf8")).ablaeufe;
const pas = (deckel) => { for (const [id, a] of Object.entries(GEN)) if (a.d === "plan" && !a.p) { const x = a.s.find((y) => y[1] && y[2] === deckel); if (x) return [id, x[0]]; } throw new Error("aucun pas"); };
const weltFertig = async (db) => { let i = 0; for (const [deckel, stufe, n] of [[4, 4, 9], [3, 3, 5]]) for (let k = 0; k < n; k++) { const [a, sch] = pas(deckel), getan = k === 0; i++;
  await db.query("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, stufe, status, ausgefuehrt_am) values ($1, $2, $3, $4, $5, $6, $7)", [`bank-${i}`, sch, a, sch, stufe, getan ? "ausgefuehrt" : stufe === 4 ? "einspruch_frist" : "wartet_ja", getan ? new Date().toISOString() : null]); } };
const b = await bankStarten({ weltFertig, karte: arg("karte"), dist: arg("dist") || undefined, an: an ? ["zwilling:nach_planspiel_1223"] : [], ohne: an ? [] : ["zwilling:nach_planspiel_1223"] });
let gut = 0, rot = 0; const pruefe = (n, ok, mehr = "") => { if (ok) gut++; else rot++; console.log(`${ok ? "OK " : "ROT"} ${n}${mehr ? ` · ${mehr}` : ""}`); };
const eins = async (sql) => (await b.db.query(sql)).rows;
for (const [breite, hoehe] of [[360, 780], [768, 1024], [1440, 900]].filter(([x]) => !arg("breite") || +arg("breite") === x)) {
  const s = await b.sitzung({ breite, hoehe, planspiel: false, skala: 2 }), p = s.page, n0 = s.rufe.length;
  // l'image sans la bulle de Josan ; les contrôles, eux, la voient toujours
  const bild = async (d) => { const st = await p.addStyleTag({ content: ".jd-knopf{visibility:hidden!important}" }); await s.bild(d); await st.evaluate((x) => x.remove()); };
  if (mal > 1) await (await s.ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: mal });
  const t = Date.now(); await p.evaluate(() => { history.pushState({ josanOrt: "/zwilling_regler" }, "", "/zwilling_regler"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/zwilling_regler" } })); });
  if (!an) { await s.ruhig(); pruefe(`${breite} clé éteinte : la page d'hier`, !(await p.$(".zst"))); await bild(`${aus}/app-gestern-${breite}.png`); await s.zu(); continue; }
  const da = await p.waitForSelector("[data-anker='zst.lage']", { timeout: 40000 }).then(() => true, () => false); pruefe(`${breite} l'écran s'ouvre`, da, `${Date.now() - t} ms, processeur ×${mal}`);
  if (!da) { console.log((await p.evaluate(() => document.body.innerText)).slice(0, 600)); await bild(`${aus}/app-rot-${breite}.png`); await s.zu(); continue; }
  console.log("   lectures :", s.rufe.slice(n0).map((r) => `${r[1].split("/").pop()} ${r[2]}`).join(", "));
  await s.ruhig(); await p.waitForTimeout(9500); await bild(`${aus}/app-${breite}.png`);   // la notification du haut, fermée comme une personne le ferait
  pruefe(`${breite} rien ne dépasse`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  pruefe(`${breite} l'arrêt est visible sans défiler`, await p.evaluate(() => { const k = document.querySelector("[data-geste=zst-alles]"); if (!k) return false; const r = k.getBoundingClientRect(), o = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return k === o || k.contains(o); }));
  const stufe = async () => ((await eins("select public.zwilling_selbst_wert('planung') w"))[0] || {}).w;
  const vor = await stufe(), jetzt = await p.evaluate(() => { document.querySelector("[data-bereich=plan]").click(); return new Promise((r) => setTimeout(() => { const e = document.querySelector("[data-bereich=plan] + .zst-auf input:checked + span"); r(e ? Number(e.dataset.stufe) : null); }, 200)); });
  const nach = 3; pruefe(`${breite} le départ est « allein »`, jetzt === 4); await p.click(`[data-bereich=plan] + .zst-auf [data-stufe='${nach}']`);
  const w = await p.textContent("[data-anker='zst.wirkung']"); pruefe(`${breite} l'effet est dit avant`, /9 von 14 Fällen anders gelaufen/.test(w) && /9 Fälle: „Nach deinem Ja“ statt „Macht er allein“/.test(w), w.slice(0, 160)); pruefe(`${breite} aujourd'hui : 2 faits, 4 attendent`, /2 Schritte erledigt\./.test(await p.textContent(".zst-lage p")) && (await p.textContent("[data-geste=zst-wartet]")) === "4 warten auf dein Ja"); pruefe(`${breite} rien n'est écrit avant`, (await stufe()) === vor);
  const zeile = (id) => p.textContent(`[data-bereich=${id}] small`); pruefe(`${breite} chaque Bereich dit ce qu'il commence vraiment`, /^Macht \d+ von 22 allein/.test(await zeile("geld")) && /nur/.test(await zeile("projekte")) && /Netz selbst/.test(await zeile("netz")) && !/du kannst widersprechen/.test(await p.evaluate(() => [...document.querySelectorAll("[data-bereich] small")].map((x) => x.textContent).join(" "))), `Geld : ${await zeile("geld")}`);
  await bild(`${aus}/app-wirkung-${breite}.png`);
  await p.click("[data-geste=zst-uebernehmen]"); await p.waitForSelector(".zst-meldung"); pruefe(`${breite} Übernehmen écrit`, (await stufe()) === nach, await p.textContent(".zst-meldung"));
  if (await p.$("[data-geste=zst-eben-zurueck]")) { await p.click("[data-geste=zst-eben-zurueck]"); await p.waitForFunction(() => /Zurückgenommen|Nicht|gerade/.test((document.querySelector(".zst-meldung") || {}).textContent || "")); }
  pruefe(`${breite} Rückgängig rend le niveau`, (await stufe()) === vor, `${vor} → ${nach} → ${await stufe()}`);
  const steht = async () => (await eins("select count(*)::int n from public.zwilling_bereich_stopp"))[0].n;
  await p.click("[data-geste=zst-alles]"); pruefe(`${breite} avant l'arrêt : ce qui attend et ce qui continue est dit`, /bleibt liegen, bis du wieder startest\. (Auch die Tages-Abläufe im Netz laufen weiter|Die Tages-Abläufe im Netz schlagen nur noch vor)\./.test(await p.textContent(".zst-lage p"))); await bild(`${aus}/app-frage-${breite}.png`); await p.click("[data-geste=zst-alles-ja]"); await p.waitForSelector("[data-geste=zst-alles-start]", { timeout: 15000 }).catch(() => {}); pruefe(`${breite} Alles anhalten`, (await steht()) === 10, await p.textContent(".zst-lage h2")); await bild(`${aus}/app-angehalten-${breite}.png`);
  await p.click("[data-geste=zst-alles-start]"); await p.waitForSelector("[data-geste=zst-alles]", { timeout: 15000 }).catch(() => {}); pruefe(`${breite} Wieder starten`, (await steht()) === 0);
  await p.click("[data-geste=zst-wartet]"); pruefe(`${breite} ce qui attend s'ouvre en un clic`, await p.waitForFunction(() => location.pathname === "/mein_zwilling", null, { timeout: 15000 }).then(() => true, () => false), await p.evaluate(() => location.pathname)); await p.goBack(); await p.waitForSelector("[data-geste=zst-mehr]", { timeout: 20000 }).catch(() => {});
  await p.click("[data-geste=zst-mehr]"); pruefe(`${breite} les pages d'hier, un clic plus loin`, await p.waitForSelector(".zrg-panel", { timeout: 15000 }).then(() => true, () => false));
  pruefe(`${breite} aucun hôte étranger, aucune erreur de page`, !s.fremd.length && !s.konsole.some((x) => x.startsWith("pageerror")), s.konsole.filter((x) => x.startsWith("pageerror")).join(" | "));
  await s.zu();
}
await b.zu(); console.log(`${gut} OK, ${rot} ROT`); process.exit(rot ? 1 : 0);
