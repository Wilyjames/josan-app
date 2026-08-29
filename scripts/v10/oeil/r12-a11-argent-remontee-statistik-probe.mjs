// ============================================================
//  V10 · R12 — RUBRIQUE A11 (L'ARGENT) : KFZ-KOSTEN JE FAHRZEUG,
//  REMONTE-T-IL VRAIMENT AUX STATISTIQUES (frontière R19) ?
//
//  Dossier R12 (III, A11) : « KFZ-Kosten je Fahrzeug ... chaque cout a
//  sa ligne et remonte aux statistiques (frontiere R19) ». TEST 74
//  (K-0098) a deja pose et lu a l'ecran, cote Fuhrpark, une Reparatur
//  de 99,90 EUR sur P-R12-FLOTTE (sol PERSISTANT, jamais nettoye,
//  reutilise ici tel quel — aucune nouvelle ecriture Fuhrpark).
//
//  CE TICK MESURE LE COTE R19 (Statistiker/Kostenmodell), jamais
//  mesure jusqu'ici pour un cout Fuhrpark : lib/statistik/hooks.js#
//  kostenAusFuhrpark projette bien fp.kfzKosten dans useStatistik(),
//  mais StatistikBereich.jsx#KostenTab n'affiche que `st.verwaltungKosten`
//  dans sa section "REMONTÉES AUS DEN ABTEILUNGEN" — jamais
//  `st.fuhrparkKosten`. Hypothese de lecture (code, jamais touche) :
//  le cout Fuhrpark existe dans l'agregat (alleKosten, utilise par
//  Kosten-Zuordnung/Rentabilite/Defizit) mais N'A PAS SA PROPRE LIGNE
//  visible dans le Kostenmodell — ce tick le VERIFIE A L'ECRAN, pas
//  seulement au code.
//
//  Geste, role master (connexion directe, session profil maitre morte
//  ce jour — meme reparation que le probe R08-TEST22 adopte le meme
//  tick) : Statistik -> Kostenmodell (lire REMONTÉES), -> Kosten-
//  Zuordnung (lire VORSCHLÄGE + BEREITS ZUGEORDNET). Aucune ecriture.
//
//  Usage : node scripts/v10/oeil/r12-a11-argent-remontee-statistik-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });
async function texte(p) { return p.evaluate(() => document.body.innerText); }

async function klickTexte(p, txt, { tag = "button, a, [role=button], [role=tab], li, div[onclick], summary, label", genau = false } = {}) {
  return p.evaluate((txt, tag, genau) => {
    const els = [...document.querySelectorAll(tag)].filter((e) => {
      const t = (e.innerText || e.textContent || "").trim();
      return t && (genau ? t === txt : t.includes(txt));
    }).sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt, tag, genau);
}

async function stabil(p, { maxS = 30, minMs = 800 } = {}) {
  await warten(minMs);
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    const n = await p.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await warten(1000);
  }
  return calme >= 2;
}

const rapport = { am: new Date().toISOString(), erreurs_console: [] };
const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") rapport.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  let dedans = false;
  for (let i = 0; i < 30 && !dedans; i++) {
    await warten(1000);
    dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto") || !!document.querySelector(".side-nav"));
  }
  if (!dedans) throw new Error("connexion master : le menu ne s'est jamais rendu");

  // ---------- STATISTIK -> Kostenmodell (REMONTÉES AUS DEN ABTEILUNGEN) ----------
  const okGrp = await klickTexte(page, "STATISTIK", { genau: true });
  if (!okGrp) throw new Error("groupe de menu 'STATISTIK' introuvable pour master");
  await stabil(page, { maxS: 5 });
  const okKostenmodell = await klickTexte(page, "Kostenmodell");
  if (!okKostenmodell) throw new Error("sous-menu 'Kostenmodell' introuvable");
  await stabil(page);
  await bild(page, join(repo, "r12-a11-A-kostenmodell.jpeg"));
  const texteKostenmodell = await texte(page);
  rapport.kostenmodell = {
    remontees_section_presente: /REMONT.*ABTEILUNGEN/.test(texteKostenmodell),
    fuhrpark_visible_dans_remontees: /Kfz-Reparatur|P-R12-FLOTTE/.test(texteKostenmodell),
    extrait_remontees: (texteKostenmodell.split(/REMONT.*ABTEILUNGEN/)[1] || "").slice(0, 600),
  };

  // ---------- STATISTIK -> Kosten-Zuordnung (VORSCHLÄGE + BEREITS ZUGEORDNET) ----------
  const okZuordnung = await klickTexte(page, "Kosten-Zuordnung");
  if (!okZuordnung) throw new Error("sous-menu 'Kosten-Zuordnung' introuvable");
  await stabil(page);
  await bild(page, join(repo, "r12-a11-B-kosten-zuordnung.jpeg"));
  const texteZuordnung = await texte(page);
  const zMatch = texteZuordnung.match(/Kfz-Reparatur|P-R12-FLOTTE|99,90/);
  rapport.kostenZuordnung = {
    fuhrpark_visible: !!zMatch,
    extrait_autour_du_match: zMatch ? texteZuordnung.slice(Math.max(0, zMatch.index - 300), zMatch.index + 300) : null,
    extrait_titre_section: (texteZuordnung.match(/VORSCHLÄGE[\s\S]{0,120}/) || [null])[0],
  };

  // ---------- STATISTIK -> Rentabilität je Baustelle (temoin de non-perte totale) ----------
  const okRentab = await klickTexte(page, "Rentabilität je Baustelle");
  if (okRentab) {
    await stabil(page);
    await bild(page, join(repo, "r12-a11-C-rentabilitaet.jpeg"));
    rapport.rentabiliteAccessible = true;
  } else {
    rapport.rentabiliteAccessible = false;
  }

  rapport.verdict = rapport.kostenmodell.fuhrpark_visible_dans_remontees
    ? "VERT — le cout Fuhrpark (P-R12-FLOTTE, Kfz-Reparatur) EST visible ligne a ligne dans le Kostenmodell (REMONTÉES AUS DEN ABTEILUNGEN)."
    : (rapport.kostenZuordnung.fuhrpark_visible
        ? "ROUGE PARTIEL — le cout Fuhrpark n'a PAS de ligne dans le Kostenmodell (REMONTÉES AUS DEN ABTEILUNGEN, qui ne lit que verwaltungKosten — hooks.js l.123/141), mais IL EST visible dans Kosten-Zuordnung (qui lit alleKosten, hooks.js l.148/171)."
        : "ROUGE — le cout Fuhrpark n'apparait dans AUCUNE des deux vues itemisees jouees.");
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-A11-ARGENT-REMONTEE-STATISTIK-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
