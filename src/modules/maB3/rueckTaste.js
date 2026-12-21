// PARCOURS 004-08 — une vue ouverte par-dessus la page (la fiche d'un article, l'ancien écran) est un état React sans entrée
// d'historique : le retour du navigateur / le geste retour quittait Material pour le Plan. À l'ouverture on pose UNE entrée
// (même adresse) ; le retour la consomme et ferme la vue ; fermer par le bouton consomme la même entrée (history.back),
// pour qu'il n'en reste aucune derrière. Sans window (serveur, bancs) : la fermeture est directe.
import { useEffect, useRef } from "react";

const MARKE = "maB3Vue";
// M10-B5 (04.12.2026) — LE RETOUR MORT. La marque était la même pour toutes les feuilles et l'entrée n'était
// retirée que par la croix de la feuille : fermée autrement (clic à côté de la cloche, Échap, clic sur un avis,
// action de la feuille → setBlatt(null)), elle laissait une entrée où le Retour suivant ne faisait RIEN, une par
// ouverture ; et la croix d'une feuille posée sur une autre fermait les deux. Désormais (motif de DokumentLeser et
// teamZurueckGeste) : un identifiant par feuille ; `popstate` qui retombe sur SA entrée, à la même adresse, ne
// ferme rien ; au démontage l'entrée encore au sommet est libérée — reprise (replaceState) par une feuille ouverte
// dans le même rendu, sinon retirée (history.back) au tour suivant. Banc : __tests__/b5-rueck-taste-1204-browser.
const KENNUNG = "maB3VueId";
let zaehler = 0;
let frei = null;   // { win, id, t } : l'entrée d'une feuille démontée, en attente de reprise ou de retrait
const adresseVon = (win) => { try { return win.location ? String(win.location.href) : ""; } catch { return ""; } };
const uhr = (win) => (typeof win.setTimeout === "function" ? win : globalThis);
/** Le cœur, sans React : `win` passé. Rend { schliessen, ab }. */
export function rueckTasteEinrichten(win, zu) {
  if (!win || !win.history || !win.history.pushState || !win.addEventListener) return { schliessen: zu, ab: () => {} };
  let offen = true;
  const id = "rt" + (++zaehler) + "-" + Date.now().toString(36);
  const adresse = adresseVon(win);
  const eigen = () => { const st = win.history.state; return !!st && st[KENNUNG] === id && adresseVon(win) === adresse; };
  try {
    const st = win.history.state;
    if (frei && frei.win === win && st && st[KENNUNG] === frei.id && typeof win.history.replaceState === "function") {
      uhr(win).clearTimeout(frei.t); frei = null;
      win.history.replaceState({ ...st, [MARKE]: true, [KENNUNG]: id }, "");
    } else win.history.pushState({ ...(st || {}), [MARKE]: true, [KENNUNG]: id }, "");
  } catch { return { schliessen: zu, ab: () => {} }; }
  const pop = () => { if (!offen || eigen()) return; offen = false; win.removeEventListener("popstate", pop); zu(); };
  win.addEventListener("popstate", pop);
  return {
    schliessen: () => { if (offen && eigen()) win.history.back(); else if (offen) { offen = false; win.removeEventListener("popstate", pop); zu(); } },
    ab: () => {
      if (!offen) return;
      offen = false; win.removeEventListener("popstate", pop);
      if (!eigen()) return;   // l'app a déjà écrit une autre adresse : on n'y touche pas
      const e = { win, id };
      e.t = uhr(win).setTimeout(() => { if (frei === e) frei = null; if (eigen()) win.history.back(); }, 0);
      frei = e;
    },
  };
}
/** `offen` : la vue est-elle ouverte ; `zu` : la fermer. Rend la fonction à poser sur le bouton de retour de la vue. */
export function useRueckTaste(offen, zu) {
  const zuRef = useRef(zu); const h = useRef(null);
  useEffect(() => { zuRef.current = zu; });
  useEffect(() => {
    if (!offen) return undefined;
    const r = rueckTasteEinrichten(typeof window !== "undefined" ? window : null, () => zuRef.current && zuRef.current());
    h.current = r;
    return () => { r.ab(); h.current = null; };
  }, [offen]);
  // PR-ma-f-03 (11.11) : une fermeture simple (les refs ne se lisent qu'à l'appel), sans useCallback — des bancs appellent
  // les feuilles comme de simples fonctions, React simulé par useEffect/useRef/useState seulement.
  return () => { if (h.current) h.current.schliessen(); else if (zuRef.current) zuRef.current(); };
}
