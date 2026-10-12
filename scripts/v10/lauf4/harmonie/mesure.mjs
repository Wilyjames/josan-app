// La mesure d'harmonie, executee DANS la page. Un seul code, partage par
// l'auditeur et son auto-controle : un defaut mesure par deux codes differents
// ne prouverait rien.
export function mesurerDansLaPage() {
  const vp = { w: window.innerWidth, h: window.innerHeight };
  // Le Tutorial est CONDAMNÉ (ordre du 12.10 : suppression totale, remplacé par
  // un tutoriel intégré, lot K16). Son hôte est monté au-dessus de tous les
  // écrans (TutorialHost, src/legacy/App.jsx:3203) et sa barre paraît dans
  // chacun : un défaut qui vient de lui ferait dépenser M6 sur du code qui part.
  // On ne le mesure donc pas, où qu'il se montre.
  const CONDAMNE = '[data-anker^="tutorial."], [data-anker^="tut-"], .tutorial, #tutorial, [class*="tutorial"]';
  const condamne = (e) => Boolean(e.closest && e.closest(CONDAMNE));
  // MASQUÉ POUR L'ŒIL, OFFERT AU LECTEUR D'ÉCRAN. Le patron `sr-only` pose un
  // élément de 1×1 px en position absolue, découpé par `clip: rect(0 0 0 0)`,
  // avec `nowrap` : son texte déborde de lui-même PAR CONSTRUCTION. Compté en
  // troncature, il envoie corriger une mise en page que personne ne voit —
  // c'est ce qui est arrivé au « Kunden » de h3.kst-titel.kst-sr (M6, 12.10).
  // La garde surveille le GESTE, pas le nom : ni « sr », ni « visually-hidden »
  // n'apparaissent ici, car une classe se renomme et la mesure resterait fausse.
  const masquePourLOeil = (e) => {
    const r = e.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) return true;                 // le 1×1 px du patron
    const s = getComputedStyle(e);
    if (/rect\(\s*0(px)?[,\s]+0(px)?[,\s]+0(px)?[,\s]+0(px)?\s*\)/.test(s.clip || "")) return true;
    if (/inset\(\s*(50%|100%)\s*\)/.test(s.clipPath || "")) return true; // la variante moderne
    return false;
  };
  const vu = (e) => {
    if (condamne(e)) return false;
    const s = getComputedStyle(e);
    if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) <= 0.01) return false;
    if (e.getClientRects().length === 0) return false;
    return !masquePourLOeil(e);
  };
  const nom = (e) =>
    (e.getAttribute("data-anker") || e.getAttribute("data-testid") || e.id || "") +
    (e.tagName ? "<" + e.tagName.toLowerCase() + ">" : "");

  // M6 demande l'entrée de son résolveur de cascade : le SÉLECTEUR de
  // l'élément, ses classes, et le chemin jusqu'à lui. Sans cela il refait la
  // recherche à la main. Les classes sont rendues telles quelles, dans l'ordre
  // de l'attribut : une même classe peut être déclarée plusieurs fois dans
  // styles.js et c'est la dernière déclaration qui gagne (.ja-pille, trois
  // fois hors @media) — l'ordre des classes ici ne dit donc pas qui l'emporte.
  const classesDe = (e) => (typeof e.className === "string" ? e.className : String(e.className || "")).trim().split(/\s+/).filter(Boolean);
  const selecteurDe = (e) => {
    const t = e.tagName ? e.tagName.toLowerCase() : "?";
    const a = e.getAttribute("data-anker");
    if (a) return `[data-anker="${a}"]`;
    if (e.id) return `#${e.id}`;
    const cl = classesDe(e);
    return cl.length ? t + "." + cl.slice(0, 4).join(".") : t;
  };
  const cheminDe = (e) => {
    const bouts = [];
    for (let p = e; p && p !== document.body && bouts.length < 5; p = p.parentElement) bouts.unshift(selecteurDe(p));
    return bouts.join(" > ");
  };
  /** Ce que M6 lit pour attaquer la cascade, sur chaque élément fautif. */
  const cascade = (e) => ({ sel: selecteurDe(e), classes: classesDe(e).slice(0, 8), chemin: cheminDe(e) });

  // 1. Défilement horizontal de la PAGE.
  const de = document.documentElement;
  const page_scroll_x = Math.max(de.scrollWidth - de.clientWidth, document.body.scrollWidth - document.body.clientWidth);

  // 2. Éléments hors cadre. Trois choses ne sont PAS un défaut, et l'essai de
  //    calibrage les a toutes trois produites :
  //      · un tiroir RANGÉ : entièrement hors cadre, par transform ou position ;
  //      · un contenu large DANS UN DÉFILEUR (overflow-x auto/scroll chez un
  //        ancêtre) : une table de 3800 px sur mobile y est voulue ;
  //      · ce que le navigateur cache déjà (aria-hidden).
  //    Ce qui reste : un élément À MOITIÉ dehors, que rien ne contient.
  const dansUnDefileur = (e) => {
    for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(auto|scroll)/.test(s.overflowX + " " + s.overflow)) return true;
    }
    return false;
  };
  const hors = [];
  for (const e of document.querySelectorAll("body *")) {
    if (!vu(e)) continue;
    if (e.closest('[aria-hidden="true"]')) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const s = getComputedStyle(e);
    if (s.position === "fixed" && r.width >= vp.w - 2) continue; // un voile plein cadre
    const depasseD = r.right > vp.w + 1;
    const depasseG = r.left < -1;
    if (!depasseD && !depasseG) continue;
    if (r.left >= vp.w - 1 || r.right <= 1) continue;            // rangé dehors, pas coupé
    if (dansUnDefileur(e)) continue;                             // débordement contenu
    const parentDepasse = e.parentElement && e.parentElement !== document.body
      ? (() => { const pr = e.parentElement.getBoundingClientRect(); return pr.right > vp.w + 1 || pr.left < -1; })()
      : false;
    if (parentDepasse) continue;                                 // le porteur suffit
    hors.push({ el: nom(e), de: Math.round(depasseD ? r.right - vp.w : -r.left), largeur: Math.round(r.width), pos: s.position, ...cascade(e) });
    if (hors.length >= 12) break;
  }

  // 3. Textes tronqués : un porteur de texte qui déborde de lui-même, sans
  //    title pour rendre le texte entier.
  const tronques = [];
  for (const e of document.querySelectorAll("body *")) {
    if (!vu(e)) continue;
    if (e.children.length > 0) continue; // seulement les feuilles de texte
    const t = (e.textContent || "").trim();
    if (t.length < 3) continue;
    if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) {
      const s = getComputedStyle(e);
      const coupe = s.textOverflow === "ellipsis" || s.overflow === "hidden" || s.overflowX === "hidden";
      if (!coupe) continue; // un conteneur qui défile n'est pas une troncature
      if (e.getAttribute("title") || e.getAttribute("aria-label")) continue; // le texte entier reste joignable
      tronques.push({ el: nom(e), vu: t.slice(0, 48), manque: e.scrollWidth - e.clientWidth, ...cascade(e) });
    }
    if (tronques.length >= 12) break;
  }

  // 4. Libellés vides sur un bouton ou une ancre.
  const vides = [];
  for (const e of document.querySelectorAll("button, a, [role=button], [role=tab]")) {
    if (!vu(e)) continue;
    const t = (e.innerText || e.textContent || "").trim();
    const alt = e.getAttribute("aria-label") || e.getAttribute("title") || (e.querySelector("img,svg") ? "(picto)" : "");
    if (!t && !alt) vides.push({ el: nom(e), ...cascade(e) });
    if (vides.length >= 12) break;
  }

  // 5. Les mots qui trahissent un trou : on lit le texte VISIBLE, et les
  //    <details> ont été ouverts avant la mesure (innerText d'un details fermé
  //    ne rend rien).
  // Le texte de l'écran, SANS celui du Tutorial condamné : sa barre paraît dans
  // chaque vue, et un « undefined » venu d'elle serait mis au compte de l'écran.
  let txt = document.body.innerText || "";
  const retires = [];
  for (const c of document.querySelectorAll(CONDAMNE)) {
    if (c.parentElement && c.parentElement.closest(CONDAMNE)) continue; // la racine suffit
    const t = (c.innerText || "").trim();
    if (t.length > 2) { txt = txt.split(t).join(" "); retires.push(t.length); }
  }
  const motifs = {
    undefined: /\bundefined\b/,
    NaN: /(^|[^A-Za-z])NaN([^A-Za-z]|$)/,
    objectObject: /\[object Object\]/,
    pointInterro: /\?\?/,
    placeholder: /\{\{[^}]+\}\}/,
  };
  const mots = {};
  for (const [k, re] of Object.entries(motifs)) {
    const m = txt.match(re);
    if (m) mots[k] = txt.slice(Math.max(0, m.index - 30), m.index + 50).replace(/\s+/g, " ");
  }
  // Une clé i18n brute : un mot à points, sans espace, qui n'est ni un nombre,
  // ni un fichier, ni une adresse.
  // Une clé i18n brute : un mot à points, sans espace. Trois familles ne le
  // sont pas, et l'écran `diagnose` a produit la deuxième (« window.onerror »,
  // pris pour une clé) : un fichier, un domaine, et un identifiant JS ou DOM
  // qu'un écran technique montre exprès.
  const PAS_UNE_CLE = /^(window|document|navigator|location|performance|console|globalThis|self|screen|history|localStorage|sessionStorage|indexedDB|crypto|process|module|exports|require|import|export|node|npm|vite|react)\./i;
  const cle = (txt.match(/(^|\s)([a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*){1,4})(\s|$)/m) || [])[2] || null;
  if (cle && !/\.(js|json|md|png|jpg|svg|mjs|css|html|de|com|org|net|io)$/.test(cle) && !PAS_UNE_CLE.test(cle)) mots.cleI18n = cle;

  // ------------------------------------------------------------
  //  LE SOMBRE (ordre du 12.10). Trois mesures, et un INDÉCIDABLE compté à
  //  part : une absence de verdict n'est pas un verdict vert.
  // ------------------------------------------------------------
  const lire = (c) => {
    const m = String(c || "").match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const v = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    if (v.length < 3 || v.some((x) => Number.isNaN(x))) return null;
    return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 };
  };
  const lum = (c) => {
    const f = (x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /** Le fond EFFECTIF derrière un élément : le premier ancêtre qui en pose un. */
  const fondDe = (e) => {
    for (let p = e; p && p !== document.documentElement; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.backgroundImage && s.backgroundImage !== "none") return { indecidable: "une image de fond : le contraste ne se calcule pas" };
      const c = lire(s.backgroundColor);
      if (c && c.a >= 0.95) return { couleur: c };
      if (c && c.a > 0.05) return { indecidable: "un fond semi-transparent" };
    }
    const c = lire(getComputedStyle(document.body).backgroundColor);
    return c && c.a >= 0.95 ? { couleur: c } : { indecidable: "aucun fond opaque jusqu'au corps" };
  };

  const contrastes = [];
  const indecidables = [];
  const dur = [];
  for (const e of document.querySelectorAll("body *")) {
    if (!vu(e)) continue;
    if (e.children.length > 0) continue;                 // les feuilles portent le texte
    const t = (e.textContent || "").trim();
    const s = getComputedStyle(e);
    // Une couleur posée EN LIGNE par le composant ne suit aucun thème.
    const inline = (e.getAttribute("style") || "");
    if (/(^|;)\s*(color|background|background-color|border-color|fill|stroke)\s*:\s*(#|rgb|hsl)/i.test(inline)) {
      dur.push({ el: nom(e), style: inline.slice(0, 90), ...cascade(e) });
    }
    if (t.length < 2) continue;
    const avant = lire(s.color);
    const fond = fondDe(e);
    if (!avant || fond.indecidable) {
      indecidables.push({ el: nom(e), pourquoi: fond.indecidable || "couleur de texte illisible", vu: t.slice(0, 30) });
      continue;
    }
    const px = parseFloat(s.fontSize) || 16;
    const gras = Number(s.fontWeight) >= 700 || /bold/.test(s.fontWeight);
    const seuil = px >= 24 || (px >= 18.66 && gras) ? 3 : 4.5;   // WCAG AA
    const r = ratio(avant, fond.couleur);
    if (r < seuil) {
      contrastes.push({ el: nom(e), ratio: Math.round(r * 100) / 100, seuil, px: Math.round(px), vu: t.slice(0, 34), couleur: s.color, fond: getComputedStyle(e).backgroundColor, ...cascade(e) });
    }
  }

  // Le pire d abord, et le compte entier dit a cote : un releve tronque qui ne
  // dit pas son nombre fait croire que tout est la.
  const nbContrastes = contrastes.length, nbIndecidables = indecidables.length, nbDur = dur.length;
  contrastes.sort((x, y) => x.ratio - y.ratio);
  const contrastesGardes = contrastes.slice(0, 12);
  const indecidablesGardes = indecidables.slice(0, 10);
  const durGardes = dur.slice(0, 12);

  // Le sol n'est pas vide mais « en cours de chargement » ?
  const laedt = /wird geladen|lädt|loading/i.test(txt.slice(0, 400));

  return {
    vp,
    page_scroll_x: page_scroll_x > 1 ? page_scroll_x : 0,
    hors,
    tronques,
    vides,
    mots,
    laedt,
    texte_len: txt.length,
    tutorial_retire: retires.length,
    theme: document.documentElement.dataset.theme || "(non pose)",
    contrastes: contrastesGardes, nb_contrastes: nbContrastes,
    indecidables: indecidablesGardes, nb_indecidables: nbIndecidables,
    dur: durGardes, nb_dur: nbDur,
    ancres: document.querySelectorAll("[data-anker]").length,
  };
}
