// ============================================================
//  V10 · R01 · A12 (LE TEMPS) — LE DERNIER BORD OUVERT : UNE SCHICHT A
//  CHEVAL SUR MINUIT, AU BORD DU MOIS.
//
//  DEJA MIS DE COTE DEUX FOIS POUR SATURATION MACHINE (K-0174/K-0175,
//  K-0176-K-0177 puis re-verifications sans tentative, KAMPAGNE-
//  STAND.json revier_stand.R01). CE TICK MESURE LA MACHINE AVANT TOUT
//  GESTE (0 chrome.exe concurrent, contre 7-20 lors des echecs
//  precedents) puis lance un canary de connexion (r01-a12-canary.mjs,
//  8,4 s pour se connecter — contre des timeouts de 60 s+ auparavant) :
//  la classe de blocage a disparu, la tentative reprend.
//
//  LE FAIT CHERCHE (recon deja ecrite par le tick precedent, non
//  rejouee) : src/lib/lohn.js attribue toute la duree d'une Schicht au
//  jour DECLARE du Kasten (monthKey(e.date)) et calcule la duree avec
//  `if(brut<=0)brut+=1440` quand l'heure de fin est plus petite que
//  l'heure de debut — donc une Schicht 23:00→07:00 posee sur le DERNIER
//  jour d'un mois devrait compter ENTIEREMENT dans CE mois, et ne rien
//  laisser dans le mois suivant. Ce tick le MESURE a l'ecran, il ne le
//  corrige pas (mandat de mesure).
//
//  LE JOUR CHOISI — ECRIT LE 29.08, CORRIGE LE 03.09 (tick oeil-18).
//  Ce tick portait « lundi 31.08.2026 » en dur : vrai ce jour-la (le 31
//  aout 2026 EST un lundi), faux des le 1er septembre a minuit. C'est
//  la faute que le banc v10.keine-sonde-friert-ein-datum-ein garde
//  depuis le 02.09 — K-1414 vu par l'autre bout : une sonde qui
//  vieillit rend ROUGE sans qu'une ligne de l'application ait bouge.
//  DESORMAIS le jour se lit A L'HORLOGE : le DERNIER JOUR DU MOIS
//  ECOULE (donc le 31.08.2026 quand on est en septembre 2026), le
//  lundi de SA semaine pour la barre des semaines, et sa PASTILLE
//  propre dans .k2-days (l'ancienne version cliquait toujours la
//  premiere — juste parce que ce 31 tombait un lundi). Les deux mois
//  lus descendent du meme calcul : le mois du semis, puis celui d'apres.
//
//  SECURITE (Wortlaut 174) : une Baustelle NEUVE et dediee
//  (P-R01-A12-MITTERNACHT, jamais reutilisee par un autre TEST), un
//  seul Mitarbeiter-test (P-R01-VOLLZEIT), contexte de navigateur
//  EPHEMERE (jamais le profil partage), connexion directe par compte
//  de role (coffre DPAPI) — memes mecanismes deja prouves fiables par
//  K-0155-K-0158/K-0168-K-0169 (A7, le sous-bord 401).
//
//  Usage : node scripts/v10/oeil/r01-a12-schicht-mitternacht-monatsgrenze-probe.mjs [capture.jpeg]
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, klickText, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const MA = "P-R01-VOLLZEIT";
const BAUSTELLE = "P-R01-A12-MITTERNACHT";

// 03.09.2026 (tick d'adaptation oeil-18) — LE JOUR DU SEMIS ÉTAIT FIGÉ.
// « 2026-08-31 » était vrai le 29.08, faux le 1er septembre à minuit : c'est
// exactement la faute que le banc v10.keine-sonde-friert-ein-datum-ein garde
// depuis le 02.09 (K-1414 vue par l'autre bout — une sonde qui vieillit rend
// ROUGE sans qu'une ligne de l'application ait bougé). Le bord de mois se lit
// désormais À L'HORLOGE : le DERNIER JOUR DU MOIS ÉCOULÉ (le mois qui doit
// TOUT porter) et le mois d'après (qui ne doit rien recevoir).
const JETZT = new Date();
const iso = (d) => d.toISOString().slice(0, 10);
// Date.UTC(a, m, 0) = jour 0 du mois courant = dernier jour du mois précédent.
const GRENZTAG = new Date(Date.UTC(JETZT.getFullYear(), JETZT.getMonth(), 0));
const MONATSGRENZE = iso(GRENZTAG);              // ex. « 2026-08-31 »
const MONAT_A = MONATSGRENZE.slice(0, 7);        // le mois du semis
const MONAT_B = iso(new Date(Date.UTC(GRENZTAG.getUTCFullYear(), GRENZTAG.getUTCMonth() + 1, 1))).slice(0, 7);
// Lundi = 0 … dimanche = 6 : l'index de la pastille du jour dans .k2-days.
// L'ancienne version cliquait TOUJOURS daychip[0] parce que le 31.08.2026
// tombait un lundi — un hasard du calendrier, pas une règle.
const WOCHENTAG_INDEX = (GRENZTAG.getUTCDay() + 6) % 7;
const MONTAG = iso(new Date(Date.UTC(GRENZTAG.getUTCFullYear(), GRENZTAG.getUTCMonth(),
  GRENZTAG.getUTCDate() - WOCHENTAG_INDEX)));    // le lundi de CETTE semaine
const jjmm = (d) => d.slice(8) + "." + d.slice(5, 7);
const WOCHE_LABEL = jjmm(MONTAG);                // « 31.08 » — dans la barre des semaines
const GRENZ_LABEL = jjmm(MONATSGRENZE);          // « 31.08 » — dans le tableau journalier
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const dit = (k, v) => console.log(k + " :: " + JSON.stringify(v));

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

async function anmelden(page, mail, pw) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await warten(900);
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  return dedans;
}

const setzeInput = (sel, wert) => {
  const el = document.querySelector(sel);
  if (!el) return false;
  const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, wert);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  if (el.blur) el.blur();
  return el.value === wert;
};

async function verlauf(page) {
  const t0 = Date.now();
  const role = ROLLEN.find((r) => r.drole === "master");
  const pw = geheimnis();
  const konsole = [];
  // 03.09.2026 — borne : une page qui crache en boucle faisait grossir ce
  // tableau sans fin pendant les ~4 min de la sonde. On garde les 800
  // premières lignes ; le verdict n'en lit que dix.
  page.on("console", (m) => { if (konsole.length < 800) konsole.push(m.text()); });

  const ok = await anmelden(page, role.mail, pw);
  dit("connexion_ok", ok);
  if (!ok) return { verdict: "BLOQUE", motif: "connexion" };

  let sideNavPret = false;
  for (let i = 0; i < 30 && !sideNavPret; i++) {
    await warten(700);
    sideNavPret = await page.evaluate(() => !!document.querySelector(".side-nav"));
  }
  dit("side_nav_pret", sideNavPret);
  if (!sideNavPret) return { verdict: "BLOQUE", motif: "side-nav n'apparait pas apres connexion" };

  {
    // ---------- 1) WOCHENPLAN : atteindre/creer la semaine du bord de mois ----------
    let toolbarPret = false;
    for (let essai = 0; essai < 3 && !toolbarPret; essai++) {
      await klickText(page, "Wochenplan", { genau: true });
      for (let i = 0; i < 15 && !toolbarPret; i++) {
        await warten(700);
        toolbarPret = await page.evaluate(() => !!document.querySelector(".plan-toolbar"));
      }
    }
    dit("wochenplan_rendu", toolbarPret);
    if (!toolbarPret) return { verdict: "BLOQUE", motif: "Wochenplan ne se rend pas" };

    const dateReglee = await page.evaluate(setzeInput, ".addweek input[type=date]", MONTAG);
    dit("date_addweek_reglee", dateReglee);
    await klickText(page, "+ Woche");
    await warten(1500);

    // 03.09.2026 — le libellé cherché descend de l'horloge (WOCHE_LABEL), il
    // n'est plus écrit en dur ; et l'échec NOMME les semaines vues au lieu de
    // rendre un `false` muet (leçon du mois : une sonde aveugle accuse l'app).
    const semaine = await page.evaluate((label) => {
      const sel = document.querySelector(".wp select");
      if (!sel) return { ok: false, motif: "aucun sélecteur de semaine (.wp select)", vues: [] };
      const vues = [...sel.options].map((o) => o.textContent.trim());
      const opt = [...sel.options].find((o) => o.textContent.includes(label));
      if (!opt) return { ok: false, motif: "semaine absente de la barre", vues };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: sel.value === opt.value, motif: null, vues };
    }, WOCHE_LABEL);
    dit("semaine_" + WOCHE_LABEL + "_selectionnee", semaine);
    if (!semaine.ok) {
      return { verdict: "BLOQUE", motif: `semaine du ${MONTAG} (${WOCHE_LABEL}) : ${semaine.motif}`, semaines_vues: semaine.vues.slice(0, 20) };
    }
    await warten(800);

    // ---------- 2) LA BAUSTELLE : REPRENDRE SI DEJA POSEE, SINON LA CREER ----------
    // IDEMPOTENCE (leçon payée ce tick) : un tick precedent avait deja pose
    // et confirme (partiellement) cette Baustelle avant d'echouer sur la
    // navigation Bestätigungen — relancer addB() sans verifier aurait
    // recree un DOUBLON (deja arrive trois fois de suite avant que le
    // nettoyage par cascade ne remette le sol a plat).
    const dejaPosee = await page.evaluate((titre) =>
      [...document.querySelectorAll(".wm-card")].filter((c) => c.innerText.includes(titre)).length, BAUSTELLE);
    dit("kasten_deja_present_avant_geste", dejaPosee);

    if (dejaPosee === 0) {
      await page.evaluate(() => document.querySelector(".plan-toolbar button.btn-dark")?.click());
      let k2Pret = false;
      for (let i = 0; i < 15 && !k2Pret; i++) {
        await warten(500);
        k2Pret = await page.evaluate(() => !!document.querySelector("#k2-detail .k2-name"));
      }
      dit("kasten_ouvert", k2Pret);
      if (!k2Pret) return { verdict: "BLOQUE", motif: "le detail du Kasten ne s'ouvre pas" };

      const titreOk = await page.evaluate(setzeInput, "#k2-detail .k2-name", BAUSTELLE);
      dit("titre_baustelle_pose", titreOk);

      // 03.09.2026 — la pastille du JOUR DU BORD, pas la première : le semis
      // ne tombe plus juste parce que le 31.08.2026 était un lundi.
      const pastilleCliquee = await page.evaluate((idx) => {
        const chips = [...document.querySelectorAll("#k2-detail .k2-days button.daychip")];
        if (!chips[idx]) return { ok: false, chips: chips.length };
        chips[idx].click();
        return { ok: true, chips: chips.length };
      }, WOCHENTAG_INDEX);
      dit("pastille_du_jour_de_bord", { index: WOCHENTAG_INDEX, jour: MONATSGRENZE, ...pastilleCliquee });
      await warten(600);
      const jourOuvert = pastilleCliquee.ok && await page.evaluate(() => !!document.querySelector("#k2-detail .k2-day"));
      dit("jour_de_bord_ouvert", jourOuvert);
      if (!jourOuvert) return { verdict: "BLOQUE", motif: `le jour ${MONATSGRENZE} (pastille n°${WOCHENTAG_INDEX}) ne s'active pas` };

      const zeitAvant = await page.evaluate(() => document.querySelector("#k2-detail .k2-day .k2-in.t")?.value);
      dit("uhrzeit_par_defaut", zeitAvant);
      const zeitOk = await page.evaluate(setzeInput, "#k2-detail .k2-day .k2-in.t", "23:00-07:00");
      dit("uhrzeit_23_07_posee", zeitOk);

      await page.evaluate(() => document.querySelector("#k2-detail .k2-day .btn-addp")?.click());
      await warten(600);
      const ligneOuverte = await page.evaluate(() => !!document.querySelector("#k2-detail .k2-team tbody tr"));
      dit("ligne_mitarbeiter_ouverte", ligneOuverte);
      if (!ligneOuverte) return { verdict: "BLOQUE", motif: "aucune ligne Mitarbeiter apres + Mitarbeiter" };

      // 02.09.2026, Q25 (retenue par Wilfrid, K-1525..K-1542) : « + Mitarbeiter »
      // ne PRÉ-CHOISIT plus « 100 SI » — la ligne naît sur « — Funktion — » et
      // la carte affiche « (offen) ». Une valeur VIDE ici est donc la règle du
      // soir, pas un défaut : ce tick la mesure, il ne la juge pas.
      const fonctionParDefaut = await page.evaluate(() => document.querySelector("#k2-detail .k2-team tbody tr td:nth-child(1) select")?.value);
      dit("fonction_par_defaut_q25_vide_attendu", fonctionParDefaut);

      const nomPose = await page.evaluate(setzeInput, "#k2-detail .k2-team tbody tr td:nth-child(2) input", MA);
      dit("nom_ecrit_dans_le_champ", nomPose);
      await warten(1200);
      const nomTient = await page.evaluate(() => document.querySelector("#k2-detail .k2-team tbody tr td:nth-child(2) input")?.value);
      dit("nom_apres_reaction_app", nomTient);

      const refusToast = await page.evaluate(() => {
        const ts = [...document.querySelectorAll(".toast")];
        const t = ts[ts.length - 1];
        return t ? t.innerText : null;
      });
      dit("dernier_toast_apres_affectation", refusToast);

      if (process.argv[2]) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", "v10-r01-a12-1-kasten-" + process.argv[2]), type: "jpeg", quality: 70 });

      if (!nomTient || nomTient !== MA) return { verdict: "REFUSE_A_LA_SAISIE", motif: refusToast || "nom non retenu", uhrzeit: zeitOk };

      await page.evaluate(() => document.querySelector("#k2-detail .k2-close")?.click());
      await warten(800);
    }

    // ---------- 3) BESTAETIGUNG : Ruckmeldung erfassen -> Validieren ----------
    // LECON (ce tick, DOM dumpe en direct) : chaque entree de menu est
    // <button><svg/><span>Label</span>{badge>0&&<i class=badge>N</i>}</button>
    // — un badge nombre COLLE au label rend klickText({genau:true}) aveugle
    // (« Bestätigungen1 » != « Bestätigungen »), et sans genau, le tri par
    // longueur de klickText a deja mordu une fois sur un autre bouton court.
    // On cible donc le <span> EXACT, jamais le bouton entier ni son badge :
    // .side-grp-h pour le groupe (accordeon, TOUJOURS dans le DOM, juste
    // masque par CSS quand ferme), .side-grp-items button pour l'entree.
    await page.evaluate(() => {
      const h = [...document.querySelectorAll(".side-grp-h")]
        .find((x) => ((x.querySelector("span") || {}).textContent || "").trim() === "KOMMUNIKATION");
      if (h) h.click();
    });
    await warten(700);
    let ubPret = false;
    for (let essai = 0; essai < 4 && !ubPret; essai++) {
      await page.evaluate(() => {
        const b = [...document.querySelectorAll(".side-grp-items button")]
          .find((x) => ((x.querySelector("span") || {}).textContent || "").trim() === "Bestätigungen");
        if (b) b.click();
      });
      for (let i = 0; i < 15 && !ubPret; i++) {
        await warten(700);
        ubPret = await page.evaluate(() => !!document.querySelector(".ub"));
      }
    }
    dit("bestaetigungen_rendu", ubPret);
    if (!ubPret) {
      const diag = await page.evaluate(() => ({
        titre: document.title,
        sideNav: !!document.querySelector(".side-nav"),
        texteMenu: [...document.querySelectorAll(".side-nav *")].map((e) => (e.innerText || "").trim()).filter(Boolean).slice(0, 40),
        corpsExtrait: (document.body.innerText || "").slice(0, 300),
      }));
      dit("diagnostic_bestaetigungen_absent", diag);
      if (process.argv[2]) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", "v10-r01-a12-diag-" + process.argv[2]), type: "jpeg", quality: 70 });
      return { verdict: "BLOQUE", motif: "Bestätigungen ne se rend pas" };
    }

    const zeileOuverte = await page.evaluate((ma) => {
      const rows = [...document.querySelectorAll(".ub-row")];
      const row = rows.find((r) => (r.querySelector(".ub-name b") || {}).textContent === ma);
      if (!row) return "absent";
      const btn = [...row.querySelectorAll("button")].find((b) => /Rückmeldung erfassen/.test(b.textContent));
      if (!btn) return "sans_bouton";
      btn.click();
      return "ok";
    }, MA);
    dit("panneau_rueckmeldung_ouvert", zeileOuverte);
    if (zeileOuverte !== "ok") return { verdict: "BLOQUE", motif: "ligne " + MA + " introuvable dans WER HAT NICHT BESTÄTIGT: " + zeileOuverte };
    await warten(600);

    await page.evaluate(setzeInput, ".ub-erf input.inp", "Sonde R01 A12 — Schicht à cheval sur minuit/mois, semis de campagne");
    const bestaetigt = await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".ub-erf .bst-ok")].find((b) => /Ganze Woche bestätigt/.test(b.textContent));
      if (!btn || btn.disabled) return false;
      btn.click();
      return true;
    });
    dit("ganze_woche_bestaetigt_clique", bestaetigt);
    if (!bestaetigt) return { verdict: "BLOQUE", motif: "bouton 'Ganze Woche bestätigt' absent ou desactive" };
    await warten(1500);

    const valide = await page.evaluate((ma) => {
      const rows = [...document.querySelectorAll(".ub-rk")];
      const row = rows.find((r) => (r.querySelector(".ub-rk-main b") || {}).textContent === ma);
      if (!row) return "absent";
      const btn = [...row.querySelectorAll("button")].find((b) => /Validieren.*übernehmen/.test(b.textContent));
      if (!btn) return "sans_bouton";
      btn.click();
      return "ok";
    }, MA);
    dit("validierung_einsatzleitung", valide);
    if (valide !== "ok") return { verdict: "BLOQUE", motif: "ligne " + MA + " introuvable dans VALIDIERUNG EINSATZLEITUNG: " + valide };
    await warten(1500);

    if (process.argv[2]) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", "v10-r01-a12-2-bestaetigt-" + process.argv[2]), type: "jpeg", quality: 70 });

    // ---------- 4) LECTURE : Nachweis d'aout ET de septembre pour P-R01-VOLLZEIT ----------
    const versNachweis = async () => {
      await klickText(page, "Lohn");
      await warten(1200);
      await klickText(page, "Lohn (automatisch)", { genau: true });
      await warten(1200);
      await klickText(page, "Nachweis", { genau: true });
      for (let i = 0; i < 12; i++) {
        await warten(700);
        const ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
          .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
        if (ok) return true;
      }
      return false;
    };
    const nachweisPret = await versNachweis();
    dit("nachweis_rendu", nachweisPret);
    if (!nachweisPret) return { verdict: "BLOQUE", motif: "Nachweis ne se rend pas" };

    await page.evaluate((ma) => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      const sel = s.querySelector(".kf-lt-akt select");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, ma);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }, MA);
    await warten(1000);

    // 03.09.2026 — LA CÉCITÉ DU MOIS, ICI AUSSI (K-1414, esprit de
    // scripts/v10/schirm/lohn-monat-suchen.mjs). L'ancienne version posait le
    // mois « si l'option existe » et se taisait sinon : elle lisait alors le
    // tableau du mois AFFICHÉ et l'étiquetait « août ». Le STUNDENZETTEL n'a
    // pas la barre `.mp` des mois — monatMitZeileSuchen ne s'applique pas ici —
    // mais la règle, elle, s'applique : la sonde CHOISIT son mois avant de
    // lire, et dit tout haut quand elle n'a pas pu.
    const lireJournalier = (monatCible) => page.evaluate((monatCible) => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      if (!s) return { options: [], gesetzt: false, affiche: null, motif: "section STUNDENZETTEL absente" };
      const sels = s.querySelectorAll(".kf-lt-akt select");
      const monatSel = sels[1];
      const options = monatSel ? [...monatSel.querySelectorAll("option")].map((o) => o.value) : [];
      if (!monatSel) return { options, gesetzt: false, affiche: null, motif: "sélecteur de mois absent" };
      if (!options.includes(monatCible)) {
        return { options, gesetzt: false, affiche: monatSel.value, motif: "mois absent du sélecteur" };
      }
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(monatSel, monatCible);
      monatSel.dispatchEvent(new Event("change", { bubbles: true }));
      return { options, gesetzt: monatSel.value === monatCible, affiche: monatSel.value, motif: null };
    }, monatCible);

    const aoutInfo = await lireJournalier(MONAT_A);
    dit("mois_disponibles_et_choix_" + MONAT_A, aoutInfo);
    if (!aoutInfo.gesetzt) {
      return { verdict: "BLOQUE", motif: `le mois du semis ${MONAT_A} n'a pas pu être choisi (${aoutInfo.motif}) — la sonde ne lira pas un autre mois en croyant lire celui-là`, mois_vus: aoutInfo.options };
    }
    await warten(1200);

    const lireTableauEtGesamt = () => page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
      const tr = panel ? [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt") : null;
      const gesamt = tr ? tr.querySelectorAll("td")[tr.querySelectorAll("td").length - 1].innerText.trim() : null;
      const journalier = [...s.querySelectorAll(".table-scroll table")].find((t) => {
        const th = t.querySelector("thead th");
        return th && th.innerText.trim().toUpperCase() === "TAG";
      });
      const lignes = journalier ? [...journalier.querySelectorAll("tbody tr")].map((r) => [...r.querySelectorAll("td")].map((td) => td.innerText.trim())) : null;
      return { gesamt, lignes };
    });

    const aoutTableau = await lireTableauEtGesamt();
    dit("mois_du_semis_" + MONAT_A + "_gesamt_et_lignes", aoutTableau);

    const septInfo = await lireJournalier(MONAT_B);
    dit("choix_du_mois_suivant_" + MONAT_B, septInfo);
    if (!septInfo.gesetzt) {
      return { verdict: "BLOQUE", motif: `le mois suivant ${MONAT_B} n'a pas pu être choisi (${septInfo.motif})`, mois_vus: septInfo.options };
    }
    await warten(1200);
    const septTableau = await lireTableauEtGesamt();
    dit("mois_suivant_" + MONAT_B + "_gesamt_et_lignes", septTableau);

    if (process.argv[2]) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", "v10-r01-a12-3-nachweis-" + process.argv[2]), type: "jpeg", quality: 70 });

    // Le jour du bord se cherche par son propre numéro (« 31. » quand le mois
    // en compte 31, « 30. » ou « 28. » ailleurs) : le tableau journalier
    // n'appartient plus à août.
    const jourDuBord = String(GRENZTAG.getUTCDate()) + ".";
    const ligneDuBord = aoutTableau && aoutTableau.lignes ? aoutTableau.lignes.find((l) => (l[0] || "").trim().startsWith(jourDuBord)) : null;
    const septALaLigne = septTableau && septTableau.lignes ? septTableau.lignes.some((l) => /^0?1\./.test(l[0] || "")) : false;
    const septHasNaN = septTableau && septTableau.gesamt ? /NaN|undefined/i.test(septTableau.gesamt) : false;

    return {
      verdict: "MESURE",
      jour_du_bord: MONATSGRENZE,
      mois_du_semis: MONAT_A,
      mois_suivant: MONAT_B,
      ligne_du_bord_dans_le_mois_du_semis: ligneDuBord,
      libelle_du_jour_cherche: GRENZ_LABEL,
      mois_du_semis_gesamt: aoutTableau && aoutTableau.gesamt,
      mois_suivant_gesamt: septTableau && septTableau.gesamt,
      mois_suivant_porte_une_ligne_le_01: septALaLigne,
      mois_suivant_nan_ou_undefined: septHasNaN,
      erreurs_console: konsole.filter((l) => /error|Error/.test(l)).slice(0, 10),
      ms_total: Date.now() - t0,
    };
  }
}

async function main() {
  const nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1500, height: 1050 },
  });
  let sortie;
  try {
    const ctx = await nav.createBrowserContext();
    const page = await ctx.newPage();
    sortie = await verlauf(page);
  } catch (e) {
    sortie = { verdict: "ERREUR", motif: String(e).slice(0, 500) };
  } finally {
    await nav.close();
  }
  dit("VERDICT", sortie);
  process.exitCode = sortie.verdict === "MESURE" ? 0 : 1;
}

main().catch((e) => { console.error("ERREUR", String(e).slice(0, 500)); process.exitCode = 2; });
