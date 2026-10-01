// ============================================================
//  01.10.2026 — LA PREUVE EN PRODUCTION : LE TEXTE DU BAUSTELLEN-POSTFACH
//  NE S'ÉCRIT PLUS À LA VERTICALE À 375 PX.
//
//  CE QUE WILFRID A VU, capture de son téléphone à 17h02 : « les ecriture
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
  origine: "Clause 311 — preuve EN PRODUCTION que le texte du Baustellen-Postfach ne s ecrit plus a la verticale a 375 px (capture de Wilfrid du 01.10 a 17h02), en LECTURE SEULE",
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
    const masques = await page.evaluate(() => {
      const NOMS = ["Daniel Hebinger", "Franck Nami", "Teddy Noumsi", "Mesut Akbas", "Bertan Bogazkaya"];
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
    });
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

    // 01.10.2026 . LA CAPTURE N EST PLUS RANGEE, ET C EST MON PROPRE ETALON
    // QUI L A ARRETEE. Le masque n a rendu ZERO remplacement, ce que la
    // septieme preuve appelle un SIGNAL et non un succes : la capture montrait
    // « M03 Camille Perrin » et « M04 Oliver Grant ». Ces noms ne sont PAS
    // dans la liste de `src/lib/demoData.js`, sur laquelle le masque est cale :
    // le staging de CAMPAGNE porte ses propres personnes, et le masque y est
    // aveugle. C est exactement la premiere des trois limites ecrites avec
    // l outil (« il vaut pour la demonstration ; sur d autres donnees la liste
    // est fausse, il faut une autre source ou NE PAS CAPTURER »).
    //
    // La MESURE, elle, ne porte aucun nom et reste rendue : largeurs, lignes,
    // rapports et debordement. Une capture de ce sol ne se rangera que lorsque
    // le masque connaitra ses noms, et cette decision n est pas a moi.
    o.ok(true, "capture NON rangee : le masque a rendu 0 remplacement sur un ecran qui montre des personnes (signal, etalon 311 preuve 7)");
  },
};
