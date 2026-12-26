// ============================================================
//  LA LAGE AU TÉLÉPHONE : CHAQUE LONG BLOC GARDE SA BOÎTE (26.12.2026 ; ordre du Chef du 24.12., « les longues listes gardent leur boîte »).
//  Mesuré à 390, Geschäftsführung : 34 800 px de haut (31 950 le 22.12.). Un bloc plus haut que GRENZE montre son titre, son nombre et ses premières
//  lignes ; « Alles zeigen » l'ouvre en entier, avec le nombre de lignes qu'il contient ; « Weniger zeigen » le remet. Rien n'est retiré ni renommé.
//  Ce qui est à décider (OFFEN) reste ouvert. Au bureau, à l'impression : rien ne change.
//  Un geste qui mène dans une boîte (une tuile, un lien, la touche Tab) l'ouvre d'abord. Le choix tient tant que l'app est ouverte.
//  Seul l'affichage : rien n'est lu, rien n'est écrit. Le style : lageKasten1226.css.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { falteAnmelden } from "../../../lib/hotfixEntlasten1215.js";
import "../lageKasten1226.css";

export const GRENZE = 330, TELEFON = "(max-width:620px)", RUHE = 120;
/** À décider : jamais en boîte. */
const OFFEN = new Set(["start.aufgaben", "lage.heute-zuerst", "lage.relais", "start.erledigen", "lage.kosten-fehlen"]);
const offeneKaesten = new Set();

const nameVon = (el, i) => el.getAttribute("data-anker") || el.id || el.getAttribute("aria-labelledby") || `block-${i}`;
/** Les blocs de la page : les enfants du reste de la Lage ; une rangée de deux cartes compte pour deux blocs. */
export function bloeckeVon(wurzel) {
  const rest = wurzel && (wurzel.querySelector('[data-anker="lage.rest"]'));
  return rest ? [...rest.children].flatMap((e) => (e.classList.contains("sx-raster") ? [...e.children] : [e])).filter((e) => !OFFEN.has(e.getAttribute("data-anker"))) : [];
}
/** Les lignes que le bloc contient : celles d'une liste ou d'un tableau, une ligne qui en porte d'autres ne compte pas. */
export const zeilenIn = (el) => [...el.querySelectorAll("li,tbody>tr")].filter((z) => !z.querySelector("li,tr") && z.textContent.trim()).length;

export default function LageKasten({ children }) {
  const wurzel = useRef(null), jetzt = useRef([]), [kaesten, setKaesten] = useState([]);
  const stellen = (el, name, auf) => { if (auf) offeneKaesten.add(name); else offeneKaesten.delete(name); setKaesten((alt) => alt.map((k) => (k.el === el ? { ...k, auf } : k))); };
  const stellenRef = useRef(stellen); useEffect(() => { stellenRef.current = stellen; });
  useEffect(() => {
    const w = wurzel.current; if (!w || typeof window === "undefined" || !window.matchMedia || typeof MutationObserver === "undefined") return undefined;
    const schmal = window.matchMedia(TELEFON); let uhr = 0;
    const messen = () => {
      uhr = 0;
      const neu = schmal.matches ? bloeckeVon(w).map((el, i) => ({ el, name: nameVon(el, i), hoch: el.scrollHeight })).filter((k) => k.hoch > GRENZE).map(({ el, name }) => ({ el, name, zahl: zeilenIn(el), auf: offeneKaesten.has(name) })) : [];
      const alt = jetzt.current;
      if (alt.length === neu.length && alt.every((k, i) => k.el === neu[i].el && k.zahl === neu[i].zahl && k.auf === neu[i].auf)) return;
      setKaesten(neu);
    };
    const bald = () => { if (!uhr) uhr = setTimeout(messen, RUHE); };
    const seher = new MutationObserver(bald); seher.observe(w, { childList: true, subtree: true, characterData: true });
    const fertig = [1500, 4000].map((ms) => setTimeout(messen, ms));   // une image, une police : aucun changement dans la page ne le dit
    // la touche Tab ou un lecteur d'écran arrive sur quelque chose sous le bord : la boîte s'ouvre
    const fokus = (e) => { const k = jetzt.current.find((x) => !x.auf && x.el.contains(e.target)); if (!k || e.target.closest(".lk-knopf")) return; if (e.target.getBoundingClientRect().bottom > k.el.getBoundingClientRect().bottom - 44 || k.el.scrollTop > 0) { k.el.scrollTop = 0; stellenRef.current(k.el, k.name, true); } };
    const abmelden = falteAnmelden({
      enthaelt: (a) => jetzt.current.some((k) => !k.auf && [...k.el.querySelectorAll("[data-anker]")].some((x) => x.getAttribute("data-anker") === a)),
      oeffnen: (a) => { for (const k of jetzt.current) if (!k.auf && [...k.el.querySelectorAll("[data-anker]")].some((x) => x.getAttribute("data-anker") === a)) stellenRef.current(k.el, k.name, true); },
    });
    w.addEventListener("focusin", fokus); window.addEventListener("resize", bald); bald();
    return () => { clearTimeout(uhr); fertig.forEach(clearTimeout); seher.disconnect(); abmelden(); w.removeEventListener("focusin", fokus); window.removeEventListener("resize", bald); };
  }, []);
  useEffect(() => {
    jetzt.current = kaesten;
    for (const k of kaesten) k.el.setAttribute("data-kasten", k.auf ? "auf" : "zu");
    return () => { for (const k of kaesten) k.el.removeAttribute("data-kasten"); };
  }, [kaesten]);
  return (
    <div className="lgn-alles" data-anker="lage.alles" ref={wurzel}>
      {children}
      {kaesten.map((k) => createPortal(
        <button type="button" className="lk-knopf" data-geste="lage-kasten" aria-expanded={k.auf} onClick={() => { stellen(k.el, k.name, !k.auf); if (k.auf) k.el.scrollIntoView?.({ block: "nearest" }); }}>
          {k.auf ? tt("Weniger zeigen") : <>{tt("Alles zeigen")}{k.zahl > 1 ? <small> · {k.zahl} {tt("Zeilen")}</small> : null}</>}
        </button>, k.el, k.name))}
    </div>
  );
}
