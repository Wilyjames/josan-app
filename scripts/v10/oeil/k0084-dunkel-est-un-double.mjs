// K-0084 · sonde jetable : la cellule "dunkel" de l'Oeil est-elle une MESURE
// ou un DOUBLE de sa jumelle "hell" ? On mesure sur les deux sols :
//   (a) le sol de l'Oeil  : vite preview local, exactement son harnais ;
//   (b) le sol du contrat : josan-cockpit.de, l'Anmeldung publique.
// Trois lectures par sol, a la largeur de K-0084 (tablette 768x1024) :
//   1. prefers-color-scheme: light   -> data-theme, fonds, empreinte
//   2. prefers-color-scheme: dark    -> idem
//   3. data-theme force a "dark"     -> les regles sombres existent-elles ?
import { createHash } from "node:crypto";
import { existsSync, writeFileSync, readFileSync } from "node:fs";
import puppeteer from "puppeteer-core";

const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((p) => existsSync(p));

const LIRE = () => {
  const g = (sel) => {
    const e = document.querySelector(sel);
    if (!e) return null;
    const s = getComputedStyle(e);
    return { fond: s.backgroundColor, image: s.backgroundImage.slice(0, 60), couleur: s.color };
  };
  return {
    dataTheme: document.documentElement.dataset.theme ?? null,
    mediaDark: matchMedia("(prefers-color-scheme: dark)").matches,
    lgForm: g(".lg-form"),
    lgCard: g(".lg-card"),
    corps: getComputedStyle(document.body).backgroundColor,
  };
};

async function figer(page) {
  await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" });
  await page.evaluate(async () => {
    await Promise.all([...document.querySelectorAll("video")].map((v) => new Promise((res) => {
      try { v.pause(); v.addEventListener("seeked", () => res(), { once: true }); v.currentTime = 0; setTimeout(res, 1500); }
      catch { res(); }
    })));
  });
  await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
  await new Promise((r) => setTimeout(r, 700));
}

async function surSol(nav, base, nom, sortie) {
  const res = { sol: nom, base };
  for (const [cle, dark] of [["hell", false], ["dunkel", true]]) {
    const page = await nav.newPage();
    await page.setRequestInterception(true);
    page.on("request", (rq) => {
      const u = rq.url();
      if (u.includes("fonts.googleapis.com") || u.includes("fonts.gstatic.com")) rq.abort();
      else rq.continue();
    });
    await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
    await page.setViewport({ width: 768, height: 1024, deviceScaleFactor: 1 });
    await page.goto(base + "/", { waitUntil: "networkidle2", timeout: 45000 });
    await figer(page);
    res[cle] = await page.evaluate(LIRE);
    const png = `${sortie}-${cle}.png`;
    await page.screenshot({ path: png, fullPage: false });
    res[cle].empreinte = createHash("sha256").update(readFileSync(png)).digest("hex").slice(0, 16);
    await page.screenshot({ path: `${sortie}-${cle}.jpeg`, type: "jpeg", quality: 72 });
    // 3e lecture : on FORCE l'attribut que l'app pose apres connexion.
    if (dark) {
      await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
      await new Promise((r) => setTimeout(r, 400));
      res.force = await page.evaluate(LIRE);
      const pf = `${sortie}-force.png`;
      await page.screenshot({ path: pf, fullPage: false });
      res.force.empreinte = createHash("sha256").update(readFileSync(pf)).digest("hex").slice(0, 16);
      await page.screenshot({ path: `${sortie}-force.jpeg`, type: "jpeg", quality: 72 });
    }
    await page.close();
  }
  res.hell_egal_dunkel = res.hell.empreinte === res.dunkel.empreinte;
  res.force_change_le_rendu = res.force ? res.force.empreinte !== res.dunkel.empreinte : null;
  return res;
}

const nav = await puppeteer.launch({
  executablePath: CHROME, headless: "new",
  args: ["--no-first-run", "--disable-extensions", "--hide-scrollbars", "--disable-gpu",
    "--force-color-profile=srgb", "--force-device-scale-factor=1", "--disable-lcd-text", "--font-render-hinting=none"],
});
const rapport = { joue_le: new Date().toISOString(), sols: [] };
rapport.sols.push(await surSol(nav, "http://localhost:4173", "oeil-local", "scripts/v10/tmp/k0084-local"));
rapport.sols.push(await surSol(nav, "https://josan-cockpit.de", "production", "scripts/v10/tmp/k0084-prod"));
await nav.close();
writeFileSync("docs/AUTOPILOT/V10/K0084-DUNKEL-DOUBLE-PROBE.json", JSON.stringify(rapport, null, 2));
console.log(JSON.stringify(rapport, null, 2));
