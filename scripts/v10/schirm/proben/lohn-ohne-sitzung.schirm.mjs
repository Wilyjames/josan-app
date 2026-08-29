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
//    · LE RÉSEAU — la table `app_state`, où vivent les huit clés de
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
// ============================================================

/** Les huit clés où vit l'argent du Revier R01 (territoire du dossier :
 *  state:lohn, state:lohnabschluss, app:stammdaten, state:buero). */
const CLES_DE_L_ARGENT = [
  "state:lohn", "state:lohnabschluss", "state:lohnkonfig", "state:lohnklaerung",
  "state:buero", "state:buerokonfig", "state:bueroabschluss", "app:stammdaten",
];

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
  // fois par refus. DIX exactement : huit lectures, un PATCH, un DELETE.
  // Le plafond est ce compte, pas un de plus — la onzieme ligne, celle
  // qui dirait qu'autre chose s'est cassé, doit rougir.
  konsoleErwartet: {
    muster: [/Failed to load resource.*status of 40[13]/],
    warum: "la sonde MESURE un refus : chaque 401 de app_state est une assertion verte, pas un incident",
    hoechstens: 10,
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
    // Le rendu, lui, EST le verdict : son plafond doit couvrir la pire
    // charge mesuree (59 s) sans condamner un ecran qui finit par venir.
    const PLAFOND_RENDU_MS = 90000;

    await page.evaluateOnNewDocument(() => {
      const v = { montantsMax: 0, motsDeLaPaieVus: false, echantillons: 0 };
      window.__veilleOhneSitzung = v;
      setInterval(() => {
        const t = document.body ? (document.body.innerText || "") : "";
        v.echantillons++;
        const n = (t.match(/\d+[.,]\d{2}\s*€/g) || []).length;
        if (n > v.montantsMax) v.montantsMax = n;
        if (/Lohn-Monat|Stundenzettel|Monatsabschluss|Grundlohn|Funktionszusatz|Auszahlung/i.test(t)) {
          v.motsDeLaPaieVus = true;
        }
      }, 150);
    });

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
    } catch {
      const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "")
        .replace(/\s+/g, " ").slice(0, 120));
      o.ok(false, `le formulaire de connexion ne s'est JAMAIS rendu en ${PLAFOND_RENDU_MS / 1000} s`
        + ` — dernier ecran lu : « ${dernier} ». Ce n'est pas une lenteur, c'est un ecran qui ne vient pas.`);
    }
    o.mesure("rendu_du_formulaire_ms", renduMs);

    const ecran = await page.evaluate(() => {
      const t = document.body.innerText || "";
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
    const veille = await page.evaluate(() => window.__veilleOhneSitzung || null);
    o.mesure("veille_echantillons", veille ? veille.echantillons : null);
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
    const acces = await page.evaluate(async () => {
      const src = [...document.querySelectorAll("script[src]")]
        .map((s) => s.src).find((u) => /\/assets\/index-.*\.js$/.test(u));
      if (!src) return null;
      const js = await (await fetch(src)).text();
      const url = (js.match(/https:\/\/[a-z0-9]+\.supabase\.co/) || [])[0] || null;
      const cle = (js.match(/sb_publishable_[A-Za-z0-9_-]+/) || [])[0] || null;
      return { url, cle, bundle: src.split("/").pop() };
    });
    o.ok(!!(acces && acces.url && acces.cle),
      "l'adresse du projet et la clé publiable sont lues dans le bundle servi");
    o.mesure("bundle", acces ? acces.bundle : null);
    o.mesure("projet", acces ? acces.url : null);
    if (!acces || !acces.url || !acces.cle) return;

    const reponses = await page.evaluate(async (url, cle, cles) => {
      const h = { apikey: cle, Authorization: "Bearer " + cle, "Content-Type": "application/json" };
      const out = { lectures: [], patch: null, suppression: null };
      for (const k of cles) {
        const r = await fetch(`${url}/rest/v1/app_state?select=value&key=eq.${encodeURIComponent(k)}`, { headers: h });
        out.lectures.push({ cle: k, statut: r.status });
      }
      const p = await fetch(`${url}/rest/v1/app_state?key=eq.p-sonde:existiert-nicht`,
        { method: "PATCH", headers: h, body: JSON.stringify({ value: { sonde: "R01" } }) });
      out.patch = p.status;
      const d = await fetch(`${url}/rest/v1/app_state?key=eq.p-sonde:existiert-nicht`,
        { method: "DELETE", headers: h });
      out.suppression = d.status;
      return out;
    }, acces.url, acces.cle, CLES_DE_L_ARGENT);

    for (const l of reponses.lectures) {
      o.mesure("lecture_" + l.cle.replace(/[^a-z]/g, "_"), l.statut);
      o.ok(REFUSE(l.statut),
        `${l.cle} : lecture anonyme refusée (lu: HTTP ${l.statut})`);
    }
    o.mesure("patch_anonyme", reponses.patch);
    o.mesure("suppression_anonyme", reponses.suppression);
    o.ok(REFUSE(reponses.patch),
      `modification anonyme refusée (lu: HTTP ${reponses.patch})`);
    o.ok(REFUSE(reponses.suppression),
      `suppression anonyme refusée (lu: HTTP ${reponses.suppression})`);
  },
};
