// 08.11.2026 · KOMM-DESIGN-9 — verdict 76dedf795d, MJ-B5a / MJ-B5b : le menu d'une bulle du fil.
//  · langDruck(onMenu) : au toucher, un appui long (≈ 450 ms, sans glisser) ouvre le menu — au téléphone et en paysage bas,
//    la feuille de la palette cache ⌄ et 🙂 (team.js, media 720 px) ; le clic qui suit l'appui long ne déclenche rien.
//  · BlasenMenue : à sa place s'il tient dans le fil ; sinon au-dessus de la bulle près du bas (dessous près du haut), toujours
//    borné à .msgs (hauteur max = celle du fil, défilement intérieur au-delà) ; Échap le ferme (et ne masque pas le bloc du haut : l'événement est marqué).
import { useEffect, useLayoutEffect, useRef } from "react";
import "./blasenMenue.css";

export default function BlasenMenue({ onZu, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current; const feld = el && el.closest(".msgs"); const blase = el && el.parentElement;
    if (!feld || !blase) return undefined;
    const setzen = () => {
      el.classList.remove("km-menu-hoch"); el.style.removeProperty("--menue-oben");
      const f = feld.getBoundingClientRect();
      el.style.setProperty("--menue-platz", Math.floor(f.height) + "px");      // jamais plus haut que le fil (défilement intérieur)
      const b = blase.getBoundingClientRect(), m = el.getBoundingClientRect();
      if (m.top >= f.top && m.bottom <= f.bottom) return;                     // il tient là où la feuille le pose
      let oben = m.bottom > f.bottom ? b.top - m.height : b.bottom;            // près du bas : au-dessus de la bulle ; près du haut : dessous
      oben = Math.min(Math.max(oben, f.top), f.bottom - m.height);             // toujours dans le fil
      el.style.setProperty("--menue-oben", Math.round(oben - b.top) + "px");
      el.classList.add("km-menu-hoch");
    };
    setzen();
    // le fil change de taille (clavier, bandeau), ou le menu grandit (« Markieren » arrive après la lecture de l'état connu) : on replace
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(setzen) : null;
    if (ro) { ro.observe(feld); ro.observe(el); }
    feld.addEventListener("scroll", setzen, { passive: true });                // le fil défile (petit écran) : le menu reste dedans
    return () => { if (ro) ro.disconnect(); feld.removeEventListener("scroll", setzen); };
  }, []);
  useEffect(() => {
    const taste = (e) => { if (e.key !== "Escape" || e.defaultPrevented) return; e.preventDefault(); if (typeof onZu === "function") onZu(); };
    // HOTFIX 10.11 (le propriétaire : « quand on ouvre cet écran, on ne peut plus en sortir ») : un toucher / clic HORS du menu le ferme,
    // comme une messagerie. Le ⌄ et le 🙂 de la même bulle restent à leur bascule (sinon : fermé ici, rouvert par leur clic).
    const dehors = (e) => {
      const el = ref.current, t = e.target;
      if (!el || !t || el.contains(t)) return;
      const zeile = el.parentElement, knopf = t.closest ? t.closest(".chev, .react-btn") : null;
      if (knopf && zeile && zeile.contains(knopf)) return;
      if (typeof onZu === "function") onZu();
    };
    window.addEventListener("keydown", taste, true);
    document.addEventListener("pointerdown", dehors, true);
    return () => { window.removeEventListener("keydown", taste, true); document.removeEventListener("pointerdown", dehors, true); };
  }, [onZu]);
  return <div ref={ref} className="menu km-menu" role="menu" data-anker="team.blase.menu">{children}</div>;
}
