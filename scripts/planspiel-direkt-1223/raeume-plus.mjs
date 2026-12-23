// C4-LOTS-VILLE · 23.12.2026 — LES PIÈCES EN PLUS, DANS L'APP MONTÉE (monde inventé) : la vraie app, l'hôte, la page ; la direction entre dans chaque pièce neuve.
// Attendu : la pièce est là, elle a des lignes ou dit pourquoi elle est vide, jamais « nicht gelesen », rien ne déborde, aucune erreur de page.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/raeume-plus.mjs --karte <CLES.tsv> [--dist d] [--breiten 1440,390] [--bilder d] [--profile chefin,lohn,…]      rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { vergangenheitSetzen } = await import("../planspiel-ville-prognose-1222/vergangenheit.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:ville_prognose_1222", "planspiel:fassung_alle_profile_1223"], dist: arg("dist") }); bank.db.parsers[1082] = (x) => x;
await vergangenheitSetzen(bank.db);
const kv = async (k, v) => { const r = await bank.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(v)]); if (!r.affectedRows) await bank.db.query("insert into public.app_state(key, value) values ($1, $2)", [k, JSON.stringify(v)]); };
const jetzt = new Date().toISOString();
await kv("state:statistik_befunde", { befunde: [{ id: "b1", baustelle: "Baustelle A", titel: "Leerfahrten zu weit", betrag: 480, ursacheArt: "bestaetigt", belege: [{ id: 1 }], status: "offen", createdAt: jetzt }, { id: "b2", baustelle: "Baustelle B", titel: "Stunden ohne Nachweis", betrag: null, ursacheArt: "vermutung", status: "offen", createdAt: jetzt }] });
await kv("state:statistik_entscheidungen", { entscheidungen: [{ id: "e1", baustelle: "Baustelle A", problem: "Leerfahrten zu weit", massnahme: "Fahrten zusammenlegen", potenzialKosten: 300, erreicht: 210, status: "Abgeschlossen", createdAt: jetzt }] });
const pl = (await bank.db.query("select id, payload from public.event_log where aktion = 'szenario_uebernommen' and payload::text like '%posten%'")).rows;
for (const z of pl) { const d = typeof z.payload === "string" ? JSON.parse(z.payload) : z.payload; for (const q of d.details.schritte) if (q.posten) q.fall = q.posten.split("|").join("_"); await bank.db.query("update public.event_log set payload = $2 where id = $1", [z.id, JSON.stringify(d)]); }
console.log("     Entscheidungen mit Schicht:", pl.length);
const RAEUME = [["finanzen", "Weg des Geldes"], ["statistiker", "Geplant und erreicht"], ["zwilling", "Was eingetroffen ist"], ["zwilling", "Versprochen und gehalten"], ["zwilling", "Entschieden"], ["chefin", "Eilt, Zuständige fehlen"]];
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const GELD = ["finanzen", "statistiker"], LEITUNG = ["chefin", "master"];
const eine = async (breite, drole) => {
  const s = await bank.sitzung({ drole, breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page, bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `plus-${breite}-${drole === "chefin" ? "" : drole + "-"}${n}.jpg`), type: "jpeg", quality: 72 }); } };
  try {
    await s.geh("/mein_zwilling"); const K = '[data-geste="planspiel-reiter-planspiel"]'; await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K); const f = await stadtFinden(p, 180000); if (!ok(`${breite} die Stadt ist offen`, !!f)) { await bild("zu"); return; }
    if (!LEITUNG.includes(drole)) {   // ein anderes Profil: die Geldräume nie, die übrigen nur mit dem Recht auf den Plan ; kein Betrag aus diesen Räumen
      const fertig = () => f.evaluate(() => !(window.parent.PSBUEHNE.meta(window).ng || []).some((y) => /wird (gelesen|nachgerechnet)/.test(y.grund || ""))).catch(() => false), t1 = Date.now(); while (!(await fertig()) && Date.now() - t1 < 90000) await warte(500);
      const hat = await f.evaluate((R) => R.map(([h, n]) => { const r = HAUS[h] && HAUS[h].r.find((x) => x[0] === n); return r ? { h, n, zeilen: r[3].length, leer: r[7], text: JSON.stringify([r[2], r[3].map((d) => OBJ[d])]) } : null; }).filter(Boolean), RAEUME);
      ok(`${breite} ${drole}: kein Geldraum`, !hat.some((x) => GELD.includes(x.h))); ok(`${breite} ${drole}: kein Betrag in den neuen Räumen`, !hat.some((x) => /\d\s?€/.test(x.text))); ok(`${breite} ${drole}: nichts « nicht gelesen »`, !hat.some((x) => !x.zeilen && /nicht gelesen/i.test(x.leer)), hat.map((x) => `${x.n} ${x.zeilen}`).join(", ") || "keiner der neuen Räume");
      if (hat.length) { await f.evaluate(([h, n]) => oeffnen(h, HAUS[h].r.findIndex((r) => r[0] === n)), [hat[0].h, hat[0].n]).catch(() => {}); await warte(900); } ok(`${breite} ${drole}: nichts läuft über`, (await f.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1); await bild("profil"); ok(`${breite} ${drole}: keine Seitenfehler`, !s.konsole.some((x) => /pageerror/.test(x)), s.konsole.filter((x) => /pageerror/.test(x)).slice(0, 2).join(" | ")); await s.zu(); return;
    }
    const da = async () => f.evaluate((R) => R.every(([h, n]) => HAUS[h] && HAUS[h].r.some((r) => r[0] === n)), RAEUME).catch(() => false), t0 = Date.now(); while (!(await da()) && Date.now() - t0 < 150000) await warte(500);
    for (const [h, n] of RAEUME) {
      const x = await f.evaluate(([h, n]) => { const i = HAUS[h].r.findIndex((r) => r[0] === n); if (i < 0) return { raeume: HAUS[h].r.map((r) => r[0]) }; oeffnen(h, i); const r = HAUS[h].r[i]; return { i, von: HAUS[h].r.length, n: r[3].length, text: r[2], leer: r[7], erst: r[3][0], gewaehlt: S.haus === h && S.raum === i, dinge: r[3].map((d) => OBJ[d] ? [OBJ[d].n, OBJ[d].u, OBJ[d].z, OBJ[d].w.length, OBJ[d].q && OBJ[d].q.filter(Boolean).length] : d) }; }, [h, n]);
      if (!ok(`${breite} ${h} › ${n}`, x.i != null, x.i == null ? "Räume: " + x.raeume.join(", ") : `${x.n} Zeilen, Raum ${x.i + 1} von ${x.von}`)) continue;
      console.log(`       ${x.text}\n       ${x.n ? x.dinge.slice(0, 4).map((d) => d.join(" | ")).join("\n       ") : "leer: " + x.leer}`); ok(`${breite} ${n}: gelesen`, x.n > 0 || !/nicht gelesen/i.test(x.leer), x.leer); await warte(900); await bild(`${h}-${x.i}`);
      const sicht = await f.evaluate((n) => ({ steht: S.raum >= 0 && HAUS[S.haus].r[S.raum][0] === n && document.body.innerText.includes(n), breit: document.documentElement.scrollWidth - innerWidth }), n); ok(`${breite} ${n}: auf dem Bildschirm, nichts läuft über`, sicht.steht && sicht.breit <= 1, JSON.stringify(sicht));
      if (x.n && typeof x.erst === "number") { await f.evaluate((d) => zumDing(d), x.erst); await warte(900); const da = await f.evaluate((t) => document.body.innerText.includes(t), x.dinge[0][0]); ok(`${breite} ${n}: die Zeile öffnet sich`, da, x.dinge[0][0]); await f.evaluate((t) => { const e = [...document.querySelectorAll('h2,h3,h4,b,strong')].filter((q) => q.offsetParent && q.textContent.trim() === t).at(-1); if (e) e.scrollIntoView({ block: 'start' }); }, x.dinge[0][0]); await warte(500); await bild(`${h}-${x.i}-zeile`); }
    }
    console.log("     hôtes étrangers", s.fremd.length, "· erreurs de page", s.konsole.filter((x) => /pageerror/.test(x)).slice(0, 3).join(" | ") || "aucune"); ok(`${breite} aucune erreur de page`, !s.konsole.some((x) => /pageerror/.test(x)));
  } catch (e) { ok(`${breite} déroulé complet`, false, String((e && e.stack) || e).slice(0, 700)); await bild("panne").catch(() => {}); }
  await s.zu();
};
for (const d of arg("profile", "chefin").split(",")) for (const b of String(arg("breiten", "1440,390")).split(",").map(Number)) await eine(b, d);
await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
