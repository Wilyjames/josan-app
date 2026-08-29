// ============================================================
//  SCHIRM · LE FORMULAIRE DE CONNEXION PART, ET LE COLLAGE LE NOURRIT.
//
//  ORIGINE : le P0 du lot L209 (22.08) disait le contraire, et il tenait
//  la campagne : « TROIS soumissions, AUCUNE ne déclenche le moindre
//  appel réseau ». Re-mesuré en production le 27.08 : le POST part, la
//  réponse revient, l'écran dit « E-Mail oder Passwort falsch. » — sur
//  les DEUX chemins, la frappe et le collage.
//
//  CETTE SONDE NE SOUMET RIEN. Une tentative de connexion à chaque
//  ronde userait le quota d'authentification du vrai domaine et pourrait
//  fermer la porte à Wilfrid lui-même. Elle prouve autrement, et sans un
//  seul appel réseau : une valeur POSÉE comme un collage (insertText,
//  aucun keydown par caractère) SURVIT à un re-rendu de React. Un input
//  contrôlé dont l'état serait resté vide se reviderait au re-rendu ;
//  s'il garde sa valeur, l'état la porte — donc le submit l'enverra.
//
//  AUCUN identifiant réel n'entre ici : domaine `.invalid`, jamais soumis.
// ============================================================
const FAUX_MAIL = "p-test-v10@josan.invalid";
const FAUX_PW = "nicht-echt-v10";

export const probe = {
  nom: "anmeldung-formular",
  braucht: "oeffentlich",
  origine: "P0 du lot L209 (22.08) re-mesuré le 27.08 · n°364",
  joue: async (page, o) => {
    let appelsAuth = 0;
    page.on("request", (r) => { if (/auth\/v1/.test(r.url())) appelsAuth++; });
    await page.goto(o.base + "/", { waitUntil: "domcontentloaded" });

    // ============================================================
    //  K-0093 (29.08) — CETTE SONDE A CRIE UN DEFAUT QUI N'EXISTAIT PAS,
    //  et elle l'a fait avec ses cinq premieres assertions d'un coup.
    //
    //  Elle attendait ici 1500 ms FIXES apres `domcontentloaded`, puis
    //  lisait le DOM. Or `domcontentloaded` ne dit rien du rendu d'une
    //  SPA : il dit que le HTML est la, pas que React a monte quoi que
    //  ce soit. Quand le chargement traine, la lecture tombe sur le
    //  splash « Ladt ... » — 0 formulaire, 0 champ, bouton null, 0 onglet :
    //  EXACTEMENT les cinq fehl de K-0093, mot pour mot.
    //
    //  MESURE EN PRODUCTION (docs/AUTOPILOT/V10/K0093-QUAND-LE-FORMULAIRE-ARRIVE.json,
    //  11 manches sur josan-cockpit.de) : le formulaire finit TOUJOURS
    //  par se rendre, 11 fois sur 11 — mais 3 fois sur 11 il n'etait pas
    //  encore la a l'instant ou cette sonde lisait, jusqu'a 5,4 s plus
    //  tard. Et la manche fautive n'avait AUCUN bridage : `domcontentloaded`
    //  seul a mis de 0,8 s a 13,1 s selon les manches. Un delai fixe ne
    //  pouvait pas couvrir cet ecart, aucune valeur ne l'aurait pu.
    //
    //  ON N'ALLONGE DONC PAS LE DELAI, ON ECOUTE (doctrine du pilote,
    //  fahrer.mjs (2)). Et la sonde ne devient pas aveugle pour autant :
    //  si le formulaire n'arrive JAMAIS, c'est un fait sur le produit,
    //  et il rougit ici sous son propre nom, avec l'ecran reellement lu.
    // ============================================================
    const PLAFOND_RENDU_MS = 30000;
    const t0 = Date.now();
    let renduMs = null;
    try {
      await page.waitForFunction(() => document.querySelectorAll("form").length === 1
        && document.querySelectorAll("input[type=email]").length === 1
        && document.querySelectorAll("input[type=password]").length === 1
        && !!document.querySelector("form button[type=submit]")
        && document.querySelectorAll(".jg-tab").length >= 2,
        { timeout: PLAFOND_RENDU_MS, polling: 100 });
      renduMs = Date.now() - t0;
    } catch {
      const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "")
        .replace(/\s+/g, " ").slice(0, 120));
      o.ok(false, `le formulaire de connexion ne s'est JAMAIS rendu en ${PLAFOND_RENDU_MS / 1000} s`
        + ` — dernier ecran lu : « ${dernier} ». Ce n'est pas une lenteur, c'est un ecran qui ne vient pas.`);
    }
    o.mesure("rendu_du_formulaire_ms", renduMs);

    const forme = await page.evaluate(() => ({
      formulaires: document.querySelectorAll("form").length,
      mails: document.querySelectorAll("input[type=email]").length,
      pws: document.querySelectorAll("input[type=password]").length,
      bouton: (document.querySelector("form button[type=submit]") || {}).textContent || null,
      desactive: document.querySelector("form button[type=submit]")
        ? document.querySelector("form button[type=submit]").disabled : null,
      onglets: document.querySelectorAll(".jg-tab").length,
    }));
    o.mesure("formulaires", forme.formulaires);
    o.ok(forme.formulaires === 1, `un seul formulaire de connexion, non ambigu (lu: ${forme.formulaires})`);
    o.ok(forme.mails === 1 && forme.pws === 1, "un champ E-Mail et un champ Passwort");
    o.ok(!!forme.bouton, `le formulaire porte son bouton de soumission (lu: ${forme.bouton})`);
    o.ok(forme.desactive === false, "le bouton de soumission n'est pas désactivé à l'arrivée");
    o.ok(forme.onglets >= 2, `les onglets Mitarbeiter/Disposition sont là (lu: ${forme.onglets})`);

    // Le collage : insertText, exactement ce que produit un Ctrl+V ou un
    // gestionnaire de mots de passe — aucun keydown par caractère.
    await page.focus("input[type=email]");
    await page.keyboard.sendCharacter(FAUX_MAIL);
    await page.focus("input[type=password]");
    await page.keyboard.sendCharacter(FAUX_PW);
    const pose = await page.evaluate(() => ({
      mail: document.querySelector("input[type=email]").value.length,
      pw: document.querySelector("input[type=password]").value.length,
    }));
    o.mesure("colle_mail_signes", pose.mail);
    o.mesure("colle_pw_signes", pose.pw);
    o.ok(pose.mail === FAUX_MAIL.length && pose.pw === FAUX_PW.length,
      `le collage remplit les deux champs (lu: ${pose.mail} et ${pose.pw} signes)`);

    // Le re-rendu : l'autre onglet appelle setMode, React re-rend le
    // formulaire. C'est ici que le défaut redouté se verrait.
    const ongletAvant = await page.evaluate(() =>
      (document.querySelector(".jg-tab.on") || {}).textContent || null);
    await page.evaluate(() => {
      const t = [...document.querySelectorAll(".jg-tab")].find((x) => !x.className.includes("on"));
      if (t) t.click();
    });
    // K-0093 : meme raison qu'en haut, un cran plus bas. On attend que
    // l'onglet ACTIF ait change — le fait meme qu'on va mesurer — au lieu
    // de parier 600 ms dessus. Le plafond atteint ne fait rien taire :
    // l'assertion qui suit lit le DOM et dira ce qu'elle voit.
    await page.waitForFunction((avant) =>
      ((document.querySelector(".jg-tab.on") || {}).textContent || null) !== avant,
      { timeout: 5000, polling: 50 }, ongletAvant).catch(() => { });
    const apres = await page.evaluate(() => ({
      mail: document.querySelector("input[type=email]").value.length,
      pw: document.querySelector("input[type=password]").value.length,
      onglet: (document.querySelector(".jg-tab.on") || {}).textContent || null,
      valide: document.querySelector("form") ? document.querySelector("form").checkValidity() : null,
    }));
    o.mesure("apres_rerendu_mail_signes", apres.mail);
    o.mesure("apres_rerendu_pw_signes", apres.pw);
    o.mesure("onglet_apres_clic", apres.onglet);
    o.ok(apres.onglet !== null, "le clic a bien changé d'onglet, donc React a re-rendu");
    o.ok(apres.mail === FAUX_MAIL.length && apres.pw === FAUX_PW.length,
      `la valeur collée SURVIT au re-rendu : l'état React la porte (lu: ${apres.mail} et ${apres.pw} signes)`);
    o.ok(apres.valide === true, "le formulaire est valide au sens HTML : rien ne retiendra la soumission");
    o.mesure("appels_auth", appelsAuth);
    o.ok(appelsAuth === 0, `la sonde n'a soumis AUCUNE authentification (lu: ${appelsAuth})`);
  },
};
