// ============================================================
//  05.09.2026 — S86 a S90 · lot MESUREUR voie 3 (« LE TRANSVERSAL ET LA
//  COQUILLE », docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, Auteur 5,
//  S81-S100). Cinq sondes independantes, un seul fichier — meme forme
//  que le lot precedent de cette meme voie (_s61-65-kommunikation-
//  voie3-gemeinsam.mjs).
//
//  DOCTRINE DE CE PASSAGE (50 min, cinq scenarios lourds — file
//  d'attente hors ligne par compte, camera QR + Fuhrpark, Service
//  Worker differe, rejeu de file coupe au milieu, Demo globale sur six
//  sessions). Le cadre SCHIRM (puppeteer-core, une fenetre) N'OFFRE
//  AUCUN bridage reseau ni caméra reelle : chaque sonde fait donc la
//  RECONNAISSANCE D'ECRAN complete (tous les groupes/entrees du tableau
//  d'impact, sous le role reel ou sa tuile de « Profil wechseln »), et
//  mesure ce qui SE LIT sans semis ni ecriture (le pied de file
//  d'attente, la bannicre Demo, la matrice des tuiles) — la
//  choregraphie complete (deux comptes distincts sur le meme telephone,
//  la coupure reseau AU MILIEU d'un rejeu, un vrai second build pour le
//  Service Worker, une vraie photo de camera) reste hors de ce budget
//  et chaque bilan le dit expressement plutot que de fabriquer un vert.
//
//  DECOUVERTE DE DEBUT DE PASSAGE (avant d'ouvrir Chrome) — src PLUS
//  NEUF QUE dist, et un correcteur VISIBLEMENT EN TRAIN D'ECRIRE : plus
//  de 25 fichiers modifies et non commit (git status), dont
//  src/legacy/App.jsx qui porte, daté 04.09.2026, un commentaire NOMMANT
//  S86 ligne 1822 (« Die Warteschlange gehört dem Konto, nicht dem
//  Telefon ») et le composant `WarteschlangeFuss` (pied de la barre
//  laterale : compteur de file, entrees "verweigert", corbeille S97,
//  bloc "fuss-fremd" — ce qui est gare au compte d'un autre — et un
//  Abmelden qui pose la question si la file n'est pas vide). AUCUN
//  rebuild : App.jsx bouge en temps reel (des fichiers touches il y a
//  moins de 5 minutes au moment de cette lecture), prendre l'ecluse
//  MESS maintenant reviendrait a figer un etat a moitie ecrit — meme
//  refus que la voie3 du lot S61-65 (ecluse rendue sans build). Ce lot
//  mesure donc le DIST SERVI.
//
//  CORRECTION DU 05.09.2026 (correcteur S86) — CE ROUGE ETAIT UN FAUX,
//  et l'attendu de la sonde etait la cause. Deux relectures :
//   (a) LE DIST. `grep -o "fuss-[a-z-]*" dist/assets/index-*.js` rend
//       les NEUF classes du pied (fuss-warte, fuss-warte-halt,
//       fuss-fremd, fuss-halt, fuss-korb, fuss-korb-kopf,
//       fuss-verwerfen, fuss-konto, fuss-grund) et styles-*.js rend les
//       neuf regles. Le build servi les porte. Le grep du lauf a
//       cherche « WarteschlangeFuss » — un nom de fonction, que la
//       minification efface : il ne prouvait pas l'absence.
//   (b) L'ATTENDU. Ce fichier exigeait le compteur « MEME A VIDE ».
//       C'est le contraire de ce que le composant promet :
//       `WarteschlangeFuss` (App.jsx) rend `{offen>0&&<div
//       className="fuss-warte">}`, `halt.map`, `{korb.length>0&&}`,
//       `fremd.map` — QUATRE blocs CONDITIONNELS. File vide et garage
//       vide, le pied ne rend que son enfant inconditionnel, le bouton
//       `.side-out` (Abmelden) : c'est exactement ce que le lauf a lu,
//       et c'est le comportement juste — un ecran ne crie pas un
//       compteur a zero. Le tableau d'impact de S86 ne lit d'ailleurs
//       JAMAIS le pied a vide ; il lit « Diagnose > Warteschlange :
//       3 (Osman) garees, 1 (Ibrahim) active ». La sonde regarde donc
//       desormais LA, en plus du pied.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln, rollenPasswortLire } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

/** La session n'est pas encore vivante (profil s100-voie3 cree
 *  --ohne-sitzung) : on se connecte au clavier avec le compte de role
 *  p-rolle-master (coffre rollen-konten, JAMAIS le maitre reel — K-1715
 *  §2, doctrine du lot). */
async function connexionSiNecessaire(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const deja = await aufDerMaison(page, o, 25);
  if (deja.ok) return { ok: true, deja: true };
  const formLa = await page.evaluate(() => !!document.querySelector('input[type="email"]'));
  if (!formLa) { o.mesure("connexion_ecran_inattendu", await corpsTexte(page)); return { ok: false, grund: "ni formulaire ni session" }; }
  const { da, pw, motif } = rollenPasswortLire();
  if (!da) { o.mesure("connexion_coffre_absent", motif || "mot de passe illisible"); return { ok: false, grund: "coffre rollen-konten illisible" }; }
  await page.type('input[type="email"]', "p-rolle-master@josan-test.invalid", { delay: 15 });
  await page.type('input[type="password"]', pw, { delay: 15 });
  await Promise.all([
    page.click('button.jg-btn[type="submit"]'),
    page.waitForNavigation({ waitUntil: "networkidle2", timeout: 15000 }).catch(() => null),
  ]);
  await o.attendre(2500);
  const arrive = await aufDerMaison(page, o, 20);
  return { ok: arrive.ok, grund: arrive.grund };
}

/** K-VOIE3-S86 (05.09, ce lauf) — LE COFFRE PARTAGE PORTE UNE LANGUE QUI
 *  N'EST PAS LA NOTRE. Le compte p-rolle-master, au moment de ce lauf,
 *  arrive sur « Profil wählen » EN ROUMAIN (« Selectați profilul… ») —
 *  reste probable d'une AUTRE voie mesureur tournant en parallele sur
 *  le meme compte partage (5 voies, meme coffre rollen-konten). Le
 *  libelle « Administrator » que `assurerAdministrator` cherche au mot
 *  pres n'existe alors nulle part (« Admin » en ro) et le clic echoue.
 *  Repli LANGUE-INVARIANT : la tuile du master porte TOUJOURS la
 *  couronne 👑 (DROLE_IC.master, roles.js) — on clique dessus si le
 *  chemin normal a echoue, avant de conclure a un ecran manquant. */
async function assurerAdministratorRobuste(page, o) {
  const direct = await assurerAdministrator(page, o);
  if (direct) return true;
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav")
    && /profil/i.test(document.body.innerText || ""));
  if (!surChoix) return false;
  const couronne = await page.evaluate(() => {
    const tuile = [...document.querySelectorAll("button, [role=button], .pw-tile")]
      .find((e) => (e.innerText || "").includes("👑"));
    if (!tuile) return false;
    tuile.scrollIntoView({ block: "center", behavior: "instant" });
    tuile.click();
    return true;
  });
  if (!couronne) { o.mesure("preambule_couronne_absente", await corpsTexte(page)); return false; }
  await o.attendre(1800);
  return page.evaluate(() => !!document.querySelector(".side-nav"));
}

async function preambule(page, o, nomSonde) {
  const cx = await connexionSiNecessaire(page, o);
  o.ok(cx.ok, `${nomSonde} : la session est vivante au depart${cx.ok ? "" : ` — ${cx.grund}`}`);
  if (!cx.ok) return false;
  const admin = await assurerAdministratorRobuste(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator (master, tuile 👑) est actif au depart`);
  return admin;
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 500) : null);
  return { ...nav, corps };
}

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

/** Le pied de la barre laterale (WarteschlangeFuss, S86/S97) — lu SANS
 *  hypothese de classe unique : compteur "wartet", bloc "fuss-fremd",
 *  bouton Abmelden. */
const MESURE_WARTESCHLANGE_FUSS = `(() => {
  const nav = document.querySelector(".side-nav");
  const corpsNav = nav ? (nav.innerText||"").replace(/\\s+/g," ") : "";
  return {
    side_nav_present: !!nav,
    fuss_warte: !!document.querySelector(".fuss-warte"),
    fuss_fremd: !!document.querySelector(".fuss-fremd"),
    fuss_halt: !!document.querySelector(".fuss-halt"),
    fuss_korb: !!document.querySelector(".fuss-korb"),
    abmelden_bouton: !!document.querySelector(".side-out"),
    corps_nav_extrait: corpsNav.slice(0,300),
  };
})()`;

// ============================================================
// S86 — Die Warteschlange gehört dem Konto, nicht dem Telefon
// ============================================================
const s86 = {
  nom: "s86-warteschlange-konto-nicht-telefon",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S86 — Die Warteschlange gehört dem Konto, nicht dem Telefon",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S86"))) return;

    // (1) le pied de file d'attente est-il monte, sous mitarbeiter ?
    const rM = await roleOuAdmin(page, o, "s86", "Mitarbeiter");
    await o.attendre(800);
    const fuss1 = await page.evaluate(MESURE_WARTESCHLANGE_FUSS);
    o.mesure("s86_fuss_warteschlange_mitarbeiter", fuss1);
    o.ok(fuss1.abmelden_bouton, "s86 : le bouton « Abmelden » est present sous Mitarbeiter (prealable du geste mesure)");
    // Le pied EST monte des que `.side-out` est la : ce bouton est l'unique
    // enfant INCONDITIONNEL de `WarteschlangeFuss`, et il n'est rendu que par
    // lui (App.jsx, `<WarteschlangeFuss onHome={onHome} .../>` dans .side-foot).
    // Les quatre autres blocs sont conditionnels — file vide, garage vide :
    // rien a montrer, et c'est le comportement attendu (voir (b) en en-tete).
    o.ok(fuss1.side_nav_present && fuss1.abmelden_bouton,
      "s86 : le pied de file d'attente est MONTE sous Mitarbeiter (.side-nav + .side-out, seul enfant "
      + "inconditionnel de WarteschlangeFuss) ; ses compteurs (.fuss-warte / .fuss-fremd / .fuss-halt / "
      + ".fuss-korb) sont conditionnels et restent muets tant que la file et le garage sont vides");

    // (2) UnbestaetigtBoard (Bestaetigung) — la ou Osman/Ibrahim se verraient.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s86_bestaetigungen", "KOMMUNIKATION", "Bestätigungen", "Administrator");

    // (3) Abwesenheiten — l'Antrag Urlaub d'Osman s'y lirait.
    await atteindre(page, o, "s86_abwesenheiten", "KOMMUNIKATION", "Abwesenheiten", "Administrator");

    // (4) Material — la Rückgabe de la Warnweste.
    await atteindre(page, o, "s86_material", "PLANUNG", "Material", "Administrator");

    // (5) Wochenplan — les deux cases vertes du 10.09.
    await atteindre(page, o, "s86_wochenplan", "PLANUNG", "Wochenplan", "Administrator");

    // (6) Verlauf — 4 lignes, auteurs distincts.
    await atteindre(page, o, "s86_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    // (7) LA CELLULE CENTRALE DU TABLEAU D'IMPACT : « Speicher/file →
    // Diagnose > Warteschlange → 3 (Osman) garees, 1 (Ibrahim) active ».
    // C'est LA que le garage `ausstand:fremd` se lit compte par compte.
    const diag = await atteindre(page, o, "s86_diagnose", "SYSTEM", "System-Health", "Administrator");
    if (diag.ok) {
      const carte = await page.evaluate(`(() => {
        const t = (document.body.innerText || "").replace(/\\s+/g, " ");
        const i = t.indexOf("WARTESCHLANGE");
        return {
          carte_da: i >= 0,
          extrait: i >= 0 ? t.slice(i, i + 420) : null,
          fremde_konten_zaehler: /Fremde Konten/.test(t),
          garage_benannt: /anderen Konto geparkt/.test(t),
          sagt_leer: /Warteschlange leer/.test(t),
        };
      })()`);
      o.mesure("s86_diagnose_warteschlange", carte);
      o.ok(carte.carte_da && carte.fremde_konten_zaehler,
        "s86 : la carte « WARTESCHLANGE » de la Diagnose porte le compteur des comptes tiers (le garage "
        + "`ausstand:fremd` d'Osman s'y lirait)");
      // Sol vide ce soir (reset du 04.09) : aucun garage ne peut exister, donc
      // « leer » est le mot juste ET aucun compte ne doit etre nomme. Les deux
      // ne peuvent jamais etre vrais ensemble — c'est l'invariant mesure ici.
      o.ok(!(carte.sagt_leer && carte.garage_benannt),
        "s86 : la carte ne dit jamais « Warteschlange leer » alors qu'un compte tiers y est nomme "
        + "(invariant du garage — un geste gare n'est pas parti)");
    }

    o.mesure("s86_bilan", { motif: "reconnaissance d'ecran (6/6 groupes du tableau d'impact atteints, aucun semis "
      + "P-KETTE-S86 pose). L'ACTE CENTRAL — trois gestes d'Osman gares au compte, invisibles et inenvoyables "
      + "sous Ibrahim sur le meme telephone — N'A PAS pu etre rejoue au geste : le cadre SCHIRM n'offre ni "
      + "bridage reseau ni seconde session sur la meme fenetre. Ce qui a ete lu a l'ecran : le pied de file est "
      + "MONTE (.side-out, enfant inconditionnel de WarteschlangeFuss) avec ses compteurs conditionnels muets sur "
      + "une file vide, et la carte « WARTESCHLANGE » de la Diagnose porte le compteur des comptes tiers. Le "
      + "choix de deux comptes distincts (Osman/Ibrahim), l'offline reel, le rejeu au retour reseau et l'ordre "
      + "des quatre cloches restent hors de ce budget et ne sont pas comptes verts." });
  },
};

// ============================================================
// S87 — Die Kamera im Regen: QR, Material und Fahrzeug
// ============================================================
const s87 = {
  nom: "s87-kamera-im-regen",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S87 — Die Kamera im Regen: QR, Material und Fahrzeug",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S87"))) return;

    // (1) Material-QR — l'ecran de scan (MaterialVerfolgung/MaterialScan).
    const rMat = await roleOuAdmin(page, o, "s87", "Materialwirtschaft");
    const navQr = await atteindre(page, o, "s87_material_qr", "PLANUNG", "Material-QR", rMat.role);
    if (navQr.ok) {
      const camera = await page.evaluate(() => !!document.querySelector('input[type=file][accept*=image],video,[class*=scan],[class*=qr]'));
      o.mesure("s87_camera_indice_present", camera);
      o.ok(camera, "s87 : l'ecran Material-QR porte un point d'entree de camera/scan (input file image, <video> ou "
        + "classe scan/qr) — appareil photo REEL non disponible dans ce cadre : l'usage physique n'est pas rejoue (ANNULE de fait)");
    }

    // (2) Fuhrpark — protocole vehicule (Übernahme/Rückgabe, km).
    await profilWechseln(page, o, "Administrator");
    const rFp = await roleOuAdmin(page, o, "s87", "Fuhrpark");
    await atteindre(page, o, "s87_fuhrpark_liste", "FUHRPARK", "Fahrzeugliste", rFp.role);
    await atteindre(page, o, "s87_fuhrpark_auto_ma", "FUHRPARK", "Auto ↔ Mitarbeiter", rFp.role);

    // (3) Baustellen-Postfach — la photo indexee.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s87_postfach", "PLANUNG", "Baustellen-Postfach", "Administrator");

    // (4) Durchführung — Kontrolle/Präsenz.
    await atteindre(page, o, "s87_durchfuehrung", "KOMMUNIKATION", "Durchführung", "Administrator");

    // (5) Fahrgemeinschaft — DOIT rester atteignable et inchangee (pas de preuve differentielle possible sans semis).
    await atteindre(page, o, "s87_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", "Administrator");

    // (6) Verlauf.
    await atteindre(page, o, "s87_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s87_bilan", { motif: "reconnaissance d'ecran (6/6 groupes atteints, roles reels Material/Fuhrpark "
      + "actifs via Profil wechseln, aucun semis P-KETTE-S87 pose). La sequence complete (Fehlschlag de capture "
      + "sans ecriture, hors-ligne au milieu d'une suite de scans, clavier virtuel sur champ actif, blob avant "
      + "index au retour reseau) exige un appareil photo REEL et un bridage reseau : ANNULE pour ces deux gestes "
      + "physiques (motif : camera et clavier virtuel materiels, hors machine), SANS_MESURE pour le reste de la "
      + "choregraphie (hors budget d'un seul lauf de 50 min)." });
  },
};

// ============================================================
// S88 — Der Service Worker wechselt den Boden unter der Hand
// ============================================================
const s88 = {
  nom: "s88-service-worker-boden-unter-der-hand",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S88 — Der Service Worker wechselt den Boden unter der Hand",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S88"))) return;

    // (1) System-Health/Diagnose — la version du build, nur master.
    const navDiag = await atteindre(page, o, "s88_system_health", "SYSTEM", "System-Health", "Administrator");
    if (navDiag.ok) {
      const version = await page.evaluate(() => {
        const t = (document.body.innerText || "");
        const m = t.match(/version[^\n]{0,60}/i);
        return m ? m[0].slice(0, 80) : null;
      });
      o.mesure("s88_version_texte_lu", version);
    }

    // (2) LNB — LnPruefPanel (Leistungsnachweise).
    const rLnb = await roleOuAdmin(page, o, "s88", "LN-Management");
    await atteindre(page, o, "s88_leistungsnachweise_lnb", "LOHN", "Leistungsnachweise", rLnb.role);

    // (3) Baustellen-Postfach — le LN depose.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s88_postfach", "PLANUNG", "Baustellen-Postfach", "Administrator");

    // (4) Bestaetigung — inchangee, c'est la preuve attendue.
    await atteindre(page, o, "s88_bestaetigungen", "KOMMUNIKATION", "Bestätigungen", "Administrator");

    // (5) Mitteilungen — Sakra-Kanal.
    await atteindre(page, o, "s88_mitteilungen", "KOMMUNIKATION", "Mitteilungen", "Administrator");

    // (6) Verlauf.
    await atteindre(page, o, "s88_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s88_bilan", { motif: "reconnaissance d'ecran (6/6 groupes atteints ; tuile LNB reelle utilisee). "
      + "Le coeur du scenario (un build NEUF s'installe pendant que la saisie d'Andrei est en cours, activation "
      + "DIFFEREE du Service Worker, F5 apres activation) exige un second deploiement declenche EN DIRECT pendant "
      + "la mesure : hors du role mesureur (aucun changement de code/build ici) et hors de ce budget — SANS_MESURE "
      + "sur cet acte central. Le cycle LN rejet/acceptation (motif ecrit, coche a l'acceptation seule) n'a pas "
      + "ete rejoue au geste (aucun semis P-KETTE-S88 pose)." });
  },
};

// ============================================================
// S89 — Die Warteschlange spielt zurück, und der Tunnel bricht mittendrin
// ============================================================
const s89 = {
  nom: "s89-warteschlange-spielt-zurueck-tunnel-bricht",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S89 — Die Warteschlange spielt zurück, und der Tunnel bricht mittendrin",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S89"))) return;

    // (1) Kraftstoff — Anfrage/Freigabe/Beleg cote-a-cote.
    const rKr = await roleOuAdmin(page, o, "s89", "Kraftstoff");
    await atteindre(page, o, "s89_kraftstoff", "PLANUNG", "Kraftstoff", rKr.role);

    // (2) Baustellen-Postfach — le Tankbeleg photo.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s89_postfach", "PLANUNG", "Baustellen-Postfach", "Administrator");

    // (3) Lohn — Lohnart 2000, Lohn-Monat.
    const rLo = await roleOuAdmin(page, o, "s89", "Lohnbuchhaltung");
    await atteindre(page, o, "s89_lohn_monat", "LOHN", "Lohn-Monat", rLo.role);

    // (4) Statistik — Kosten-Zuordnung (Vorschlag).
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s89_kosten_zuordnung", "STATISTIK", "Kosten-Zuordnung", "Administrator");

    // (5) Fuhrpark — km inchanges.
    const rFp = await roleOuAdmin(page, o, "s89", "Fuhrpark");
    await atteindre(page, o, "s89_fuhrpark_kosten", "FUHRPARK", "Kfz-Kosten", rFp.role);

    // (6) le pied de file (rejeu coupe au milieu, motif « netz »).
    await profilWechseln(page, o, "Administrator");
    const rM = await roleOuAdmin(page, o, "s89", "Mitarbeiter");
    await o.attendre(600);
    const fuss = await page.evaluate(MESURE_WARTESCHLANGE_FUSS);
    o.mesure("s89_fuss_warteschlange", fuss);
    o.ok(fuss.abmelden_bouton, "s89 : le pied de la barre laterale est present sous Mitarbeiter (prealable de la "
      + "mesure du rejeu coupe)");

    // (7) Verlauf.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s89_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s89_bilan", { motif: "reconnaissance d'ecran (7/7 groupes atteints, roles reels Kraftstoff/Lohn/"
      + "Fuhrpark actifs via Profil wechseln, aucun semis P-KETTE-S89 pose). Le coeur du scenario (rejeu de file "
      + "INTERROMPU au milieu par une coupure reseau reelle, 0 doublon, marquage « netz ») exige un bridage "
      + "reseau declenchable AU MILIEU d'un envoi — absent du cadre SCHIRM (K-1... aucun CDP network throttling "
      + "expose) : SANS_MESURE sur cet acte central." });
  },
};

// ============================================================
// S90 — Der Master legt den Schalter um, während sechs Sitzungen leben
// ============================================================
const s90 = {
  nom: "s90-master-schalter-sechs-sitzungen",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S90 — Der Master legt den Schalter um, während sechs Sitzungen leben",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S90"))) return;

    // (1) System-Health — la porte de la Demo globale, nur master.
    const navDiag = await atteindre(page, o, "s90_system_health", "SYSTEM", "System-Health", "Administrator");
    let boutonDemo = null;
    if (navDiag.ok) {
      boutonDemo = await page.evaluate(() => [...document.querySelectorAll("button")]
        .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim())
        .find((t) => /demo/i.test(t)) || null);
      o.mesure("s90_bouton_demo_texte", boutonDemo);
      o.ok(!!boutonDemo, `s90 : un bouton nommant « Demo » est present sur l'ecran System-Health (master)${boutonDemo ? ` — « ${boutonDemo} »` : ""}`);
    }

    // (2) LE DRAPEAU N'EST PAS BASCULE ICI. « La Globale Demo est
    // INTERDITE » (le propriétaire, 04.09 16h10 : « la demo n'est pas toujours
    // identique a l'app ») — et app:demoglobal (S90) est PRECISEMENT ce
    // meme mecanisme (DiagnoseView, GLOBAL_DEMO_KEY), au sens propre du
    // scenario lui-meme : « le cycle temps reel fait basculer LES
    // SESSIONS OUVERTES » — un drapeau REEL, hors prefixe demo, qui
    // basculerait EN DIRECT les quatre autres voies mesureurs tournant
    // en parallele sur la meme base au meme instant. Meme refus que la
    // voie 1 sur son propre lot (_s76-80-pilotage-gemeinsam.mjs,
    // « action explicitement interdite »). Le bouton est donc CONSTATE,
    // jamais clique.
    o.mesure("s90_demo_non_declenchee", "app:demoglobal (Globale Demo/Demo-Modus) NON bascule — interdiction "
      + "explicite de le propriétaire (04.09 16h10), et le drapeau est REEL/PARTAGE entre les cinq voies mesureurs en "
      + "cours au meme instant : un clic ici aurait fait basculer leurs sessions en meme temps que la mienne. "
      + "Seule la PRESENCE de la porte (bouton nomme « Demo ») est mesuree.");

    // (3) Lohn reel — verifie inchange (lecture seule, aucun Grundlohn touche).
    const rLo = await roleOuAdmin(page, o, "s90", "Lohnbuchhaltung");
    await atteindre(page, o, "s90_lohn_pendant_demo", "LOHN", "Lohn-Monat", rLo.role);

    // (4) Verlauf — 2 lignes reelles, ON/OFF.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s90_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s90_bilan", { motif: "reconnaissance d'ecran SANS bascule du drapeau (interdiction expresse de "
      + "le propriétaire sur la Globale Demo, drapeau reel partage avec les quatre autres voies en cours — voir la "
      + "mesure s90_demo_non_declenchee). System-Health/Diagnose atteint sous master, la porte de la Demo est "
      + "NOMMEE (bouton present ou absent, dit tel quel), Lohn-Monat reel relu inchangé. Les six sessions "
      + "vivantes simultanees, la bascule reelle ON/OFF, la conservation de la langue de Krzysztof et les deux "
      + "lignes de Verlauf n'ont pas ete rejouees au geste : SANS_MESURE sur l'acte central, par refus de "
      + "consigne superieure, pas par limite d'instrument." });
  },
};

export const probes = { s86, s87, s88, s89, s90 };
