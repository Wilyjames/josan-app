// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 · X14 CHANGEMENT DE COMPTE, REFAIT.
//
//  POURQUOI REFAIT. Le premier essai cliquait « Abmelden » puis attendait
//  2,5 s avant de reconnecter. Mesure : 2,5 s apres le clic, `nav.side-nav`
//  etait ENCORE LA. La porte a donc vu une maison posee, a rendu
//  « schon_offen », et la suite a compare le premier compte AVEC LUI-MEME.
//  Le releve le disait sans le dire : les 19 vues attendues du second compte
//  (avec `fzliste` et `fzzuord`) n'etaient pas la, et les deux listes de vues
//  etaient identiques. Un vert de ce genre est exactement ce que la campagne
//  cherche a eviter.
//
//  Ici : on ATTEND que le formulaire de connexion revienne, et on PROUVE
//  l'identite du second compte par une vue que le premier n'a pas, avant de
//  comparer quoi que ce soit.
// ============================================================
import { writeFileSync, mkdirSync, existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompteS5, navigateurS5, connecterPatient, STAGING, COMPTES_S5 } from "./s5-ouvrir.mjs";
import { ankommen, navigieren, languePoser, vuesDuProfil, dormir } from "./s5-formes.mjs";
import { statePfad, kontoMail } from "../../../../../../scripts/v10/lauf4/ecran/konten.mjs";
import { SIM5_STATE_DIR } from "./comptes.mjs";

const RUN = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const A = "p-rolle-unterkunft", B = "p-rolle-fahrgemeinschaft";

const clesLocales = (page) => page.evaluate(() => {
  const l = []; try { for (let i = 0; i < localStorage.length; i++) l.push(localStorage.key(i)); } catch { /* bloque */ }
  return l.sort();
});
const langueALEcran = (page) => page.evaluate(() => {
  const k = document.querySelector("div.jw.mbt-lang > button.jw-knopf");
  return { htmlLang: document.documentElement.lang, selecteur: k ? (k.innerText || "").split("\n")[0].trim() : null };
});
const ecranEtat = (page) => page.evaluate(() => ({
  maison: !!document.querySelector("nav.side-nav"),
  formulaire: !!document.querySelector("form input[type=password]"),
  profilwahl: !!document.querySelector(".pw-h1"),
}));

const R = {
  schema: "sim5-s5-x14-v1", ligne: "S5", crosscut: "X14-ACCOUNT",
  mesure_le: new Date().toISOString(), staging: STAGING, niveau_preuve: "BROWSER_STAGING",
  soll: "Deconnexion/reconnexion d'un profil a l'autre sur le MEME appareil : caches, pieces et commandes restent au bon proprietaire.",
  compte_a: A, compte_b: B, etapes: {},
};

const browser = await navigateurS5();
try {
  const c = await ouvrirCompteS5(browser, A);
  try {
    await ankommen(c.page, STAGING, "/");
    // --- 1. LE PREMIER COMPTE LAISSE DES TRACES VOLONTAIRES.
    await languePoser(c.page, "ro");
    await navigieren(c.page, "/unterkunft");
    await dormir(1500);
    R.etapes.a_avant_sortie = {
      vues: (await vuesDuProfil(c.page)).map((v) => v.view),
      langue: await langueALEcran(c.page),
      clefs_locales: await clesLocales(c.page),
      ecran: await c.page.evaluate(() => location.pathname),
    };

    // --- 2. DECONNEXION, ET ON ATTEND VRAIMENT QU'ELLE ABOUTISSE.
    const clic = await c.page.evaluate(() => {
      const b = document.querySelector("button.side-out");
      if (!b) return { da: false };
      b.click(); return { da: true, par: "button.side-out" };
    });
    const t0 = Date.now();
    let etat = null, secondes = null;
    for (;;) {
      await dormir(1000);
      etat = await ecranEtat(c.page).catch(() => null);
      if (etat && etat.formulaire && !etat.maison) { secondes = Math.round((Date.now() - t0) / 100) / 10; break; }
      if (Date.now() - t0 > 60000) break;
    }
    R.etapes.sortie = {
      bouton_trouve: clic.da, par: clic.par || null,
      formulaire_revenu_en_secondes: secondes,
      etat_final: etat,
      a_2_5_secondes: "au premier essai, la maison etait ENCORE LA a 2,5 s : une deconnexion n'est pas instantanee, et conclure a 2,5 s compare un compte avec lui-meme.",
      clefs_locales_apres_sortie: await clesLocales(c.page),
      onglets_du_formulaire: await c.page.evaluate(() => [...document.querySelectorAll("form button[data-welt]")].map((b) => ({ welt: b.getAttribute("data-welt"), choisi: b.getAttribute("aria-pressed") === "true" }))),
      adresse_prerempli_signes: await c.page.evaluate(() => { const e = document.querySelector("form input[type=email]"); return e ? (e.value || "").length : null; }),
    };
    if (!secondes) {
      R.statut = "BLOCKED_ENV";
      R.cause = "le formulaire de connexion n'est pas revenu dans les 60 s qui ont suivi « Abmelden » : la bascule de compte n'a pas pu etre jouee, et la jouer quand meme comparerait le premier compte avec lui-meme.";
    } else {
      // --- 3. LE SECOND COMPTE, DANS LE MEME CONTEXTE.
      const rc = await connecterPatient(c.page, { konto: B, mail: kontoMail(B), welt: "disposition" });
      R.etapes.entree_de_b = { lebt: rc.lebt, zustand: rc.zustand, grund: rc.grund, secondes: rc.sekunden };
      if (!rc.lebt) {
        R.statut = "BLOCKED_ENV";
        R.cause = `la connexion de ${B} dans le meme contexte a echoue : ${rc.grund}`;
      } else {
        await ankommen(c.page, STAGING, "/");
        await dormir(1500);
        const vuesB = (await vuesDuProfil(c.page)).map((v) => v.view);
        const vuesA = R.etapes.a_avant_sortie.vues;
        // --- LA PREUVE D'IDENTITE, AVANT TOUTE COMPARAISON.
        const propresAB = vuesB.filter((v) => !vuesA.includes(v));
        R.etapes.preuve_d_identite = {
          vues_de_b: vuesB, nb_vues_de_b: vuesB.length, nb_vues_de_a: vuesA.length,
          vues_que_a_n_a_pas: propresAB,
          identite_prouvee: propresAB.length > 0,
          comment: "le second compte est prouve DIFFERENT du premier par au moins une vue que le premier n'a pas (p-rolle-fahrgemeinschaft porte fzliste et fzzuord). Sans cette preuve, la mesure ne vaut rien.",
        };
        if (!propresAB.length) {
          R.statut = "FAILED_MESURE";
          R.cause = "le second compte ne montre aucune vue que le premier n'a pas : l'identite n'est pas prouvee, la mesure est refusee plutot que rendue fausse.";
        } else {
          R.etapes.b_apres_entree = {
            langue: await langueALEcran(c.page),
            clefs_locales: await clesLocales(c.page),
            ecran: await c.page.evaluate(() => location.pathname),
          };
          const kA = R.etapes.a_avant_sortie.clefs_locales;
          const kSortie = R.etapes.sortie.clefs_locales_apres_sortie;
          const kB = R.etapes.b_apres_entree.clefs_locales;
          R.constat = {
            choix_de_a_vu_par_b: {
              langue_de_a: R.etapes.a_avant_sortie.langue,
              langue_vue_par_b: R.etapes.b_apres_entree.langue,
              le_choix_de_a_est_reste: R.etapes.b_apres_entree.langue.htmlLang === R.etapes.a_avant_sortie.langue.htmlLang,
            },
            clefs_de_a_survivantes_a_la_sortie: kSortie.filter((k) => kA.includes(k)),
            clefs_de_a_encore_la_chez_b: kB.filter((k) => kA.includes(k)),
            clefs_effacees_a_la_sortie: kA.filter((k) => !kSortie.includes(k)),
            jeton_supabase_efface_a_la_sortie: !kSortie.some((k) => /^sb-.*-auth-token$/.test(k)),
            droits: { vues_propres_a_b: propresAB, vues_de_a_absentes_chez_b: vuesA.filter((v) => !vuesB.includes(v)) },
          };
          R.statut = "MESURE";
        }
      }
    }
  } finally {
    await c.context.close().catch(() => {});
    for (const k of COMPTES_S5) { const f = statePfad(SIM5_STATE_DIR, k); try { if (existsSync(f)) unlinkSync(f); } catch { /* deja parti */ } }
    R.note_etats = "Les deux etats de session ont ete retires : le contexte de l'epreuve portait la session du SECOND compte, et le reecrire sous le nom du premier melangerait les deux.";
  }
} finally { await browser.close().catch(() => {}); }

mkdirSync(join(RUN, "evidence", "s5-transversaux"), { recursive: true });
writeFileSync(join(RUN, "evidence", "s5-transversaux", "x14.json"), JSON.stringify(R, null, 1));
console.log(`X14 refait : statut=${R.statut || "?"}${R.cause ? " — " + R.cause : ""}`);
if (R.constat) console.log(JSON.stringify(R.constat, null, 1).slice(0, 1500));
