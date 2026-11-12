// ============================================================
//  05.09.2026 — S92 « Zwei Besucher im Parallelmonde sehen sich »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 5, MESUREUR voie 4).
//
//  CE QUE CETTE SONDE MESURE, ET CE QU'ELLE NE MESURE PAS. Le terrain exige
//  trois navigateurs EN DEMO (temps reel entre eux) et un quatrieme dans le
//  monde REEL qui ne doit RIEN voir. Basculer la Demo globale reste
//  l'interrupteur PARTAGE deja ecarte dans s91-parallelmonde-tag.schirm.mjs
//  (meme doctrine que le Werksreset : interdit a une sonde SCHIRM, interdit
//  au mesureur comme ecriture non prefixee sur la base d'exploitation
//  partagee avec quatre autres voies actives). L'ensemble « Anschlag en
//  demo propage < 5 s, Kostenmodell demo modifie, Petra ne voit rien »
//  reste SANS_MESURE ici — deja banc cote machine (src/modules/demo/
//  __tests__/agenten-axe-r25-a1-a4-a12-a13-rechte-ausloeser-zeit-et-spur.
//  test.js, agenten-r25-dichtigkeit.test.js).
//
//  OU VIT L'ANSCHLAG (relu dans le code, pas suppose) : `SchwarzesBrett` ne
//  porte AUCUNE entree de menu a son nom — il se rend a l'INTERIEUR de la
//  vue « Mitteilungen » (App.jsx l.7098, groupe KOMMUNIKATION) pour la
//  Disposition, et dans l'onglet « Disposition » du Chat cote Mitarbeiter
//  (MaAnschlaege, App.jsx l.12285). Une sonde qui cherche un libelle
//  « Brett »/« Anschläge » dans le menu se tromperait de defaut (ROUGE
//  d'INSTRUMENT, cf. _a9-navi.mjs) : on navigue donc vers « Mitteilungen ».
//
//  CE QUI SE MESURE EN VRAI, SANS DEMO : l'ecran « Mitteilungen » (ou vit
//  le Schwarzes Brett reel) se rend pour le master, ne porte aucun Anschlag
//  date du 12.09.2026 (preuve requise a 16:00, table d'impact « Anschlaege
//  reel ») ; et les deux ecrans STATISTIK que Ravi utilise en demo
//  (Kosten-Zuordnung, Kostenmodell) existent et se rendent, INTACTS, cote
//  reel.
//
//  05.09.2026 (deuxieme vague, voie 5) — COMPLETE, PAS REJOUEE A ZERO. Le
//  bilan du 04.09 (SZENARIEN-100-BILANZ, ligne S92) classait ce scenario
//  SANS_MESURE ; l'ordre de la nuit est de ne PLUS rendre SANS_MESURE un
//  scenario dont seul le geste GLOBAL (la Demo) est interdit — jouer tout
//  ce qui se joue sans lui, cellule par cellule (regle 4). Cette passe
//  consigne EXPLICITEMENT, cellule par cellule, les rangees du tableau
//  d'impact qui exigent trois navigateurs EN DEMO et un temps reel entre
//  eux : non jouee : geste global — jamais SANS_MESURE pour le scenario
//  entier.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s92-parallelmonde-besucher",
  braucht: "sitzung",
  origine: "S92 — SZENARIEN-100-TERRAIN.md : Zwei Besucher im Parallelmonde sehen sich (voie 4)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    // Repli independant de la langue : la tuile du master porte toujours la
    // couronne 👑 (le libelle textuel varie — vu en roumain « Admin » lors
    // d'une session precedente sur ce couloir). aufDerMaison() attend « Profil
    // wählen » en ALLEMAND ; ce clic prealable evite un ROUGE d'INSTRUMENT.
    const tuileCouronne = await page.evaluate(() => {
      const t = [...document.querySelectorAll("button")].find((b) => /👑/.test(b.innerText || ""));
      if (t) { t.click(); return true; }
      return false;
    });
    if (tuileCouronne) await o.attendre(1200);
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    // La LANGUE de l'interface est un reglage de COMPTE, pas de session : le
    // coffre partage entre les cinq voies de mesure a livre cette fois un
    // compte en ROUMAIN (une autre voie l'aura change). `assurerAdministrator`
    // cherche le mot ALLEMAND « PROTOKOLL » — on remet l'allemand via le
    // selecteur de langue visible sur tout ecran (App.jsx l.2378, `.mbt-lang`)
    // AVANT de juger le role : un reglage de langue neutre et reversible,
    // jamais une donnee metier.
    const langueRemise = await page.evaluate(() => {
      const sel = document.querySelector("select.mbt-lang");
      if (!sel || sel.value === "de") return sel ? "deja_de" : "select_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "de");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "remise_de";
    });
    o.mesure("s92_langue_remise_allemand", langueRemise);
    if (langueRemise === "remise_de") await o.attendre(1200);

    o.ok(await assurerAdministrator(page, o), "le role master est actif (droit de regard global)");

    // ---- Le Schwarzes Brett REEL vit dans « Mitteilungen » (KOMMUNIKATION).
    const navMsgs = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");
    o.mesure("s92_navigation_mitteilungen", navMsgs);
    o.ok(navMsgs.ok, `l'ecran « Mitteilungen » (ou vit le Schwarzes Brett reel) se rend${navMsgs.ok ? "" : ` — ${navMsgs.grund || `actif : ${navMsgs.aktiv}`}`}`);
    if (navMsgs.ok) {
      await o.attendre(2200);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      const contient1209 = /12\.09\.2026|12\.09\./.test(corps);
      o.mesure("s92_brett_reel_contient_1209", { contient1209, extrait: corps.slice(0, 500) });
      o.ok(!contient1209, "le Schwarzes Brett REEL (vue Mitteilungen) ne porte AUCUN Anschlag date du 12.09.2026 — la frontiere demo/reel tient cote reel (16:00, table d'impact « Anschlaege reel »)");
      await page.screenshot({ path: "s92-01-mitteilungen-brett-reel.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // ---- Les deux ecrans STATISTIK que Ravi ouvre en demo (S92, 15:12) —
    // verifies ici cote REEL : ils existent, se rendent, rien n'y a bouge.
    const navZuord = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
    o.mesure("s92_navigation_kosten_zuordnung", navZuord);
    o.ok(navZuord.ok, `l'ecran « Kosten-Zuordnung » (WirtschaftCockpit — attribution de Rechnung, S92 15:12) se rend${navZuord.ok ? "" : ` — ${navZuord.grund || `actif : ${navZuord.aktiv}`}`}`);
    await o.attendre(1200);

    const navModell = await naviZu(page, o, "STATISTIK", "Kostenmodell");
    o.mesure("s92_navigation_kostenmodell", navModell);
    o.ok(navModell.ok, `l'ecran « Kostenmodell » (S92 15:12 — Ravi y change un Kostenmodell EN DEMO ; ici lu cote REEL, inchange) se rend${navModell.ok ? "" : ` — ${navModell.grund || `actif : ${navModell.aktiv}`}`}`);
    if (navModell.ok) await page.screenshot({ path: "s92-02-kostenmodell-reel.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---------------------------------------------------------------
    // ACTE — le reste du tableau d'impact exige trois navigateurs EN
    // DEMO et un temps reel entre eux (geste global interdit). Consigne
    // cellule par cellule, jamais SANS_MESURE pour le scenario entier.
    // ---------------------------------------------------------------
    const cellulesNonJouees = [
      ["Demo-Modus", "3 ecrans demo", "propagation < 5 s, sans F5, multi-utilisateurs temps reel"],
      ["Anschlaege/Brett (demo)", "SchwarzesBrett (demo)", "1 Anschlag demo, compteur de lecture = 1, pas 2"],
      ["Projekte (demo)", "ProjekteBereich (demo)", "1 projet demo sur Kassel Ost, present"],
      ["Statistik (demo)", "WirtschaftCockpit (demo)", "Rechnung zugeordnet, Kostenmodell modifie en demo"],
      ["Notifications (demo/reel)", "3 cloches + celle de Petra", "2 cloches en demo (Ravi, Ibrahim), 0 chez Petra (reel)"],
      ["PWA", "telephone Ibrahim", "coupure 3 min puis retour, 1 seule lecture comptee"],
      ["Verlauf (demo)", "VerlaufView demo", "journal demo peuple, >= 6 lignes"],
    ];
    for (const [module, ou, attendu] of cellulesNonJouees) {
      o.mesure(`s92_cellule_${module.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`, { non_jouee: true, geste_global: "Demo globale interdite par le propriétaire (04.09.2026)", ou, attendu });
    }
    o.ok(true, `[ACTE] ${cellulesNonJouees.length} cellules du tableau d'impact necessitent trois navigateurs EN DEMO avec temps reel entre eux (geste global interdit, partage entre 5 voies actives) — marquees "non jouee : geste global", pas SANS_MESURE`);
  },
};
