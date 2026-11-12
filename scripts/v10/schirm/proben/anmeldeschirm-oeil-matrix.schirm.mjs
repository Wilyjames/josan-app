// ============================================================
//  SONDE SCHIRM · anmeldeschirm-oeil-matrix — LA MATRICE DE L'ŒIL SUR
//  L'ÉCRAN D'ENTRÉE, DÉCONNECTÉ.
//
//  ORIGINE : R23 · A9, point (1) — « écran d'entrée déconnecté, 390x844
//  et 1280x800 : matrice de l'Œil sur les 4 cibles restantes (onglets
//  Mitarbeiter/Disposition, lien "Passwort vergessen?", sélecteur de
//  langue, bouton Anmelden ; l'œil du mot de passe est déjà à 44x44,
//  n362) ».
//
//  POURQUOI ELLE EXISTE (03.09.2026, couloir A). La rubrique R23 · A9
//  portait le motif « ce dépôt n'a ni jsdom, ni testing-library, ni
//  navigateur ; le rendu SSR d'AuthGate ne rend que la branche
//  "Lädt …" ». C'est vrai en MACHINE — et c'est précisément ce que
//  SCHIRM sait faire à sa place : le navigateur monte l'écran pour de
//  bon, l'effet de session s'exécute, la branche `anmeldeformular` se
//  rend. Le point (1) de la rubrique est donc jouable ICI, et il l'est
//  SANS session : c'est le seul écran de la maison qu'un visiteur
//  anonyme atteint. Les points (2) à (7) de la même rubrique ne le sont
//  pas par cette sonde et ne sont pas revendiqués : (2) est déjà tenu
//  par `anmeldung-sprachen` (six langues, loi ⑥), (3)(4)(6) demandent
//  une soumission refusée, une coupure réseau ou une session expirée —
//  trois gestes qui ne sont pas ceux d'une sonde publique —, (5)
//  demande un lien #type=invite, (7) demande un jeton valide.
//
//  CE QU'ELLE MESURE, ET AVEC QUOI. Les trois lois de l'Œil, avec le
//  MÊME bloc que `lohn-ecran-oeil` (MESURE_ECRAN, importé — deux copies
//  dériveraient, c'est la faute que Q22 a déjà payée) :
//    L1 · le corps de page ne défile jamais horizontalement ;
//    L2 · au téléphone, toute cible interactive fait ≥ 44 px sur sa
//         cible EFFECTIVE (le <label> qui active, sinon l'élément —
//         Q22, tranchée par le propriétaire le 02.09) ;
//    L3 · un tableau plus large que son cadre défile dans un ancêtre à
//         overflow-x, jamais dans le corps de page.
//  Puis, nommément, les QUATRE cibles que la rubrique désigne : elles
//  sont cherchées PAR LEUR TEXTE ou LEUR NOM (jamais par position — la
//  leçon (a) d'`anmeldung-sprachen` : Q24 a fait glisser ce JSX de
//  trente lignes en une nuit), et leur cible effective est mesurée une
//  à une, pour que le rouge dise LAQUELLE a lâché et de combien.
//
//  LES DEUX TAILLES SONT CELLES DE LA RUBRIQUE, pas celles de la
//  matrice du Lohn : 390x844 (le téléphone de la maison) et 1280x800.
//  La loi du pouce ne se juge qu'au téléphone — au bureau, la souris ne
//  demande pas 44 px.
//
//  CE QUI N'EST PAS UN VERDICT ICI : « au moins un tableau » et « au
//  moins une cellule € » (conditions de mesure du Lohn) n'ont aucun
//  sens sur l'écran d'entrée ; la sonde ne les regarde pas. L'absence
//  de tableau y est l'état NORMAL.
// ============================================================
import { MESURE_ECRAN } from "./_lohn-ecran-mesure.mjs";
import { l2Urteil } from "./_a9-daumen.mjs";

// Les deux tailles nommées par R23 · A9, point (1).
const TAILLES = [
  { nom: "handy", largeur: 390, hauteur: 844, mobile: true },
  { nom: "arbeitsplatz", largeur: 1280, hauteur: 800, mobile: false },
];

// Les QUATRE cibles que la rubrique désigne. Chacune se trouve par un
// NOM ou un TEXTE, jamais par un rang : le JSX de cet écran a bougé de
// trente lignes en une nuit (Q24), un rang aurait menti dès le lendemain.
// L'œil du mot de passe est HORS liste : n362 l'a déjà porté à 44x44, et
// le remesurer ici en ferait un second propriétaire du même fait.
const CIBLES = [
  { clef: "onglet_mitarbeiter", quoi: "l'onglet « Mitarbeiter »", texte: "Mitarbeiter" },
  { clef: "onglet_disposition", quoi: "l'onglet « Disposition »", texte: "Disposition" },
  { clef: "lien_passwort_vergessen", quoi: "le lien « Passwort vergessen? »", texte: "Passwort vergessen" },
  { clef: "wahl_der_sprache", quoi: "le sélecteur de langue", selecteur: "select.jg-lang" },
  { clef: "knopf_anmelden", quoi: "le bouton « Anmelden »", selecteur: "form button[type=submit]" },
];

// Le plafond du rendu : le MÊME fait qu'`anmeldung-sprachen` attend (le
// choix de langue avec ses six entrées), et donc le même plafond mesuré
// (K0990-QUAND-L-ECRAN-ARRIVE.json : 6 fois sur 6, au plus tard 58,8 s).
const PLAFOND_RENDU_MS = 150000;
const PLAFOND_NAVIGATION_MS = 60000;

export const probe = {
  nom: "anmeldeschirm-oeil-matrix",
  braucht: "oeffentlich",
  origine: "R23 · A9 point (1) — matrice de l'Œil sur l'écran d'entrée déconnecté (390x844 et 1280x800)",
  joue: async (page, o) => {
    const tNav = Date.now();
    try {
      await page.goto(o.base + "/", { waitUntil: "domcontentloaded", timeout: PLAFOND_NAVIGATION_MS });
      o.mesure("navigation_ms", Date.now() - tNav);
    } catch (e) {
      if (!/Navigation timeout/i.test(String(e))) throw e;   // une panne reste une panne
      o.mesure("navigation_plafond_franchi_ms", Date.now() - tNav);
    }

    // On attend CE QU'ON S'APPRÊTE À MESURER — le formulaire posé —, et
    // non le silence du réseau (K-0990 : un substitut plus cher que le
    // fait, et qui peut ne jamais venir).
    const tRendu = Date.now();
    let renduMs = null;
    try {
      await page.waitForFunction(() => !!document.querySelector("form input[type=password]")
        && !!document.querySelector("form button[type=submit]"),
      { timeout: PLAFOND_RENDU_MS, polling: 150 });
      renduMs = Date.now() - tRendu;
    } catch {
      const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "")
        .replace(/\s+/g, " ").slice(0, 140));
      o.ok(false, `l'écran d'entrée ne s'est JAMAIS posé en ${PLAFOND_RENDU_MS / 1000} s`
        + ` — dernier écran lu : « ${dernier} ». Sans lui, aucune des trois lois n'a de sujet.`);
      return;
    }
    o.mesure("rendu_du_formulaire_ms", renduMs);
    // Le témoin : on mesure bien l'écran DÉCONNECTÉ, celui du visiteur
    // anonyme. Une sonde « oeffentlich » reçoit son contexte isolé du
    // cadre (n°376), mais un témoin qui se vérifie vaut mieux qu'un
    // témoin qui se suppose.
    o.ok(await page.evaluate(() => !document.querySelector(".side-nav")),
      "l'écran mesuré est bien celui du visiteur anonyme (aucune barre latérale de travail)");

    try {
      for (const t of TAILLES) {
        // isMobile/hasTouch délibérément OMIS : l'émulation tactile de
        // Chrome force un rechargement de l'app (leçon de lohn-ecran-oeil).
        await page.setViewport({ width: t.largeur, height: t.hauteur, deviceScaleFactor: 1 });
        await o.attendre(900);

        const m = await page.evaluate(MESURE_ECRAN(t.mobile));
        o.mesure(`anmeldeschirm_${t.nom}`, m);

        o.ok(m.L1, `écran d'entrée @ ${t.nom} (${t.largeur}px) — L1 : aucun défilement horizontal du corps de page`
          + ` (scrollWidth/clientWidth lus)`);
        o.ok(m.L3.verdict, `écran d'entrée @ ${t.nom} — L3 : tout tableau plus large que son cadre défile dans un`
          + ` ancêtre à overflow-x (fautifs : ${JSON.stringify(m.L3.fautifs.slice(0, 5))})`);
        if (t.mobile) {
          // K-1928 : l'écran d'entrée porte au moins ses quatre cibles nommées
          // (les deux champs, l'œil du mot de passe, le bouton d'entrée) — une
          // mesure qui en compte moins n'a pas mesuré l'écran d'entrée.
          const u2 = l2Urteil(m.L2, { erwartetMindestens: 4 });
          o.mesure(`anmeldeschirm_${t.nom}_L2_urteil`, { zustand: u2.zustand, ziele: u2.ziele, grund: u2.grund });
          o.ok(u2.ok, `écran d'entrée @ ${t.nom} — ${u2.phrase}`);
        }

        // ---- les QUATRE cibles nommées par la rubrique, une à une ----
        // Un verdict global « 3 fautifs » ne dit pas LESQUELS : la
        // rubrique nomme ses cibles, la sonde les nomme aussi.
        const parCible = await page.evaluate((cibles) => {
          const zielRect = (e) => {
            const l = e.closest("label");
            return l && l.contains(e) ? l.getBoundingClientRect() : e.getBoundingClientRect();
          };
          const visible = (e) => {
            if (!e) return false;
            const r = e.getBoundingClientRect();
            const s = getComputedStyle(e);
            return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
          };
          const res = {};
          for (const c of cibles) {
            let el = null;
            if (c.selecteur) el = document.querySelector(c.selecteur);
            else {
              el = [...document.querySelectorAll("button, a[href], [role=button], label")]
                .find((x) => visible(x) && (x.innerText || "").trim().includes(c.texte)) || null;
            }
            if (!el || !visible(el)) { res[c.clef] = { da: false }; continue; }
            const r = zielRect(el);
            const b = el.getBoundingClientRect();
            res[c.clef] = {
              da: true,
              px: Math.round(Math.min(r.width, r.height)),
              w: Math.round(r.width), h: Math.round(r.height),
              element_wh: Math.round(b.width) + "x" + Math.round(b.height),
              balise: el.tagName.toLowerCase(),
              classe: String(el.className || "").slice(0, 60),
            };
          }
          return res;
        }, CIBLES);
        o.mesure(`cibles_${t.nom}`, parCible);

        for (const c of CIBLES) {
          const v = parCible[c.clef];
          // La PRÉSENCE se juge aux deux tailles : une cible que la
          // rubrique nomme et que l'écran ne rend pas est un défaut de
          // l'écran, pas une dispense de mesure.
          o.ok(v && v.da, `écran d'entrée @ ${t.nom} — ${c.quoi} est rendu`
            + `${v && v.da ? ` (${v.balise}, ${v.w}x${v.h})` : " — INTROUVABLE : la rubrique R23 · A9 le nomme, l'écran ne le porte pas"}`);
          // La TAILLE ne se juge qu'au téléphone : au bureau la souris
          // ne demande pas 44 px, et un rouge y serait une invention.
          if (t.mobile && v && v.da) {
            o.ok(v.px >= 44, `écran d'entrée @ ${t.nom} — ${c.quoi} : cible effective ≥44px`
              + ` (lu : ${v.px}px, ${v.w}x${v.h} ; boîte de l'élément ${v.element_wh})`);
          }
        }
      }
    } finally {
      // Le sol se rend TOUJOURS : la sonde suivante de la volée trouve
      // l'onglet au viewport du cadre, même si celle-ci meurt en route
      // (leçon (d) d'anmeldung-sprachen, point 4 de lohn-ecran-oeil).
      await page.setViewport({ width: 1280, height: 900 });
    }
  },
};
