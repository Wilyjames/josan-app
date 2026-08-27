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
    // ---------- L'ÉCRAN ----------
    await page.goto(o.base + "/lohn", { waitUntil: "domcontentloaded" });
    await o.attendre(1500);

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
