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
//  s'affiche ; ④ le turc rend ses signes propres (ç, ğ, ş, İ, ı) ;
//  ⑤ zéro erreur console pendant tout le voyage (le runner la compte).
// ============================================================
export const probe = {
  nom: "anmeldung-sprachen",
  braucht: "oeffentlich",
  origine: "loi des langues (KONZEPT-V10 ch. 5.4) · précédents n335/n336, diacritiques tr/ro",
  joue: async (page, o) => {
    await page.goto(o.base + "/", { waitUntil: "networkidle2", timeout: 30000 });
    await o.attendre(600);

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
    const cleBrute = /(?:^|\s)[a-z][a-z0-9_]*(?:\.[a-z0-9_]+){2,}(?:\s|$)/;
    o.ok(!cleBrute.test(allemand), "aucune cle brute du dictionnaire en allemand");

    const choisir = async (etiquette) => {
      await page.evaluate((et) => {
        const s = document.querySelector("select");
        const i = [...s.options].findIndex((x) => x.textContent.trim() === et);
        s.value = s.options[i].value;
        s.dispatchEvent(new Event("change", { bubbles: true }));
      }, etiquette);
      await o.attendre(500);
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

    // retour au sol : l'allemand, comme trouvé
    const retour = await choisir("Deutsch");
    o.ok(retour === allemand, "le retour a l'allemand rend l'ecran de depart, caractere pour caractere");
  },
};
