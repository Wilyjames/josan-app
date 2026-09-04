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
  },
};
