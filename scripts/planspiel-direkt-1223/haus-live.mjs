// K10 (compte 4) · 23.12.2026 — UNE CLÉ TOMBE DANS L'APP MONTÉE : la vraie app, l'hôte, la page, une base INVENTÉE. La ville est ouverte, une clé ne se lit plus (503).
// Attendu : la maison touchée dit en tête ce qui manque et l'heure de sa dernière lecture ; les autres sont relues (l'heure de la ville avance) ; au retour tout redevient normal, seul.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/haus-live.mjs --karte <CLES.tsv> [--dist <dist>] [--breiten 1440,390] [--bilder d]      rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:plan_konzept_1222", "planspiel:innen_modell_1222"], dist: arg("dist") }); bank.db.parsers[1082] = (x) => x;
// [clé, une maison touchée, son mot, une maison qui ne lit pas cette clé]
const FAELLE = [["state:fuelreq", "fuhrpark", "Kraftstoff-Anfragen", "material"], ["state:material", "material", "Material", "kraftstoff"]];
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bis = async (f, max) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(100); } return null; };
try {
  for (const breite of String(arg("breiten", "1440,390")).split(",").map(Number)) {
    console.log(`——— ${breite}`); const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page, sagt = []; p.on("console", (m) => { if (/planspiel-fassung/.test(m.text())) sagt.push(m.text().slice(0, 700)); });
    await s.ctx.addInitScript(() => { if (!/direkt\.html/.test(location.pathname)) return; window.__m = []; addEventListener("message", (e) => { const d = e.data; if (d && d.von === "josan-app" && d.art === "stand") window.__m.push({ gelesen: d.gelesen, quelle: d.quelle, ng: d.nichtGelesen || [] }); }); });
    await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); await s.geh("/mein_zwilling");
    const K = '[data-geste="planspiel-reiter-planspiel"]'; await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.mouse.click(2, 2); await warte(6000); await p.click(K);
    const stadt = async () => { for (const f of p.frames()) if (/\/stadt\.html/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
    const post = async () => { const f = p.frames().find((x) => /direkt\.html/.test(x.url())); return f ? f.evaluate(() => window.__m || []).catch(() => []) : []; };
    const haus = async (h) => { const f = await stadt(); return f ? f.evaluate((x) => { act("haus:" + x); return new Promise((r) => setTimeout(() => r({ titel: HAUS[x].n, a: HAUS[x].a, ng: HAUS[x].ng, faelle: FALL.map((f) => f.n), d: HAUS[x].r.reduce((n, q) => n + q[3].length, 0), sicht: document.body.innerText.replace(/\s+/g, " ") }), 700)); }, h) : null; };
    const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `haus-${breite}-${n}.jpg`), type: "jpeg", quality: 75 }); } };
    if (!ok("la ville est à l'écran", !!(await bis(stadt, 180000)))) { await bild("zu"); console.log((await p.evaluate(() => `${document.querySelector(".pfh")?.dataset.phase} ${(document.querySelector(".pfh")?.innerText || "").slice(0, 200)}`)), p.frames().map((f) => f.url()).join(" "), JSON.stringify((await post()).slice(-1)).slice(0, 900), "\n", sagt.join("\n")); await s.zu(); continue; }
    const erst = await bis(async () => (await post()).filter((x) => x.quelle === "direkt").at(-1), 60000); ok("première lecture directe", !!erst, erst && `nicht gelesen : ${erst.ng.map((x) => x.was).join(", ") || "rien"}`);
    for (const [key, h, wort, anders] of FAELLE) {
      const ganz = !!(await bis(async () => { const x = (await post()).at(-1); return x && !x.ng.some((q) => /wird gelesen/i.test(q.grund || '')); }, 60000)); await s.ruhig(20000); await warte(4000); if (process.env.WORTE) console.log('     avant :', JSON.stringify((await post()).at(-1)).slice(0, 700)); const vor = await haus(h), g0 = (await post()).at(-1).gelesen; await warte(61000);   // une minute : l'heure de la maison et celle de la ville doivent se distinguer
      let zu = 0; s.stoerung = (pf, m, alles) => { const t = alles.includes(key); if (t) zu++; return t; }; s.klingel(key);
      const st = await bis(async () => (await post()).filter((x) => x.gelesen > g0 && x.ng.some((q) => q.was === wort)).at(-1), 60000);
      ok(`${key} : la page nomme ce qui manque, et la ville a été relue`, !!st, st ? `${zu} refus · ${st.ng.filter((q) => q.was === wort).map((q) => `${q.was} (${q.grund}, ${q.stand})`).join(" · ")}` : `${zu} refus · ${JSON.stringify((await post()).at(-1)).slice(0, 400)}`);
      const nun = await bis(async () => { const x = await haus(h); return x && /Stand von \d\d:\d\d Uhr/.test(x.a) && x; }, 40000); await warte(600); await bild(`${key.slice(6)}-1-${h}`);
      ok(`${h} : dit en tête ce qui manque et l'heure`, !!nun && nun.a.startsWith(`${wort}: nicht gelesen, Stand von `) && nun.sicht.includes(nun.a.slice(0, 40)), (nun || (await haus(h)) || {}).a); ok(`${h} : garde son contenu`, !!nun && nun.d === vor.d, `${vor.d} → ${nun && nun.d}`);
      ok(`${key} : les Fälle restent, aucun n'est annoncé disparu`, !!nun && vor.faelle.every((f) => nun.faelle.includes(f)) && !/nicht mehr in der Liste/i.test(nun.sicht), `${vor.faelle.length} → ${nun && nun.faelle.length}${nun ? nun.faelle.filter((f) => !vor.faelle.includes(f)).map((f) => ` + ${f}`).join('') : ''} · avant la coupure : ${ganz ? 'tout était lu' : 'première lecture encore en cours'}`);
      const x = await haus(anders); await warte(600); await bild(`${key.slice(6)}-2-${anders}`); ok(`${anders} : relu, ne dit rien`, !!x && !/Stand von/.test(x.a) && !x.ng.includes(wort), x && x.a);
      s.stoerung = null; const t = Date.now(), heil = await bis(async () => { const y = await haus(h); return y && !/Stand von/.test(y.a) && y; }, 120000); ok("la clé revient : relu tout seul", !!heil, `${Date.now() - t} ms · ${heil && heil.a}`); await bild(`${key.slice(6)}-3-zurueck`);
    }
    console.log("     hôtes étrangers", s.fremd.length, "· erreurs de page", s.konsole.filter((x) => /pageerror/.test(x)).slice(0, 3).join(" | ") || "aucune"); await s.zu();
  }
} catch (e) { ok("déroulé complet", false, String((e && e.stack) || e).slice(0, 900)); }
await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
