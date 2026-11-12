// ============================================================
//  V10 · R12 — TEST 74, REJEU DE CLOTURE, LECTURE SEULE.
//
//  Motif : K-0098 est un RAPPORT VERT depose en `konstat` la veille de la
//  regle du 29.08 qui separe `bericht` et `konstat`. Avant de le clore, le
//  fait est REJOUE a l'ecran en production, pas relu au registre.
//
//  AUCUNE ECRITURE. K-0098 dit expressement que l'Unfall 250,00 EUR et la
//  Reparatur 99,90 EUR poses le 28.08 sur P-R12-FLOTTE RESTENT au registre
//  de production et NE DOIVENT PAS etre re-crees. Cette sonde les LIT donc
//  la ou ils sont, un jour et plusieurs deploiements plus tard :
//   1) Ereignisse   — la carte rot/Unfall, ses chips, le total "Kosten gesamt".
//   2) Kfz-Kosten   — la ligne du tableau, le total Gesamt, le recap nachArt.
//   3) Fahrten je Fahrzeug — l'etat vide correct sur P-R12-FLOTTE (0 fahrt),
//      PUIS le balayage de tous les vehicules periode "Alle" qui prouve le
//      mecanisme "source annoncee" sur des donnees reelles.
//
//  Piege de sonde herite de K-0098 (lecon_de_sonde) : innerText applique le
//  text-transform:uppercase du CSS -> l'en-tete se lit "QUELLE". La
//  comparaison est donc faite SANS CASSE ici, jamais contre "Quelle" exact.
//
//  Un compteur d'ecritures state:fuhrpark est arme quand meme : il doit
//  finir a ZERO. Une sonde de lecture qui ecrit est une sonde qui ment.
//
//  ------------------------------------------------------------
//  03.09.2026 — L'EN-TETE SE MET A JOUR, IL NE S'EFFACE PAS. Cette sonde est
//  nee le 29.08 « un jour apres K-0098 » : ce n'est plus vrai, plusieurs
//  deploiements ont passe (32 mesureurs et 45 reparateurs entre-temps, K-1452
//  a K-1524). L'ECART DE TEMPS NE SE GRAVE NULLE PART dans le code : la sonde
//  ne compare aucune date en dur, elle lit ce que l'ecran porte et cite les
//  chips lus. Ce que ce tick a corrige dans l'instrument :
//   · l'attente dupliquee `new Promise(setTimeout)` cede la place a `warten`
//     de scripts/v10/gemeinsam.mjs (un seul helper, un seul endroit) ;
//   · l'ecluse etait prise mais rendue APRES un `nav.close()` qui peut jeter :
//     elle est desormais rendue dans un `finally` imbrique, toujours ;
//   · le clic sur le segment « Alle » n'etait pas verifie — une periode « Tag »
//     lue pour « Alle » fabriquerait un vide qui n'existe pas ;
//   · l'absence de la section du vehicule cible etait comptee comme un « vide
//     correct » : elle est desormais un defaut, car FahrtenTab rend UNE section
//     par vehicule (proFz couvre fp.fahrzeuge entier) ;
//   · le verdict ne recite plus la date « 28.08.26 » de memoire : il rend le
//     chip de date REELLEMENT lu sur la carte.
//
//  Usage : node scripts/v10/oeil/r12-test74-rejeu-lecture-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

// L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire) manquait a CETTE sonde :
// elle est nee 19 minutes APRES la regle (banc src/__tests__/v10.ecluse-navigateur.test.js,
// commit ebaf1bdd 14:20 ; cette sonde ed3682d4 14:39), donc hors du gel des 70
// lanceurs anciens — le banc l'a nommee, et la suite entiere rougissait avec elle,
// ce qui bloquait la Porte de TOUS les Reviers. Le remede est celui que le banc
// enonce lui-meme : un lanceur neuf prend l'ecluse, ou il ne passe pas.
const MOI_CHROME = `r12-test74-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-FLOTTE";
const EREIGNIS_BESCHREIBUNG = "R12 TEST74 sonde";
const KOSTEN_BEZEICHNUNG = "R12 TEST74 sonde";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
      + ", et 20 min d'attente n'ont pas suffi. Rien n'est mesure plutot qu'une mesure fausse.");
  }
}
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), lectureSeule: true, fehler: null };
const ecritures = [];
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("request", (r) => {
    const m = r.method();
    if ((m === "PATCH" || m === "POST") && /rest\/v1\/app_state/.test(r.url())) {
      ecritures.push({ methode: m, url: r.url().slice(0, 160) });
    }
  });
  const console_ = [];
  page.on("console", (m) => { if (m.type() === "error") console_.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await warten(900);
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  await wartenAufMenue(page, 60);

  // ---------- 0) LE VEHICULE PERSISTANT EST-IL TOUJOURS LA ? ----------
  if (!await klickText(page, "Fahrzeugliste")) throw new Error("menu 'Fahrzeugliste' introuvable");
  await warten(1200);
  rapport.vehiculeExistant = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  if (!rapport.vehiculeExistant) throw new Error("P-R12-FLOTTE introuvable en production");

  // ---------- 1) EREIGNISSE, LU LA OU LE 28.08 L'A POSE ----------
  if (!await klickText(page, "Ereignisse")) throw new Error("menu 'Ereignisse' introuvable");
  await warten(1200);
  rapport.ereignis = await page.evaluate((besch, kz) => {
    const items = [...document.querySelectorAll(".kf-liste .kf-item")];
    const it = items.find((c) => (c.querySelector(".kf-item-g")?.innerText || "").includes(besch)
      || ((c.querySelector(".kf-item-t")?.innerText || "").includes(kz)
          && (c.querySelector(".kf-item-t")?.innerText || "").includes("Unfall")));
    if (!it) return null;
    return {
      classe: it.className.trim(),
      titre: (it.querySelector(".kf-item-t")?.innerText || "").trim(),
      grund: (it.querySelector(".kf-item-g")?.innerText || "").replace(/\s+/g, " ").trim(),
      chips: [...it.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim()),
    };
  }, EREIGNIS_BESCHREIBUNG, KENNZEICHEN);
  rapport.ereignisSumme = await page.evaluate(() => {
    const pill = document.querySelector(".conf-pill");
    return pill ? pill.innerText.replace(/\s+/g, " ").trim() : null;
  });
  await page.screenshot({ path: join(repo, "r12-test74-A-ereignis.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 2) KFZ-KOSTEN, LUS LA OU LE 28.08 LES A POSES ----------
  if (!await klickText(page, "Kfz-Kosten")) throw new Error("menu 'Kfz-Kosten' introuvable");
  await warten(1200);
  rapport.kostenLigne = await page.evaluate((bez) => {
    const l = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => r.innerText.includes(bez));
    return l ? l.innerText.replace(/\s+/g, " ").trim() : null;
  }, KOSTEN_BEZEICHNUNG);
  // Le total n'est PAS une constante du 28.08 : d'autres ticks ont pose des Kfz-Kosten
  // depuis (Gesamt lu 228,90 EUR au premier passage de ce tick contre 99,90 EUR le 28.08).
  // Ce qui doit tenir n'est donc pas un chiffre grave, mais l'ARITHMETIQUE : la somme des
  // lignes du tableau egale le Gesamt affiche, et la ligne du 28.08 y est comprise.
  rapport.kostenToutesLignes = await page.evaluate(() =>
    [...document.querySelectorAll("table.tbl tbody tr")].map((tr) => {
      const td = [...tr.querySelectorAll("td")].map((c) => c.innerText.replace(/\s+/g, " ").trim());
      const brut = (td.find((c) => /€/.test(c)) || "").replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
      return { zellen: td, betrag: Number.parseFloat(brut) };
    }));
  rapport.kostenGesamt = await page.evaluate(() => {
    const b = document.querySelector(".kf-lt-b.frei b");
    return b ? b.innerText.trim() : null;
  });
  rapport.kostenNachArtReparatur = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".kf-lt-b")]
      .find((x) => (x.querySelector(".lbl")?.innerText || "").toLowerCase().includes("reparatur"));
    return b ? (b.querySelector("b")?.innerText || "").trim() : null;
  });
  await page.screenshot({ path: join(repo, "r12-test74-B-kfzkosten.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 3) FAHRTEN JE FAHRZEUG ----------
  if (!await klickText(page, "Fahrten je Fahrzeug")) throw new Error("menu 'Fahrten je Fahrzeug' introuvable");
  await warten(1200);
  // 03.09 — le retour du clic n'etait pas regarde : sans le segment « Alle »,
  // la sonde lit la periode « Tag » en croyant lire « Alle » et conclut a un
  // vide qui n'existe pas. Un ecran non pose se dit, il ne se suppose pas.
  if (!await klickText(page, "Alle", { genau: true })) {
    throw new Error("segment de periode 'Alle' introuvable — la lecture porterait sur une autre periode");
  }
  await warten(1500);
  rapport.periodeLue = await page.evaluate(() => {
    const seg = document.querySelector(".seg2 button.on");
    const chip = document.querySelector("section.sec .kf-chip.grau");
    return { boutonActif: seg ? seg.innerText.trim() : null, zeitraumChip: chip ? chip.innerText.trim() : null };
  });

  rapport.fahrten = await page.evaluate((kz) => {
    const sections = [...document.querySelectorAll("section.sec")].slice(1); // 0 = recap global
    const lu = sections.map((s) => {
      const titre = (s.querySelector(".sec-t")?.innerText || "").replace(/\s+/g, " ").trim();
      const table = s.querySelector("table.tbl");
      // innerText applique text-transform:uppercase -> comparer SANS CASSE (lecon K-0098)
      const enTetes = table ? [...table.querySelectorAll("th")].map((th) => th.innerText.trim()) : [];
      const lignes = table
        ? [...table.querySelectorAll("tbody tr")].map((tr) =>
            [...tr.querySelectorAll("td")].map((td) => td.innerText.replace(/\s+/g, " ").trim()))
        : [];
      return {
        titre,
        quelleColonnePresente: enTetes.some((t) => t.toLowerCase() === "quelle"),
        enTetes, lignes: lignes.slice(0, 5),
        hint: s.querySelector(".hint")?.innerText.replace(/\s+/g, " ").trim() || null,
      };
    });
    const cible = lu.find((v) => v.titre.includes(kz)) || null;
    return {
      totalVehicules: lu.length,
      vehiculesAvecFahrten: lu.filter((v) => v.lignes.length > 0).length,
      sectionVehiculeCible: cible,
      preuveQuelle: lu.find((v) => v.quelleColonnePresente && v.lignes.length > 0) || null,
    };
  }, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test74-D-fahrten-scan-alle.jpeg"), type: "jpeg", quality: 80, fullPage: true });

  // ---------- 4) LE VERDICT ----------
  rapport.ecrituresAppState = ecritures.length;
  rapport.erreursConsole = console_.slice(0, 20);

  const e = rapport.ereignis;
  const ereignisOk = !!e && e.titre.includes("Unfall") && e.titre.includes(KENNZEICHEN)
    && /rot/.test(e.classe) && e.chips.some((c) => c.includes("250,00"));
  const nombre = (s) => Number.parseFloat(String(s || "").replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", "."));
  const sommeLignes = rapport.kostenToutesLignes.reduce((a, l) => a + (Number.isFinite(l.betrag) ? l.betrag : 0), 0);
  rapport.kostenSommeDesLignes = Math.round(sommeLignes * 100) / 100;
  rapport.kostenGesamtNombre = nombre(rapport.kostenGesamt);
  const kostenOk = !!rapport.kostenLigne && rapport.kostenLigne.includes("Reparatur")
    && rapport.kostenLigne.includes(KENNZEICHEN) && rapport.kostenLigne.includes("99,90")
    && Math.abs(rapport.kostenSommeDesLignes - rapport.kostenGesamtNombre) < 0.005
    && rapport.kostenGesamtNombre >= 99.9;
  const p = rapport.fahrten.preuveQuelle;
  const fahrtenOk = !!p && p.lignes.every((l) => l.some((c) => /Anfrage|Einsatzplan/i.test(c)));
  const cible = rapport.fahrten.sectionVehiculeCible;
  // 03.09 — `!cible` etait compte comme un vide CORRECT : la sonde rendait VERT
  // quand la section du vehicule avait disparu de l'ecran, c'est-a-dire au moment
  // meme ou il aurait fallu rougir. FahrtenTab rend UNE section par vehicule
  // (proFz part de fp.fahrzeuge entier) : l'absence est un defaut, pas un vide.
  const videCorrect = !!cible
    && (cible.lignes.length > 0 || /Keine Fahrten/i.test(cible.hint || cible.titre || ""));
  const sansEcriture = ecritures.length === 0;
  // Le chip de date est LU, il n'est pas recite de memoire (aucune date en dur).
  const chipDatum = (e && e.chips.find((c) => /^📅/.test(c))) || null;
  rapport.ereignisChipDatum = chipDatum;

  rapport.verdict = (ereignisOk && kostenOk && fahrtenOk && videCorrect && sansEcriture)
    ? `VERT — TEST 74 rejoue a l'ecran en LECTURE SEULE, plusieurs deploiements apres K-0098 : l'Unfall 250,00 EUR (carte rot, chip de date lu a l'ecran : ${chipDatum || "sans chip de date"}) et la Reparatur 99,90 EUR (ligne du tableau) sont TOUJOURS lus sur P-R12-FLOTTE ; le Gesamt affiche egale la somme des lignes lues (arithmetique verifiee, pas une constante gravee) ; la colonne 'Quelle' est presente et renseignee sur un vehicule reel de la production ; l'etat vide de P-R12-FLOTTE est correct ; ZERO ecriture app_state n'a ete emise. K-0098 etait un rapport vert : il peut etre clos.`
    : "ROUGE — voir ereignis / kostenLigne / fahrten / periodeLue / ecrituresAppState";
  rapport.details = { ereignisOk, kostenOk, fahrtenOk, videCorrect, sansEcriture };
} catch (err) {
  rapport.fehler = String(err && err.message || err);
} finally {
  // 03.09 — le sol se rend TOUJOURS : `nav.close()` peut jeter (Chrome deja
  // mort, contexte perdu), et l'ecluse restait alors tenue jusqu'au plafond,
  // affamant les cinq autres mesureurs. Le `gib` passe dans son propre finally.
  try { await nav.close(); } finally { gib("CHROME", MOI_CHROME); }
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST74-REJEU-LECTURE-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
