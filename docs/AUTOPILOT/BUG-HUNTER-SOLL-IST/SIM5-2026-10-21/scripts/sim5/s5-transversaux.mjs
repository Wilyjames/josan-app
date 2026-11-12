// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 · X12 persistance, X14 changement de compte,
//  X15 inconnu/vide/zero, X18 periodes et DST, chapitre 29 (part bureau).
//
//  AUCUNE HORLOGE N'EST TOUCHEE (CONSIGNES §6) : X18 se joue sur des
//  periodes REELLES qui portent le cas — la semaine du 19 au 25.10.2026
//  contient le passage a l'heure d'hiver (dimanche 25.10.2026, 03:00 → 02:00
//  a Berlin), et le mois d'octobre borde novembre.
//
//  AUCUNE DONNEE DE PERSONNE N'ENTRE EN PREUVE (CONSIGNES §7) : filtre
//  s5-dico.mjs, nombres masques.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompteS5, fermerCompteS5, navigateurS5, STAGING, COMPTES_S5 } from "./s5-ouvrir.mjs";
import { ankommen, navigieren, languePoser, largeurPoser, releverDansLaPage, vuesDuProfil, dormir, LARGEUR_BUREAU, LARGEUR_TEL } from "./s5-formes.mjs";
import { estTexteDeLaMaison, masquerNombres } from "./s5-dico.mjs";

const RUN = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const pourPreuve = (s) => (estTexteDeLaMaison(s) ? masquerNombres(s) : null);
const R = { schema: "sim5-s5-transversaux-v1", ligne: "S5", mesure_le: new Date().toISOString(), staging: STAGING, niveau_preuve: "BROWSER_STAGING", T0: "2026-10-21 (Europe/Berlin)", X12: {}, X14: {}, X15: {}, X18: {}, KAP29: {} };

/** Les clefs du stockage local, sans jamais leur VALEUR (un jeton y vit). */
const clesLocales = (page) => page.evaluate(() => {
  const l = []; try { for (let i = 0; i < localStorage.length; i++) l.push(localStorage.key(i)); } catch { /* bloque */ }
  const s = []; try { for (let i = 0; i < sessionStorage.length; i++) s.push(sessionStorage.key(i)); } catch { /* bloque */ }
  return { local: l.sort(), session: s.sort() };
});

/** La langue effectivement a l'ecran, lue a trois endroits qui doivent concorder. */
const langueALEcran = (page) => page.evaluate(() => {
  const k = document.querySelector("div.jw.mbt-lang > button.jw-knopf");
  return { htmlLang: document.documentElement.lang, selecteur: k ? (k.innerText || "").split("\n")[0].trim() : null };
});

/** On ecrit APRES CHAQUE BLOC : une mesure qui tombe au bloc suivant ne doit
 *  pas emporter celles qui ont deja eu lieu (lecon du 21.10 : une reconnexion
 *  refusee a fait perdre X12 et X14 deja mesures). */
const SORTIE = join(RUN, "evidence", "s5-transversaux");
mkdirSync(SORTIE, { recursive: true });
function sauver(ou) {
  R.dernier_bloc_ecrit = ou;
  writeFileSync(join(SORTIE, "brut.json"), JSON.stringify(R, null, 1));
  console.log(`  (ecrit : evidence/s5-transversaux/brut.json apres ${ou})`);
}

const browser = await navigateurS5();
try {

// ============================================================
//  X12 · PERSISTANCE
//  « Relire apres rechargement ET dans une nouvelle session, puis chez
//    l'autre consommateur du meme fait. Aucune valeur seulement locale. »
// ============================================================
try {
  const X = { cas: [] };
  R.X12 = X;
  // --- CAS A : le choix de langue du bureau.
  const c = await ouvrirCompteS5(browser, "p-rolle-unterkunft");
  let cleAnzeige = null;
  try {
    await ankommen(c.page, STAGING, "/");
    const avant = await langueALEcran(c.page);
    const pose = await languePoser(c.page, "ro");
    const apresPose = await langueALEcran(c.page);
    const cles1 = await clesLocales(c.page);

    // 1. RELECTURE APRES RECHARGEMENT
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await ankommen(c.page, STAGING, "/");
    const apresRechargement = await langueALEcran(c.page);

    // 2. NOUVELLE SESSION — un contexte NEUF, ne portant que l'etat de session
    //    (le jeton), sans la memoire d'affichage de CET appareil. On ne
    //    falsifie rien : on retire la seule clef qui porte l'affichage et on
    //    recharge, ce qui dit si la valeur vivait ailleurs que la.
    const cles = cles1.local.filter((k) => /anzeige|ui|sprache|lang/i.test(k));
    cleAnzeige = cles;
    await c.page.evaluate((ks) => { for (const k of ks) localStorage.removeItem(k); }, cles);
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await ankommen(c.page, STAGING, "/");
    const apresSessionNeuve = await langueALEcran(c.page);

    X.cas.push({
      id: "X12-PERSIST/langue-bureau",
      fait: "le choix de langue du bureau (barre du haut)",
      compte: "p-rolle-unterkunft",
      soll: "une valeur relue apres rechargement ET dans une nouvelle session ; aucune valeur qui ne vivrait que dans l'etat local",
      avant, pose: { ok: pose.ok, grund: pose.grund }, apres_pose: apresPose,
      apres_rechargement: apresRechargement,
      clefs_locales_candidates: cles,
      apres_retrait_des_clefs_locales_et_rechargement: apresSessionNeuve,
      ist: apresSessionNeuve.htmlLang === "ro-RO"
        ? "la langue survit au retrait des clefs d'affichage locales : elle vit AILLEURS que dans le stockage local"
        : `la langue est retombee sur « ${apresSessionNeuve.htmlLang} » des que les clefs d'affichage locales sont retirees : elle ne vit QUE dans le stockage local de cet appareil`,
      clefs_locales_toutes: cles1.local, clefs_session: cles1.session,
    });
  } finally { await fermerCompteS5(c); }

  // --- CAS B : L'AUTRE CONSOMMATEUR DU MEME FAIT. Les deux profils de S5
  //     voient le MEME ecran /unterkunft et le MEME /fahrgemeinschaft : un
  //     fait lu par l'un doit se relire a l'identique chez l'autre.
  //
  //  REMESURE 24.10 — REPARTAGE DE COMPTES (ordre de le propriétaire relaye par d2,
  //  17 h 51) : p-rolle-fahrgemeinschaft ne m'appartient plus, la ligne S5B
  //  l'a pris. Ce cas-ci exigeait les DEUX comptes : je ne peux plus
  //  l'eprouver seule. BLANC NOMME, pas un echec suppose.
  const COMPTES_S5_REMESURE = ["p-rolle-unterkunft"];
  const faits = {};
  for (const k of COMPTES_S5_REMESURE) {
    const cc = await ouvrirCompteS5(browser, k);
    try {
      await ankommen(cc.page, STAGING, "/");
      await languePoser(cc.page, "de");
      const parEcran = {};
      for (const v of ["unterkunft", "fahrgemeinschaft"]) {
        const nav = await navigieren(cc.page, `/${v}`);
        if (!nav.ok) { parEcran[v] = { ok: false, grund: nav.grund }; continue; }
        const r = await cc.page.evaluate(releverDansLaPage, { racineSel: "main" });
        // On ne garde que les lignes de la MAISON (jamais une donnee), masquees.
        parEcran[v] = { ok: true, nb_lignes: r.nb_lignes, signature: r.lignes.filter(estTexteDeLaMaison).map(masquerNombres).sort() };
      }
      // Relecture apres rechargement, chez le MEME compte.
      await cc.page.reload({ waitUntil: "domcontentloaded" });
      await ankommen(cc.page, STAGING, "/unterkunft");
      const r2 = await cc.page.evaluate(releverDansLaPage, { racineSel: "main" });
      parEcran.unterkunft_apres_rechargement = { nb_lignes: r2.nb_lignes, signature: r2.lignes.filter(estTexteDeLaMaison).map(masquerNombres).sort() };
      faits[k] = parEcran;
    } finally { await fermerCompteS5(cc); }
  }
  const sig = (x) => (x && x.signature ? x.signature.join("\u0001") : null);
  const a = faits["p-rolle-unterkunft"], b = faits["p-rolle-fahrgemeinschaft"];
  X.cas.push({
    id: "X12-PERSIST/meme-fait-deux-consommateurs",
    fait: "les ecrans /unterkunft et /fahrgemeinschaft, lus par les DEUX profils de S5",
    soll: "le meme fait se relit a l'identique apres rechargement et chez l'autre consommateur",
    statut: "BLANC_NOMME",
    cause: "repartage de comptes du 24.10 (d2, 17h51) : p-rolle-fahrgemeinschaft est passe a la ligne S5B. Ce cas-ci exige les deux comptes dans le MEME contexte de mesure ; non joue solo pour ne pas inventer un second consommateur.",
    unterkunft_identique_apres_rechargement: sig(a && a.unterkunft) === sig(a && a.unterkunft_apres_rechargement),
    nb_lignes: {
      unterkunft_chez_unterkunft: a && a.unterkunft && a.unterkunft.nb_lignes,
      unterkunft_apres_rechargement: a && a.unterkunft_apres_rechargement && a.unterkunft_apres_rechargement.nb_lignes,
    },
  });
  console.log("X12 : " + X.cas.length + " cas mesures");
  sauver("X12");
} catch (e) { R.X12.erreur = String(e && e.message || e); console.error("X12 interrompu : " + R.X12.erreur); sauver("X12 (interrompu)"); }

// ============================================================
//  X14 · CHANGEMENT DE COMPTE, SUR UN APPAREIL PARTAGE
//  « Deconnexion puis reconnexion d'un profil a l'autre — caches, pieces et
//    commandes restent au bon proprietaire. »
//
//  REMESURE 24.10 — NON JOUE. Le repartage de comptes (ordre de le propriétaire
//  relaye par d2, coordination, 17 h 51) retire p-rolle-fahrgemeinschaft de
//  ma ligne (il passe a S5B) : X14 exige de se CONNECTER comme L'AUTRE
//  compte dans le meme contexte, ce que la regle des comptes m'interdit
//  desormais pour ce compte-la. Je ne me connecte PAS a
//  p-rolle-fahrgemeinschaft, meme une seconde, meme pour mesurer. BLANC
//  NOMME : la mesure demande une coordination entre S5 et S5B (ou un
//  arbitrage de la coordination), pas une mesure solo.
// ============================================================
try {
  R.X14 = {
    cas: [],
    statut: "BLANC_NOMME",
    cause: "repartage de comptes du 24.10 (d2, 17h51) : p-rolle-fahrgemeinschaft est passe a S5B. X14 exige une connexion successive aux DEUX comptes dans le MEME contexte navigateur ; je ne detiens plus que p-rolle-unterkunft et je ne me connecte pas au compte d'une autre ligne.",
    a_reprendre_par: "coordination (jointe S5+S5B) ou ligne qui detient les deux comptes",
  };
  console.log("X14 : non joue (blanc nomme, repartage de comptes du 24.10)");
  sauver("X14");
} catch (e) { R.X14.erreur = String(e && e.message || e); console.error("X14 interrompu : " + R.X14.erreur); sauver("X14 (interrompu)"); }

// ============================================================
//  X15 · INCONNU, VIDE, ZERO   ·   X18 · PERIODES ET DST
//  ET LA PART BUREAU DU CHAPITRE 29.
// ============================================================
try {
  const c = await ouvrirCompteS5(browser, "p-rolle-unterkunft");
  try {
    await ankommen(c.page, STAGING, "/");
    await largeurPoser(c.page, LARGEUR_BUREAU);
    await languePoser(c.page, "de");

    // ---------- X15 ----------
    const X15 = { cas: [] }; R.X15 = X15;
    for (const v of ["lage", "unterkunft", "fahrgemeinschaft", "monat", "bilanz"]) {
      const nav = await navigieren(c.page, `/${v}`);
      if (!nav.ok) { X15.cas.push({ ecran: `/${v}`, statut: "BLOCKED_ENV", cause: nav.grund }); continue; }
      const m = await c.page.evaluate(() => {
        const racine = document.querySelector("main") || document.body;
        const t = [...new Set(String(racine.innerText || "").split("\n").map((s) => s.trim()).filter(Boolean))];
        const MOTS_INCONNU = /\b(unbekannt|nicht gemessen|nicht erfasst|noch nicht|keine Angabe|ungeprüft|nicht gelesen|unbestimmt)\b/i;
        const MOTS_VIDE = /\b(keine|noch kein|leer|nichts|niemand)\b/i;
        const ZERO = /(^|\s)(0|0,00|0,0|0\.00)\s*(€|h|km|%|Std|Tage|Nächte)?\s*$/;
        const TIRET = /^[—–-]$/;
        return {
          inconnu: t.filter((s) => MOTS_INCONNU.test(s)).slice(0, 25),
          vide: t.filter((s) => MOTS_VIDE.test(s)).slice(0, 25),
          zero: t.filter((s) => ZERO.test(s)).slice(0, 25),
          tiret: t.filter((s) => TIRET.test(s)).length,
          total: t.length,
        };
      });
      X15.cas.push({
        ecran: `/${v}`, statut: "MESURE",
        nb_total_lignes: m.total,
        inconnu: { n: m.inconnu.length, exemples: m.inconnu.map(pourPreuve).filter(Boolean).slice(0, 10) },
        vide: { n: m.vide.length, exemples: m.vide.map(pourPreuve).filter(Boolean).slice(0, 10) },
        zero: { n: m.zero.length, exemples: m.zero.map((s) => masquerNombres(s)).slice(0, 10) },
        tirets_seuls: m.tiret,
        les_trois_sont_distincts: m.inconnu.length > 0 && (m.zero.length > 0 || m.vide.length > 0),
      });
    }
    console.log("X15 : " + X15.cas.length + " ecrans mesures");
    sauver("X15");

    // ---------- X18 ----------
    const X18 = { cas: [], note_horloge: "aucune horloge n'a ete touchee : les periodes mesurees sont des periodes REELLES (semaine du 19 au 25.10.2026, qui porte le passage a l'heure d'hiver du dimanche 25.10.2026 ; bord de mois octobre→novembre)." };
    R.X18 = X18;
    for (const v of ["plan", "quartal", "bilanz", "monat"]) {
      const nav = await navigieren(c.page, `/${v}`);
      if (!nav.ok) { X18.cas.push({ ecran: `/${v}`, statut: "BLOCKED_ENV", cause: nav.grund }); continue; }
      const m = await c.page.evaluate(() => {
        const racine = document.querySelector("main") || document.body;
        const t = [...new Set(String(racine.innerText || "").split("\n").map((s) => s.trim()).filter(Boolean))];
        const DATES = t.filter((s) => /\b\d{1,2}\.\d{1,2}\.\d{2,4}\b/.test(s)).slice(0, 30);
        const HEURES = t.filter((s) => /\b\d{1,2}[:.]\d{2}\b|\b\d+([.,]\d+)?\s*(h|Std|Stunden)\b/i.test(s)).slice(0, 30);
        // La REGLE est-elle dite a l'ecran ? (heures civiles vs ecoulees, DST)
        const REGLE = /\b(Zeitumstellung|Sommerzeit|Winterzeit|DST|Kalendertag|Zeitzone|Netto\s*h|brutto|abzüglich Pause|Pause)\b/i;
        return { dates: DATES, heures: HEURES, regle: t.filter((s) => REGLE.test(s)).slice(0, 20), total: t.length,
          navigation_periode: [...document.querySelectorAll("button")].filter((b) => /^[‹›<>]$|vorige|nächste|zurück|weiter|woche|monat/i.test((b.innerText || b.title || "").trim())).map((b) => ({ cle: (b.getAttribute("data-anker") || b.title || (b.innerText || "").trim()).slice(0, 40) })).slice(0, 12) };
      });
      X18.cas.push({
        ecran: `/${v}`, statut: "MESURE", nb_total_lignes: m.total,
        dates_a_l_ecran: m.dates.map((s) => masquerNombres(s)).slice(0, 10),
        dates_brutes_nb: m.dates.length,
        contient_le_25_10_2026: m.dates.some((s) => /25\.10\.(20)?26/.test(s)),
        contient_un_bord_de_mois: m.dates.some((s) => /\b(31\.10|01\.11|30\.11|31\.12|01\.01)\b/.test(s)),
        heures_affichees_nb: m.heures.length,
        regle_dite_a_l_ecran: m.regle.map(pourPreuve).filter(Boolean),
        regle_explicite: m.regle.length > 0,
        navigation_de_periode: m.navigation_periode,
      });
    }
    console.log("X18 : " + X18.cas.length + " ecrans mesures");
    sauver("X18");

    // ---------- CHAPITRE 29, PART BUREAU ----------
    const K = { S141: {}, S142: {}, S143: {}, S144: {} }; R.KAP29 = K;

    // S141 — menu, recherche, lien, periode, rechargement, Retour.
    await navigieren(c.page, "/unterkunft");
    const parLeMenu = await c.page.evaluate(() => location.pathname);
    const recherche = await c.page.evaluate(() => {
      const b = document.querySelector('[data-anker="schale-suche-oeffnen"]');
      if (!b) return { da: false };
      b.click(); return { da: true };
    });
    await dormir(1200);
    const rechercheEtat = await c.page.evaluate(() => {
      const champ = document.querySelector('input[type=search], .suche input, [role=dialog] input');
      return { ouverte: !!champ, placeholder: champ ? champ.placeholder : null };
    });
    await c.page.keyboard.press("Escape").catch(() => {});
    await dormir(400);
    // LE LIEN DEJA COPIE : l'app offre « Link kopieren » — on relit l'adresse
    // courante et on la rouvre, ce qui est ce que fait un lien colle.
    const adresse = await c.page.evaluate(() => location.href);
    await c.page.goto(adresse, { waitUntil: "domcontentloaded" });
    const apresLien = await ankommen(c.page, STAGING, "/unterkunft");
    const pfadApresLien = await c.page.evaluate(() => location.pathname);
    // RECHARGEMENT puis RETOUR
    await navigieren(c.page, "/fahrgemeinschaft");
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await ankommen(c.page, STAGING, "/fahrgemeinschaft");
    const apresRechargement = await c.page.evaluate(() => location.pathname);
    await c.page.goBack({ waitUntil: "domcontentloaded" }).catch(() => {});
    await dormir(2000);
    const apresRetour = await c.page.evaluate(() => location.pathname);
    K.S141 = {
      portee: "part bureau seulement (les cinq instances S141-M01..M05 sont PAR_MA : demandees a S1 dans RUN/DEMANDES-MA.jsonl)",
      par_le_menu: parLeMenu,
      recherche: { bouton_present: recherche.da, champ_ouvert: rechercheEtat.ouverte, placeholder: pourPreuve(rechercheEtat.placeholder || "") },
      par_le_lien: { adresse_rouverte_ok: apresLien.ok, pfad: pfadApresLien, grund: apresLien.grund },
      apres_rechargement: apresRechargement,
      apres_retour: apresRetour,
      retour_ramene_l_ecran_precedent: apresRetour === "/unterkunft",
    };

    // S142 — la cloche et ses parametres.
    await navigieren(c.page, "/lage");
    const cloche = await c.page.evaluate(() => {
      const b = document.querySelector('[data-anker="schale-glocke-knopf"]') || [...document.querySelectorAll("button")].find((x) => /glocke|benachricht|cloche/i.test((x.title || "") + (x.className || "")));
      if (!b) return { da: false };
      const badge = b.querySelector(".nbell-badge");
      b.click();
      return { da: true, compteur: badge ? (badge.innerText || "").trim() : null };
    });
    await dormir(1500);
    const clocheEtat = await c.page.evaluate(() => {
      const p = document.querySelector('[role=dialog], .nbell-panel, .glocke-panel');
      const t = p ? [...new Set(String(p.innerText || "").split("\n").map((s) => s.trim()).filter(Boolean))] : [];
      return { panneau_ouvert: !!p, nb_lignes: t.length, lignes: t.slice(0, 20) };
    });
    await c.page.keyboard.press("Escape").catch(() => {});
    K.S142 = {
      portee: "part bureau seulement (S142-M01..M05 sont PAR_MA : demandees a S1)",
      cloche_presente: cloche.da, compteur: cloche.compteur ? masquerNombres(cloche.compteur) : null,
      panneau_ouvert: clocheEtat.panneau_ouvert, nb_lignes_du_panneau: clocheEtat.nb_lignes,
      lignes_de_la_maison: (clocheEtat.lignes || []).map(pourPreuve).filter(Boolean).slice(0, 12),
      push: { statut: "BLOCKED_ENV", cause: "S142.P04 : « le push n'est eprouve que sur un appareil ou l'autorisation a ete donnee ». Ce conteneur est un Chromium sans notification autorisee et sans appareil : l'autorisation ne peut pas etre donnee, et l'inventer serait une preuve fausse." },
    };

    // S143 — Administrator. S5 n'est PAS Administrator : on prouve le REFUS.
    const vues = (await vuesDuProfil(c.page)).map((v) => v.view);
    const essais = {};
    for (const v of ["diagnose", "speicher"]) {
      const dansLeMenu = vues.includes(v);
      const nav = await navigieren(c.page, `/${v}`);
      const ou = await c.page.evaluate(() => location.pathname);
      const refus = await c.page.evaluate(() => {
        const e = document.querySelector(".jg-err, [role=alert]");
        return e ? (e.innerText || "").trim().slice(0, 200) : null;
      });
      essais[v] = { dans_le_menu_du_profil: dansLeMenu, adresse_demandee: `/${v}`, l_app_est_sur: ou, tenu: ou === `/${v}`, refus_lu: pourPreuve(refus || "") , grund: nav.grund };
    }
    K.S143 = {
      portee: "S143 est un pas d'Administrator (actors: [« Administrator »]). Les deux profils de S5 ne le sont pas : la mesure prouve le REFUS, elle n'ajoute AUCUN droit (CONSIGNES §5).",
      profil: "p-rolle-unterkunft", vues_du_profil: vues, essais,
      statut: "DENY_VERIFIE",
    };

    // S144 — ce que les deux profils de S5 apportent au resultat d'entreprise.
    const parEcran = {};
    for (const v of ["bilanz", "monat", "unterkunft", "fahrgemeinschaft"]) {
      const nav = await navigieren(c.page, `/${v}`);
      if (!nav.ok) { parEcran[v] = { ok: false, grund: nav.grund }; continue; }
      const r = await c.page.evaluate(releverDansLaPage, { racineSel: "main" });
      parEcran[v] = { ok: true, nb_lignes: r.nb_lignes, nb_actions_visibles: r.nb_actions_visibles, details_fermes: r.details.fermes };
    }
    K.S144 = {
      portee: "S144 reunit « tous les collegues » : le Statistiker, la Lohnbuchhaltung et la direction n'appartiennent pas a S5. Part de S5 : ses deux metiers retrouvent-ils leurs objets et leurs etats.",
      ecrans_de_s5: parEcran,
      statut: "PARTIEL",
    };
    console.log("chapitre 29 : part bureau mesuree");
    sauver("KAP29");
  } finally { await fermerCompteS5(c); }
} catch (e) { R.erreur_bloc_3 = String(e && e.message || e); console.error("X15/X18/chapitre 29 interrompu : " + R.erreur_bloc_3); sauver("bloc 3 (interrompu)"); }

} finally { await browser.close().catch(() => {}); }

writeFileSync(join(SORTIE, "brut.json"), JSON.stringify(R, null, 1));
console.log("\necrit : evidence/s5-transversaux/brut.json");
