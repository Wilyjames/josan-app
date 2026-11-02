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
//  CE TICK MESURE LE COTE R19 (Statistiker/Kostenmodell) : src/modules/
//  statistik/hooks.js#kostenAusFuhrpark (l.50) projette fp.kfzKosten dans
//  useStatistik() (l.124 fuhrparkKosten, l.141/148 alleKosten, l.170/171
//  rendus).
//
//  ETAT MESURE LE 29.08 (raison de naissance de la sonde, garde) :
//  StatistikBereich.jsx#KostenTab n'affichait que `st.verwaltungKosten`
//  dans sa section "REMONTÉES AUS DEN ABTEILUNGEN" — jamais
//  `st.fuhrparkKosten` : le cout Fuhrpark vivait dans l'agregat
//  (alleKosten, lu par Kosten-Zuordnung/Rentabilite/Defizit) mais
//  N'AVAIT PAS SA PROPRE LIGNE visible dans le Kostenmodell.
//
//  ETAT DE CETTE NUIT (02-03.09.2026, K-0263 / n°413, repare par les 45
//  agents de reparation — AGENTEN-BILAN-2026-09-02.md) : la section LIT
//  MAINTENANT LES DEUX. Lu ce soir dans src (lecture seule) :
//    StatistikBereich.jsx l.895  titre « REMONTÉES … » ({verwaltungKosten
//                                .length + (fuhrparkKosten||[]).length})
//    StatistikBereich.jsx l.905  [...st.verwaltungKosten, ...(st.fuhrpark
//                                Kosten || [])].map(...)
//  La sonde CHANGE DONC DE ROLE : elle ne demontre plus un manque, elle
//  GARDE la reparation — VERT = la ligne Fuhrpark est la, ROUGE = n°413
//  est retombe. L'ancien etat n'est pas efface (il dit pourquoi la sonde
//  existe), il est date.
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
// 03.09.2026 (tick ADAPTATION oeil-78) : `warten` etait redefini ici alors
// qu'il vit dans gemeinsam.mjs (l.292) — un helper duplique derive tot ou
// tard de son original. Meme cause pour l'attente du menu : wartenAufMenue
// (gemeinsam l.363) attend un FAIT, pas une duree (n°387).
import { chromePfad, warten, wartenAufMenue } from "../gemeinsam.mjs";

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

const rapport = { am: new Date().toISOString(), erreurs_console: [], lectures_avalees: [] };

// 03.09.2026 (tick ADAPTATION oeil-78) : le `.catch(() => -1)` avalait sans
// bruit toute erreur d'evaluate (page detachee, navigation en vol) et la
// sonde continuait comme si l'ecran s'etait calme. L'erreur est desormais
// NOMMEE dans le rapport ; la boucle reste bornee par maxS.
async function stabil(p, { maxS = 30, minMs = 800 } = {}) {
  await warten(minMs);
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    let n = -1;
    try { n = await p.evaluate(() => document.body.innerText.length); }
    catch (e) { rapport.lectures_avalees.push(String((e && e.message) || e).slice(0, 200)); }
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await warten(1000);
  }
  return calme >= 2;
}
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
  const soumis = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!soumis) throw new Error("ecran de connexion : aucun 'form button[type=submit]' — l'ecran n'est pas celui attendu");

  // 03.09.2026 (tick ADAPTATION oeil-78) : le temoin d'entree lisait le mot
  // allemand « Mein Konto ». Or l'ecran de connexion et le cadre passent
  // leurs chaines par tt (SIX langues) : un profil non allemand rendait un
  // faux « le menu ne s'est jamais rendu ». On attend d'abord le fait
  // aveugle a la langue (le champ mot de passe a disparu), puis le menu
  // fini par wartenAufMenue (gemeinsam, n°387) — et si seul ce dernier
  // manque on le DIT sans confondre les deux causes.
  let dedans = false;
  for (let i = 0; i < 30 && !dedans; i++) {
    await warten(1000);
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("connexion master : le formulaire de connexion est toujours la");
  rapport.menueFertig = await wartenAufMenue(page, 60);
  if (!rapport.menueFertig) throw new Error("connexion master : le menu lateral ne s'est jamais fini de rendre");

  // ---------- STATISTIK -> Kostenmodell (REMONTÉES AUS DEN ABTEILUNGEN) ----------
  const okGrp = await klickTexte(page, "STATISTIK", { genau: true });
  if (!okGrp) throw new Error("groupe de menu 'STATISTIK' introuvable pour master");
  await stabil(page, { maxS: 5 });
  const okKostenmodell = await klickTexte(page, "Kostenmodell");
  if (!okKostenmodell) throw new Error("sous-menu 'Kostenmodell' introuvable");
  await stabil(page);
  await bild(page, join(repo, "r12-a11-A-kostenmodell.jpeg"));
  const texteKostenmodell = await texte(page);
  // 03.09.2026 (tick ADAPTATION oeil-78) : le temoin ne cherchait que
  // « Kfz-Reparatur » ou le Kennzeichen. Lu ce soir dans hooks.js l.56/58,
  // le libelle d'une remontee Fuhrpark est kostenPositionLabel(k) = la
  // bezeichnung SAISIE quand il y en a une, et seulement a defaut
  // « Fuhrpark · <Kennzeichen> » (kategorieFrei « Kfz-Reparatur » ne sort
  // que si la bezeichnung est vide). Un cout nomme a la main serait donc
  // passe pour absent. Le temoin porte maintenant les quatre visages
  // possibles du MEME cout de TEST 74 (99,90 EUR sur P-R12-FLOTTE).
  const TEMOIN_FUHRPARK = /Kfz-Reparatur|Fuhrpark ·|P-R12-FLOTTE|99,90/;
  rapport.kostenmodell = {
    remontees_section_presente: /REMONT.*ABTEILUNGEN/.test(texteKostenmodell),
    fuhrpark_visible_dans_remontees: TEMOIN_FUHRPARK.test(texteKostenmodell),
    // le titre porte le compte (StatistikBereich l.895) : verwaltung + fuhrpark
    compte_annonce_dans_le_titre: (texteKostenmodell.match(/REMONT[^\n(]*\((\d+)\)/) || [null, null])[1],
    extrait_remontees: (texteKostenmodell.split(/REMONT.*ABTEILUNGEN/)[1] || "").slice(0, 600),
  };

  // ---------- STATISTIK -> Kosten-Zuordnung (VORSCHLÄGE + BEREITS ZUGEORDNET) ----------
  const okZuordnung = await klickTexte(page, "Kosten-Zuordnung");
  if (!okZuordnung) throw new Error("sous-menu 'Kosten-Zuordnung' introuvable");
  await stabil(page);
  await bild(page, join(repo, "r12-a11-B-kosten-zuordnung.jpeg"));
  const texteZuordnung = await texte(page);
  const zMatch = texteZuordnung.match(TEMOIN_FUHRPARK);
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

  // 03.09.2026 (tick ADAPTATION oeil-78) : verdict retourne. Depuis n°413
  // (K-0263, repare le 02.09), la ligne Fuhrpark DOIT etre la : son absence
  // n'est plus un constat de manque, c'est une REGRESSION.
  rapport.verdict = rapport.kostenmodell.fuhrpark_visible_dans_remontees
    ? "VERT — n°413 (K-0263) tient a l'ecran : le cout Fuhrpark (P-R12-FLOTTE, 99,90 EUR) a SA LIGNE dans le Kostenmodell (REMONTÉES AUS DEN ABTEILUNGEN, StatistikBereich.jsx l.895/905)."
    : (rapport.kostenZuordnung.fuhrpark_visible
        ? "ROUGE — REGRESSION de n°413 (K-0263) : le cout Fuhrpark a disparu des REMONTÉES du Kostenmodell (la section relirait de nouveau le seul verwaltungKosten — hooks.js l.124/141), alors qu'il reste visible dans Kosten-Zuordnung (qui lit alleKosten, hooks.js l.148/171)."
        : "ROUGE — le cout Fuhrpark n'apparait dans AUCUNE des deux vues itemisees jouees : verifier d'abord que le sol de TEST 74 (Reparatur 99,90 EUR sur P-R12-FLOTTE) existe encore avant de conclure a une regression de n°413.");
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-A11-ARGENT-REMONTEE-STATISTIK-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
