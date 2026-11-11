// ============================================================
//  PROFILS 1111 · off-f — SONDE À L'ÉCRAN des fautes PR-off-f-01 et PR-off-f-04
//  (citée par leurs bancs .rouge src/__tests__/profils-1111/off-f-0{1,4}-*.rouge.test.js).
//  PR-off-f-02 : scripts/profils-1111/off-f-passage.mjs (bandeau-encoche).
//  PR-off-f-03 : jouée DANS le scénario 04 (la garde des 12 s y parle d'elle-même) :
//        tap « Neu laden » hors ligne → VERT si aucun fichier du cache n'est effacé.
//
//   01 · écran de connexion (SW actif) → clic « Datenschutz » / « Impressum » /
//        « App installieren » (même onglet) → réseau coupé → onglet neuf « / ».
//        VERT si l'app (#root) s'affiche, pas la page légale.
//   04 · app ouverte ; une « version B » est déployée (sw.js et index.html
//        nomment un autre index-<B>.js) ; dès que le SW B a rangé sa coquille,
//        réseau coupé → onglet neuf « / ». VERT si l'app démarre (pas l'écran
//        « Die App startet nicht … »), et si tout fichier /assets/ nommé par
//        « /index.html » du cache est au cache.
//
//  node scripts/profils-1111/off-f-sonde.mjs [--neu-bauen] [--nur 01|04]   (TZ=UTC)
//  Code 0 = vert, 1 = rouge, 2 = banc cassé. Local seulement.
// ============================================================
import { bauen, servir, welt, navigateur, kontext, swBereit, horsLigne, text, warten, richter, kaputt } from "./off-f-banc.mjs";

const nur = process.argv.includes("--nur") ? process.argv[process.argv.indexOf("--nur") + 1] : null;
await bauen().catch((e) => kaputt("build", e));
const { server, APP, etat } = await servir();
const { rest } = await welt().catch((e) => kaputt("welt", e));
const browser = await navigateur();
const { urteil, ende } = richter();
let code = 2;
const appDa = async (p, ms = 6000) => { for (let i = 0; i < ms / 300; i++) { if (await p.evaluate(() => !!document.querySelector("#root > *") && !document.getElementById("boot0")).catch(() => false)) return true; await warten(300); } return false; };
try {
  if (!nur || nur === "01") for (const name of ["Datenschutz", "Impressum", "App installieren"]) {
    const api = { aus: false };
    const c = await kontext(browser, { APP, rest, taille: 390, api });
    const p = await c.newPage();
    await p.goto(APP, { waitUntil: "load" });
    await swBereit(p); await p.reload({ waitUntil: "load" }); await warten(2500);
    await p.waitForSelector("input[type=email]", { timeout: 60000 });
    await p.getByRole("link", { name, exact: true }).first().click();
    await p.waitForLoadState("load"); await warten(1500);
    await horsLigne(c, api, true);
    const q = await c.newPage();
    const r = await q.goto(APP, { waitUntil: "load", timeout: 20000 }).then(() => "ok", (e) => String(e.message).split("\n")[0]);
    const da = r === "ok" && await appDa(q);
    urteil(`PR-off-f-01/${name}`, da, da ? "« / » hors ligne rend l'app" : `« / » hors ligne rend : ${r === "ok" ? (await text(q)).slice(0, 70) : r}`);
    await c.close();
  }
  if (!nur || nur === "04") {
    const api = { aus: false };
    const c = await kontext(browser, { APP, rest, taille: 390, api });
    const p = await c.newPage();
    await p.goto(APP, { waitUntil: "load" });
    await swBereit(p); await p.reload({ waitUntil: "load" }); await warten(3000);
    const B = "BBoff" + Date.now().toString(36);
    etat.neu = B;
    await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r && r.update())).catch(() => {});
    let gerangt = false;
    for (let i = 0; i < 100 && !gerangt; i++) {
      gerangt = await p.evaluate(async (b) => { for (const n of await caches.keys()) { const r = await (await caches.open(n)).match("/index.html"); if (r && (await r.text()).includes("index-" + b + ".js")) return true; } return false; }, B).catch(() => false);
      if (!gerangt) await warten(100);
    }
    if (!gerangt) kaputt("04", "le SW de la version B n'a pas rangé sa coquille en 10 s");
    await horsLigne(c, api, true);
    const fehlt = await p.evaluate(async () => { const namen = []; let html = ""; for (const n of await caches.keys()) { const r = await (await caches.open(n)).match("/index.html"); if (r) html = await r.text(); }
      for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) if (!(await caches.match(m[1]))) namen.push(m[1]); return namen; }).catch(() => ["(page rechargée)"]);
    urteil("PR-off-f-04/cache", fehlt.length === 0, fehlt.length ? `« /index.html » du cache nomme ${fehlt.length} fichier(s) absent(s) : ${fehlt.slice(0, 3).join(", ")}` : "tout ce que nomme la coquille est au cache");
    const q = await c.newPage();
    const r = await q.goto(APP, { waitUntil: "load", timeout: 20000 }).then(() => "ok", (e) => String(e.message).split("\n")[0]);
    const da = r === "ok" && await appDa(q, 14000);
    urteil("PR-off-f-04/ecran", da, da ? "l'app rouverte hors ligne démarre" : `l'app rouverte hors ligne : ${r === "ok" ? (await text(q)).slice(0, 90) : r}`);
    // 03 · l'écran de la garde des 12 s propose « Neu laden » : hors ligne, il ne doit rien effacer.
    const knopf = q.locator('[data-anker="boot.wache"] button').first();
    if (!da && await knopf.count()) {
      const zahl = () => c.pages()[0].evaluate(async () => { let n = 0; for (const k of await caches.keys()) if (k.startsWith("josan-cockpit-")) n += (await (await caches.open(k)).keys()).length; return n; }).catch(() => -1);
      const vor = await zahl();
      await knopf.click(); await warten(3500);
      const nach = await zahl();
      const sw = await c.pages()[0].evaluate(() => navigator.serviceWorker.getRegistrations().then((rs) => rs.length)).catch(() => -1);
      urteil("PR-off-f-03/ecran", nach >= vor && sw > 0, `« Neu laden » de la garde, hors ligne : cache ${vor} → ${nach} fichiers, SW inscrits ${sw}`);
    } else console.log("(PR-off-f-03 : la garde n'a pas parlé, non jugé)");
    await c.close();
  }
  code = ende();
} catch (e) { console.error("BANK KAPUTT (lauf):", e.message); code = 2; }
await browser.close(); server.close();
process.exit(code);
