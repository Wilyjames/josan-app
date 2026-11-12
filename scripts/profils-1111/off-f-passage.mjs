// ============================================================
//  PROFILS 1111 · off-f — PASSAGE F (fonction + CSS), hors ligne + PWA, 6 profils.
//  Relevé, pas un banc : chaque ligne VERT/ROUGE est une observation à l'écran.
//  Les rouges déjà connus sont étiquetés avec leur n° (ils ne sont pas rouverts).
//
//   A · manifeste + icônes (taille réelle des PNG), coquille KERN au cache.
//   B · par profil, aux 3 tailles 390 / 820 / 1440 : en ligne → hors ligne →
//       bandeau « Kein Netz » visible, lisible (contraste ≥ 4,5, police ≥ 12 px),
//       sans débordement ; page sans défilement horizontal ; champs < 16 px
//       comptés (connu : PR-tl-f-01) ; réserve d'encoche jugée à 390 et 820
//       seulement (téléphone, tablette) ; retour du réseau → bandeau parti ≤ 10 s.
//   C · démarrage à froid sans réseau (onglet neuf) : l'app s'affiche ≤ 6 s.
//       (Ce qui arrive APRÈS, à 8 s — la session effacée — est P010-1 :
//       scripts/profils-1111/off-f-bloq-p010-1.mjs.)
//   D · mise à jour : sw.js d'une autre empreinte → le SW annonce, la page se
//       recharge seule, pastille « App aktualisiert ».
//
//  node scripts/profils-1111/off-f-passage.mjs [--neu-bauen] [--json docs/PROFILS-1111/mesures/off-f-passage.json] [--nur ABD]
//  TZ=UTC. Code 0 = tout vert, 1 = au moins un rouge, 2 = banc cassé. Local seulement.
// ============================================================
import fs from "node:fs";
import { bauen, servir, welt, navigateur, kontext, anmelden, swBereit, horsLigne, cacheUrls, messen, seiteUeberlauf, text, warten, richter, kaputt, PROFILE, TAILLES } from "./off-f-banc.mjs";

await bauen().catch((e) => kaputt("build", e));
const srv = await servir();
const { server, APP, etat } = srv;
const { rest } = await welt().catch((e) => kaputt("welt", e));
const browser = await navigateur();
const { ergebnis, urteil, ende } = richter();
const mess = { manifest: null, profile: {} };
let code = 2;
const NUR = process.argv.includes("--nur") ? process.argv[process.argv.indexOf("--nur") + 1] : "ABCD";
const pngGroesse = (buf) => (buf.length > 24 && buf.toString("ascii", 1, 4) === "PNG" ? [buf.readUInt32BE(16), buf.readUInt32BE(20)] : null);
try {
  // ---------- A · manifeste ----------
  if (NUR.includes("A")) {
    const c = await kontext(browser, { APP, rest, taille: 1440 });
    const p = await c.newPage();
    const r = await p.goto(APP + "manifest.webmanifest");
    const m = JSON.parse(await r.text());
    const icons = [];
    for (const i of m.icons || []) {
      const a = await p.evaluate(async (u) => { const r = await fetch(u); return { status: r.status, kopf: [...new Uint8Array(await r.arrayBuffer()).slice(0, 32)] }; }, i.src);
      const g = pngGroesse(Buffer.from(a.kopf));
      icons.push({ src: i.src, sizes: i.sizes, purpose: i.purpose, status: a.status, echt: g && g.join("x") });
      urteil(`A/icone${i.src}`, a.status === 200 && g && g.join("x") === i.sizes, `${i.src} (${i.purpose}) : HTTP ${a.status}, ${g ? g.join("x") : "pas un PNG"} pour ${i.sizes} annoncés`);
    }
    urteil("A/manifeste", m.start_url === "/" && m.display === "standalone" && (m.icons || []).some((i) => i.sizes === "512x512") && (m.icons || []).some((i) => i.sizes === "192x192"),
      `start_url ${m.start_url}, display ${m.display}, ${icons.length} icônes`);
    mess.manifest = { start_url: m.start_url, display: m.display, icons };
    await c.close();
  }
  // ---------- B · profils × tailles ----------
  for (const [profil, drole] of Object.entries(PROFILE)) {
    if (!NUR.includes("B")) break;
    const api = { aus: false };
    const c = await kontext(browser, { APP, rest, taille: 1440, api });
    const page = await c.newPage();
    await anmelden(page, APP, drole);
    await swBereit(page);
    await page.reload({ waitUntil: "load" });
    await warten(5000);
    const kern = (await cacheUrls(page)).filter((u) => / \/(index\.html)?$/.test(u)).length;
    urteil(`B/${profil}/coquille`, kern >= 1, `coquille « / » au cache : ${kern} entrée(s)`);
    mess.profile[profil] = {};
    await horsLigne(c, api, true);
    await page.evaluate(() => window.dispatchEvent(new Event("offline")));
    await warten(2500);
    for (const t of Object.keys(TAILLES)) {
      await page.setViewportSize(TAILLES[t].viewport);
      await warten(900);
      const band = (await messen(page, ".off-leiste"))[0] || null;
      const ueber = await seiteUeberlauf(page);
      const felder = await page.evaluate(() => [...document.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=hidden]), select, textarea")]
        .filter((e) => e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 16).length);
      mess.profile[profil][t] = { band, ueber, felderUnter16: felder };
      const ok = band && band.h > 0 && /Kein Netz|offline/i.test(band.text);
      urteil(`B/${profil}/${t}/bandeau`, !!ok, ok ? `« ${band.text.slice(0, 50)} » y=${band.y} h=${band.h} pad-top ${band.padT}` : "aucun bandeau hors ligne visible");
      if (band) {
        urteil(`B/${profil}/${t}/bandeau-lisible`, band.kontrast >= 4.5 && parseFloat(band.schrift) >= 12 && band.ueberlauf <= 0 && band.rechts <= band.fensterB,
          `contraste ${band.kontrast}, police ${band.schrift}, débord ${band.ueberlauf}px, droite ${band.rechts}/${band.fensterB}`);
        if (t !== "1440") urteil(`B/${profil}/${t}/bandeau-encoche [= PR-off-f-02]`, band.position !== "sticky" || band.y > 0 || parseFloat(band.padT) > 7, `y=${band.y}, padding-top ${band.padT} (aucune réserve safe-area)`);
      }
      urteil(`B/${profil}/${t}/page`, ueber.ueber <= 0, `défilement horizontal ${ueber.ueber}px (${ueber.scrollB}/${ueber.fensterB})`);
      if (felder) console.log(`      (info ${profil}/${t} : ${felder} champ(s) < 16 px visibles = PR-tl-f-01, connu)`);
    }
    await page.setViewportSize(TAILLES[1440].viewport);
    // retour du réseau
    await horsLigne(c, api, false);
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    let weg = false;
    for (let i = 0; i < 20 && !weg; i++) { await warten(500); weg = !(await page.locator(".off-leiste").filter({ hasText: /Kein Netz/i }).count()); }
    urteil(`B/${profil}/reprise`, weg, weg ? "bandeau « Kein Netz » parti au retour du réseau" : "bandeau « Kein Netz » encore là 10 s après le retour du réseau");
    // C · démarrage à froid sans réseau
    await horsLigne(c, api, true);
    const kalt = await c.newPage();
    const t0 = Date.now();
    const r = await kalt.goto(APP, { waitUntil: "load", timeout: 20000 }).then(() => "ok", (e) => String(e.message).split("\n")[0]);
    let da = false;
    if (r === "ok") for (let i = 0; i < 12 && !da; i++) { await warten(500); da = await kalt.evaluate(() => !!document.querySelector("#root > *") && !document.getElementById("boot0")).catch(() => false); }
    urteil(`C/${profil}/froid`, da, `onglet neuf sans réseau : ${r === "ok" ? (da ? `app affichée en ${Date.now() - t0} ms` : "rien après 6 s : " + (await text(kalt)).slice(0, 80)) : r}`);
    mess.profile[profil].froid = { ok: da, ms: Date.now() - t0 };
    await c.close();
  }
  // ---------- D · mise à jour de version ----------
  if (NUR.includes("D")) {
    const api = { aus: false };
    const c = await kontext(browser, { APP, rest, taille: 390, api });
    const page = await c.newPage();
    await anmelden(page, APP, "mitarbeiter");
    await swBereit(page);
    const vor = await page.evaluate(() => new Promise((res) => { navigator.serviceWorker.addEventListener("message", (e) => e.data && e.data.sw && res(e.data.sw), { once: true }); navigator.serviceWorker.controller.postMessage("build?"); setTimeout(() => res(null), 3000); }));
    let neuGeladen = false;
    page.on("framenavigated", (f) => { if (f === page.mainFrame()) neuGeladen = true; });
    etat.swMarke = "offf" + Date.now().toString(36);
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r && r.update()));
    for (let i = 0; i < 40 && !neuGeladen; i++) await warten(500);
    await warten(1500);
    const pastille = await page.locator('[data-anker="pwa.aktualisiert"]').count();
    const nach = await page.evaluate(() => new Promise((res) => { const sw = navigator.serviceWorker.controller; if (!sw) return res(null); navigator.serviceWorker.addEventListener("message", (e) => e.data && e.data.sw && res(e.data.sw), { once: true }); sw.postMessage("build?"); setTimeout(() => res(null), 3000); })).catch(() => null);
    urteil("D/mise-a-jour", neuGeladen && nach === etat.swMarke, `SW ${vor} → ${nach} ; rechargement seul ${neuGeladen}`);
    urteil("D/pastille", pastille > 0, `pastille « App aktualisiert » ${pastille ? "vue" : "absente"} après le rechargement`);
    await c.close();
  }
  code = ende();
} catch (e) { console.error("BANK KAPUTT (lauf):", e.stack || e.message); code = 2; }
const j = process.argv.indexOf("--json");
if (j > 0) fs.writeFileSync(process.argv[j + 1], JSON.stringify({ le: new Date().toISOString(), ergebnis, mess }, null, 1));
await browser.close(); server.close();
process.exit(code);
