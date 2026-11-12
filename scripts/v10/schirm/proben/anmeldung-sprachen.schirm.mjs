// ============================================================
//  SONDE SCHIRM · anmeldung-sprachen — l'écran public parle les six
//  langues de la maison, sans clé brute et sans perdre ses signes.
//
//  SOLL (d'où il vient) : i18n.js sert LANGS = de, fr, en, tr, pl, ro ;
//  la campagne a payé des défauts de diacritiques (turc, roumain) et de
//  mélange de langues (n335, n336) — cette sonde garde l'entrée de la
//  maison. L'écran qu'elle regarde est `src/AuthGate.jsx` : il passe
//  TOUTES ses chaînes par `tt()` et porte UN seul `<select>`, celui de
//  la langue (`className="jg-lang"`, `aria-label="Sprache / Language"`,
//  AuthGate.jsx l.436-440 — l.406-410 avant que Q24 ne fasse glisser le
//  JSX, voir plus bas) — c'est LUI que la sonde vise désormais par
//  son nom, et non plus « le premier select venu » (03.09, voir plus bas).
//  Lois : ① le choix de langue offre exactement les six ;
//  ② passer à une autre langue CHANGE le texte de l'écran (le français
//  au minimum, témoin fort) ; ③ aucune clé brute du dictionnaire ne
//  s'affiche, et cela À AUCUN INSTANT du voyage, pas seulement quand la
//  sonde regarde (veille armée à la création du document, K-0990) ;
//  ④ le turc rend ses signes propres (ç, ğ, ş, İ, ı) ;
//  ⑤ zéro erreur console pendant tout le voyage (le runner la compte) ;
//  ⑥ (03.09 matin, Q24) AUCUNE ligne de l'écran ne reste MOT POUR MOT
//  l'allemand une fois la langue changée — SANS EXCEPTION. C'était une
//  mesure jusqu'à ce matin, c'est une loi depuis que la dette est payée.
// ============================================================
export const probe = {
  nom: "anmeldung-sprachen",
  braucht: "oeffentlich",
  origine: "loi des langues (KONZEPT-V10 ch. 5.4) · précédents n335/n336, diacritiques tr/ro",
  joue: async (page, o) => {
    // ============================================================
    //  K-0395 / K-0990 (02.09) — CETTE SONDE NOMMAIT SON PLAFOND, ET LE
    //  NOMMAIT A LA VALEUR EXACTE QUE LA MESURE AVAIT CONDAMNEE.
    //
    //  Elle ecrivait `timeout: 30000` — c'est-a-dire le plafond par
    //  DEFAUT de Puppeteer, ecrit a la main. K-0394 a prouve ce plafond
    //  atteignable sous la charge reelle d'une campagne (46-50 s pour
    //  `domcontentloaded`), et cette sonde demandait plus dur encore :
    //  `networkidle2`, qui n'arrive qu'apres le reseau APAISE, donc
    //  toujours plus tard que le HTML. Rejouee sous cpu x20 + reseau
    //  bride, elle meurt 3 fois sur 3 sur « Navigation timeout of 30000
    //  ms exceeded », AVEC 0 assertion sur 14 jouee
    //  (K0990-BANC-AVANT-SPRACHEN.json). Un plafond ecrit n'est pas un
    //  plafond mesure.
    //
    //  ET `networkidle2` N'ETAIT PAS LE BON INSTRUMENT — c'est MESURE,
    //  pas suppose. Sous le meme bridage, aux memes minutes
    //  (K0990-QUAND-L-ECRAN-ARRIVE.json, 3 manches chacun) :
    //    · `domcontentloaded` rend la main a 68, 69 et 108 s ;
    //    · `networkidle2` a 96 s, 108 s — et une manche sur trois NE L'A
    //      JAMAIS ATTEINT, 180 s de plafond epuises.
    //  Or dans cette meme manche, le choix de langue etait a l'ecran avec
    //  ses six entrees. La sonde attendait donc le silence du reseau
    //  pendant que le fait qu'elle voulait mesurer etait deja rendu : un
    //  substitut plus cher que le fait lui-meme, et qui peut ne jamais
    //  venir. Elle attend desormais CE QU'ELLE S'APPRETE A ASSERTER — le
    //  choix de langue avec ses six entrees — exactement comme sa jumelle
    //  `anmeldung-formular` attend son formulaire (K-0093).
    //
    //  ET LES TROIS DELAIS FIXES TOMBENT AVEC LUI (600 ms apres la
    //  navigation, 500 ms apres chaque changement de langue) : c'est le
    //  geste condamne deux fois, au K-0093 puis au K-0094.
    //
    //  ENFIN, LA SONDE VEILLE (doctrine de K-0395 : rendre une sonde
    //  patiente peut la rendre AVEUGLE). Sa loi ③ — « aucune cle brute
    //  du dictionnaire ne s'affiche » — est un REFUS, et un refus lu a
    //  quatre instants choisis ne dit rien des instants d'entre-deux :
    //  une cle brute qui parait pendant la montee de l'ecran, ou le
    //  temps d'un rendu intermediaire apres un changement de langue,
    //  passait inapercue. La veille ci-dessous est armee A LA CREATION
    //  DU DOCUMENT et retient le PIRE de tout le voyage. La sonde est
    //  maintenant plus patiente ET plus severe qu'avant.
    // ============================================================
    //  03.09.2026 (nuit) — TICK D'ADAPTATION, apres la campagne des 32
    //  agents de mesure (245 defauts, 73 graves, registre K-1452..K-1524,
    //  dossier des regles clos par K-1542) et des 45 agents de reparation.
    //  Quatre defauts de L'INSTRUMENT, mesures a la source, pas supposes :
    //
    //  (a) LA SONDE VISAIT « LE PREMIER select VENU ». `querySelector(
    //      "select")` designait le bon element par accident de position.
    //      Le jour ou un autre `<select>` monte plus haut dans le DOM de
    //      l'ecran public, la sonde attend 150 s un objet qui ne viendra
    //      pas, puis accuse l'app de n'avoir « JAMAIS rendu » son choix de
    //      langue : un faux rouge sur l'ecran d'entree. Elle nomme
    //      desormais `select.jg-lang` (AuthGate.jsx l.436 ce matin, l.406
    //      la nuit derniere — Q24 a fait glisser le JSX de trente lignes,
    //      et c'est exactement pourquoi on vise un NOM, pas un rang) et ne retombe
    //      sur « le premier select » qu'a defaut, en le DISANT (mesure
    //      `select_vise`).
    //
    //  (b) LA LOI ④ POUVAIT VERDIR SUR LE MENU LUI-MEME. Elle otait
    //      « Türkçe » du texte, puis cherchait [çğşİı] — or la liste des
    //      langues affiche AUSSI « Français », dont le ç est dans la
    //      classe. Le turc pouvait donc « porter ses signes » alors que
    //      l'ecran entier serait reste allemand : un VERT FAUX. Les SIX
    //      noms de langue sont maintenant otes avant la lecture.
    //      Mesure du 03.09 (nuit) sur i18n.js (ttFor) : sur les 7 phrases
    //      que l'ecran au repos met dans son innerText, le turc en rendait
    //      3 — « Çalışanlar », « Sevkiyat », « Giriş yap » — qui portent ç,
    //      ş et ı hors du menu. La loi tient donc, mais par ce qu'elle
    //      voulait mesurer, et non plus par le nom d'une autre langue.
    //      RE-MESURE DU 03.09 AU MATIN : les SEPT sont traduites (voir
    //      ⑥ plus bas), le turc en rend donc sept sur sept. La loi ④ ne
    //      dependait deja plus du menu ; elle est maintenant portee par
    //      tout l'ecran, et non plus par trois phrases sur sept.
    //
    //  (c) UN CHANGEMENT DE LANGUE POUVAIT MOURIR SANS RIEN DIRE.
    //      `choisir()` faisait `s.options[i].value` avec i = -1 quand
    //      l'etiquette manquait, et `s` nul quand le select manquait : une
    //      TypeError crue remontait au cadre en « exception: … », zero
    //      assertion, aucune phrase lisible. Et le `.catch(() => {})` de
    //      l'attente avalait TOUTE erreur, pas seulement le plafond. Les
    //      deux sont nommes : refus explicite pour l'etiquette absente,
    //      plafond mesure (`langue_*_ms`) et RELANCE de ce qui n'est pas
    //      un plafond.
    //
    //  (d) LE SOL N'ETAIT PAS RENDU DANS UN `finally`. Le retour a
    //      l'allemand etait la DERNIERE ligne du voyage : toute sortie
    //      anticipee laissait l'ecran en turc ou en roumain, et le choix
    //      dans `localStorage` (`josan_login_lang`, AuthGate.jsx l.18).
    //      Le contexte isole du cadre le sauvait par accident ; la
    //      restauration est desormais un `finally`, comme partout ailleurs.
    //
    //  DETTE DE L'APP, NOMMEE ET NON JUGEE ICI (R23 · A8, banc
    //  src/__tests__/agenten-r23-anmeldeschirm-sechs-sprachen.test.js,
    //  ses lois ① et ② encore en `it.fails` cette nuit — donc encore des
    //  « expected fail » attendus, jamais des rouges) : 17 des 28 phrases
    //  de AuthGate.jsx restent sans traduction en en/tr/pl/ro. La sonde
    //  la CHIFFRE (`lignes_restees_allemandes`) sans en faire un verdict :
    //  ce n'est pas a l'instrument de decider a la place de le propriétaire.
    // ============================================================
    //  03.09.2026, MATIN — LA DETTE EST PAYEE, ET LA MESURE DEVIENT LOI (⑥).
    //
    //  le propriétaire a tranche Q24 : « le plafond de dette compte ce qui est DU ».
    //  Trois choses ont bouge cette nuit, et elles se lisent a la source, pas
    //  au recit :
    //    · les SEIZE clefs muettes du 02.09 sont posees dans i18n.auto.js —
    //      les lois ① et ② du banc R23 · A8 sont retournees en `it()` et
    //      portent « REPARE » dans leur titre ;
    //    · les TROIS phrases d'erreur qui vivaient EN DUR dans
    //      `anmeldeFehlerText` (429, compte non active, service coupe a 402)
    //      sont entrees dans `tt()` et leurs cinq traductions sont posees ;
    //    · les deux plafonds nommes — `DETTE_PLAFOND` du banc R23 · A8 et
    //      `GATE_SCHULD_KEYS` du garde global `i18n.coverage.test.js` — sont
    //      des listes VIDES, avec `toBeLessThanOrEqual(0)` au-dessus.
    //
    //  Verifie ce matin sur `ttFor`, phrase par phrase, pour les SEPT lignes
    //  que l'ecran au repos met dans son innerText (les six noms de langue et
    //  le nom propre otes) : « Willkommen zurück. », « Planung · Sicherheit ·
    //  Team — alles im Blick. », « Mitarbeiter », « Disposition »,
    //  « Anmelden », « Passwort vergessen? », « Anmeldung mit E-Mail und
    //  Passwort. » — traduites en fr, en, tr, pl ET ro, aucune identique a
    //  l'allemand.
    //
    //  CE QUI CHANGE POUR L'INSTRUMENT. `lignes_restees_allemandes` etait une
    //  MESURE parce que la dette etait une decision de le propriétaire en attente. La
    //  decision est prise et payee : la mesure devient une ASSERTION (⑥). Une
    //  phrase neuve posee demain a l'ecran sans traduction rougit maintenant
    //  ICI, au navigateur, et plus seulement au banc — c'est le sens de
    //  « sans exception ». La mesure chiffree RESTE a cote de la loi : c'est
    //  elle qui dira LAQUELLE des lignes a lache.
    //
    //  CE QUE CETTE SONDE NE PEUT PAS PROUVER, ET SON MOTIF. Les trois
    //  phrases de Q24 ne paraissent a l'ecran qu'APRES une soumission
    //  refusee ; cette sonde ne soumet rien (elle userait le quota
    //  d'authentification du vrai domaine, cf. `anmeldung-formular`). Elles
    //  ne sont donc PAS dans les sept lignes ci-dessus, et leur passage par
    //  les six langues est prouve au banc (⑥ de R23 · A8), pas ici. Le dire
    //  vaut mieux que de laisser croire que ⑥ les couvre.
    // ============================================================
    // Le select de langue, nomme (a). Le repli reste possible mais se dit.
    const SELECT_LANGUE = "select.jg-lang";
    // Les six etiquettes de i18n.js (LANGS) — otees avant la loi ④ (b).
    const NOMS_DE_LANGUE = ["Deutsch", "Français", "English", "Türkçe", "Polski", "Română"];
    // Le plafond de la navigation n'est pas un verdict : c'est l'instant
    // ou l'on cesse d'interroger `goto` pour aller regarder le DOM
    // soi-meme. Il reste donc COURT, et sera franchi sous bridage (68 a
    // 108 s mesures) : la mesure le dira, la navigation continue en fond.
    const PLAFOND_NAVIGATION_MS = 60000;
    // Le choix de langue, LUI, EST le verdict : son plafond couvre le
    // pire MESURE, jamais le pire imagine. L'ecran est arrive 6 fois sur
    // 6 avec ses six langues, au plus tard 58,8 s apres une navigation
    // deja longue, soit 167 s de bout en bout (K0990-QUAND-L-ECRAN-ARRIVE.json).
    const PLAFOND_RENDU_MS = 150000;
    // Un changement de langue est un re-rendu local, pas un chargement :
    // il se compte en centaines de ms, le plafond est large et sans frais.
    const PLAFOND_LANGUE_MS = 15000;

    // La loi ③, tenue sur TOUT l'intervalle et non plus a quatre instants.
    const CLE_BRUTE = "(?:^|\\s)[a-z][a-z0-9_]*(?:\\.[a-z0-9_]+){2,}(?:\\s|$)";
    // 03.09 — la veille etait une boucle SANS BORNE : un `setInterval` de
    // 150 ms jamais arrete, qui force un calcul de mise en page a chaque
    // tour. Sous le bridage ou la sonde vit (cpu x20), c'est l'instrument
    // qui ralentit ce qu'il mesure. Elle porte desormais sa borne : elle
    // s'eteint d'elle-meme au-dela du voyage le plus long jamais mesure
    // (167 s de bout en bout, K0990-QUAND-L-ECRAN-ARRIVE.json), et elle
    // DIT pourquoi elle s'est eteinte (`veille_arret`).
    const VEILLE_PAS_MS = 150;
    const VEILLE_DUREE_MAX_MS = 420000;                 // 7 min : 2,5 x le pire voyage mesure
    await page.evaluateOnNewDocument((source, selecteur, pasMs, dureeMaxMs) => {
      const rx = new RegExp(source);
      const v = { echantillons: 0, cleBruteVue: null, langues: 0, arret: null };
      window.__veilleSprachen = v;
      const debut = Date.now();
      const id = setInterval(() => {
        if (Date.now() - debut > dureeMaxMs) { v.arret = "borne de duree atteinte"; clearInterval(id); return; }
        const t = document.body ? (document.body.innerText || "") : "";
        v.echantillons++;
        const s = document.querySelector(selecteur) || document.querySelector("select");
        if (s && s.options && s.options.length > v.langues) v.langues = s.options.length;
        if (v.cleBruteVue === null) {
          const m = t.match(rx);
          if (m) v.cleBruteVue = m[0].trim().slice(0, 80);
        }
      }, pasMs);
    }, CLE_BRUTE, SELECT_LANGUE, VEILLE_PAS_MS, VEILLE_DUREE_MAX_MS);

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

    const tRendu = Date.now();
    let renduMs = null;
    try {
      await page.waitForFunction((sel) => {
        const s = document.querySelector(sel) || document.querySelector("select");
        return !!s && s.options.length === 6;
      }, { timeout: PLAFOND_RENDU_MS, polling: 100 }, SELECT_LANGUE);
      renduMs = Date.now() - tRendu;
    } catch {
      const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "")
        .replace(/\s+/g, " ").slice(0, 120));
      o.ok(false, `le choix de langue ne s'est JAMAIS rendu en ${PLAFOND_RENDU_MS / 1000} s`
        + ` — dernier ecran lu : « ${dernier} ». Ce n'est pas une lenteur, c'est un ecran qui ne vient pas.`);
    }
    o.mesure("rendu_du_choix_ms", renduMs);

    const texteEcran = () => page.evaluate(() => (document.body ? document.body.innerText : ""));
    const optionsSelect = () => page.evaluate((sel) => {
      const s = document.querySelector(sel) || document.querySelector("select");
      return s ? [...s.options].map((x) => x.textContent.trim()) : [];
    }, SELECT_LANGUE);
    // (a) : dire QUEL select a repondu — le sien, ou le premier venu.
    o.mesure("select_vise", await page.evaluate((sel) => (document.querySelector(sel)
      ? sel : (document.querySelector("select") ? "repli: le premier select venu" : "aucun select")), SELECT_LANGUE));
    // (b) : le texte de l'ecran DEBARRASSE des six noms de langue, seul
    // support honnete des lois qui cherchent des signes ou une difference.
    const sansNomsDeLangue = (t) => NOMS_DE_LANGUE.reduce((s, n) => s.split(n).join(" "), t);

    // ① le choix des langues, exactement les six de i18n.js
    const options = await optionsSelect();
    o.mesure("options_langue", options);
    o.ok(options.length === 6, `le choix de langue offre 6 entrees (lu: ${options.length})`);
    for (const attendu of ["Deutsch", "Français", "English", "Türkçe", "Polski", "Română"]) {
      o.ok(options.includes(attendu), `la langue « ${attendu} » est offerte, avec ses signes`);
    }

    // ② et ③ : chaque langue change l'écran, et aucune clé brute ne s'affiche
    const allemand = await texteEcran();
    const cleBrute = new RegExp(CLE_BRUTE);
    o.ok(!cleBrute.test(allemand), "aucune cle brute du dictionnaire en allemand");

    // K-0990 : le changement de langue ne se paie plus 500 ms au hasard.
    // On attend LE FAIT qu'on s'apprete a mesurer — l'ecran a change de
    // texte, ou, pour le retour, il a retrouve l'allemand de depart. Le
    // plafond atteint ne fait rien taire : la lecture qui suit lit le DOM
    // et l'assertion dira ce qu'elle voit, comme avant.
    // 03.09 (c) : un geste qui ne peut pas se poser le DIT, au lieu de
    // mourir en TypeError anonyme ; et l'attente ne rattrape plus QUE son
    // propre plafond — ce qui n'est pas un plafond remonte, comme partout.
    const choisir = async (etiquette, attenduExact = null) => {
      const avant = await texteEcran();
      const refus = await page.evaluate((et, sel) => {
        const s = document.querySelector(sel) || document.querySelector("select");
        if (!s) return "aucun choix de langue a l'ecran";
        const i = [...s.options].findIndex((x) => x.textContent.trim() === et);
        if (i < 0) return `l'etiquette « ${et} » n'est pas dans le choix de langue`;
        s.value = s.options[i].value;
        s.dispatchEvent(new Event("change", { bubbles: true }));
        return null;
      }, etiquette, SELECT_LANGUE);
      o.ok(refus === null, `le choix « ${etiquette} » a pu etre pose sur l'ecran${refus ? ` — ${refus}` : ""}`);
      if (refus !== null) return avant;
      const tLangue = Date.now();
      let atteint = true;
      try {
        await page.waitForFunction((av, ex) => {
          const t = document.body ? document.body.innerText : "";
          return ex === null ? t !== av : t === ex;
        }, { timeout: PLAFOND_LANGUE_MS, polling: 100 }, avant, attenduExact);
      } catch (e) {
        if (!/timeout|waiting failed/i.test(String(e))) throw e;   // une panne reste une panne
        atteint = false;                                           // le plafond ne fait rien taire : la lecture suit
      }
      o.mesure(`langue_${etiquette}_ms`, atteint ? Date.now() - tLangue : null);
      o.mesure(`langue_${etiquette}_plafond_franchi`, !atteint);
      return texteEcran();
    };

    // 03.09 (d) : le sol se rend TOUJOURS, meme si le voyage casse en route.
    try {
      const francais = await choisir("Français");
      o.ok(francais !== allemand, "passer au francais change le texte de l'ecran");
      o.ok(!cleBrute.test(francais), "aucune cle brute en francais");

      // ④ le turc rend ses signes propres quelque part sur l'écran —
      // et la lecture se fait HORS du menu des langues, dont « Français »
      // porterait le ç a la place du turc (03.09 (b)).
      const turc = await choisir("Türkçe");
      o.ok(turc !== allemand, "passer au turc change le texte de l'ecran");
      o.ok(/[çğşİı]/.test(sansNomsDeLangue(turc)),
        "le turc porte ses signes AILLEURS que dans les six noms de langue");
      o.ok(!cleBrute.test(turc), "aucune cle brute en turc");

      const roumain = await choisir("Română");
      o.ok(roumain !== allemand, "passer au roumain change le texte de l'ecran");
      o.ok(!cleBrute.test(roumain), "aucune cle brute en roumain");
      o.mesure("longueurs", { de: allemand.length, fr: francais.length, tr: turc.length, ro: roumain.length });

      // ⑥ (03.09 matin, Q24) — SANS EXCEPTION, ET C'EST DESORMAIS UNE LOI.
      // Combien de lignes de l'ecran (hors noms de langue, hors nom propre)
      // restent MOT POUR MOT l'allemand une fois la langue changee. C'etait
      // une mesure tant que la dette de R23 · A8 etait une decision en
      // attente ; le propriétaire a tranche Q24, les seize clefs et les trois phrases
      // d'erreur sont posees dans i18n.auto.js, les deux plafonds nommes sont
      // a ZERO. Une dette payee ne se garde pas en mesure : elle se garde en
      // assertion, sinon la prochaine phrase muette rentre sans un bruit —
      // c'est la faute exacte que la ligne nue du garde global avait commise.
      // Mesure du 03.09 au matin sur ttFor : 0 des 7 lignes visibles reste
      // allemande, dans les cinq langues.
      // 10.09.2026 : le badge du monde de test (« ⚠ STAGING · TEST », main.jsx)
      // n'est pas une ligne de l'ecran de connexion — il est le meme dans
      // toutes les langues, par construction, et ne se traduit pas.
      const lignes = (t) => sansNomsDeLangue(t).split("\n").map((x) => x.trim())
        .filter((x) => x.length > 3 && /[A-Za-zÀ-ž]/.test(x) && !/Josan|Romuald/.test(x) && !/^⚠\s/.test(x));
      const restees = (t) => { const de = new Set(lignes(allemand)); return lignes(t).filter((x) => de.has(x)); };
      const deTotal = lignes(allemand).length;
      o.mesure("lignes_restees_allemandes", {
        de_total: deTotal,
        fr: restees(francais).length, tr: restees(turc).length, ro: restees(roumain).length,
        exemples_fr: restees(francais).slice(0, 3),
        exemples_tr: restees(turc).slice(0, 3),
        exemples_ro: restees(roumain).slice(0, 3),
      });
      // Le temoin d'abord : une lecture qui ne trouve RIEN a comparer rendrait
      // « zero ligne restee allemande » sur du vide — le vert le plus faux qui
      // soit. L'ecran doit d'abord porter ses lignes.
      o.ok(deTotal >= 5,
        `l'ecran au repos porte bien ses lignes traduisibles, sans quoi ⑥ verdirait sur du vide (lu: ${deTotal})`);
      for (const [nom, texte] of [["francais", francais], ["turc", turc], ["roumain", roumain]]) {
        const r = restees(texte);
        o.ok(r.length === 0,
          `⑥ Q24 — en ${nom}, AUCUNE ligne de l'ecran de connexion ne reste l'allemand mot pour mot`
          + ` (lu: ${r.length} sur ${deTotal}${r.length ? ` — « ${r.slice(0, 3).join(" » « ")} »` : ""})`);
      }

      // retour au sol : l'allemand, comme trouvé. Le critere d'attente est
      // ici l'etat EXACT qu'on s'apprete a asserer (K-0990).
      const retour = await choisir("Deutsch", allemand);
      o.ok(retour === allemand, "le retour a l'allemand rend l'ecran de depart, caractere pour caractere");
    } finally {
      // Le sol, quoi qu'il arrive. L'ecran de connexion garde le choix dans
      // `localStorage` (`josan_login_lang`, AuthGate.jsx l.18) : le contexte
      // isole du cadre l'emporte, mais un sol se rend, il ne se delegue pas.
      // L'echec de la restauration est MESURE, jamais avale.
      await page.evaluate((sel) => {
        const s = document.querySelector(sel) || document.querySelector("select");
        if (!s) return;
        const i = [...s.options].findIndex((x) => x.textContent.trim() === "Deutsch");
        if (i < 0) return;
        s.value = s.options[i].value;
        s.dispatchEvent(new Event("change", { bubbles: true }));
      }, SELECT_LANGUE).catch((e) => o.mesure("restauration_du_sol_echouee", String(e).slice(0, 160)));
    }

    // ③ tenue sur TOUT le voyage, et non plus aux quatre instants de
    // lecture : la veille armee a la creation du document a echantillonne
    // l'ecran toutes les 150 ms, de la premiere peinture au dernier
    // changement de langue (K-0990).
    const veille = await page.evaluate(() => window.__veilleSprachen || null);
    o.mesure("veille_echantillons", veille ? veille.echantillons : null);
    o.mesure("veille_langues_max", veille ? veille.langues : null);
    o.mesure("veille_cle_brute_vue", veille ? veille.cleBruteVue : null);
    // 03.09 : la veille a une borne — si elle s'est eteinte AVANT la fin du
    // voyage, la loi ③ n'a pas couvert le dernier bout, et cela se lit ici.
    o.mesure("veille_arret", veille ? (veille.arret || "veille encore vivante") : null);
    o.ok(!!veille && veille.arret === null,
      `la veille a tenu tout le voyage sans atteindre sa borne de ${VEILLE_DUREE_MAX_MS / 1000} s`
      + ` (etat: ${veille ? (veille.arret || "vivante") : "aucune veille"})`);
    o.ok(!!veille && veille.echantillons > 0,
      `l'ecran a bien ete veille en continu depuis sa creation (echantillons: ${veille ? veille.echantillons : "aucun"})`);
    o.ok(!!veille && veille.cleBruteVue === null,
      "a AUCUN instant du voyage une cle brute du dictionnaire n'a paru a l'ecran"
      + ` (vue: ${veille ? (veille.cleBruteVue === null ? "jamais" : `« ${veille.cleBruteVue} »`) : "?"})`);
  },
};
