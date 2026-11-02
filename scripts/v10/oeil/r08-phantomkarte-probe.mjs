// ============================================================
//  V10 · R08 — LA CAUSE DES « 2 BAUSTELLENKASTEN » (K-0073, RESERVE l.266).
//
//  CE QUE LE DOSSIER LAISSAIT OUVERT : depuis le 28.08 au matin, la
//  Baustelle de campagne P-R08-BAUSTELLE ressort DEUX fois du Wochenplan
//  (Montag sans heure, Samstag 07:00-15:00) et la boite de suppression
//  compte elle-meme « 2 Baustellenkasten ». Deux ticks de MESURE ont
//  soupconne une ecriture concurrente (Wortlaut 187) sans pouvoir la
//  confirmer ni l'ecarter. CONDITION DE SORTIE ECRITE (RETEST-QUEUE l.266) :
//  « rejouer hors concurrence, ou LIRE bi/days juste apres une ecriture
//  fraiche ». Ce script fait les DEUX.
//
//  ACTE 1 — LIRE. `window.storage.get("state:wa")` est la lecture que
//  l'app elle-meme fait (aucun second exemplaire de module importe, piege
//  deja paye) : on dresse la fiche EXACTE de chaque bloc portant le nom,
//  semaine par semaine — son index `bi`, ses `titles[7]`, ses `days[7]`.
//  Puis on ouvre chacune des deux cartes a l'ecran et on lit l'`id` du
//  detail (`kasten-<wi>-<bi>`) : deux `bi` differents = deux blocs, un
//  seul `bi` = un bloc rendu deux fois. Le DOM tranche, pas une supposition.
//
//  ACTE 2 — REJOUER HORS CONCURRENCE. Le bouton « + Baustelle » de la
//  barre (App.jsx l.3926 -> `addB`) cree un bloc SANS aucun jour actif.
//  On y tape un nom (semis P-R08-PHANTOM) et on relit `state:wa` DANS LA
//  FOULEE. `setTitle` (l.2797) n'ayant aucun jour actif ou se poser,
//  ecrit `titles[0]` — MONTAG. Si la carte fantome apparait alors sur
//  Montag sans qu'aucun autre worker n'ait rien ecrit, la cause est le
//  CODE et non la concurrence.
//
//  ACTE 3 — RENDRE LE SOL. Le semis est supprime par la cascade normale
//  (mot LÖSCHEN exige) et l'ecran est relu.
//
//  RIEN N'EST TOUCHE DE P-R08-BAUSTELLE : lecture seule sur elle.
//
//  ADAPTATION DU 03.09.2026 (nuit des 32 agents de mesure / 45 de
//  reparation, 245 defauts, 73 graves K-1452..K-1524, regles closes par
//  K-1542). Corriges ICI, dans l'instrument — l'app n'est pas touchee :
//   1. LE SEMIS N'ETAIT PAS ARRACHE EN CAS D'ERREUR. L'acte 3 vivait
//      dans le `try` : toute panne apres la creation de P-R08-PHANTOM
//      (bouton disparu, mosaique muet, navigateur ferme) laissait le
//      semis DANS LE PLAN DE PRODUCTION. Il est passe dans un `finally`,
//      commande par le temoin `semisGesaet`.
//   2. Le rapport s'ecrivait sous `process.cwd()/docs/…` : lance depuis
//      un autre dossier, il tombait a cote ou echouait. Le chemin se
//      calcule maintenant depuis `import.meta.url` (la racine du depot
//      est fixe par rapport a ce fichier).
//   3. Helpers dupliques : `warten` et le corps de `klickTexte` vivent
//      deja dans scripts/v10/gemeinsam.mjs (`warten`, `klickText`,
//      `wartenAuf`, `wartenAufMenue`). Seule reste ici la COMPOSITION
//      « cliquer puis attendre que l'ecran se taise », qui n'y est pas.
//   4. La boucle de connexion attendait 40 s de DUREE : `wartenAufMenue`
//      (n°387) attend le FAIT — « Mein Konto » ET « Showroom ».
//   5. Le clic sur le bouton de connexion dereferencait `null` dans la
//      page si le formulaire n'etait pas rendu ; il est nomme.
//
//  SELECTEURS RELUS DANS src/ CE SOIR — tous encore vrais : `.wm-col` /
//  `.wm-d` (App.jsx l.2106-2107), `.wm-card`, `.wm-del` (l.2120),
//  `.wm-found` (l.2103), `.k2-days` + `.daychip` (l.3429-3430),
//  `.k2-empty` (l.3431), `.k2-day` (l.3436), `.k2-name` (l.3371),
//  placeholder « Suchen — Baustelle · … ».
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { writeFileSync } from "node:fs";
import { chromePfad, warten, wartenAufMenue, klickText } from "../gemeinsam.mjs";

// scripts/v10/oeil/<ce fichier> → la racine du depot est trois crans plus haut.
const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_HERITE = "P-R08-BAUSTELLE";
const NOM_SEMIS = "P-R08-PHANTOM";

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

/** Attendre que l'ecran se TAISE (jamais un delai fixe) — fahrer.mjs, meme regle.
 *  03.09.2026 : la lecture qui echoue ne se tait plus. Une page en train de
 *  naviguer rend `evaluate` impossible — c'est normal et cela vaut « pas
 *  encore calme » ; mais l'ecart etait AVALE, et une page morte passait pour
 *  une page stable. Les echecs sont comptes et rendus a l'appelant. */
async function stabil(p, { maxS = 25, minMs = 700 } = {}) {
  await warten(minMs);
  let avant = -1, calme = 0, fehlversuche = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    let n = -1;
    try { n = await p.evaluate(() => document.body.innerText.length); }
    catch { fehlversuche++; }
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await warten(700);
  }
  return { ruhig: calme >= 2, laenge: avant, fehlversuche };
}

/** COMPOSITION, pas duplication : `klickText` (gemeinsam.mjs) clique le plus
 *  petit element portant le texte ; ici on attend en plus que l'ecran se taise. */
async function klickTexte(p, txt, opts = {}) {
  const ok = await klickText(p, txt, opts);
  if (ok) await stabil(p);
  return ok;
}

/** La lecture que l'app fait elle-meme. Aucun module reimporte. */
async function planLesen(p, nom) {
  return p.evaluate(async (nom) => {
    if (!window.storage) return { fehler: "window.storage absent — mode Lokal ?" };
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
          days: (b.days || []).map((D, d) => ({
            d, uhrzeit: String((D && D.uhrzeit) || ""), kunde: String((D && D.kunde) || ""), anr: String((D && D.anr) || ""),
          })),
          // le meme calcul que le mosaique (App.jsx l.1966) et que le detail (l.3163)
          tage_laut_mosaik: (b.days || []).map((D, d) =>
            ((D && (D.uhrzeit || D.kunde || D.anr)) || titles[d]) ? d : -1).filter((d) => d >= 0),
          tage_laut_detail: (b.days || []).map((D, d) =>
            (D && (D.uhrzeit || D.kunde || D.anr)) ? d : -1).filter((d) => d >= 0),
          addr: String(b.addr || ""),
          personen: (b.pers || []).length,
        });
      });
    });
    return { version: rec && rec.version, wochen: weeks.length, treffer };
  }, nom);
}

/** Ce que le MOSAIQUE montre : par jour, les cartes portant ce nom. */
async function kartenLesen(p, nom) {
  return p.evaluate((nom) => {
    return [...document.querySelectorAll(".wm-col")].flatMap((col) => {
      const jour = (col.querySelector(".wm-d") || {}).textContent || "?";
      return [...col.querySelectorAll(".wm-card")]
        .filter((c) => (c.innerText || "").includes(nom))
        .map((c) => ({ jour, texte: (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 90) }));
    });
  }, nom);
}

/** Ouvre une carte et rend l'identite REELLE du bloc qu'elle designe. */
async function karteOeffnen(p, nom, jourKurz) {
  const ok = await p.evaluate((nom, jourKurz) => {
    const col = [...document.querySelectorAll(".wm-col")]
      .find((c) => ((c.querySelector(".wm-d") || {}).textContent || "").trim() === jourKurz);
    if (!col) return false;
    const carte = [...col.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    if (!carte) return false;
    carte.scrollIntoView({ block: "center" }); carte.click(); return true;
  }, nom, jourKurz);
  if (!ok) return null;
  await stabil(p);
  return p.evaluate(() => {
    const k = document.querySelector("[id^='kasten-']");
    if (!k) return null;
    return {
      id: k.id,
      nom_affiche: (k.querySelector(".k2-name") || {}).value || "",
      chips_actifs: [...k.querySelectorAll(".k2-days .daychip")].filter((c) => c.classList.contains("on")).map((c) => c.textContent.trim()),
      chips_tous: [...k.querySelectorAll(".k2-days .daychip")].map((c) => c.textContent.trim()),
      panneaux_de_jour: k.querySelectorAll(".k2-day").length,
      dit_aucun_jour: !!k.querySelector(".k2-empty"),
    };
  });
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const rapport = { am: new Date().toISOString(), rolle: MAIL, erreurs_console: [] };

// 03.09.2026 — hors du `try` pour que le `finally` puisse arracher le semis :
// `page` (la surface) et `semisGesaet` (le temoin, leve des que P-R08-PHANTOM
// existe dans le plan de production).
let page = null;
let semisGesaet = false;
let semisGeerntet = false;

try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") rapport.erreurs_console.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => rapport.erreurs_console.push("PAGEERROR " + String(e).slice(0, 300)));

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  // Nomme, plutot que de dereferencer null dans la page.
  const okSubmit = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click(); return true;
  });
  if (!okSubmit) throw new Error("bouton d'envoi du formulaire de connexion introuvable");

  // n°387 — on attend le FAIT (dernier groupe du menu), pas 40 s de duree.
  if (!await wartenAufMenue(page, 45)) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await stabil(page);
  if (!/KW /.test(await page.evaluate(() => document.body.innerText))) throw new Error("l'ecran Wochenplan ne s'est pas rendu");

  // ---------------- ACTE 1 · LIRE ----------------
  rapport.acte1_lecture_state_wa = await planLesen(page, NOM_HERITE);

  const chercher = async (valeur) => page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", valeur);

  if (!await chercher(NOM_HERITE)) throw new Error("champ de recherche introuvable");
  await stabil(page);
  rapport.acte1_cartes_au_mosaik = await kartenLesen(page, NOM_HERITE);
  rapport.acte1_treffer_affiche = await page.evaluate(() => (document.querySelector(".wm-found") || {}).textContent || null);
  await bild(page, "r08-p1-deux-cartes.jpeg");

  // Les DEUX cartes ouvertes l'une apres l'autre : leur `bi` reel.
  rapport.acte1_identite_des_cartes = [];
  for (const c of rapport.acte1_cartes_au_mosaik) {
    const det = await karteOeffnen(page, NOM_HERITE, c.jour);
    rapport.acte1_identite_des_cartes.push({ jour: c.jour, detail: det });
    await bild(page, `r08-p2-detail-${c.jour}.jpeg`);
    await klickTexte(page, "Zuklappen");
  }

  // ---------------- ACTE 2 · REJOUER, HORS CONCURRENCE ----------------
  await chercher("");
  await stabil(page);
  rapport.acte2_avant = await planLesen(page, NOM_SEMIS);

  const okAdd = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")]
      .find((x) => /Baustelle/.test(x.innerText || "") && !/Schicht/.test(x.innerText || ""));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  if (!okAdd) throw new Error("bouton « + Baustelle » (btn-dark) introuvable");
  await stabil(page);

  // Le Kasten neuf : AUCUN jour actif — c'est le point de depart mesure.
  rapport.acte2_kasten_neuf = await page.evaluate(() => {
    const k = document.querySelector("[id^='kasten-']");
    if (!k) return null;
    return {
      id: k.id,
      chips_actifs: [...k.querySelectorAll(".k2-days .daychip")].filter((c) => c.classList.contains("on")).map((c) => c.textContent.trim()),
      panneaux_de_jour: k.querySelectorAll(".k2-day").length,
      dit_aucun_jour: !!k.querySelector(".k2-empty"),
    };
  });

  // Le nom, tape comme un homme le tape. Le champ est NOMME s'il manque.
  const okNom = await page.evaluate(() => {
    const i = document.querySelector("[id^='kasten-'] .k2-name");
    if (!i) return false;
    i.focus(); return true;
  });
  if (!okNom) throw new Error("champ .k2-name du Kasten neuf introuvable (App.jsx l.3371)");
  // Le temoin se leve AVANT la frappe : des la premiere lettre le semis
  // existe dans le plan, et le `finally` doit pouvoir l'arracher.
  semisGesaet = true;
  await page.keyboard.type(NOM_SEMIS, { delay: 40 });
  await stabil(page);

  // LIRE bi/days JUSTE APRES L'ECRITURE — la condition de sortie ecrite.
  let apres = null;
  for (let i = 0; i < 20; i++) {
    apres = await planLesen(page, NOM_SEMIS);
    if (apres.treffer && apres.treffer.length) break;
    await warten(1000);
  }
  rapport.acte2_state_wa_juste_apres = apres;
  rapport.acte2_detail_apres_nom = await page.evaluate(() => {
    const k = document.querySelector("[id^='kasten-']");
    if (!k) return null;
    return {
      id: k.id,
      nom_affiche: (k.querySelector(".k2-name") || {}).value || "",
      chips_actifs: [...k.querySelectorAll(".k2-days .daychip")].filter((c) => c.classList.contains("on")).map((c) => c.textContent.trim()),
      panneaux_de_jour: k.querySelectorAll(".k2-day").length,
      dit_aucun_jour: !!k.querySelector(".k2-empty"),
    };
  });
  await bild(page, "r08-p3-semis-detail-sans-jour.jpeg");

  await klickTexte(page, "Zuklappen");
  await stabil(page);
  rapport.acte2_cartes_au_mosaik = await kartenLesen(page, NOM_SEMIS);
  await bild(page, "r08-p4-semis-carte-fantome.jpeg");

  // Et la carte fantome, ouverte : elle designe bien le bloc sans jour.
  if (rapport.acte2_cartes_au_mosaik.length) {
    rapport.acte2_carte_ouverte = await karteOeffnen(page, NOM_SEMIS, rapport.acte2_cartes_au_mosaik[0].jour);
    await klickTexte(page, "Zuklappen");
  }

  // ---------------- ACTE 3 · RENDRE LE SOL ----------------
  await solZurueckgeben();
} catch (e) {
  rapport.ERREUR = String((e && e.stack) || e);
  process.exitCode = 1;
} finally {
  // 03.09.2026 — LE SOL SE REND MEME QUAND LA SONDE MEURT.
  if (semisGesaet && !semisGeerntet) {
    try {
      await solZurueckgeben();
      rapport.sol_rendu_par_finally = true;
    } catch (e2) {
      rapport.SOL_NON_RENDU = String((e2 && e2.stack) || e2);
      rapport.SOL_NON_RENDU_AVERTISSEMENT =
        `le semis ${NOM_SEMIS} vit peut-etre encore dans le Wochenplan de production — a supprimer a la main (mot LÖSCHEN)`;
      process.exitCode = 1;
    }
  }
  await nav.close();
}

const cible = join(REPO, "docs", "AUTOPILOT", "V10", "R08-PHANTOMKARTE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 2), "utf8");
console.log(JSON.stringify(rapport, null, 2));

/** ARRACHER LE SEMIS par la cascade normale (le mot LÖSCHEN est exige),
 *  puis relire le sol. Idempotente par `semisGeerntet` : appelee sur le
 *  chemin normal ET par le `finally` quand celui-la n'y est pas arrive. */
async function solZurueckgeben() {
  if (!page || semisGeerntet) return;
  semisGeerntet = true;
  const okCroix = await page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    const x = carte && carte.querySelector(".wm-del");
    if (!x) return false;
    x.scrollIntoView({ block: "center" }); x.click(); return true;
  }, NOM_SEMIS);
  rapport.acte3_croix_cliquee = okCroix;
  await stabil(page, { minMs: 500 });

  rapport.acte3_boite = await page.evaluate(() => {
    const m = document.querySelector(".modal-bg .modal");
    if (!m) return null;
    return { texte: (m.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300), exige_un_mot: !!m.querySelector("input[placeholder]") };
  });
  await bild(page, "r08-p5-semis-boite-suppression.jpeg");

  if (rapport.acte3_boite && rapport.acte3_boite.exige_un_mot) {
    await page.evaluate(() => {
      const inp = document.querySelector(".modal-bg .modal input[placeholder]");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, "LÖSCHEN"); inp.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await warten(400);
  }
  await page.evaluate(() => {
    const m = document.querySelector(".modal-bg .modal");
    const b = m && [...m.querySelectorAll("button")].find((x) => /löschen|OK/i.test(x.innerText || "") && !x.disabled);
    if (b) b.click();
  });
  await stabil(page);

  let reste = null;
  for (let i = 0; i < 15; i++) {
    reste = await planLesen(page, NOM_SEMIS);
    if (reste.treffer && !reste.treffer.length) break;
    await warten(1000);
  }
  rapport.acte3_sol_rendu_state_wa = reste;
  rapport.acte3_sol_rendu_mosaik = await kartenLesen(page, NOM_SEMIS);
  await bild(page, "r08-p6-sol-rendu.jpeg");

  // Contre-epreuve : l'heritee n'a pas bouge.
  rapport.acte3_heritee_intacte = await planLesen(page, NOM_HERITE);
}
