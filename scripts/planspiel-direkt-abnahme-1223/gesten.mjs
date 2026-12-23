// ============================================================
//  C2-PLAN-ABNAHME · 23.12.2026 — LES GESTES DE LA PAGE, aux deux tailles, sans identifiant fixe (contrat du direct, ligne 29).
//    A. dans l'app montée :      KARTE=<CLES….tsv> DIST=<build> node scripts/planspiel-direkt-abnahme-1223/gesten.mjs
//    B. la page seule (muster) : SEITE=<dossier de seite-muster.sh>  node scripts/planspiel-direkt-abnahme-1223/gesten.mjs
//  Sort 0 si tout est vert. Rapport : $BANK_TMP/direkt-gesten.json ; images : $BANK_TMP/bilder-direkt/
// ============================================================
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { chromium } from "playwright";
import { stadtOeffnen, stadtFinden, tip, text, zeilen, blick, finden, SCHMUTZ } from "./stadt.mjs";
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme"), BILD = path.join(TMP, "bilder-direkt"); fs.mkdirSync(BILD, { recursive: true });
const GROESSEN = [[1440, 900], [390, 844]].filter(([b]) => !process.env.BREITE || +process.env.BREITE === b), bericht = [];

export async function gesten(f, { breite, fehler, app = false }) {
  const p = f.page(), aus = [], klein = breite < 700, ruhe = (ms = 450) => p.waitForTimeout(ms);
  const pruef = (was, ok, mehr = "") => { aus.push({ was, ok: ok === true, mehr: ok === true ? "" : String(mehr || ok || "").slice(0, 220) }); };
  const seite = () => text(f, "#seite"), alles = () => text(f);
  const sauber = async (wo) => { const z = zeilen(await alles()).filter((x) => SCHMUTZ.test(x)); if (z.length) pruef(`${wo}: kein leeres Wort auf dem Bildschirm`, false, z.slice(0, 3).join(" | ")); };
  const heim = async () => { for (let i = 0; i < 6; i++) { const b = await blick(f); if (!b.haus && !b.fenster) return; await p.keyboard.press("Escape"); await ruhe(250); } };   // un pas rouge ne fait pas tomber les suivants
  const schritt = async (was, tat) => { await heim(); const n = fehler.length; let r; try { r = await tat(); } catch (e) { r = "Abbruch: " + String(e.message).split("\n")[0]; } pruef(was, r); if (fehler.length > n) pruef(`${was}: kein Fehler der Seite`, false, fehler.slice(n, n + 2).join(" | ")); await sauber(was); };
  const zuDialog = async () => { if (await f.locator("dialog[open]").count()) { const r = await tip(f, /schließen|^zu$|fertig|abbrechen|^×$|^✕$/i, { in: "dialog[open]", ms: 1500 }); if (r !== true) await p.keyboard.press("Escape"); await ruhe(); } return !(await f.locator("dialog[open]").count()) || "Fenster geht nicht zu"; };

  // 1 · les vues : chaque bouton de la barre « Ansichten », dans l'ordre, puis retour à la première
  const nav = f.locator("nav").filter({ has: f.locator("[aria-pressed]") }).first(), namen = (await nav.locator("button").allInnerTexts()).map((x) => x.trim());
  pruef("Vier Ansichten sind da", namen.length === 4, namen.join(", "));
  let vorher = await seite();
  for (const n of [...namen.slice(1), namen[0]]) await schritt(`Ansicht „${n}“`, async () => {
    const r = await tip(f, n, { in: "nav" }); if (r !== true) return r; await ruhe(900);
    const an = (await nav.locator('[aria-pressed="true"]').allInnerTexts()).map((x) => x.trim()), jetzt = await seite(), neu = jetzt !== vorher; vorher = jetzt;
    return (an.length === 1 && an[0] === n && neu) || `an: ${an.join(",") || "keine"} ; Tafel ${neu ? "neu" : "unverändert"}`; });

  // 2 · les Fälle : suivant puis précédent rend le même
  await schritt("Nächster Fall, voriger Fall", async () => {
    const a = await blick(f); let r = await tip(f, /nächster fall/i, { in: "#seite" }); if (r !== true) return r; await ruhe(700); const b = await blick(f);
    r = await tip(f, /voriger fall/i, { in: "#seite" }); if (r !== true) return r; await ruhe(700); const c = await blick(f); return (a.fall !== b.fall && a.fall === c.fall) || "der Fall wechselt nicht hin und zurück"; });

  // 3 · trois maisons de la carte, choisies par ce que l'écran montre : la première, celle du milieu, la dernière visible
  const haeuser = await f.evaluate(() => { const el = document.getElementById("stadt").getBoundingClientRect(); return [...document.querySelectorAll("#stadt button")].filter((e) => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return e.closest("#schilder") && r.width && x > el.left && x < el.right && y > 0 && y < innerHeight && t && e.contains(t); }).map((e) => (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim()).filter((t) => t && !/^\d/.test(t)); });
  pruef("Gebäude auf der Karte lesbar und frei", haeuser.length >= (klein ? 6 : 15), `${haeuser.length} frei`);
  for (const h of [...new Set([haeuser[0], haeuser[haeuser.length >> 1], haeuser[haeuser.length - 1]].filter(Boolean))]) await schritt(`Gebäude „${h}“ : hinein, jeder Raum, ein Ding, zurück`, async () => {
    const n = (t) => t.replace(/[,\s]*\d[\d/]*$/, "");
    let r = await tip(f, h, { in: "#schilder" }); if (r !== true) return r; await ruhe(900); await zuDialog();
    let b = await blick(f); if (!b.haus) { r = await tip(f, /hineingehen|ansehen|öffnen/i, { ms: 2500 }); await ruhe(900); b = await blick(f); } if (!b.haus) return `kein Inneres nach „${n(h)}“ (${r === true ? "getippt" : r})`;
    const leiste = f.locator('#innen [class*="tabs"]').last(), tabs = await leiste.locator("button").count(); if (!tabs) return "keine Räume";
    for (let i = 0; i < tabs; i++) { const l = leiste.locator("button").nth(i), name = (await l.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 30); const ok = await l[klein ? "tap" : "click"]({ timeout: 5000 }).then(() => true, (e) => String(e.message).replace(/\s+/g, " ").slice(0, 60) + " … " + String(e.message).replace(/\s+/g, " ").slice(-150)); if (ok !== true) return `Raum „${name}“ nicht bedienbar: ${ok}`; await ruhe(260); const ist = (await blick(f)).raum; if (ist !== i) return `Raum „${name}“ geht nicht auf (offen ist Raum ${ist + 1})`; }
    b = await blick(f); await p.keyboard.press("Escape"); await ruhe(500); if ((await blick(f)).haus) { r = await tip(f, /zurück|stadt|schließen|raus/i, { in: "#innen, #seite", ms: 3000 }); if (r !== true) return "kein Weg zurück in die Stadt: " + r; await ruhe(700); }
    return !(await blick(f)).haus || "zurück führt nicht in die Stadt"; });

  // 4 · chercher un lieu qui est écrit sur la carte et y arriver
  await schritt("Alles finden : ein Gebäude suchen und öffnen", async () => { const h = (haeuser[1] || haeuser[0] || "").replace(/[,\s]*\d[\d/]*$/, ""); const r = await finden(f, h); if (r !== true) return r; const da = (await alles()).includes(h) && !(await f.locator("dialog[open]").count()); await p.keyboard.press("Escape"); await ruhe(); if ((await blick(f)).haus) { await tip(f, /zurück|stadt|raus/i, { in: "#innen, #seite", ms: 2000 }); await ruhe(); } return da || `„${h}“ nicht offen`; });

  // 5 · la carte : agrandir, réduire, toute la ville, Vollbild aller et retour
  await schritt("Größer, kleiner, ganze Stadt", async () => { const z = []; for (const n of [/größer/i, /kleiner/i, /größer/i, /ganze stadt/i]) { const r = await tip(f, n, { in: "#stadt" }); if (r !== true) return r; await ruhe(600); z.push((await blick(f)).zoom); } return (z[0] > z[1] && z[2] > z[3] && z[3] === 1) || z.join(" → "); });
  await schritt("Vollbild : die Stadt nimmt mindestens 80 % des Bildschirms, dann zurück", async () => {
    const mass = () => f.evaluate(() => { const r = document.getElementById("stadt").getBoundingClientRect(); return Math.round((Math.min(innerWidth, r.width) * Math.min(innerHeight, r.height)) / (innerWidth * innerHeight) * 100); });
    const a = await mass(); let r = await tip(f, /vollbild/i, { in: "#stadt" }); if (r !== true) return r; await ruhe(1000); const b = await mass(); await p.screenshot({ path: path.join(BILD, `vollbild-${breite}.png`) });
    r = await tip(f, /vollbild|verlassen|schließen/i, { in: "#stadt" }); if (r !== true) return "kein Weg aus dem Vollbild: " + r; await ruhe(1000); const c = await mass(); return (b >= 80 && b > a + 15 && c === a) || `${a} % → ${b} % → ${c} %`; });

  // 6 · la frise du temps, à la main
  await schritt("Durch die Zeit gehen", async () => { const l = f.locator('input[type="range"]:visible').first(); if (!(await l.count())) return "keine Zeitleiste"; const uhr = () => text(f, "#zeit"), a = await uhr(); await l.focus(); for (let i = 0; i < 6; i++) await p.keyboard.press(i < 3 ? "End" : "Home"); await ruhe(500); return (await uhr()) !== a || (await l.evaluate((e) => +e.value === +e.min)) || "die Leiste bewegt nichts"; });

  // 7 · une Probe : Simulation, chaque Weg proposé, le mot « Probe » est à l'écran, rien n'est écrit
  await schritt("Eine Probe rechnen, der Bildschirm sagt „Probe“", async () => { let r = await tip(f, /^Simulation$/i, { in: "nav" }); if (r !== true) return r; await ruhe(1500); await f.waitForFunction(() => !window.R || window.R.laeuft === 0, null, { timeout: 60000 }).catch(() => {}); const t = await alles(); await p.screenshot({ path: path.join(BILD, `probe-${breite}.png`) }); r = await tip(f, /^Jetzt$/i, { in: "nav" }); await ruhe(700); return r !== true ? r : /Probe|nichts wird geschrieben|nur gerechnet/i.test(t) || "das Wort „Probe“ fehlt"; });

  // 8 · les fenêtres : légende et profils s'ouvrent, se lisent, se ferment
  for (const [n, re] of [["Legende", /^Legende/i], ["Profil wechseln", /profil|geschäftsführung/i]]) await schritt(`Fenster „${n}“ : auf und zu`, async () => { const r = await tip(f, re, { in: "header" }); if (r !== true) return r; await ruhe(600); const t = await text(f, "dialog[open]"); if (zeilen(t).length < 3) return "kein Fenster oder leer"; return zuDialog(); });

  // 9 · rien ne déborde en largeur ; dans l'app, un retour existe
  pruef("Nichts läuft seitlich aus dem Bildschirm", await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await f.evaluate(() => `${document.documentElement.scrollWidth} auf ${innerWidth}`));
  if (app) await schritt("Zurück in die App", async () => { const r = await tip(f, /zurück zur app|schließen|zur app/i, { in: "header" }).catch((e) => String(e.message).split("\n")[0]); if (r !== true) return r; await p.waitForTimeout(2500); return !(await stadtFinden(p, 300)) && (await p.locator("nav").count()) > 0 || "die App ist nicht da"; });
  return aus;
}

if (import.meta.url === new URL("file://" + process.argv[1]).href) {
  let zu, starten;
  if (process.env.SEITE) {
    const W = path.resolve(process.env.SEITE), O = path.join(W, "oeffentlich"), daten = fs.readFileSync(path.join(W, "daten.json"), "utf8"), art = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".webp": "image/webp" };
    const srv = http.createServer((q, r) => { let d = path.join(O, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!d.startsWith(O)) d = O; if (fs.existsSync(d) && fs.statSync(d).isDirectory()) d = path.join(d, "index.html"); if (!fs.existsSync(d)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": art[path.extname(d)] || "application/octet-stream" }); fs.createReadStream(d).pipe(r); }); await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    const b = await chromium.launch({ args: ["--no-sandbox"] }); zu = async () => { await b.close(); srv.close(); };
    starten = async (breite, hoehe) => { const c = await b.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: breite < 700, isMobile: breite < 700, locale: "de-DE", timezoneId: "Europe/Berlin" }), p = await c.newPage(), fehler = []; p.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 160)));
      await p.addInitScript((d) => { try { sessionStorage.setItem("josan-planspiel-fassung", d); } catch { /* sans stockage la page le dit */ } }, daten); await p.goto(`http://127.0.0.1:${srv.address().port}/planspiel-fassung/`); return { f: await stadtFinden(p), fehler, p, grund: "die Seite wird nicht fertig" }; };
  } else {
    const { direktStarten } = await import("./bank-direkt.mjs"), { weltDirekt } = await import("./welt-direkt.mjs");
    const bank = await direktStarten({ karte: process.env.KARTE, an: (process.env.AN || "").split(",").filter(Boolean), dist: process.env.DIST, bauen: !process.env.DIST, weltFertig: weltDirekt }); zu = bank.zu;
    starten = async (breite, hoehe) => { const s = await bank.sitzung({ drole: process.env.ROLLE || "chefin", breite, hoehe, planspiel: false }); const r = await stadtOeffnen(s); return { ...r, p: s.page, fehler: s.konsole, app: true }; };
  }
  for (const [breite, hoehe] of GROESSEN) {
    const x = await starten(breite, hoehe); if (x.f) { await x.p.waitForTimeout(1200); await x.p.screenshot({ path: path.join(BILD, `ankunft-${breite}.png`) }); }
    const l = x.f ? await gesten(x.f, { breite, fehler: x.fehler, app: x.app }) : [{ was: "Die Stadt der neuen Fassung öffnet sich", ok: false, mehr: x.grund }];
    bericht.push({ breite, gut: l.filter((z) => z.ok).length, von: l.length, liste: l }); console.log(`\n${breite} : ${l.filter((z) => z.ok).length}/${l.length}`); for (const z of l) console.log(`  ${z.ok ? "GRÜN" : "ROT "} ${z.was}${z.ok ? "" : " — " + z.mehr}`);
  }
  fs.writeFileSync(path.join(TMP, "direkt-gesten.json"), JSON.stringify({ am: new Date().toISOString(), bericht }, null, 1)); await zu(); process.exit(bericht.every((b) => b.gut === b.von) ? 0 : 1);
}
