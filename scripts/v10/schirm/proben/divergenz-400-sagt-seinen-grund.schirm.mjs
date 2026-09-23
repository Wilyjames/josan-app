// ============================================================
//  RECETTE · LE 400 SUR LA MARQUE DE DIVERGENCE DIT-IL SON MOTIF ?
//
//  POURQUOI, 17.09.2026 puis 24.09.2026. La recette « menue-ist-cable » a
//  rendu, au chargement du Datencenter sous Administrator, deux erreurs de
//  console qu'aucune declaration n'attendait, dont celle-ci :
//      Failed to load resource: status 400 @ /rest/v1/rpc/divergenz_setzen
//  Une erreur de console ne porte JAMAIS le corps de la reponse : elle donne
//  un nombre, et un nombre n'accuse personne. Le 17.09 j'ai mesure le serveur
//  par la porte SQL, des deux cotes : la fonction existe dans sa version du
//  12.09 (elle controle `authorize('config.write')` et exige un motif), le
//  role connecte a le droit de l'executer, et toutes les colonnes de
//  `divergenz_marken` acceptent NULL sauf celles qui ont un defaut. Donc ni
//  migration manquante ni droit manquant : un refus de droit rendrait 403,
//  PostgREST mappant 42501 sur 403. Le 400 est le seau « tout le reste ».
//
//  ET LA PIECE QUI MANQUE EST DU COTE DU NAVIGATEUR. Les quatre seuls
//  appelants du depot passent un motif non vide, et AUCUN des quatre ne part
//  au chargement d'un ecran : ils vivent dans la restauration, la cascade
//  Baustelle et la sortie d'usine. Il faut donc deux choses que seule une
//  session authentifiee donne : le CORPS de la reponse, et la PILE d'appel
//  de celui qui l'a demandee.
//
//  CE QU'ELLE FAIT. Avant que la page n'existe, elle enveloppe `fetch` pour
//  garder la pile de tout appel qui vise `divergenz_setzen`, et elle ecoute
//  les reponses pour lire le corps de tout `rpc/*` en echec. Puis elle ouvre
//  la maison et va au Datencenter. ELLE N'ECRIT RIEN : elle n'appelle pas la
//  fonction, elle regarde l'application l'appeler, exactement comme le ferait
//  l'Administrator qui ouvre cet ecran.
// ============================================================
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

const CIBLE = "divergenz_setzen";

/** L'enveloppe posee AVANT tout script de la page : elle garde la pile. */
const MOUCHARD = function () {
  try {
    window.__divergenzSpur = [];
    const vrai = window.fetch;
    window.fetch = function (entree, init) {
      try {
        const url = String((entree && entree.url) || entree || "");
        if (url.indexOf("divergenz_setzen") !== -1) {
          window.__divergenzSpur.push({
            url,
            methode: String((init && init.method) || (entree && entree.method) || "GET"),
            corps: String((init && init.body) || "").slice(0, 600),
            pile: String(new Error("pile").stack || "").split("\n").slice(1, 12).join(" | "),
            quand: Date.now(),
          });
        }
      } catch { /* le mouchard ne casse jamais la page */ }
      return vrai.apply(this, arguments);
    };
  } catch { /* idem */ }
};

export const probe = {
  nom: "divergenz-400-sagt-seinen-grund",
  braucht: "sitzung",
  origine: "17.09.2026 — un 400 sur rpc/divergenz_setzen au chargement du Datencenter, sans corps ni appelant connus",
  joue: async (page, o) => {
    await page.setViewport({ width: 1400, height: 1000 });

    // ① Les deux oreilles, posees AVANT la premiere navigation.
    const echecs = [];
    page.on("response", async (rep) => {
      try {
        const url = rep.url();
        if (url.indexOf("/rest/v1/rpc/") === -1) return;
        const code = rep.status();
        if (code < 400) return;
        let corps = "";
        try { corps = (await rep.text()).slice(0, 600); } catch { corps = "(corps illisible)"; }
        const dem = rep.request();
        echecs.push({
          fonction: url.split("/rpc/")[1] || url,
          code,
          corps,
          envoye: String(dem.postData() || "").slice(0, 400),
        });
      } catch { /* une oreille ne fait pas echouer une recette */ }
    });
    await page.evaluateOnNewDocument(MOUCHARD);

    // ② La maison, puis l'ecran ou le fait a ete vu.
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Datencenter");
    o.mesure("navi_datencenter", nav);
    await o.attendre(6000);

    // ③ Ce que les deux oreilles ont entendu.
    const spur = await page.evaluate(() => (window.__divergenzSpur || []));
    o.mesure("appels_divergenz_setzen", spur);
    o.mesure("rpc_en_echec", echecs);

    const cible = echecs.filter((e) => e.fonction.indexOf(CIBLE) !== -1);
    o.ok(spur.length === 0,
      spur.length === 0
        ? "aucun appel a divergenz_setzen ne part de cet ecran"
        : `${spur.length} appel(s) a divergenz_setzen partent de cet ecran`);
    o.ok(cible.length === 0,
      cible.length === 0
        ? "aucune reponse en echec sur divergenz_setzen"
        : `divergenz_setzen refuse : ${cible.map((e) => `${e.code} « ${e.corps} »`).join(" ; ")}`);
    o.ok(echecs.length === 0,
      echecs.length === 0
        ? "aucun appel rpc en echec sur cet ecran"
        : `${echecs.length} appel(s) rpc en echec : ${echecs.map((e) => `${e.fonction} ${e.code}`).join(", ")}`);
  },
};
