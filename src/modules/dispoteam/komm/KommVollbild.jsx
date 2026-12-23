// ============================================================
//  KOMM-11 · 08.11.2026 — TEAM EN PLEIN ÉCRAN AUTOMATIQUE AU BUREAU (décision de Proprietaire, 19:26Z).
//  « c'est la centrale de communication de l'app, côté Dispo… il doit avoir tout l'espace nécessaire ».
//
//  · Dès que Team est ouvert au bureau (≥ 761 × 600, la même borne que la Kopfleiste en une rangée,
//    kommRahmen.css), la barre latérale, la Kopfleiste et la bande Kommunikation se masquent, sans clic :
//    <html data-komm-voll>. Les trois colonnes de Team prennent toute la fenêtre.
//  · Sortie toujours visible, compacte, en tête de la colonne de gauche : « ⤡ Zurück » ; Échap fait pareil
//    (sauf si un menu, une fenêtre, un sélecteur ou le bloc du haut de Team est ouvert : Échap le ferme d'abord). Jamais
//    d'impasse : le menu revient, et « ⤢ Vollbild » ramène le plein écran.
//  · La cloche (son compte) et les non-lus des autres modules restent visibles en pastilles à côté de la
//    sortie : lus dans la Kopfleiste et la barre latérale, qui restent montées (masquées seulement).
//  · Téléphone (KOMM-12, ordre de Proprietaire 09.11) : plein écran AUSSI — l'en-tête (☰ Team, cloches) et la bande
//    Kommunikation se masquent ; la barre du bas reste (Mehr). La sortie « ⤡ Zurück » est rendue aussi (compacte).
//  · HOTFIX 11.11 14:55Z : plus de mémoire — chaque ouverture de Team repart en plein écran (menu caché).
// ============================================================
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { Ic } from "./kommTeile.jsx";
import { BUREAU, VERLANGT } from "./vollbildWunsch.js"; import { useKommReiter } from "./kommReiter1223.js";
const ATTR = "data-komm-voll";
// Ce qu'Échap doit fermer AVANT de quitter le plein écran.
const OFFEN = '#komm-maquette :is([role=menu],[role=dialog],[role=listbox],.km-pop,.km-menu,.menu,.emo,.pop):not([hidden]), .modal-bg [role=dialog]';

const mq = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(BUREAU) : null);
// HOTFIX 10.11 (Proprietaire, téléphone : « quand on ouvre Team Disposition ça doit prendre tout l'écran, même l'entête doit
// disparaître, il ne doit y avoir que Team ») : au téléphone, Team s'ouvre TOUJOURS en plein écran — un « Zurück » d'avant
// (gardé pour la session de l'onglet) ne le retient plus ; au bureau, le choix de la session reste.
// HOTFIX 11.11 (14:55Z, Proprietaire : « le Team Dispo DE FAÇON STANDARD : le menu caché. Celui qui veut voir les menus d'en haut
// doit cliquer au préalable ») : chaque ouverture de Team repart en Vollbild, au bureau comme au téléphone ; « Zurück » / Échap
// montrent les menus pour CETTE ouverture seulement (plus de sessionStorage).
const lesen = () => true;

// Les pastilles : la cloche de la Kopfleiste (« Benachrichtigungen (10) ») et la somme des pastilles de la barre latérale,
// Kommunikation exceptée (ce module-ci). Relues quand la coque change (MutationObserver), jamais à la frappe.
function zaehlen() {
  if (typeof document === "undefined") return { glocke: 0, module: 0 };
  const b = document.querySelector(".mainbar .nbell[aria-label]");
  const glocke = b ? Number((/\((\d+)\)/.exec(b.getAttribute("aria-label")) || [])[1]) || 0 : 0;
  let module = 0;
  for (const e of document.querySelectorAll(".side [data-view] .badge")) {
    const v = e.closest("[data-view]").getAttribute("data-view");
    if (v === "showroom") continue;
    module += Number(e.textContent.trim()) || 0;
  }
  return { glocke, module };
}

// La remise à zéro des cadres + la remesure de la coque (KOMM-12, HOTFIX Team CSS 11.11) : voir son appel dans useKommVollbild.
function cadresZuruecksetzen() {
  if (typeof document === "undefined") return;
  for (const e of document.querySelectorAll(".shell, .shell>.main, .shell .content, #komm-maquette, #komm-maquette .app")) if (e.scrollLeft) e.scrollLeft = 0;
  if (typeof window !== "undefined" && window.scrollX) window.scrollTo(0, window.scrollY);
  // HOTFIX Team CSS 11.11 (Proprietaire : « hotfix css Team dispo (computer et tel) c est une catastrophe » ; faute 6hw7) : la hauteur
  // de Team (useResthoehe, KommTeam.jsx) ne se remesurait qu'au montage et au resize — après « Zurück » elle gardait celle du plein
  // écran (1440×900 : 900 px posés à 57 px, la page défilait de 57 px, la bande sombre sortait, boutons du haut blanc sur blanc).
  // L'attribut est déjà posé/retiré (effet déclaré plus haut) : on demande la remesure sur la coque à jour.
  if (typeof window !== "undefined" && typeof Event === "function") window.dispatchEvent(new Event("resize"));
}

function useKommVollbild() {
  const [voll, setVoll] = useState(lesen);
  const [bureau, setBureau] = useState(() => { const m = mq(); return !!(m && m.matches); });
  const setzen = (x) => setVoll(x);
  // Le bouton Team de la Kopfleiste, Team déjà ouvert menus visibles : retour au Vollbild sur place.
  useEffect(() => { const f = () => setVoll(true); window.addEventListener(VERLANGT, f); return () => window.removeEventListener(VERLANGT, f); }, []);
  useEffect(() => { const m = mq(); if (!m) return undefined; const f = () => setBureau(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  // KOMM-12 (Proprietaire, 09.11 : « enlève dans la version mobile l'entête… la version mobile doit être par défaut en
  // vollmodus ») : le plein écran vaut AUSSI au téléphone. La barre « ⤡ Zurück » reste un geste de bureau ; au
  // téléphone la barre du bas (Team · Unterkunft · Mehr) reste visible et sert de sortie.
  const an = voll; useKommReiter(an);   // A5 (23.12, clé komm:reiter_sichtbar_1223) : au bureau, les onglets restent
  useLayoutEffect(() => {
    if (!an || typeof document === "undefined") return undefined;
    document.documentElement.setAttribute(ATTR, "");
    return () => document.documentElement.removeAttribute(ATTR);
  }, [an]);
  useEffect(() => {
    if (!an) return undefined;
    // En capture : l'état AVANT que Team ferme son menu sur la même touche ; en bulle : sortie seulement si personne n'a pris la
    // touche (le bloc du haut de Team, un menu, une fenêtre la marquent ou étaient ouverts).
    let offen = false;
    const vorher = (e) => { offen = e.key === "Escape" && !!document.querySelector(OFFEN); };
    const taste = (e) => { if (e.key !== "Escape" || e.defaultPrevented || offen) return; setzen(false); };
    window.addEventListener("keydown", vorher, true);
    window.addEventListener("keydown", taste);
    return () => { window.removeEventListener("keydown", vorher, true); window.removeEventListener("keydown", taste); };
  }, [an]);
  // KOMM-12 (Proprietaire, 09.11 : « quand on active et désactive le Vollbild, à un moment ça donne ça » — tout poussé à gauche) :
  // un conteneur de la coque gardait un défilement HORIZONTAL d'avant la bascule. Chaque bascule le remet à zéro.
  // 12.11 · M3.perf-team-rendu (vitesse ressentie) : AU MONTAGE, ce travail (lecture de scrollLeft sur 5 cadres = mise en page
  // forcée, puis un « resize » que tous les écouteurs de l'app remesurent) tombait DANS le commit de l'ouverture de Team, avant
  // la première image. useResthoehe (KommTeam, le parent) n'est même pas encore abonné à ce moment-là (les effets de l'enfant
  // passent d'abord) et se mesure de lui-même à son montage. Au montage, on le fait donc à l'image SUIVANTE ; à chaque
  // BASCULE (Zurück / Vollbild), comme avant, tout de suite.
  const montage = useRef(true);
  useLayoutEffect(() => {
    if (typeof document === "undefined") return undefined;
    if (montage.current && typeof requestAnimationFrame === "function") {
      montage.current = false;
      let fait = false;
      const id = requestAnimationFrame(() => { fait = true; cadresZuruecksetzen(); });
      // Démonté avant l'image (ou le double passage de StrictMode) : rien n'a été fait, le prochain passage est encore un montage.
      return () => { if (!fait) { if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(id); montage.current = true; } };
    }
    montage.current = false;
    cadresZuruecksetzen();
    return undefined;
  }, [an]);

  // 09.11 · KOMM-12 (Proprietaire : « quand on met le Vollbild, à un moment ça bugue » — la page glisse à gauche, la liste coupée) :
  // un focus ou un scrollIntoView faisait défiler EN TRAVERS un cadre qui ne doit jamais l'être. Tant que le plein écran est là,
  // tout défilement horizontal de ces cadres est rendu à 0 au moment même (les bandes faites pour glisser — rail, puces — gardent le leur).
  useEffect(() => {
    if (!an || typeof document === "undefined") return undefined;
    const CADRES = "html, body, .shell, .shell>.main, .shell .content, #komm-maquette, #komm-maquette .app, #komm-maquette #left, #komm-maquette #chat, #komm-maquette #right";
    const f = (e) => {
      const t = e.target === document ? document.scrollingElement : e.target;
      if (t && t.scrollLeft && t.matches && t.matches(CADRES)) t.scrollLeft = 0;
      if (typeof window !== "undefined" && window.scrollX) window.scrollTo(0, window.scrollY);
    };
    document.addEventListener("scroll", f, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", f, { capture: true });
  }, [an]);
  return { an, bureau, voll, setzen };
}

// Le titre de la colonne se décale de la largeur réelle de la sortie + pastilles (elles varient avec les comptes).
function breite(el) {
  if (!el || typeof ResizeObserver !== "function") return undefined;
  const links = el.parentElement;
  const ro = new ResizeObserver(() => links.style.setProperty("--team-voll-breite", Math.ceil(el.offsetLeft + el.offsetWidth) + "px"));
  ro.observe(el);
  return () => { ro.disconnect(); links.style.removeProperty("--team-voll-breite"); };
}

export default function VollbildLeiste() {
  const { an, bureau, setzen } = useKommVollbild();
  const [z, setZ] = useState(zaehlen);
  useEffect(() => {
    if (!bureau || typeof MutationObserver !== "function") return undefined;
    const neu = () => setZ((alt) => { const n = zaehlen(); return n.glocke === alt.glocke ? alt : n; });
    neu();
    const mo = new MutationObserver(neu);
    for (const q of [".side", ".mainbar"]) { const e = document.querySelector(q); if (e) mo.observe(e, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-label"] }); }
    return () => mo.disconnect();
  }, [bureau]);
  // KOMM-12 (Proprietaire, 09.11 : « il n'y a pas un bouton Zurück pour sortir du Vollbild sur le tel ») : la sortie
  // existe AUSSI au téléphone, compacte, en tête de la liste ; « Vollbild » l'y ramène. La cloche reste au bureau.
  return (
    <div className="km-voll" data-anker="team.vollbild" data-telefon={bureau ? undefined : ""} ref={breite}>
      <button type="button" className="km-voll-knopf" onClick={() => setzen(!an)} data-anker={an ? "team.vollbild.zurueck" : "team.vollbild.an"}
        aria-label={an ? tt("Zurück zum Menü (Vollbild verlassen)") : tt("Team im Vollbild")} title={an ? tt("Zurück zum Menü · Esc") : tt("Team im Vollbild")}>
        <Ic n={an ? "back" : "plus"} /><span>{an ? tt("Zurück") : tt("Vollbild")}</span>
      </button>
      {bureau && an && z.glocke > 0 && <span className="km-voll-pille" title={tt("Benachrichtigungen")} aria-label={tt("Benachrichtigungen") + ": " + z.glocke} data-anker="team.vollbild.glocke"><Ic n="bell" />{z.glocke}</span>}
      {/* 09.11 · Vollbild ③ (capture de prod de Proprietaire) : un seul compteur clair — la cloche ; la somme brute des autres modules (192/1180) est retirée. */}
    </div>
  );
}
