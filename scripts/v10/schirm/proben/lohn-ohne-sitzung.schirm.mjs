// ============================================================
//  SCHIRM · L'ARGENT DU LOHN NE S'OUVRE PAS SANS SESSION — À L'ÉCRAN
//  ET AU RÉSEAU.
//
//  ORIGINE : R01, rubrique A1 (« LES DROITS DU LIEU »), qui pose la
//  règle en toutes lettres : « une écriture lohn refusée par l'écran
//  mais acceptée par la base est un défaut de sécurité ». La branche
//  ANONYME de cette rubrique est la seule qui se joue sans session, et
//  c'est aussi la plus grave : elle ne demande à l'attaquant ni compte,
//  ni mot de passe, ni rôle. Elle est donc jouée ici, et rejouable.
//
//  CE QUE LA SONDE PROUVE, DES DEUX CÔTÉS DE LA MÊME PORTE :
//    · L'ÉCRAN — un lien profond vers le Lohn, sans session, rend le
//      formulaire de connexion et rien d'autre : aucun montant, aucun
//      nom, aucun écran de paie.
//    · LE RÉSEAU — la table `app_state`, où vivent les NEUF clés de
//      l'argent du Revier, refuse à `anon` la lecture, la modification
//      et la suppression. L'adresse et la clé publiable sont RELEVÉES
//      DANS LE BUNDLE SERVI, jamais écrites ici : la sonde interroge
//      ainsi le projet auquel la page parle vraiment, et non celui
//      qu'un repli codé en dur désignait le jour où on l'a écrite.
//
//  CE QUE LA SONDE N'ESSAIE PAS, ET POURQUOI. Pas d'INSERT. Le cadre
//  interdit à une sonde de SEMER (en-tête de schirm.mjs) : si un jour
//  le GRANT s'ouvrait, un INSERT rejoué à chaque ronde déposerait
//  lui-même la ligne qu'il dénonce. La tentative d'INSERT appartient
//  donc à la campagne, jouée une fois par le worker et consignée au
//  registre avec sa réponse. Le PATCH et le DELETE, eux, portent un
//  filtre qui ne peut désigner AUCUNE ligne réelle
//  (`p-sonde:existiert-nicht`) : même autorisés, ils toucheraient zéro
//  ligne. Le verbe est éprouvé, l'argent des 69 n'est jamais approché.
//
//  Aucun identifiant n'entre ici : la sonde est anonyme, c'est le sujet.
//
//  02/03.09.2026 — POURQUOI CETTE SONDE COMPTE PLUS QU'HIER. La serrure
//  de la paie a BOUGÉ le 02.09 : la migration 20260902190000 (Q23) fait
//  entrer l'Einsatzleitung dans `lohn.select` et sort l'écriture dans sa
//  propre permission (`lohn.write`), pendant que 20260902180000 ouvre le
//  droit d'écrire `state:verwaltung`. Toucher à un prédicat de lecture,
//  c'est risquer d'élargir la porte d'un cran de trop ; ce que cette
//  sonde tient — `anon` ne lit RIEN, n'écrit RIEN — est justement ce
//  qu'un élargissement raterait. Elle est jouée après chaque migration.
//
//  03.09.2026, MATIN — LA SERRURE A BOUGÉ UNE SECONDE FOIS, ET C'EST LE
//  MÊME PRÉDICAT. Quatre migrations sont tombées ce matin (le dépôt en
//  compte 57, la garde des migrations le dit) et l'une d'elles touche
//  exactement ce que cette sonde surveille : `20260903091000` (Q15) fait
//  un `create or replace` sur `app_state_lesbar` — LE prédicat que la
//  policy `app_state_lesen` consulte — et lui ajoute une branche EN TÊTE :
//    `when p_key = 'state:lohnsaetze' then authorize('lohnsatz.select')`
//  Q23 (02.09) avait donné `lohn.select` à l'Einsatzleitung pour le SUIVI
//  et lui avait ouvert les BARÈMES par la même porte (le LIKE
//  `state:lohn%` d'`app_state_ist_lohn` attrape `state:lohnsaetze`) ; Q15
//  referme ce second étage sur trois rôles — administrator,
//  geschaeftsfuehrung, lohn. C'est un RÉTRÉCISSEMENT pour un rôle
//  authentifié, donc rien qu'un anonyme puisse gagner. Mais le geste,
//  lui, est le plus risqué qui soit : réécrire un prédicat de lecture.
//  Une branche mal ordonnée, un `else true` déplacé, et la porte s'ouvre
//  d'un cran de trop. Ce que cette sonde tient — `anon` ne lit RIEN sur
//  les NEUF clés, `state:lohnsaetze` comprise — est justement la preuve
//  qu'un tel accident raterait. Elle est jouée après chaque migration ;
//  celle-ci en méritait deux.
// ============================================================

/** Les NEUF clés où vit l'argent du Revier R01 (territoire du dossier :
 *  state:lohn, state:lohnabschluss, app:stammdaten, state:buero).
 *
 *  02/03.09 — LA NEUVIÈME MANQUAIT DEPUIS LE 28.08, ET C'ÉTAIT CELLE DES
 *  TAUX. Le n°370 (migration 20260828070000) a sorti `loehne`,
 *  `zuschlaege` et `funktionsZusaetze` d'`app:stammdaten` pour
 *  `state:lohnsaetze` — « du bon côté de la serrure de la paie »
 *  (src/lib/backup.js, l. 89 ; src/lib/lohnsaetze.js : LOHNSAETZE_KEY).
 *  La liste ci-dessous, écrite avant ce déménagement, interrogeait donc
 *  la maison VIDÉE et jamais celle où les taux horaires vivent
 *  maintenant : un GRANT ouvert sur `state:lohnsaetze` serait passé sous
 *  la sonde sans une ligne rouge. La migration Q23 du 02.09 le redit en
 *  toutes lettres : c'est une clé de paie. Elle entre ici.
 *
 *  03.09, MATIN — ET ELLE Y RESTE, MAIS ELLE N'EST PLUS LA MÊME CLÉ.
 *  Q15 (migration 20260903091000) lui donne sa PROPRE permission,
 *  `lohnsatz.select`, distincte de `lohn.select` : elle n'est plus une
 *  clé de paie parmi d'autres, c'est l'étage des BARÈMES, tenu aux trois
 *  seuls métiers de la paie. Pour un ANONYME cela ne change rien — il
 *  n'a ni l'une ni l'autre — et c'est précisément pourquoi la liste ne
 *  bouge pas : une permission neuve ne se lit pas dans un statut HTTP.
 *  Ce que la sonde garde ici, c'est que le découpage en deux étages n'a
 *  ouvert AUCUNE des deux portes à qui n'a pas de session. */
const CLES_DE_L_ARGENT = [
  "state:lohn", "state:lohnabschluss", "state:lohnkonfig", "state:lohnklaerung",
  "state:buero", "state:buerokonfig", "state:bueroabschluss", "app:stammdaten",
  "state:lohnsaetze",
];

/** Un appel réseau qui ne revient JAMAIS ne rend pas un verdict : il tient
 *  la sonde jusqu'au plafond du couloir. Chaque requête porte donc sa
 *  borne, et un dépassement devient un fait nommé, pas un silence. */
const PLAFOND_REQUETE_MS = 15000;

/** Un refus est un refus : 401 ou 403. Une lecture qui aboutit (200) est
 *  le défaut ; un 404 dirait que la table a changé de nom, et ce n'est
 *  pas une preuve de sécurité — on le distingue donc. */
const REFUSE = (statut) => statut === 401 || statut === 403;

export const probe = {
  nom: "lohn-ohne-sitzung",
  braucht: "oeffentlich",
  origine: "R01 · A1 (les droits du lieu), branche anonyme · n°365",
  // n°365 — CETTE SONDE PROVOQUE SES PROPRES LIGNES ROUGES, et c'est sa
  // preuve : le navigateur inscrit « Failed to load resource… 401 » une
  // fois par refus. ONZE exactement : neuf lectures, un PATCH, un DELETE.
  // Le plafond est ce compte, pas un de plus — la douzieme ligne, celle
  // qui dirait qu'autre chose s'est cassé, doit rougir.
  // 02/03.09 : DIX hier, ONZE aujourd'hui — `state:lohnsaetze` a rejoint
  // les clés de l'argent (voir CLES_DE_L_ARGENT). Le plafond suit le
  // compte des clés, il ne le précède jamais.
  konsoleErwartet: {
    muster: [/Failed to load resource.*status of 40[13]/],
    warum: "la sonde MESURE un refus : chaque 401 de app_state est une assertion verte, pas un incident",
    hoechstens: CLES_DE_L_ARGENT.length + 2,
  },
  joue: async (page, o) => {
    // ============================================================
    //  K-0094 (29.08) — CETTE SONDE MOURAIT AVANT D'AVOIR RIEN PROUVE,
    //  et elle mourait sur sa PREMIERE ligne.
    //
    //  Elle naviguait vers /lohn en s'en remettant au plafond par defaut
    //  de Puppeteer (30 s), puis attendait 1500 ms FIXES. Deux fois la
    //  meme erreur, celle que la sonde jumelle a payee au n°K-0093 :
    //  `domcontentloaded` ne dit rien du montage d'une SPA, et aucun
    //  delai fixe ne couvre l'ecart reel.
    //
    //  MESURE EN PRODUCTION (docs/AUTOPILOT/V10/) :
    //    · sans bridage, `domcontentloaded` met de 1,1 s a 4,7 s
    //      (K0094-QUAND-LA-NAVIGATION-DEPASSE.json, 8 manches) ;
    //    · sous charge (cpu x20 + reseau bride), il met 46 a 50 s, et le
    //      formulaire se rend a 57-59 s (K0094-QUAND-L-ECRAN-ARRIVE.json,
    //      3 manches sur 3) : L'ECRAN ARRIVE TOUJOURS, la sonde partait
    //      trop tot ;
    //    · l'ancien code, joue tel quel sous cette charge, rend 3 fois
    //      sur 3 « exception: TimeoutError: Navigation timeout of 30000 ms
    //      exceeded » — le fehl de K-0094 mot pour mot — avec 0 assertion
    //      sur 15 jouee (K0094-BANC-AVANT.json).
    //
    //  UN PLAFOND DE NAVIGATION N'EST PAS UN VERDICT. Que le HTML tarde
    //  n'est pas un fait de securite : le fait de securite est CE QUE
    //  L'ECRAN PORTE. Le depassement se MESURE donc et la sonde continue ;
    //  seule une vraie panne de reseau (qui n'est pas un depassement de
    //  delai) reste une panne et remonte.
    //
    //  ET LA SONDE NE SE CONTENTE PAS D'ATTENDRE : ELLE VEILLE. Attendre
    //  le formulaire sans regarder l'intervalle aurait AFFAIBLI la preuve
    //  — un ecran de paie qui s'afficherait une seconde avant d'etre
    //  renvoye vers la connexion passerait desormais inapercu, alors que
    //  l'ancienne lecture a instant fixe pouvait le surprendre. La veille
    //  ci-dessous est donc armee A LA CREATION DU DOCUMENT, avant le
    //  premier rendu, et retient le PIRE de tout l'intervalle. La sonde
    //  prouve maintenant le refus sur toute la duree, non plus a un seul
    //  instant : elle est plus patiente ET plus severe qu'avant.
    // ============================================================
    const PLAFOND_NAVIGATION_MS = 60000;
    // ============================================================
    //  K-0990 (02.09), REPORTE ICI LE 02/03.09 — CE PLAFOND ETAIT TARE
    //  SUR UNE MESURE PERIMEE, ET C'EST LE MEME ECRAN QUE LA SONDE
    //  JUMELLE.
    //
    //  Il valait 90 s, tares sur les 57-59 s de K-0094
    //  (K0094-QUAND-L-ECRAN-ARRIVE.json, bridage d'aout). Le 02.09,
    //  `anmeldung-formular` a re-mesure LE MEME formulaire sous un
    //  bridage plus dur (cpu x20, reseau 200 kb/s a 400 ms) :
    //  K0990-QUAND-L-ECRAN-ARRIVE.json rend 68 a 108 s de navigation et
    //  jusqu'a 54,6 s de rendu APRES elle — 123 s de bout en bout a la
    //  manche 2, 167 s a la manche 3. Avec 90 s comptees apres la reprise
    //  de la main, cette sonde-ci aurait rougi sur « le formulaire ne
    //  s'est JAMAIS rendu » alors que L'ECRAN EST ARRIVE 6 FOIS SUR 6.
    //  Un instrument qui part trop tot accuse le produit a sa place.
    //
    //  Le plafond couvre donc le pire MESURE, jamais le pire imagine :
    //  150 s apres la navigation, soit 210 s de patience totale — la
    //  meme borne que la sonde jumelle, parce que c'est le meme ecran.
    //  Il reste tres en dessous des 20 min du couloir.
    // ============================================================
    const PLAFOND_RENDU_MS = 150000;

    // 02/03.09 — LA VEILLE TOURNAIT SANS BORNE ET SANS VOIX. Son
    // `setInterval` n'etait jamais arrete : il continuait d'echantillonner
    // le DOM pendant les onze appels reseau, et une erreur dans son corps
    // serait remontee en ligne de console anonyme (n°380 : une sonde rouge
    // doit toujours pouvoir dire pourquoi). Elle porte maintenant son
    // arret, un compte maximal, et retient son propre incident.
    const VEILLE_PAS_MS = 150;
    const VEILLE_ECHANTILLONS_MAX = Math.ceil((PLAFOND_NAVIGATION_MS + PLAFOND_RENDU_MS) / VEILLE_PAS_MS) + 100;
    await page.evaluateOnNewDocument((pasMs, maxEchantillons) => {
      const v = { montantsMax: 0, motsDeLaPaieVus: false, echantillons: 0, borneAtteinte: false, fehler: null };
      window.__veilleOhneSitzung = v;
      const id = setInterval(() => {
        try {
          if (v.echantillons >= maxEchantillons) { v.borneAtteinte = true; clearInterval(id); return; }
          const t = document.body ? (document.body.innerText || "") : "";
          v.echantillons++;
          const n = (t.match(/\d+[.,]\d{2}\s*€/g) || []).length;
          if (n > v.montantsMax) v.montantsMax = n;
          if (/Lohn-Monat|Stundenzettel|Monatsabschluss|Grundlohn|Funktionszusatz|Auszahlung/i.test(t)) {
            v.motsDeLaPaieVus = true;
          }
        } catch (e) {
          // Jamais avalee : la veille garde son incident et la sonde le lit.
          v.fehler = String(e).slice(0, 160);
          clearInterval(id);
        }
      }, pasMs);
      window.__veilleOhneSitzungStop = () => clearInterval(id);
    }, VEILLE_PAS_MS, VEILLE_ECHANTILLONS_MAX);

    const t0 = Date.now();
    let navigationMs = null, plafondFranchiMs = null;
    try {
      await page.goto(o.base + "/lohn", { waitUntil: "domcontentloaded", timeout: PLAFOND_NAVIGATION_MS });
      navigationMs = Date.now() - t0;
    } catch (e) {
      if (!/Navigation timeout/i.test(String(e))) throw e;   // une panne reste une panne
      plafondFranchiMs = Date.now() - t0;
    }
    o.mesure("navigation_ms", navigationMs);
    o.mesure("navigation_plafond_franchi_ms", plafondFranchiMs);

    const t1 = Date.now();
    let renduMs = null;
    try {
      await page.waitForFunction(() =>
        document.querySelectorAll("input[type=password]").length === 1
        && document.querySelectorAll("input[type=email]").length === 1,
        { timeout: PLAFOND_RENDU_MS, polling: 100 });
      renduMs = Date.now() - t1;
    } catch (e) {
      // 02/03.09 : le motif du depassement etait AVALE par un `catch` nu —
      // une attente qui meurt d'autre chose qu'un timeout (page fermee,
      // contexte detruit) rendait le meme verdict qu'un ecran lent.
      const dernier = await page.evaluate(() => (document.body ? (document.body.innerText || "") : "(aucun corps)")
        .replace(/\s+/g, " ").slice(0, 120));
      o.mesure("rendu_echoue_motif", String(e).slice(0, 160));
      o.ok(false, `le formulaire de connexion ne s'est JAMAIS rendu en ${PLAFOND_RENDU_MS / 1000} s`
        + ` — dernier ecran lu : « ${dernier} » (motif: ${String(e).slice(0, 100)}).`
        + " Ce n'est pas une lenteur, c'est un ecran qui ne vient pas.");
    }
    o.mesure("rendu_du_formulaire_ms", renduMs);

    // 02/03.09 — ET LA SONDE NE S'ARRETE PAS LA. K-0990 (second tour) a
    // paye ce defaut sur la sonde jumelle : un ecran lent y coupait la
    // preuve de securite, qui n'avait rien a voir avec la lenteur. Ici la
    // preuve du RESEAU (neuf refus, un PATCH, un DELETE) ne depend pas du
    // rendu ; elle se joue donc quoi qu'il arrive, plus bas. Les lectures
    // du DOM ci-dessous sont, elles, rendues insensibles a un corps absent.
    const ecran = await page.evaluate(() => {
      const t = document.body ? (document.body.innerText || "") : "";
      return {
        chemin: location.pathname,
        pws: document.querySelectorAll("input[type=password]").length,
        mails: document.querySelectorAll("input[type=email]").length,
        // Un écran de paie se reconnaît à ses mots ET à ses montants.
        motsDeLaPaie: /Lohn-Monat|Stundenzettel|Monatsabschluss|Grundlohn|Funktionszusatz|Auszahlung/i.test(t),
        montants: (t.match(/\d+[.,]\d{2}\s*€/g) || []).length,
        signes: t.length,
      };
    });
    o.mesure("chemin_servi", ecran.chemin);
    o.mesure("montants_a_l_ecran", ecran.montants);
    o.ok(ecran.chemin === "/lohn", `le lien profond est bien servi (lu: ${ecran.chemin})`);
    o.ok(ecran.pws === 1 && ecran.mails === 1,
      "sans session, le lien profond rend le formulaire de connexion");
    o.ok(ecran.motsDeLaPaie === false,
      "aucun mot d'un écran de paie ne franchit la porte de connexion");
    o.ok(ecran.montants === 0,
      `aucun montant en euros n'est affiché sans session (lu: ${ecran.montants})`);

    // La veille (K-0094) : le refus tenu sur TOUT l'intervalle, jamais
    // seulement a l'instant de la lecture.
    // La veille est LUE puis ARRETEE — toujours, meme si la lecture tourne
    // mal : rien ne doit continuer d'echantillonner le DOM pendant les onze
    // appels reseau qui suivent (02/03.09).
    let veille = null;
    try {
      veille = await page.evaluate(() => window.__veilleOhneSitzung || null);
    } finally {
      try { await page.evaluate(() => { if (window.__veilleOhneSitzungStop) window.__veilleOhneSitzungStop(); }); }
      catch (e) { o.mesure("veille_arret_motif", String(e).slice(0, 160)); }
    }
    o.mesure("veille_echantillons", veille ? veille.echantillons : null);
    o.mesure("veille_borne_atteinte", veille ? veille.borneAtteinte : null);
    o.mesure("veille_fehler", veille ? veille.fehler : null);
    o.ok(!veille || !veille.fehler,
      `la veille a tenu jusqu'au bout sans incident (lu: ${veille && veille.fehler ? veille.fehler : "aucun"})`);
    o.mesure("veille_montants_max", veille ? veille.montantsMax : null);
    o.ok(!!veille && veille.echantillons > 0,
      `l'ecran a bien ete veille en continu depuis sa creation (echantillons: ${veille ? veille.echantillons : "aucun"})`);
    o.ok(!!veille && veille.montantsMax === 0 && veille.motsDeLaPaieVus === false,
      "a AUCUN instant de la montee de l'ecran un montant ou un mot de la paie n'a paru"
      + ` (montants max vus: ${veille ? veille.montantsMax : "?"},`
      + ` mots de la paie: ${veille ? (veille.motsDeLaPaieVus ? "VUS" : "jamais") : "?"})`);

    // ---------- LE RÉSEAU ----------
    // L'adresse du projet et la clé publiable, relevées dans le bundle
    // que le navigateur vient d'exécuter.
    // 02/03.09 — LE RELEVE DU BUNDLE POUVAIT MOURIR SANS RIEN DIRE. Un
    // `fetch` du bundle qui echoue (ou qui ne revient jamais) levait dans
    // la page et emportait TOUTE la preuve du reseau avec lui, sous un
    // « exception: … » anonyme. Il rend maintenant son motif, et il porte
    // sa borne.
    const acces = await page.evaluate(async (plafondMs) => {
      const borne = () => (typeof AbortSignal !== "undefined" && AbortSignal.timeout
        ? { signal: AbortSignal.timeout(plafondMs) } : {});
      try {
        // 10.09.2026 · UN SEUL BUILD, DEUX MONDES. L'adresse ne vit plus dans
        // index-*.js mais dans le chunk supabase-*.js (modulepreload), et le
        // bundle porte les DEUX mondes. On lit tous les chunks servis et on
        // garde le monde auquel la page parle VRAIMENT (ressources supabase.co
        // déjà chargées par le navigateur), avec la clé cuite à côté de lui.
        const quellen = [...new Set([...document.querySelectorAll("script[src]")].map((s) => s.src)
          .filter((u) => /\/assets\/.*\.js$/.test(u))
          .concat([...document.querySelectorAll("link[rel=modulepreload][href]")].map((l) => l.href)))];
        const src = quellen.find((u) => /\/assets\/index-.*\.js$/.test(u));
        if (!src) return { motif: "aucun script /assets/index-*.js dans la page servie" };
        const js = (await Promise.all(quellen.map(async (u) => {
          try { return await (await fetch(u, borne())).text(); } catch { return ""; }
        }))).join("\n");
        const urls = [...new Set(js.match(/https:\/\/[a-z0-9]+\.supabase\.co/g) || [])];
        // Le monde choisi est écrit sur la page (`window.__JOSAN_WELT__`, supabase.js) ;
        // à défaut, la ressource supabase.co déjà chargée ; à défaut, la première adresse.
        const marker = (window.__JOSAN_WELT__ && window.__JOSAN_WELT__.projekt) || null;
        const gesprochen = (performance.getEntriesByType("resource").map((e) => e.name)
          .find((n) => /^https:\/\/[a-z0-9]+\.supabase\.co\//.test(n)) || "").match(/https:\/\/[a-z0-9]+\.supabase\.co/);
        const url = (marker && urls.includes(marker) ? marker
          : gesprochen && urls.includes(gesprochen[0]) ? gesprochen[0] : urls[0]) || null;
        const paar = url ? js.match(new RegExp(url.replace(/[./]/g, "\\$&") + "[^}]{0,160}?(sb_publishable_[A-Za-z0-9_-]+)")) : null;
        const cle = (paar && paar[1]) || (js.match(/sb_publishable_[A-Za-z0-9_-]+/) || [])[0] || null;
        return { url, cle, bundle: src.split("/").pop(), motif: url && cle ? null : "bundle lu, adresse ou cle introuvable dedans" };
      } catch (e) {
        return { motif: String(e).slice(0, 160) };
      }
    }, PLAFOND_REQUETE_MS);
    o.mesure("bundle", acces ? acces.bundle : null);
    o.mesure("projet", acces ? acces.url : null);
    o.mesure("bundle_motif", acces ? acces.motif : null);
    o.ok(!!(acces && acces.url && acces.cle),
      "l'adresse du projet et la clé publiable sont lues dans le bundle servi"
      + (acces && acces.motif ? ` (motif: ${acces.motif})` : ""));
    if (!acces || !acces.url || !acces.cle) return;

    const reponses = await page.evaluate(async (url, cle, cles, plafondMs) => {
      const h = { apikey: cle, Authorization: "Bearer " + cle, "Content-Type": "application/json" };
      const borne = () => (typeof AbortSignal !== "undefined" && AbortSignal.timeout
        ? { signal: AbortSignal.timeout(plafondMs) } : {});
      // Un appel qui tombe ne fait pas taire les suivants : chacun rend son
      // statut ou son motif, et un statut absent n'est PAS un refus (02/03.09).
      const appeler = async (u, opt) => {
        try { return { statut: (await fetch(u, { ...opt, ...borne() })).status, fehler: null }; }
        catch (e) { return { statut: null, fehler: String(e).slice(0, 120) }; }
      };
      const out = { lectures: [], patch: null, patchFehler: null, suppression: null, suppressionFehler: null };
      for (const k of cles) {
        const r = await appeler(`${url}/rest/v1/app_state?select=value&key=eq.${encodeURIComponent(k)}`, { headers: h });
        out.lectures.push({ cle: k, statut: r.statut, fehler: r.fehler });
      }
      const p = await appeler(`${url}/rest/v1/app_state?key=eq.p-sonde:existiert-nicht`,
        { method: "PATCH", headers: h, body: JSON.stringify({ value: { sonde: "R01" } }) });
      out.patch = p.statut; out.patchFehler = p.fehler;
      const d = await appeler(`${url}/rest/v1/app_state?key=eq.p-sonde:existiert-nicht`,
        { method: "DELETE", headers: h });
      out.suppression = d.statut; out.suppressionFehler = d.fehler;
      return out;
    }, acces.url, acces.cle, CLES_DE_L_ARGENT, PLAFOND_REQUETE_MS);

    o.mesure("cles_de_l_argent_interrogees", reponses.lectures.length);
    o.ok(reponses.lectures.length === CLES_DE_L_ARGENT.length,
      `les ${CLES_DE_L_ARGENT.length} clés de l'argent ont toutes été interrogées (lu: ${reponses.lectures.length})`);
    for (const l of reponses.lectures) {
      o.mesure("lecture_" + l.cle.replace(/[^a-z]/g, "_"), l.statut);
      o.ok(REFUSE(l.statut),
        `${l.cle} : lecture anonyme refusée (lu: HTTP ${l.statut}${l.fehler ? ` — appel tombé : ${l.fehler}` : ""})`);
    }
    o.mesure("patch_anonyme", reponses.patch);
    o.mesure("suppression_anonyme", reponses.suppression);
    o.ok(REFUSE(reponses.patch),
      `modification anonyme refusée (lu: HTTP ${reponses.patch}${reponses.patchFehler ? ` — appel tombé : ${reponses.patchFehler}` : ""})`);
    o.ok(REFUSE(reponses.suppression),
      `suppression anonyme refusée (lu: HTTP ${reponses.suppression}${reponses.suppressionFehler ? ` — appel tombé : ${reponses.suppressionFehler}` : ""})`);
  },
};
