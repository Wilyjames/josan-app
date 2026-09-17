// ============================================================
//  BLOC BE · mitarbeiter · lot 5 — 5 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S21  mitarbeiter-connexion  Connexion & langue — écran de départ
//   S22  mitarbeiter-erstlogin  FirstLogin — premier démarrage (assistant de bienvenue)
//   S22  mitarbeiter-sans-fiche  Compte sans fiche — « Kein Mitarbeiter-Datensatz »
//   S22  mitarbeiter-hors-ligne  Hors ligne — la file d'attente qui ne perd rien
//   S22  mitarbeiter-neue-version  Neue Version — le bandeau de mise à jour
// ============================================================
//
//  CE LOT EST CELUI DES CINQ ÉCRANS DE SEUIL : la porte d'entrée, le premier
//  démarrage, le compte sans dossier, la coupure réseau, la mise à jour. Aucun
//  d'eux n'est un bouton de métier ; quatre d'entre eux ne s'ouvrent que
//  lorsque le monde est dans un état particulier, et c'est ce qui décide du
//  verdict de chacun.
//
//  TROIS RÈGLES QUE CE LOT S'EST DONNÉES, ET LEUR RAISON.
//
//  ① AUCUNE RECETTE NE FERME LA SESSION. Le formulaire de connexion n'est
//     visible que sans session ; y arriver depuis ce lauf voudrait dire
//     cliquer « Abmelden » sous le profil Chrome de la campagne. Or aucune
//     recette ne tape jamais un mot de passe (REZEPTE §1.3 et §4.3) : la
//     session ne se rouvrirait pas, et le profil du joueur serait mort pour
//     tout le reste de la campagne. La porte d'entrée se lit donc dans un
//     CONTEXTE DE NAVIGATEUR NEUF (`createBrowserContext`, exactement ce que
//     le lanceur donne aux sondes « oeffentlich », schirm.mjs l.940) : sans
//     cookie ni localStorage, AuthGate y rend son écran de départ, et la
//     session du profil n'est pas touchée. Le contexte est refermé ensuite.
//
//  ② LA COUPURE RÉSEAU NE SE FAIT PAS EN VRAI, ET ON LE DIT. `page.setOffline
//     Mode(true)` produirait une volée d'erreurs de console (ERR_INTERNET_
//     DISCONNECTED, refus du canal temps réel, échecs de lecture) ; le cadre
//     du lauf BE ne déclare aucune de ces lignes (`konsoleErwartet` vit dans
//     la recette assemblée, écrite par be-montieren.mjs, qu'un lot ne modifie
//     pas), et schirm.mjs rougit alors la sonde ENTIÈRE pour « N erreur(s)
//     console qu'aucune declaration n'attendait » — un rouge de cadre qui
//     masque les vrais. On émet donc dans la page l'ÉVÉNEMENT que la coupure
//     émet (`window.dispatchEvent(new Event("offline"))`), qui est le seul
//     déclencheur que le composant écoute (OfflineLeiste.jsx l.130-134), et
//     `lu` porte noir sur blanc que le débranchement n'était pas réel et ce
//     qui n'a donc PAS été prouvé.
//
//  ③ TROIS DE CES CINQ ÉCRANS N'EXISTENT QUE SI LE MONDE LES APPELLE. Chaque
//     geste essaie d'abord de les jouer pour de bon (si l'assistant de
//     bienvenue est monté, il le remplit ; si l'écran « Kein Mitarbeiter-
//     Datensatz » est là, il le relit), et ne rend BLOCKED qu'après avoir
//     REGARDÉ, avec le motif exact et ce qu'il faudrait pour le fabriquer.
//
//  Aucun libellé traduit ne sert de preuve du côté Mitarbeiter : les quinze
//  hommes du monde portent chacun sa langue (datensatz.json : de, tr, fr, en,
//  ro, pl). On ne lit que des classes de la maison (`.jg-lang`, `.off-leiste`,
//  `.fl-card`, `nav.tabbar`) et des positions fixes.
// ============================================================
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { sessionMitarbeiter } from "../_vt2609-antraege-gemeinsam.mjs";

const msg = (e) => String((e && e.message) || e).slice(0, 200);

/** Position fixe de l'onglet Profil dans le tabbar du Mitarbeiter
 *  (App.jsx l.13575 : Plan, Stunden, Chat, Material, Anträge, Profil). */
const MA_TAB_PROFIL = 5;

/** La session Mitarbeiter, avec une seconde chance : « Execution context was
 *  destroyed » pendant que l'app se recharge ne doit pas coûter un verdict. */
async function ecranMa(page, o) {
  let s = { ok: false, grund: "" };
  for (let essai = 0; essai < 2 && !s.ok; essai++) {
    try { s = await sessionMitarbeiter(page, o); }
    catch (e) { s = { ok: false, grund: `ouverture impossible : ${msg(e)}` }; await warten(2500); }
  }
  return s;
}

/** Ce que la coquille rend : le tabbar du Mitarbeiter, sa barre latérale (qui
 *  ne doit PAS exister ici), un éventuel formulaire de connexion. */
const hausLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tabs = [...document.querySelectorAll("nav.tabbar button")];
  return {
    tabbar: tabs.length,
    aktiv: tabs.findIndex((b) => b.classList.contains("on")),
    tabTexte: tabs.map((b) => n(b.innerText)),
    seitenleiste: !!document.querySelector(".side-nav"),
    passwortfeld: !!document.querySelector("input[type=password]"),
    kopfzeile: !!document.querySelector("header.mahead"),
    maName: n((document.querySelector(".ma-name") || {}).innerText || ""),
    profilwahl: !!document.querySelector(".side-wechsel"),
    text: n((document.body || {}).innerText || "").slice(0, 200),
  };
});

/** Attend qu'un sélecteur soit là (ou parti), sans jamais accuser l'app d'un
 *  rendu qui n'avait pas fini. Rend le temps réellement attendu. */
async function warteAufWahl(page, sel, { da = true, sekunden = 15, pas = 400 } = {}) {
  const t0 = Date.now();
  for (;;) {
    let ist = null;
    try { ist = await page.evaluate((s) => !!document.querySelector(s), sel); }
    catch { ist = null; }
    if (ist !== null && !!ist === !!da) return { ok: true, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

export const GESTE = {
  // ============================================================
  //  S21 · mitarbeiter-connexion — « Connexion & langue, écran de départ ».
  //
  //  LA FICHE NOMME DEUX MOITIÉS, ET ON LES JOUE TOUTES LES DEUX.
  //   · la PORTE : le sélecteur de six langues (AuthGate l.738-742), les deux
  //     onglets cosmétiques Mitarbeiter/Disposition, le couple e-mail + mot de
  //     passe, le bouton d'envoi, et la mention légale atteignable AVANT toute
  //     connexion. Elle se lit dans un contexte de navigateur neuf (règle ①
  //     de l'en-tête) et le GESTE qu'on y pose est celui qui ne demande aucun
  //     secret : on change la langue, et on relit que l'écran a changé.
  //   · le ROUTAGE : « pour un Mitarbeiter, l'app route directement vers MA(),
  //     aucun choix de menu » et « ouvre directement sur l'onglet Plan ». Il
  //     se relit sous la session vivante du joueur : tabbar monté, premier
  //     onglet actif, AUCUNE barre latérale, aucun formulaire.
  //
  //  CE QUI N'EST PAS JOUÉ, ET NE PEUT PAS L'ÊTRE : la frappe du mot de passe
  //  et l'appel `supabase.auth`. C'est un interdit du contrat, pas une
  //  faiblesse de la recette (REZEPTE §1.3) — la session vivante du profil en
  //  est la preuve indirecte, et `lu` le dit.
  // ============================================================
  "mitarbeiter-connexion": async (page, o) => {
    const lu = { anmeldung_ohne_passwort: "aucune recette ne tape de mot de passe (REZEPTE §1.3) : la session vivante du profil Chrome du joueur tient lieu de connexion réussie" };

    // ---------- A. la porte d'entrée, dans un contexte neuf ----------
    const navigateur = typeof page.browser === "function" ? page.browser() : null;
    if (!navigateur || typeof navigateur.createBrowserContext !== "function") {
      lu.tor = { erreichbar: false, grund: "le navigateur de ce lauf n'offre pas createBrowserContext" };
    } else {
      let ctx = null, p = null;
      try {
        ctx = await navigateur.createBrowserContext();
        p = await ctx.newPage();
        p.setDefaultNavigationTimeout(90000);
        await p.setViewport({ width: 1280, height: 900 });
        await p.goto(o.base, { waitUntil: "networkidle2" });
        const attente = await warteAufWahl(p, "select.jg-lang", { sekunden: 30 });
        const lire = () => p.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const sel = document.querySelector("select.jg-lang");
          const form = document.querySelector("form.jg-in3") || document.querySelector("form");
          const envoi = form ? form.querySelector("button[type=submit]") : null;
          return {
            sprachen: sel ? [...sel.options].map((x) => x.value) : [],
            sprachNamen: sel ? [...sel.options].map((x) => n(x.text)) : [],
            sprache: sel ? sel.value : null,
            reiter: [...document.querySelectorAll(".jg-tabs .jg-tab")].map((b) => n(b.innerText)),
            email: !!document.querySelector("input[type=email]"),
            passwort: !!document.querySelector("input[type=password]"),
            senden: n((envoi || {}).innerText || ""),
            titel: n((document.querySelector("h1") || {}).innerText || ""),
            begruessung: n((document.querySelector(".jg-in2") || {}).innerText || ""),
            recht: [...document.querySelectorAll("a.jg-recht")].map((a) => a.getAttribute("href")),
          };
        });
        const avant = attente.ok ? await lire() : { sprachen: [], reiter: [], email: false, passwort: false };
        lu.tor = { erreichbar: !!attente.ok, wartete_s: attente.sekunden, ...avant };

        // LE GESTE : choisir une autre langue. C'est le seul acte de cet écran
        // qui ne demande aucun secret, et la fiche le nomme en premier.
        if (attente.ok && avant.sprachen.length) {
          const ziel = ["fr", "en", "tr", "pl", "ro", "de"].find((k) => k !== avant.sprache && avant.sprachen.includes(k));
          const pose = ziel ? await p.evaluate((k) => {
            const sel = document.querySelector("select.jg-lang");
            if (!sel) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
            setter.call(sel, k);
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, ziel) : false;
          // On mesure l'EFFET : la valeur relue dans le sélecteur, et le texte
          // d'accueil qui change de langue. Le tableau des traductions arrive
          // APRÈS le premier rendu (AuthGate l.222-236) : on lui laisse le
          // temps, et son absence se mesure au lieu de faire un rouge.
          let nach = avant, gewirkt = false;
          const fin = Date.now() + 12000;
          while (pose && Date.now() < fin) {
            await warten(600);
            nach = await lire();
            gewirkt = nach.begruessung !== avant.begruessung;
            if (nach.sprache === ziel && gewirkt) break;
          }
          lu.sprachwechsel = { von: avant.sprache, nach_gewollt: ziel, gesetzt: !!pose,
            gelesen: nach.sprache, begruessung_vorher: avant.begruessung,
            begruessung_nachher: nach.begruessung, uebersetzung_da: gewirkt };
        }
      } catch (e) {
        lu.tor = { erreichbar: false, grund: msg(e) };
      } finally {
        try { if (p) await p.close(); } catch { /* la page est déjà partie */ }
        try { if (ctx) await ctx.close(); } catch { /* le contexte est déjà fermé */ }
      }
    }

    // ---------- B. le routage sous la session vivante ----------
    const s = await ecranMa(page, o);
    if (!s.ok) return { statut: "BLOCKED", lu, grund: `la session du joueur ne rend pas l'app du Mitarbeiter : ${s.grund}` };
    lu.routage = await hausLesen(page);

    const tor = lu.tor || {};
    if (!tor.erreichbar) {
      return { statut: "BLOCKED", lu,
        grund: "l'écran de départ n'a pas pu être atteint sans fermer la session — "
          + "une recette ne tape jamais de mot de passe (REZEPTE §1.3), donc « Abmelden » tuerait le profil Chrome du joueur pour tout le reste de la campagne ; "
          + `le contexte de navigateur isolé n'a rien rendu : ${tor.grund || "aucun select.jg-lang en 30 s"}` };
    }
    if (tor.sprachen.length !== 6) {
      return { statut: "FAIL", lu, grund: `la fiche annonce six langues au sélecteur de la porte d'entrée, l'écran en rend ${tor.sprachen.length} (${tor.sprachen.join(", ")})` };
    }
    if (!tor.email || !tor.passwort || !tor.senden) {
      return { statut: "FAIL", lu, grund: `l'écran de départ ne porte pas le couple e-mail + mot de passe avec son bouton d'envoi (email:${tor.email}, passwort:${tor.passwort}, bouton:« ${tor.senden} »)` };
    }
    const sw = lu.sprachwechsel || {};
    if (!sw.gesetzt || sw.gelesen !== sw.nach_gewollt) {
      return { statut: "FAIL", lu, grund: `le sélecteur de langue n'a pas gardé le choix : posé « ${sw.nach_gewollt} », relu « ${sw.gelesen} »` };
    }
    const r = lu.routage;
    if (r.passwortfeld) return { statut: "FAIL", lu, grund: "la session vivante rend malgré tout un formulaire de connexion" };
    if (r.tabbar < 5) return { statut: "FAIL", lu, grund: `l'app du Mitarbeiter ne monte pas son tabbar (${r.tabbar} bouton(s) lus)` };
    if (r.seitenleiste) return { statut: "FAIL", lu, grund: "la fiche dit « aucun choix de menu » pour un Mitarbeiter, et l'écran rend une barre latérale (.side-nav)" };
    if (r.aktiv !== 0) return { statut: "FAIL", lu, grund: `la fiche dit « ouvre directement sur l'onglet Plan » ; l'onglet actif au chargement est le n°${r.aktiv} (« ${r.tabTexte[r.aktiv] || "?"} »)` };
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S22 · mitarbeiter-erstlogin — l'assistant de bienvenue.
  //
  //  IL NE S'OUVRE QUE POUR UNE FICHE NEUVE : `me && !me.setupOk && !nurLesen`
  //  (App.jsx l.13645). Le semis de la campagne pose `setupOk: true` sur chaque
  //  Mitarbeiter (src/modules/einsatzsteuerung/saat.js l.140) et l'assistant
  //  lui-même le pose en partant : une fiche du monde VT2609 ne le rouvre
  //  jamais.
  //
  //  ON REGARDE QUAND MÊME AVANT DE CONCLURE. Si la boîte est là, on la joue
  //  entièrement : étape 1 (langue + anniversaire), étape 2 (contact
  //  d'urgence), « Los geht's! », puis rechargement — « ne réapparaît jamais
  //  une fois setupOk:true » n'est prouvé que par ce rechargement-là.
  //
  //  ON NE TOUCHE PAS AUX VALEURS DÉJÀ POSÉES : les champs de l'assistant
  //  arrivent pré-remplis avec la fiche (App.jsx l.15104-15106) ; les laisser
  //  tels quels fait écrire à `patch()` exactement ce que la fiche portait
  //  déjà, plus `setupOk`. Aucune donnée du monde n'est inventée par la
  //  recette, et l'oracle de la campagne ne bouge pas.
  // ============================================================
  "mitarbeiter-erstlogin": async (page, o) => {
    const s = await ecranMa(page, o);
    const lu = {};
    if (!s.ok) {
      // Un assistant ouvert AU-DESSUS de toute l'app cache le tabbar : c'est
      // précisément le cas qui nous intéresse, on ne conclut pas trop vite.
      lu.session = s.grund;
    }
    const lire = () => page.evaluate(() => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const card = document.querySelector(".fl-card");
      if (!card) return { da: false, modale: document.querySelectorAll(".modal-bg").length };
      const dots = [...card.querySelectorAll(".fl-dot")];
      return {
        da: true,
        schritt: dots.findIndex((d) => d.classList.contains("on")),
        punkte: dots.length,
        sprachknoepfe: card.querySelectorAll(".fl-lang").length,
        felder: card.querySelectorAll("input").length,
        cta: n((card.querySelector(".fl-nav .fl-cta") || {}).innerText || ""),
        spaeter: n((card.querySelector(".fl-skip") || {}).innerText || ""),
        text: n(card.innerText).slice(0, 300),
      };
    });
    const klickCta = () => page.evaluate(() => {
      const b = document.querySelector(".fl-card .fl-nav .fl-cta");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    });

    const avant = await lire();
    lu.assistent = avant;
    if (!avant.da) {
      if (!s.ok) return { statut: "BLOCKED", lu, grund: `ni assistant de bienvenue ni app du Mitarbeiter à l'écran : ${s.grund}` };
      lu.haus = await hausLesen(page);
      return { statut: "BLOCKED", lu,
        grund: "l'assistant de bienvenue n'est pas monté : il ne s'ouvre que pour une fiche dont `setupOk` est absent "
          + "(App.jsx l.13645, `me && !me.setupOk && !nurLesen`), et le semis de la campagne pose setupOk:true sur les quinze fiches "
          + "(src/modules/einsatzsteuerung/saat.js l.140). Aucune porte de l'écran du Mitarbeiter ne remet setupOk à zéro ; "
          + "le seul chemin de l'application est la bascule de démonstration « Neuer Mitarbeiter », réservée au Master/Chefin (App.jsx l.623-625). "
          + "Pour le pupitre : jouable sous le profil Chrome master ou chefin en mode démo, ou sous un compte mitarbeiter dont la fiche vient d'être créée par la Verwaltung." };
    }

    // ÉTAPE 1 → ÉTAPE 2 : la preuve du pas est la pastille de progression qui
    // se déplace, jamais le clic (le bouton, lui, ne dit rien).
    const pas1 = await klickCta();
    await warten(900);
    const milieu = await lire();
    lu.nach_schritt1 = milieu;
    if (!pas1 || !milieu.da || milieu.schritt !== 1) {
      return { statut: "FAIL", lu, grund: `le pas « Weiter » de l'assistant n'a pas mené à l'étape 2 (cliqué: ${pas1}, étape relue: ${milieu.da ? milieu.schritt : "boîte fermée"})` };
    }

    // « Los geht's! » : patch({… , setupOk:true}) puis la boîte se retire.
    const pas2 = await klickCta();
    await warten(1500);
    const zu = await warteAufWahl(page, ".fl-card", { da: false, sekunden: 20 });
    lu.nach_los = { geklickt: pas2, box_zu: zu.ok, wartete_s: zu.sekunden };
    if (!pas2 || !zu.ok) {
      const rest = await lire();
      return { statut: "FAIL", lu: { ...lu, rest }, grund: "« Los geht's! » n'a pas refermé l'assistant : la boîte est toujours à l'écran après 20 s" };
    }

    // LE FAIT SE PROUVE APRÈS RECHARGEMENT : « ne réapparaît jamais une fois
    // setupOk:true ». On attend d'abord que la page ait fini d'écrire.
    lu.schreibungen = await schreibungenAbwarten(page, 60);
    const s2 = await ecranMa(page, o);
    const nach = await lire();
    lu.nach_neuladen = { session: s2.ok, assistent: nach.da };
    if (!s2.ok) return { statut: "FAIL", lu, grund: `après l'assistant, l'app ne se remonte plus : ${s2.grund}` };
    if (nach.da) return { statut: "FAIL", lu, grund: "l'assistant se rouvre après rechargement : `setupOk` n'a pas été écrit par « Los geht's! »" };
    lu.haus = await hausLesen(page);
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S22 · mitarbeiter-sans-fiche — « Kein Mitarbeiter-Datensatz ».
  //
  //  C'EST UN ÉTAT TERMINAL, PAS UN DROIT : un compte `profiles.role =
  //  "mitarbeiter"` dont aucune fiche Stammdaten ne porte l'id (App.jsx
  //  l.1797-1806, `maStartZiel().ziel === "keine_akte"`). L'écran nomme le
  //  fait, montre l'adresse du compte, et n'offre qu'une porte : « Abmelden ».
  //
  //  ON NE CLIQUE JAMAIS CETTE PORTE. Elle est la seule de l'écran, et elle
  //  ferme la session du profil Chrome de la campagne, qu'aucune recette ne
  //  peut rouvrir (REZEPTE §1.3). L'impasse se PROUVE en comptant ce que
  //  l'écran offre, pas en le franchissant.
  // ============================================================
  "mitarbeiter-sans-fiche": async (page, o) => {
    const lu = {};
    try { await page.goto(o.base, { waitUntil: "networkidle2" }); }
    catch (e) { return { statut: "BLOCKED", lu, grund: `la maison ne s'ouvre pas : ${msg(e)}` }; }

    const lire = () => page.evaluate(() => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const txt = n((document.body || {}).innerText || "");
      return {
        tabbar: document.querySelectorAll("nav.tabbar button").length,
        seitenleiste: !!document.querySelector(".side-nav"),
        passwortfeld: !!document.querySelector("input[type=password]"),
        linkknoepfe: [...document.querySelectorAll("button.linkbtn")].map((b) => n(b.innerText)),
        knoepfe: document.querySelectorAll("button").length,
        email: (txt.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [null])[0],
        wortlaut: txt.includes("Kein Mitarbeiter-Datensatz"),
        text: txt.slice(0, 260),
      };
    });

    // L'écran de l'impasse n'a ni tabbar ni barre latérale ; « Profil wird
    // geladen … » non plus, on lui laisse donc le temps de se décider.
    let etat = await lire();
    const fin = Date.now() + 30000;
    while (Date.now() < fin && !etat.tabbar && !etat.linkknoepfe.length && !etat.passwortfeld) {
      await warten(800);
      etat = await lire();
    }
    lu.ecran = etat;

    // L'impasse est là : on la relit en entier, sans y toucher. La phrase
    // allemande n'est PAS exigée pour la reconnaître (elle passe par tt(), et
    // les quinze hommes du monde portent chacun sa langue) ; elle sert
    // seulement à distinguer un vrai défaut d'un écran mal identifié, plus bas.
    const impasse = !etat.tabbar && !etat.seitenleiste && !etat.passwortfeld
      && etat.linkknoepfe.length >= 1 && !!etat.email;
    if (impasse && etat.knoepfe > 1 && !etat.wortlaut) {
      return { statut: "BLOCKED", lu,
        grund: `écran non identifié : ni tabbar ni formulaire, ${etat.knoepfe} boutons et une adresse de compte, mais pas la phrase de l'impasse — on n'accuse pas l'application sur un écran qu'on n'a pas su nommer ; lu : « ${etat.text.slice(0, 120)} »` };
    }
    if (impasse) {
      lu.gelesen = {
        titel_deutsch: etat.wortlaut,
        konto: etat.email,
        einzige_tuer: etat.linkknoepfe[0],
        andere_knoepfe: etat.knoepfe - 1,
        nicht_geklickt: "« Abmelden » n'est jamais cliqué : il fermerait la session du profil Chrome de la campagne, qu'aucune recette ne peut rouvrir (REZEPTE §1.3)",
      };
      if (etat.knoepfe > 1) {
        return { statut: "FAIL", lu, grund: `la fiche dit « aucun autre écran n'est accessible depuis là », et l'impasse porte ${etat.knoepfe} boutons au lieu d'un seul` };
      }
      return { statut: "PASS", lu };
    }

    if (etat.tabbar >= 5) {
      return { statut: "BLOCKED", lu,
        grund: "le compte du joueur EST relié à une fiche Stammdaten : l'app rend son tabbar de Mitarbeiter, jamais l'écran « Kein Mitarbeiter-Datensatz ». "
          + "Cet écran demande un compte `profiles.role = \"mitarbeiter\"` dont `mitarbeiter_id` ne correspond à aucune fiche (App.jsx l.1797, maStartZiel → « keine_akte ») "
          + "et il n'existe aucune porte d'écran, côté Mitarbeiter, pour détacher sa propre fiche. "
          + "Pour le pupitre : jouable sous un compte de test créé par la Verwaltung avec le rôle mitarbeiter et aucune fiche rattachée." };
    }
    return { statut: "BLOCKED", lu,
      grund: `ni tabbar, ni impasse, ni formulaire : l'écran lu est « ${etat.text.slice(0, 120)} » — la coquille n'a pas fini de se décider en 30 s` };
  },

  // ============================================================
  //  S22 · mitarbeiter-hors-ligne — le bandeau de la file d'attente.
  //
  //  CE QUE LA FICHE PROMET, ET CE QUI SE PROUVE ICI.
  //   · « invisible tant que rien n'est en attente » : en ligne, file vide, le
  //     composant rend `null` (OfflineLeiste.jsx l.173). Relu : aucun
  //     `.off-leiste` dans la page.
  //   · hors ligne, l'écran le DIT, et dit aussi que la lecture est du
  //     déjà-chargé (`.off-alt`, « Du siehst zuletzt geladene Daten. »).
  //   · au retour du réseau, le bandeau se retire de lui-même.
  //
  //  LA COUPURE EST ÉMISE, PAS SUBIE — voir la règle ② de l'en-tête. Le
  //  composant n'écoute QUE les événements `offline`/`online` de la fenêtre
  //  (l.130-134) : on les émet, et `lu` porte que le débranchement n'était pas
  //  réel. CE QUI N'EST DONC PAS PROUVÉ ICI, et qui est écrit dans `lu` :
  //  le garage d'une écriture (`ausstandMerken`), son rejeu automatique au
  //  retour (`ausstandSenden`, 10 s), le refus définitif qui attend un OK
  //  (401/403), et la file garée au nom d'un autre compte (S86). Les trois
  //  demandent une vraie coupure et un vrai refus du serveur : le pupitre les
  //  joue à la main, ou dans un lauf qui déclare ses erreurs de console.
  //
  //  DEUX CAS QUE LA MESURE NE CONFOND PLUS AVEC UN VERDICT.
  //   · LE BANDEAU ÉTAIT DÉJÀ LÀ AVANT LE GESTE. Une écriture garée par une
  //     recette précédente du même lauf, ou la file d'un autre compte du même
  //     appareil, le monte sans qu'on ait rien demandé. Cela retire UN critère,
  //     celui de la disparition au retour du réseau — pas le verdict. On exige
  //     toujours qu'il soit là APRÈS l'événement, et qu'il porte `.off-alt`,
  //     rendu sous le seul `!online` (OfflineLeiste.jsx l.243) : c'est ce qui
  //     sépare l'avant de l'après même sur une barre déjà montée.
  //   · LA SONDE EST TOMBÉE. Si l'émission de l'événement ou la relecture jette
  //     (contexte détruit, page gelée, protocolTimeout), la fenêtre n'a jamais
  //     dit « offline » : le verdict est BLOCKED avec l'erreur, jamais un rouge
  //     au nom d'OfflineLeiste.
  // ============================================================
  "mitarbeiter-hors-ligne": async (page, o) => {
    const s = await ecranMa(page, o);
    if (!s.ok) return { statut: "BLOCKED", lu: null, grund: `l'app du Mitarbeiter ne s'ouvre pas : ${s.grund}` };
    const lu = { echte_trennung: false,
      wie: "événement « offline » de la fenêtre émis dans la page — le seul déclencheur du composant (OfflineLeiste.jsx l.130-134). Un vrai page.setOfflineMode remplirait la console d'erreurs réseau qu'aucune déclaration du lauf BE n'attend, et rougirait la sonde entière (schirm.mjs l.1181)." };

    const bandeau = () => page.evaluate(() => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const l = document.querySelector(".off-leiste");
      if (!l) return { da: false };
      const t = n(l.innerText);
      return {
        da: true,
        text: t.slice(0, 260),
        punkt: !!l.querySelector(".off-punkt"),
        zuletzt_geladen: !!l.querySelector(".off-alt"),
        wartend: !!l.querySelector(".off-wartend"),
        fremd: l.querySelectorAll(".off-fremd").length,
        knopf: !!l.querySelector("button.off-btn"),
        zahlen: (t.match(/\d+/g) || []).map(Number),
      };
    });

    lu.vorher = await bandeau();
    lu.vorher_online = await page.evaluate(() => navigator.onLine !== false);

    const emettre = (art) => page.evaluate((a) => {
      window.dispatchEvent(new Event(a));
      return true;
    }, art);

    let aus = { da: false };
    try {
      await emettre("offline");
      const da = await warteAufWahl(page, ".off-leiste", { sekunden: 12 });
      aus = await bandeau();
      lu.offline = { ...aus, wartete_s: da.sekunden };
    } catch (e) {
      lu.offline = { fehler: msg(e) };
    } finally {
      // Le retour du réseau se dit toujours, même si la lecture a échoué : la
      // page ne reste jamais persuadée d'être dans un tunnel.
      try { await emettre("online"); } catch { /* la page répondra au prochain geste */ }
    }

    const weg = await warteAufWahl(page, ".off-leiste", { da: false, sekunden: 20 });
    lu.online_wieder = { bandeau_weg: weg.ok, wartete_s: weg.sekunden };
    if (!weg.ok) lu.online_wieder.bleibt = await bandeau();

    lu.nicht_geprueft = [
      "le garage d'une écriture hors ligne (storage.js ausstandMerken) et son rejeu automatique au retour (ausstandSenden, 10 s)",
      "le refus DÉFINITIF (401/403) qui attend un OK explicite au bandeau (ausstandBestaetigen)",
      "la file garée au nom d'un AUTRE compte sur le même appareil (S86, .off-fremd)",
      "le refus franc d'un fichier binaire hors ligne (n°416)",
    ];

    // La sonde avant l'application : si l'événement n'a pas pu être émis, ou si
    // la relecture est tombée (contexte détruit par un rechargement, page gelée,
    // protocolTimeout), la fenêtre n'a JAMAIS dit « offline ». Accuser
    // OfflineLeiste de n'avoir pas monté son bandeau enverrait le pupitre lire
    // le mauvais fichier. Ce test passe avant TOUS les verdicts tirés de `aus`,
    // y compris ceux de la branche « bandeau déjà monté ».
    if (lu.offline && lu.offline.fehler) {
      return { statut: "BLOCKED", lu, grund: `le geste hors ligne n'a pas pu être joué — l'événement « offline » ou sa relecture a échoué, la fenêtre n'a donc jamais changé d'état et rien de l'application n'est en cause : ${lu.offline.fehler}` };
    }

    if (lu.vorher.da) {
      // Le bandeau était déjà là AVANT le geste : quelque chose attendait dans
      // la file de ce compte (ou celle d'un autre compte du même appareil).
      // SEUL le critère de DISPARITION tombe — le bandeau a une autre raison
      // d'être là que la coupure, et son maintien au retour du réseau ne prouve
      // rien. Les deux autres restent entiers : il doit toujours être là après
      // l'événement, et il doit porter `.off-alt`, qui n'est rendu que sous
      // `!online` (OfflineLeiste.jsx l.243) et distingue donc bien l'avant de
      // l'après même quand la barre était déjà montée.
      lu.bemerkung = "le bandeau était déjà monté avant le geste (la file portait quelque chose) : "
        + "sa disparition au retour du réseau n'est pas un critère ici ; sa présence après l'événement "
        + "et la phrase de lecture .off-alt, elles, ont été mesurées";
      if (!aus.da) {
        return { statut: "FAIL", lu, grund: "le bandeau de la file était monté AVANT le geste et a disparu quand la fenêtre a dit « offline » : hors ligne, OfflineLeiste.jsx l.173 lui interdit de se retirer" };
      }
      if (!aus.zuletzt_geladen) {
        return { statut: "FAIL", lu, grund: "le bandeau n'a pas pris la phrase du S85 (« Du siehst zuletzt geladene Daten. », classe .off-alt) quand la fenêtre a dit « offline » : l'écran promet l'écriture et se tait sur la lecture" };
      }
      return { statut: "PASS", lu };
    }
    if (!aus.da) {
      return { statut: "FAIL", lu, grund: "la fenêtre a dit « offline » et le bandeau de la file n'est pas apparu en 12 s (OfflineLeiste.jsx l.173 : hors ligne, il doit se montrer même sans rien en attente)" };
    }
    if (!aus.zuletzt_geladen) {
      return { statut: "FAIL", lu, grund: "le bandeau hors ligne ne porte pas la phrase du S85 (« Du siehst zuletzt geladene Daten. », classe .off-alt) : l'écran promet l'écriture et se tait sur la lecture" };
    }
    if (!weg.ok && !(lu.online_wieder.bleibt && lu.online_wieder.bleibt.zahlen.length)) {
      return { statut: "FAIL", lu, grund: "le réseau est revenu et le bandeau reste, sans annoncer la moindre écriture en attente" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S22 · mitarbeiter-neue-version — le bandeau de mise à jour.
  //
  //  CE BANDEAU N'EXISTE PLUS, ET CE N'EST PAS UNE PANNE. Le document
  //  d'Abbildung date du 05.09.2026 ; le 06.09, sur deux mots de Wilfrid
  //  (« l'application doit pouvoir s'actualiser sans demander l'avis d'un
  //  utilisateur »), le composant NeueVersionBanner a été retiré et la
  //  nouvelle version se prend toute seule : `self.skipWaiting()` +
  //  `self.clients.claim()` dans public/sw.js, et main.jsx (l.127-136)
  //  interroge le service worker au chargement, toutes les 60 s et à chaque
  //  retour au premier plan. Un banc du dépôt exige même que le fichier reste
  //  ABSENT (src/__tests__/vt10f/g8/vt10f-client-update-und-kein-jetzt-
  //  senden.test.js l.49).
  //
  //  LE GESTE EST DONC INJOUABLE, et le verdict honnête est BLOCKED : l'écran
  //  n'offre pas ce geste. On relit quand même ce qui a pris sa place, pour
  //  que le motif ne soit pas une affirmation mais une mesure : le service
  //  worker en place, et l'absence de tout bandeau de version dans la page.
  //  Le registre des fonctions (src/modules/pwa/neue-version.js) survit, lui,
  //  pour le repli des morceaux périmés : la SEULE phrase « Neue Version … »
  //  qui reste en vie est celle de FaulerBildschirm.jsx l.72, et elle ne parle
  //  pas d'une mise à jour proposée mais d'un morceau que le navigateur ne
  //  sait plus charger.
  // ============================================================
  "mitarbeiter-neue-version": async (page, o) => {
    const s = await ecranMa(page, o);
    const lu = { session: s.ok ? "app du Mitarbeiter montée" : s.grund };
    let etat = null;
    try {
      etat = await page.evaluate(async () => {
        const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
        const txt = n((document.body || {}).innerText || "");
        const worte = ["Neue Version", "Jetzt aktualisieren", "Update", "Neu laden"].filter((w) => txt.includes(w));
        let sw = null;
        try {
          if (navigator.serviceWorker) {
            const reg = await navigator.serviceWorker.getRegistration();
            sw = {
              kontrolliert: !!navigator.serviceWorker.controller,
              registriert: !!reg,
              aktiv: !!(reg && reg.active),
              wartend: !!(reg && reg.waiting),
              installiert: !!(reg && reg.installing),
            };
          } else sw = { vorhanden: false };
        } catch (e) { sw = { fehler: String((e && e.message) || e).slice(0, 120) }; }
        return {
          bandwoerter: worte,
          versionsknoten: document.querySelectorAll("[class*='version'], [class*='update'], [class*='neueversion']").length,
          serviceworker: sw,
          hakenImFenster: ["__josanNeueVersion", "__josanUpdate"].filter((k) => k in window),
        };
      });
    } catch (e) {
      etat = { fehler: msg(e) };
    }
    lu.gelesen = etat;
    if (etat && Array.isArray(etat.bandwoerter) && etat.bandwoerter.length) {
      // Si un bandeau de version reparaissait un jour, ce serait un fait : on
      // le rend au pupitre au lieu de le taire sous un BLOCKED de principe.
      lu.ueberraschung = etat.bandwoerter;
    }
    return { statut: "BLOCKED", lu,
      grund: "aucun bandeau de mise à jour n'existe dans l'application : le composant NeueVersionBanner a été retiré le 06.09.2026 "
        + "(« l'application doit pouvoir s'actualiser sans demander l'avis d'un utilisateur »), la nouvelle version est prise sans geste "
        + "(public/sw.js skipWaiting + clients.claim, main.jsx l.127-136 : interrogation au chargement, toutes les 60 s et au retour au premier plan), "
        + "et un banc du dépôt exige que le fichier reste absent (src/__tests__/vt10f/g8/vt10f-client-update-und-kein-jetzt-senden.test.js l.49). "
        + "La fiche du document (05.09.2026) décrit donc un écran d'avant cette décision ; il n'y a pas de geste à jouer, et rien à corriger dans l'application." };
  },
};
