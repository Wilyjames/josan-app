// ============================================================
//  V10 · R08 — TEST 14 : LE CLASSEMENT PAR QUALIFICATION, JOUE A L'ECRAN
//  (Wortlaut 30, RESERVE l.267 du dossier R08 : « le volet CLASSEMENT
//  de l'entree 30 n'a rien a departager avec le terrain actuel »).
//
//  CONDITION DE SORTIE ECRITE PAR LA RESERVE : semer une ligne Funktion
//  (ex. « 150 SA ») sur un jour actif de P-R08-BAUSTELLE ET une
//  qualification Sakra sur UN SEUL des six P-R01-*, puis rouvrir
//  l'Assistent — le qualifie doit sortir en tete, les cinq autres
//  doivent reculer SANS disparaitre (SCHEIN_GEWICHT = -400, jamais une
//  exclusion dure).
//
//  GESTE : role master (Stammdaten + Wochenplan dans la meme session).
//  1) Stammdaten -> Nachweise & Zertifikate : quali "Sakra-Schein" sur
//     P-R01-VOLLZEIT (maId w3a8s42, connu du prealable R07).
//  2) Wochenplan -> P-R08-BAUSTELLE -> Kasten "Samstag" -> + Mitarbeiter
//     -> Funktion "150 SA" sur la ligne neuve (aucun nom pose).
//  3) Assistent : releve brut du panneau .frei-list (comme
//     r08-test14-assistent-probe.mjs), puis lecture du message
//     "X ohne Schein ausgeblendet" / presence ou non des cinq autres.
//  4) Nettoyage : ligne Funktion retiree, quali retiree, sol relu.
//
//  ADAPTATION 03.09.2026 (tick oeil-57). Cinq defauts de l'INSTRUMENT, dont
//  un qui ecrivait en production sur une ligne qui n'etait pas la sienne :
//
//   ① Q25 (tranchee par le propriétaire le 02.09.2026) CASSE L'ETAPE 2. « + Mitarbeiter »
//     pose desormais une cellule ENTIEREMENT vide (App.jsx l.3198 :
//     `row.perDay[d]=leereZelle()` — plus de `FUNKTIONEN[0]`, plus de
//     « 100 SI »), et la table du jour ne rend une ligne QUE si elle porte
//     deja un nom ou une fonction (l.3944 : `const has=clean(pd.gemeldet)||
//     clean(pd.abgerechnet)||clean(pd.funktion); if(!has) return null`).
//     La ligne neuve n'a donc AUCUN `select.k2-in.cell` a l'ecran. Or la
//     sonde prenait `sels[sels.length-1]` — « la derniere de la table » —
//     et posait « 150 SA » dessus : c'est-a-dire sur la DERNIERE LIGNE REELLE
//     du Kasten (P-R01-VOLLZEIT y est eingeplant en fixture permanente,
//     K-0089), puis son nettoyage cliquait `edp-del` sur cette meme derniere
//     ligne — il DETRUISAIT la fixture. Deux fautes en une : une mesure qui
//     ne mesure pas ce qu'elle croit, et une ecriture destructrice.
//     Desormais : on compte les selects AVANT et APRES le clic ; si le compte
//     n'a pas augmente, la sonde NOMME le fait (`zeile_nicht_gerendert`) et
//     n'ecrit RIEN. Ce qu'elle ne peut pas mesurer, elle le dit.
//   ② Le nettoyage vivait dans le `try` : toute panne de l'etape 3 laissait
//     la quali posee et la ligne semee en production. Il est passe dans un
//     `finally`, et il ne retire QUE ce que ce tick a pose.
//   ③ La semaine se choisit avant de lire (voir `wocheMitBaustelleSuchen`).
//   ④ `menueBereit` (n°387) au lieu d'une boucle a la main aveugle a
//     « Profil wählen » ; helpers `warten`/`klickTexte` retires au profit de
//     gemeinsam.mjs, qui les porte deja.
//   ⑤ Ecluse du navigateur (29.08) et images en chemin ABSOLU (K-0997).
//
//  Le mot « ausgeblendet » n'existe PLUS dans l'app (n°409 l'a remplace par
//  « nachgereiht », App.jsx l.3875-3880) : on continue de le chercher, non
//  pour l'attendre, mais pour prouver qu'il a bien quitte l'ecran.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { chromePfad, warten, klickText, menueBereit } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// L'ECLUSE DU NAVIGATEUR (29.08) : un seul Chrome vit a la fois.
const MOI_CHROME = `r08-t14-classement-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

// K-0997 : un chemin d'ecriture se donne TOUJOURS en ABSOLU.
const BILDER = join(homedir(), "JosanV10", "bilder", "r08-t14-classement");
mkdirSync(BILDER, { recursive: true });

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";
const QUALI_NOM = "Sakra-Schein (R08 probe)";
const CANDIDAT_NOM = "P-R01-TEILZEIT80"; // P-R01-VOLLZEIT est deja EINGEPLANT en fixture permanente sur ce Kasten (K-0089) — jamais "libre", donc jamais classable

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const bild = (p, datei) => p.screenshot({ path: join(BILDER, datei), type: "jpeg", quality: 80 });
async function texte(p) { return p.evaluate(() => document.body.innerText); }

// 03.09.2026 — meme geste que dans r08-test14-assistent-probe.mjs : la
// mosaique ne rend QUE la semaine choisie, et l'app atterrit sur celle du
// JOUR (App.jsx l.555). Cherche la Baustelle en reculant dans la barre des
// semaines, et rend les semaines VISITEES pour qu'un echec dise ou il a
// cherche. (A factoriser dans un `plan-woche-suchen.mjs` partage — comme
// `schirm/lohn-monat-suchen.mjs` l'a fait pour la barre des mois du Lohn —
// des que quelqu'un possedera ce fichier-la.)
async function wocheMitBaustelleSuchen(page, nom, { max = 20 } = {}) {
  const lage = () => page.evaluate((n) => {
    const cartes = [...document.querySelectorAll(".wm-card")];
    const kw = (document.body.innerText.match(/KW\s*\d+[^\n]*/) || [])[0] || null;
    return { kw, trouve: cartes.some((c) => (c.innerText || "").includes(n)), cartes: cartes.length };
  }, nom);
  const zurueck = () => page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "‹");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  let e = await lage();
  const visites = [e.kw];
  for (let i = 0; i < max && !e.trouve; i++) {
    if (!(await zurueck())) break;
    await warten(700);
    e = await lage();
    visites.push(e.kw);
  }
  return { trouve: e.trouve, semaine: e.kw, cartes: e.cartes, visites };
}

const pw = geheimnis();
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
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { avant: null, apres: null, nettoye: false, erreurs_console: [] };

// CE QUE CE TICK A POSE — lu par le `finally`, qui ne retire que cela. Une
// sonde qui nettoie « la derniere ligne » nettoie la ligne de quelqu'un
// d'autre le jour ou la sienne n'a pas ete creee (c'est ce qui est arrive,
// voir ① de l'en-tete).
const pose = { quali: false, funktionZeileIndex: null };
let page = null;

try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  // n°387 — `menueBereit` attend un FAIT et traverse « Profil wählen ».
  if (!(await menueBereit(page, 45))) throw new Error("connexion master : le menu ne s'est jamais rendu");

  // ---------- 1) Stammdaten : poser la qualification ----------
  await klickText(page, "VERWALTUNG");
  await klickText(page, "Stammdaten", { genau: false });
  await warten(1200);
  const surStamm = await texte(page);
  if (!/NACHWEISE|Stammdaten/i.test(surStamm)) throw new Error("l'ecran Stammdaten ne s'est pas rendu");

  const dejaPosee = await page.evaluate((nom) => document.body.innerText.includes(nom), QUALI_NOM);
  if (!dejaPosee) {
    const zertOk = await page.evaluate((candidat, qualiNom) => {
      const hdr = [...document.querySelectorAll("*")].find((e) => (e.textContent || "").trim() === "NACHWEISE & ZERTIFIKATE JE MITARBEITER");
      const sec = hdr ? hdr.closest("section.sec") : null;
      if (!sec) return "section introuvable";
      const sel = sec.querySelector("select.inp");
      if (!sel) return "select maId introuvable";
      const opt = [...sel.options].find((o) => o.textContent.includes(candidat));
      if (!opt) return "candidat absent du select";
      sel.value = opt.value;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      const inp = sec.querySelector("input.inp[placeholder]");
      if (!inp) return "champ Bezeichnung introuvable";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, qualiNom);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return "ok";
    }, CANDIDAT_NOM, QUALI_NOM);
    if (zertOk !== "ok") throw new Error("pose de la qualification : " + zertOk);
    await warten(300);
    await bild(page, "r08-t14c-a-quali-formulaire.jpeg");
    const clic = await klickText(page, "Speichern", { tag: "button" });
    if (!clic) throw new Error("bouton Speichern introuvable pour la qualification");
    await warten(1000);
  }
  const qualiVisible = await page.evaluate((nom) => document.body.innerText.includes(nom), QUALI_NOM);
  constats.quali_posee = qualiVisible;
  // Le `finally` ne retire la quali QUE si elle est a l'ecran a cet instant :
  // sinon il irait effacer celle d'un tick anterieur qui a rate son nettoyage.
  pose.quali = qualiVisible;
  await bild(page, "r08-t14c-b-quali-posee.jpeg");

  // ---------- 2) Wochenplan : poser la Funktion sur une ligne neuve ----------
  await klickText(page, "PLANUNG");
  await klickText(page, "Wochenplan", { genau: false });
  await warten(1200);

  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_TEST);
  if (!okSearch) throw new Error("champ de recherche introuvable");
  await warten(1200);

  const semaine = await wocheMitBaustelleSuchen(page, NOM_TEST);
  constats.semaine = semaine;
  if (!semaine.trouve) {
    throw new Error(`P-R08-BAUSTELLE absente des semaines regardees (${semaine.visites.join(" -> ")})`
      + " — rien n'est pose, rien n'est conclu.");
  }

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1000);

  // Avant : etat de l'Assistent SANS la Funktion posee (temoin).
  const clic0 = await klickText(page, "Assistent", { tag: "button" });
  if (!clic0) throw new Error("clic Assistent (avant) a echoue");
  await warten(1000);
  const releveAvant = await page.evaluate(() => {
    const panneau = document.querySelector(".frei-list");
    if (!panneau) return null;
    // n409 (29.08) : le temoin AVANT compte ses pastilles lui aussi. K-0190
    // avait mesure 16 pastilles avant la Funktion et 12 apres — c'est CE
    // differentiel qui prouvait le masquage, et c'est lui qu'il faut pouvoir
    // remesurer apres correctif. Un temoin qui ne rend qu'un texte tronque a
    // 1500 caracteres ne peut pas etre compare a un releve qui compte.
    const pills = [...panneau.querySelectorAll(".team-pill")];
    return { texte: panneau.innerText.slice(0, 1500),
      total_pills: pills.length,
      pills: pills.map((e) => (e.innerText || "").replace(/\n/g, " | ").trim()) };
  });
  constats.avant = releveAvant;
  await bild(page, "r08-t14c-c-assistent-avant-funktion.jpeg");
  // refermer
  await klickText(page, "Assistent", { tag: "button" });
  await warten(500);

  // ============================================================
  //  ① Q25 — COMPTER AVANT, COMPTER APRES, ET N'ECRIRE QUE SUR SA LIGNE.
  //
  //  Depuis le 02.09.2026 « + Mitarbeiter » pose une cellule vide, et la
  //  table du jour ne rend pas une ligne vide (App.jsx l.3944). Le compte des
  //  lignes est donc le SEUL temoin honnete de « ma ligne existe » : s'il ne
  //  bouge pas, il n'y a pas de ligne a moi, et prendre « la derniere » c'est
  //  prendre celle d'un autre. On mesure d'abord, on ecrit ensuite.
  // ============================================================
  const zeilenZaehlen = () => page.evaluate(() =>
    [...document.querySelectorAll("table.k2-team tbody tr")].length);
  const zeilenVorher = await zeilenZaehlen();

  const ajoute = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button.btn-addp")].find((b) => (b.innerText || "").includes("Mitarbeiter"));
    if (!btn) return "bouton + Mitarbeiter introuvable";
    btn.click(); return "ok";
  });
  if (ajoute !== "ok") throw new Error(ajoute);
  await warten(800);
  const zeilenNachher = await zeilenZaehlen();

  constats.q25_zeile = { zeilen_vorher: zeilenVorher, zeilen_nachher: zeilenNachher,
    zeile_gerendert: zeilenNachher > zeilenVorher };

  if (zeilenNachher <= zeilenVorher) {
    // CE QUE LA SONDE NE PEUT PAS FAIRE, ELLE LE DIT — elle n'ecrit pas a
    // cote. C'est un fait sur l'APPLICATION (une ligne neuve sans fonction ni
    // nom reste invisible), pas un defaut de l'instrument : il part au
    // rapport, et le volet CLASSEMENT reste ouvert dans la RESERVE.
    constats.q25_zeile.motif = "« + Mitarbeiter » n'a rendu AUCUNE ligne neuve"
      + " (Q25 : cellule vide, et App.jsx l.3944 ne rend une ligne que si elle porte"
      + " un nom ou une fonction). La sonde n'ecrit rien plutot que d'ecrire sur la"
      + " derniere ligne REELLE du Kasten — P-R01-VOLLZEIT y est eingeplant en"
      + " fixture permanente (K-0089), et le nettoyage l'aurait supprimee.";
    throw new Error("etape 2 impossible sans ecrire sur la ligne d'autrui : " + constats.q25_zeile.motif);
  }

  const monIndex = zeilenNachher - 1; // ma ligne, et elle seule
  const fnOk = await page.evaluate((idx) => {
    const rows = [...document.querySelectorAll("table.k2-team tbody tr")];
    const row = rows[idx];
    if (!row) return "ligne neuve disparue avant la pose";
    const sel = row.querySelector("select.k2-in.cell");
    if (!sel) return "select Funktion introuvable dans la ligne neuve";
    const opt = [...sel.options].find((o) => o.value.startsWith("150 "));
    if (!opt) return "option 150 SA introuvable";
    // Q25 : la ligne neuve nait SANS fonction — si celle-ci en porte deja
    // une, ce n'est pas la mienne et je n'y touche pas.
    if (sel.value) return "la ligne visee porte deja la fonction « " + sel.value + " » : ce n'est pas la ligne neuve";
    sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok:" + opt.value;
  }, monIndex);
  if (!String(fnOk).startsWith("ok")) throw new Error("pose Funktion 150 : " + fnOk);
  pose.funktionZeileIndex = monIndex;
  constats.funktion_posee = fnOk;
  await warten(500);
  await bild(page, "r08-t14c-d-funktion-150-posee.jpeg");

  // ---------- 3) Assistent, apres la Funktion ----------
  const clic = await klickText(page, "Assistent", { tag: "button" });
  if (!clic) throw new Error("clic Assistent (apres) a echoue");
  await warten(1000);
  await bild(page, "r08-t14c-e-assistent-apres.jpeg");

  const releveApres = await page.evaluate(() => {
    const panneau = document.querySelector(".frei-list");
    if (!panneau) return null;
    const pills = [...panneau.querySelectorAll(".team-pill")];
    return {
      total_pills: pills.length,
      pills: pills.map((p) => (p.innerText || "").replace(/\n/g, " | ").trim()),
      texte_complet: panneau.innerText.slice(0, 2500),
    };
  });
  if (!releveApres) throw new Error("panneau .frei-list absent apres clic (apres)");
  constats.apres = releveApres;

  const contientQualifie = releveApres.texte_complet.includes(CANDIDAT_NOM);
  // n409 : DEUX vocabulaires, et on mesure les deux. Celui d'AVANT
  // (« ausgeblendet » = masques) doit avoir disparu de l'ecran ; celui
  // d'APRES (« nachgereiht » = reclasses) doit etre la, avec sa puce sur
  // chaque ligne reculee. Chercher seulement le nouveau laisserait un ecran
  // muet passer pour un ecran corrige.
  const mentionAusgeblendet = /ausgeblendet/.test(releveApres.texte_complet);
  const mentionNachgereiht = /nachgereiht/.test(releveApres.texte_complet);
  const LES_SIX = ["P-R01-VOLLZEIT", "P-R01-TEILZEIT80", "P-R01-TZ80-OHNE-Z",
    "P-R01-GERING36", "P-R01-WERKSTUDENT", "P-R01-BUERO"];
  const contientAutres = LES_SIX.filter((n) => n !== CANDIDAT_NOM)
    .filter((n) => releveApres.texte_complet.includes(n));
  // 03.09.2026 — le temoin AVANT se lit sur ses PASTILLES, pas sur son texte
  // tronque a 1500 caracteres : c'est la meme cecite que n409 avait nommee
  // pour le compte. Un nom absent d'un texte coupe n'est pas un nom absent de
  // l'ecran. Le texte ne sert plus que de secours si les pastilles manquent.
  const avantPills = (constats.avant && constats.avant.pills) || null;
  const avantNoms = LES_SIX.filter((n) => avantPills
    ? avantPills.some((t) => t.includes(n))
    : ((constats.avant && constats.avant.texte) || "").includes(n));
  // 29.08 : la puce est rendue en MAJUSCULES par la CSS (« 🎓 OHNE SCHEIN »).
  // Une recherche sensible a la casse comptait zero marque sur un ecran qui en
  // portait trois — l'instrument aurait fait passer un ecran CORRECT pour muet.
  const pillsSansSchein = (releveApres.pills || []).filter((t) => /ohne Schein/i.test(t));
  constats.analyse = {
    qualifie_present: contientQualifie,
    qualifie_en_tete: releveApres.pills[0] ? releveApres.pills[0].includes(CANDIDAT_NOM) : null,
    mention_ohne_schein_ausgeblendet: mentionAusgeblendet,
    mention_nachgereiht: mentionNachgereiht,
    pills_avant: constats.avant && constats.avant.total_pills,
    pills_apres: releveApres.total_pills,
    fixtures_nommees_avant: avantNoms,
    autres_candidats_encore_visibles: contientAutres,
    pills_marquees_ohne_schein: pillsSansSchein.length,
  };

} catch (e) {
  constats.erreur = String(e && e.message || e);
  process.exitCode = 1;
} finally {
  // ============================================================
  //  ② LE SOL SE REND TOUJOURS — 03.09.2026.
  //
  //  Le nettoyage etait la DERNIERE etape du `try` : toute panne de l'etape 3
  //  (panneau absent, clic manque, session tombee) laissait en PRODUCTION la
  //  qualification « Sakra-Schein (R08 probe) » et la ligne Funktion semee.
  //  Une sonde qui ecrit rend son sol meme quand elle echoue — surtout quand
  //  elle echoue. Et elle ne retire QUE ce que `pose` dit qu'elle a pose.
  // ============================================================
  const nettoye = { ligne_funktion: "rien a retirer", quali: "rien a retirer", quali_disparue: null };
  try {
    if (page && pose.funktionZeileIndex != null) {
      nettoye.ligne_funktion = await page.evaluate((idx) => {
        const rows = [...document.querySelectorAll("table.k2-team tbody tr")];
        const row = rows[idx];
        if (!row) return "ligne introuvable (index " + idx + ")";
        const btn = row.querySelector("button.edp-del");
        if (!btn) return "bouton suppression introuvable";
        btn.click(); return "ok";
      }, pose.funktionZeileIndex);
      await warten(800);
      await bild(page, "r08-t14c-f-funktion-nettoyee.jpeg");
    }

    if (page && pose.quali) {
      await klickText(page, "VERWALTUNG");
      await klickText(page, "Stammdaten", { genau: false });
      await warten(1200);
      // ON RESELECTIONNE LE CANDIDAT AVANT DE CONCLURE. Sans ce geste, l'ecran ne
      // rend AUCUNE ligne de ce dossier et « introuvable » veut dire « pas
      // affiche », jamais « efface ». Puis on boucle : la campagne peut en avoir
      // pose plusieurs (une par tick qui a rate son nettoyage).
      await page.evaluate((candidat) => {
        const hdr = [...document.querySelectorAll("*")].find((e) => (e.textContent || "").trim() === "NACHWEISE & ZERTIFIKATE JE MITARBEITER");
        const sec = hdr ? hdr.closest("section.sec") : null;
        const sel = sec && sec.querySelector("select.inp");
        const opt = sel && [...sel.options].find((o) => o.textContent.includes(candidat));
        if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); }
      }, CANDIDAT_NOM);
      await warten(1200);
      const tours = [];
      for (let tour = 1; tour <= 6; tour++) {
        const restantes = await page.evaluate((nom) =>
          [...document.querySelectorAll("div.drow")].filter((r) => (r.innerText || "").includes(nom)).length, QUALI_NOM);
        tours.push(restantes);
        if (!restantes) break;
        await page.evaluate((nom) => {
          const row = [...document.querySelectorAll("div.drow")].find((r) => (r.innerText || "").includes(nom));
          const btn = row && row.querySelector("button.edp-del");
          if (btn) btn.click();
        }, QUALI_NOM);
        await warten(1500);
      }
      nettoye.quali = "lignes vues a chaque tour: " + tours.join(" -> ");
      nettoye.quali_disparue = (await page.evaluate((nom) =>
        [...document.querySelectorAll("div.drow")].filter((r) => (r.innerText || "").includes(nom)).length, QUALI_NOM)) === 0;
      await bild(page, "r08-t14c-g-quali-nettoyee.jpeg");
    }
  } catch (e2) {
    // JAMAIS un catch muet : un nettoyage qui echoue laisse des ecritures en
    // production, et c'est le fait le plus grave que ce script puisse rendre.
    nettoye.erreur = String(e2 && e2.message || e2);
    process.exitCode = 1;
  }
  nettoye.sol_rendu = !nettoye.erreur
    && (pose.funktionZeileIndex == null || nettoye.ligne_funktion === "ok")
    && (!pose.quali || nettoye.quali_disparue === true);
  constats.nettoye = nettoye;

  await nav.close();
  try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ }
  // Le rapport part APRES le nettoyage : il porte ce qui a REELLEMENT ete
  // rendu, jamais une promesse ecrite avant le geste.
  console.log(JSON.stringify(constats, null, 2));
}
