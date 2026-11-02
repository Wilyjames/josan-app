// ============================================================
//  V10 · R08 — RUBRIQUE A6 (LA REPETITION), WOCHENPLAN.
//
//  Ce que le dossier R08 n'avait encore jamais joue : le meme nom pose
//  deux fois le meme jour dans le meme Kasten (le detecteur `dayCount`/
//  `doppelt`, App.jsx l.2576+3463+3945/3954, existe et n'avait jamais ete vu
//  a l'ecran depuis ce dossier) ; le double-clic sur « + Mitarbeiter »
//  (race d'ecriture, meme famille que n401/n402 trouves en R07/A6) ; le
//  double-clic sur la croix de suppression d'une ligne ; F5 juste apres
//  une pose, sur un Kasten dont UN SEUL jour est actif des le depart
//  (contre-epreuve directe de n400/K-0152 : la repli titles[0]=Montag
//  ne doit plus se produire quand le jour est choisi AVANT le nom).
//
//  SEMIS ISOLE : P-R08-A6, jamais P-R08-BAUSTELLE (l'heritee reste un
//  temoin fige de n400, K-0152 l'a dit explicitement). Nettoyage complet
//  en fin de script, quoi qu'il arrive (finally), par la meme cascade
//  que r08-phantomkarte-probe.mjs (croix .wm-del, mot lu dans la boite).
//
//  03.09.2026 — ADAPTATION (tick oeil-48). Defauts d'INSTRUMENT corriges,
//  trouves en relisant src/ tel qu'il est cette nuit :
//   · ACTE 3 posait le nom du temoin a l'index `lignesAvantF5.length` — une
//     ligne APRES la derniere (les lignes etaient deja relues APRES l'ajout) :
//     `tr` valait undefined, `taperNomLigne` rendait false, personne ne le
//     regardait, et le F5 mesurait un temoin JAMAIS ECRIT. Index corrige a
//     `length - 1`, et TOUS les retours de pose sont verifies ;
//   · `lireLignes` prenait le premier `.wchip.amber` de la ligne pour le chip
//     « Doppel: » — or les avertissements ArbZG portent la MEME classe
//     (App.jsx l.3954, `title="Arbeitszeitgesetz"`). Une ligne sans doublon
//     mais avec un avertissement horaire rendait un faux « doppel_chip ».
//     Le chip du doublon est desormais reconnu par son title (celui d'ArbZG
//     est ecarte) et les chips ArbZG sont comptes a part ;
//   · le mot de la boite de suppression etait ecrit en dur (« LÖSCHEN ») ; la
//     boite le TRADUIT (App.jsx l.2875) et l'affiche dans le placeholder de
//     son champ (Bestaetigen.jsx l.120-124) — on le lit a l'ecran ;
//   · cliches et rapport partaient en chemin RELATIF / `process.cwd()`
//     (famille K-0997) : tout est ancre sur le depot via import.meta.url ;
//   · Q25 : « + Mitarbeiter » ne pre-choisit plus 100 SI — une ligne neuve
//     s'affiche « (offen) » sur la carte (App.jsx l.2127+3190-3199). Le
//     double-clic de l'ACTE 2 se voit donc AUSSI a l'ecran : le nombre de
//     « (offen) » de la carte est releve.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { writeFileSync } from "node:fs";
import { chromePfad } from "../gemeinsam.mjs";

// 03.09.2026 — le depot se calcule depuis le fichier, jamais depuis le cwd :
// un chemin relatif fabrique des dossiers a la racine (K-0997).
const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM = "P-R08-A6";
const CANDIDAT = "P-R01-VOLLZEIT";
const TEMOIN_F5 = "P-R08-A6-TEMOIN";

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
const bild = (p, datei) => p.screenshot({ path: join(repo, datei), type: "jpeg", quality: 80 });

async function stabil(p, { maxS = 25, minMs = 700 } = {}) {
  await warten(minMs);
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    const n = await p.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await warten(700);
  }
}

async function klickTexte(p, txt, { tag = "button, a, [role=button], [role=tab], li, div[onclick], summary, label", genau = false } = {}) {
  const ok = await p.evaluate((txt, tag, genau) => {
    const els = [...document.querySelectorAll(tag)].filter((e) => {
      const t = (e.innerText || e.textContent || "").trim();
      return t && (genau ? t === txt : t.includes(txt));
    }).sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt, tag, genau);
  if (ok) await stabil(p);
  return ok;
}

async function planLesen(p, nom) {
  return p.evaluate(async (nom) => {
    if (!window.storage) return { fehler: "window.storage absent" };
    const rec = await window.storage.get("state:wa");
    const wa = rec && rec.value;
    const weeks = (wa && wa.weeks) || [];
    const treffer = [];
    weeks.forEach((w, wi) => {
      (w.blocks || []).forEach((b, bi) => {
        const titles = b.titles || [];
        if (!titles.some((t) => String(t || "").includes(nom))) return;
        treffer.push({
          weekTag: w.tag, wi, bi,
          titles: titles.map((t) => String(t || "")),
          days_actifs: (b.days || []).map((D, d) => (D && (D.uhrzeit || D.kunde || D.anr)) ? d : -1).filter((d) => d >= 0),
          pers: (b.pers || []).map((pp) => pp.perDay.map((pd) => (pd && (pd.gemeldet || pd.abgerechnet)) ? { g: pd.gemeldet || "", f: pd.funktion || "" } : null)),
        });
      });
    });
    return { version: rec && rec.version, treffer };
  }, nom);
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const rapport = { am: new Date().toISOString(), rolle: MAIL, erreurs_console: [] };

// 03.09.2026 (Wortlaut 188 — LE DOSSIER SE DECOUPE). Six reprises de ce dossier
// sont mortes au timeout : quatre actes, un seul navigateur, 75 min. A6_BIS dit
// jusqu'ou jouer. A6_BIS=1 joue le SEUL acte 1 (le meme nom deux fois le meme
// jour) puis rend le sol par le meme finally — une part ENTIERE, prouvee, et le
// reste se depose en konstat autonome. Sans la variable, le probe est inchange.
const BIS = Number(process.env.A6_BIS || 4);
rapport.actes_joues_jusqua = BIS;

async function login(page) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 40 && !dedans; i++) {
    await warten(1000);
    dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
  }
  if (!dedans) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");
}

async function versWochenplan(page) {
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await stabil(page);
  if (!/KW /.test(await page.evaluate(() => document.body.innerText))) throw new Error("l'ecran Wochenplan ne s'est pas rendu");
}

async function chercher(page, valeur) {
  return page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", valeur);
}

/** Le detail du Kasten OUVERT, deja rendu — les selecteurs de ses parties mobiles. */
async function ajouterMitarbeiter(page) {
  return page.evaluate(() => {
    const k = document.querySelector("[id^='kasten-']");
    if (!k) return false;
    const b = [...k.querySelectorAll("button.btn-addp")][0];
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
}

async function doubleClicSynchrone(page, selecteur) {
  return page.evaluate((sel) => {
    const els = [...document.querySelectorAll(sel)];
    const b = els[0];
    if (!b) return { ok: false };
    b.click(); b.click();
    return { ok: true, trouves: els.length };
  }, selecteur);
}

async function taperNomLigne(page, index, valeur) {
  // K-0159 : le filtre par placeholder ("Name") depend de la langue active de
  // la session (tt("Name …") devient "Nom..." en francais, "İsim..." en turc,
  // etc.) -- zero correspondance, taperNomLigne rendait false SANS ETRE
  // VERIFIE par l'appelant, silence total. Corrige comme les sondes qui
  // marchent deja (r08-test23-team-vortag-probe.mjs, r07-a2-planbar-kette-
  // probe.mjs) : cibler la ligne <tr> par sa POSITION, puis son PREMIER
  // input[list=k2-manames] (colonne "gemeldet", toujours avant "abgerechnet"
  // dans le DOM, App.jsx l.3954-3955) -- independant de toute langue.
  //
  // CAUSE REELLE (trouvee par CE tick, en lisant darfEingeplantWerden/n343,
  // src/modules/einsatzsteuerung/logic.js l.319+) : la porte (entree 171)
  // juge CHAQUE frappe par EGALITE EXACTE (maSuchen fait `norm(m.name)===n`,
  // AUCUN prefixe) -- taper caractere par caractere, TOUTE sous-chaine
  // intermediaire ("P", "P-", "P-R"...) est `unbekannt`, refusee, ET la porte
  // appelle `toast()` sur refus -- un changement d'etat React qui RE-RENDER
  // le champ CONTROLE et efface la valeur forcee par DOM avant la frappe
  // suivante. Ecrire caractere par caractere ne peut donc JAMAIS aboutir a
  // un nom valide reconnu. Le geste correct (celui qu'un vrai utilisateur
  // fait en choisissant l'option de la datalist) est un SEUL depot de la
  // valeur COMPLETE, en une fois -- exactement le pattern deja eprouve par
  // r08-test23-team-vortag-probe.mjs (l.173-178).
  //
  // 03.09.2026 — CE PARAGRAPHE RACONTE UN ETAT DISPARU, il est tenu a jour :
  // n°423 (K-0263) a REPARE cette porte. Un prefixe strict d'un nom connu
  // n'est plus un inconnu -- `setP` sort sans juger (App.jsx :
  // `if(f==="gemeldet"&&clean(v)&&istNamensPraefix(data.stammdaten,v))return;`)
  // et le champ garde le texte tape (StabilesFeld, App.jsx l.3954). La frappe
  // caractere par caractere d'un nom VALIDE aboutit donc aujourd'hui. Le
  // depot unique reste le geste choisi ici : c'est celui de l'utilisateur qui
  // prend l'option de la datalist, et il fait juger la porte UNE fois, sur le
  // nom entier -- ce que ce tick mesure.
  return page.evaluate((index, valeur) => {
    const k = document.querySelector("[id^='kasten-']");
    if (!k) return false;
    const table = k.querySelector(".k2-team");
    if (!table) return false;
    const tr = [...table.querySelectorAll("tbody tr")][index];
    const inp = tr && tr.querySelector("input[list=k2-manames]");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    inp.focus();
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }, index, valeur);
}

async function lireLignes(page) {
  return page.evaluate(() => {
    const k = document.querySelector("[id^='kasten-']");
    if (!k) return [];
    const table = k.querySelector(".k2-team");
    if (!table) return [];
    return [...table.querySelectorAll("tbody tr")].map((tr) => {
      const inp = tr.querySelector("input[list=k2-manames]");
      // 03.09.2026 — App.jsx l.3954 pose DEUX sortes de `.wchip.amber` sur la
      // meme cellule : le doublon (title traduit « Am selben Tag mehrfach
      // eingeplant: … ») et les avertissements ArbZG (title="Arbeitszeitgesetz",
      // jamais traduit). Prendre le premier venu fabriquait un faux doublon.
      const ambres = [...tr.querySelectorAll(".wchip.amber")];
      const arbzg = ambres.filter((c) => (c.getAttribute("title") || "") === "Arbeitszeitgesetz");
      const dbl = ambres.find((c) => (c.getAttribute("title") || "") !== "Arbeitszeitgesetz") || null;
      return {
        nom: inp ? inp.value : null,
        doppel_chip: dbl ? dbl.textContent.trim() : null,
        doppel_titre: dbl ? dbl.getAttribute("title") : null,
        arbzg_chips: arbzg.map((c) => c.textContent.trim()),
      };
    });
  });
}

// Q25 (03.09.2026) — « + Mitarbeiter » ne pre-choisit plus 100 SI : une ligne
// sans nom s'affiche « (offen) » sur la carte du mosaique (App.jsx l.2127).
// Compter ces « (offen) » rend VISIBLE a l'ecran la ligne de trop d'un
// double-clic, sans passer par state:wa.
async function offenAufKarte(page, nom) {
  return page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    if (!carte) return null;
    return (carte.innerText.match(/\(offen\)/g) || []).length;
  }, nom);
}

let ctx, page;
try {
  ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") rapport.erreurs_console.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => rapport.erreurs_console.push("PAGEERROR " + String(e).slice(0, 300)));

  await login(page);
  await versWochenplan(page);

  // ---- SOL DE DEPART : aucune trace de P-R08-A6 ----
  rapport.avant = await planLesen(page, NOM);
  if (rapport.avant.treffer && rapport.avant.treffer.length) throw new Error("P-R08-A6 existe deja — sol sale, tick precedent non nettoye");

  // ---- CREER LE KASTEN, NOMMER, ACTIVER LE JOUR AVANT TOUT NOM ----
  const okAdd = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || "") && !/Schicht/.test(x.innerText || ""));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  if (!okAdd) throw new Error("bouton « + Baustelle » introuvable");
  await stabil(page);

  await page.evaluate(() => { const i = document.querySelector("[id^='kasten-'] .k2-name"); i.focus(); });
  await page.keyboard.type(NOM, { delay: 30 });
  await stabil(page);

  // Contre-epreuve n400 : le jour est choisi ICI, AVANT toute pose de nom,
  // pour verifier que le circuit correct (jour d'abord) ne replie jamais.
  const okJour = await page.evaluate(() => {
    const chip = [...document.querySelectorAll("[id^='kasten-'] .daychip")].find((c) => c.textContent.trim() === "Mo");
    if (!chip) return false;
    chip.click(); return true;
  });
  if (!okJour) throw new Error("daychip 'Mo' introuvable");
  await stabil(page);
  rapport.jour_actif_apres_toggle = await page.evaluate(() => [...document.querySelectorAll("[id^='kasten-'] .daychip")].filter((c) => c.classList.contains("on")).map((c) => c.textContent.trim()));

  // ---- ACTE 1 · LE MEME NOM DEUX FOIS LE MEME JOUR ----
  // 03.09.2026 — chaque pose est VERIFIEE : une pose muette (ligne absente)
  // faisait mesurer un doublon qui n'avait jamais ete ecrit.
  // 03.09.2026 — CE QUE « + MITARBEITER » REND VISIBLE SE MESURE, il ne se
  // suppose pas. La version precedente jetait une exception des que la ligne
  // manquait ; une exception n'est pas une mesure, et elle a masque six fois
  // ce que l'ecran avait a dire. On CONSTATE : combien de lignes l'ecran
  // montre, combien l'etat en porte, ce que la carte affiche.
  if (!await ajouterMitarbeiter(page)) throw new Error("+ Mitarbeiter (ligne 1) introuvable");
  await stabil(page);
  const etat1 = (await planLesen(page, NOM)).treffer[0];
  rapport.acte1_apres_premier_add = {
    lignes_a_l_ecran: await lireLignes(page),
    pers_dans_l_etat: etat1 ? etat1.pers.length : null,
    offen_sur_la_carte: await offenAufKarte(page, NOM),
  };
  await bild(page, "r08-a6-p0-apres-plus-mitarbeiter.jpeg");

  rapport.acte1_pose_ligne1 = await taperNomLigne(page, 0, CANDIDAT);
  await stabil(page);

  if (!await ajouterMitarbeiter(page)) throw new Error("+ Mitarbeiter (ligne 2) introuvable");
  await stabil(page);
  rapport.acte1_pose_ligne2 = await taperNomLigne(page, 1, CANDIDAT);
  await stabil(page);
  const etat2 = (await planLesen(page, NOM)).treffer[0];
  rapport.acte1_apres_second_add = {
    lignes_a_l_ecran: (await lireLignes(page)).length,
    pers_dans_l_etat: etat2 ? etat2.pers.length : null,
  };

  rapport.acte1_lignes = await lireLignes(page);
  rapport.acte1_state_wa = await planLesen(page, NOM);
  await bild(page, "r08-a6-p1-meme-nom-deux-fois.jpeg");

  if (BIS >= 2) {
  // ---- ACTE 2 · DOUBLE-CLIC SUR « + MITARBEITER » (race d'ecriture) ----
  const avantRace = (await planLesen(page, NOM)).treffer[0];
  rapport.acte2_pers_avant = avantRace ? avantRace.pers.length : null;
  const dc = await doubleClicSynchrone(page, "[id^='kasten-'] button.btn-addp");
  rapport.acte2_double_clic = dc;
  await stabil(page);
  const apresRace = (await planLesen(page, NOM)).treffer[0];
  rapport.acte2_pers_apres = apresRace ? apresRace.pers.length : null;
  rapport.acte2_delta_attendu_2 = (rapport.acte2_pers_apres - rapport.acte2_pers_avant);
  rapport.acte2_lignes = await lireLignes(page);
  // Q25 : la ligne de trop se voit sur la carte, en « (offen) ».
  rapport.acte2_offen_sur_la_carte = await offenAufKarte(page, NOM);
  await bild(page, "r08-a6-p2-apres-double-clic-add.jpeg");

  // ---- ACTE 3 · F5 JUSTE APRES UNE POSE (temoin frais, jour deja actif) ----
  if (!await ajouterMitarbeiter(page)) throw new Error("+ Mitarbeiter (temoin F5) introuvable");
  await stabil(page);
  const lignesAvantF5 = await lireLignes(page);
  // 03.09.2026 — les lignes sont relues APRES l'ajout : la ligne neuve est la
  // DERNIERE, d'index length-1. L'ancien `lignesAvantF5.length` visait une
  // ligne inexistante, `taperNomLigne` rendait false sans etre lu, et le F5
  // mesurait un temoin jamais ecrit — l'acte 3 ne prouvait rien.
  if (!await taperNomLigne(page, lignesAvantF5.length - 1, TEMOIN_F5))
    throw new Error("pose du temoin F5 impossible : ligne " + (lignesAvantF5.length - 1) + " absente");
  rapport.acte3_lignes_avant_reload = await lireLignes(page);
  // relecture immediate, sans attente supplementaire : c'est le point
  // dur d'un F5, l'ecriture doit avoir eu lieu au fil de la frappe.
  rapport.acte3_avant_reload = await planLesen(page, NOM);
  await bild(page, "r08-a6-p3-avant-f5.jpeg");

  await page.reload({ waitUntil: "domcontentloaded" });
  let dedansApresReload = false;
  for (let i = 0; i < 40 && !dedansApresReload; i++) {
    await warten(1000);
    dedansApresReload = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
  }
  rapport.acte3_reconnecte_sans_reformulaire = dedansApresReload;
  if (!dedansApresReload) {
    // Le formulaire de connexion peut se rendre a nouveau si la session
    // n'est pas relevee assez vite (n°379) — on retente une connexion
    // directe plutot que de dependre d'un relevement.
    await login(page);
  }
  await versWochenplan(page);
  await chercher(page, NOM);
  await stabil(page);
  rapport.acte3_apres_reload_mosaik = await page.evaluate((nom) => [...document.querySelectorAll(".wm-col")].flatMap((col) => {
    const jour = (col.querySelector(".wm-d") || {}).textContent || "?";
    return [...col.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom)).map((c) => ({ jour, texte: (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 90) }));
  }), NOM);
  rapport.acte3_apres_reload_state_wa = await planLesen(page, NOM);
  await bild(page, "r08-a6-p4-apres-f5.jpeg");

  // ---- ACTE 4 · DOUBLE-CLIC SUR LA CROIX DE SUPPRESSION D'UNE LIGNE ----
  const okOuvrir = await page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    if (!carte) return false;
    carte.scrollIntoView({ block: "center" }); carte.click(); return true;
  }, NOM);
  if (!okOuvrir) throw new Error("carte P-R08-A6 introuvable apres F5");
  await stabil(page);

  const avantDelP = await lireLignes(page);
  rapport.acte4_lignes_avant = avantDelP.length;
  const ddc = await page.evaluate(() => {
    const k = document.querySelector("[id^='kasten-']");
    const tr = k && k.querySelector(".k2-team tbody tr:last-child");
    const btn = tr && tr.querySelector(".edp-del");
    if (!btn) return { ok: false };
    btn.click(); btn.click();
    return { ok: true };
  });
  rapport.acte4_double_clic_suppression = ddc;
  await stabil(page);
  rapport.acte4_lignes_apres = (await lireLignes(page)).length;
  await bild(page, "r08-a6-p5-apres-double-suppression.jpeg");

  }

  // ---- NETTOYAGE : cascade complete du Kasten P-R08-A6 ----
} catch (e) {
  rapport.ERREUR = String((e && e.stack) || e);
} finally {
  try {
    // K-0159 : nav.pages() ne liste jamais une page vivant dans un
    // browserContext ISOLE (ctx.newPage() ci-dessus) -- reprendre la MEME
    // page/session deja connectee plutot que d'en re-derider une, sinon le
    // nettoyage tombe sur un onglet neuf, deconnecte, et echoue en silence
    // (sol sale herite, exactement le defaut que ce tick corrige).
    if (!page) page = await (ctx || (ctx = await nav.createBrowserContext())).newPage();
    await chercher(page, NOM).catch(() => {});
    await stabil(page).catch(() => {});
    const okCroix = await page.evaluate((nom) => {
      const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
      const x = carte && carte.querySelector(".wm-del");
      if (!x) return false;
      x.scrollIntoView({ block: "center" }); x.click(); return true;
    }, NOM).catch(() => false);
    rapport.nettoyage_croix_cliquee = okCroix;
    await warten(500);
    const boite = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      if (!m) return null;
      return { texte: (m.innerText || "").slice(0, 200), exige_un_mot: !!m.querySelector("input[placeholder]") };
    }).catch(() => null);
    rapport.nettoyage_boite = boite;
    if (boite && boite.exige_un_mot) {
      // 03.09.2026 — le mot exige est TRADUIT (App.jsx l.2875 `wort:tt("LÖSCHEN")`)
      // et la boite l'affiche elle-meme dans le placeholder de son champ
      // (Bestaetigen.jsx l.120-124, seul champ en autocapitalize="characters").
      // L'ecrire en dur laissait un sol SALE des que la session n'etait pas
      // en allemand — on recopie le mot que la boite montre.
      rapport.nettoyage_mot = await page.evaluate(() => {
        const m = document.querySelector(".modal-bg .modal");
        const inp = m && (m.querySelector('input[autocapitalize="characters"]')
          || [...m.querySelectorAll("input[placeholder]")].pop());
        if (!inp) return null;
        const mot = inp.getAttribute("placeholder") || "";
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, mot); inp.dispatchEvent(new Event("input", { bubbles: true }));
        return mot;
      }).catch(() => null);
      await warten(400);
    }
    rapport.nettoyage_bouton_clique = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      const boutons = m ? [...m.querySelectorAll("button")].filter((x) => !x.disabled) : [];
      const b = boutons.find((x) => /löschen|supprim|delete|sil|usu|şterge|OK/i.test(x.innerText || ""))
        || boutons[boutons.length - 1];
      if (!b) return false;
      b.click(); return true;
    }).catch(() => false);
    await stabil(page).catch(() => {});
    let reste = null;
    for (let i = 0; i < 15; i++) {
      reste = await planLesen(page, NOM).catch(() => null);
      if (reste && reste.treffer && !reste.treffer.length) break;
      await warten(1000);
    }
    rapport.nettoyage_sol_rendu = reste;
  } catch (e2) {
    rapport.NETTOYAGE_ERREUR = String((e2 && e2.stack) || e2);
  }
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R08-A6-REPETITION.json");
writeFileSync(cible, JSON.stringify(rapport, null, 2), "utf8");
// 03.09.2026 — le sol non rendu est un incident, pas un detail du rapport :
// il se voit dans le code de sortie.
const solRendu = !!(rapport.nettoyage_sol_rendu && rapport.nettoyage_sol_rendu.treffer
  && !rapport.nettoyage_sol_rendu.treffer.length);
console.log(JSON.stringify({ ok: !rapport.ERREUR, sol_rendu: solRendu, cible }, null, 2));
if (rapport.ERREUR || rapport.NETTOYAGE_ERREUR || !solRendu) process.exitCode = 1;
