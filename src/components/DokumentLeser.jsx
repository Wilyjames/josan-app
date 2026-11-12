// ============================================================
//  08.10.2026 · Wortlaut 475 — LIRE LE DOCUMENT EN ENTIER AVANT DE SIGNER.
//
//  « Au moment de la signature le sakra comme le bauüberwacher doivent
//  pouvoir voir le leistungsnachweis dans toute sa taille ..il doit pouvoir
//  bien lire le leistungsnachweis de facon vollständigt » (le propriétaire, CEO,
//  08.10.2026 à 4 h 26, sur une capture du mode client en production :
//  l'original rendu en vignette de la largeur du téléphone, illisible).
//
//  CE QU'ÉTAIT « VERGRÖSSERN ». Un drapeau qui passait les images des pages
//  à 200 % de largeur dans un bandeau défilant à l'horizontale : la même
//  image de 1 200 pixels, étirée, ni pinçable, ni nette, sans la zone à
//  signer, et toujours enfermée dans la colonne du mode client.
//
//  CE QU'EST CE LECTEUR, LE MÊME POUR LES TROIS CHEMINS DE LA SIGNATURE
//  (le client sur l'appareil de la Sakra, la Sakra depuis sa Mappe, la
//  Disposition) :
//   · plein écran au téléphone, un grand dialogue au bureau ;
//   · la feuille se pince et se déplace au doigt (pointer events, aucune
//     bibliothèque), la molette et le glisser à la souris ;
//   · deux zooms par boutons : la largeur de l'écran (on lit ligne à ligne,
//     c'est l'échelle d'ouverture) et la page entière ;
//   · le paysage est proposé par une phrase quand la feuille est couchée et
//     l'appareil debout, et la vue suit l'orientation ;
//   · page par page quand il y en a plusieurs ;
//   · NETTE à tout agrandissement : la pièce reste ouverte et la page se
//     repeint par pdf.js à la largeur où elle se montre (`pdfLeserOeffnen`) ;
//     l'image de l'aperçu ne sert que le temps de cette peinture ;
//   · la zone à signer dessinée sur la feuille, à la place que le PDF lui
//     donne (la même table, `unterschriftFelder.js`, la même conversion,
//     `vorlageFeld.js`) ;
//   · le pad de signature s'ouvre depuis ici, par un bouton de 44 pixels :
//     le lecteur se ferme sur le pad de l'hôte, qui garde sa porte ;
//   · il se ferme par son bouton, par Échap, et par le geste retour (une
//     entrée d'historique à la même adresse, retirée à la fermeture).
//
//  CE QU'IL NE FAIT PAS. Il ne signe rien, n'écrit rien, ne fabrique aucune
//  pièce : il montre la pièce que l'hôte a déjà peinte. Sans page, il le DIT
//  (clause 449 : la maison n'invente pas de feuille quand l'original manque).
//
//  08.10.2026 · WORTLAUT 507 — « surtout au niveau de unterschreiben le
//  leistungsnachweis ca beugue..on arrive pas a scroller » (le propriétaire, CEO,
//  12 h 58, sur son téléphone). MESURÉ à 390 x 844 en émulation tactile : la
//  feuille était posée en `position:absolute` et déplacée par `transform`
//  depuis des pointer events, sous `touch-action:none` ; chaque mouvement du
//  doigt passait par un rendu React, et une feuille couchée ouverte à la
//  hauteur de l'écran ne bougeait pas du tout sous un glissé vertical
//  (translate(0px, 0px) avant et après le geste). Le corps du lecteur est
//  maintenant un VRAI défileur (`.dle-flaeche` : overflow auto, touch-action
//  pan-x pan-y, défilement natif avec son inertie) et la feuille un bloc de
//  la taille de l'échelle, centré quand il est plus étroit. Le zoom vit dans
//  les boutons (largeur, page entière, plus, moins), Ctrl + molette, et le
//  pinçage à deux doigts quand le navigateur le laisse passer. Le verrou
//  `.dle-offen` est COMPTÉ : deux lecteurs ouverts ne le retirent qu'au
//  dernier démontage, et il ne survit à aucun démontage.
// ============================================================
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../i18n.js";
import { pdfLeserOeffnen, leserMalBreite } from "../lib/dokument/geraet.js";
import { KEIN_ORIGINAL_TEXT } from "../lib/dokument/nurOriginal.js";
import { feldSeitenIndex } from "../lib/dokument/original/unterschriftFelder.js";
import { feldInProzent } from "./vorlageFeld.js";
import {
  LESER_ZOOM, leserModus, leserSkala, leserGrenzen, leserBegrenzen, leserQuer,
  leserSeiteSicher,
} from "./leserGeometrie.js";

const MAL_PAUSE_MS = 180;
/** Le pas des boutons plus et moins : un quart de plus, un quart de moins. */
const LESER_ZOOM_SCHRITT = 1.25;

import { dleVerrouNehmen } from "./leserVerrou.js"; import { leserFokusNehmen } from "./leserFokus.js";

// Le voile se pose sur `document.body`, comme celui du mode client : un
// `position: fixed` posé plus bas se ferait recadrer par le premier ancêtre
// à `transform` (n°301), et le lecteur ne couvrirait plus tout l'écran.
function Portal({ children }) {
  return typeof document !== "undefined" && document.body ? createPortal(children, document.body) : children;
}

/**
 *    seiten           les pages que l'hôte a peintes (`pdfAnsehen`) :
 *                     [{ nr, bild, pdfBreite, pdfHoehe }]
 *    datei            la pièce elle-même, pour la repeindre nette ; absente,
 *                     le lecteur montre les images de l'aperçu
 *    feld, zoneLabel  la zone à signer (`unterschriftFeld`), ou rien
 *    titel            ce que l'en-tête nomme
 *    fehltText        ce que l'écran dit quand aucune page n'est là
 *    onSchliessen     ()
 *    onUnterschreiben () : ouvre le pad de l'hôte ; absent, pas de bouton
 *    unterschreibenText, unterschreibenNein (motif quand le bouton refuse)
 *    t                le traducteur (le mode client passe l'allemand d'office)
 */
export default function DokumentLeser({
  seiten = null, datei = null, feld = null, zoneLabel = "", titel = "",
  fehltText = KEIN_ORIGINAL_TEXT, onSchliessen = null, onUnterschreiben = null,
  unterschreibenText = "Hier unterschreiben", unterschreibenNein = "", startSeite = null, t = tt,
  // 08.10.2026 · Wortlaut 513 — LE PAD PAR-DESSUS LA FEUILLE. L'hôte passe le
  // pad déjà ouvert (nom, trait, « Fertig ») : il se pose sous la feuille au
  // téléphone debout, à sa droite en paysage (bloc 513 de styles.js), et il
  // remplace la barre « Hier unterschreiben ». Le lecteur ne sait pas ce
  // que le pad fait : il le montre, et garde la feuille lisible au-dessus.
  pad = null,
  // 513 — le trait déjà tracé, montré DANS la case de la feuille pendant que
  // le Bauüberwacher signe (comme VorlageUnterschrift le fait sur la vignette).
  feldBild = null,
}) {
  const liste = Array.isArray(seiten) ? seiten.filter(Boolean) : [];
  const zoneIdx = feld ? feldSeitenIndex(feld) : -1;
  const [idx, setIdx] = useState(() => {
    const s = Number.isInteger(startSeite) ? startSeite : 0;
    return Math.min(Math.max(0, s), Math.max(0, liste.length - 1));
  });
  // BUGS-947 · JOSAN-V2-F23 — LA BORNE SE POSE À L'USAGE, PAS SEULEMENT À LA
  // NAISSANCE. `idx` n'était borné que dans l'initialiseur de `useState` :
  // quand l'hôte repasse une liste de pages PLUS COURTE (une version relue,
  // un aperçu qui se vide, un Leistungsnachweis de trois feuilles devenu
  // d'une seule), l'index d'avant survit, `liste[idx]` rend `undefined`, et
  // `seite.bild` LÈVE au rendu : le lecteur plein écran disparaît sur un
  // écran blanc, au moment où quelqu'un allait signer. Tout ce qui suit lit
  // `idxSicher` ; `idx` ne sert plus qu'à l'écrire.
  const idxSicher = leserSeiteSicher(idx, liste.length);
  const seite = liste[idxSicher] || null;
  const PB = seite ? Number(seite.pdfBreite) || Number(seite.breite) || 0 : 0;
  const PH = seite ? Number(seite.pdfHoehe) || Number(seite.hoehe) || 0 : 0;

  const flaecheRef = useRef(null);
  const scharfRef = useRef(null);
  const [fenster, setFenster] = useState({ w: 0, h: 0 });
  const [modus, setModus] = useState(LESER_ZOOM.AUTO);
  // L'échelle que le pinçage ou les boutons plus et moins ont laissée ; les
  // zooms de bouton, eux, se CALCULENT de la fenêtre à chaque rendu :
  // l'appareil tourne, la vue suit. La position, elle, est celle du défileur
  // natif (scrollLeft, scrollTop) : aucun état React ne la porte (507).
  const [frei, setFrei] = useState(0);
  const ansicht = (() => {
    if (!(fenster.w > 0) || !(PB > 0)) return { s: 0 };
    if (modus !== LESER_ZOOM.FREI) return { s: leserSkala(modus, fenster, PB, PH) };
    return { s: leserBegrenzen(frei, leserGrenzen(fenster, PB, PH)) };
  })();
  // Le point du défileur à garder sous le doigt (ou au centre) quand l'échelle
  // change : posé par le geste, consommé après le rendu suivant.
  const halten = useRef(null);
  useLayoutEffect(() => {
    const el = flaecheRef.current;
    const h = halten.current;
    if (!el || !h || !(h.s1 > 0) || !(h.s0 > 0)) { halten.current = null; return; }
    halten.current = null;
    const k = h.s1 / h.s0;
    el.scrollLeft = (h.links + h.px) * k - h.px;
    el.scrollTop = (h.oben + h.py) * k - h.py;
  });
  const zoomAuf = (s1, punkt) => {
    const el = flaecheRef.current;
    const { fenster: f, PB: b, PH: h } = lageRef.current;
    const s0 = ansichtRef.current.s;
    const ziel = leserBegrenzen(s1, leserGrenzen(f, b, h));
    if (!(s0 > 0) || Math.abs(ziel - s0) < 1e-6) return;
    const p = punkt || { x: f.w / 2, y: f.h / 2 };
    halten.current = { s0, s1: ziel, px: p.x, py: p.y, links: el ? el.scrollLeft : 0, oben: el ? el.scrollTop : 0 };
    setModus(LESER_ZOOM.FREI);
    setFrei(ziel);
  };
  // La peinture nette posée : sa page et sa largeur en pixels.
  const [scharfStand, setScharfStand] = useState({ seite: -1, breite: 0 });
  const scharf = scharfStand.seite === idxSicher ? scharfStand.breite : 0;
  const ansichtRef = useRef(ansicht);
  const lageRef = useRef({ fenster, PB, PH });
  const schliessenRef = useRef(onSchliessen);
  useEffect(() => {
    ansichtRef.current = ansicht;
    lageRef.current = { fenster, PB, PH };
    schliessenRef.current = onSchliessen;
  });

  // ---- LE GESTE RETOUR. Une entrée à la même adresse : le retour la retire
  // et ferme le lecteur ; la fermeture par le bouton la retire elle-même.
  // L'adresse ne change pas, les écouteurs de la navigation relisent donc le
  // même chemin et ne bougent rien.
  useEffect(() => {
    if (typeof window === "undefined" || !window.history || typeof window.history.pushState !== "function") return undefined;
    const marke = "leser-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    try { window.history.pushState({ ...(window.history.state || {}), dokumentLeser: marke }, ""); } catch { return undefined; }
    const zurueck = () => {
      const st = window.history.state;
      if (st && st.dokumentLeser === marke) return;
      if (typeof schliessenRef.current === "function") schliessenRef.current();
    };
    window.addEventListener("popstate", zurueck);
    return () => {
      window.removeEventListener("popstate", zurueck);
      try {
        const st = window.history.state;
        if (st && st.dokumentLeser === marke) window.history.back();
      } catch { /* historique refusé */ }
    };
  }, []);

  // ---- LA PAGE DERRIÈRE NE DÉFILE PAS tant qu'UN lecteur est ouvert (507 :
  // le verrou est compté, et rendu à chaque démontage).
  useEffect(() => dleVerrouNehmen(), []); const mitPad = useRef(!!pad); useEffect(() => leserFokusNehmen(typeof document !== "undefined" ? document : null, { mitPad: mitPad.current }), []);   // mod-components 15 : le dialogue prend le focus et le rend (leserFokus.js) — jamais avec un pad

  // ---- Échap ferme, les flèches tournent les pages (au bureau).
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const taste = (e) => {
      if (e.key === "Escape") { if (!e.defaultPrevented && typeof schliessenRef.current === "function") schliessenRef.current(); }   // REV-COMPONENTS 4 : Échap déjà pris par une question au-dessus
      // BUGS-947 · S008-2 — LES TOUCHES TOURNENT LA PAGE COMME LES BOUTONS.
      // `setIdx` seul laissait le zoom où le pinçage l'avait mis : la page
      // neuve s'ouvrait au milieu de la feuille précédente, agrandie, alors
      // que les boutons (`blaettern`) la posent à la largeur de l'écran et
      // en haut. Deux gestes pour le même acte, deux résultats.
      // Et le PAS SE COMPTE DEPUIS LA PAGE MONTREE, pas depuis un `idx`
      // perime. La borne du F23 protege la LECTURE ; sans elle ici, la
      // touche partait encore de l'index d'avant : sur un `idx` de 5 devenu
      // hors liste, PageUp donnait 4, que la borne ramenait a la meme page
      // affichee — la touche avait l'air MORTE jusqu'a ce que l'index
      // revienne dans la liste, alors que PageDown, lui, retombait tout de
      // suite par son `Math.min`. Deux touches, deux comportements, pour le
      // meme index abime.
      else if (e.key === "PageDown") { setIdx((i) => Math.min(leserSeiteSicher(i, liste.length) + 1, Math.max(0, liste.length - 1))); setModus(LESER_ZOOM.AUTO); }
      else if (e.key === "PageUp") { setIdx((i) => Math.max(0, leserSeiteSicher(i, liste.length) - 1)); setModus(LESER_ZOOM.AUTO); }
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [liste.length]);

  // ---- LA FENÊTRE, mesurée, et remesurée quand l'appareil tourne.
  useEffect(() => {
    const el = flaecheRef.current;
    if (!el || typeof window === "undefined") return undefined;
    const messen = () => {
      const r = el.getBoundingClientRect();
      setFenster((alt) => {
        if (Math.round(alt.w) === Math.round(r.width) && Math.round(alt.h) === Math.round(r.height)) return alt;
        // L'appareil a TOURNÉ : la feuille se recale à la largeur du nouvel
        // écran, au lieu de garder l'échelle de l'autre orientation.
        if (alt.w > 0 && (alt.w > alt.h) !== (r.width > r.height)) setModus(LESER_ZOOM.AUTO);
        return { w: r.width, h: r.height };
      });
    };
    messen();
    let ro = null;
    if (typeof window.ResizeObserver === "function") { ro = new window.ResizeObserver(messen); ro.observe(el); }
    window.addEventListener("resize", messen);
    window.addEventListener("orientationchange", messen);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", messen);
      window.removeEventListener("orientationchange", messen);
    };
  }, [liste.length]);

  // ---- LA PIÈCE OUVERTE, pour repeindre net.
  const [pdf, setPdf] = useState(null);
  useEffect(() => {
    if (!datei || typeof document === "undefined") return undefined;
    let lebt = true;
    let offen = null;
    pdfLeserOeffnen(datei).then((l) => {
      offen = l;
      if (!lebt) { l.schliessen(); return; }
      setPdf(l);
    }).catch(() => { /* les images de l'aperçu restent : rien d'inventé */ });
    return () => {
      lebt = false;
      if (offen) offen.schliessen();
    };
  }, [datei]);

  // La peinture nette, une fois le geste posé. Une page neuve remonte la
  // boîte (`key`) : la peinture de l'ancienne page ne reste pas dessous.
  useEffect(() => {
    const l = pdf;
    if (!l || !seite || !(ansicht.s > 0) || !(PB > 0)) return undefined;
    const dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
    const wunsch = Math.round(PB * ansicht.s * dpr);
    // Comparée à la largeur PLAFONNÉE : au delà du plafond, la peinture posée
    // est déjà la meilleure, et la redemander tournerait sans fin.
    if (scharf && Math.abs(scharf - leserMalBreite(wunsch, PB, PH)) < 2) return undefined;
    let lebt = true;
    const id = setTimeout(() => {
      l.malen(seite.nr || idxSicher + 1, wunsch).then((c) => {
        const box = scharfRef.current;
        if (!lebt || !c || !box) return;
        c.className = "dle-canvas";
        box.replaceChildren(c);
        setScharfStand({ seite: idxSicher, breite: c.width });
      }).catch(() => { /* l'image de l'aperçu reste */ });
    }, MAL_PAUSE_MS);
    return () => { lebt = false; clearTimeout(id); };
  }, [pdf, seite, idxSicher, ansicht.s, PB, PH, scharf]);

  // ---- LE PINÇAGE À DEUX DOIGTS. Un doigt ne fait rien ici : le défileur
  // natif le prend (touch-action pan-x pan-y), avec son inertie. Deux
  // doigts changent l'échelle autour de leur milieu, quand le navigateur
  // laisse passer les pointer events (sinon les boutons plus et moins).
  const zeiger = useRef(new Map());
  const geste = useRef(null);
  const punkt = (e) => {
    const r = flaecheRef.current ? flaecheRef.current.getBoundingClientRect() : { left: 0, top: 0 };
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const gesteStarten = () => {
    const pts = [...zeiger.current.values()];
    if (pts.length >= 2) {
      const [p, q] = pts;
      geste.current = { d0: Math.hypot(q.x - p.x, q.y - p.y) || 1, s0: ansichtRef.current.s };
    } else geste.current = null;
  };
  const runter = (e) => {
    if (e.pointerType !== "touch") return;
    zeiger.current.set(e.pointerId, punkt(e));
    gesteStarten();
  };
  const bewegen = (e) => {
    if (!zeiger.current.has(e.pointerId)) return;
    zeiger.current.set(e.pointerId, punkt(e));
    const g = geste.current;
    if (!g || zeiger.current.size < 2) return;
    const [p, q] = [...zeiger.current.values()];
    const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    zoomAuf(g.s0 * (d / g.d0), { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  };
  const hoch = (e) => {
    zeiger.current.delete(e.pointerId);
    gesteStarten();
  };

  // ---- LA MOLETTE : Ctrl + molette (ou le pinçage du pavé tactile) zoome
  // autour de la souris ; la molette seule défile nativement. L'écouteur
  // n'est pas passif pour pouvoir refuser le zoom de la page au navigateur.
  const zoomAufRef = useRef(null);
  useEffect(() => { zoomAufRef.current = zoomAuf; });
  const molette = useCallback((e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    const a = ansichtRef.current;
    const r = flaecheRef.current ? flaecheRef.current.getBoundingClientRect() : { left: 0, top: 0 };
    if (typeof zoomAufRef.current === "function")
      zoomAufRef.current(a.s * Math.exp(-e.deltaY * 0.0025), { x: e.clientX - r.left, y: e.clientY - r.top });
  }, []);
  useEffect(() => {
    const el = flaecheRef.current;
    if (!el) return undefined;
    el.addEventListener("wheel", molette, { passive: false });
    return () => el.removeEventListener("wheel", molette);
  }, [molette, liste.length]);

  const schliessen = () => { if (typeof onSchliessen === "function") onSchliessen(); };
  const unterschreiben = () => {
    if (typeof onUnterschreiben !== "function" || unterschreibenNein) return;
    if (typeof onSchliessen === "function") onSchliessen();
    onUnterschreiben();
  };
  const zoom = (m) => {
    setModus(m);
    const el = flaecheRef.current;
    if (el) { el.scrollLeft = 0; el.scrollTop = 0; }
  };
  const grenzen = leserGrenzen(fenster, PB, PH);
  const kannGroesser = ansicht.s > 0 && ansicht.s < grenzen.max - 1e-6;
  const kannKleiner = ansicht.s > 0 && ansicht.s > grenzen.min + 1e-6;
  // Une page neuve s'ouvre à la largeur de l'écran, en haut : on la lit
  // depuis son en-tête.
  const blaettern = (n) => { setIdx(n); setModus(LESER_ZOOM.AUTO); };

  const hochkant = fenster.w > 0 && fenster.h > fenster.w;
  const aktiv = leserModus(modus, fenster, PB, PH);
  const querVorschlag = seite && hochkant && leserQuer(PB, PH);
  const feldHier = feld && idxSicher === zoneIdx ? feldInProzent(seite, feld) : null;

  const kopf = (leiste = null) => (
    <header className="dle-kopf">
      <strong className="dle-titel">{titel ? t(titel) : t("Dokument lesen")}</strong>
      {leiste}
      <button type="button" className="dle-knopf dle-zu" data-anker="dokument.leser-schliessen"
        aria-label={t("Schließen")} title={t("Schließen")} onClick={schliessen}>{"✕"}</button>
    </header>
  );

  // Wortlaut 513 : le pad de l'hôte, quand il y en a un, dans sa boîte.
  const padBox = pad
    ? <div className="dle-pad" data-anker="dokument.leser-pad">{pad}</div> : null;

  if (!liste.length) {
    return (
      <Portal>
        <div className="dle-voile" role="dialog" aria-modal="true" tabIndex={-1} aria-label={t("Dokument lesen")}
          data-anker="dokument.leser" data-seiten="0">
          <div className={"dle-rahmen" + (pad ? " dle-mit-pad" : "")}>
            {kopf()}
            {pad ? null : <p className="dle-fehlt" role="status" data-anker="dokument.leser-ohne-original">{t(fehltText)}</p>}
            {pad ? <div className="dle-mitte"><p className="dle-fehlt" role="status" data-anker="dokument.leser-ohne-original">{t(fehltText)}</p>{padBox}</div> : null /* mod-components 7 : le pad tient la MÊME place que dans le lecteur avec pages (3e enfant, .dle-mitte, 2e case) — quand les pages arrivent, React le garde : ni nom ni trait perdus */}
          </div>
        </div>
      </Portal>
    );
  }

  const blattStil = {
    width: Math.max(1, PB * ansicht.s) + "px",
    height: Math.max(1, PH * ansicht.s) + "px",
  };
  const flaeche = (
    <div className="dle-flaeche" ref={flaecheRef} data-anker="dokument.leser-flaeche"
      onPointerDown={runter} onPointerMove={bewegen} onPointerUp={hoch} onPointerCancel={hoch}>
      <div className="dle-blatt" style={blattStil} data-anker="dokument.leser-blatt">
        <img className="dle-bild" src={seite.bild} alt={`${t("Seite")} ${idxSicher + 1}`} draggable={false} />
        <div className="dle-scharf" key={idxSicher} ref={scharfRef} aria-hidden="true" />
        {feldHier &&
          <div className={"dle-feld" + (feldBild ? " dle-feld-voll" : "")} data-anker="dokument.leser-feld" aria-hidden="true"
            style={{ left: feldHier.left + "%", top: feldHier.top + "%", width: feldHier.width + "%", height: feldHier.height + "%" }}>
            {feldBild ? <img src={feldBild} alt="" className="dle-strich" draggable={false} /> : null}
          </div>}
      </div>
    </div>
  );

  return (
    <Portal>
      <div className="dle-voile" role="dialog" aria-modal="true" tabIndex={-1} aria-label={t("Dokument lesen")}
        data-anker="dokument.leser" data-seite={idxSicher + 1} data-seiten={liste.length}
        data-skala={ansicht.s ? ansicht.s.toFixed(4) : "0"} data-zoom={aktiv} data-scharf={scharf}>
        <div className={"dle-rahmen" + (pad ? " dle-mit-pad" : "")}>
          {kopf(
          <div className="dle-leiste">
            <div className="dle-zoom" role="group" aria-label={t("Zoom")}>
              <button type="button" className={"dle-knopf" + (aktiv === LESER_ZOOM.BREITE ? " dle-an" : "")}
                aria-pressed={aktiv === LESER_ZOOM.BREITE} data-anker="dokument.leser-zoom-breite"
                title={t("Das Blatt auf die Breite des Bildschirms: Zeile für Zeile lesen.")}
                onClick={() => zoom(LESER_ZOOM.BREITE)}>{t("Bildschirmbreite")}</button>
              <button type="button" className={"dle-knopf" + (aktiv === LESER_ZOOM.SEITE ? " dle-an" : "")}
                aria-pressed={aktiv === LESER_ZOOM.SEITE} data-anker="dokument.leser-zoom-seite"
                title={t("Das ganze Blatt auf einen Blick.")}
                onClick={() => zoom(LESER_ZOOM.SEITE)}>{t("Ganze Seite")}</button>
              <button type="button" className="dle-knopf dle-plus" disabled={!kannGroesser}
                aria-label={t("Vergrößern")} title={t("Vergrößern")} data-anker="dokument.leser-zoom-plus"
                onClick={() => zoomAuf(ansicht.s * LESER_ZOOM_SCHRITT)}>{"+"}</button>
              <button type="button" className="dle-knopf dle-minus" disabled={!kannKleiner}
                aria-label={t("Verkleinern")} title={t("Verkleinern")} data-anker="dokument.leser-zoom-minus"
                onClick={() => zoomAuf(ansicht.s / LESER_ZOOM_SCHRITT)}>{"−"}</button>
            </div>
            {liste.length > 1 &&
              <div className="dle-seiten" data-anker="dokument.leser-seite">
                <button type="button" className="dle-knopf" disabled={idxSicher === 0}
                  aria-label={t("Vorherige Seite")} title={idxSicher === 0 ? t("Das ist die erste Seite.") : t("Vorherige Seite")}
                  data-anker="dokument.leser-seite-zurueck" onClick={() => blaettern(Math.max(0, idxSicher - 1))}>{"‹"}</button>
                <span className="dle-seitenzahl">{t("Seite")} {idxSicher + 1} / {liste.length}</span>
                <button type="button" className="dle-knopf" disabled={idxSicher >= liste.length - 1}
                  aria-label={t("Nächste Seite")} title={idxSicher >= liste.length - 1 ? t("Das ist die letzte Seite.") : t("Nächste Seite")}
                  data-anker="dokument.leser-seite-vor" onClick={() => blaettern(Math.min(liste.length - 1, idxSicher + 1))}>{"›"}</button>
              </div>}
          </div>)}
          {querVorschlag &&
            <p className="dle-quer" role="status" data-anker="dokument.leser-quer">
              {t("Das Gerät quer halten: das Blatt wird größer und lässt sich Zeile für Zeile lesen.")}</p>}
          {/* Wortlaut 513 : avec un pad, la feuille et le pad partagent le
              corps (.dle-mitte : colonne debout, rangée en paysage) ; sans
              pad, le corps de 507 tel quel. */}
          {pad
            ? <div className="dle-mitte">{flaeche}{padBox}</div>
            : flaeche}
          {!pad && (feld || typeof onUnterschreiben === "function") &&
            <footer className="dle-fuss">
              {feld && zoneLabel &&
                <span className="dle-zone" data-anker="dokument.leser-zone">
                  {t("Zu unterschreiben")}{": "}{t(zoneLabel)}
                  {zoneIdx >= 0 && liste.length > 1 ? ` · ${t("Seite")} ${zoneIdx + 1}` : ""}
                </span>}
              {typeof onUnterschreiben === "function" &&
                <button type="button" className="btn-prim dle-unterschreiben" disabled={!!unterschreibenNein}
                  title={unterschreibenNein ? t(unterschreibenNein) : t("Den Leser schließen und das Unterschriftsfeld öffnen.")}
                  data-anker="dokument.leser-unterschreiben" onClick={unterschreiben}>
                  {"✍ "}{t(unterschreibenText)}</button>}
            </footer>}
        </div>
      </div>
    </Portal>
  );
}
