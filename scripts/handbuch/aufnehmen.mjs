// ============================================================
//  Notices d'utilisation Josan Cockpit — prise des captures.
//    node scripts/handbuch/aufnehmen.mjs [dossier] [rôles,séparés,par,virgule]
//  Nécessite Chrome + `npm i -D puppeteer-core`, et le serveur de dev lancé
//  (JOSAN_URL, par défaut http://localhost:5173).
//
//  La démo locale (?dev=dispo + sessionStorage josan_demo=1) met storage.DEMO
//  à true : TOUT vit en mémoire, aucune écriture ne part vers Supabase.
//
//  Deux formats par vue :
//   · <rôle>__<vue>.webp      — le CONTENU seul (sans le menu navy), 1000 px
//   · <rôle>__<vue>__voll.webp — le contenu entier, quand l'écran est plus long
//  Plus une fenêtre complète par profil (<rôle>__fenster.webp) pour la section
//  « votre menu », seul endroit où la barre latérale est le sujet.
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DISPO_ALLOW, DROLE_LABEL } from "../../src/lib/roles.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const CHROMES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
];
const CHROME = process.env.CHROME_PATH || CHROMES.find((c) => existsSync(c));
const BASE = process.env.JOSAN_URL || "http://localhost:5173";
const OUT = process.argv[2] || resolve(ICI, "../../docs/handbuch/bilder");
const TEXTE = process.env.JOSAN_TEXTE || null;      // dépôt facultatif du texte visible
const NUR = process.argv[3] ? process.argv[3].split(",") : null;
// Langue de la prise de vue. Le francais est la langue des notices ; une autre
// langue produit un second jeu de cliches suffixe, pour que les deux editions
// d'une meme notice coexistent sans s'ecraser.
const LANG = process.env.JOSAN_LANG || "fr";
const SUF = LANG === "fr" ? "" : "__" + LANG;

mkdirSync(OUT, { recursive: true });
if (TEXTE) mkdirSync(TEXTE, { recursive: true });

// Miroir de NAVG (src/legacy/App.jsx) — groupe → [id, libellé]
const NAVG = [
  ["GESCHÄFTSFÜHRUNG", [["gfcockpit", "Zahlen-Cockpit"], ["berichte", "Berichte"]]],
  ["KOORDINATION", [["koord", "Koordination"], ["todosall", "Alle Aufgaben"], ["ziele", "Ziele"], ["ueberwachung", "Überwachung"]]],
  ["STEUERUNG", [["cockpit", "Cockpit"], ["monat", "Monat & Statistik"], ["finanzen", "Kosten & Erlöse"]]],
  ["STATISTIK", [["rentab", "Rentabilität je Baustelle"], ["statzuord", "Kosten-Zuordnung"], ["statkosten", "Kostenmodell"], ["defizit", "Defizit-Analyse"]]],
  ["PLANUNG", [["plan", "Wochenplan"], ["quartal", "Wochen-Übersicht"], ["bilanz", "Wochenbilanz"], ["postfach", "Baustellen-Postfach"], ["datencenter", "Datencenter"], ["fuel", "Kraftstoff"], ["material", "Material"], ["matverfolgung", "Material-QR"], ["ln", "Leistungsnachweise"], ["notation", "Notation & Stellungnahme"]]],
  ["KOMMUNIKATION", [["wa", "WhatsApp"], ["unbest", "Bestätigungen"], ["durchfuehrung", "Durchführung"], ["msgs", "Mitteilungen"], ["antr", "Anträge"], ["abwesenheiten", "Abwesenheiten"]]],
  ["MEINE AUFGABEN", [["todos", "Meine Aufgaben"]]],
  ["UNTERKUNFT & FAHRTEN", [["unterkunft", "Unterkunft"], ["fahrgemeinschaft", "Fahrgemeinschaft"]]],
  ["FUHRPARK", [["fzliste", "Fahrzeugliste"], ["fzzuord", "Auto ↔ Mitarbeiter"], ["fzprotokoll", "Übergabe-Protokolle"], ["fzpostfach", "Fahrzeugpostfach"], ["fzfuehrerschein", "Führerscheine"], ["fzadac", "ADAC"], ["fzwartung", "TÜV & Wartung"], ["fzereignis", "Ereignisse"], ["fzfahrten", "Fahrten je Fahrzeug"], ["fzversicherung", "Versicherung"], ["fzkosten", "Kfz-Kosten"]]],
  ["PERSONAL & KOSTEN", [["dokumente", "Dokumente & Befähigungen"], ["schulungen", "Schulungen"], ["urlaubverw", "Urlaub"], ["kosten", "Kosten"], ["psakleidung", "PSA & Kleidung"], ["medizinisch", "Medizin. Unterlagen"]]],
  ["VERWALTUNG", [["lohnauto", "Lohn (automatisch)"], ["lohn", "Lohnabrechnungen"], ["lohnmonat", "Lohn-Monat"], ["loehne", "Stundenlöhne"], ["speicher", "Speicher"], ["stamm", "Stammdaten"]]],
  ["PROJEKTMANAGEMENT", [["projekte", "Projekte & Nachträge"]]],
  ["PROTOKOLL", [["verlauf", "Verlauf (wer hat was getan)"]]],
  ["SYSTEM", [["diagnose", "System-Health"]]],
  ["TEAM", [["konto", "Mein Konto"], ["showroom", "Showroom"]]],
];

const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb"];

// La barre de démo et la salutation ne doivent pas apparaître dans un manuel.
const SHOT_CSS = `
body.shot .demo-bar{display:none!important}
body.shot .demoact .mainbar,body.shot.demoact .mainbar{top:0!important}
body.shot .wtoast{display:none!important}
`;

const H_HERO = 1000;      // hauteur du cliché d'en-tête
const H_MAX = 4600;       // garde-fou pour les écrans très longs
const hashes = new Map();
const manifest = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Chaque vue garde SON fichier : la deduplication par empreinte faisait
// pointer « einsatzleiter__notation » vers le cliche d'un autre profil, et
// le nom attendu par le manuel n'existait plus. Le gain de place ne valait
// pas une image cassee.
// Windows verrouille brievement un fichier qui vient d'etre ecrit (indexation,
// antivirus) et parfois durablement s'il est ouvert ailleurs. Sans ces essais,
// une seule image inaccessible interrompait toute la campagne.
export const nonEcrites = [];
function ecrire(nom, buf) {
  const f = nom + SUF + ".webp";
  for (let essai = 0; essai < 5; essai++) {
    try {
      writeFileSync(resolve(OUT, f), buf);
      hashes.set(createHash("sha1").update(buf).digest("hex"), f);
      return f;
    } catch (e) {
      if (essai === 4) { nonEcrites.push(f); console.log("  !  " + f + " — " + e.code); return f; }
      const fin = Date.now() + 400 * (essai + 1);
      while (Date.now() < fin) { /* attente courte, sans dependance */ }
    }
  }
  return f;
}

/** Zone à photographier : le contenu seul (.main) si la barre latérale existe. */
async function zone(page) {
  return page.evaluate(() => {
    const m = document.querySelector(".main");
    const s = document.querySelector(".side");
    const h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    if (m && s) { const b = m.getBoundingClientRect(); return { x: Math.round(b.x), w: Math.round(b.width), h }; }
    return { x: 0, w: window.innerWidth, h };
  });
}

async function shot(page, nom, { x, w, h }) {
  await page.evaluate(() => document.body.classList.add("shot"));
  await sleep(140);
  const clip = { x, y: 0, width: w, height: Math.min(h, H_MAX) };
  const buf = await page.screenshot({
    clip, captureBeyondViewport: clip.height > H_HERO, type: "webp", quality: 82,
  });
  await page.evaluate(() => document.body.classList.remove("shot"));
  return ecrire(nom, buf);
}

// Bascule l'interface dans une langue via le selecteur de l'application.
// Le choix de profil se fait sur les libelles allemands du selecteur : on
// revient donc en allemand le temps de choisir, puis on repasse en francais
// pour la prise de vue.
async function setLangue(page, code) {
  await page.evaluate((l) => {
    for (const s of document.querySelectorAll("select.lang-sel")) {
      if (s.value === l) continue;
      const proto = Object.getPrototypeOf(s);
      const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
      if (setter) setter.call(s, l); else s.value = l;
      s.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, code);
  await sleep(700);
}

async function main() {
  if (!CHROME) { console.error("Chrome introuvable — renseignez CHROME_PATH."); process.exit(1); }
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: ["--hide-scrollbars", "--font-render-hinting=none"],
    defaultViewport: { width: 1600, height: 1000, deviceScaleFactor: 1.5 },
  });
  const page = await browser.newPage();
  page.on("dialog", (d) => d.dismiss().catch(() => {}));

  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.evaluate(() => sessionStorage.setItem("josan_demo", "1"));
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "networkidle2", timeout: 60000 });
  await page.waitForSelector(".side-nav", { timeout: 30000 });
  await page.waitForSelector(".drp-btn", { timeout: 30000 });
  await page.addStyleTag({ content: SHOT_CSS });
  await sleep(2500);

  for (const role of (NUR || ROLLEN)) {
    const label = DROLE_LABEL[role];
    await setLangue(page, "de");
    await page.evaluate(() => document.querySelector(".drp-btn")?.click());
    await sleep(300);
    const ok = await page.evaluate((l) => {
      const b = [...document.querySelectorAll(".drp-item")].find((x) => x.textContent.trim().endsWith(l));
      if (!b) return false; b.click(); return true;
    }, label);
    if (!ok) { console.log("✗ profil introuvable:", role, label); continue; }
    await sleep(1500);
    await setLangue(page, LANG);
    await page.addStyleTag({ content: SHOT_CSS }).catch(() => {});

    const allow = DISPO_ALLOW[role] || [];
    const NAV = NAVG.map(([g, its]) => [g, its.filter((i) => allow.includes(i[0]))]).filter((g) => g[1].length);
    console.log(`\n=== ${role} (${label}) — ${NAV.reduce((s, g) => s + g[1].length, 0)} vues`);

    // la fenêtre entière, une fois par profil : c'est la seule image où le menu est le sujet
    await shot(page, `${role}__fenster`, { x: 0, w: 1600, h: H_HERO });

    for (let gi = 0; gi < NAV.length; gi++) {
      const [grp, items] = NAV[gi];
      await page.evaluate((i) => {
        const g = [...document.querySelectorAll(".side-grp:not(.mvs-grp)")][i];
        if (g && !g.classList.contains("gopen")) g.querySelector(".side-grp-h")?.click();
      }, gi);
      await sleep(350);

      for (let ii = 0; ii < items.length; ii++) {
        const [id, lbl] = items[ii];
        const clicked = await page.evaluate((i, j) => {
          const g = [...document.querySelectorAll(".side-grp:not(.mvs-grp)")][i];
          const b = g && [...g.querySelectorAll(".side-grp-items button")][j];
          if (!b) return null; b.click(); return b.innerText.trim();
        }, gi, ii);
        if (clicked === null) { console.log("  ✗", grp, lbl); continue; }
        await sleep(1400);

        const z = await zone(page);
        const nom = `${role}__${id}`;
        const bild = await shot(page, nom, { x: z.x, w: z.w, h: H_HERO });
        const voll = z.h > H_HERO + 150 ? await shot(page, nom + "__voll", z) : null;
        if (TEXTE) {
          const txt = await page.evaluate(() => (document.querySelector(".main") || document.body).innerText.slice(0, 24000));
          writeFileSync(resolve(TEXTE, `${role}__${id}.txt`), `# ${role} · ${id} · ${lbl}\n\n${txt}`, "utf8");
        }
        manifest.push({ role, gruppe: grp, id, label: lbl, bild, voll, hoehe: z.h });
        console.log(`  · ${id.padEnd(18)} ${String(z.h).padStart(5)}px  ${bild}${voll ? " +voll" : ""}`);
      }
    }
  }

  // ---------- Mitarbeiter (le même compte porte une Schicht Sakra 150 SA) ----------
  if (!NUR || NUR.includes("ma")) {
    // 02.10.2026 · Wortlaut 350 — les cinq noms de la démonstration sont
    // devenus inventés (`scripts/demo/namen-ersetzen.mjs`). Ce script vise la
    // DÉMO (`?dev=dispo`) et non le sol de staging : l'ancien nom n'y existe
    // plus. C'est la MÊME personne, renommée.
    const personne = "Dorian Hellmann";
    await setLangue(page, "de");
    await page.evaluate(() => document.querySelector(".drp-btn")?.click());
    await sleep(300);
    const ok = await page.evaluate((n) => {
      const b = [...document.querySelectorAll(".drp-item")].find((x) => x.textContent.trim().endsWith(n));
      if (!b) return false; b.click(); return true;
    }, personne);
    // 02.10.2026 — UN CHAPITRE QUI DISPARAIT EN SILENCE. Sans personne
    // trouvée, ce `if` sautait tout le chapitre Mitarbeiter : le manuel
    // sortait sans ses planches et le script finissait en vert. C'est
    // exactement ce qui serait arrivé au renommage du jour. Il le DIT
    // maintenant, et le code de sortie le porte.
    if (!ok) {
      console.error(`ROUGE : profil introuvable dans la démonstration : « ${personne} ».`
        + " Le chapitre Mitarbeiter n'a PAS été capturé."
        + " (Les noms de la démonstration changent par scripts/demo/namen-ersetzen.mjs.)");
      process.exitCode = 1;
    }
    if (ok) {
      await sleep(1800);
      // la vue Mitarbeiter suit la langue du collaborateur, pas celle de ui :
      // on repasse donc explicitement en francais avant les six onglets.
      await setLangue(page, LANG);
      await page.addStyleTag({ content: SHOT_CSS }).catch(() => {});
      const onglets = ["plan", "stunden", "chat", "material", "antr", "profil"];
      console.log(`\n=== ma (${personne}) — ${onglets.length} onglets`);
      for (let i = 0; i < onglets.length; i++) {
        await page.evaluate((j) => document.querySelectorAll(".tabbar button")[j]?.click(), i);
        await sleep(1500);
        const z = await zone(page);
        const nom = `ma__${onglets[i]}`;
        const bild = await shot(page, nom, { x: 0, w: 1600, h: H_HERO });
        const voll = z.h > H_HERO + 150 ? await shot(page, nom + "__voll", { x: 0, w: 1600, h: z.h }) : null;
        if (TEXTE) {
          const txt = await page.evaluate(() => (document.querySelector(".macontent") || document.body).innerText.slice(0, 24000));
          writeFileSync(resolve(TEXTE, `${nom}.txt`), `# ma · ${onglets[i]} · ${personne}\n\n${txt}`, "utf8");
        }
        manifest.push({ role: "ma", gruppe: "MITARBEITER", id: onglets[i], label: onglets[i], bild, voll, hoehe: z.h });
        console.log(`  · ${onglets[i].padEnd(18)} ${String(z.h).padStart(5)}px  ${bild}${voll ? " +voll" : ""}`);
      }
    }
  }

  // ---------- Écran de connexion ----------
  if (!NUR || NUR.includes("login")) {
    const p2 = await browser.newPage();
    await p2.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1.5 });
    // L'ecran de connexion garde sa propre langue : elle est lue au premier
    // rendu, il faut donc la poser AVANT de charger la page.
    await p2.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
    await p2.evaluate((l) => localStorage.setItem("josan_login_lang", l), LANG).catch(() => {});
    await p2.goto(BASE + "/", { waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
    await sleep(3000);
    writeFileSync(resolve(OUT, "login" + SUF + ".webp"), await p2.screenshot({ type: "webp", quality: 82 }));
    await p2.setViewport({ width: 430, height: 900, deviceScaleFactor: 2.5 });
    await sleep(1500);
    writeFileSync(resolve(OUT, "login-handy" + SUF + ".webp"), await p2.screenshot({ type: "webp", quality: 82 }));
    await p2.close();
    console.log("\n=== login · login.webp + login-handy.webp");
  }

  writeFileSync(resolve(OUT, "../manifest.json"), JSON.stringify(manifest, null, 1), "utf8");
  await browser.close();
  console.log(`\n✓ ${manifest.length} vues · ${hashes.size} images uniques`);
  if (nonEcrites.length) {
    console.log(`  ${nonEcrites.length} image(s) non ecrite(s), fichier verrouille : ${nonEcrites.join(", ")}`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
