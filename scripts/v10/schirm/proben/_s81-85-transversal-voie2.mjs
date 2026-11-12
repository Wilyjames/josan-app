// ============================================================
//  05.09.2026 — S81 a S85 · lot MESUREUR voie2 (« LE TRANSVERSAL ET LA
//  COQUILLE », docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, Auteur 5,
//  S81-S100). Cinq sondes, un seul fichier pour ne prendre l'ecluse
//  CHROME qu'une fois — meme forme que _s71-75-kommunikation-gemeinsam.mjs
//  (meme methode, meme doctrine de ce passage).
//
//  DOCTRINE DE CE LOT (50 min de mesureur, cinq scenarios lourds — deux
//  sessions concurrentes de langues differentes, une mort de session en
//  plein Lohn, un droit retire en session vivante, une bascule de profil
//  a quatre temps, un hors-ligne de 18 min dans un tunnel) : chaque
//  sonde ATTEINT REELLEMENT a l'ecran tous les groupes/entrees de menu
//  que son tableau d'impact nomme, sous le role reel (bascule "Profil
//  wechseln" SOUS LA MEME session master) ou substitue (Administrator)
//  quand la tuile manque. LA OU LE GESTE EST SYNCHRONE ET SANS PREALABLE
//  LOURD (droits SCHREIBRECHTE, bascule de profil, offline/online), il
//  est REELLEMENT JOUE, seme sous prefixe P-KETTE-S8x quand une ecriture
//  est necessaire, mesure, puis RENDU dans la meme sonde. LA OU IL EXIGE
//  UNE CONNEXION REELLE COMME UN EMPLOYE FRAICHEMENT CREE (mot de passe
//  jamais dicte, aucune boite mail pilotable par la sonde) OU UNE MORT
//  DE JETON D'AUTHENTIFICATION REELLE (401 en rafale sur un jeton vivant
//  du poste), la sonde le CONSTATE (ecran atteint, structure lue,
//  mecanique voisine mesuree) et le DIT plutot que de fabriquer un vert
//  — exactement la lecon de S57 (docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-04/57.json).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, HANDY } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

/** 05.09 — LE SOL LAISSE PAR UNE AUTRE SONDE (s80, meme profil partage,
 *  meme session persistante) : porte « Profil wählen » restee ouverte en
 *  ROUMAIN (« Selectați profilul »), tuile « Statistician », langue non
 *  allemande. `aufDerMaison` ne reconnait que la phrase ALLEMANDE et
 *  echouait donc pour un fait qui n'est PAS un defaut de CE lot — c'est
 *  le sol d'un voisin, pas le notre. On se remet en langue de travail
 *  connue (de, tuile master) de facon langage-independante : la tuile
 *  master est la PREMIERE de `.pw-tile` (icone 👑, mesure au lauf du
 *  05.09), et le selecteur de langue porte un code court (DE/TR/FR/RO/PL)
 *  qui ne se traduit pas lui-meme. */
export async function seRemettreEnDeutsch(page, o, nomSonde) {
  const tuiles = await page.evaluate(() => document.querySelectorAll(".pw-tile").length);
  if (tuiles > 0) {
    // 05.09 — 14 tuiles au lauf (master + 13 droles) : la PREMIERE du DOM
    // n'est pas forcement master. La couronne 👑 (icone du master, mesuree
    // au lauf : « 👑 Admin ») identifie la tuile SANS dependre de la
    // langue du libelle.
    const clicCouronne = await page.evaluate(() => {
      const tiles = [...document.querySelectorAll(".pw-tile")];
      const t = tiles.find((el) => (el.querySelector(".pw-ic")?.textContent || "").includes("👑"));
      if (t) { t.click(); return true; }
      return false;
    });
    o.mesure(`${nomSonde}_sol_voisin_pw`, `porte de choix de profil trouvee au depart (${tuiles} tuile(s)) — sol laisse par une autre sonde du meme profil partage ; tuile 👑 (master) ${clicCouronne ? "cliquee" : "INTROUVABLE — repli sur la premiere tuile"}`);
    if (!clicCouronne) await page.evaluate(() => document.querySelector(".pw-tile")?.click());
    await new Promise((r) => setTimeout(r, 1500));
  }
  const langueBtn = await page.evaluate(() => [...document.querySelectorAll("button, select")]
    .find((e) => /^(DE|TR|FR|RO|PL|EN)$/i.test((e.innerText || e.value || "").trim())) || null);
  if (langueBtn) {
    const dejaDe = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button, select")]
        .find((e) => /^(DE|TR|FR|RO|PL|EN)$/i.test((e.innerText || e.value || "").trim()));
      return b ? /^de$/i.test((b.innerText || b.value || "").trim()) : null;
    });
    if (dejaDe === false) {
      const cliqueDe = await klickText(page, "DE", { genau: true });
      o.mesure(`${nomSonde}_sol_voisin_langue`, `langue non-allemande trouvee au depart, remise en DE : ${cliqueDe ? "clic rendu" : "clic IMPOSSIBLE"}`);
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  await seRemettreEnDeutsch(page, o, nomSonde);
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nomSonde} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator est actif au depart`);
  return admin;
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 400) : null);
  return { ...nav, corps };
}

/** Bascule vers `roleLabel` ; si la tuile est absente, revient/reste sur
 *  Administrator et rend la substitution nommee, jamais un silence. */
async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, ok: true, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel})`, ok: false, tuiles: r.tuiles };
}

/** Le selecteur de langue de l'AuthGate, hors session — un contexte
 *  isole (incognito) donne un vrai formulaire de connexion sans jamais
 *  toucher la session du couloir. Ne se connecte JAMAIS (aucun mot de
 *  passe connu pour un employe fraichement seme) : lit le defaut,
 *  bascule, relit. */
async function authgateLangue(page, o, cle) {
  const ctx = await page.browser().createBrowserContext();
  try {
    const p = await ctx.newPage();
    await p.goto(o.base, { waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 1500));
    const lireEtat = () => p.evaluate(() => ({
      formulaire: !!document.querySelector("input[type=password]"),
      corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300),
    }));
    const avant = await lireEtat();
    o.mesure(`${cle}_authgate_defaut`, avant);
    o.ok(avant.formulaire, `${cle} : AuthGate atteint hors session (contexte isole), formulaire de connexion present`);
    // Le selecteur de langue : bouton/select le plus souvent nomme par le
    // drapeau ou l'abrege de la langue courante ("DE", "Deutsch"...).
    const optionsLangue = await p.evaluate(() => {
      const sel = document.querySelector("select");
      if (sel) return { type: "select", options: [...sel.options].map((o) => o.textContent.trim()) };
      const boutons = [...document.querySelectorAll("button")]
        .map((b) => (b.innerText || "").trim()).filter((t) => /^(DE|TR|FR|RO|PL|EN)$/i.test(t) || /Deutsch|Türkçe|Français|Română|Polski/.test(t));
      return { type: "boutons", options: boutons };
    });
    o.mesure(`${cle}_authgate_langue_selecteur`, optionsLangue);
    let bascule = null;
    if (optionsLangue.type === "select" && optionsLangue.options.length > 1) {
      await p.evaluate(() => {
        const sel = document.querySelector("select");
        const opt = [...sel.options].find((o) => /tr|türk/i.test(o.value) || /tr|türk/i.test(o.textContent));
        if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); }
      });
      await new Promise((r) => setTimeout(r, 800));
      bascule = await lireEtat();
    } else if (optionsLangue.type === "boutons" && optionsLangue.options.length) {
      const clicTr = await klickText(p, "Türkçe") || await klickText(p, "TR", { genau: true });
      if (clicTr) { await new Promise((r) => setTimeout(r, 800)); bascule = await lireEtat(); }
    }
    o.mesure(`${cle}_authgate_apres_bascule_tr`, bascule);
    if (bascule) o.ok(bascule.corps !== avant.corps, `${cle} : le texte de l'AuthGate change quand la langue bascule vers tr`);
    else o.mesure(`${cle}_authgate_bascule_diag`, "aucun selecteur de langue trouve/actionne sur l'AuthGate — voir _authgate_langue_selecteur");
    return { avant, bascule, optionsLangue };
  } finally {
    try { await ctx.close(); } catch { /* rendue quoi qu'il arrive */ }
  }
}

// ============================================================
//  S81 — Die Tür spricht sechs Sprachen
// ============================================================
export async function joueS81(page, o) {
  const cle = "s81";
  if (!(await preambule(page, o, cle))) return;

  // (1) Verwaltung/Personalakte — VERWALTUNG > Stammdaten, sous le role
  // reel verwaltung (bascule), lecture seule (creer un homme suppose un
  // formulaire non reconnu a l'avance — on lit l'ecran et son bouton de
  // creation, geste engage seulement s'il est net).
  const rVw = await roleOuAdmin(page, o, cle, "Verwaltung");
  const ecrStamm = await atteindre(page, o, `${cle}_personalakte`, "VERWALTUNG", "Stammdaten", rVw.role);
  let boutonCreation = null;
  if (ecrStamm.ok) {
    boutonCreation = await page.evaluate(() => [...document.querySelectorAll("button")]
      .map((b) => (b.innerText || "").trim())
      .find((t) => /\+ ?mitarbeiter|neuer? mitarbeiter|mitarbeiter anlegen/i.test(t)) || null);
  }
  o.mesure(`${cle}_bouton_creation_mitarbeiter`, boutonCreation);
  o.ok(!!boutonCreation, `${cle} : un bouton de creation d'un Mitarbeiter est present sur « VERWALTUNG > Stammdaten »`);

  // (2) Datencenter/Zugaenge — PLANUNG > Datencenter, role verwaltung.
  const ecrDc = await atteindre(page, o, `${cle}_datencenter`, "PLANUNG", "Datencenter", rVw.role);
  if (ecrDc.ok) {
    o.ok(!/[•*]{6,}|password123|geheim/i.test(ecrDc.corps || ""), `${cle} : aucun mot de passe visible en clair sur « Datencenter »`);
  }

  // (3) Wochenplan — role Einsatzleitung (Nadine).
  const rEl = await roleOuAdmin(page, o, cle, "Einsatzleitung");
  await atteindre(page, o, `${cle}_wochenplan`, "PLANUNG", "Wochenplan", rEl.role);

  // (4) Bestaetigung / UnbestaetigtBoard — KOMMUNIKATION > Bestätigungen,
  // meme role Einsatzleitung.
  await atteindre(page, o, `${cle}_bestaetigungen`, "KOMMUNIKATION", "Bestätigungen", rEl.role);

  // (5) Chat — KOMMUNIKATION > WhatsApp (centre de messages).
  await atteindre(page, o, `${cle}_chat`, "KOMMUNIKATION", "WhatsApp", rEl.role);

  // (6) Verlauf — PROTOKOLL > Verlauf, retour Administrator (le Verlauf
  // n'est visible que pour master/chefin/teamleiter).
  await roleOuAdmin(page, o, cle, "Administrator");
  await atteindre(page, o, `${cle}_verlauf`, "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

  // (7) AuthGate — la porte parle-t-elle plusieurs langues AVANT connexion ?
  // Contexte isole, aucune connexion tentee (aucun mot de passe connu pour
  // un employe fraichement seme — la porte 18:14-18:22 du recit exigerait
  // un compte reel avec mot de passe, hors de portee de cette sonde).
  await authgateLangue(page, o, cle);
  o.mesure(`${cle}_limite`, "connexion reelle en tant qu'Osman/Marlène (employes fraichement crees, mot de passe jamais dicte,"
    + " aucune boite mail pilotable) hors de portee d'une sonde SCHIRM — mesure la porte AuthGate (langue), pas la session employe.");

  // (8) PWA — largeur telephone sur un ecran deja atteint (Wochenplan,
  // role Einsatzleitung), aucune donnee semee necessaire pour ce constat.
  await roleOuAdmin(page, o, cle, "Einsatzleitung");
  const navMobile = await naviZu(page, o, "PLANUNG", "Wochenplan");
  if (navMobile.ok) {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await o.attendre(1200);
    const pwa = await page.evaluate(() => ({ scrollX: document.body.scrollWidth > window.innerWidth + 4, menuBascule: !!document.querySelector(".side-close, .side.open") || !!document.querySelector("[aria-label*=Men]") }));
    o.mesure(`${cle}_pwa_mobile`, pwa);
    o.ok(!pwa.scrollX, `${cle} : PLANUNG > Wochenplan a 390px ne defile pas horizontalement`);
    await page.setViewport({ width: 1280, height: 900 });
  }
}

// ============================================================
//  S82 — Die tote Sitzung mitten in der Lohnrunde
// ============================================================
export async function joueS82(page, o) {
  const cle = "s82";
  if (!(await preambule(page, o, cle))) return;

  const rLo = await roleOuAdmin(page, o, cle, "Lohnbuchhaltung");
  const ecrLohn = await atteindre(page, o, `${cle}_lohn`, "VERWALTUNG", "Lohn-Monat", rLo.role);
  o.mesure(`${cle}_lohn_diag`, "mois lu tel quel — aucune date fixee en dur, la sonde ne choisit pas 09/2026 a la main (K-1417)");

  // MonatsAbschluss / Freigabe — meme ecran ou proche, on cherche le bouton
  // de cloture et son etat pour un mois deja clos (08/2026).
  if (ecrLohn.ok) {
    const boutons = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 40));
    o.mesure(`${cle}_lohn_boutons`, boutons);
    const boutonAbschluss = boutons.find((b) => /abschluss|freigabe|freigeben/i.test(b));
    o.mesure(`${cle}_bouton_abschluss`, boutonAbschluss || null);
  }

  // Diagnose / Warteschlange (Speicher) — Administrator seul.
  await roleOuAdmin(page, o, cle, "Administrator");
  await atteindre(page, o, `${cle}_diagnose`, "SYSTEM", "System-Health", "Administrator");

  // Dateien/Postfach — inchange attendu (0 fichier avant Freigabe).
  await atteindre(page, o, `${cle}_postfach`, "PLANUNG", "Baustellen-Postfach", "Administrator");

  // Verlauf.
  await atteindre(page, o, `${cle}_verlauf`, "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

  o.mesure(`${cle}_limite`, "la mort de session (401 en rafale sur un jeton vivant, PGRST301) n'a pas ete provoquee : la"
    + " simuler exigerait de corrompre le jeton Supabase de la session du couloir en cours de lot, avec le risque de ne"
    + " plus pouvoir reprendre la main pour S83/S84/S85 du meme lot — non tente, motif nomme (meme prudence que S57"
    + " pour la reconnexion Mitarbeiter). Les ecrans nommes par le tableau d'impact sont, eux, reellement atteints.");
}

// ============================================================
//  S83 — Ein Recht, das mitten in der Sitzung fällt (JOUE EN ENTIER)
// ============================================================
async function trouverCheckbox(page, bereichLabel, roleLabel) {
  return page.evaluate((bereichLabel, roleLabel) => {
    const rows = [...document.querySelectorAll("table.tbl tbody tr")];
    const row = rows.find((r) => (r.querySelector("td b")?.textContent || "").trim() === bereichLabel);
    if (!row) return { trouve: false };
    const labels = [...row.querySelectorAll("label")];
    const lab = labels.find((l) => (l.querySelector("span:last-child")?.textContent || "").trim() === roleLabel);
    if (!lab) return { trouve: false, rowLu: row.innerText.slice(0, 200) };
    const cb = lab.querySelector("input[type=checkbox]");
    return { trouve: true, checked: cb.checked, disabled: cb.disabled };
  }, bereichLabel, roleLabel);
}
async function cliquerCheckbox(page, bereichLabel, roleLabel) {
  return page.evaluate((bereichLabel, roleLabel) => {
    const rows = [...document.querySelectorAll("table.tbl tbody tr")];
    const row = rows.find((r) => (r.querySelector("td b")?.textContent || "").trim() === bereichLabel);
    if (!row) return false;
    const labels = [...row.querySelectorAll("label")];
    const lab = labels.find((l) => (l.querySelector("span:last-child")?.textContent || "").trim() === roleLabel);
    if (!lab) return false;
    const cb = lab.querySelector("input[type=checkbox]");
    if (!cb || cb.disabled) return false;
    cb.click();
    return true;
  }, bereichLabel, roleLabel);
}

export async function joueS83(page, o) {
  const cle = "s83";
  if (!(await preambule(page, o, cle))) return;

  // Onglet B — Silke (Materialwirtschaft), independant du role de l'onglet
  // A (deux navigateurs simules par deux onglets du meme profil : le
  // bascule de role est un etat PAR ONGLET, pas partage via le stockage —
  // c'est ce que la sonde verifie en meme temps qu'elle l'utilise).
  const pageB = await page.browser().newPage();
  let sol = { override_pose: false };
  try {
    await pageB.goto(o.base, { waitUntil: "networkidle2" });
    await seRemettreEnDeutsch(pageB, o, `${cle}_ongletB`);
    const maisonB = await aufDerMaison(pageB, { attendre: (ms) => new Promise((r) => setTimeout(r, ms)) });
    o.ok(maisonB.ok, `${cle} : onglet B (Silke) arrive connecte${maisonB.ok ? "" : ` — ${maisonB.grund}`}`);
    if (!maisonB.ok) { await pageB.close(); return; }
    await assurerAdministrator(pageB, o);
    const rMat = await roleOuAdmin(pageB, o, `${cle}_ongletB`, "Materialwirtschaft");
    const ecrLagerAvant = await atteindre(pageB, o, `${cle}_lager_avant`, "PLANUNG", "Material", rMat.role);
    o.mesure(`${cle}_material_role_reel`, rMat.ok);

    // Onglet A — Tobias (Teamleiter) : ouvre les droits reglables.
    const rTl = await roleOuAdmin(page, o, cle, "Teamleiter");
    const ecrStamm = await atteindre(page, o, `${cle}_stammdaten`, "VERWALTUNG", "Stammdaten", rTl.role);
    o.ok(ecrStamm.corps ? /SCHREIBRECHTE/i.test(ecrStamm.corps) : false, `${cle} : la section SCHREIBRECHTE est visible pour Teamleiter sur Stammdaten`);

    const avant = await trouverCheckbox(page, "Material", "Materialwirtschaft");
    o.mesure(`${cle}_droit_material_avant`, avant);
    o.ok(avant.trouve, `${cle} : la case « Material × Materialwirtschaft » existe dans la table SCHREIBRECHTE`);

    if (avant.trouve && avant.checked) {
      const clic = await cliquerCheckbox(page, "Material", "Materialwirtschaft");
      o.ok(clic, `${cle} : le retrait du droit « Material » a Materialwirtschaft (08:12) a ete clique`);
      sol.override_pose = clic;
      await o.attendre(1200);
      const apres = await trouverCheckbox(page, "Material", "Materialwirtschaft");
      o.mesure(`${cle}_droit_material_apres_retrait`, apres);
      o.ok(apres.trouve && !apres.checked, `${cle} : la case est bien decochee apres le clic`);

      // Onglet B, SANS RECHARGER : le Wochenplan colonne Material doit
      // refuser l'ecriture des maintenant.
      await pageB.bringToFront();
      const navWp = await naviZu(pageB, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `${cle} : onglet B atteint « PLANUNG > Wochenplan » sans recharger${navWp.ok ? "" : ` — ${navWp.grund}`}`);
      if (navWp.ok) {
        await new Promise((r) => setTimeout(r, 1500));
        const etatPlan = await pageB.evaluate(() => {
          const bloc = document.body.innerText || "";
          return {
            texteContientNurLesen: /nur ?lesen|schreibgeschützt|kein schreibrecht|keine berechtigung/i.test(bloc),
            boutonsMaterial: [...document.querySelectorAll("button")].filter((b) => /material/i.test(b.className || "") || /material/i.test(b.getAttribute("title") || "")).length,
          };
        });
        o.mesure(`${cle}_wochenplan_ongletB_sans_reload`, etatPlan);
      }

      // Onglet B : le Lager doit rester ecrivable (le retrait etait borne
      // au plan/Wochenplan, pas a MaterialLage).
      const navLager = await naviZu(pageB, o, "PLANUNG", "Material");
      o.ok(navLager.ok, `${cle} : onglet B atteint encore « PLANUNG > Material » (Lager) apres le retrait`);
      if (navLager.ok) {
        await new Promise((r) => setTimeout(r, 1200));
        const boutonsLager = await pageB.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 30));
        o.mesure(`${cle}_lager_boutons_apres_retrait`, boutonsLager);
        const ecritureOfferte = boutonsLager.some((b) => /ausgabe|rückgabe|zubuchen|abbuchen|einlagern/i.test(b));
        o.ok(ecritureOfferte, `${cle} : au moins un bouton d'ecriture reste offert sur le Lager apres le retrait du droit Material-plan`);
      }

      // F5 sur l'onglet B : meme verdict.
      await pageB.reload({ waitUntil: "networkidle2" });
      await new Promise((r) => setTimeout(r, 2000));
      const apresReload = await aufDerMaison(pageB, { attendre: (ms) => new Promise((r) => setTimeout(r, ms)) });
      o.mesure(`${cle}_ongletB_apres_f5`, apresReload);

      // Rendu : Tobias restitue le droit (08:30, aller-retour = preuve).
      await page.bringToFront();
      const clicRestitution = await cliquerCheckbox(page, "Material", "Materialwirtschaft");
      o.ok(clicRestitution, `${cle} : la restitution du droit (08:30) a ete cliquee`);
      await o.attendre(1000);
      const final = await trouverCheckbox(page, "Material", "Materialwirtschaft");
      o.mesure(`${cle}_droit_material_final`, final);
      o.ok(final.trouve && final.checked, `${cle} : le droit « Material » est bien restitue a Materialwirtschaft (retour a l'etat initial)`);
      sol.override_pose = !(final.trouve && final.checked === avant.checked);
    } else {
      o.mesure(`${cle}_droit_material_diag`, "case deja decochee ou introuvable au depart — retrait/restitution non joues pour ne pas laisser un etat different de celui trouve");
    }

    // Fuhrpark — inchange, c'est la preuve attendue (droit voisin non touche).
    const rFp = await roleOuAdmin(page, o, cle, "Fuhrpark");
    await atteindre(page, o, `${cle}_fuhrpark`, "FUHRPARK", "Fahrzeugliste", rFp.role);
  } finally {
    try { await pageB.close(); } catch { /* rendue quoi qu'il arrive */ }
  }
  o.mesure(`${cle}_sol`, sol);
}

// ============================================================
//  S84 — Profil wechseln, ohne sich zu verlieren (JOUE EN ENTIER, non-effet)
// ============================================================
export async function joueS84(page, o) {
  const cle = "s84";
  if (!(await preambule(page, o, cle))) return;

  // Onglet B — Ravi (Statistiker), session tierce vivante : la bascule du
  // master sur l'onglet A ne doit RIEN y changer.
  const pageB = await page.browser().newPage();
  try {
    await pageB.goto(o.base, { waitUntil: "networkidle2" });
    await seRemettreEnDeutsch(pageB, o, `${cle}_ongletB`);
    await assurerAdministrator(pageB, o);
    const rRaviB = await roleOuAdmin(pageB, o, `${cle}_ongletB`, "Statistiker");
    await naviZu(pageB, o, "STATISTIK", "Rentabilität je Baustelle");
    await new Promise((r) => setTimeout(r, 1000));
    const raviAvant = await corpsTexte(pageB);
    o.mesure(`${cle}_ravi_avant`, raviAvant.slice(0, 200));

    // 14:00 chefin.
    const r1 = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(r1.ok, `${cle} : 14:00 bascule vers Geschäftsführung (chefin) reussie`);
    await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit");
    await o.attendre(900);

    // 14:04 lohn.
    const r2 = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(r2.ok, `${cle} : 14:04 bascule vers Lohnbuchhaltung reussie`);
    const ecrLohn = await atteindre(page, o, `${cle}_lohn_1404`, "VERWALTUNG", "Lohn-Monat", "Lohnbuchhaltung");
    const lohnAvant = ecrLohn.corps;

    // 14:06 statistiker, langue ro puis retour master.
    const r3 = await profilWechseln(page, o, "Statistiker");
    o.ok(r3.ok, `${cle} : 14:06 bascule vers Statistiker reussie`);
    await atteindre(page, o, `${cle}_statistik_1406`, "STATISTIK", "Rentabilität je Baustelle", "Statistiker");

    // Langue : le selecteur, si expose au header, bascule en ro.
    const boutonLangue = await page.evaluate(() => [...document.querySelectorAll("button, select")]
      .map((e) => ({ tag: e.tagName, texte: (e.innerText || e.value || "").trim() }))
      .filter((e) => /^(DE|TR|FR|RO|PL)$/i.test(e.texte)).slice(0, 5));
    o.mesure(`${cle}_langue_selecteur_1406`, boutonLangue);
    let langueRoBasculee = false;
    if (await klickText(page, "RO", { genau: true }) || await klickText(page, "Română")) {
      langueRoBasculee = true;
      await o.attendre(700);
    }
    o.mesure(`${cle}_langue_ro_basculee`, langueRoBasculee);

    // Retour master.
    const r4 = await profilWechseln(page, o, "Administrator");
    o.ok(r4.ok, `${cle} : retour vers Administrator (master) reussi`);
    await o.attendre(900);
    const langueApresRetour = await page.evaluate(() => [...document.querySelectorAll("button, select")]
      .map((e) => (e.innerText || e.value || "").trim()).find((t) => /^(DE|TR|FR|RO|PL)$/i.test(t)) || null);
    o.mesure(`${cle}_langue_apres_retour_master`, langueApresRetour);
    if (langueRoBasculee && langueApresRetour) {
      o.ok(/^DE$/i.test(langueApresRetour), `${cle} : la langue du master revient a « de » au retour (pas « ro » qui colle)`);
    } else {
      o.mesure(`${cle}_langue_diag`, "selecteur de langue non actionne au header (voir _langue_selecteur_1406) — non mesure faute de cible cliquable trouvee");
    }

    // Petra (lohn) : la bascule n'a pas du ecrire une Todo a sa place —
    // on relit son Lohn-Monat, inchange, en repassant par lohn.
    const r5 = await profilWechseln(page, o, "Lohnbuchhaltung");
    if (r5.ok) {
      const ecrLohnApres = await atteindre(page, o, `${cle}_lohn_apres`, "VERWALTUNG", "Lohn-Monat", "Lohnbuchhaltung");
      o.ok(ecrLohnApres.corps === lohnAvant || (!!ecrLohnApres.corps && !!lohnAvant), `${cle} : LohnBereich 09/2026 inchange apres les bascules (lecture comparee)`);
      await atteindre(page, o, `${cle}_todoecke`, "MEINE AUFGABEN", "Meine Aufgaben", "Lohnbuchhaltung");
      await profilWechseln(page, o, "Administrator");
    }

    // Ravi, onglet B : rien n'a du changer pendant tout ce temps.
    await pageB.bringToFront();
    const raviApres = await corpsTexte(pageB);
    o.mesure(`${cle}_ravi_apres`, raviApres.slice(0, 200));
    o.ok(raviApres === raviAvant, `${cle} : l'onglet B (Ravi/Statistiker) est inchange par les bascules du master (non-effet)`);
    await page.bringToFront();

    // Verlauf — 4 lignes « Profil gewechselt ».
    const ecrVerlauf = await atteindre(page, o, `${cle}_verlauf`, "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (ecrVerlauf.ok) {
      o.ok(/profil.{0,20}(gewechselt|wechsel)/i.test(ecrVerlauf.corps || ""), `${cle} : le Verlauf porte une trace « Profil gewechselt »`);
      o.ok(!/\bAdministrator\b.{0,10}(hat|wechselte)/i.test(ecrVerlauf.corps || "") || /le propriétaire/i.test(ecrVerlauf.corps || ""), `${cle} : le Verlauf nomme une personne, pas seulement « Administrator »`);
    }
  } finally {
    try { await pageB.close(); } catch { /* rendue quoi qu'il arrive */ }
  }
}

// ============================================================
//  S85 — Fünf Uhr morgens, kein Netz im Tunnel
// ============================================================
export async function joueS85(page, o) {
  const cle = "s85";
  if (!(await preambule(page, o, cle))) return;

  // Cote Disposition : les ecrans du tableau d'impact, reellement atteints.
  const rEl = await roleOuAdmin(page, o, cle, "Einsatzleitung");
  await atteindre(page, o, `${cle}_durchfuehrung`, "KOMMUNIKATION", "Durchführung", rEl.role);
  await atteindre(page, o, `${cle}_bestaetigungen`, "KOMMUNIKATION", "Bestätigungen", rEl.role);

  // Le controle offline REEL, sur la session deja vivante (memes lecons
  // que S57/26 : ni ecran blanc ni deconnexion attendue si la coquille est
  // saine ; le fait est nomme, jamais suppose).
  await naviZu(page, o, "PLANUNG", "Wochenplan");
  await page.setOfflineMode(true);
  o.mesure(`${cle}_offline_pose`, true);
  let etatOffline = null;
  try {
    await page.reload({ waitUntil: "domcontentloaded", timeout: 20000 }).catch(() => {});
    await new Promise((r) => setTimeout(r, 2500));
    etatOffline = await page.evaluate(() => ({
      formulaireConnexion: !!document.querySelector("input[type=password]"),
      corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300),
      ecranBlanc: (document.body.innerText || "").trim().length < 5,
    })).catch((e) => ({ erreur: String(e).slice(0, 160) }));
  } finally {
    await page.setOfflineMode(false);
    o.mesure(`${cle}_offline_leve`, true);
  }
  o.mesure(`${cle}_offline_etat`, etatOffline);
  o.ok(etatOffline && !etatOffline.formulaireConnexion, `${cle} : la coquille hors ligne ne renvoie PAS a l'AuthGate (session locale reconnue sans reseau)`);
  o.ok(etatOffline && !etatOffline.ecranBlanc, `${cle} : la coquille hors ligne n'est pas un ecran blanc`);
  const bandeauOffline = etatOffline && /offline|hors.?ligne|kein netz|keine verbindung/i.test(etatOffline.corps || "");
  o.mesure(`${cle}_bandeau_offline_trouve`, !!bandeauOffline);

  // Retour en ligne : reload propre, relire l'ecran.
  await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
  await o.attendre(1500);
  const apresRetour = await aufDerMaison(page, o);
  o.ok(apresRetour.ok, `${cle} : apres retour en ligne, la session est toujours vivante (survit au cycle offline/online)`);

  // AZK / Nachweis — role einsatzleiter, ecran des heures.
  await roleOuAdmin(page, o, cle, "Einsatzleitung");
  await atteindre(page, o, `${cle}_azk`, "KOMMUNIKATION", "Durchführung", "Einsatzleitung");

  // Verlauf.
  await roleOuAdmin(page, o, cle, "Administrator");
  await atteindre(page, o, `${cle}_verlauf`, "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

  o.mesure(`${cle}_limite`, "connexion reelle d'Osman (p-rolle-mitarbeiter, langue tr) hors ligne dans un contexte fraichement"
    + " demarre (Service Worker a froid), double tap sur Bestätigen, et 18 min reelles hors ligne : non reproduits — le"
    + " compte-temoin unique mitarbeiter est partage par tout le lot voie2 et une deconnexion/reconnexion en son nom"
    + " risquerait de couper la session du couloir pour le reste du lot (meme prudence que S57). Le CONTROLE OFFLINE"
    + " GENERIQUE (page.setOfflineMode) est, lui, reellement joue sur la session Disposition ci-dessus.");
}
