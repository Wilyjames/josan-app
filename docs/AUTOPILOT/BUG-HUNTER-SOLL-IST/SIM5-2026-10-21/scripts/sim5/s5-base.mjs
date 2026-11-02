// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 · LE RELEVE DE BASE (FORMES-BASE) + X16.
//
//  Six langues × deux largeurs NOMMEES (1440 et 375) × tous les ecrans de
//  bureau que les deux profils de S5 atteignent reellement. Ce qui se lit,
//  ce qui deborde, ce qui se coupe, ce qui n'est pas traduit.
//
//  Ce fichier n'ecrit JAMAIS un texte qui n'est pas un texte de la maison
//  (s5-dico.mjs) et masque tout nombre : le staging porte des fiches reelles
//  importees, et une preuve ne peut pas les emporter.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompteS5, fermerCompteS5, navigateurS5, COMPTES_S5, STAGING } from "./s5-ouvrir.mjs";
import {
  ankommen, navigieren, languePoser, langueOffre, largeurPoser, releverDansLaPage,
  vuesDuProfil, LANGUES, LARGEUR_BUREAU, LARGEUR_TEL, dormir, detailsOuvrir,
} from "./s5-formes.mjs";
import { estTexteDeLaMaison, verdictChaine, masquerNombres } from "./s5-dico.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN = join(ICI, "..", "..");
const RACINE_MESURE = "main";

const args = process.argv.slice(2);
const arg = (n, d = null) => { const i = args.indexOf(`--${n}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const COMPTES = (arg("comptes") ? arg("comptes").split(",") : [...COMPTES_S5]);
const LANGS = (arg("langues") ? arg("langues").split(",") : [...LANGUES]);
const LARGEURS = (arg("largeurs") ? arg("largeurs").split(",").map(Number) : [LARGEUR_BUREAU, LARGEUR_TEL]);
const VUES_MAX = Number(arg("vues", "99"));

/** Un texte ne part en preuve que s'il est de la maison, et masque. */
const pourPreuve = (s) => (estTexteDeLaMaison(s) ? masquerNombres(s) : null);

/** LA REGLE DE MESURE : « une phrase qui porte un nombre n'est pas une cle
 *  de traduction ». Elle n'est pas pour autant sans interet — un gabarit
 *  allemand sur un ecran turc reste de l'allemand a l'ecran — mais elle se
 *  rend dans une colonne A PART, jamais melee aux cles. */
const porteUnChiffre = (s) => /[0-9]/.test(s);
/** Ni une cle ni une phrase : un pictogramme, une puce, un signe. */
const aAssezDeLettres = (s) => (String(s).match(/\p{L}/gu) || []).length >= 3;

const sortie = {
  schema: "sim5-s5-formes-base-v1",
  ligne: "S5",
  mesure_le: new Date().toISOString(),
  staging: STAGING,
  niveau_preuve: "BROWSER_STAGING",
  largeurs: LARGEURS,
  langues: LANGS,
  note_de_confidentialite: "Aucun texte de donnee n'est recopie : seule une chaine reconnue comme texte de la maison (cle du dictionnaire ou litteral de src/) entre ici, et tout nombre y est masque par « # ». Le staging porte des fiches reelles importees.",
  profils: {},
};

const browser = await navigateurS5();
try {
  for (const konto of COMPTES) {
    const c = await ouvrirCompteS5(browser, konto);
    const P = { ok: false, vues: [], largeurs: {}, selecteur_langue: {}, refus_garde: 0 };
    sortie.profils[konto] = P;
    try {
      const a = await ankommen(c.page, STAGING, "/");
      if (!a.ok) { P.grund = a.grund; continue; }
      P.ok = true;
      const vues = (await vuesDuProfil(c.page)).slice(0, VUES_MAX);
      P.vues = vues;
      console.log(`\n===== ${konto} : ${vues.length} vue(s) de bureau =====`);

      const actions1440 = {}; // `${lang}|${view}` -> Set de cles d'action

      for (const largeur of LARGEURS) {
        const L = { largeur, langues: {} };
        P.largeurs[String(largeur)] = L;
        const pose = await largeurPoser(c.page, largeur);
        L.largeur_confirmee = pose.innerWidth;
        L.matchMedia_petit = pose.petit;
        const offre = await langueOffre(c.page);
        P.selecteur_langue[String(largeur)] = {
          atteignable: !!offre.ok, visible: offre.visible ?? null,
          titre: offre.titre || null,
          options: (offre.options || []).map((o) => o.wert),
          grund: offre.grund,
        };
        console.log(`-- largeur ${largeur} (innerWidth=${pose.innerWidth}, matchMedia petit=${pose.petit}) ; selecteur de langue : ${offre.ok ? `${(offre.options || []).length} option(s)` : offre.grund}`);

        const lignesDe = {}; // view -> lignes allemandes

        for (const lang of LANGS) {
          const pl = await languePoser(c.page, lang);
          const LL = { langue_posee: pl.ok, htmlLang: pl.htmlLang || null, grund: pl.grund, ecrans: {} };
          L.langues[lang] = LL;
          if (!pl.ok) { console.log(`   ${lang} : NON POSEE — ${pl.grund}`); continue; }

          for (const v of vues) {
            const pfad = `/${v.view}`;
            const nav = await navigieren(c.page, pfad);
            if (!nav.ok) { LL.ecrans[v.view] = { ok: false, cause: "ecran_non_atteint", grund: nav.grund }; continue; }
            const r = await c.page.evaluate(releverDansLaPage, { racineSel: RACINE_MESURE });

            const E = {
              ok: true, pfad: r.pfad, htmlLang: r.htmlLang, innerWidth: r.innerWidth,
              matchMedia_petit: r.matchMediaPetit,
              details_fermes: r.details.fermes, details_total: r.details.total,
              nb_lignes: r.nb_lignes,
              debordement_page_px: r.debordement_page_px,
              nb_coupes: r.nb_coupes, nb_debordes: r.nb_debordes,
              nb_actions: r.nb_actions, nb_actions_visibles: r.nb_actions_visibles,
              refus_a_l_ecran: r.refus.map((x) => ({ texte: pourPreuve(x.texte), largeur: x.largeur, recopie: !!pourPreuve(x.texte) })),
            };
            // Ce qui DEBORDE et ce qui est COUPE — texte seulement s'il est de la maison.
            E.debordes = r.debordes.slice(0, 10).map((d) => ({ chemin: d.chemin, balise: d.balise, depasse_px: d.depasse_px, hors_ecran: d.hors_ecran, texte: pourPreuve(d.texte) }));
            E.coupes = r.coupes.slice(0, 10).map((d) => ({ chemin: d.chemin, balise: d.balise, visible_px: d.visible_px, texte: pourPreuve(d.texte) }));

            // LES VOLETS FERMES : a 1440, on les ouvre et on RELIT. Sans ce
            // geste, tout le texte sous un `<details>` ferme se lirait comme
            // « rien a traduire » — un blanc deguise en vert.
            if (largeur === LARGEUR_BUREAU && r.details.fermes > 0) {
              const d = await detailsOuvrir(c.page, RACINE_MESURE);
              const r2 = await c.page.evaluate(releverDansLaPage, { racineSel: RACINE_MESURE });
              E.volets_ouverts = { ouverts_par_la_mesure: d.ouverts_par_la_mesure, lignes_apres: r2.nb_lignes, lignes_gagnees: r2.nb_lignes - r.nb_lignes };
              r.lignes = [...new Set([...r.lignes, ...r2.lignes])];
              E.nb_lignes_volets_ouverts = r.lignes.length;
            }

            if (lang === "de") {
              lignesDe[v.view] = r.lignes;
              if (largeur === LARGEUR_BUREAU) actions1440[`de|${v.view}`] = r.actions.filter((x) => x.visible).map((x) => ({ cle: x.cle, source: x.source, chemin: x.chemin }));
            } else {
              const base = lignesDe[v.view] || [];
              const restees = r.lignes.filter((s) => base.includes(s));
              const ecarts = [], blancs = [], legitimes = [], gabarits = [], donnees = [];
              for (const s of restees) {
                if (!aAssezDeLettres(s)) continue;              // un signe, une puce : rien a traduire
                if (!estTexteDeLaMaison(s)) { donnees.push(1); continue; }  // compte, jamais recopie
                if (porteUnChiffre(s)) { gabarits.push({ vu: masquerNombres(s) }); continue; }
                const vd = verdictChaine(s, lang);
                if (vd.classe === "non_applique") ecarts.push({ vu: s, attendu: vd.attendu });
                else if (vd.classe === "identique_dico") legitimes.push(s);
                else blancs.push({ vu: s, cause: vd.classe === "donnee" ? "litteral_de_src_absent_du_dictionnaire" : vd.classe });
              }
              E.allemand_reste = {
                nb_lignes_identiques_a_de: restees.length,
                nb_ecarts: ecarts.length, nb_blancs: blancs.length,
                nb_identiques_legitimes: legitimes.length,
                nb_gabarits_a_nombre: gabarits.length, nb_donnees_non_recopiees: donnees.length,
                ecarts: ecarts.slice(0, 12), blancs: blancs.slice(0, 12), gabarits: gabarits.slice(0, 8),
              };
              if (largeur === LARGEUR_BUREAU) actions1440[`${lang}|${v.view}`] = r.actions.filter((x) => x.visible).map((x) => ({ cle: x.cle, source: x.source, chemin: x.chemin }));
            }

            // L'ACTION RESTE-T-ELLE COMPLETE A 375 ? (comparee au meme ecran,
            // meme langue, a 1440 — jamais a un autre ecran.)
            if (largeur === LARGEUR_TEL) {
              const ref = actions1440[`${lang}|${v.view}`];
              if (ref) {
                const ici = new Set(r.actions.filter((x) => x.visible).map((x) => x.cle));
                // `m-dup` : la maison MASQUE EXPRES ces outils sur petit ecran
                // parce qu ils sont AUSSI dans le tiroir — ce n est pas une
                // action perdue, et le dire autrement serait un faux defaut.
                const dupPetit = new Set(r.actions.filter((x) => x.dup_petit_ecran).map((x) => x.cle));
                const vues1440 = [];
                const deja = new Set();
                for (const a of ref) { if (!deja.has(a.cle)) { deja.add(a.cle); vues1440.push(a); } }
                const perdues = vues1440.filter((a) => !ici.has(a.cle));
                const vraies = perdues.filter((a) => !dupPetit.has(a.cle));
                E.action_a_375 = {
                  actions_1440: vues1440.length, actions_375_visibles: ici.size,
                  perdues_a_375: perdues.length,
                  dont_doublons_assumes_m_dup: perdues.length - vraies.length,
                  perdues_hors_doublons: vraies.length,
                  exemples_perdues: vraies.slice(0, 12).map((a) => ({
                    source: a.source, chemin: a.chemin,
                    // une ancre de code est sure ; un libelle d ecran ne part
                    // en preuve que s il est un texte de la maison.
                    cle: /^data-/.test(a.source) ? a.cle : (pourPreuve(a.cle) || null),
                  })),
                };
              } else E.action_a_375 = { grund: "aucun releve a 1440 pour le meme ecran et la meme langue : non comparable" };
            }
            LL.ecrans[v.view] = E;
          }
          const ecr = Object.values(LL.ecrans).filter((x) => x.ok);
          const ec = ecr.reduce((n, x) => n + ((x.allemand_reste && x.allemand_reste.nb_ecarts) || 0), 0);
          const bl = ecr.reduce((n, x) => n + ((x.allemand_reste && x.allemand_reste.nb_blancs) || 0), 0);
          const deb = ecr.reduce((n, x) => n + x.nb_debordes, 0);
          const cou = ecr.reduce((n, x) => n + x.nb_coupes, 0);
          const pg = ecr.filter((x) => x.debordement_page_px > 0).length;
          const pd = ecr.reduce((n, x) => n + ((x.action_a_375 && x.action_a_375.perdues_hors_doublons) || 0), 0);
          console.log(`   ${lang} : ${ecr.length}/${vues.length} ecrans ; allemand restant ecarts=${ec} blancs=${bl} ; deborde=${deb} coupe=${cou} ; page qui deborde=${pg}${largeur === LARGEUR_TEL ? ` ; actions perdues a 375 hors doublons=${pd}` : ""}`);
        }
      }
      P.refus_garde = c.refus.length;
    } finally { await fermerCompteS5(c); }
  }
} finally { await browser.close().catch(() => {}); }

mkdirSync(join(RUN, "ist"), { recursive: true });
writeFileSync(join(RUN, "evidence", "s5-formes-base-brut.json"), JSON.stringify(sortie, null, 1));
console.log(`\necrit : evidence/s5-formes-base-brut.json`);
