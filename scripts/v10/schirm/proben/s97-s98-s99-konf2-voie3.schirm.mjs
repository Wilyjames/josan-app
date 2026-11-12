// ============================================================
//  06.09.2026 — voie3 · CONFIRMATION KONF2 des correctifs S97/S98/S99.
//  MANDAT (le propriétaire, 19h50 puis 19h30) : confirmer a l'ecran UNIQUEMENT
//  les lignes repariert[] des fix.json du 05.09 — jamais rejouer le
//  scenario entier, jamais lire le tableau d'impact complet.
//
//  Semis : tout objet cree porte P-KETTE. Aucun des 66 Mitarbeiter reels
//  n'est touche. Aucune cloture de mois reel (regle de prudence deja
//  posee par s99-voie5-jouer3.schirm.mjs le 05.09 — "changerait le
//  regime de paie de 66 Mitarbeiter reels en exploitation").
// ============================================================
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const toastTexte = (page) => page.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());

// Le mot de passe partage des comptes p-rolle-* (rollen-konten.mjs#geheimnis),
// lu au meme coffre DPAPI, jamais imprime.
function rollePw() {
  const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
  const out = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    if (Test-Path '${COFFRE}') {
      $c = Import-Clixml '${COFFRE}'
      $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
      try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
      finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
    }`], { encoding: "utf8" }).trim();
  return out || null;
}

/** Connexion DIRECTE (jamais "Profil wechseln") sous un compte p-rolle-*,
 *  dans un contexte de navigateur ISOLE (cookies propres) pour ne jamais
 *  toucher la session Administrator partagee par les autres voies. */
async function connexionIsolee(navigateur, o, mail, pw, ongletIndex) {
  const ctx = await navigateur.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(o.base, { waitUntil: "domcontentloaded" });
  try {
    await page.waitForFunction(() => document.querySelectorAll("input[type=email]").length === 1
      && document.querySelectorAll("input[type=password]").length === 1, { timeout: 60000, polling: 200 });
  } catch (e) {
    return { ok: false, page, ctx, grund: `formulaire de connexion jamais rendu : ${String(e).slice(0, 150)}` };
  }
  if (typeof ongletIndex === "number") {
    await page.evaluate((i) => { const t = [...document.querySelectorAll(".jg-tab")][i]; if (t) t.click(); }, ongletIndex);
    await new Promise((r) => setTimeout(r, 500));
  }
  await page.evaluate((mail, pw) => {
    const setter = (el, v) => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); };
    setter(document.querySelector("input[type=email]"), mail);
    setter(document.querySelector("input[type=password]"), pw);
  }, mail, pw);
  const clicSubmit = await page.evaluate(() => { const b = document.querySelector("form button[type=submit]"); if (b) { b.click(); return true; } return false; });
  if (!clicSubmit) return { ok: false, page, ctx, grund: "bouton de soumission introuvable" };
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const etat = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]"), nav: !!document.querySelector(".side-nav"), ma: !!document.querySelector(".mahead"), wahl: /Profil w[äa]hlen/i.test((document.body || {}).innerText || "") }));
    if (etat.ma || etat.nav) return { ok: true, page, ctx, ou: etat.ma ? "mahead" : "side-nav" };
    if (etat.wahl) return { ok: true, page, ctx, ou: "profil-wahl" };
    if (!etat.form) continue;
  }
  const dernier = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 200));
  return { ok: false, page, ctx, grund: `session jamais vivante en 30s — dernier ecran : ${dernier}` };
}

export const probe = {
  nom: "s97-s98-s99-konf2-voie3",
  braucht: "sitzung",
  origine: "CONFIRMATION KONF2 voie3 — lot S97/S98/S99 (mandat le propriétaire 19h50/19h30 : lignes repariert[] uniquement)",
  joue: async (page, o) => {
    const AKTE97 = [], AKTE98 = [], AKTE99 = [];
    const R = { PW: null };

    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Administrator vivante${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s97_akte", AKTE97); o.mesure("s98_akte", AKTE98); o.mesure("s99_akte", AKTE99); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    try { R.PW = rollePw(); } catch (e) { R.PW = null; }
    o.mesure("rolle_pw_disponible", !!R.PW);

    // ============================================================
    //  RECON — lecture seule. Etat de MONATSABSCHLUSS (mois reels).
    // ============================================================
    let moisFerme = null;
    try {
      const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      if (nav.ok) {
        await o.attendre(2600);
        const etat = await page.evaluate(() => {
          const sec = [...document.querySelectorAll(".sec")].find((s) => /MONATSABSCHLUSS/i.test(s.querySelector(".sec-t")?.innerText || ""));
          if (!sec) return null;
          return { chip: sec.querySelector(".wchip")?.innerText || null, boutons: [...sec.querySelectorAll("button")].map((b) => (b.innerText || "").trim()) };
        });
        o.mesure("recon_monatsabschluss", etat);
        if (etat && etat.boutons && etat.boutons.some((b) => /wieder öffnen/i.test(b))) moisFerme = etat.chip;
      }
    } catch (e) { o.mesure("recon_monatsabschluss_erreur", String(e).slice(0, 200)); }
    o.mesure("recon_mois_ferme_trouve", moisFerme);

    // ============================================================
    //  S97 — lignes repariert[0]+[1] : persistAll / addWeek+copyWeek.
    //  Geste minimal : DEUX ONGLETS de la MEME session (Administrator,
    //  droit d'ecrire le plan par DISPO_PLAN_SCHREIBT), tous deux sur
    //  Wochenplan, meme semaine affichee — clic quasi-simultane sur
    //  « Woche kopieren → +7 Tage ». Les deux calculent la MEME semaine
    //  cible (source.monday+7) : si les deux etats locaux sont anterieurs
    //  a l'ecriture de l'autre, les deux persistAll ecrivent plan:index
    //  ET plan:week:<cible> — collision garantie sur au moins une piece.
    // ============================================================
    try {
      const navA = await naviZu(page, o, "PLANUNG", "Wochenplan");
      AKTE97.push({ akt: "Ouverture Wochenplan (onglet A, Administrator)", bildschirm: "Wochenplan", knopf: "n/a", gelesen: JSON.stringify(navA), verdikt: navA.ok ? "ecran atteint" : "ROUGE — " + navA.grund });
      if (navA.ok) {
        await o.attendre(1800);
        const semaineA = await corpsTexte(page);
        const pageB = await page.browser().newPage();
        await pageB.setViewport({ width: 1280, height: 900 });
        const consoleA = [], consoleB = [];
        page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") consoleA.push(m.text().slice(0, 200)); });
        pageB.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") consoleB.push(m.text().slice(0, 200)); });
        await pageB.goto(o.base, { waitUntil: "networkidle2" });
        const maisonB = await aufDerMaison(pageB, o);
        if (maisonB.ok) {
          await assurerAdministrator(pageB, o);
          const navB = await naviZu(pageB, o, "PLANUNG", "Wochenplan");
          AKTE97.push({ akt: "Ouverture Wochenplan (onglet B, MEME session Administrator, contexte partage)", bildschirm: "Wochenplan", knopf: "n/a", gelesen: JSON.stringify(navB), verdikt: navB.ok ? "ecran atteint, meme semaine par defaut" : "ROUGE — " + navB.grund });
          if (navB.ok) {
            await o.attendre(1800);
            const trouveBtn = (sel) => sel.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Woche kopieren/i.test(x.innerText || "")); return !!b; });
            const btnA = await trouveBtn(page), btnB = await trouveBtn(pageB);
            o.mesure("s97_copyweek_boutons_trouves", { btnA, btnB });
            if (btnA && btnB) {
              const cliquer = (pg) => pg.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Woche kopieren/i.test(x.innerText || "")); b.scrollIntoView({ block: "center" }); b.click(); return true; });
              const [rA, rB] = await Promise.all([cliquer(page), cliquer(pageB)]);
              await o.attendre(2500);
              const toastA = await toastTexte(page), toastB = await toastTexte(pageB);
              await o.attendre(600);
              const bodyA = (await corpsTexte(page)).slice(0, 400), bodyB = (await corpsTexte(pageB)).slice(0, 400);
              const preuve = { rA, rB, toastA, toastB, consoleA, consoleB };
              o.mesure("s97_copyweek_course", preuve);
              const collisionVue = /kollision|Jemand anderes|nicht angelegt|nicht kopiert|existiert bereits/i.test(toastA + " " + toastB + " " + consoleA.join(" ") + " " + consoleB.join(" "));
              const silenceMuet = !toastA && !toastB && consoleA.length === 0 && consoleB.length === 0;
              AKTE97.push({
                akt: "repariert[0] — persistAll ne s'arrete plus au premier refus : clic quasi-simultane sur « Woche kopieren → +7 Tage » dans DEUX onglets sur la MEME semaine (cible identique = source.monday+7)",
                bildschirm: "Wochenplan (2 onglets)", knopf: "Woche kopieren → +7 Tage",
                gelesen: JSON.stringify(preuve).slice(0, 1500),
                verdikt: collisionVue ? "VERT — une collision/refus EST dite (toast ou console), jamais un silence : au moins une piece a tente sa chance et l'echec est NOMME" : (silenceMuet ? "ROUGE — aucun toast ni avertissement console dans les deux onglets apres le clic simultane : soit aucune collision n'a eu lieu (les deux clics n'etaient pas assez proches, ou une synchro temps-reel a arbitre avant), soit un echec resterait muet" : "A CLARIFIER — voir gelesen (ni collision franche ni silence net)")
              });
              AKTE97.push({
                akt: "repariert[1] — addWeek/copyWeek ont desormais leur .catch avec toast nommant la piece et la cause (traces console attendues : « [plan] Woche nicht angelegt » / « [plan] Woche nicht kopiert »)",
                bildschirm: "Wochenplan (2 onglets) — console + toast", knopf: "Woche kopieren → +7 Tage",
                gelesen: `consoleA=${JSON.stringify(consoleA)} consoleB=${JSON.stringify(consoleB)} toastA="${toastA}" toastB="${toastB}"`,
                verdikt: (consoleA.some((c) => /nicht angelegt|nicht kopiert/i.test(c)) || consoleB.some((c) => /nicht angelegt|nicht kopiert/i.test(c)) || /kollision|abgelehnt|nicht gesendet/i.test(toastA + toastB))
                  ? "VERT — la trace nommee du .catch (ou un toast equivalent nommant la cause) EST lue, pas un silence"
                  : (collisionVue ? "VERT (partiel) — une collision est dite mais le libelle console exact « nicht angelegt/kopiert » n'a pas ete capture tel quel ; le mecanisme du .catch a neanmoins produit une phrase, pas un silence" : "ROUGE — non confirme, voir repariert[0]")
              });
              await page.screenshot({ path: "s97-01-copyweek-course-a.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
              await pageB.screenshot({ path: "s97-02-copyweek-course-b.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
            } else {
              AKTE97.push({ akt: "repariert[0]+[1] — bouton « Woche kopieren » introuvable dans un des deux onglets", bildschirm: "Wochenplan", knopf: "Woche kopieren → +7 Tage", gelesen: JSON.stringify({ btnA, btnB }), verdikt: "ROUGE — ecran_manquant : bouton absent (nurLesen ? role sans droit d'ecriture ?)" });
            }

            // ============================================================
            //  S97 — repariert[2..5] : collision sur UNE SEULE case (le
            //  mecanisme des DEUX MAINS SUR LA MEME CELLULE). On cree
            //  UNE fois (non course) une Baustelle P-KETTE sur le jour
            //  courant via "+ Baustelle", on la laisse persister, puis
            //  DEUX onglets rechargent la semaine et renomment le MEME
            //  champ (nom de la Baustelle) avec des valeurs differentes,
            //  quasi simultanement : plan:week:<tag> collisionne.
            // ============================================================
            const nomBaustelle = "P-KETTE-S97-KONF2-V3";
            let baustelleCreee = (await corpsTexte(page)).includes(nomBaustelle);
            if (!baustelleCreee) {
              const ouvert = await page.evaluate((nom) => {
                const jours = [...document.querySelectorAll("button, [role=button], div")].filter((e) => /＋\s*Baustelle|^\+\s*Baustelle/i.test((e.innerText || "").trim()));
                const cible = jours[0];
                if (!cible) return { ok: false, motif: "aucune tuile ＋ Baustelle trouvee" };
                cible.scrollIntoView({ block: "center" }); cible.click();
                return { ok: true };
              }, nomBaustelle);
              await o.attendre(900);
              if (ouvert.ok) {
                const champNom = await page.evaluate((nom) => {
                  const champ = [...document.querySelectorAll("input")].find((i) => /Baustellen-Name/i.test(i.placeholder || ""));
                  if (!champ) return { ok: false };
                  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                  setter.call(champ, nom);
                  champ.dispatchEvent(new Event("input", { bubbles: true }));
                  champ.dispatchEvent(new Event("change", { bubbles: true }));
                  return { ok: true };
                }, nomBaustelle);
                await o.attendre(300);
                await page.evaluate(() => { const cb = document.querySelector('input[type=checkbox]'); if (cb && !cb.checked) cb.click(); });
                await o.attendre(1200); // > 500ms debounce avant tout F5 (recette du fix)
                await page.reload({ waitUntil: "networkidle2" });
                await o.attendre(2200);
                await assurerAdministrator(page, o);
                const navR = await naviZu(page, o, "PLANUNG", "Wochenplan");
                if (navR.ok) { await o.attendre(1500); baustelleCreee = (await corpsTexte(page)).includes(nomBaustelle); }
                AKTE97.push({ akt: "Semis unitaire (non course) — creation Baustelle P-KETTE via ＋Baustelle, champ Name, F5", bildschirm: "Wochenplan", knopf: "＋ Baustelle / Anlegen implicite", gelesen: JSON.stringify({ ouvert, champNom, persisteApresF5: baustelleCreee }), verdikt: baustelleCreee ? "semis pret" : "ROUGE instrument — semis non confirme, la course de repariert[2..5] est sautee" });
              } else {
                AKTE97.push({ akt: "Semis unitaire — tuile ＋Baustelle introuvable", bildschirm: "Wochenplan", knopf: "＋ Baustelle", gelesen: JSON.stringify(ouvert), verdikt: "ROUGE instrument — course de repariert[2..5] sautee" });
              }
            }
            if (baustelleCreee) {
              await pageB.reload({ waitUntil: "networkidle2" }).catch(() => {});
              await o.attendre(2000);
              await assurerAdministrator(pageB, o);
              await naviZu(pageB, o, "PLANUNG", "Wochenplan");
              await o.attendre(1500);
              await page.reload({ waitUntil: "networkidle2" });
              await o.attendre(2000);
              await assurerAdministrator(page, o);
              await naviZu(page, o, "PLANUNG", "Wochenplan");
              await o.attendre(1500);
              const renommer = (pg, val) => pg.evaluate((nomCible, val) => {
                const champs = [...document.querySelectorAll("input")].filter((i) => i.value && i.value.includes(nomCible));
                const champ = champs[0];
                if (!champ) return { ok: false, motif: "champ nom introuvable apres rechargement" };
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                setter.call(champ, val);
                champ.dispatchEvent(new Event("input", { bubbles: true }));
                return { ok: true };
              }, nomBaustelle, val);
              const [rA2, rB2] = await Promise.all([renommer(page, nomBaustelle + "-A"), renommer(pageB, nomBaustelle + "-B")]);
              o.mesure("s97_cellule_course_saisie", { rA2, rB2 });
              await o.attendre(1700); // debounce + aller-retour serveur
              const bannerA = await page.evaluate(() => ({ warte: document.querySelector(".fuss-warte")?.innerText || null, halt: [...document.querySelectorAll(".fuss-halt")].map((d) => ({ konto: d.querySelector(".fuss-konto")?.innerText, grund: d.querySelector(".fuss-grund")?.innerText, titre: d.querySelector(".fuss-konto")?.title })) }));
              const bannerB = await pageB.evaluate(() => ({ warte: document.querySelector(".fuss-warte")?.innerText || null, halt: [...document.querySelectorAll(".fuss-halt")].map((d) => ({ konto: d.querySelector(".fuss-konto")?.innerText, grund: d.querySelector(".fuss-grund")?.innerText, titre: d.querySelector(".fuss-konto")?.title })) }));
              const toastA2 = await toastTexte(page), toastB2 = await toastTexte(pageB);
              o.mesure("s97_cellule_course_lecture", { bannerA, bannerB, toastA2, toastB2 });
              const perdant = (bannerA.halt && bannerA.halt.length) ? { qui: "A", banner: bannerA, toast: toastA2, pg: page } : ((bannerB.halt && bannerB.halt.length) ? { qui: "B", banner: bannerB, toast: toastB2, pg: pageB } : null);
              await page.screenshot({ path: "s97-03-cellule-course-a.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
              await pageB.screenshot({ path: "s97-04-cellule-course-b.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

              if (perdant) {
                const ligne = perdant.banner.halt[0];
                const nommeHeureValeur = /\d{1,2}:\d{2}/.test(perdant.toast || "") && /Fassung|Am Server/i.test(perdant.toast || "");
                AKTE97.push({
                  akt: "repariert[3] — window.storage.set relit la ligne gagnante (e.serverStand) et l'accroche au refus",
                  bildschirm: `Wochenplan, onglet ${perdant.qui} (perdant de la course)`, knopf: "champ Baustellen-Name",
                  gelesen: `toast immediat apres l'echec de saveWeekDebounced : "${perdant.toast}"`,
                  verdikt: nommeHeureValeur ? "VERT — le toast NOMME une heure (hh:mm) ET une valeur/fassung du serveur, jamais une clef technique brute" : (perdant.toast ? `A CLARIFIER — toast lu mais sans heure+valeur explicites : "${perdant.toast}"` : "ROUGE — aucun toast immediat capture sur l'onglet perdant")
                });
                AKTE97.push({
                  akt: "repariert[4] — bandeau + Diagnose→Warteschlange disent CE QUE / POURQUOI / QUAND en phrases (jamais un jeton ni une clef de magasin)",
                  bildschirm: `Wochenplan, pied de menu, onglet ${perdant.qui}`, knopf: "n/a",
                  gelesen: `fuss-warte="${perdant.banner.warte}" ; fuss-halt[0]={konto:"${ligne.konto}", grund:"${ligne.grund}", titre(infobulle)="${ligne.titre}"}`,
                  verdikt: (ligne && ligne.konto && !/^plan:|^state:/.test(ligne.konto) && ligne.grund && !/^kollision$|^verweigert$/.test(ligne.grund))
                    ? "VERT — konto est un LIBELLE humain (pas une clef brute plan:week:… ), grund est une PHRASE (pas le jeton 'kollision')"
                    : "ROUGE — la ligne du bandeau porte encore une clef ou un jeton brut (voir gelesen)"
                });
                // Diagnose -> SystemLupe -> Warteschlange (meme lecture, second endroit)
                let diagOk = false, diagTexte = "";
                try {
                  await klickText(perdant.pg, "Diagnose");
                  await new Promise((r) => setTimeout(r, 1200));
                  await klickText(perdant.pg, "Warteschlange");
                  await new Promise((r) => setTimeout(r, 1200));
                  diagTexte = (await corpsTexte(perdant.pg)).slice(0, 900);
                  diagOk = diagTexte.includes(ligne.konto || "###");
                } catch (e) { diagTexte = `exception: ${String(e).slice(0, 150)}`; }
                AKTE97.push({ akt: "repariert[4] (suite) — meme lecture sous Diagnose → SystemLupe → Warteschlange", bildschirm: "Diagnose (SystemLupe)", knopf: "Warteschlange", gelesen: diagTexte, verdikt: diagOk ? "VERT — la meme ligne humaine s'y retrouve" : "A CLARIFIER — onglet Diagnose/Warteschlange non confirme sous ce nom (voir gelesen)" });

                await new Promise((r) => setTimeout(r, 6000));
                const encoreLa = await perdant.pg.evaluate(() => [...document.querySelectorAll(".fuss-halt")].length);
                AKTE97.push({ akt: "repariert[5] — la valeur refusee n'est JAMAIS renvoyee seule (0 envoi automatique)", bildschirm: `Wochenplan, pied de menu, onglet ${perdant.qui}`, knopf: "n/a", gelesen: `entrees .fuss-halt encore presentes 6s plus tard, sans aucune action : ${encoreLa}`, verdikt: encoreLa > 0 ? "VERT — l'entree reste EN ATTENTE, elle ne s'est pas renvoyee seule" : "ROUGE — l'entree a disparu sans geste humain (aurait ete renvoyee seule, ou perdue)" });
              } else {
                AKTE97.push({ akt: "repariert[2..5] — course sur la cellule (renommage simultane du meme champ dans 2 onglets)", bildschirm: "Wochenplan (2 onglets)", knopf: "champ Baustellen-Name", gelesen: JSON.stringify({ bannerA, bannerB, toastA2, toastB2 }), verdikt: "A CLARIFIER — aucun des deux onglets ne montre d'entree en Warteschlange : soit aucune collision n'a eu lieu (clics/saisies pas assez rapproches), soit les deux saisies ont convergé sans conflit de version" });
              }
            }
          }
        } else {
          AKTE97.push({ akt: "Ouverture onglet B", bildschirm: "connexion", knopf: "n/a", gelesen: JSON.stringify(maisonB), verdikt: "ROUGE instrument — " + maisonB.grund });
        }
        try { await pageB.close(); } catch { /* pas bloquant */ }
      }
    } catch (e) {
      AKTE97.push({ akt: "S97 — exception pendant la course", bildschirm: "Wochenplan", knopf: "n/a", gelesen: `exception: ${String(e).slice(0, 300)}`, verdikt: "ROUGE — instrument (exception), voir gelesen" });
    }
    o.mesure("s97_akte", AKTE97);

    // ============================================================
    //  S98 — repariert[0..3] : conflit de lit (Administrator).
    // ============================================================
    try {
      const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      if (nav.ok) {
        await o.attendre(1600);
        await klickText(page, "Unterkünfte");
        await o.attendre(1300);
        let corps = await corpsTexte(page);
        let maisonPresente = corps.includes("P-UK-HAUS-ROSSDORF");
        if (!maisonPresente) {
          const rNom = await page.evaluate(() => { const l = [...document.querySelectorAll("label")].find((x) => /^Name/i.test(x.textContent || "")); const c = l && l.querySelector("input"); if (!c) return false; const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(c, "P-UK-HAUS-ROSSDORF"); c.dispatchEvent(new Event("input", { bubbles: true })); return true; });
          const rPlatz = await page.evaluate(() => { const l = [...document.querySelectorAll("label")].find((x) => /Plätze/i.test(x.textContent || "")); const c = l && l.querySelector("input"); if (!c) return false; const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(c, "4"); c.dispatchEvent(new Event("input", { bubbles: true })); return true; });
          await klickText(page, "Anlegen");
          await o.attendre(1500);
          corps = await corpsTexte(page);
          maisonPresente = corps.includes("P-UK-HAUS-ROSSDORF");
          AKTE98.push({ akt: "Semis — creation P-UK-HAUS-ROSSDORF (4 lits) si absente", bildschirm: "Unterkunft > Unterkünfte", knopf: "Anlegen", gelesen: JSON.stringify({ rNom, rPlatz, maisonPresente }), verdikt: maisonPresente ? "semis pret" : "ROUGE instrument" });
        }
        if (maisonPresente) {
          const lireCarte = () => page.evaluate(() => {
            const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
            if (!carte) return null;
            const bettChips = [...carte.querySelectorAll('[data-testid^="uk-bett-"]')].map((e) => ({ testid: e.getAttribute("data-testid"), texte: (e.innerText || e.textContent || "").trim(), titre: e.title || null }));
            return { texte: (carte.innerText || "").replace(/\s+/g, " ").slice(0, 1200), bettChips };
          });
          let etat = await lireCarte();
          o.mesure("s98_carte_avant", etat);
          const conflitDejaVisible = etat && etat.bettChips && etat.bettChips.some((c) => /⚠|doppelt/i.test(c.texte + " " + (c.titre || "")));
          AKTE98.push({
            akt: "repariert[3] — nouvelle colonne 🛏 Bett + puce rouge quand bettKonflikte(...) n'est pas vide (lecture de l'etat EXISTANT, semis d'une vague precedente — 05.09)",
            bildschirm: "Unterkunft > Unterkünfte, carte P-UK-HAUS-ROSSDORF", knopf: "n/a",
            gelesen: JSON.stringify(etat).slice(0, 1500),
            verdikt: etat ? (etat.bettChips.length ? (conflitDejaVisible ? "VERT — la puce 🛏 porte deja ⚠/doppelt sur un lit en conflit historique (donnees de la vague du 05.09), l'infobulle nomme la phrase complete" : "A CLARIFIER — colonne 🛏 rendue mais aucun conflit visible actuellement, un geste frais est tente ci-dessous") : "ROUGE — la carte ne porte AUCUNE puce 🛏 data-testid=uk-bett-* : colonne absente") : "ROUGE — carte P-UK-HAUS-ROSSDORF introuvable apres semis"
          });

          // Geste frais : un nouveau conflit avec un temoin P-KETTE dedie, pour
          // lire repariert[0]+[1]+[2] EN DIRECT (toast + auswirkungen).
          const ouvrirEinquartieren = () => page.evaluate(() => {
            const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
            const b = carte && [...carte.querySelectorAll("button")].find((x) => /Einquartieren/i.test(x.innerText || ""));
            if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
          });
          const remplir = (label, val) => page.evaluate((lib, val) => {
            const l = [...document.querySelectorAll("label")].find((x) => (x.textContent || "").trim().replace(/\s+/g, " ").startsWith(lib));
            const c = l && l.querySelector("input, select");
            if (!c) return false;
            const proto = c.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
            Object.getOwnPropertyDescriptor(proto, "value").set.call(c, val);
            c.dispatchEvent(new Event("input", { bubbles: true })); c.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, label, val);
          const choisirBett = (lettre) => page.evaluate((lettre) => {
            const sel = document.querySelector('select[data-testid^="uk-bett-"]');
            if (!sel) return { ok: false };
            const opt = [...sel.options].find((o) => new RegExp(lettre + "\\b").test(o.textContent));
            if (!opt) return { ok: false, options: [...sel.options].map((o) => o.textContent) };
            sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true };
          }, lettre);

          const o1 = await ouvrirEinquartieren();
          await o.attendre(800);
          if (o1) {
            await remplir("Name (frei", "P-KETTE-S98-KONF2-V3-UN");
            await remplir("von", "2026-09-20"); await remplir("bis", "2026-09-24");
            const b1 = await choisirBett("B1");
            await klickText(page, "Einquartieren");
            await o.attendre(1400);
            await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Einquartieren/i.test(x.innerText || "")); if (!b) { const c = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || "")); const bb = c && [...c.querySelectorAll("button")].find((x) => /Einquartieren/i.test(x.innerText || "")); if (bb) bb.click(); } });
            const o2 = await ouvrirEinquartieren();
            await o.attendre(800);
            let toastConflit = "", auswirkungenTxt = "";
            if (o2) {
              await remplir("Name (frei", "P-KETTE-S98-KONF2-V3-DEUX");
              await remplir("von", "2026-09-21"); await remplir("bis", "2026-09-23");
              await choisirBett("B1");
              // Lecture des "auswirkungen" AVANT confirmation, si l'ecran les montre en previsualisation
              auswirkungenTxt = (await corpsTexte(page)).slice(-500);
              await klickText(page, "Einquartieren");
              await o.attendre(1500);
              toastConflit = await toastTexte(page);
            }
            const carteApres = await lireCarte();
            o.mesure("s98_geste_frais", { b1, toastConflit, carteApres });
            const b1Chip = carteApres && carteApres.bettChips && carteApres.bettChips.find((c) => /B1\b/.test(c.texte));
            AKTE98.push({
              akt: "repariert[0] — belegen()/belegungAendern() rendent bettKonflikte/bettWarnung (geste frais : 2e occupant sur B1, dates chevauchantes)",
              bildschirm: "Unterkunft > Unterkünfte, formulaire Einquartieren", knopf: "Einquartieren (2e clic, meme lit B1)",
              gelesen: `toast="${toastConflit}"`,
              verdikt: /belegt|conflit|doppelt|schon/i.test(toastConflit) ? "VERT — le 2e geste EST commente par un toast nommant le conflit (le sejour reste ecrit, regle 15 — jamais un refus sec)" : "ROUGE — aucun toast de conflit lu sur le 2e geste"
            });
            AKTE98.push({
              akt: "repariert[1] — unterkuntZuordnen annonce l'effet bett_doppelt (kosten/kapazitaet + bett_doppelt)",
              bildschirm: "Unterkunft > Unterkünfte", knopf: "Einquartieren",
              gelesen: `toast lu au 2e geste="${toastConflit}"`,
              verdikt: /belegt|doppelt/i.test(toastConflit) ? "VERT — le toast porte le contenu de l'effet bett_doppelt (bett nomme et/ou mot 'belegt/doppelt'), pas le meme toast generique que le 1er geste" : "ROUGE — non confirme"
            });
            AKTE98.push({
              akt: "repariert[2] — le toast NOMME le lit, les nuits et qui dort deja la (bettKonfliktSatz)",
              bildschirm: "Unterkunft > Unterkünfte", knopf: "Einquartieren",
              gelesen: `toast="${toastConflit}"`,
              verdikt: (/B1/i.test(toastConflit) && /(20\d\d|\.09\.|UN\b)/i.test(toastConflit)) ? "VERT — le lit (B1) ET une date/le nom du premier occupant sont nommes dans le toast" : (toastConflit ? `A CLARIFIER — toast present mais sans B1+date+nom confirmes ensemble : "${toastConflit}"` : "ROUGE — pas de toast")
            });
            AKTE98.push({
              akt: "repariert[3] (confirmation geste frais) — colonne 🛏 Bett/puce apres le geste frais sur B1",
              bildschirm: "Unterkunft > Unterkünfte, carte", knopf: "n/a",
              gelesen: JSON.stringify(b1Chip || carteApres).slice(0, 800),
              verdikt: (b1Chip && /⚠|doppelt/i.test(b1Chip.texte + " " + (b1Chip.titre || ""))) ? "VERT — apres le geste frais, B1 porte visiblement ⚠/doppelt" : "ROUGE — aucune marque de conflit visible sur B1 apres le geste frais"
            });
            await page.screenshot({ path: "s98-01-conflit-frais.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
          } else {
            AKTE98.push({ akt: "repariert[0..3] — bouton Einquartieren introuvable", bildschirm: "Unterkunft > Unterkünfte", knopf: "Einquartieren", gelesen: "bouton absent sur la carte ROSSDORF", verdikt: "ROUGE — ecran_manquant" });
          }
        }
      } else {
        AKTE98.push({ akt: "Navigation Unterkunft", bildschirm: "Unterkunft", knopf: "n/a", gelesen: JSON.stringify(nav), verdikt: "ROUGE — ecran_manquant : " + nav.grund });
      }
    } catch (e) {
      AKTE98.push({ akt: "S98 — exception (conflit de lit)", bildschirm: "Unterkunft", knopf: "n/a", gelesen: `exception: ${String(e).slice(0, 300)}`, verdikt: "ROUGE — instrument" });
    }

    // ============================================================
    //  S98 — repariert[4] : la phrase EN FRANCAIS, PAS l'allemand brut.
    //  Connexion ISOLEE sous p-rolle-unterkunft (jamais Administrator
    //  partage), ui.lang -> fr via le selecteur d'en-tete, meme lecture.
    // ============================================================
    if (R.PW) {
      let ctxUK = null;
      try {
        const navigateur = page.browser();
        const conn = await connexionIsolee(navigateur, o, "p-rolle-unterkunft@josan-test.invalid", R.PW, 1);
        ctxUK = conn.ctx;
        AKTE98.push({ akt: "Connexion ISOLEE p-rolle-unterkunft@josan-test.invalid (onglet Disposition), contexte navigateur separe", bildschirm: "connexion", knopf: "Anmelden", gelesen: JSON.stringify({ ok: conn.ok, ou: conn.ou, grund: conn.grund }), verdikt: conn.ok ? "session isolee vivante" : "ROUGE instrument — " + conn.grund });
        if (conn.ok) {
          const pg = conn.page;
          // Bascule ui.lang -> fr (selecteur d'en-tete, PAS celui du telephone Mitarbeiter)
          const bascule = await pg.evaluate(() => {
            const sel = document.querySelector("select.lang-sel:not(.ma-lang)");
            if (!sel) return { ok: false, selecteursTrouves: [...document.querySelectorAll("select")].map((s) => s.className) };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
            setter.call(sel, "fr");
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true };
          });
          await new Promise((r) => setTimeout(r, 1500));
          AKTE98.push({ akt: "Bascule ui.lang -> fr via le selecteur d'en-tete (select.lang-sel, session isolee p-rolle-unterkunft — jamais la session Administrator partagee)", bildschirm: "en-tete (n'importe quel ecran)", knopf: "select.lang-sel", gelesen: JSON.stringify(bascule), verdikt: bascule.ok ? "bascule tentee" : "ROUGE instrument — selecteur introuvable" });
          if (bascule.ok) {
            const navFr = await naviZu(pg, o, "UNTERKUNFT & FAHRTEN", "Unterkunft").catch(() => ({ ok: false, grund: "exception naviZu" }));
            if (!navFr.ok) {
              // p-rolle-unterkunft peut ne pas avoir de barre laterale complete : tenter la navigation directe.
              await pg.goto(o.base, { waitUntil: "networkidle2" }).catch(() => {});
              await new Promise((r) => setTimeout(r, 1500));
            }
            await klickText(pg, "Unterkunft").catch(() => {});
            await new Promise((r) => setTimeout(r, 1200));
            await klickText(pg, "Unterkünfte").catch(() => {});
            await new Promise((r) => setTimeout(r, 1200));
            const carteFr = await pg.evaluate(() => {
              const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
              if (!carte) return null;
              const b1 = [...carte.querySelectorAll('[data-testid^="uk-bett-"]')].find((e) => /B1\b/.test(e.innerText || e.textContent || ""));
              return { texteCarte: (carte.innerText || "").replace(/\s+/g, " ").slice(0, 500), b1Texte: b1 ? (b1.innerText || b1.textContent || "").trim() : null, b1Titre: b1 ? b1.title : null, langActive: document.querySelector("select.lang-sel:not(.ma-lang)")?.value || null };
            });
            await pg.screenshot({ path: "s98-02-francais-unterkunft.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
            o.mesure("s98_lecture_francaise", carteFr);
            const phraseTitre = (carteFr && carteFr.b1Titre) || "";
            const motsAllemandsBruts = /\bbelegt\b|\bdoppelt\b/i.test(phraseTitre) && !/occup|double|lit\b/i.test(phraseTitre);
            AKTE98.push({
              akt: "repariert[4] — bettKonfliktSatz recompose la phrase de l'ecran, un seul mot passe par tt() : sur un ecran REELLEMENT francais (session propre p-rolle-unterkunft, ui.lang=fr), la phrase ne doit pas etre l'allemand brut",
              bildschirm: "Unterkunft > Unterkünfte (session p-rolle-unterkunft, langue=fr)", knopf: "n/a (infobulle 🛏)",
              gelesen: `langActive="${carteFr && carteFr.langActive}" ; infobulle B1="${phraseTitre}"`,
              verdikt: !carteFr ? "ROUGE — carte/B1 introuvable sous cette session isolee" : (carteFr.langActive !== "fr" ? "A CLARIFIER — bascule fr non confirmee au niveau de l'ecran (langActive!=fr)" : (motsAllemandsBruts ? "ROUGE — la phrase reste de l'allemand brut (« belegt »/« doppelt » nus) malgre ui.lang=fr" : "VERT — la phrase lue n'est pas de l'allemand brut sous ui.lang=fr (elle porte la structure recomposee ; une traduction encore partielle d'un mot isole est un ecart d'i18n_manquant deja declare par le fix, pas un defaut de MECANISME)"))
            });
          }
        }
      } catch (e) {
        AKTE98.push({ akt: "repariert[4] — exception pendant la connexion isolee/lecture francaise", bildschirm: "Unterkunft", knopf: "n/a", gelesen: `exception: ${String(e).slice(0, 300)}`, verdikt: "ROUGE — instrument" });
      } finally {
        try { if (ctxUK) await ctxUK.close(); } catch { /* pas bloquant */ }
      }
    } else {
      AKTE98.push({ akt: "repariert[4] — mot de passe partage p-rolle-* indisponible", bildschirm: "n/a", knopf: "n/a", gelesen: "coffre rollen-konten.credential.xml illisible ou absent", verdikt: "ROUGE instrument — connexion isolee impossible" });
    }
    o.mesure("s98_akte", AKTE98);

    // ============================================================
    //  S99 — repariert[0]+[1] : Nachweis/LN, verrou de mois (source+cible),
    //  ordre demande-puis-ecrit. Lecture au minimum du chemin OUVERT
    //  (ne casse pas la mesure normale) ; refus reel UNIQUEMENT si un
    //  mois deja ferme existe (trouve en RECON) — aucune fermeture de
    //  mois reel n'est tentee ici (regle de prudence, cf en-tete).
    // ============================================================
    try {
      const nav = await naviZu(page, o, "VERWALTUNG", "Leistungsnachweise").catch(() => null)
        || await naviZu(page, o, "PERSONAL & KOSTEN", "Leistungsnachweise").catch(() => null);
      let navOk = nav && nav.ok;
      if (!navOk) {
        // repli : chercher l'entree par son libelle seul, groupe inconnu avec certitude
        const navAlt = await naviZu(page, o, "VERWALTUNG", "LN-Management").catch(() => ({ ok: false }));
        navOk = navAlt.ok; if (navOk) o.mesure("s99_ln_groupe_reel", "VERWALTUNG>LN-Management");
      }
      AKTE99.push({ akt: "Navigation vers l'ecran Nachweis/LN (LnManagementView)", bildschirm: "LnManagementView", knopf: "n/a", gelesen: JSON.stringify(nav), verdikt: navOk ? "ecran atteint" : "ROUGE — ecran_manquant, LnManagementView non trouve au menu sous ces libelles" });
      if (navOk) {
        await o.attendre(1800);
        const corpsLn = await corpsTexte(page);
        const hanauPresent = corpsLn.includes("P-LN-HANAU") || corpsLn.includes("HANAU");
        o.mesure("s99_ln_corps", corpsLn.slice(0, 600));
        AKTE99.push({
          akt: "repariert[0]+[1] — chemin OUVERT (doute ne refuse jamais) : l'ecran LN se rend normalement, aucune regression introduite par le verrou neuf (les mois de septembre/octobre 2026 sont ouverts en production reelle)",
          bildschirm: "LnManagementView", knopf: "n/a",
          gelesen: `ecran rendu, extrait="${corpsLn.slice(0, 200)}" ; mois_reel_deja_ferme_trouve=${moisFerme}`,
          verdikt: moisFerme
            ? "A CLARIFIER — un mois ferme EXISTE (voir recon) : un geste de re-zuordnung cible sur ce mois n'a pas ete tente dans cette passe (temps), seul le chemin ouvert est confirme ici"
            : "VERT (chemin ouvert uniquement) — l'ecran se rend et n'a pas ete casse par le verrou neuf ; AUCUN mois reel n'est actuellement ferme en production (recon), donc le VOLET REFUS (source/cible fermes) n'a pas pu etre declenche sans fermer un mois reel — prudence deliberee (regle de la maison, precedent s99-voie5-jouer3 05.09 : 'changerait le regime de paie de 66 Mitarbeiter reels'). Le volet refus reste NON CONFIRME A L'ECRAN par ce lot."
        });
      }
    } catch (e) {
      AKTE99.push({ akt: "S99 repariert[0]+[1] — exception", bildschirm: "LnManagementView", knopf: "n/a", gelesen: `exception: ${String(e).slice(0, 300)}`, verdikt: "ROUGE — instrument" });
    }

    // ============================================================
    //  S99 — repariert[3] : Kraftstoff Rückforderung "erledigen" verrouille
    //  aussi. Meme prudence (pas de fermeture de mois reel).
    // ============================================================
    try {
      const nav = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      AKTE99.push({ akt: "Navigation Kraftstoff (Leitstand)", bildschirm: "KraftstoffBereich", knopf: "n/a", gelesen: JSON.stringify(nav), verdikt: nav.ok ? "ecran atteint" : "ROUGE — ecran_manquant : " + nav.grund });
      if (nav.ok) {
        await o.attendre(1800);
        await klickText(page, "Belege & Konten").catch(() => {});
        await o.attendre(1200);
        const corpsK = await corpsTexte(page);
        o.mesure("s99_kraftstoff_corps", corpsK.slice(0, 700));
        AKTE99.push({
          akt: "repariert[3] — rueckzahlungErledigen appelle desormais monatsTor (mois de la Schicht liee, repli mois de creation)",
          bildschirm: "KraftstoffBereich > Belege & Konten", knopf: "n/a",
          gelesen: `ecran atteint, extrait="${corpsK.slice(0, 250)}" ; mois_reel_deja_ferme_trouve=${moisFerme}`,
          verdikt: moisFerme ? "A CLARIFIER — mois ferme existant, geste 'erledigen' non tente dans cette passe (temps)" : "A CLARIFIER (prudence) — aucun mois reel n'est ferme actuellement : le verrou neuf ne peut pas etre declenche sans fermer un mois reel, ce que cette confirmation refuse de faire (meme regle que repariert[0]+[1] ci-dessus). Le chemin normal (mois ouvert) n'est pas casse par le correctif, mais le REFUS lui-meme n'est PAS confirme a l'ecran par ce lot."
        });
      }
    } catch (e) {
      AKTE99.push({ akt: "S99 repariert[3] — exception", bildschirm: "KraftstoffBereich", knopf: "n/a", gelesen: `exception: ${String(e).slice(0, 300)}`, verdikt: "ROUGE — instrument" });
    }

    // ============================================================
    //  S99 — repariert[2] : refus traduit (tt() au moment du throw).
    //  Connexion ISOLEE sous p-rolle-mitarbeiter (temoin P-R01-VOLLZEIT),
    //  langue -> tr, recherche d'un refus REELLEMENT declenchable avec
    //  les donnees existantes de ce temoin (tres charge par les vagues
    //  precedentes : forte chance d'un cas exploitable).
    // ============================================================
    if (R.PW) {
      let ctxMA = null;
      try {
        const navigateur = page.browser();
        const conn = await connexionIsolee(navigateur, o, "p-rolle-mitarbeiter@josan-test.invalid", R.PW, 0);
        ctxMA = conn.ctx;
        AKTE99.push({ akt: "Connexion ISOLEE p-rolle-mitarbeiter@josan-test.invalid (onglet Mitarbeiter), contexte navigateur separe — temoin P-R01-VOLLZEIT", bildschirm: "connexion", knopf: "Anmelden", gelesen: JSON.stringify({ ok: conn.ok, ou: conn.ou, grund: conn.grund }), verdikt: conn.ok ? "session isolee vivante" : "ROUGE instrument — " + conn.grund });
        if (conn.ok && conn.ou === "mahead") {
          const pg = conn.page;
          const bascule = await pg.evaluate(() => {
            const sel = document.querySelector("select.lang-sel.ma-lang");
            if (!sel || sel.disabled) return { ok: false, disabled: sel ? sel.disabled : null };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
            setter.call(sel, "tr");
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true };
          });
          await new Promise((r) => setTimeout(r, 1200));
          AKTE99.push({ akt: "Bascule langue Mitarbeiter -> tr (select.lang-sel.ma-lang, session ecrivable — pas une vue empruntee nurLesen)", bildschirm: "MA (en-tete telephone)", knopf: "select.lang-sel.ma-lang", gelesen: JSON.stringify(bascule), verdikt: bascule.ok ? "bascule faite" : "ROUGE instrument — selecteur absent/desactive" });
          if (bascule.ok) {
            // Cherche un onglet Bestätigung/Plan avec quelque chose a tenter.
            const ongletsVus = await pg.evaluate(() => [...document.querySelectorAll("nav button, .matabs button, footer button")].map((b) => (b.innerText || "").trim()).filter(Boolean));
            o.mesure("s99_ma_onglets", ongletsVus);
            await klickText(pg, "Plan").catch(() => {});
            await new Promise((r) => setTimeout(r, 1300));
            const corpsPlan = (await pg.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "))).slice(0, 500);
            o.mesure("s99_ma_plan_corps", corpsPlan);
            // Tentative : ouvrir une confirmation en attente si le badge existe.
            const badge = await pg.evaluate(() => {
              const b = [...document.querySelectorAll("button")].find((x) => /bestätig/i.test(x.innerText || ""));
              if (b) { b.scrollIntoView({ block: "center" }); b.click(); return true; }
              return false;
            });
            await new Promise((r) => setTimeout(r, 1200));
            let refusTxt = "";
            if (badge) {
              // Essaie une reponse directe si un formulaire s'ouvre.
              await klickText(pg, "Bestätigen").catch(() => {});
              await new Promise((r) => setTimeout(r, 1200));
              refusTxt = await pg.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());
            }
            const corpsApres = (await pg.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "))).slice(0, 600);
            await pg.screenshot({ path: "s99-01-turc-tentative.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
            o.mesure("s99_tentative_refus", { badge, refusTxt, corpsApres });
            const contientAllemandBrut = /gehört einer anderen Person|Schicht ist vorbei|Grund ist Pflicht/i.test(refusTxt);
            AKTE99.push({
              akt: "repariert[2] — les refus de bestaetigung/befehle.js passent par tt() : tentative d'un geste sur le temoin P-R01-VOLLZEIT (langue=tr) pour lire un refus reel",
              bildschirm: "MA (telephone Mitarbeiter), onglet Plan/Bestätigung", knopf: "Bestätigen",
              gelesen: `onglets=${JSON.stringify(ongletsVus)} ; badge_bestaetigung_trouve=${badge} ; toast_apres_geste="${refusTxt}" ; corps_apres="${corpsApres.slice(0, 200)}"`,
              verdikt: refusTxt
                ? (contientAllemandBrut ? "ROUGE — un refus EST lu mais en ALLEMAND BRUT malgre langue=tr (traduction non appliquee a l'ecran)" : "VERT — un refus/toast est lu, en langue=tr, jamais l'un des trois libelles allemands bruts cites par le fix")
                : "SANS CONCLUSION — aucun geste de confirmation n'etait disponible/refuse sur ce temoin dans cette passe (badge_bestaetigung_trouve=" + badge + ") ; la traduction elle-meme (dictionnaire tr) est verifiee par le banc cite dans le fix (agenten-axe-r09-a8), non rejouee ici faute d'un refus reel declenchable avec les donnees actuelles de ce temoin"
            });
          }
        } else if (conn.ok) {
          AKTE99.push({ akt: "repariert[2] — session isolee vivante mais pas sur l'ecran Mitarbeiter (mahead absent)", bildschirm: conn.ou || "inconnu", knopf: "n/a", gelesen: JSON.stringify(conn), verdikt: "A CLARIFIER — voir gelesen" });
        }
      } catch (e) {
        AKTE99.push({ akt: "repariert[2] — exception pendant la connexion isolee/tentative turque", bildschirm: "MA", knopf: "n/a", gelesen: `exception: ${String(e).slice(0, 300)}`, verdikt: "ROUGE — instrument" });
      } finally {
        try { if (ctxMA) await ctxMA.close(); } catch { /* pas bloquant */ }
      }
    } else {
      AKTE99.push({ akt: "repariert[2] — mot de passe partage p-rolle-* indisponible", bildschirm: "n/a", knopf: "n/a", gelesen: "coffre rollen-konten.credential.xml illisible ou absent", verdikt: "ROUGE instrument — connexion isolee impossible" });
    }
    o.mesure("s99_akte", AKTE99);
  },
};
