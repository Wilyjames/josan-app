// ============================================================
//  MOBIL-B (30.11.2026) — LES ICÔNES DU PLAN DISENT LEUR `title` AU DOIGT.
//
//  Le Wochenplan porte son information dans des `title` : « Hinweis:
//  Zertifikat / Arbeitszeit prüfen » derrière ⚠ (`.wm-warn`), le BÜP-Schein
//  périmé derrière ⛔ (`.wm-car.wm-sperre`), « mit Fahrzeug » (`.wm-car`),
//  l'Unterkunft (`.wm-uk`), la fonction entière (`.wm-fn`, « 100 SI »), et la
//  règle du compte « bestätigt » (`.conf-pill`). Au doigt, rien de cela
//  n'apparaît (diagnostic mobile P2-5).
//
//  POURQUOI UN HÔTE ET PAS <Hinweis> DANS LA CARTE. La carte du plan est
//  elle-même un bouton (`role="button"`, `tabIndex=0`) : y poser un bouton
//  par icône ferait des contrôles imbriqués, et des dizaines d'arrêts de
//  tabulation de plus dans la semaine. Et la Plansperre est en vigueur :
//  pas une ligne de la carte ne bouge. Cet hôte, monté une fois à la racine,
//  écoute le TAP (pointeur tactile ou stylet) sur ces seules icônes — une
//  liste fermée, pas les 1 792 `title` de l'app — et montre leur `title`
//  dans la même bulle que <Hinweis>. Le tap sur l'icône est pour
//  l'information : il ne choisit pas la carte. À la souris, rien ne change
//  (le survol montre le `title`, le clic choisit la carte, comme hier). Le
//  clavier et le lecteur d'écran ont déjà la carte, son `aria-label` et le
//  `title` (description accessible).
//
//  Il n'écrit rien : il lit un attribut déjà rendu.
// ============================================================
import { useEffect, useState } from "react";
import { HinweisBlase } from "./Hinweis.jsx";
import { hinweisPlatz } from "./hinweisLogik.js";
import { TIPP_HINWEIS_WAHL } from "./hinweisTippWahl.js";

export default function HinweisTippHost() {
  const [offen, setOffen] = useState(null);   // { text, platz, el }

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    let tippen = false;
    // MOBIL-B-FIX (relecture 30.11) : l'icône touchée au pointerdown, et quand. Un tap donne
    // pointerdown → mousedown → FOCUS → click : le focus va à la carte (tabIndex=0) et son
    // `onFocus` la CHOISIT (setGewaehlt) — bloquer le seul `click` ne suffisait pas (mesuré
    // dans Chromium, banc mobil-b/hinweis-chromium). Le `focusin` de ce tap ne remonte plus.
    let ziel = null, zielT = 0;
    const tippZiel = (t) => {
      if (!t || typeof t.closest !== "function") return null;
      const el = t.closest(TIPP_HINWEIS_WAHL);
      if (!el || !String(el.getAttribute("title") || "").trim()) return null;
      // un CONTRÔLE (le bouton « Plan noch nicht gesendet » porte `.conf-pill[title]`) garde son geste
      if (el.closest("button, a[href], input, select, textarea, label, summary")) return null;
      return el;
    };
    const runter = (e) => {
      tippen = e.pointerType === "touch" || e.pointerType === "pen";
      ziel = tippen ? tippZiel(e.target) : null; zielT = Date.now();
      setOffen((o) => (o && o.el && !o.el.contains(e.target) ? null : o));
    };
    const fokus = (e) => {
      if (!ziel || Date.now() - zielT > 1500 || !e.target || typeof e.target.contains !== "function") return;
      if (e.target.contains(ziel)) e.stopPropagation();   // la carte reçoit le focus du navigateur, pas l'écran : aucun choix
    };
    const abbruch = () => { ziel = null; };
    const klick = (e) => {
      if (!tippen || !e.target || typeof e.target.closest !== "function") return;
      const el = tippZiel(e.target);
      ziel = null;
      const text = el ? String(el.getAttribute("title") || "").trim() : "";
      if (!el || !text) return;
      e.stopPropagation(); e.preventDefault();   // le tap est pour l'information : la carte ne se choisit pas
      setOffen((o) => (o && o.el === el ? null : {
        el, text, platz: hinweisPlatz(el.getBoundingClientRect(), { w: window.innerWidth, h: window.innerHeight }, { w: 300, h: 72 }),
      }));
    };
    const taste = (e) => { if (e.key === "Escape") setOffen(null); };
    const weg = () => setOffen(null);
    document.addEventListener("pointerdown", runter, true);
    document.addEventListener("pointercancel", abbruch, true);
    document.addEventListener("focusin", fokus, true);
    document.addEventListener("click", klick, true);
    document.addEventListener("keydown", taste, true);
    window.addEventListener("scroll", weg, true);
    window.addEventListener("resize", weg);
    return () => {
      document.removeEventListener("pointerdown", runter, true);
      document.removeEventListener("pointercancel", abbruch, true);
      document.removeEventListener("focusin", fokus, true);
      document.removeEventListener("click", klick, true);
      document.removeEventListener("keydown", taste, true);
      window.removeEventListener("scroll", weg, true);
      window.removeEventListener("resize", weg);
    };
  }, []);

  return offen ? <HinweisBlase id="hw-tipp" text={offen.text} platz={offen.platz} /> : null;
}
