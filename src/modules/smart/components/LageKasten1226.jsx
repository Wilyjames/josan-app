// ============================================================
//  LA LAGE AU TÉLÉPHONE : CHAQUE LONG BLOC GARDE SA BOÎTE (26.12.2026 ; ordre du Chef du 24.12., « les longues listes gardent leur boîte »).
//  Mesuré à 390, Geschäftsführung : 34 800 px de haut (31 950 le 22.12.). Un bloc plus haut que GRENZE montre son titre, son nombre et ses premières
//  lignes ; « Alles zeigen » l'ouvre en entier, avec le nombre de lignes qu'il contient ; « Weniger zeigen » le remet. Rien n'est retiré ni renommé.
//  Ce qui est à décider (OFFEN) reste ouvert. Au bureau, à l'impression : rien ne change.
//  Un geste qui mène dans une boîte (une tuile, un lien, la touche Tab) l'ouvre d'abord. Le choix se garde sur l'appareil, comme celui des autres
//  blocs (oui ou non par bloc, rien d'autre). Un bloc sans liste ne dit pas combien il cache : il reste entier.
//  Seul l'affichage : rien n'est lu, rien n'est écrit. Le style : lageKasten1226.css.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { falteAnmelden, falteGemerkt, falteMerken } from "../../../lib/hotfixEntlasten1215.js";
import "../lageKasten1226.css";

const GRENZE = 330, TELEFON = "(max-width:620px)", RUHE = 120, KNOPF = 48, HOCH = [92, 176];
/** À décider : jamais en boîte. */
const OFFEN = new Set(["start.aufgaben", "lage.heute-zuerst", "lage.relais", "start.erledigen", "lage.kosten-fehlen"]);
const geholt = new Set();   // ouvert par un lien ou la touche Tab : pour cette visite, sans le garder
const istAuf = (name) => falteGemerkt(`lage.kasten.${name}`) ?? geholt.has(name);

const nameVon = (el, i) => el.getAttribute("data-anker") || el.id || el.getAttribute("aria-labelledby") || `block-${i}`;
/** Les blocs de la page : les enfants du reste de la Lage ; une rangée de deux cartes compte pour deux blocs. */
function bloeckeVon(wurzel) {
  const rest = wurzel && (wurzel.querySelector('[data-anker="lage.rest"]'));
  return rest ? [...rest.children].flatMap((e) => (e.classList.contains("sx-raster") ? [...e.children] : [e])).filter((e) => !OFFEN.has(e.getAttribute("data-anker"))) : [];
}
/** Les lignes que le bloc contient : celles d'une liste ou d'un tableau, une ligne qui en porte d'autres ne compte pas. */
const zeilenIn = (el) => [...el.querySelectorAll("li,tbody>tr")].filter((z) => !z.querySelector("li,tr") && z.textContent.trim()).length;

/** Où couper : le plus bas possible entre deux lignes ; jamais dans une ligne de texte ni dans une petite carte. En px depuis le haut du bloc. */
function schnittVon(el) {
  const oben = el.getBoundingClientRect().top, tief = HOCH[1] + 60, teile = [], doc = el.ownerDocument, stil = doc.defaultView.getComputedStyle;
  const dazu = (r) => { const a = r.top - oben, z = r.bottom - oben; if (r.width > 0 && z - a > 1 && a < tief) teile.push([a, z]); };
  const lauf = doc.createTreeWalker(el, 5), bereich = doc.createRange();
  for (let n = lauf.nextNode(); n; n = lauf.nextNode()) {
    if (n.nodeType === 3) { if (n.data.trim() && !n.parentElement.closest(".lk-knopf")) { bereich.selectNodeContents(n); for (const r of bereich.getClientRects()) dazu(r); } continue; }
    const r = n.getBoundingClientRect(); if (r.height > 220 || r.height < 8 || r.top - oben > tief || n.closest(".lk-knopf")) continue;
    const c = stil(n); if (n.matches("svg,button,input,img") || c.borderTopWidth !== "0px" && c.borderLeftWidth !== "0px" || !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(c.backgroundColor)) dazu(r);
  }
  const frei = (y) => teile.every(([a, z]) => y <= a + 1 || y >= z - 1);
  for (let y = HOCH[1]; y >= HOCH[0]; y -= 2) if (frei(y) && frei(y - 4)) { const letzte = Math.max(0, ...teile.filter(([, z]) => z <= y + 1).map(([, z]) => z)); return Math.round(Math.max(HOCH[0], Math.min(y, letzte + 6))); }
  return 148;
}

export default function LageKasten({ children }) {
  const wurzel = useRef(null), jetzt = useRef([]), [kaesten, setKaesten] = useState([]);
  const stellen = (el, name, auf, merken = false) => { if (auf) geholt.add(name); else geholt.delete(name); if (merken) falteMerken(`lage.kasten.${name}`, auf); setKaesten((alt) => alt.map((k) => (k.el === el ? { ...k, auf } : k))); };
  const stellenRef = useRef(stellen); useEffect(() => { stellenRef.current = stellen; });
  useEffect(() => {
    const w = wurzel.current; if (!w || typeof window === "undefined" || !window.matchMedia || typeof MutationObserver === "undefined") return undefined;
    const schmal = window.matchMedia(TELEFON); let uhr = 0;
    const messen = () => {
      uhr = 0;
      const neu = schmal.matches ? bloeckeVon(w).map((el, i) => ({ el, name: nameVon(el, i), hoch: el.scrollHeight })).filter((k) => k.hoch > GRENZE).map(({ el, name }) => ({ el, name, zahl: zeilenIn(el), auf: istAuf(name) })).filter((k) => k.zahl > 1).map((k) => ({ ...k, hoch: schnittVon(k.el) + KNOPF })) : [];
      const alt = jetzt.current;
      if (alt.length === neu.length && alt.every((k, i) => k.el === neu[i].el && k.zahl === neu[i].zahl && k.auf === neu[i].auf && k.hoch === neu[i].hoch)) return;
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
    for (const k of kaesten) { k.el.setAttribute("data-kasten", k.auf ? "auf" : "zu"); k.el.style.setProperty("--lk-hoch", `${k.hoch / 16}rem`); }
    return () => { for (const k of kaesten) { k.el.removeAttribute("data-kasten"); k.el.style.removeProperty("--lk-hoch"); } };
  }, [kaesten]);
  return (
    <div className="lgn-alles" data-anker="lage.alles" ref={wurzel}>
      {children}
      {kaesten.map((k) => createPortal(
        <button type="button" className="lk-knopf" data-geste="lage-kasten" aria-expanded={k.auf} onClick={() => { stellen(k.el, k.name, !k.auf, true); if (k.auf) k.el.scrollIntoView?.({ block: "nearest" }); }}>
          {k.auf ? tt("Weniger zeigen") : <>{tt("Alles zeigen")}<small> · {k.zahl} {tt("Zeilen")}</small></>}
        </button>, k.el, k.name))}
    </div>
  );
}
