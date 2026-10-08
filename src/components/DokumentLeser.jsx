// ============================================================
//  08.10.2026 · Wortlaut 475 — LIRE LE DOCUMENT EN ENTIER AVANT DE SIGNER.
//
//  « Au moment de la signature le sakra comme le bauüberwacher doivent
//  pouvoir voir le leistungsnachweis dans toute sa taille ..il doit pouvoir
//  bien lire le leistungsnachweis de facon vollständigt » (Wilfrid, CEO,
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
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../i18n.js";
import { pdfLeserOeffnen, leserMalBreite } from "../lib/dokument/geraet.js";
import { KEIN_ORIGINAL_TEXT } from "../lib/dokument/nurOriginal.js";
import { feldSeitenIndex } from "../lib/dokument/original/unterschriftFelder.js";
import { feldInProzent } from "./vorlageFeld.js";
import {
  LESER_ZOOM, leserModus, leserAnsicht, leserGrenzen, leserBegrenzen, leserKlemmen, leserZoomUm, leserQuer,
} from "./leserGeometrie.js";

const MAL_PAUSE_MS = 180;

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
}) {
  const liste = Array.isArray(seiten) ? seiten.filter(Boolean) : [];
  const zoneIdx = feld ? feldSeitenIndex(feld) : -1;
  const [idx, setIdx] = useState(() => {
    const s = Number.isInteger(startSeite) ? startSeite : 0;
    return Math.min(Math.max(0, s), Math.max(0, liste.length - 1));
  });
  const seite = liste[idx] || null;
  const PB = seite ? Number(seite.pdfBreite) || Number(seite.breite) || 0 : 0;
  const PH = seite ? Number(seite.pdfHoehe) || Number(seite.hoehe) || 0 : 0;

  const flaecheRef = useRef(null);
  const scharfRef = useRef(null);
  const [fenster, setFenster] = useState({ w: 0, h: 0 });
  const [modus, setModus] = useState(LESER_ZOOM.AUTO);
  // La vue que le pinçage a laissée ; les deux zooms de bouton, eux, se
  // CALCULENT de la fenêtre à chaque rendu : l'appareil tourne, la vue suit.
  const [frei, setFrei] = useState({ x: 0, y: 0, s: 0 });
  const ansicht = (() => {
    if (!(fenster.w > 0) || !(PB > 0)) return { x: 0, y: 0, s: 0 };
    if (modus !== LESER_ZOOM.FREI) return leserAnsicht(modus, fenster, PB, PH);
    const g = leserGrenzen(fenster, PB, PH);
    return leserKlemmen({ ...frei, s: leserBegrenzen(frei.s, g) }, fenster, PB, PH);
  })();
  // La peinture nette posée : sa page et sa largeur en pixels.
  const [scharfStand, setScharfStand] = useState({ seite: -1, breite: 0 });
  const scharf = scharfStand.seite === idx ? scharfStand.breite : 0;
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

  // ---- LA PAGE DERRIÈRE NE DÉFILE PAS tant que le lecteur est ouvert.
  useEffect(() => {
    if (typeof document === "undefined" || !document.documentElement) return undefined;
    const el = document.documentElement;
    el.classList.add("dle-offen");
    return () => el.classList.remove("dle-offen");
  }, []);

  // ---- Échap ferme, les flèches tournent les pages (au bureau).
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const taste = (e) => {
      if (e.key === "Escape" && typeof schliessenRef.current === "function") schliessenRef.current();
      else if (e.key === "PageDown") setIdx((i) => Math.min(i + 1, Math.max(0, liste.length - 1)));
      else if (e.key === "PageUp") setIdx((i) => Math.max(0, i - 1));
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
      l.malen(seite.nr || idx + 1, wunsch).then((c) => {
        const box = scharfRef.current;
        if (!lebt || !c || !box) return;
        c.className = "dle-canvas";
        box.replaceChildren(c);
        setScharfStand({ seite: idx, breite: c.width });
      }).catch(() => { /* l'image de l'aperçu reste */ });
    }, MAL_PAUSE_MS);
    return () => { lebt = false; clearTimeout(id); };
  }, [pdf, seite, idx, ansicht.s, PB, PH, scharf]);

  // ---- LE PINÇAGE ET LE DÉPLACEMENT AU DOIGT.
  const zeiger = useRef(new Map());
  const geste = useRef(null);
  const gesteStarten = () => {
    const pts = [...zeiger.current.values()];
    const a = ansichtRef.current;
    if (pts.length >= 2) {
      const [p, q] = pts;
      geste.current = { art: "pinch", d0: Math.hypot(q.x - p.x, q.y - p.y) || 1,
        m0: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, a0: a };
    } else if (pts.length === 1) {
      geste.current = { art: "pan", p0: pts[0], a0: a };
    } else geste.current = null;
  };
  const punkt = (e) => {
    const r = flaecheRef.current ? flaecheRef.current.getBoundingClientRect() : { left: 0, top: 0 };
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const runter = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* capture refusée */ }
    zeiger.current.set(e.pointerId, punkt(e));
    gesteStarten();
  };
  const bewegen = (e) => {
    if (!zeiger.current.has(e.pointerId)) return;
    zeiger.current.set(e.pointerId, punkt(e));
    const g = geste.current;
    if (!g) return;
    const { fenster: f, PB: b, PH: h } = lageRef.current;
    if (g.art === "pinch") {
      const [p, q] = [...zeiger.current.values()];
      if (!p || !q) return;
      const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      const s1 = leserBegrenzen(g.a0.s * (d / g.d0), leserGrenzen(f, b, h));
      const z = leserZoomUm(g.a0, s1, g.m0);
      setModus(LESER_ZOOM.FREI);
      setFrei(leserKlemmen({ x: z.x + (m.x - g.m0.x), y: z.y + (m.y - g.m0.y), s: s1 }, f, b, h));
    } else {
      const p = zeiger.current.get(e.pointerId);
      setModus(LESER_ZOOM.FREI);
      setFrei(leserKlemmen({ x: g.a0.x + (p.x - g.p0.x), y: g.a0.y + (p.y - g.p0.y), s: g.a0.s }, f, b, h));
    }
  };
  const hoch = (e) => {
    zeiger.current.delete(e.pointerId);
    gesteStarten();
  };

  // ---- LA MOLETTE : Ctrl + molette (ou le pinçage du pavé tactile) zoome,
  // la molette seule fait défiler la feuille. L'écouteur n'est pas passif :
  // sans lui, la page derrière défilerait ou zoomerait à la place.
  const molette = useCallback((e) => {
    e.preventDefault();
    const { fenster: f, PB: b, PH: h } = lageRef.current;
    const a = ansichtRef.current;
    if (e.ctrlKey) {
      const s1 = leserBegrenzen(a.s * Math.exp(-e.deltaY * 0.0025), leserGrenzen(f, b, h));
      setModus(LESER_ZOOM.FREI);
      setFrei(leserKlemmen(leserZoomUm(a, s1, punkt(e)), f, b, h));
    } else {
      setModus(LESER_ZOOM.FREI);
      setFrei(leserKlemmen({ x: a.x - e.deltaX, y: a.y - e.deltaY, s: a.s }, f, b, h));
    }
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
  const zoom = (m) => setModus(m);
  // Une page neuve s'ouvre à la largeur de l'écran, en haut : on la lit
  // depuis son en-tête.
  const blaettern = (n) => { setIdx(n); setModus(LESER_ZOOM.AUTO); };

  const hochkant = fenster.w > 0 && fenster.h > fenster.w;
  const aktiv = leserModus(modus, fenster, PB, PH);
  const querVorschlag = seite && hochkant && leserQuer(PB, PH);
  const feldHier = feld && idx === zoneIdx ? feldInProzent(seite, feld) : null;

  const kopf = (leiste = null) => (
    <header className="dle-kopf">
      <strong className="dle-titel">{titel ? t(titel) : t("Dokument lesen")}</strong>
      {leiste}
      <button type="button" className="dle-knopf dle-zu" data-anker="dokument.leser-schliessen"
        aria-label={t("Schließen")} title={t("Schließen")} onClick={schliessen}>{"✕"}</button>
    </header>
  );

  if (!liste.length) {
    return (
      <Portal>
        <div className="dle-voile" role="dialog" aria-modal="true" aria-label={t("Dokument lesen")}
          data-anker="dokument.leser" data-seiten="0">
          <div className="dle-rahmen">
            {kopf()}
            <p className="dle-fehlt" role="status" data-anker="dokument.leser-ohne-original">{t(fehltText)}</p>
          </div>
        </div>
      </Portal>
    );
  }

  const blattStil = {
    width: Math.max(1, PB * ansicht.s) + "px",
    height: Math.max(1, PH * ansicht.s) + "px",
    transform: `translate(${ansicht.x}px, ${ansicht.y}px)`,
  };

  return (
    <Portal>
      <div className="dle-voile" role="dialog" aria-modal="true" aria-label={t("Dokument lesen")}
        data-anker="dokument.leser" data-seite={idx + 1} data-seiten={liste.length}
        data-skala={ansicht.s ? ansicht.s.toFixed(4) : "0"} data-zoom={aktiv} data-scharf={scharf}>
        <div className="dle-rahmen">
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
            </div>
            {liste.length > 1 &&
              <div className="dle-seiten" data-anker="dokument.leser-seite">
                <button type="button" className="dle-knopf" disabled={idx === 0}
                  aria-label={t("Vorherige Seite")} title={idx === 0 ? t("Das ist die erste Seite.") : t("Vorherige Seite")}
                  data-anker="dokument.leser-seite-zurueck" onClick={() => blaettern(Math.max(0, idx - 1))}>{"‹"}</button>
                <span className="dle-seitenzahl">{t("Seite")} {idx + 1} / {liste.length}</span>
                <button type="button" className="dle-knopf" disabled={idx >= liste.length - 1}
                  aria-label={t("Nächste Seite")} title={idx >= liste.length - 1 ? t("Das ist die letzte Seite.") : t("Nächste Seite")}
                  data-anker="dokument.leser-seite-vor" onClick={() => blaettern(Math.min(liste.length - 1, idx + 1))}>{"›"}</button>
              </div>}
          </div>)}
          {querVorschlag &&
            <p className="dle-quer" role="status" data-anker="dokument.leser-quer">
              {t("Das Gerät quer halten: das Blatt wird größer und lässt sich Zeile für Zeile lesen.")}</p>}
          <div className="dle-flaeche" ref={flaecheRef} data-anker="dokument.leser-flaeche"
            onPointerDown={runter} onPointerMove={bewegen} onPointerUp={hoch} onPointerCancel={hoch}>
            <div className="dle-blatt" style={blattStil} data-anker="dokument.leser-blatt">
              <img className="dle-bild" src={seite.bild} alt={`${t("Seite")} ${idx + 1}`} draggable={false} />
              <div className="dle-scharf" key={idx} ref={scharfRef} aria-hidden="true" />
              {feldHier &&
                <div className="dle-feld" data-anker="dokument.leser-feld" aria-hidden="true"
                  style={{ left: feldHier.left + "%", top: feldHier.top + "%", width: feldHier.width + "%", height: feldHier.height + "%" }} />}
            </div>
          </div>
          {(feld || typeof onUnterschreiben === "function") &&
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
