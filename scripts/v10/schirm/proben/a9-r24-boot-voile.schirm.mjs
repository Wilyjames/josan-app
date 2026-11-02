// ============================================================
//  03.09.2026 — R24 · A9, POINT (1) : LE VOILE #boot0 A FROID.
//
//  D'OU VIENT LE SOLL. Le balayage des 26 Reviere (rubrique `am_schirm`
//  de R24) : « le voile #boot0 d'index.html a froid — profils 390x844
//  et 360x800, themes clair et sombre, lois L1-L4 ; attendu : rien ne
//  deborde, la barre glisse, la marque est lisible ». Le motif du
//  « non jouable en machine » y est ecrit : le voile est du HTML
//  D'INDEX (index.html l.56), pose AVANT React — aucun banc de module
//  ne le rend, et aucun banc du depot ne peut le rendre.
//
//  CE QU'ELLE MESURE, ET COMMENT ELLE ATTRAPE UN ECRAN QUI DISPARAIT.
//  Le voile vit quelques centaines de millisecondes : il est REMPLACE
//  par l'app des que React monte. On ne l'attend donc pas — on navigue
//  en `domcontentloaded` (le document est la, le bundle ne l'a pas
//  encore remplace) et on lit sa geometrie tout de suite. Si le voile
//  est deja parti, ce n'est PAS un rouge : c'est un demarrage rapide,
//  et la sonde le dit (`voile_deja_remplace`) au lieu d'accuser.
//
//  LES QUATRE LOIS, SUR CE VOILE :
//   L1 · le corps de page ne defile pas horizontalement ;
//   L2 · (sans objet : le voile ne porte AUCUNE cible interactive — il
//        n'y a rien a viser du pouce ; on le MESURE au lieu de le
//        supposer, en comptant les cibles) ;
//   L3 · aucun element du voile ne deborde de la fenetre ;
//   L4 · la marque (« JOSAN » / « COCKPIT ») est LISIBLE — contraste du
//        texte sur son fond >= 4,5:1, calcule sur les couleurs rendues.
//  Et la barre GLISSE : `#boot0 .b0bar span` porte bien une animation
//  (getComputedStyle().animationName != "none"), sinon le voile ment —
//  il annonce un chargement qui ne bouge pas.
//
//  THEMES. `page.emulateMediaFeatures` pose prefers-color-scheme ; le
//  voile est ecrit en dur dans index.html (couleurs fixes), donc les
//  deux themes doivent rendre le MEME voile — un ecart entre les deux
//  serait la nouvelle. On le mesure, on ne le decrete pas.
//
//  SONDE PUBLIQUE : aucune session, aucune ecriture, aucun semis.
// ============================================================

const TAILLES = [
  { nom: "handy390", largeur: 390, hauteur: 844 },
  { nom: "handy360", largeur: 360, hauteur: 800 },
];
const THEMES = ["light", "dark"];

// Le contraste se calcule sur les couleurs RENDUES (WCAG 2.x, relative
// luminance). Le fond effectif se cherche en remontant les ancetres :
// un texte sur fond transparent herite du fond de son parent.
//  04.09.2026 (correcteur R24) — L3 ACCUSAIT UN ELEMENT QUI NE SE VOIT PAS.
//  Le lauf de la ronde 5 rendait DEUX rouges, handy360_light et handy360_dark :
//  « fautifs : [{"classe":"","left":-12,"right":55,"fenetre":360}] ». L'element
//  sans classe est `#boot0 .b0bar span` — la lueur de la barre de chargement.
//  Son parent `.b0bar` fait 158 px de large et porte `overflow:hidden`
//  (index.html l.51) ; la lueur fait 42 % de 158 = 66 px et son animation
//  `b0slide` la promene de translateX(-170%) a translateX(430%). A 360 px, la
//  barre est centree a gauche=101 : au premier temps de l'animation la lueur
//  est donc a 101 - 1,7x66 = -12, et son bord droit a 55. A 390 px la meme
//  arithmetique donne +3 — d'ou un rouge qui ne tombait QU'A 360 px et jamais
//  a 390 : la signature d'une geometrie, pas d'un defaut d'ecran.
//  Or `getBoundingClientRect` ignore le DECOUPAGE d'un ancetre : la lueur est
//  entierement RABOTEE par l'overflow:hidden de `.b0bar` et n'est jamais
//  peinte hors de la fenetre. L3 dit « rien ne DEBORDE de la fenetre » — ce
//  qui se mesure sur ce qui est VU, pas sur une boite theorique. On intersecte
//  donc la boite de chaque element avec celle de chacun de ses ancetres
//  decoupants (overflow hidden/clip/auto/scroll) avant de juger ; un element
//  dont il ne reste rien de visible ne peut plus deborder de rien.
//  Ce qui est CONSERVE : un element reellement hors fenetre, sans ancetre
//  decoupant, reste un rouge — le banc agenten-fix-r24-a9-voile-decoupage
//  l'epingle dans les deux sens.
export const MESURE_VOILE = `(() => {
  const b = document.querySelector("#boot0");
  if (!b) return { voile: false };
  const doc = document.scrollingElement || document.documentElement;
  const rv = (c) => { const n = c / 255; return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); };
  const lum = (rgb) => 0.2126 * rv(rgb[0]) + 0.7152 * rv(rgb[1]) + 0.0722 * rv(rgb[2]);
  const parse = (s) => { const m = String(s).match(/rgba?\\(([^)]+)\\)/); if (!m) return null;
    const p = m[1].split(",").map((x) => parseFloat(x.trim())); return p.length >= 3 ? p : null; };
  const fondDe = (el) => { let a = el; while (a) { const p = parse(getComputedStyle(a).backgroundColor);
    if (p && (p[3] === undefined || p[3] > 0.05)) return p; a = a.parentElement; } return [255, 255, 255]; };
  const kontrast = (el) => { const fg = parse(getComputedStyle(el).color); if (!fg) return null;
    const bg = fondDe(el); const l1 = lum(fg), l2 = lum(bg);
    return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100; };
  const rB = b.getBoundingClientRect();
  // La boite REELLEMENT VISIBLE d'un element : sa boite, rabotee par celle de
  // chacun de ses ancetres qui DECOUPE (overflow != visible). Rend null quand
  // il ne reste rien — l'element est entierement cache.
  const boiteVue = (el) => {
    const r = el.getBoundingClientRect();
    let g = r.left, d = r.right, h = r.top, bas = r.bottom, coupe = false;
    for (let a = el.parentElement; a; a = a.parentElement) {
      const s = getComputedStyle(a);
      const ox = s.overflowX || s.overflow, oy = s.overflowY || s.overflow;
      const coupeX = ox && ox !== "visible", coupeY = oy && oy !== "visible";
      if (!coupeX && !coupeY) continue;
      const ra = a.getBoundingClientRect();
      if (coupeX) { g = Math.max(g, ra.left); d = Math.min(d, ra.right); coupe = true; }
      if (coupeY) { h = Math.max(h, ra.top); bas = Math.min(bas, ra.bottom); coupe = true; }
      if (d <= g || bas <= h) return null;
    }
    return { left: g, right: d, top: h, bottom: bas, coupe };
  };
  const deborde = [];
  for (const e of b.querySelectorAll("*")) {
    const r = e.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const v = boiteVue(e);
    if (!v) continue;                       // entierement rabote : rien n'est peint
    if (v.right > window.innerWidth + 1 || v.left < -1) {
      deborde.push({ classe: String(e.className || "").slice(0, 30),
        left: Math.round(v.left), right: Math.round(v.right), fenetre: window.innerWidth,
        ...(v.coupe ? { boite_brute: { left: Math.round(r.left), right: Math.round(r.right) } } : {}) });
    }
  }
  const bar = b.querySelector(".b0bar span");
  const marqueB = b.querySelector(".b0mark b");
  const marqueI = b.querySelector(".b0mark i");
  const sub = b.querySelector(".b0sub");
  const cibles = b.querySelectorAll("button, a[href], input, select, textarea, [role=button]").length;
  return {
    voile: true,
    L1: doc.scrollWidth <= doc.clientWidth + 1,
    L1_lu: { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth },
    L3_deborde: deborde.slice(0, 6),
    cibles_interactives: cibles,
    voile_boite: { w: Math.round(rB.width), h: Math.round(rB.height) },
    barre: bar ? { animation: getComputedStyle(bar).animationName,
      duree: getComputedStyle(bar).animationDuration,
      largeur_pct: Math.round((bar.getBoundingClientRect().width / Math.max(1, bar.parentElement.getBoundingClientRect().width)) * 100) } : null,
    marque: marqueB ? { texte: (marqueB.innerText || "").trim(), kontrast: kontrast(marqueB) } : null,
    sous_marque: marqueI ? { texte: (marqueI.innerText || "").trim(), kontrast: kontrast(marqueI) } : null,
    sous_titre: sub ? { texte: (sub.innerText || "").trim(), kontrast: kontrast(sub) } : null,
  };
})()`;

export const probe = {
  nom: "a9-r24-boot-voile",
  braucht: "oeffentlich",
  origine: "R24 · A9 point (1) — le voile #boot0 a froid, 390x844 et 360x800, clair et sombre (lois L1-L4)",
  joue: async (page, o) => {
    // 03.09 (ronde 3, premier lauf) — LE VOILE ETAIT PLUS RAPIDE QUE LA
    // LECTURE. Sur le build local, `vite preview` sert le bundle depuis le
    // disque : React monte et REMPLACE #boot0 avant meme que `goto` rende
    // la main sur `domcontentloaded` — la sonde a mesure 0 voile sur 4
    // cellules et s'est declaree rouge sans qu'aucun defaut existe. Le
    // voile est fait pour le RESEAU REEL : on le mesure donc sous un
    // reseau reel, brime par le protocole (CDP Network.emulateNetworkConditions,
    // ~2 Mbit/s, 120 ms de latence). C'est ce que « a froid » veut dire ;
    // un disque local n'est pas un telephone au bord d'un chantier.
    let cdp = null;
    try {
      cdp = await page.target().createCDPSession();
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false, latency: 120,
        downloadThroughput: Math.round((2 * 1024 * 1024) / 8),
        uploadThroughput: Math.round((1 * 1024 * 1024) / 8),
      });
      o.mesure("reseau_bride", { latence_ms: 120, descente_kbit: 2048 });
    } catch (e) {
      o.mesure("reseau_bride_impossible", String(e).slice(0, 120));
    }
    // 03.09.2026 (ronde 4) — BRIDER LE TUYAU NE SUFFISAIT PAS : 0 VOILE SUR 4.
    // Le lauf de 21h41 a rendu ce ROUGE (« le voile a ete attrape au moins une
    // fois »), et la cause n'est pas dans l'app : sur un preview local, les
    // bundles sortent du disque de la machine et
    // Network.emulateNetworkConditions ne freine pas assez pour que la lecture
    // arrive avant que React ait remplace #boot0. Ce que le voile attend
    // vraiment, c'est un SCRIPT QUI TARDE — pas des octets lents. On retient
    // donc chaque module de l'app 2,5 s au seuil du reseau (interception de
    // requetes), le temps de lire le voile REEL, celui qu'index.html sert.
    // Le document HTML, lui, passe sans retard : c'est bien le voile servi qui
    // est mesure, jamais un decor fabrique par la sonde.
    const RETARD_MODULE_MS = 2500;
    let interception = false;
    const retenir = (req) => {
      const u = req.url();
      const differable = u.startsWith(o.base) && /\.(js|mjs|css)(\?|$)/.test(u);
      if (!differable) { req.continue().catch(() => { /* course de navigation */ }); return; }
      setTimeout(() => { req.continue().catch(() => { /* onglet deja reparti */ }); }, RETARD_MODULE_MS);
    };
    try {
      await page.setRequestInterception(true);
      page.on("request", retenir);
      interception = true;
      o.mesure("modules_retenus_ms", RETARD_MODULE_MS);
    } catch (e) {
      o.mesure("retard_module_impossible", String(e).slice(0, 120));
    }

    let vu = 0;
    try {
    for (const th of THEMES) {
      await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: th }]);
      for (const t of TAILLES) {
        await page.setViewport({ width: t.largeur, height: t.hauteur, deviceScaleFactor: 1 });
        const cle = `${t.nom}_${th}`;
        // Le cache ferait mentir « a froid » : on repart d'un document neuf
        // a chaque cellule (about:blank), sans quoi la seconde mesure lit un
        // voile deja remplace par un bundle chaud.
        await page.goto("about:blank");
        // 03.09.2026 (ronde 4, seconde cause) — ATTENDRE `domcontentloaded`,
        // C'ETAIT ATTENDRE LA FIN DU VOILE. Un `<script type="module">` est
        // DIFFERE : DOMContentLoaded ne se declenche qu'une fois le module
        // charge ET execute — c'est-a-dire une fois React monte et #boot0
        // remplace. Retenir les modules 2,5 s ne changeait donc rien : le
        // `goto` attendait sagement la fin du retard. On ne l'attend plus :
        // la navigation part, et le voile se LIT pendant qu'elle dure. La
        // lecture peut tomber pendant un echange de contexte (« Execution
        // context was destroyed ») — c'est normal, on retente.
        const navigation = page.goto(o.base + "/", { waitUntil: "domcontentloaded", timeout: 60000 })
          .catch((e) => { o.mesure(`boot_${cle}_navigation`, String(e).slice(0, 100)); });
        let m = { voile: false };
        for (let essai = 0; essai < 60; essai++) {
          m = await page.evaluate(MESURE_VOILE).catch(() => ({ voile: false, contexte_perdu: true }));
          if (m.voile) break;
          await o.attendre(80);
        }
        await navigation;
        o.mesure(`boot_${cle}`, m);
        if (!m.voile) {
          // Pas un rouge : le voile a fait son travail plus vite que la lecture.
          o.mesure(`boot_${cle}_voile_deja_remplace`, true);
          continue;
        }
        vu += 1;
        o.ok(m.L1, `voile #boot0 @ ${cle} — L1 : aucun defilement horizontal du corps de page (lu ${JSON.stringify(m.L1_lu)})`);
        o.ok(m.L3_deborde.length === 0,
          `voile #boot0 @ ${cle} — L3 : rien ne deborde de la fenetre (fautifs : ${JSON.stringify(m.L3_deborde)})`);
        o.ok(m.cibles_interactives === 0,
          `voile #boot0 @ ${cle} — L2 sans objet, MESUREE : le voile ne porte aucune cible a viser du pouce (lu : ${m.cibles_interactives})`);
        o.ok(!!m.barre && m.barre.animation && m.barre.animation !== "none",
          `voile #boot0 @ ${cle} — la barre GLISSE (animation lue : ${JSON.stringify(m.barre)}) ; une barre figee annoncerait un chargement qui n'avance pas`);
        for (const [nom, lu] of [["marque", m.marque], ["sous-marque", m.sous_marque], ["sous-titre", m.sous_titre]]) {
          if (!lu) { o.ok(false, `voile #boot0 @ ${cle} — la ${nom} n'est pas rendue`); continue; }
          o.ok(!!lu.texte, `voile #boot0 @ ${cle} — la ${nom} porte un mot (« ${lu.texte} »)`);
          o.ok(lu.kontrast !== null && lu.kontrast >= 4.5,
            `voile #boot0 @ ${cle} — L4 : la ${nom} « ${lu.texte} » est lisible, contraste ${lu.kontrast}:1 >= 4,5:1`);
        }
      }
    }
    } finally {
      // LE SEUIL SE REND, TOUJOURS : une interception laissee posee ferait
      // trainer de 2,5 s CHAQUE module des sondes suivantes, qui partagent cet
      // onglet — la lecon du viewport et du theme, appliquee au reseau.
      if (interception) {
        page.off("request", retenir);
        try { await page.setRequestInterception(false); } catch { /* onglet deja clos */ }
      }
    }
    o.mesure("cellules_ou_le_voile_a_ete_attrape", vu);
    o.ok(vu > 0, `le voile a ete attrape au moins une fois sur les ${TAILLES.length * THEMES.length} cellules`
      + ` (sinon rien n'a ete mesure et le vert ne prouverait rien)`);
    // LE SOL SE REND : reseau libere, theme et largeur du cadre remis — la
    // sonde suivante herite d'un onglet neutre, pas d'un reseau a 2 Mbit/s.
    try { if (cdp) await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); } catch { /* le sol est un confort */ }
    await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
    await page.setViewport({ width: 1280, height: 900 });
  },
};
