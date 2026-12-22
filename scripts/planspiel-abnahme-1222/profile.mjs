// ============================================================
//  AU-7.7 · 22.12.2026 — CHAQUE PROFIL DU BUREAU DANS L'APP MONTÉE, avec de vrais clics (base inventée, rien hors de cette machine).
//  node scripts/planspiel-abnahme-1222/profile.mjs --karte <clés.tsv> [--profile chefin,lohn] [--breiten 1440,390] [--aus <dossier>]
//  Par profil : la ville s'ouvre ; ses six panneaux ; « Mein Platz » est le sien ; un geste entier (Aufgabe zuweisen : contrôle, Ja,
//  relecture en base, Rückgängig, relecture) ; « Fenster öffnen » mène à un écran de SON menu, et le retour rend la ville ;
//  son bâtiment s'ouvre ; ce qu'il peut régler ; erreurs de page, refus du serveur, mots techniques, attente la plus longue.
//  Juge des faits, ne corrige rien.
// ============================================================
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const TECH = /\b(undefined|NaN|null)\b|\[object |\b[a-z]{2,}_[a-z]{2,}(_[a-z0-9]+)*\b|\b20\d\d-\d\d-\d\d\b/;
const LANG = 60000, LAHM = 3000;

export async function profilPruefen(bank, { drole, breite, aus = null, ansichten = null, zeile = () => {} }) {
  const R = { drole, breite, punkte: [], klicks: [], start: null };
  const sag = (was, ok, satz = "") => { R.punkte.push({ was, ok, satz }); zeile(`${ok === true ? "OK   " : ok === false ? "ROUGE" : "  ?  "} ${drole} ${breite} · ${was}${satz ? ` — ${satz}` : ""}`); };
  const s = await bank.sitzung({ drole, breite }), p = s.page; R.start = s.zeiten;
  const bild = (n) => aus ? s.bild(path.join(aus, `${drole}-${breite}-${n}.jpg`)).catch(() => {}) : null;
  if (s.griff) { sag("Stadt öffnet", false, s.griff); await bild("griff"); await s.zu(); return R; }
  await p.evaluate(() => { let t = performance.now(); window.__stau = []; setInterval(() => { const n = performance.now(); if (n - t > 1000) window.__stau.push(Math.round(n - t)); t = n; }, 100); });
  const klick = async (l, n, zeit = LANG) => { const t = Date.now(); try { await l.click({ timeout: zeit }); const ms = Date.now() - t; R.klicks.push([n, ms]); return true; } catch (e) { const m = String(e.message), k = /<[^>]*>[^<]*(<\/\w+>)? from [^\n]* intercepts|intercepts pointer events/.exec(m); R.klicks.push([n, Date.now() - t]); zeile(`      Klick « ${n} » geht nicht : ${k ? m.split("\n").find((x) => /intercepts/.test(x)).trim().slice(0, 220) : m.replace(/\s+/g, " ").slice(0, 220)}`); return false; } };
  const text = (q = ".pl-seite:not([hidden])") => p.evaluate((x) => [...document.querySelectorAll(x)].filter((e) => e.getBoundingClientRect().width).map((e) => e.innerText).join("\n"), q);
  const technik = new Set(), euro = new Set();
  const lesen = async (wo) => { const t = await text(); for (const z of t.split("\n")) { if (TECH.test(z)) technik.add(`${wo}: ${z.trim().slice(0, 90)}`); if (/€|\bEUR\b/.test(z)) euro.add(`${wo}: ${z.trim().slice(0, 90)}`); } return t; };
  const start = p.locator('.ps1215 .pl-start:not([hidden]) .pl-zu').first(); if (await start.isVisible().catch(() => false)) await klick(start, "So geht's zu", 15000);
  sag("Stadt öffnet", true, `${s.zeiten.stadtBereit} ms, gelesen ${s.zeiten.gelesen} ms`); await bild("ankunft");
  // les sept étapes, juste après l'ouverture puis posées : un chiffre montré puis changé sans qu'un fait arrive est un faux chiffre
  const kette = () => p.evaluate(() => Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => { const g = document.querySelector(`.ps1215 g.chip[data-o="g${i}"]`); return [`g${i}`, g ? [...g.querySelectorAll("text,tspan")].filter((e) => !e.querySelector("tspan")).map((e) => e.textContent.trim()).filter(Boolean).slice(1).join(" ") : "—"]; })));
  const folge = []; for (let i = 0; i < 20; i++) { const k = await kette(), j = JSON.stringify(k); if (!folge.length || JSON.stringify(folge.at(-1).k) !== j) folge.push({ s: i, k }); await p.waitForTimeout(1000); }
  R.kette = folge; const zahl = (t) => (/\d[\d.,]* von [\d.,]+/.exec(t) || [""])[0], wechsel = Object.keys(folge[0].k).filter((g) => { const w = new Set(folge.map((x) => zahl(x.k[g])).filter(Boolean)); return w.size > 1; });
  sag("Zahlen der Kette bleiben nach dem Öffnen stehen", !wechsel.length, wechsel.map((g) => `${g}: ${[...new Set(folge.map((x) => zahl(x.k[g])).filter(Boolean))].join(" → ")}`).join(" ; ")); R.ungelesen = Object.entries(folge.at(-1).k).filter(([, t]) => /nicht gelesen/.test(t)).map(([g]) => g);
  // 1 · les six panneaux, au clic
  for (const f of ["ueberblick", "laeuft", "baustellen", "wenn", "stellen", "platz"]) {
    if (!(await klick(p.locator(`.ps1215 button[data-frage="${f}"]:visible`).first(), f))) { sag(`Tafel ${f}`, false, "nicht zu öffnen"); continue; }
    await p.waitForFunction((x) => { const e = document.querySelector(".pl-seite:not([hidden])"); return e && window.PL_SEITE.stand().frage === x && e.innerText.length > 80; }, f, { timeout: LANG }).catch(() => {});
    await p.waitForTimeout(f === "platz" ? 5000 : 1200); await s.ruhig(8000);
    const t = await lesen(f), da = await p.evaluate((x) => window.PL_SEITE.stand().frage === x, f); sag(`Tafel ${f}`, da && t.length > 80, `${t.length} Zeichen${/wird gelesen/.test(t) ? ", noch « wird gelesen »" : ""}`); await bild(f);
    if (f === "stellen") R.stellen = await p.evaluate(() => { const q = document.querySelector(".pl-seite:not([hidden])"); return { schrauben: q.querySelectorAll("[data-pm]").length, zu: q.querySelectorAll("[data-pm][disabled],[data-pm][aria-disabled=true]").length, satz: (q.innerText.match(/[^\n]*(nur ansehen|darfst|dürfen|freigegeben|nicht erlaubt)[^\n]*/i) || [""])[0].slice(0, 160) }; });
  }
  // 2 · Mein Platz est bien le sien
  const platz = await text(), name = await p.evaluate(() => { const e = [...document.querySelectorAll(".pl-seite h3, .pl-seite strong, .pl-seite p, .pl-seite div")].find((x) => /^Deine Rolle heute:/.test(x.innerText || "")); return e ? e.innerText.split("\n")[0] : ""; });
  R.rolle = name; R.platz = platz.replace(/\n+/g, " / ").slice(0, 2600); sag("Mein Platz nennt die Rolle", !!name, name);
  const li = await p.evaluate(() => [...document.querySelectorAll(".pl-seite .p22k-tun > li")].map((x) => x.innerText.replace(/\s+/g, " ").slice(0, 140))); sag("höchstens drei Vorschläge", li.length <= 3, li.length ? li.join(" | ") : "keiner"); 
  // 3 · un geste entier
  const zuw = p.locator('.pl-seite .p22k-tun button', { hasText: /^(Aufgabe zuweisen|Übernehmen)$/ }).first();
  if (!(await zuw.count())) sag("Geste « Aufgabe zuweisen »", null, "nicht angeboten");
  else {
    const H = p.locator(".pl-seite .p22k-hand"), titel = `Prüfaufgabe ${drole} ${breite}`; let ok = await klick(zuw, "Vorschlag aufklappen"); await p.waitForTimeout(1500);
    const fall = H.locator("[data-fall]").first(); if (ok && await fall.count()) { await klick(fall, "Fall wählen"); await p.waitForTimeout(1200); }
    const auf = H.locator('[data-hand-geste="aufgabe.zuweisen"]').first();
    const liste = await H.locator("button").allInnerTexts().catch(() => []);
    if (!(await auf.count())) { sag("Geste « Aufgabe zuweisen »", null, `hier stehen: ${liste.join(", ") || "nichts"} · ${(await H.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 160)}`); }
    else {
      await klick(auf, "Aufgabe zuweisen"); await H.locator(".hd-auswahl button").first().waitFor({ timeout: 20000 }).catch(() => {}); await klick(H.locator(".hd-auswahl button").first(), "Wer");
      await H.locator("input[type=text]").first().fill(titel); await H.locator('input[placeholder="TT.MM.JJJJ"]').fill("30.12.2026"); await klick(H.locator('button:has-text("Weiter zur Prüfung")'), "Weiter zur Prüfung");
      const ja = H.locator("button", { hasText: /^Ja/ }).first(); await ja.waitFor({ timeout: 30000 }).catch(() => {}); await bild("geste-pruefung");
      const inDb = async () => (await bank.db.query("select value::text v from app_state where key = 'state:koordination'")).rows.some((r) => r.v.includes(titel));
      if (!(await ja.count())) sag("Geste « Aufgabe zuweisen »", null, `kein « Ja »: ${(await H.innerText()).replace(/\s+/g, " ").slice(0, 260)}`);
      else {
        const vor = await inDb(); await klick(ja, "Ja"); await H.getByText("Rückgängig", { exact: true }).waitFor({ timeout: 40000 }).catch(() => {}); await s.ruhig(8000); const nach = await inDb();
        const t = (await H.innerText()).replace(/\s+/g, " "); sag("Geste « Aufgabe zuweisen » : Ja, in der Datenbank", !vor && nach, nach ? "" : t.slice(0, 260)); await bild("geste-ja");
        const z = H.getByText("Rückgängig", { exact: true }); if (await z.count()) { await klick(z, "Rückgängig"); await p.waitForTimeout(2500); const j2 = H.locator("button", { hasText: /^Ja/ }).first(); if (await j2.count()) await klick(j2, "Rückgängig Ja"); await p.waitForTimeout(4000); await s.ruhig(8000); sag("Rückgängig : aus der Datenbank", !(await inDb()), (await H.innerText()).replace(/\s+/g, " ").slice(0, 160)); } else sag("Rückgängig : aus der Datenbank", false, "kein Knopf « Rückgängig »");
      }
    }
  }
  // 4 · « Fenster öffnen » → un écran de son menu ; retour → la ville
  const fen = p.locator('.pl-seite .p22k-tun button:has-text("Fenster öffnen")').first();
  if (!(await fen.count())) sag("Fenster öffnen", null, "nicht angeboten");
  else { const wofuer = await fen.evaluate((e) => (e.closest("li")?.querySelector("strong") || {}).innerText || ""); await klick(fen, "Fenster öffnen"); await p.waitForTimeout(3000); await s.ruhig(10000); const ort = new URL(p.url()).pathname, view = ort.split("/")[1], tx = await p.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " ").slice(0, 200));
    sag("Fenster öffnen : Bildschirm aus dem eigenen Menü", ansichten ? ansichten.includes(view) && !/nicht freigegeben|gibt es nicht/.test(tx) : null, `« ${wofuer} » → ${ort} · ${tx.slice(0, 80)}`); await bild("fenster");
    await p.goBack().catch(() => {}); const da = await p.waitForFunction(() => { const e = document.querySelector(".ps1215"); return e && e.getBoundingClientRect().width > 0; }, null, { timeout: 40000 }).then(() => true, () => false); await p.waitForTimeout(1500); const reiter = da ? "" : await p.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " ").slice(0, 900)); sag("Zurück in die Stadt", da, da ? "" : `${new URL(p.url()).pathname}, Reiter « Mein Zwilling »`);
    const hier = /(\d+) eigene[r]? Schritte? heute offen/.exec(platz); if (hier && reiter) sag("« Mein Platz » und « Mein Zwilling » sagen dasselbe", !(Number(hier[1]) > 0 && /Heute keine eigenen Schritte/.test(reiter)), `Mein Platz: ${hier[0]} ; Mein Zwilling: ${(/Heute keine eigenen Schritte[^.]*\.[^.]*\./.exec(reiter) || [reiter.slice(150, 300)])[0]}`); await bild("zurueck"); if (!da) { await s.geh("/mein_zwilling"); const r = p.locator('[data-geste="planspiel-reiter-planspiel"]'); if (await r.count()) await klick(r, "Planspiel wieder"); await p.waitForTimeout(3000); } }
  // 5 · son bâtiment
  const zu = p.locator('.ps1215 .pl-seite:not([hidden]) [data-fzu]').first(); if (await zu.isVisible().catch(() => false)) await klick(zu, "Tafel zu"); await p.waitForTimeout(800);
  let k = await s.klick(`prof.${drole}`).catch((e) => String(e.message).slice(0, 100)); if (k !== true) k = await klick(p.locator(`.ps1215 g.chip[data-o="prof.${drole}"] rect`).first(), "eigenes Schild", 15000) || k;
  const drin = () => p.evaluate(() => { let karte = null; try { karte = window.PL_SEITE.stand().karte; } catch { /* zu */ } const i = [...document.querySelectorAll(".pli,.pl-innen")].find((e) => e.getBoundingClientRect().width > 0); return { karte, innen: i ? i.innerText : "" }; });
  let g = await drin(); const t0 = Date.now(); while (Date.now() - t0 < 30000 && ((!g.karte && !g.innen) || /Wird gelesen/.test(g.innen))) { await p.waitForTimeout(700); g = await drin(); }
  await lesen("Gebäude"); const it = g.innen.replace(/\s+/g, " "); sag("eigenes Gebäude öffnet beim Antippen", k === true && (g.karte === `prof.${drole}` || it.length > 80) && !/Wird gelesen/.test(it), k === true ? `${g.karte ? "Karte" : "Inneres"} nach ${Math.round((Date.now() - t0) / 1000)} s, ${it.length} Zeichen, ${(it.match(/nicht gelesen/g) || []).length} × « nicht gelesen »` : String(k)); R.innen = it.slice(0, 1500); await bild("gebaeude");
  // 6 · le reste
  sag("Seitenfehler", !s.konsole.some((x) => /pageerror/.test(x)), [...new Set(s.konsole.filter((x) => /pageerror/.test(x)))].slice(0, 4).join(" | "));
  const http = [...new Set(s.http4.filter((x) => !/functions\/v1/.test(x)).map((x) => x.replace(/\s+/g, " ").slice(0, 170)))]; sag("Server lehnt ab", !http.length, http.slice(0, 5).join(" | "));
  sag("technische Wörter", !technik.size, [...technik].slice(0, 6).join(" | ")); R.euro = [...euro].slice(0, 12); if (euro.size) sag("Geldbeträge sichtbar", null, R.euro.slice(0, 5).join(" | "));
  const neuGeladen = !(await p.evaluate(() => !!window.__stau)); if (neuGeladen) sag("die Seite bleibt geladen", false, "die App hat sich während der Prüfung neu geladen"); const stau = await p.evaluate(() => window.__stau || []); R.stau = stau; const lahm = R.klicks.filter((x) => x[1] > LAHM && x[0] !== "eigenes Schild"); sag("Stadt antwortet (kein Stillstand über 3 s)", !stau.some((x) => x > LAHM) && !lahm.length, `längster Stillstand ${Math.max(0, ...stau)} ms, zusammen ${Math.round(stau.reduce((a, b) => a + b, 0) / 1000)} s ; langsame Klicks: ${lahm.map((x) => `${x[0]} ${Math.round(x[1] / 1000)} s`).join(", ") || "keine"}`);
  await s.zu(); return R;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
  const { bankStarten } = await import("./bank.mjs"), { DROLE_ORDER, ansichtenVon } = await import("../../src/lib/roles.js");
  const profile = String(arg("profile", ["master", ...DROLE_ORDER].join(","))).split(","), breiten = String(arg("breiten", "1440,390")).split(",").map(Number), aus = path.resolve(arg("aus", "/tmp/planspiel-abnahme/profile")), alle = [];
  const bank = await bankStarten({ karte: arg("karte") }); fs.mkdirSync(aus, { recursive: true });
  for (const drole of profile) for (const breite of breiten) { alle.push(await profilPruefen(bank, { drole, breite, aus, ansichten: ansichtenVon(drole), zeile: (z) => console.log(z) }).catch((e) => { console.log(`ROUGE ${drole} ${breite} · Lauf abgebrochen — ${String(e.message).slice(0, 200)}`); return { drole, breite, abbruch: String(e.message) }; })); fs.writeFileSync(path.join(aus, "profile.json"), JSON.stringify(alle, null, 1)); }
  await bank.zu(); process.exit(0);
}
