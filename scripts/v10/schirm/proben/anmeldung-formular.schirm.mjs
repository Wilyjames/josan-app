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
//  fermer la porte à le propriétaire lui-même. Elle prouve autrement, et sans un
//  seul appel réseau : une valeur POSÉE comme un collage (insertText,
//  aucun keydown par caractère) SURVIT à un re-rendu de React. Un input
//  contrôlé dont l'état serait resté vide se reviderait au re-rendu ;
//  s'il garde sa valeur, l'état la porte — donc le submit l'enverra.
//
//  AUCUN identifiant réel n'entre ici : domaine `.invalid`, jamais soumis.
// ============================================================
//  03.09.2026 — CE QUE L'INSTRUMENT SAIT DE L'ECRAN QU'IL VISE.
//  L'ecran de connexion (src/AuthGate.jsx) passe TOUTES ses chaines par
//  `tt` : « Mitarbeiter », « Disposition », « Anmelden » changent avec la
//  langue, dans six langues. Cette sonde ne compare donc AUCUN libelle a
//  un mot allemand : elle compte des elements et lit des RANGS.
// ------------------------------------------------------------
//  03.09.2026, MATIN (Q24) — LES CINQ SELECTEURS ONT TENU, LEURS LIGNES
//  NON. le propriétaire a tranche Q24 dans la nuit : les TROIS phrases d'erreur
//  de `anmeldeFehlerText` (429, compte non active, service coupe a 402)
//  sont entrees dans `tt()`. Le bloc a grossi d'une trentaine de lignes
//  et tout le JSX a glisse d'autant. Relu a la source ce matin :
//  `form onSubmit={login}` (l. 455), les deux `button.jg-tab` (l. 457-458,
//  type="button", donc jamais pris pour le submit), `input type="email"`
//  (l. 460), le mot de passe en `type={showPw ? "text" : "password"}`
//  (l. 462) et le bouton `type="submit" disabled={busy}` (l. 467). Les
//  cinq selecteurs de la sonde existent toujours, mot pour mot — c'est
//  la NUMEROTATION qui avait vieilli, pas l'instrument. Une reference de
//  ligne fausse ne rougit rien : elle envoie seulement le prochain
//  lecteur verifier au mauvais endroit, ce qui est pire qu'un silence.
//  ET LES TROIS PHRASES DE Q24 NE SE MESURENT PAS ICI : elles n'existent
//  a l'ecran qu'APRES une soumission refusee, et cette sonde ne soumet
//  rien (voir plus haut, le quota d'authentification du vrai domaine).
//  Leur presence dans les six langues est prouvee au banc
//  src/__tests__/agenten-r23-anmeldeschirm-sechs-sprachen.test.js (⑥),
//  pas au navigateur.
// ============================================================
const FAUX_MAIL = "p-test-v10@josan.invalid";
const FAUX_PW = "nicht-echt-v10";

// 03.09 — LE PLAFOND EST-IL LE VERDICT, OU L'INSTRUMENT QUI LACHE ?
// Deux `catch` de cette sonde attribuaient a l'ECRAN toute exception de
// `waitForFunction` — « Execution context was destroyed », « Target
// closed », une page qui meurt : des pannes de l'INSTRUMENT, jamais un
// fait sur le produit. La ligne de navigation faisait deja le tri
// (K-0990, plus bas) ; la regle est ici, une fois, pour les trois.
const estDepassement = (e) => (e && e.name === "TimeoutError")
  || /timeout|waiting failed|exceeded/i.test(String(e));

export const probe = {
  nom: "anmeldung-formular",
  braucht: "oeffentlich",
  origine: "P0 du lot L209 (22.08) re-mesuré le 27.08 · n°364",
  joue: async (page, o) => {
    // ============================================================
    //  K-0395 / K-0990 (02.09) — LE CORRECTIF DE K-0093 N'AVAIT REPARE
    //  QUE LA SECONDE MOITIE DE LA SONDE, ET C'EST LA PREMIERE QUI TUE.
    //
    //  K-0093 a remplace le delai fixe par une ecoute du rendu reel (plus
    //  bas). Mais la LIGNE DE NAVIGATION, elle, est restee nue : elle
    //  s'en remettait au plafond par defaut de Puppeteer, 30 s. Or
    //  K-0394 a PROUVE ce plafond atteignable sous la charge reelle d'une
    //  campagne (`domcontentloaded` mesure a 46-50 s sous bridage, contre
    //  1,1-4,7 s a vide), et K-0395 a nomme cette sonde parmi celles qui
    //  restaient exposees. Rejouee ici sous cpu x20 + reseau bride, elle
    //  meurt 3 fois sur 3 sur « Navigation timeout of 30000 ms exceeded »,
    //  AVEC 0 assertion sur 10 jouee (K0990-BANC-AVANT-FORMULAR.json) :
    //  l'ecoute patiente ecrite en dessous n'etait jamais atteinte.
    //
    //  UN PLAFOND DE NAVIGATION N'EST PAS UN VERDICT (K-0094). Que le
    //  HTML tarde n'est pas un fait sur le produit : le fait est CE QUE
    //  L'ECRAN PORTE. Le depassement se MESURE donc et la sonde continue
    //  vers l'ecoute du rendu, qui dira ce qu'elle voit ; seule une vraie
    //  panne de reseau (qui n'est pas un depassement de delai) remonte.
    //
    //  ET PARCE QU'IL N'EST PAS UN VERDICT, IL RESTE COURT. Ce plafond
    //  n'est pas « le temps qu'on accorde a l'ecran » : c'est l'instant
    //  ou l'on cesse d'interroger `goto` pour aller regarder le DOM
    //  soi-meme. Sous le bridage de ce tick (cpu x20, reseau 200 kb/s a
    //  400 ms), la navigation met 68 a 108 s (K0990-QUAND-L-ECRAN-ARRIVE.json,
    //  3 manches) : les 60 s SERONT franchies, la mesure le dira, et la
    //  sonde sera deja en train d'ecouter le vrai instrument. La
    //  navigation continue en fond pendant cette ecoute.
    //
    //  ET ON NE RECOPIE PAS LA VEILLE DE `lohn-ohne-sitzung` (K-0395 :
    //  « la correction ne se recopie pas mecaniquement »). Cette sonde-ci
    //  prouve elle aussi un refus — « aucune authentification soumise » —
    //  mais elle le prouve AU RESEAU, et son compteur est arme ci-dessous
    //  AVANT la navigation : il couvre deja tout l'intervalle, de la
    //  premiere requete a la derniere. Une veille DOM en plus ne
    //  regarderait rien que ce compteur ne voie.
    // ============================================================
    const PLAFOND_NAVIGATION_MS = 60000;

    let appelsAuth = 0;
    page.on("request", (r) => { if (/auth\/v1/.test(r.url())) appelsAuth++; });
    // ============================================================
    //  03.09 — LE REFUS SE RENDAIT SUR DEUX CHEMINS, PAS SUR TOUS.
    //  K-0990 avait deja nomme le fait : une exception qui coupe la sonde
    //  avant cette ligne fait TAIRE la seule assertion qui parle de
    //  securite — SCHIRM n'ecrit alors qu'un « exception: … » anonyme
    //  (schirm.mjs, le `catch` autour de `probe.joue`). K-0990 n'a
    //  couvert que le cas « pas de champ a l'ecran » : restaient
    //  `page.focus`, les trois `page.evaluate` et le clic d'onglet, qui
    //  meurent tous si la page se ferme sous la sonde. Le compte veille
    //  depuis la premiere requete : il doit se rendre depuis un `finally`,
    //  qui est le seul endroit que tous les chemins traversent. Le garde
    //  `refusRendu` le rend IDEMPOTENT : une assertion, jamais deux.
    // ============================================================
    let refusRendu = false;
    const refusAuth = () => {
      if (refusRendu) return;
      refusRendu = true;
      o.mesure("appels_auth", appelsAuth);
      o.ok(appelsAuth === 0, `la sonde n'a soumis AUCUNE authentification (lu: ${appelsAuth})`);
    };

    try {
      const tNav = Date.now();
      let navigationMs = null, plafondFranchiMs = null;
      try {
        await page.goto(o.base + "/", { waitUntil: "domcontentloaded", timeout: PLAFOND_NAVIGATION_MS });
        navigationMs = Date.now() - tNav;
      } catch (e) {
        if (!/Navigation timeout/i.test(String(e))) throw e;   // une panne reste une panne
        plafondFranchiMs = Date.now() - tNav;
      }
      o.mesure("navigation_ms", navigationMs);
      o.mesure("navigation_plafond_franchi_ms", plafondFranchiMs);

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
      //  K-0990 : ET LE PLAFOND DU RENDU EST, LUI, LE VERDICT — il se
      //  mesure donc, il ne s'estime pas. Il valait 30 s comptees apres la
      //  navigation : assez a vide, jamais assez sous charge. Les deux
      //  campagnes de mesure disponibles disent, chacune sous son bridage :
      //  57-59 s depuis le depart (K0094-QUAND-L-ECRAN-ARRIVE.json) et,
      //  sous le bridage plus dur de ce tick, jusqu'a 58,8 s APRES une
      //  navigation deja longue — soit 167 s de bout en bout
      //  (K0990-QUAND-L-ECRAN-ARRIVE.json, manche 3).
      //
      //  ET LE FAIT QUI COMPTE EST CELUI-CI : L'ECRAN EST ARRIVE 6 FOIS
      //  SUR 6, avec ses six langues, y compris la manche ou la navigation
      //  a franchi 180 s. Pas une fois le produit n'a manque au rendez-vous ;
      //  c'est l'instrument qui partait trop tot. Le plafond couvre donc
      //  le pire MESURE (jamais le pire imagine) : 150 s apres la reprise
      //  de la main, soit 210 s de patience totale.
      const PLAFOND_RENDU_MS = 150000;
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
      } catch (e) {
        // 03.09 — ce `catch` etait NU : il ecrivait « l'ecran n'est jamais
        // venu » aussi bien pour un plafond franchi (un fait sur le
        // produit) que pour une page morte sous la sonde (un fait sur
        // l'instrument). Seul un DEPASSEMENT rend le verdict ; le reste
        // remonte sous son vrai nom — et le refus au reseau se rend quand
        // meme, il est dans le `finally`.
        if (!estDepassement(e)) throw e;
        const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "")
          .replace(/\s+/g, " ").slice(0, 120)).catch(() => "(page devenue illisible)");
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

      // ============================================================
      //  K-0990, SECOND TOUR — LE CHEMIN D'ECHEC ETAIT SALE, ET IL COUTAIT
      //  L'ASSERTION LA PLUS IMPORTANTE.
      //
      //  Rejouee sous bridage pendant que la machine passait sous le seuil
      //  de memoire (3,96 % libres), la sonde corrigee a rencontre pour de
      //  bon son plafond de rendu : l'ecran en etait encore a « JOSAN
      //  COCKPIT WIRD GELADEN » a 210 s. Elle a alors fait exactement ce
      //  qu'on lui demandait — nommer le FAIT et l'ecran reellement lu, au
      //  lieu de mourir sur le nom de l'instrument. Puis elle est tombee
      //  sur `page.focus("input[type=email]")`, qui ne peut pas focaliser
      //  un champ absent : « No element found for selector ».
      //
      //  CE N'ETAIT PAS QU'UNE LIGNE DE BRUIT. L'exception coupait la
      //  sonde AVANT son assertion de refus — « aucune authentification
      //  soumise » — c'est-a-dire avant la seule qui parle de securite, et
      //  la seule qui restait mesurable puisque son compteur veille depuis
      //  la premiere requete. Un ecran lent faisait donc taire une preuve
      //  qui n'avait rien a voir avec la lenteur.
      //
      //  Quand le formulaire n'est pas la, la sonde s'arrete donc ICI, avec
      //  son motif (un refus exige son motif).
      //  03.09 : le compte n'est plus rendu a la main juste avant ce
      //  `return` — il l'est par le `finally` du bloc, qui couvre AUSSI
      //  les chemins que K-0990 n'avait pas vus. Il arrive donc en
      //  DERNIERE assertion de la sonde, toujours present, jamais double.
      // ============================================================
      if (forme.mails !== 1 || forme.pws !== 1) {
        o.ok(false, "le collage et le re-rendu ne sont pas joues : sans champ a l'ecran, il n'y a rien"
          + " a coller et rien a re-rendre. Ce n'est pas un verdict sur l'etat React, c'est l'absence"
          + " de son sujet — le defaut est au-dessus, sur l'ecran qui n'est pas venu.");
        return;
      }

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

      // ============================================================
      //  03.09 — LE TEMOIN DU RE-RENDU ETAIT AVEUGLE, ET C'ETAIT LE
      //  TEMOIN DE TOUTE LA SONDE.
      //
      //  Elle lisait le libelle de l'onglet actif et assertait
      //  `apres.onglet !== null`. Or `.jg-tab.on` EXISTE DEJA A
      //  L'ARRIVEE : `mode` vaut "mitarbeiter" au montage
      //  (src/AuthGate.jsx l. 94), le premier onglet porte donc `on` des
      //  le premier rendu. L'assertion etait vraie AVANT le clic : elle
      //  aurait passe meme si le clic n'avait rien fait, meme si React
      //  n'avait jamais re-rendu — et alors « la valeur collee SURVIT au
      //  re-rendu », juste en dessous, ne prouvait plus rien du tout.
      //  Un temoin qui ne peut pas tomber ne temoigne pas.
      //
      //  On mesure donc le CHANGEMENT, et par le RANG de l'onglet actif,
      //  pas par son texte : les deux libelles passent par `tt` et
      //  changent avec la langue (six langues), le rang non. Le clic
      //  lui-meme dit s'il a trouve sa cible, au lieu de ne rien faire
      //  en silence quand aucun onglet inactif n'existe.
      // ============================================================
      const ongletAvant = await page.evaluate(() => {
        const t = [...document.querySelectorAll(".jg-tab")];
        const i = t.findIndex((x) => x.classList.contains("on"));
        return { rang: i, texte: i >= 0 ? t[i].textContent : null };
      });
      // `classList.contains("on")` et non `className.includes("on")` :
      // le second dirait « actif » de n'importe quelle classe portant ces
      // deux lettres.
      const cibleTrouvee = await page.evaluate(() => {
        const t = [...document.querySelectorAll(".jg-tab")].find((x) => !x.classList.contains("on"));
        if (!t) return false;
        t.click();
        return true;
      });
      o.mesure("onglet_cible_trouvee", cibleTrouvee);
      // K-0093 : meme raison qu'en haut, un cran plus bas. On attend que
      // l'onglet ACTIF ait change — le fait meme qu'on va mesurer — au lieu
      // de parier 600 ms dessus. Le plafond atteint ne fait rien taire :
      // l'assertion qui suit lit le DOM et dira ce qu'elle voit.
      // 03.09 : mais il ne se tait plus NON PLUS. Le `.catch(() => {})`
      // d'avant avalait aussi bien le plafond qu'une page morte, et ne
      // laissait aucune trace au rapport : on mesure l'un, on releve
      // l'autre.
      const tOnglet = Date.now();
      let bascule = null, basculePlafondMs = null;
      try {
        await page.waitForFunction((rangAvant) => {
          const t = [...document.querySelectorAll(".jg-tab")];
          return t.findIndex((x) => x.classList.contains("on")) !== rangAvant;
        }, { timeout: 5000, polling: 50 }, ongletAvant.rang);
        bascule = Date.now() - tOnglet;
      } catch (e) {
        if (!estDepassement(e)) throw e;
        basculePlafondMs = Date.now() - tOnglet;
      }
      o.mesure("onglet_bascule_ms", bascule);
      o.mesure("onglet_bascule_plafond_franchi_ms", basculePlafondMs);

      const apres = await page.evaluate(() => {
        const t = [...document.querySelectorAll(".jg-tab")];
        const i = t.findIndex((x) => x.classList.contains("on"));
        return {
          mail: document.querySelector("input[type=email]").value.length,
          pw: document.querySelector("input[type=password]").value.length,
          rang: i,
          onglet: i >= 0 ? t[i].textContent : null,
          valide: document.querySelector("form") ? document.querySelector("form").checkValidity() : null,
        };
      });
      o.mesure("apres_rerendu_mail_signes", apres.mail);
      o.mesure("apres_rerendu_pw_signes", apres.pw);
      o.mesure("onglet_avant_clic", ongletAvant.texte);
      o.mesure("onglet_avant_rang", ongletAvant.rang);
      o.mesure("onglet_apres_clic", apres.onglet);
      o.mesure("onglet_apres_rang", apres.rang);
      o.ok(cibleTrouvee === true && ongletAvant.rang >= 0 && apres.rang >= 0
        && apres.rang !== ongletAvant.rang,
        "le clic a bien change l'onglet ACTIF, donc React a re-rendu"
        + ` (lu: rang ${ongletAvant.rang} → ${apres.rang}, cible trouvee : ${cibleTrouvee})`);
      o.ok(apres.mail === FAUX_MAIL.length && apres.pw === FAUX_PW.length,
        `la valeur collée SURVIT au re-rendu : l'état React la porte (lu: ${apres.mail} et ${apres.pw} signes)`);
      o.ok(apres.valide === true, "le formulaire est valide au sens HTML : rien ne retiendra la soumission");
    } finally {
      refusAuth();
    }
  },
};
