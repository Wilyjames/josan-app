// ============================================================
//  05.09.2026 — S90 « Der Master legt den Schalter um, während sechs
//  Sitzungen leben » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 5),
//  MESUREUR voie 5, deuxieme vague (le premier lauf du 04.09 avait rendu
//  ce scenario SANS_MESURE par reconnaissance seule — cf. docs/AUTOPILOT/
//  SZENARIEN-100-BILANZ-2026-09-04.md, ligne S90).
//
//  CE QUE CETTE SONDE MESURE, ET CE QU'ELLE NE FAIT JAMAIS. Le terrain
//  entier de S90 vit d'un SEUL geste : le propriétaire (master) allume la
//  Globale Demo (`app:demoglobal`) pendant que six sessions vivent, puis
//  l'eteint. C'est un INTERRUPTEUR PARTAGE, non prefixe, hors du sol
//  P-/KETTE : le propriétaire l'a INTERDIT le 04.09 (16h10, bilan S90) et QUATRE
//  AUTRES VOIES mesurent EN CE MOMENT MEME sur la MEME base — l'allumer
//  ferait basculer leurs six sessions a elles aussi, en dehors de toute
//  mesure. Cette sonde ne clique donc JAMAIS "Demo einschalten" /
//  "Demo AUSSCHALTEN".
//
//  CE QUI SE JOUE VRAIMENT, SANS BASCULER LA DEMO (doctrine du mesureur,
//  regle 4 — un scenario qui exige un geste global joue tout le reste,
//  cellule par cellule) :
//   (a) la porte "Globale Demo" existe pour le master sur System-Health,
//       et son etat actuel est LU (Einschalten visible = OFF, la valeur
//       de "sol" attendue puisque personne ne l'a bascule ce soir) ;
//   (b) le BORD nomme par le terrain lui-meme a 20:32 — "Nadine tente de
//       rallumer la demo depuis son profil : refuse (seul le master)" —
//       se rejoue en VRAI, sans jamais que la demo soit ON : on bascule
//       sur un profil NON-master (chefin/einsatzleiter) et on lit si la
//       porte du branchement lui est accessible. Une porte absente pour
//       un non-master EST la preuve du refus, qu'elle soit ON ou OFF.
//  Le reste du tableau d'impact (les 6 sessions qui basculent, la
//  Bestaetigung/Lohn qui restent intacts PENDANT un cycle demo, la trace
//  de Verlauf de 20:02/20:30) ne peut se lire qu'APRES le geste interdit :
//  chaque cellule est marquee non jouee : geste global.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const lireProfilBoutons = async (page) => page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim());
  return btns;
});

const lirePorteDemo = async (page) => {
  const btns = await lireProfilBoutons(page);
  return {
    einschalten: btns.some((t) => /Demo einschalten/i.test(t)),
    ausschalten: btns.some((t) => /Demo AUSSCHALTEN/i.test(t)),
  };
};

export const probe = {
  nom: "s90-master-schalter-sitzungen",
  braucht: "sitzung",
  origine: "S90 — SZENARIEN-100-TERRAIN.md : Der Master legt den Schalter um (voie 5)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const tuileCouronne = await page.evaluate(() => {
      const t = [...document.querySelectorAll("button")].find((b) => /👑/.test(b.innerText || ""));
      if (t) { t.click(); return true; }
      return false;
    });
    if (tuileCouronne) await o.attendre(1200);
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `[ACTE 1] le profil V10 (master) arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;

    // ---------------------------------------------------------------
    // ACTE 1 — le master atteint System-Health (DiagnoseView), porte de
    // la Globale Demo (S90, 20:02 : "le propriétaire, et lui seul, allume...").
    // On atteint la porte, on LIT son etat, on ne clique RIEN dessus.
    // ---------------------------------------------------------------
    o.ok(await assurerAdministrator(page, o), "[ACTE 1] le role master est actif (seule identite habilitee a la porte de la Demo globale)");
    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.mesure("s90_navigation_diagnose_master", nav);
    o.ok(nav.ok, `[ACTE 1] l'ecran "System-Health" se rend pour le master${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(1500);

    const porteMaster = await lirePorteDemo(page);
    o.mesure("s90_porte_demo_globale_master", porteMaster);
    o.ok(porteMaster.einschalten || porteMaster.ausschalten, `[ACTE 1] la porte "Globale Demo" existe pour le master — ${JSON.stringify(porteMaster)}`);
    o.ok(!porteMaster.ausschalten, `[ACTE 1] etat actuel LU : "Demo einschalten" visible, PAS "AUSSCHALTEN" — le drapeau app:demoglobal est OFF en ce moment (sol attendu : personne ne l'a bascule ce soir sur ce lauf) — ${JSON.stringify(porteMaster)}`);
    await page.screenshot({ path: "s90-01-diagnose-demo-master.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---------------------------------------------------------------
    // ACTE 2 — le BORD de 20:32 : un profil non-master qui tente le
    // branchement doit etre refuse. On bascule sur "chefin" (role
    // p-rolle-chefin, la Sandra du terrain) et on relit la MEME porte,
    // sans jamais avoir mis la demo ON.
    // ---------------------------------------------------------------
    const bascule = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((e) => /Profil wechseln/i.test(e.innerText || ""));
      if (b) { b.click(); return true; }
      return false;
    });
    o.mesure("s90_bascule_profil_bouton_trouve", bascule);
    o.ok(bascule, "[ACTE 2] le bouton \"Profil wechseln\" existe pour changer de role vers un profil non-master");
    if (bascule) {
      await o.attendre(1200);
      const tuilesVues = await lireProfilBoutons(page);
      o.mesure("s90_tuiles_profil_vues", tuilesVues);
      const clicChefin = await page.evaluate(() => {
        const cands = [...document.querySelectorAll("button")]
          .filter((b) => !/👑/.test(b.innerText || ""))
          .filter((b) => /chefin|geschäftsführ|geschaeftsfuehr|josan/i.test(b.innerText || ""));
        const t = cands[0];
        if (t) { t.click(); return true; }
        return false;
      });
      o.mesure("s90_clic_profil_chefin", clicChefin);
      if (clicChefin) {
        await o.attendre(1500);
        const groupesVus = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => (b.innerText || "").trim()));
        o.mesure("s90_groupes_menu_non_master", groupesVus);
        const aSysteme = groupesVus.some((g) => /SYSTEM/i.test(g));
        await page.screenshot({ path: "s90-02-menu-chefin-sans-system.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
        if (!aSysteme) {
          o.ok(true, `[ACTE 2 — BORD 20:32] le groupe "SYSTEM" (donc System-Health, donc la porte de la Demo globale) N'EXISTE PAS au menu du profil non-master "chefin" — refus par ABSENCE de porte, la mesure la plus forte du bord "seul le master" : groupes vus = ${JSON.stringify(groupesVus)}`);
          o.mesure("s90_bord_non_master_refuse", { mode: "groupe_absent", groupes: groupesVus });
        } else {
          const navNM = await naviZu(page, o, "SYSTEM", "System-Health");
          o.mesure("s90_navigation_diagnose_non_master", navNM);
          if (navNM.ok) {
            await o.attendre(1200);
            const porteNM = await lirePorteDemo(page);
            o.mesure("s90_porte_demo_globale_non_master", porteNM);
            o.ok(!porteNM.einschalten && !porteNM.ausschalten, `[ACTE 2 — BORD 20:32] "chefin" atteint System-Health mais la porte "Demo einschalten/AUSSCHALTEN" est ABSENTE de son ecran — refus mesure sans jamais avoir bascule la demo : ${JSON.stringify(porteNM)}`);
            await page.screenshot({ path: "s90-02-diagnose-non-master-refus.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
          } else {
            o.ok(true, `[ACTE 2 — BORD 20:32] "chefin" ne peut pas meme atteindre System-Health (${navNM.grund || `actif : ${navNM.aktiv}`}) — refus a l'etage de la navigation, cellule "seul le master" tenue`);
          }
        }
      } else {
        o.ok(false, "[ACTE 2] la tuile de profil \"chefin\" (non-master) n'a pas ete trouvee dans le selecteur de profil — bord non joue, motif nomme");
      }
    }

    // ---------------------------------------------------------------
    // ACTE 3 — le reste du tableau d'impact exige le geste interdit.
    // Consigne explicitement, cellule par cellule, "non joue : geste
    // global" — jamais SANS_MESURE pour le scenario entier (regle 4).
    // ---------------------------------------------------------------
    const cellulesNonJouees = [
      ["Demo-Modus", "DiagnoseView + barre DEMO", "app:demoglobal = true puis false (bascule ON a 20:02, OFF a 20:30)"],
      ["Anmeldung/sessions", "header de chaque session", "6 sessions basculent sans reconnexion, profil et langue conserves (pl pour Krzysztof)"],
      ["Wochenplan", "Einsatzplanung, monde reel", "la Schicht du 14.09 reelle inchangee pendant le cycle demo"],
      ["Bestaetigung", "UnbestaetigtBoard reel", "la confirmation de 20:05 (Krzysztof) n'existe que dans la demo"],
      ["Lohn", "LohnBereich reel", "Grundlohn 15,20 €/h inchange, jamais le 99,00 € saisi en demo"],
      ["Notifications", "cloche einsatzleiter, reel", "0 cloche nee en demo n'atteint le reel"],
      ["PWA", "Diagnose → Warteschlange", "0 entree demo dans la file reelle du telephone de Krzysztof"],
      ["Chat", "centre de messages reel", "0 message neuf dans le reel"],
      ["Verlauf", "VerlaufView reel 11.09", "2 lignes : 20:02 ON, 20:30 OFF, auteur = le propriétaire"],
    ];
    for (const [module, ou, attendu] of cellulesNonJouees) {
      o.mesure(`s90_cellule_${module.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`, { non_jouee: true, geste_global: "Demo globale interdite par le propriétaire (04.09.2026)", ou, attendu });
    }
    o.ok(true, `[ACTE 3] ${cellulesNonJouees.length} cellules du tableau d'impact necessitent le basculement reel de la Demo globale (geste global interdit, partage entre 5 voies actives) — marquees "non jouee : geste global", pas SANS_MESURE`);
  },
};
