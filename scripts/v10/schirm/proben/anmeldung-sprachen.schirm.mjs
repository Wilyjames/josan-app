// ============================================================
//  SONDE SCHIRM · anmeldung-sprachen — l'écran public parle les six
//  langues de la maison, sans clé brute et sans perdre ses signes.
//
//  SOLL (d'où il vient) : i18n.js sert LANGS = de, fr, en, tr, pl, ro ;
//  la campagne a payé des défauts de diacritiques (turc, roumain) et de
//  mélange de langues (n335, n336) — cette sonde garde l'entrée de la
//  maison. Lois : ① le choix de langue offre exactement les six ;
//  ② passer à une autre langue CHANGE le texte de l'écran (le français
//  au minimum, témoin fort) ; ③ aucune clé brute du dictionnaire ne
//  s'affiche, et cela À AUCUN INSTANT du voyage, pas seulement quand la
//  sonde regarde (veille armée à la création du document, K-0990) ;
//  ④ le turc rend ses signes propres (ç, ğ, ş, İ, ı) ;
//  ⑤ zéro erreur console pendant tout le voyage (le runner la compte).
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
    await page.evaluateOnNewDocument((source) => {
      const rx = new RegExp(source);
      const v = { echantillons: 0, cleBruteVue: null, langues: 0 };
      window.__veilleSprachen = v;
      setInterval(() => {
        const t = document.body ? (document.body.innerText || "") : "";
        v.echantillons++;
        const s = document.querySelector("select");
        if (s && s.options.length > v.langues) v.langues = s.options.length;
        if (v.cleBruteVue === null) {
          const m = t.match(rx);
          if (m) v.cleBruteVue = m[0].trim().slice(0, 80);
        }
      }, 150);
    }, CLE_BRUTE);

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
      await page.waitForFunction(() => {
        const s = document.querySelector("select");
        return !!s && s.options.length === 6;
      }, { timeout: PLAFOND_RENDU_MS, polling: 100 });
      renduMs = Date.now() - tRendu;
    } catch {
      const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "")
        .replace(/\s+/g, " ").slice(0, 120));
      o.ok(false, `le choix de langue ne s'est JAMAIS rendu en ${PLAFOND_RENDU_MS / 1000} s`
        + ` — dernier ecran lu : « ${dernier} ». Ce n'est pas une lenteur, c'est un ecran qui ne vient pas.`);
    }
    o.mesure("rendu_du_choix_ms", renduMs);

    const texteEcran = () => page.evaluate(() => document.body.innerText);
    const optionsSelect = () => page.evaluate(() => {
      const s = document.querySelector("select");
      return s ? [...s.options].map((x) => x.textContent.trim()) : [];
    });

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
    const choisir = async (etiquette, attenduExact = null) => {
      const avant = await texteEcran();
      await page.evaluate((et) => {
        const s = document.querySelector("select");
        const i = [...s.options].findIndex((x) => x.textContent.trim() === et);
        s.value = s.options[i].value;
        s.dispatchEvent(new Event("change", { bubbles: true }));
      }, etiquette);
      await page.waitForFunction((av, ex) => {
        const t = document.body.innerText;
        return ex === null ? t !== av : t === ex;
      }, { timeout: PLAFOND_LANGUE_MS, polling: 100 }, avant, attenduExact).catch(() => { });
      return texteEcran();
    };

    const francais = await choisir("Français");
    o.ok(francais !== allemand, "passer au francais change le texte de l'ecran");
    o.ok(!cleBrute.test(francais), "aucune cle brute en francais");

    // ④ le turc rend ses signes propres quelque part sur l'écran
    const turc = await choisir("Türkçe");
    o.ok(turc !== allemand, "passer au turc change le texte de l'ecran");
    o.ok(/[çğşİı]/.test(turc.replace(/Türkçe/g, "")), "le turc porte ses signes (hors le nom de la langue)");
    o.ok(!cleBrute.test(turc), "aucune cle brute en turc");

    const roumain = await choisir("Română");
    o.ok(!cleBrute.test(roumain), "aucune cle brute en roumain");
    o.mesure("longueurs", { de: allemand.length, fr: francais.length, tr: turc.length, ro: roumain.length });

    // retour au sol : l'allemand, comme trouvé. Le critere d'attente est
    // ici l'etat EXACT qu'on s'apprete a asserer (K-0990).
    const retour = await choisir("Deutsch", allemand);
    o.ok(retour === allemand, "le retour a l'allemand rend l'ecran de depart, caractere pour caractere");

    // ③ tenue sur TOUT le voyage, et non plus aux quatre instants de
    // lecture : la veille armee a la creation du document a echantillonne
    // l'ecran toutes les 150 ms, de la premiere peinture au dernier
    // changement de langue (K-0990).
    const veille = await page.evaluate(() => window.__veilleSprachen || null);
    o.mesure("veille_echantillons", veille ? veille.echantillons : null);
    o.mesure("veille_langues_max", veille ? veille.langues : null);
    o.mesure("veille_cle_brute_vue", veille ? veille.cleBruteVue : null);
    o.ok(!!veille && veille.echantillons > 0,
      `l'ecran a bien ete veille en continu depuis sa creation (echantillons: ${veille ? veille.echantillons : "aucun"})`);
    o.ok(!!veille && veille.cleBruteVue === null,
      "a AUCUN instant du voyage une cle brute du dictionnaire n'a paru a l'ecran"
      + ` (vue: ${veille ? (veille.cleBruteVue === null ? "jamais" : `« ${veille.cleBruteVue} »`) : "?"})`);
  },
};
