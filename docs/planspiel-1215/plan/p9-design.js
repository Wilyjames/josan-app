// ============================================================
//  Planspiel · DESIGN PREMIUM 1218 (clé planspiel:design_premium_1218) — les deux mesures de la mise en page flottante.
//  Clé AUS (PL.design faux, p1b-app.js) : ce script ne fait RIEN.
//  Clé AN : la ville est de bord à bord dans la porte ; l'en-tête flotte à droite des onglets de la porte (« Mein Zwilling »,
//  « Planspiel », hors de la ville) et les panneaux commencent sous l'en-tête. Deux variables CSS, en rem :
//    --pl-reiter : la largeur des onglets de la porte (lue, jamais modifiée) ;
//    --pl-oben   : le bas de l'en-tête, depuis le haut de la ville.
//  Relevées au démarrage puis à chaque changement de taille (ResizeObserver ; sinon « resize ») ; quand l'en-tête bouge, la
//  caméra reprend sa place libre (PL_SEITE.einsatz, p6-seite.js). Aucune donnée, aucun texte.
//  Les panneaux de verre posés sur la ville (onglets, titre, outils, barre des questions, Zeichen, « So geht's », fiche, lecteur) :
//  leurs cadres vont à la ville (PL.karte.decken), qui retire les étiquettes qu'ils couvrent — remesurés à chaque changement de
//  taille, à la fin d'un glissement (transitionend) et quand un panneau s'ouvre ou se ferme (p6-seite.js, einsatz).
// ============================================================
(() => {
  const PL = window.PL; if (!PL || !PL.design) return;
  const wurzel = window.PL_WURZEL; if (!wurzel || !wurzel.querySelector) return;
  const pl = wurzel.querySelector(".pl.pl-in-app"); if (!pl) return;
  const rem = (v) => `${(Math.round((v / 16) * 1000) / 1000)}rem`;
  const reiterVon = () => { const tor = wurzel.closest ? wurzel.closest(".ps1215-tor") : null; return tor ? tor.querySelector(":scope > .seg2") : null; };
  let vorher = "";
  const DECKEN = [".pl-titel", ".pl-werk", ".pl-fragen", ".pl-zeichen", ".pl-start", ".pl-seite", ".pl-spiel"];
  function decken() {
    const K = PL.karte, buehne = pl.querySelector("#pl-buehne"); if (!pl.isConnected || !K || typeof K.decken !== "function" || !buehne) return;
    const h = buehne.getBoundingClientRect(), liste = [];
    const dazu = (el) => { if (!el || el.hidden) return; const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return; liste.push({ l: r.left - h.left - 4, r: r.right - h.left + 4, o: r.top - h.top - 4, u: r.bottom - h.top + 4 }); };
    DECKEN.forEach((s) => dazu(pl.querySelector(s)));
    if (pl.hasAttribute("data-plan1222")) [".pl-seit-platz>*", ".vm-modi", ".pl-zeit", ".pl-fluss-leg:not(.fx1221)"].forEach((s) => pl.querySelectorAll(s).forEach(dazu));   // PLAN 1222 : tous les panneaux posés sur la ville
    if (pl.hasAttribute("data-plan1222")) dazu(document.querySelector(".jd-knopf"));   // le bouton Josan de l'app flotte sur la ville
    if (!pl.classList.contains("pl-voll")) dazu(reiterVon());   // en plein écran, les onglets de la porte restent derrière
    K.decken(liste);
  }
  function messen() {
    if (!pl.isConnected) return;
    const reiter = reiterVon(), b = reiter ? reiter.getBoundingClientRect().width : 0;
    if (b > 0) pl.style.setProperty("--pl-reiter", rem(b));
    const k = pl.querySelector(".pl-kopf"), r = pl.getBoundingClientRect(), kb = k ? k.getBoundingClientRect() : null;
    if (kb && kb.height > 0) pl.style.setProperty("--pl-oben", rem(kb.bottom - r.top + 8));
    const jetzt = `${pl.style.getPropertyValue("--pl-reiter")}|${pl.style.getPropertyValue("--pl-oben")}`;
    if (jetzt !== vorher) { vorher = jetzt; try { if (window.PL_SEITE && typeof window.PL_SEITE.einsatz === "function") window.PL_SEITE.einsatz(); } catch (e) { /* ville pas prête */ } }
    decken();
  }
  messen();
  let ro = null;
  if (typeof ResizeObserver === "function") {
    ro = new ResizeObserver(() => messen());
    ro.observe(pl); const k = pl.querySelector(".pl-kopf"); if (k) ro.observe(k); const reiter = reiterVon(); if (reiter) ro.observe(reiter);
    DECKEN.forEach((s) => { const el = pl.querySelector(s); if (el) ro.observe(el); });
  } else window.addEventListener("resize", messen);
  pl.addEventListener("transitionend", (e) => { if (e.target && e.target.matches && e.target.matches(DECKEN.join(","))) decken(); });
  // PLAN 1222 (p3-karte.js, clé AN seulement) : le journal et la semaine grandissent après leur lecture — suivis eux aussi
  // Le journal peut arriver bien après la ville : l'en-tête, puis sa place, sont observés dès qu'ils existent.
  PL.designPlan = () => {
    const gesehen = new WeakSet(), k = pl.querySelector(".pl-kopf"), mo = typeof MutationObserver === "function" ? new MutationObserver(() => folgen()) : null;
    const folgen = () => {
      if (ro) pl.querySelectorAll(".pl-seit-platz,.pl-seit-platz>*,.vm-leiste,.vm-modi,.pl-zeit").forEach((n) => ro.observe(n));
      [k, ...pl.querySelectorAll(".pl-seit-platz,.vm-leiste")].forEach((n) => { if (mo && n && !gesehen.has(n)) { gesehen.add(n); mo.observe(n, { childList: true }); } });
      messen();
    };
    folgen();
    let ruht = null; window.addEventListener("scroll", () => { clearTimeout(ruht); ruht = setTimeout(() => { if (pl.isConnected) decken(); }, 160); }, { passive: true });   // la page défile sous ce qui flotte
  };
  PL.designMessen = messen; PL.designDecken = decken;
})();
