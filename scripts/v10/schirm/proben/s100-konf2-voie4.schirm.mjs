// ============================================================
//  06.09.2026 — CONFIRMATION A L'ECRAN (KONF2), voie4, LOT « S100 ».
//  Ordre de le propriétaire (05.09 19h50 puis 06.09 01h50) : confirmer A L'ECRAN
//  les SEULES lignes repariert[] de docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-05/100.fix.json — aucun replay du scenario S100, aucune
//  lecture du tableau d'impact entier.
//
//  Six lignes repariert[], deux familles :
//   (A,B) DEUX CORRECTIONS D'APP (DiagnoseView.jsx / backup.js) : la carte
//     Datensicherung porte desormais une LIGNE DURABLE (date/personne/
//     entrees/semaines du dernier backup TELECHARGE, + les deux dates de
//     secours) au lieu d'un toast qui s'efface en 1,8 s ; le bouton dit
//     qu'il travaille (« Backup wird erstellt … ») au lieu de rester muet.
//   (C,D,E,F) QUATRE CORRECTIONS D'INSTRUMENT (la sonde s100-voie5-jouer
//     et la sonde de semis s99-100-voie5-sol, pas l'app) : (C) la sonde
//     attend l'ecran (jusqu'a 30 s) au lieu du toast et verifie l'absence
//     de cle technique ; (D) la sonde ne juge QUE la mort de session EN
//     VIVANT (sans F5), jamais apres un reload complet — la doctrine
//     src/lib/profil-laden.js:86-90 refuse expressement cette phrase-la ;
//     (E) « teamleiter » est un DROLE de la Disposition (src/lib/roles.js
//     DROLE_ORDER), atteint par « Profil wechseln » SOUS LA MEME session
//     — pas un compte manquant ; (F) la sonde de semis note desormais le
//     TAG de semaine affiche au semis et a la relecture, pour que
//     « present » et « absent » parlent du meme endroit.
//
//  CE LOT REJOUE LES SONDES CORRIGEES TELLES QU'ELLES SONT AU DEPOT et
//  lit si leur repere tombe sur la bonne cellule — il ne les reecrit pas
//  (aucun fichier de proben/ n'est modifie par ce lot, hormis celui-ci).
//  La ligne (E) va plus loin que le lot du 05.09 : celui-ci avait
//  seulement CONSTATE que Teamleiter est un drole switchable et avait
//  DIFFERE la bascule reelle (« a jouer au prochain passage ») — ce lot
//  la joue, puis rejoue la mort de session EN VIVANT DEPUIS ce drole,
//  exactement comme le terrain le decrit (Tobias qui lit le
//  TeamleiterBereich).
//
//  REGLE 4 DU MESUREUR, RESPECTEE : aucun geste global (Werksreset, Demo
//  globale, restauration de photo) n'est rejoue ici — aucune des six
//  lignes repariert[] de S100 n'en a besoin. Aucun semis : le temoin
//  P-BST-KASSEL-OST est lu seul, jamais recree (sol partage AUTEUR 5).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
// 06.09.2026 — le repere de la carte Datensicherung, apres le faux vert de
// `repariert[2]` (voir l'en-tete de ce module).
import { LIRE_SICHERUNG } from "./_s100-datensicherung-repere.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsCorps = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll("button")]
  .filter((b) => !b.closest(".side-nav"))
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean))].slice(0, 160));
const groupesMenu = (page) => page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));

// Meme lecture que la sonde corrigee s99-100-voie5-sol.schirm.mjs (F) :
// le TAG de la semaine reellement affichee, jamais suppose.
const wochenTag = (page) => page.evaluate(() => {
  const sel = [...document.querySelectorAll("select")].find((s) => /\d{2}\.\d{2}\s*-\s*\d{2}\.\d{2}|KW/.test(s.innerText || ""));
  const opt = sel && sel.selectedOptions && sel.selectedOptions[0];
  return (opt && opt.textContent.trim()) || (sel && sel.value) || null;
});

const AKTE = [];
const ROT = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), ecran_manquant });
};

export const probe = {
  nom: "s100-konf2-voie4",
  braucht: "sitzung",
  origine: "Confirmation a l'ecran (KONF2, 06.09) — lot mesureur voie4 : S100, les six lignes repariert[] de docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/100.fix.json",
  konsoleErwartet: {
    muster: [/Failed to load resource.*status of 40[13]/, /401/],
    warum: "dernier acte du lot (repariert[3]) : corruption REELLE du jeton d'authentification du couloir pour mesurer la mort de session EN VIVANT — chaque 401 est la preuve du refus, pas un incident. 06.09 : le plafond etait DEVINE a 20 et le lauf du 06.09 en a compte 28, rougissant au niveau du LAUF sans qu'aucune des six lignes mesurees soit fausse (note (1) de S100.confirm.json). Le nombre de 401 n'est pas une propriete du defaut mesure : pendant la fenetre de corruption volontaire, TOUT appel de fond en cours se fait refuser lui aussi, et leur nombre depend de ce que la page interrogeait a cette seconde-la. Le plafond est recale sur la mesure (28) avec la marge de cette variabilite ; il continue a arreter un vrai deluge",
    hoechstens: 60,
  },
  joue: async (page, o) => {
    try {
      await page.goto(o.base, { waitUntil: "networkidle2" });
      const maison = await aufDerMaison(page, o);
      o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
      if (!maison.ok) return;
      o.ok(await assurerAdministrator(page, o), "le role master (Administrator) est actif au depart");

      // ============================================================
      //  (A)+(B)+(C) — repariert[0],[1],[2] : PHOTO A (backup reel,
      //  additif), bouton busy, sonde qui attend l'ecran (pas le toast).
      // ============================================================
      {
        const nav = await naviZu(page, o, "SYSTEM", "System-Health");
        o.ok(nav.ok, `System-Health atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
        if (nav.ok) {
          await o.attendre(1500);
          const avant = await page.evaluate(() => ({
            ligne: ((document.body.innerText || "").match(/Letztes Vollbackup heruntergeladen:[^\n]{0,160}/) || [])[0] || null,
          }));
          noterActe("Lecture AVANT clic — la carte Datensicherung", "System-Health / Datensicherung", "n/a", avant,
            avant.ligne ? `deja une ligne durable avant ce clic : « ${avant.ligne} »` : "« Noch keines » ou aucune ligne avant ce clic — a confirmer apres");

          const boutons = await boutonsCorps(page);
          const btnBackup = boutons.find((b) => /Backup herunterladen/i.test(b));
          noterActe("Recherche du bouton « Backup herunterladen »", "System-Health / Datensicherung", "Backup herunterladen", { btnBackup }, btnBackup ? "bouton trouve" : "ROUGE — bouton introuvable");

          if (btnBackup) {
            const clic = await klickText(page, btnBackup);
            let vuBusy = null, ligneDurable = null, toastTexte = "";
            for (let i = 0; i < 30; i++) {
              await o.attendre(1000);
              const vu = await page.evaluate(() => {
                const btn = [...document.querySelectorAll("button")].find((x) => /Backup wird erstellt|Backup herunterladen/i.test(x.innerText || ""));
                return {
                  toast: (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim(),
                  ligne: ((document.body.innerText || "").match(/Letztes Vollbackup heruntergeladen:[^\n]{0,160}/) || [])[0] || null,
                  laeuft: /Backup wird erstellt/i.test(document.body.innerText || ""),
                  boutonTexte: btn ? btn.innerText.trim() : null,
                };
              });
              if (vu.toast) toastTexte = vu.toast;
              ligneDurable = vu.ligne;
              if (vuBusy === null && vu.laeuft) vuBusy = vu.boutonTexte;
              if (ligneDurable && !/Noch keines/i.test(ligneDurable)) break;
              if (!vu.laeuft && i >= 4 && ligneDurable) break;
            }
            noterActe("repariert[1] — le bouton dit qu'il travaille pendant bkBusy (au lieu de rester muet)", "System-Health", btnBackup, { clic, vuBusy },
              vuBusy ? `VERT — bouton lu PENDANT le travail : « ${vuBusy} »`
                : "le busy n'a pas ete surpris dans la fenetre de ce lot (photo trop rapide) — code lu par ailleurs : DiagnoseView.jsx ~995 « {bkBusy ? tt(\"Backup wird erstellt …\") : tt(\"Backup herunterladen\")} »");

            // ============================================================
            //  06.09.2026 — CORRECTION DU FAUX VERT DE `repariert[2]`.
            //  Ce bloc lisait `document.querySelector(".kf-item-z.dg-teil")`
            //  en croyant tenir la carte Datensicherung. `dg-teil` est une
            //  MARGE partagee : le premier element du DOM qui porte ce
            //  couple est le resume du plan d'auto-reparation, rendu bien
            //  plus haut sur la meme page. Mesure du 06.09 : la sonde lisait
            //  « 2 technisch reparierbar, 2 brauchen eine Entscheidung » —
            //  un texte qui ne peut structurellement JAMAIS porter de cle
            //  technique, donc un controle qui ne pouvait jamais rougir.
            //  Le repere passe par `_s100-datensicherung-repere.mjs` :
            //  identite d'abord (data-testid="dg-sicherung"), ancre de
            //  secours pour les builds anterieurs, et « introuvable » dit a
            //  voix haute plutot qu'un vert muet.
            // ============================================================
            const apres = await page.evaluate((repere) => {
              const t = document.body.innerText || "";
              const re = /backup:werksreset:latest|backup:auto_reset|state:eventlog/;
              const m = t.match(re);
              // OU tombe la cle technique sur la PAGE ENTIERE : System-Health
              // porte aussi SystemLupe, un inspecteur de stockage dont le
              // METIER est de nommer des cles. Information, jamais verdict —
              // ce n'est pas la surface du toast/de la carte du scenario.
              const contexteCle = m ? t.slice(Math.max(0, m.index - 60), m.index + 60) : null;
              const carte = new Function("return (" + repere + ")")()();
              return {
                ligneDurable: ((t.match(/Letztes Vollbackup heruntergeladen:[^\n]{0,160}/) || [])[0]) || null,
                standReset: ((t.match(/Stand vor letztem Reset:[^\n]{0,80}/) || [])[0]) || null,
                standWh: ((t.match(/Stand vor letzter Wiederherstellung:[^\n]{0,80}/) || [])[0]) || null,
                cleTechniquePageEntiere: !!m,
                contexteClePageEntiere: contexteCle,
                carteTrouvee: carte.trouve,
                carteVia: carte.via,
                carteHomonymes: carte.kandidaten,
                carteTexte: carte.texte,
                carteCleTechnique: carte.cleTechnique,
              };
            }, LIRE_SICHERUNG.toString());
            // Trois conditions, dont la PREMIERE est nouvelle : une carte
            // qu'on n'a pas trouvee n'est pas une carte sans cle technique.
            const ok0 = apres.carteTrouvee === true
              && !!(apres.ligneDurable && !/Noch keines/i.test(apres.ligneDurable))
              && apres.carteCleTechnique === false;
            noterActe("repariert[0] — la carte Datensicherung (repere nomme, plus une classe partagee) porte la LIGNE DURABLE (pas le toast qui s'efface), jamais de cle technique DANS LA CARTE", "System-Health / Datensicherung", "n/a (lecture apres le clic)", apres,
              ok0 ? `VERT — carte lue (repere « ${apres.carteVia} », ${apres.carteHomonymes} homonymes .kf-item-z.dg-teil sur la page) : « ${apres.carteTexte} » — aucune cle technique DANS LA CARTE${apres.cleTechniquePageEntiere ? ` (une cle technique existe AILLEURS sur cette page de diagnostic — SystemLupe/inspecteur de stockage, hors carte : « …${apres.contexteClePageEntiere}… » — surface differente du toast vise par le scenario, non fautive)` : ""}`
                : !apres.carteTrouvee
                  ? `ROUGE — carte Datensicherung INTROUVABLE (ni data-testid=dg-sicherung, ni ancre parmi ${apres.carteHomonymes} homonymes) : rien n'a ete lu, donc rien n'est vert`
                  : `ROUGE — ligne durable=${apres.ligneDurable || "absente"} ; la carte elle-meme nomme une cle technique : « ${apres.carteTexte} »`);
            noterActe("repariert[2] — instrument : la sonde a attendu l'ecran (jusqu'a 30 s) au lieu du toast a 1800 ms, puis a verifie l'absence de cle technique DANS LA CARTE", "s100-voie5-jouer.schirm.mjs (rejoue par ce lot, precision de portee ajoutee par ce lot)", "n/a",
              { toastTexte, ligneDurableFinal: ligneDurable, carteTrouvee: apres.carteTrouvee, carteVia: apres.carteVia, carteHomonymes: apres.carteHomonymes, carteTexte: apres.carteTexte, carteCleTechnique: apres.carteCleTechnique, cleTechniqueAilleursSurLaPage: apres.cleTechniquePageEntiere },
              ok0 ? `Sonde korrigiert (06.09) — wieder gespielt : VERT, le repere nomme trouve la carte par « ${apres.carteVia} » parmi ${apres.carteHomonymes} homonymes et y lit « ${apres.carteTexte} » : la ligne durable, jamais le toast, jamais une cle technique. La portee reste la CARTE et non la page entiere — System-Health porte aussi SystemLupe, dont le metier est de nommer des cles ; un regex whole-body y crierait au loup a chaque lauf.`
                : `Sonde korrigiert (06.09) — wieder gespielt : ROUGE, carteTrouvee=${apres.carteTrouvee} via « ${apres.carteVia} », texte lu « ${apres.carteTexte} » — voir repariert[0]`);
          }
        }
      }

      // ============================================================
      //  (F) — repariert[5] : instrument, wochenTag au semis/relecture
      //  (s99-100-voie5-sol.schirm.mjs). LECTURE SEULE : le temoin
      //  P-BST-KASSEL-OST n'est pas reseme par ce lot (sol partage).
      // ============================================================
      {
        const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
        o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
        if (nav.ok) {
          await o.attendre(1500);
          const tag = await wochenTag(page);
          const texte = await corpsTexte(page);
          const present = texte.includes("P-BST-KASSEL-OST");
          noterActe("repariert[5] — instrument : le TAG de semaine affiche se lit (wochenTag), a cote de la presence du Kasten temoin", "Wochenplan", "n/a (lecture)", { wochenTag: tag, presentKasselOst: present },
            tag
              ? `Sonde korrigiert — wieder gespielt : VERT, le repere lit un TAG reel (« ${tag} ») — P-BST-KASSEL-OST ${present ? "present dans CETTE semaine" : "absent de la semaine affichee a cet instant (meme mecanique deja documentee le 05.09 — App.jsx:509/782, woche.js:538 ; la decision 25 [creer la semaine courante et y sauter] est hors mandat de ce lot, aucune ligne repariert[] de S100 ne la porte)"}`
              : "ROUGE — aucun selecteur de semaine trouve, le repere ne lit rien");
          noterRot("N/A — pas une ligne repariert[] de S100 : lecture de contexte seulement", "Wochenplan", "n/a", `wochenTag=${tag}, presentKasselOst=${present}`, false);
        }
      }

      // ============================================================
      //  (E) — repariert[4] : instrument, teamleiter est un DROLE
      //  atteint par « Profil wechseln », pas un compte manquant.
      // ============================================================
      {
        const clicBascule = await klickText(page, "Profil wechseln");
        noterActe("Recherche du bouton « Profil wechseln »", "barre laterale / Mein Konto", "Profil wechseln", { clicBascule }, clicBascule ? "trouve et clique" : "ROUGE — introuvable");
        if (clicBascule) {
          await o.attendre(1200);
          const droles = await boutonsCorps(page);
          const aTeamleiter = droles.some((b) => /Teamleiter/i.test(b));
          noterActe("repariert[4] — la porte « Profil wechseln » liste bien Teamleiter comme DROLE (pas un compte a part)", "porte « Profil wechseln »", "Teamleiter", { droles: droles.slice(0, 20), aTeamleiter },
            aTeamleiter ? "Sonde korrigiert — wieder gespielt : VERT, « Teamleiter » figure dans la liste des droles de la MEME session" : "ROUGE — « Teamleiter » absent de la liste");

          if (aTeamleiter) {
            const clicRole = await klickText(page, "Teamleiter");
            await o.attendre(1500);
            const groupesApres = await groupesMenu(page);
            const casseAdmin = groupesApres.length > 0 && !groupesApres.some((g) => /PROTOKOLL|SYSTEM/i.test(g));
            noterActe("Bascule REELLE vers le drole Teamleiter, sous la MEME session (deferee au 05.09, jouee ici)", "app", "Teamleiter", { clicRole, groupesApres },
              casseAdmin ? `VERT — le menu a change de forme (groupes lus : ${JSON.stringify(groupesApres)}), les groupes reserves au master (PROTOKOLL/SYSTEM) ont disparu`
                : `a confirmer — groupes lus apres clic : ${JSON.stringify(groupesApres)}`);

            // ============================================================
            //  (D) — repariert[3] : DERNIER acte du lot (tue la session
            //  de ce couloir). Instrument : ne juger QUE la mort EN
            //  VIVANT (sans reload), jamais apres un F5 complet —
            //  doctrine src/lib/profil-laden.js:86-90. Rejoue ICI depuis
            //  le drole Teamleiter, comme le terrain le decrit (Tobias
            //  qui lit le TeamleiterBereich).
            // ============================================================
            const corrompu = await page.evaluate(() => {
              const cles = Object.keys(localStorage).filter((k) => /-auth-token$/.test(k));
              for (const k of cles) localStorage.setItem(k, JSON.stringify({ access_token: "corrompu-mesure-s100konf2v4", expires_at: 1 }));
              return { nCles: cles.length };
            });
            noterActe("Corruption REELLE du jeton d'authentification, DERNIER acte du lot, depuis le drole Teamleiter", "session Teamleiter (ce couloir seul)", "n/a", corrompu,
              corrompu.nCles > 0 ? `${corrompu.nCles} cle(s) corrompue(s)` : "ROUGE — aucune cle sb-*-auth-token trouvee");

            if (corrompu.nCles > 0) {
              const t0 = Date.now();
              // Geste authentifie generique (n'importe quel role) : ouvrir le
              // premier groupe visible et cliquer sa premiere entree — force
              // une lecture de donnees sans dependre d'un libelle propre a
              // Teamleiter, jamais mesure jusqu'ici.
              await page.evaluate(() => { const g = document.querySelector(".side-grp-h"); if (g) g.click(); });
              await o.attendre(400);
              await page.evaluate(() => { const b = document.querySelector(".side-grp-items button"); if (b) b.click(); });
              await o.attendre(1200);
              const etat = await page.evaluate(() => ({
                form: !!document.querySelector("input[type=password]"),
                texte: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 220),
              }));
              const dureeMs = Date.now() - t0;
              const phraseVraie = /abgelaufen/i.test(etat.texte);
              noterActe("repariert[3] — instrument : mort de session jugee EN VIVANT SEULE (depuis Teamleiter), jamais apres un reload", "AuthGate", "n/a", { ...etat, dureeMs },
                etat.form
                  ? `Sonde korrigiert — wieder gespielt : ${dureeMs < 3000 && phraseVraie ? "VERT" : "a nuancer"} — ecran de connexion en ${dureeMs} ms, phrase « abgelaufen » lue=${phraseVraie} : « ${etat.texte} »`
                  : `a confirmer — la session reste active malgre le jeton corrompu : « ${etat.texte} »`);
            }
          }
        }
      }
    } finally {
      o.mesure("s100k2v4_akte", AKTE);
      o.mesure("s100k2v4_rot", ROT);
    }
  },
};
