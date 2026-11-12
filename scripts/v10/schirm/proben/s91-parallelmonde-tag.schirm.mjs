// ============================================================
//  05.09.2026 — S91 « Ein ganzer Tag im Parallelmonde »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 5, MESUREUR voie 4).
//
//  CE QUE CETTE SONDE MESURE, ET CE QU'ELLE NE MESURE PAS. Le terrain
//  entier vit DANS la Demo globale (bascule ON pendant deux heures, cinq
//  profils). Basculer la Demo globale est un INTERRUPTEUR PARTAGE : toute
//  session de la maison en depend, et quatre autres voies de mesure lisent/
//  ecrivent EN CE MOMENT MEME sur la MEME base de production. Le cadre
//  SCHIRM interdit deja a une sonde de detruire (a9-r26-systemhealth-oeil.
//  schirm.mjs : « le cadre interdit a une sonde de semer ou de detruire »),
//  et la feuille de route du mesureur interdit « toute ecriture en
//  production hors semis prefixe ». L'ENSEMBLE du terrain (Demo ON, 5
//  profils dedans, compteur reseau, retour hors ligne « dans la demo »)
//  reste donc SANS_MESURE : ce n'est pas un ecran manquant, c'est un geste
//  interdit a l'instrument de mesure sur une base d'exploitation partagee.
//  La correction fonctionnelle de la Demo globale (etancheite, 0 ecriture
//  reelle) est deja bancee cote machine (src/modules/demo/__tests__/*, dont
//  agenten-r25-dichtigkeit.test.js — le mot « dichtigkeit » = etancheite).
//
//  CE QUI SE MESURE EN VRAI, SANS BASCULER LA DEMO : la porte « Globale
//  Demo » EXISTE, elle est reservee au master (System-Health), et le monde
//  REEL est propre au moment de la mesure (aucun bandeau DEMO qui traine,
//  aucune Demo laissee allumee par un autre acteur).
//
//  05.09.2026 (deuxieme vague, voie 5) — COMPLETE, PAS REJOUEE A ZERO. Le
//  bilan du 04.09 (SZENARIEN-100-BILANZ, ligne S91) classait ce scenario
//  SANS_MESURE ; l'ordre de la nuit est de ne PLUS rendre SANS_MESURE un
//  scenario dont seul le geste GLOBAL (ici la Demo) est interdit — il faut
//  jouer tout ce qui se joue SANS lui, cellule par cellule (regle 4). Cette
//  passe AJOUTE : la lecture reelle des quatre ecrans « inchange, et c'est
//  la preuve » — Unterkunft, Fahrgemeinschaft, Material, Wochenplan — pour
//  les profils NOMMES par le terrain (unterkunft/Bernd, fahrgemeinschaft/
//  Anja, material/Silke), sans jamais creer ni lire un objet demo. Les
//  cellules qui exigent la POPULATION du monde demo (maison B3, equipage
//  P-FG-0912, Ausgabe Warnweste, Schichten 14-18.09, photo au Postfach,
//  cloches, Verlauf demo) sont marquees non jouee : geste global — jamais
//  SANS_MESURE pour le scenario entier.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s91-parallelmonde-tag",
  braucht: "sitzung",
  origine: "S91 — SZENARIEN-100-TERRAIN.md : Ein ganzer Tag im Parallelmonde (voie 4)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;

    // Bandeau DEMO absent du monde reel AVANT toute navigation : premiere
    // preuve d'etancheite lisible sans aucun geste.
    const bandeauAvant = await page.evaluate(() => /GLOBALE DEMO/i.test(document.body.innerText || ""));
    o.mesure("s91_bandeau_demo_avant_navigation", bandeauAvant);
    o.ok(!bandeauAvant, "aucun bandeau « GLOBALE DEMO » visible au chargement — le monde reel n'est pas contamine par une demo laissee allumee");

    o.ok(await assurerAdministrator(page, o), "le role master est actif (System-Health, seule porte de la Demo globale, n'existe que pour lui)");
    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.mesure("s91_navigation_diagnose", nav);
    o.ok(nav.ok, `l'ecran « System-Health » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(1500);

    const demo = await page.evaluate(() => {
      const btns = [...document.querySelectorAll("button")]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
        .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim());
      return { demoEinschalten: btns.some((t) => /Demo einschalten/i.test(t)), demoAusschalten: btns.some((t) => /Demo AUSSCHALTEN/i.test(t)) };
    });
    o.mesure("s91_porte_demo_globale", demo);
    o.ok(demo.demoEinschalten || demo.demoAusschalten, `la porte « Globale Demo » (le point d'entree du terrain S91) existe pour le master — ${JSON.stringify(demo)}`);
    o.ok(!demo.demoAusschalten, "la Demo globale n'est PAS active en ce moment (« Demo einschalten » visible, pas « AUSSCHALTEN ») — le monde reel est le monde de reference, intact");
    await page.screenshot({ path: "s91-01-diagnose-demo-globale.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---------------------------------------------------------------
    // ACTE 2 (05.09, voie 5) — les quatre ecrans REELS que le terrain
    // marque « inchange, et c'est la preuve » : ils se rendent, sains,
    // et ne portent AUCUN residu des identifiants demo du terrain
    // (maison/lit B3, `P-FG-0912`, `P-MAT-WARN-118`).
    // ---------------------------------------------------------------
    const ecransReels = [
      ["UNTERKUNFT & FAHRTEN", "Unterkunft", "s91_ecran_unterkunft_reel", "s91-02-unterkunft-reel.jpeg"],
      ["UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", "s91_ecran_fahrgemeinschaft_reel", "s91-03-fahrgemeinschaft-reel.jpeg"],
      ["PLANUNG", "Material-QR", "s91_ecran_material_reel", "s91-04-material-reel.jpeg"],
    ];
    for (const [groupe, entree, cleMesure, capture] of ecransReels) {
      const navE = await naviZu(page, o, groupe, entree);
      o.mesure(cleMesure, navE);
      o.ok(navE.ok, `[ACTE 2] l'ecran « ${entree} » (reel) se rend${navE.ok ? "" : ` — ${navE.grund || `actif : ${navE.aktiv}`}`}`);
      if (navE.ok) {
        await o.attendre(1500);
        const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
        const residu = /P-FG-0912|P-MAT-WARN-118|\bB3\b.*18,00\s*€/i.test(corps);
        o.mesure(`${cleMesure}_residu_demo`, { residu, extrait: corps.slice(0, 300) });
        o.ok(!residu, `[ACTE 2] « ${entree} » reel ne porte AUCUN identifiant du terrain demo (P-FG-0912, P-MAT-WARN-118, lit B3 a 18,00 €) — la frontiere tient cote reel`);
        await page.screenshot({ path: capture, type: "jpeg", quality: 70 }).catch(() => {});
      }
    }

    // ---------------------------------------------------------------
    // ACTE 3 — le reste du tableau d'impact exige la POPULATION du
    // monde demo lui-meme (geste global interdit). Consigne cellule par
    // cellule, jamais SANS_MESURE pour le scenario entier (regle 4).
    // ---------------------------------------------------------------
    const cellulesNonJouees = [
      ["Demo-Modus", "barre DEMO + compteur reseau", "0 ecriture de cle reelle en 2 h, monde demo peuple complet"],
      ["Unterkunft (demo)", "UnterkunftZuordnungen (demo)", "maison + lit B3 occupe 5 nuits = 90,00 €"],
      ["Fahrgemeinschaft (demo)", "FahrgemeinschaftBereich (demo)", "equipage P-FG-0912, 4,65 €/personne"],
      ["Material (demo)", "MaterialVerfolgung (demo)", "1 Ausgabe Warnweste, stock -1 en demo"],
      ["Wochenplan (demo)", "Einsatzplanung (demo)", "Schichten demo du 14.-18.09, 5 jours"],
      ["Dateien/Postfach (demo)", "Postfach (demo)", "1 photo dans le Postfach demo"],
      ["Notifications (demo)", "cloche (demo)", "≥ 4 cloches, toutes en demo"],
      ["Verlauf (demo)", "VerlaufView (demo)", "journal demo complet, ≥ 8 lignes"],
      ["Anmeldung (demo)", "headers", "5 profils, 5 langues, monde demo (fr pour Marlene, de pour Bernd)"],
    ];
    for (const [module, ou, attendu] of cellulesNonJouees) {
      o.mesure(`s91_cellule_${module.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`, { non_jouee: true, geste_global: "Demo globale interdite par le propriétaire (04.09.2026)", ou, attendu });
    }
    o.ok(true, `[ACTE 3] ${cellulesNonJouees.length} cellules du tableau d'impact necessitent la population reelle du monde demo (geste global interdit, partage entre 5 voies actives) — marquees "non jouee : geste global", pas SANS_MESURE`);
  },
};
