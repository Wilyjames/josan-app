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
    await o.attendre(1500);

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
    await page.evaluate(() => {
      const t = [...document.querySelectorAll(".jg-tab")].find((x) => !x.className.includes("on"));
      if (t) t.click();
    });
    await o.attendre(600);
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
