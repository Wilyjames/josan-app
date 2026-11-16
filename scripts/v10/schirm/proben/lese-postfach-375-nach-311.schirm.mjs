// ============================================================
//  01.10.2026 — LA PREUVE EN PRODUCTION : LE TEXTE DU BAUSTELLEN-POSTFACH
//  NE S'ÉCRIT PLUS À LA VERTICALE À 375 PX.
//
//  CE QUE PROPRIETAIRE A VU, capture de son téléphone à 17h02 : « les ecriture
//  s ecrive a la verticale ». La cause était UNE ligne de la feuille
//  (`.drow .grow{min-width:0}` avec `flex:1`), corrigée par la fenêtre 3 et
//  mise en ligne à 17h45 avec `index-KhYyBfGT.js`.
//
//  CE QUE CETTE SONDE FAIT, et rien d'autre : elle ouvre le Baustellen-Postfach,
//  passe à 375 px, RECHARGE à cette largeur, et mesure. Elle n'écrit rien, ne
//  sème rien, ne touche aucun bouton qui change le monde.
//
//  POURQUOI ELLE RECHARGE À LA LARGEUR. Une requête de média ne suit pas
//  toujours un redimensionnement : sans rechargement, on mesure l'état de la
//  largeur précédente et on conclut sur un écran qu'on n'a pas vu (faute du
//  jour, étalon 311).
//
//  LES CHIFFRES DE L'AVANT, mesurés en local avant la correction, pour que la
//  comparaison soit lisible :
//    · à 375 px : 137 px de large, 12 lignes, soit 42 % de sa rangée ;
//    · à 320 px :  82 px de large, 18 lignes.
//  Le critère est un RAPPORT et non une largeur absolue : une colonne de texte
//  qui reçoit moins de 60 % de sa rangée et dépasse six lignes.
// ============================================================
import { aufDerMaison, assurerAdministrator, naviZu, evaluateGeduldig } from "./_a9-navi.mjs";
import { privatLesen } from "../../../privat/namen.mjs";

const TEL = { width: 375, height: 812, deviceScaleFactor: 2 };

/** Ce que l'écran rend, par le RAPPORT et non par un seuil inventé. */
const MESURE = `
  (() => {
    const dans = document.querySelector(".content") || document.body;
    const out = [];
    for (const g of dans.querySelectorAll(".drow .grow")) {
      const t = (g.textContent || "").trim();
      if (t.length < 20) continue;
      const r = g.getBoundingClientRect();
      const p = g.parentElement.getBoundingClientRect();
      if (r.width <= 0 || p.width <= 0) continue;
      const s = getComputedStyle(g);
      const lh = parseFloat(s.lineHeight) || 16;
      out.push({
        largeur: Math.round(r.width),
        rangee: Math.round(p.width),
        partPourCent: Math.round((r.width / p.width) * 100),
        lignes: Math.round(r.height / lh),
        minWidth: s.minWidth,
        debut: t.slice(0, 28),
      });
    }
    const serres = out.filter((x) => x.lignes >= 6 && x.partPourCent < 60);
    return {
      nbColonnes: out.length,
      serres,
      pires: out.sort((a, b) => b.lignes - a.lignes).slice(0, 4),
      pageDeborde: document.documentElement.scrollWidth > window.innerWidth + 1,
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
    };
  })()`;

export const probe = {
  nom: "lese-postfach-375-nach-311",
  braucht: "sitzung",
  origine: "Clause 311 — preuve EN PRODUCTION que le texte du Baustellen-Postfach ne s ecrit plus a la verticale a 375 px (capture de Proprietaire du 01.10 a 17h02), en LECTURE SEULE",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? ` (${maison.wo})` : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif");

    const vers = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach", { vue: "postfach" });
    o.mesure("postfach_navi", vers);
    o.ok(vers.ok, `le Baustellen-Postfach s ouvre${vers.ok ? "" : ` — ${vers.grund}`}`);
    if (!vers.ok) return;

    // 01.10.2026, PREMIER TOUR : J AI RECHARGE APRES AVOIR NAVIGUE, ET LE
    // RECHARGEMENT A PERDU LA NAVIGATION. La sonde mesurait donc l ecran
    // d atterrissage en croyant mesurer le Postfach, et elle a rendu ZERO
    // colonne. Elle a bien rougi (une sonde qui n a rien vu ne dit pas
    // « pas de defaut »), mais la faute etait dans ma methode.
    //
    // LA DISTINCTION QUI MANQUAIT, et elle vaut pour toute la campagne : le
    // RECHARGEMENT a la largeur n est necessaire que pour un etat porte par
    // le JAVASCRIPT (un `matchMedia` lu au montage, par exemple le nombre
    // d entrees de la barre du bas). Une MISE EN PAGE CSS, elle, suit le
    // redimensionnement toute seule. Ici on mesure du CSS : le
    // redimensionnement suffit, et recharger coute la navigation.
    await page.setViewport(TEL);
    await o.attendre(1500);

    // Le masque des noms AVANT la capture : les donnees de demonstration
    // portent des noms de personnes reelles (etalon 311, septieme preuve).
    //  16.11.2026 · NOMS-3f : la liste vit hors dépôt (privat/noms/maske-namen.json), passée à la page.
    const masques = await page.evaluate((NOMS) => {
      const ERS = NOMS.map((_, i) => "Person " + "ABCDE"[i]);
      let n = 0;
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let k;
      while ((k = w.nextNode())) {
        let r = k.nodeValue;
        NOMS.forEach((x, i) => { if (r.includes(x)) r = r.split(x).join(ERS[i]); });
        if (r !== k.nodeValue) { k.nodeValue = r; n++; }
      }
      return n;
    }, privatLesen("maske-namen").namen);
    o.mesure("postfach_masques", masques);
    o.ok(true, `masque pose : ${masques} remplacement(s)`);

    const m = await evaluateGeduldig(page, MESURE);
    o.mesure("postfach_375", m);
    o.ok(m.nbColonnes > 0, `l ecran rend ${m.nbColonnes} colonne(s) de texte a 375 px`);
    o.ok(m.serres.length === 0,
      `AUCUNE colonne serree (moins de 60 % de sa rangee et plus de six lignes) — trouvees : ${JSON.stringify(m.serres)}`);
    o.ok(m.pageDeborde === false,
      `la page ne deborde pas a l horizontale (${m.scrollW} px pour ${m.innerW})`);
    o.ok(true, `les quatre plus hautes colonnes : ${JSON.stringify(m.pires)}`);

    // 01.10.2026, APRES LA DECISION DE LA FENETRE 1 : LE SOL EST TRANCHE.
    // Le masque avait rendu ZERO remplacement devant une capture qui montrait
    // « M03 Camille Perrin » et « M04 Oliver Grant ». J ai ecarte l image et
    // pose la question avant de ranger quoi que ce soit, parce que la septieme
    // preuve de l etalon dit qu un zero est un SIGNAL. Reponse : M01 a M15 du
    // monde de campagne VT2609 sont FABRIQUES, comme ses chantiers et ses
    // clients, et aucune de ces personnes n existe. Ce sol se capture donc
    // sans masque. Ce qui porte des noms reels, c est la demonstration
    // (demoData.js), qui se masque, et la PRODUCTION, qui ne se capture jamais.
    //
    // Le zero garde tout son sens : il dit « ou bien ce sol n a pas de noms,
    // ou bien le masque ne les connait pas », et seule la reponse permet de
    // ranger l image. Ici la reponse est venue, donc l image se range.
    try {
      await page.screenshot({ path: "docs/AUTOPILOT/REDESIGN-311/baustellen-postfach/apres/postfach_375_hell.png" });
      o.ok(true, "capture rangee (sol de campagne, personnes fabriquees : sans masque, decision de la fenetre 1)");
    } catch (e) {
      o.ok(false, `la capture n a pas pu etre rangee : ${e && e.message}`);
    }
  },
};
