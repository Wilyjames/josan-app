// CSS-MESSUNG 24.12.2026 — LES HAUTEURS : une version bâtie + sa carte de clés, le grand monde inventé, et pour chaque écran la hauteur de la page,
// la place de chaque ancre, et chaque boîte qui défile. Deux sorties (avant, après) se comparent avec « --vergleich a.json b.json ».
//   node scripts/css-messung-1223/hoehen.mjs --karte cles.tsv --dist <build> --aus a.json --seiten lage,plan --breiten 1440,360 [--profil chefin] [--n 30 --bloecke 1 | --klein] [--bild dossier]
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : (process.argv[i + 1] || "").startsWith("--") || !process.argv[i + 1] ? "ja" : process.argv[i + 1]; };
if (arg("vergleich")) {
  const [a, b] = process.argv.slice(process.argv.indexOf("--vergleich") + 1).slice(0, 2).map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; if (!x || !y || x.fehler || y.fehler) { console.log(k, "—", (x && x.fehler) || "", (y && y.fehler) || "", x ? "" : "pas mesuré avant", y ? "" : "pas mesuré après"); continue; }
    console.log(`${k}\t${x.hoehe} → ${y.hoehe}`);
    const neu = y.boxen.filter((q) => !x.boxen.some((p) => p.wer === q.wer)); for (const q of neu) console.log(`   boîte neuve  ${q.wer}  ${q.sicht} / ${q.ganz}`);
    for (const q of x.boxen.filter((p) => !y.boxen.some((r) => r.wer === p.wer))) console.log(`   boîte partie ${q.wer}  ${q.sicht} / ${q.ganz}`);
    for (const q of (y.mehr || []).filter((m) => !(x.mehr || []).includes(m))) console.log(`   bouton neuf  ${q}`);
    for (const [n, o] of Object.entries(x.zeilen || {})) if (n in y.zeilen && y.zeilen[n] < o) console.log(`   moins de lignes ${n}  ${o} → ${y.zeilen[n]}`);
    for (const [n, o] of Object.entries(x.anker)) { if (!(n in y.anker)) { if (arg("alles")) console.log(`   partie       ${n} (${o})`); } else if (y.anker[n] - o > Number(arg("ab", 400))) console.log(`   descendue    ${n}  ${o} → ${y.anker[n]}`); } }
  process.exit(0);
}
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { weltGross } = await import("./welt-gross.mjs");
const liste = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean), breiten = liste(arg("breiten", "1440")).map(Number), profil = arg("profil", "chefin"), aus = {};
if (!arg("klein")) process.env.BANK_WELT = "lang";
const bank = await bankStarten({ karte: path.resolve(arg("karte")), dist: arg("dist"), bauen: false, welt: arg("klein") ? null : weltGross({ n: Number(arg("n", 120)), mehrBloecke: Number(arg("bloecke", 3)) }), an: liste(arg("an")), ohne: liste(arg("ohne")) });
for (const breite of breiten) {
  const s = await bank.sitzung({ drole: profil, breite, planspiel: false, ruhig: 250 }), page = s.page; await page.emulateMedia({ reducedMotion: "reduce" });
  for (const seite of liste(arg("seiten"))) { const k = `${seite}@${breite}`;
    try { await s.geh("/" + (seite === "start" ? "" : seite));
      // la page est prête quand sa hauteur ET son nombre d'éléments ne bougent plus pendant 1,8 s (24.12. : Lohn (automatisch) grandit encore après une seconde de calme)
      let alt = "", gleich = 0; for (let i = 0; i < 100 && gleich < 9; i++) { const h = await page.evaluate(async () => { scrollTo({ top: 1e7, behavior: "instant" }); await new Promise((r) => setTimeout(r, 60)); return document.querySelector(".laedt,.boot") ? "" : document.documentElement.scrollHeight + "|" + document.getElementsByTagName("*").length; }); gleich = h === alt && h ? gleich + 1 : 0; alt = h; await page.waitForTimeout(140); }
      aus[k] = await page.evaluate(() => { scrollTo({ top: 0, behavior: "instant" }); const anker = {}, boxen = [], oben = (e) => Math.round(e.getBoundingClientRect().top + scrollY);
        const name = (e) => { const a = e.closest("[data-anker]"); return (a ? `[${a.dataset.anker}] ` : "") + e.tagName.toLowerCase() + "." + String(e.className?.baseVal ?? e.className).trim().split(/\s+/).slice(0, 3).join("."); };
        for (const e of document.querySelectorAll(".content [data-anker],main [data-anker]")) if (e.checkVisibility() && !(e.dataset.anker in anker)) anker[e.dataset.anker] = oben(e);
        for (const e of document.querySelectorAll(".content *,main *")) if (e.scrollHeight > e.clientHeight + 4 && e.clientHeight > 60 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.checkVisibility() && !boxen.some((q) => q.wer === name(e))) boxen.push({ wer: name(e), sicht: e.clientHeight, ganz: e.scrollHeight });
        // ce qui se voit de chaque liste (lignes posées, pas seulement en vue) et les boutons qui en cachent une partie
        const zeilen = {}, mehr = []; for (const e of document.querySelectorAll(".content :is(ul,ol,tbody),.content :is(.kf-liste,.v2t-karten)")) if (e.checkVisibility()) { const n = [...e.children].filter((c) => c.checkVisibility()).length, k = name(e); if (n > 3 && !(k in zeilen)) zeilen[k] = n; }
        for (const e of document.querySelectorAll(".content :is(button,summary)")) { const w = (e.innerText || "").replace(/\s+/g, " ").trim(); if (/^(alle|mehr|weitere|noch|\+ ?\d)\b.*(zeigen|anzeigen|\d)/i.test(w) && w.length < 70 && e.checkVisibility()) mehr.push(name(e) + " « " + w.replace(/\d+/g, "n") + " »"); }
        return { zeilen, mehr: [...new Set(mehr)], hoehe: document.documentElement.scrollHeight, anker, boxen }; });
      if (arg("bild")) { fs.mkdirSync(arg("bild"), { recursive: true }); await page.screenshot({ path: path.join(arg("bild"), `${profil}-${seite.replace(/\W/g, "_")}-${breite}.jpg`), type: "jpeg", quality: 60, fullPage: true, clip: { x: 0, y: 0, width: breite, height: Math.min(aus[k].hoehe, 5000) } }); }
    } catch (e) { aus[k] = { fehler: String(e.message).split("\n")[0].slice(0, 200) }; }
    process.stderr.write(`${k} ${aus[k].hoehe || aus[k].fehler}\n`); fs.writeFileSync(arg("aus"), JSON.stringify(aus)); }
  await s.zu(); }
await bank.zu(); process.exit(0);
