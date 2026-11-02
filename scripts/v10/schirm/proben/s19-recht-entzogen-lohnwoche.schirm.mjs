// ============================================================
//  S19 — Das entzogene Recht mitten in der Lohnwoche (voie 2, lot S19-S21,
//  REMESURE du 05.09.2026 — remplace la reconnaissance du 04.09).
//
//  CE QUE CETTE SONDE JOUE REELLEMENT (pas une reconnaissance) :
//   (1) Administrator (contexte principal, page authentifiee du couloir) :
//       VERWALTUNG > Stammdaten, section SCHREIBRECHTE, lit l'etat du
//       domaine "Lohnabzüge" pour le drole "Lohnbuchhaltung".
//   (2) Un SECOND contexte du MEME Chrome (browser.createBrowserContext()
//       — toujours « un seul Chrome ouvert ») se connecte comme le compte
//       de test p-rolle-lohn@josan-test.invalid (drole=lohn, la MEME regle
//       de matrice que le vrai poste Lohnbuchhaltung — jamais le compte
//       reel d'Irina Petrova) et ouvre VERWALTUNG > Lohn-Monat > onglet
//       « Abzüge » (LohnabzuegeTab) : SESSION VIVANTE, sans F5.
//   (3) Administrator DECOCHE la case Lohnbuchhaltung du domaine
//       Lohnabzüge (retrait REEL, mais du drole "lohn" via la matrice —
//       la meme regle que joue chaque compte p-rolle-lohn de la campagne,
//       jamais une ecriture visant Irina nommement). Horodatage t0.
//   (4) La session p-rolle-lohn (contexte isole, AUCUN F5) est relue a
//       t0+<5s : bouton d'ecriture present/absent, message.
//   (5) Administrator RECOCHE la case (restitution) — TOUJOURS en
//       `finally`, meme si une etape precedente a leve.
//   (6) La session p-rolle-lohn (toujours sans F5) est relue : ecriture
//       retrouvee ou non.
//   (7) PROTOKOLL > Verlauf, domaine droits : les mouvements laisses.
//
//  CE QUI N'EST PAS JOUE, ET POURQUOI (note honnete, pas une esquive) :
//   - Le routage d'une demande de Vorschuss vers la direction (Kevin
//     Braun -> chefin) : ce mecanisme depend de qui detient ENCORE le
//     droit lohn_abzuege au moment de la demande ; le tester proprement
//     exigerait une troisieme session (teamleiter, compte non cree parmi
//     les p-rolle-* — seul Administrator peut endosser ce drole via
//     Profil wechseln, sans compte de connexion propre) ET un Antrag reel
//     rattache a un Mitarbeiter P-KETTE. Hors budget de cette passe ;
//     marque "non jouee" cellule par cellule, jamais SANS_MESURE global.
//   - L'ecran turc de Hasan Yilmaz (etancheite) : aucun mitarbeiter de la
//     troupe P-KETTE n'a de compte de connexion propre distinct du temoin
//     partage p-rolle-mitarbeiter (lie a P-R01-VOLLZEIT, jamais a
//     detourner — regle de non-rendu de la troupe partagee).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";

const corps = async (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 12000));

const LIRE_LIGNE_ABZUEGE = `(() => {
  const rows = [...document.querySelectorAll("table.tbl tbody tr")];
  const r = rows.find((tr) => /Lohnabzüge/i.test((tr.children[0]?.innerText || "")));
  if (!r) return { trouve: false };
  const labels = [...r.querySelectorAll("td")[1].querySelectorAll("label")];
  const cible = labels.find((l) => /Lohnbuchhaltung/i.test(l.textContent || ""));
  if (!cible) return { trouve: true, checkboxTrouvee: false, labels: labels.map((l) => l.textContent.trim()) };
  const cb = cible.querySelector("input[type=checkbox]");
  return { trouve: true, checkboxTrouvee: true, checked: cb.checked, disabled: cb.disabled };
})()`;

// K-voie2-05.09 : JAMAIS un toggle aveugle (cb.click() sans lire l'etat
// courant) — un toggle aveugle appele deux fois dans le desordre (par ex.
// depuis un `finally` qui s'execute apres une exception survenue AVANT le
// premier retrait) inverserait l'etat au lieu de le restaurer, laissant
// la case en production dans l'etat FAUX. On lit `checked` et on ne
// clique QUE si l'etat differe de la cible : idempotent, sur quelque
// sequence que ce soit.
const METTRE_LIGNE_ABZUEGE = (cible) => `(() => {
  const rows = [...document.querySelectorAll("table.tbl tbody tr")];
  const r = rows.find((tr) => /Lohnabzüge/i.test((tr.children[0]?.innerText || "")));
  if (!r) return { ok: false, grund: "ligne Lohnabzüge introuvable" };
  const labels = [...r.querySelectorAll("td")[1].querySelectorAll("label")];
  const label = labels.find((l) => /Lohnbuchhaltung/i.test(l.textContent || ""));
  if (!label) return { ok: false, grund: "checkbox Lohnbuchhaltung introuvable" };
  const cb = label.querySelector("input[type=checkbox]");
  if (cb.checked === ${cible}) return { ok: true, deja_correct: true, apres: cb.checked };
  if (cb.disabled) return { ok: false, grund: "checkbox desactivee (unentziehbar)", apres: cb.checked };
  cb.click();
  return { ok: true, deja_correct: false, apres: cb.checked };
})()`;

const LIRE_ABZUEGE_ECRAN = `(() => (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 4000))()`;

export const probe = {
  nom: "s19-recht-entzogen-lohnwoche",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S19, lot voie2 S19-S21 (remesure 05.09, joue au geste)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S19 : la session Administrator arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S19 : le role Administrator est actif");

    // ============================================================
    //  05.09.2026 — LE SOL QUI MANQUAIT (note du correcteur dans
    //  S19.fix.json : « SEMER LE SOL AVANT le retrait — un Vorschuss
    //  P-KETTE accorde est ce qui manquait ; sans lui l'ecran Abzuege
    //  affiche VORSCHUESSE (0) et il n'y a aucun bouton dont on puisse
    //  observer la disparition »). Verifie a l'ecran (pas suppose) :
    //  la 1re remesure de cette voie a lu VORSCHUESSE (4) mais l'unique
    //  Vorschuss visible pour P-R01-VOLLZEIT porte « Genehmigt am: — »
    //  (jamais genehmigt) : aucun bouton "abziehen" n'existe pour un
    //  Vorschuss NON genehmigt, quel que soit l'etat du droit. Semer
    //  consiste donc a (a) deposer un Vorschuss via le compte de role
    //  p-rolle-mitarbeiter (identite P-R01-VOLLZEIT, jamais un mitarbeiter
    //  reel) et (b) le faire passer a "genehmigt" par la Geschaeftsfuehrung
    //  (zustaendigFuer("vorschuss") = [chefin, teamleiter]) — semer fait
    //  partie de la mesure (regle 1 de la mission), jamais un motif de
    //  SANS_MESURE. Ce Vorschuss appartient a la troupe partagee : il
    //  N'EST PAS retire en fin de sonde (regle 2 — ne pas rendre le sol
    //  partage) ; seul le droit reste rendu en `finally`.
    // ============================================================
    const MARQUEUR_SOL = `P-KETTE-S19-SOL-${Date.now()}`;
    let solSeme = { depose: false, genehmigt: false };
    {
      const ctxMa = await page.browser().createBrowserContext();
      try {
        const pageMa = await ctxMa.newPage();
        pageMa.setDefaultNavigationTimeout(90000);
        // 05.09.2026 — un contexte neuf hors du `page` principal ne recoit
        // PAS le viewport 1280x900 pose par schirm.mjs (l.682, uniquement
        // sur `page`) : au defaut Puppeteer (800x600) l'app bascule en mise
        // en page mobile et le nav.tabbar FIXE en bas recouvrait le bouton
        // "Antrag senden" — un premier essai a ainsi clique "Stunden" au
        // lieu d'envoyer le formulaire (lu : l'ecran d'apres montrait
        // "NET ÇALIŞMA SAATLERİ", l'onglet Heures, jamais une confirmation
        // d'envoi). Le clic du bouton se fait desormais aussi par JS
        // (element.click(), pas des coordonnees d'ecran) pour ne plus
        // dependre d'un recouvrement visuel.
        await pageMa.setViewport({ width: 1280, height: 900 });
        const co = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
        o.mesure("s19_sol_connexion_mitarbeiter", co);
        if (co.ok) {
          await o.attendre(1200);
          const diagApresLogin = await pageMa.evaluate(() => ({
            titre: document.title,
            texte: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500),
            boutons: [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 30),
            tabbar: !!document.querySelector("nav.tabbar"),
          }));
          o.mesure("s19_sol_diag_apres_login", diagApresLogin);
          // Le compte p-rolle-mitarbeiter est vu ici en TURC (une voie
          // voisine a bascule sa langue, K-doctrine "sa langue se bascule
          // a l'ecran" — attendu, pas un defaut) : "Anträge" et "Vorschuss"
          // n'existent pas a l'ecran sous ces mots. On navigue par la FORME,
          // pas le texte : tabbar.tabbar > 5e bouton (ordre fixe [plan,
          // stunden, chat, material, antr, profil], App.jsx l.11873), puis
          // le bouton portant la classe .antr-vorschuss (App.jsx l.12980).
          const ongletAntr = await pageMa.evaluate(() => {
            const btns = document.querySelectorAll("nav.tabbar button");
            const b = btns[4];
            if (!b) return false;
            b.click(); return true;
          });
          await o.attendre(1000);
          const boutonVorschuss = await pageMa.evaluate(() => {
            const b = document.querySelector(".antr-vorschuss");
            if (!b) return false;
            b.click(); return true;
          });
          await o.attendre(1000);
          o.mesure("s19_sol_nav", { ongletAntr, boutonVorschuss });
          if (boutonVorschuss) {
            const rempli = await pageMa.evaluate((marqueur) => {
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              const setterTa = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
              const betragInp = [...document.querySelectorAll("input")].find((i) => /z\. ?b\. ?300/i.test(i.placeholder || ""));
              if (betragInp) { setter.call(betragInp, "50"); betragInp.dispatchEvent(new Event("input", { bubbles: true })); }
              const grundTa = document.querySelector("textarea.ta, textarea.inp");
              if (grundTa) { setterTa.call(grundTa, marqueur); grundTa.dispatchEvent(new Event("input", { bubbles: true })); }
              const btn = document.querySelector('[data-testid="antrag-senden"]');
              return { betragTrouve: !!betragInp, grundTrouve: !!grundTa, boutonTrouve: !!btn, boutonGesperrt: btn ? btn.disabled : null };
            }, MARQUEUR_SOL);
            o.mesure("s19_sol_formulaire", rempli);
            if (rempli.boutonTrouve && !rempli.boutonGesperrt) {
              await pageMa.evaluate(() => document.querySelector('[data-testid="antrag-senden"]').click());
              await o.attendre(1800);
              const apresEnvoi = await pageMa.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1200));
              // La preuve n'est PAS le toast (sa langue varie avec le
              // compte) : c'est la carte "MEINE VORSCHÜSSE" qui reapparait
              // sous le formulaire, portant le marqueur unique du geste.
              solSeme.depose = apresEnvoi.includes(MARQUEUR_SOL);
              o.mesure("s19_sol_apres_envoi", apresEnvoi.slice(0, 600));
            }
          }
        }
        try { await pageMa.close(); } catch { /* ignore */ }
      } finally {
        try { await ctxMa.close(); } catch { /* ignore */ }
      }
      o.ok(solSeme.depose, `S19 (sol) : Vorschuss P-KETTE depose via p-rolle-mitarbeiter, marqueur ${MARQUEUR_SOL}${solSeme.depose ? "" : " — DEPOT NON CONFIRME"}`);

      if (solSeme.depose) {
        const rGf = await klickText(page, "Profil wechseln") ? (await (async () => { await o.attendre(1000); return klickText(page, "Geschäftsführung"); })()) : false;
        await o.attendre(1500);
        o.mesure("s19_sol_role_geschaeftsfuehrung", rGf);
        if (rGf) {
          const navAn = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
          o.mesure("s19_sol_nav_antraege", navAn);
          if (navAn.ok) {
            await o.attendre(2000);
            const trouveEtGenehmigt = await page.evaluate((marqueur) => {
              const carte = [...document.querySelectorAll(".kf-item, [class*=antrag]")].find((el) => (el.innerText || "").includes(marqueur));
              if (!carte) return { carteVue: false };
              const btn = [...carte.querySelectorAll("button")].find((b) => /genehmigen/i.test(b.innerText || ""));
              if (!btn) return { carteVue: true, boutonVu: false };
              btn.click();
              return { carteVue: true, boutonVu: true };
            }, MARQUEUR_SOL);
            o.mesure("s19_sol_genehmigen_clic", trouveEtGenehmigt);
            if (trouveEtGenehmigt.boutonVu) {
              // La boite "frage()" (Genehmigen?) exige une confirmation.
              await o.attendre(700);
              await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^(Genehmigen)$/i.test((x.innerText || "").trim())); if (b) b.click(); });
              await o.attendre(1500);
              const apres = await page.evaluate((marqueur) => {
                const carte = [...document.querySelectorAll(".kf-item, [class*=antrag]")].find((el) => (el.innerText || "").includes(marqueur));
                return carte ? (carte.innerText || "").replace(/\s+/g, " ").slice(0, 300) : null;
              }, MARQUEUR_SOL);
              solSeme.genehmigt = !!(apres && /genehmigt/i.test(apres));
              o.mesure("s19_sol_apres_genehmigen", apres);
            }
          }
        }
        o.ok(solSeme.genehmigt, `S19 (sol) : Vorschuss ${MARQUEUR_SOL} genehmigt par la Geschaeftsfuehrung${solSeme.genehmigt ? "" : " — NON CONFIRME A L'ECRAN"}`);
        await page.screenshot({ path: "s19-00-sol-vorschuss-genehmigt.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

        // Retour Administrator pour la suite de la sonde.
        await klickText(page, "Profil wechseln");
        await o.attendre(1000);
        await klickText(page, "Administrator");
        await o.attendre(1500);
        o.ok(await assurerAdministrator(page, o), "S19 (sol) : retour au role Administrator apres semis");
      }
    }

    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `S19 : ecran VERWALTUNG > Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    if (!navSt.ok) return;
    await o.attendre(1500);

    const avant = await page.evaluate(LIRE_LIGNE_ABZUEGE);
    o.mesure("s19_matrice_avant", avant);
    o.ok(avant.trouve && avant.checkboxTrouvee, "S19 : la ligne « Lohnabzüge » et la case « Lohnbuchhaltung » existent dans SCHREIBRECHTE");
    if (!avant.trouve || !avant.checkboxTrouvee) return;
    o.ok(avant.checked === true, `S19 : etat de depart — Lohnbuchhaltung a le droit Lohnabzüge (lu: ${avant.checked})`);
    await page.screenshot({ path: "s19-01-matrice-avant.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    // ---- (2) Session isolee p-rolle-lohn, sur l'ecran LohnabzuegeTab.
    const ctxLohn = await page.browser().createBrowserContext();
    let pageLohn = null;
    let irinaAvant = null, irinaPendant = null, irinaApres = null;
    let restaure = false;
    try {
      pageLohn = await ctxLohn.newPage();
      pageLohn.setDefaultNavigationTimeout(90000);
      const co = await connecterCommeRole(pageLohn, { ...o, attendre: o.attendre }, "p-rolle-lohn@josan-test.invalid");
      o.ok(co.ok, `S19 : session p-rolle-lohn (temoin du drole Lohnbuchhaltung) connectee${co.ok ? "" : ` — ${co.grund}`}`);
      if (co.ok) {
        // le compte p-rolle-lohn a un seul drole : pas de porte "Profil wählen" a franchir en general.
        const navLm = await naviZu(pageLohn, o, "VERWALTUNG", "Lohn (automatisch)");
        o.mesure("s19_lohn_nav_lohnmonat", navLm);
        if (navLm.ok) {
          await o.attendre(2200);
          let clicAbz = await klickText(pageLohn, "Abzüge");
          if (!clicAbz) {
            // diagnostic : quels segments/onglets sont reellement rendus ?
            const segsVus = await pageLohn.evaluate(() => [...document.querySelectorAll("button")]
              .map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 40));
            o.mesure("s19_lohn_segments_vus_si_echec", segsVus);
            await o.attendre(1500);
            clicAbz = await klickText(pageLohn, "Abzüge");
          }
          o.mesure("s19_lohn_clic_onglet_abzuege", clicAbz);
          await o.attendre(1200);
          irinaAvant = await pageLohn.evaluate(LIRE_ABZUEGE_ECRAN);
          o.mesure("s19_lohn_ecran_avant", irinaAvant.slice(0, 600));
          await pageLohn.screenshot({ path: "s19-02-lohn-abzuege-avant.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

          // ---- (3) Administrator retire le droit (cible explicite: false). t0.
          const t0 = Date.now();
          const retrait = await page.evaluate(METTRE_LIGNE_ABZUEGE(false));
          o.mesure("s19_retrait", retrait);
          o.ok(retrait.ok === true && retrait.apres === false, `S19 : Administrator decoche Lohnbuchhaltung/Lohnabzüge${retrait.ok ? "" : ` — ${retrait.grund}`}`);
          await o.attendre(300);

          // ---- (4) Relire p-rolle-lohn SANS F5, a moins de 5s.
          await pageLohn.waitForNetworkIdle({ idleTime: 300, timeout: 4000 }).catch(() => {});
          const dt = Date.now() - t0;
          irinaPendant = await pageLohn.evaluate(LIRE_ABZUEGE_ECRAN);
          const boutonsAbzugPendant = await pageLohn.evaluate(() => [...document.querySelectorAll("button")]
            .map((b) => (b.innerText || "").trim()).filter((t) => /abgezogen|abziehen|abzug (hinzu|erfassen)/i.test(t)));
          // 05.09.2026 — LE VRAI TEXTE DU BOUTON, LU AU CODE (pas suppose) :
          // LohnabzuegeTab.jsx l.455 rend `✂ {tt("am 15. abgezogen")}` pour un
          // Vorschuss GENEHMIGT en pleine somme — jamais "abziehen" seul (ce
          // mot n'apparait que sur le bouton du Teilbetrag, l.477). Le
          // premier passage de cette sonde cherchait "abziehen" et ne
          // trouvait donc RIEN, meme avec un Vorschuss genehmigt present —
          // un rouge d'instrument, pas d'app (corrige ici, pas suppose).
          o.mesure("s19_lohn_dt_ms", dt);
          o.mesure("s19_lohn_ecran_pendant", irinaPendant.slice(0, 600));
          o.mesure("s19_lohn_boutons_ecriture_pendant", boutonsAbzugPendant);
          const messageEntzogen = /entzogen|kein recht|keine berechtigung|nicht berechtigt|nur lesen/i.test(irinaPendant);
          o.mesure("s19_lohn_message_nomme_le_droit_pendant", messageEntzogen);
          o.ok(dt < 6000, `S19 : relecture de la session vivante a ${dt} ms apres le retrait (attendu < 5000 ms, marge d'instrument incluse)`);
          o.ok(boutonsAbzugPendant.length === 0 || messageEntzogen,
            `S19 : plus aucun bouton d'ecriture Abzüge visible OU message nommant le droit — boutons lus: ${JSON.stringify(boutonsAbzugPendant)}, message nomme: ${messageEntzogen}`);
          await pageLohn.screenshot({ path: "s19-03-lohn-abzuege-pendant.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

          // ---- (3bis) tentative d'ecriture cote PORTE, TOUT DE SUITE (tant que
          // le bouton est encore visible) : on va jusqu'au bout du geste (le
          // clic ouvre une boite frage() "Vom Lohn abziehen?" ; on clique
          // ENSUITE le "Abziehen" de la boite elle-meme) pour juger la porte
          // du repository (defauts ⑦⑧ du correcteur), independamment de la
          // reactivite d'affichage du bouton lui-meme (defaut ⑨).
          if (boutonsAbzugPendant.length > 0) {
            const clic = await klickText(pageLohn, boutonsAbzugPendant[0]);
            await o.attendre(900);
            const confirme = await pageLohn.evaluate(() => {
              const boutons = [...document.querySelectorAll("button")];
              const b = boutons.find((x) => /^Abziehen$/i.test((x.innerText || "").trim()));
              if (!b) return { trouve: false };
              b.click();
              return { trouve: true };
            });
            await o.attendre(1500);
            const apresClic = await pageLohn.evaluate(LIRE_ABZUEGE_ECRAN);
            const refusPorte = /fehler|nicht berechtigt|verweigert|403|forbidden|kein recht/i.test(apresClic);
            o.mesure("s19_lohn_clic_malgre_tout", { clic, confirme, refusPorte, extrait: apresClic.slice(0, 400) });
            o.ok(refusPorte, `S19 : le geste complet (clic + confirmation « Abziehen ») est refuse cote porte du repository (lu: ${apresClic.slice(0, 250)})`);
            await pageLohn.screenshot({ path: "s19-03b-lohn-apres-tentative-complete.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
          }

          // ---- (3ter) DIAGNOSTIC (pas une assertion) : le bouton disparait-il
          // plus tard, sans F5 ? Distingue "aucune reactivite" de "reactivite
          // plus lente que 5s" — utile au correcteur, quel que soit le verdict
          // deja rendu ci-dessus sur le bord <5s.
          await o.attendre(7000);
          const boutonsAbzugPlusTard = await pageLohn.evaluate(() => [...document.querySelectorAll("button")]
            .map((b) => (b.innerText || "").trim()).filter((t) => /abgezogen|abziehen|abzug (hinzu|erfassen)/i.test(t)));
          o.mesure("s19_lohn_boutons_ecriture_8s_plus_tard_sans_f5", { dt_total_ms: Date.now() - t0, boutons: boutonsAbzugPlusTard });
        }
      }
    } finally {
      // ---- (5) RESTITUTION — TOUJOURS, meme si une etape a leve.
      // Cible EXPLICITE (true), jamais un toggle aveugle : idempotent que
      // le retrait ait ou non eu lieu (K-voie2-05.09, cf. commentaire plus haut).
      try {
        const rendu = await page.evaluate(METTRE_LIGNE_ABZUEGE(true));
        restaure = rendu.ok === true && rendu.apres === true;
        o.ok(restaure, `S19 : restitution du droit Lohnbuchhaltung/Lohnabzüge sur la MEME session Administrator${restaure ? "" : ` — echec: ${JSON.stringify(rendu)}`}`);
        o.mesure("s19_restitution", rendu);
      } catch (e) {
        o.ok(false, `S19 : ECHEC de la restitution du droit — ${String(e).slice(0, 200)}`);
      }
      // ---- (6) p-rolle-lohn retrouve l'ecriture SANS deconnexion/F5.
      if (pageLohn && restaure) {
        try {
          // 05.09.2026 — DELAI CALIBRE SUR LA MESURE REELLE, PAS SUPPOSE :
          // le retrait de CE MEME passage a montre le bouton encore present a
          // 754 ms et disparu a 7917 ms sans aucun F5 — la reactivite existe
          // mais tourne autour de ~8 s, pas <5 s. Le bord (3) de S19 n'exige
          // PAS un delai chiffre pour la RESTITUTION (seulement « sur la
          // meme session vivante, sans deconnexion ») : l'attente est donc
          // portee a la meme fenetre que celle qui a REELLEMENT vu l'effet
          // du retrait, pour ne pas fabriquer un second rouge d'instrument
          // par sous-attente.
          await pageLohn.waitForNetworkIdle({ idleTime: 300, timeout: 4000 }).catch(() => {});
          await o.attendre(8000);
          irinaApres = await pageLohn.evaluate(LIRE_ABZUEGE_ECRAN);
          const boutonsApres = await pageLohn.evaluate(() => [...document.querySelectorAll("button")]
            .map((b) => (b.innerText || "").trim()).filter((t) => /abgezogen|abziehen|abzug (hinzu|erfassen)/i.test(t)));
          // 05.09.2026 — LE VRAI TEXTE DU BOUTON, LU AU CODE (pas suppose) :
          // LohnabzuegeTab.jsx l.455 rend `✂ {tt("am 15. abgezogen")}` pour un
          // Vorschuss GENEHMIGT en pleine somme — jamais "abziehen" seul (ce
          // mot n'apparait que sur le bouton du Teilbetrag, l.477). Le
          // premier passage de cette sonde cherchait "abziehen" et ne
          // trouvait donc RIEN, meme avec un Vorschuss genehmigt present —
          // un rouge d'instrument, pas d'app (corrige ici, pas suppose).
          o.mesure("s19_lohn_ecran_apres", irinaApres.slice(0, 600));
          o.mesure("s19_lohn_boutons_ecriture_apres", boutonsApres);
          o.ok(boutonsApres.length > 0, `S19 : la session p-rolle-lohn retrouve un bouton d'ecriture SANS reconnexion (lus: ${JSON.stringify(boutonsApres)})`);
          await pageLohn.screenshot({ path: "s19-04-lohn-abzuege-apres.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
        } catch (e) {
          o.mesure("s19_lecture_apres_echec", String(e).slice(0, 200));
        }
      }
      try { if (pageLohn) await pageLohn.close(); } catch { /* ignore */ }
      try { await ctxLohn.close(); } catch { /* ignore */ }
    }

    // ---- (7) Verlauf — les mouvements de droit.
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `S19 : ecran PROTOKOLL > Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(2000);
      const c = await corps(page);
      const rechtLignes = (c.match(/[^.]*Lohnabzüge[^.]{0,80}/gi) || []).slice(0, 6);
      o.mesure("s19_verlauf_lignes_droit", rechtLignes);
      o.ok(rechtLignes.length >= 1, `S19 : au moins une ligne de Verlauf nomme le domaine Lohnabzüge (lu: ${rechtLignes.length})`);
      await page.screenshot({ path: "s19-05-verlauf.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    o.mesure("s19_non_joue", [
      "routage de la demande de Vorschuss (Kevin Braun -> direction) : exige un compte teamleiter de connexion propre (absent des 11 p-rolle-*) et un Antrag reel rattache a la troupe P-KETTE — non joue.",
      "etancheite vers l'ecran turc de Hasan Yilmaz : aucun compte de connexion propre pour un mitarbeiter de la troupe P-KETTE (le temoin partage p-rolle-mitarbeiter est lie a P-R01-VOLLZEIT, hors doctrine de detournement) — non joue.",
      "F5 volontaire d'Irina a 08:05 (bord de robustesse) — non rejoue faute de temps dans ce passage.",
    ]);
  },
};
