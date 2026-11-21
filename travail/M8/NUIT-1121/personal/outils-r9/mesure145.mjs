// n°145 — MESURE : l'écran Personal sous lecture de state:verwaltung tombée. Décrit, ne corrige rien.
// R145_ART = 503 (défaut) | abbruch (réseau coupé : route.abort) | gesund (rien ne tombe) ; R145_BREITE = 1280 | 390
import fs from "node:fs";
export default async function ({ lauf, warten, OUT }) {
  const art = process.env.R145_ART || "503"; const breite = +(process.env.R145_BREITE || 1280);
  const zeit = []; let t0 = 0; const seit = () => (t0 ? Date.now() - t0 : -1);
  const kurz = (url, koerper) => { const u = decodeURIComponent(url).replace("https://bank.supabase.co", ""); const m = /"p_keys":\[([^\]]*)\]/.exec(koerper || ""); return (u.split("?")[0] + (u.includes("?") ? "?" + u.split("?")[1].slice(0, 90) : "")) + (m ? " keys=" + m[1].split(",").length + (m[1].includes("state:verwaltung") ? "(+vw)" : "") : (koerper || "").includes("state:verwaltung") ? " body:vw" : ""); };
  const haken = async ({ url, methode, koerper }) => { const vw = (decodeURIComponent(url) + koerper).includes("state:verwaltung"); if (t0 && methode !== "OPTIONS") zeit.push({ ms: seit(), methode, vw, was: kurz(url, koerper) }); return null; };
  const { page, ctx, zaehl, fehler } = await lauf({ breite, hoehe: 800, dunkel: false, faellt: art === "503", haken });
  if (art === "abbruch") await page.route("**/*", (route) => { const r = route.request(); if ((decodeURIComponent(r.url()) + (r.postData() || "")).includes("state:verwaltung") && r.method() !== "OPTIONS") { if (t0) zeit.push({ ms: seit(), methode: r.method(), vw: true, was: "ABBRUCH " + kurz(r.url(), r.postData()) }); return route.abort("failed"); } return route.fallback(); });
  if (art === "abbruch" || process.env.R145_NEU === "1") { await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector(".side button", { timeout: 120000, state: "attached" }); }   // cache froid : la lecture tombe dès le démarrage
  await warten(+(process.env.R145_VOR || 3000));
  const vorher = { ...zaehl };
  // sonde : toutes les 100 ms, ce que l'écran montre
  await page.evaluate(() => { window.__sonde = []; const los = performance.now(); window.__sondeUhr = setInterval(() => { const h = document.querySelector(".main, main") || document.body; const t = h.innerText || "";
    window.__sonde.push({ ms: Math.round(performance.now() - los), skel: !!document.querySelector(".vw-skel"), busy: !!document.querySelector("[aria-busy='true']"), planbar: /WER IST NICHT PLANBAR/i.test(t), quelle: /Quelle fehlt/.test(document.body.innerText), fehlerText: (document.body.innerText.match(/(konnte[n]? nicht (gelesen|geladen)[^\n]*|Lesefehler[^\n]*|Erneut versuchen[^\n]*)/) || [""])[0].slice(0, 90), zeichen: t.replace(/\s+/g, " ").length }); }, 100); });
  t0 = Date.now();
  if (breite < 500) { const burger = await page.$("[data-anker='menue-oeffnen'], .burger, button[aria-label*='Menü']"); if (burger) await page.evaluate((b) => b.click(), burger); await warten(300); }
  await page.evaluate(() => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === "Personal"); if (!b) throw new Error("Menü Personal fehlt"); b.click(); });
  await warten(+(process.env.R145_DAUER || 45000));
  const sonde = await page.evaluate(() => { clearInterval(window.__sondeUhr); return window.__sonde; });
  // compression : seules les transitions
  const sprung = []; let letzt = "";
  for (const s of sonde) { const k = JSON.stringify([s.skel, s.busy, s.planbar, s.quelle, s.fehlerText]); if (k !== letzt) { sprung.push(s); letzt = k; } }
  const ende = await page.evaluate(() => { const t = (document.querySelector(".main, main") || document.body).innerText; return { kopf: t.replace(/\s+/g, " ").slice(0, 400), band: (document.body.innerText.match(/Quelle fehlt[^\n]*/) || [""])[0].slice(0, 160) }; });
  await page.screenshot({ path: `${OUT}/n145-${art}-${breite}-ende.png` });
  const bilan = { art, breite, vwAnfragen: zeit.filter((z) => z.vw), andereAnzahl: zeit.filter((z) => !z.vw).length, sprung, ende, zaehlVorher: vorher, zaehl: { ...zaehl }, fehler: fehler.slice(0, 3) };
  fs.writeFileSync(`${OUT}/n145-${art}-${breite}.json`, JSON.stringify({ ...bilan, alle: zeit }, null, 1));
  console.log(JSON.stringify(bilan, null, 1));
  await ctx.close();
}
