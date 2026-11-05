// ============================================================
//  TUTORIAL INTÉGRÉ · LA VISITE SUR PLACE D'UN ÉCRAN. (05.11.2026, phase 2.)
//
//  Ordre de Wilfrid : « le système de tutorium doit être actualisé... ça ne
//  doit pas être un module séparé mais un tutoriel qui vit sur chaque écran
//  et qui peut être activable sur chaque écran ».
//
//  CE QU'ELLE FAIT. Posée par-dessus l'écran que la personne a DÉJÀ ouvert,
//  elle montre ses zones une à une : le reste s'assombrit, un halo entoure la
//  zone réelle (son `data-anker`), une carte porte le nom de la zone et une
//  phrase courte, avec « Zurück », « Weiter » et « Beenden ». On ne quitte
//  pas l'écran, on ne recharge rien, on ne bascule dans aucun module.
//
//  CE QU'ELLE NE FAIT JAMAIS. Elle ne touche, ne saisit, ne signe rien :
//  l'écran est réel, pas le monde d'exercice. La zone montrée reste
//  utilisable (le halo ne capte aucun toucher) ; « Im Übungsmodus
//  ausprobieren », en fin de visite, passe la main au monde d'exercice qui
//  existe déjà (TutorialHost, lauf.js, welt.js) pour les chapitres du profil.
//
//  ELLE NE BLOQUE JAMAIS L'ÉCRAN : Échap la ferme, le ✕ et « Beenden » la
//  ferment, un toucher sur le voile (hors de la zone montrée) la ferme. Les
//  boutons ont la cible de 44 px (`--tap`), en clair comme en sombre (jetons
//  seuls, feuille tutorialSeite.js).
//
//  SA MATIÈRE vient de lib/tutorial/seiten.js : la visite écrite des écrans
//  les plus utilisés, sinon la visite générée à partir des ancres VISIBLES de
//  l'écran et de leurs libellés. Ce composant mesure seulement l'écran.
//
//  LE PORTAIL, ET SA RAISON (n°301) : la surcouche se pose sur
//  `document.body`. Un `position: fixed` posé sous un ancêtre à `transform`
//  ou à `backdrop-filter` (la barre haute en porte un) se cadre sur cet
//  ancêtre et non sur l'écran ; le voile, le halo et la carte doivent couvrir
//  tout l'écran, barres comprises.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../i18n.js";
import { seitenTour, artVon, ankerZaehlt } from "../../lib/tutorial/seiten.js";

const RAND = 6;            // l'air entre la zone et le halo, en px
const TAKT_MS = 200;
const SUCHEN_MS = 2400;    // le temps laissé à l'écran pour se construire

const sauber = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();

/** Le premier élément VISIBLE qui porte l'ancre. */
function elementVon(anker) {
  if (!anker || typeof document === "undefined") return null;
  const alle = document.querySelectorAll('[data-anker="' + String(anker).replace(/"/g, "") + '"]');
  for (const el of alle) {
    if (el.closest(".tut-seite")) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

/** Le contenu de l'écran : le corps du bureau, ou l'app du Mitarbeiter. */
function wurzel() {
  return document.querySelector("main.main") || document.querySelector(".maapp") || document.body;
}

/** Le libellé d'une zone : ce que l'écran en dit déjà. */
function labelVon(el) {
  const direkt = el.getAttribute("aria-label") || el.getAttribute("title");
  if (sauber(direkt)) return sauber(direkt);
  const kopf = el.querySelector("h1,h2,h3,h4,legend,summary,[class$='-t'],[class*='-titel']");
  if (kopf && sauber(kopf.textContent)) return sauber(kopf.textContent);
  return sauber(String(el.innerText || el.textContent || "").split("\n").find((z) => sauber(z)) || "");
}

/** Le relevé de l'écran, dans l'ordre de lecture : les zones à ancre, visibles,
 *  hors de la coque (barre haute, menu, tête de l'app). Une zone CONTENUE dans
 *  une zone déjà retenue ne compte pas : la visite montre des zones, pas leurs
 *  détails. Un cadre plus haut que l'écran entier non plus : il n'en montrerait
 *  qu'un morceau. */
function releve() {
  const root = wurzel();
  const H = window.innerHeight || 800;
  const gewaehlt = [];
  const out = [];
  for (const el of root.querySelectorAll("[data-anker]")) {
    const a = el.getAttribute("data-anker");
    if (!ankerZaehlt(a) || out.some((f) => f.anker === a)) continue;
    if (el.closest("header.mainbar,.mahead,.side,.tut-seite,[aria-hidden='true']")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 16 || r.height > H * 1.2) continue;
    if (gewaehlt.some((g) => g.contains(el))) continue;
    const label = labelVon(el);
    if (!label) continue;
    gewaehlt.push(el);
    out.push({ anker: a, label, art: artVon(a, el.tagName) });
  }
  return out;
}

function titelVon(profil, sicht) {
  const t = document.querySelector('[data-anker="schale-schirm-titel"]');
  if (t && sauber(t.textContent)) return sauber(t.textContent);
  const tab = profil === "mitarbeiter" ? document.querySelector('[data-anker="ma-tab-' + sicht + '"]') : null;
  return tab ? sauber(tab.textContent) : "";
}

export default function SeitenFuehrung(props) {
  // Sur le CORPS de la page (n°301) : voir l'en-tête.
  return createPortal(<Fuehrung {...props} />, document.body);
}

function Fuehrung({ profil, sicht, kapitel = [], onSchliessen, onFertig, onUeben, onAlle }) {
  const [tour, setTour] = useState(null);
  const [leer, setLeer] = useState(false);
  const [index, setIndex] = useState(0);
  const [fertig, setFertig] = useState(false);
  const [rahmen, setRahmen] = useState(null);
  const vorherRef = useRef(typeof document !== "undefined" ? document.activeElement : null);
  const weiterRef = useRef(null);
  const gerolltRef = useRef(null);

  // ① Lire l'écran : attendre qu'il se soit construit, puis bâtir la visite.
  useEffect(() => {
    const seit = Date.now();
    let aus = false;
    const versuchen = () => {
      if (aus) return;
      const funde = releve();
      const t = seitenTour(profil, sicht, { sichtbar: (a) => !!elementVon(a), funde, titel: titelVon(profil, sicht) });
      const genug = t && t.schritte.filter((x) => x.anker).length >= 2;
      if (genug || Date.now() - seit > SUCHEN_MS) {
        if (t) setTour(t); else setLeer(true);
        return;
      }
      setTimeout(versuchen, TAKT_MS);
    };
    // L'écran vient peut-être de s'ouvrir (le menu se referme) : un temps.
    const t0 = setTimeout(versuchen, 120);
    return () => { aus = true; clearTimeout(t0); };
  }, [profil, sicht]);

  const schritt = tour && !fertig ? tour.schritte[index] || null : null;
  const von = tour ? tour.schritte.length : 0;

  const schliessen = useCallback(() => {
    if (onSchliessen) onSchliessen();
    const el = vorherRef.current;
    if (el && typeof el.focus === "function" && document.contains(el)) { try { el.focus(); } catch { /* rien */ } }
  }, [onSchliessen]);

  const weiter = useCallback(() => {
    if (!tour) return;
    if (index >= von - 1) {
      setFertig(true);
      if (onFertig) onFertig(tour.id);
      return;
    }
    setIndex((i) => i + 1);
  }, [tour, index, von, onFertig]);
  const zurueck = useCallback(() => { setFertig(false); setIndex((i) => Math.max(0, i - 1)); }, []);

  // ② Échap ferme, toujours ; les flèches avancent et reculent.
  useEffect(() => {
    const taste = (e) => {
      if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); e.stopPropagation(); schliessen(); return; }
      if (!tour || fertig) return;
      const tag = String((e.target && e.target.tagName) || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === "ArrowRight") { e.preventDefault(); weiter(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); zurueck(); }
    };
    document.addEventListener("keydown", taste, true);
    return () => document.removeEventListener("keydown", taste, true);
  }, [schliessen, weiter, zurueck, tour, fertig]);

  // ③ Suivre la zone montrée : elle bouge quand la page défile.
  useEffect(() => {
    if (!schritt || !schritt.anker) return undefined;
    const messen = () => {
      const el = elementVon(schritt.anker);
      if (!el) { setRahmen(null); return; }
      if (gerolltRef.current !== el) {
        gerolltRef.current = el;
        const gross = el.getBoundingClientRect().height > window.innerHeight * 0.55;
        try { el.scrollIntoView({ block: gross ? "start" : "center", inline: "nearest", behavior: "instant" }); } catch { el.scrollIntoView(); }
      }
      const r = el.getBoundingClientRect();
      setRahmen((alt) => (alt && alt.anker === schritt.anker && Math.abs(alt.x - r.left) < 1 && Math.abs(alt.y - r.top) < 1 && Math.abs(alt.b - r.width) < 1 && Math.abs(alt.h - r.height) < 1
        ? alt : { anker: schritt.anker, x: r.left, y: r.top, b: r.width, h: r.height }));
    };
    messen();
    const t = setInterval(messen, TAKT_MS);
    window.addEventListener("resize", messen);
    window.addEventListener("scroll", messen, true);
    return () => { clearInterval(t); window.removeEventListener("resize", messen); window.removeEventListener("scroll", messen, true); };
  }, [schritt]);

  // ④ Le focus va à la carte, pour le clavier et le lecteur d'écran.
  useEffect(() => {
    if (weiterRef.current) { try { weiterRef.current.focus({ preventScroll: true }); } catch { /* rien */ } }
  }, [index, fertig, tour]);

  // Le cadre mesuré ne vaut que pour l'ancre de CETTE étape.
  const ankerJetzt = schritt && schritt.anker;
  const loch = useMemo(() => {
    if (!rahmen || !ankerJetzt || rahmen.anker !== ankerJetzt || typeof window === "undefined") return null;
    const W = window.innerWidth, H = window.innerHeight;
    const x0 = Math.max(0, rahmen.x - RAND), y0 = Math.max(0, rahmen.y - RAND);
    const x1 = Math.min(W, rahmen.x + rahmen.b + RAND), y1 = Math.min(H, rahmen.y + rahmen.h + RAND);
    return x1 > x0 && y1 > y0 ? { x: x0, y: y0, b: x1 - x0, h: y1 - y0 } : null;
  }, [rahmen, ankerJetzt]);

  const karteOben = useMemo(() => {
    if (!loch || typeof window === "undefined") return false;
    const H = window.innerHeight;
    if (loch.h > H * 0.6) return loch.y > H - (loch.y + loch.h);
    return loch.y + loch.h / 2 > H * 0.52;
  }, [loch]);

  // Le voile : un toucher dessus FERME (hors de la zone montrée).
  const voile = (style, key) => (
    <div key={key} className="tut-schleier tut-seite-schleier" style={style} onClick={schliessen} aria-hidden="true" />);

  const kopf = (titel, stand) => (
    <div className="tut-karte-kopf">
      <span className="tut-kopf">{tt("Diese Seite erklären")}{titel ? " · " + titel : ""}</span>
      {stand ? <span className="tut-stand" data-anker="tutorial.seite-stand">{stand}</span> : null}
      <button type="button" className="tut-rund" data-anker="tutorial.seite-schliessen" title={tt("Beenden")} aria-label={tt("Beenden")}
        onClick={schliessen}>✕</button>
    </div>);

  if (!tour) {
    return (
      <div className="tut-seite" data-anker="tutorial.seite">
        {voile({ left: 0, top: 0, right: 0, bottom: 0 }, "v")}
        <div className="tut-karte tut-karte-mitte tut-seite-karte" role="dialog" aria-label={tt("Diese Seite erklären")}>
          {kopf("", null)}
          <p className="tut-satz" aria-live="polite">{leer ? tt("Auf dieser Seite gibt es gerade nichts zu zeigen.") : tt("Einen Moment, die Seite baut sich auf …")}</p>
          <div className="tut-akt">
            <button type="button" className="tut-btn" ref={weiterRef} data-anker="tutorial.seite-beenden" onClick={schliessen}>{tt("Beenden")}</button>
          </div>
        </div>
      </div>);
  }

  if (fertig) {
    const ueben = (Array.isArray(kapitel) ? kapitel : []).slice(0, 3);
    return (
      <div className="tut-seite" data-anker="tutorial.seite">
        {voile({ left: 0, top: 0, right: 0, bottom: 0 }, "v")}
        <div className="tut-karte tut-karte-mitte tut-seite-karte" data-anker="tutorial.seite-ende" role="dialog" aria-label={tour.titel}>
          {kopf(tour.titel, null)}
          <p className="tut-satz" aria-live="polite">{tt("Geschafft. Du kannst die Erklärung jederzeit oben über das Hut-Symbol wieder starten.")}</p>
          {ueben.length && onUeben ? (
            <div className="tut-seite-ueben" data-anker="tutorial.seite-ueben">
              <p className="tut-seite-wo">{tt("Im Übungsmodus ausprobieren")}</p>
              {ueben.map((k) => (
                <button key={k.id} type="button" className="tut-btn tut-seite-kapitel" data-kapitel={k.id} onClick={() => onUeben(k)}>{tt(k.titel)}</button>))}
            </div>) : null}
          <div className="tut-akt">
            <button type="button" className="tut-btn" data-anker="tutorial.seite-nochmal" onClick={() => { setFertig(false); setIndex(0); }}>{tt("Noch einmal")}</button>
            {onAlle ? <button type="button" className="tut-btn" data-anker="tutorial.seite-alle" onClick={onAlle}>{tt("Alle Kapitel")}</button> : null}
            <button type="button" className="tut-btn tut-btn-stark" ref={weiterRef} data-anker="tutorial.seite-fertig" onClick={schliessen}>{tt("Schließen")}</button>
          </div>
        </div>
      </div>);
  }

  const erster = index === 0, letzter = index >= von - 1;
  return (
    <div className="tut-seite" data-anker="tutorial.seite" data-sicht={sicht}>
      {loch ? [
        voile({ left: 0, top: 0, right: 0, height: loch.y }, "o"),
        voile({ left: 0, top: loch.y + loch.h, right: 0, bottom: 0 }, "u"),
        voile({ left: 0, top: loch.y, width: loch.x, height: loch.h }, "l"),
        voile({ left: loch.x + loch.b, top: loch.y, right: 0, height: loch.h }, "r"),
        <div key="h" className="tut-halo tut-seite-halo" data-anker="tutorial.seite-halo"
          style={{ left: loch.x, top: loch.y, width: loch.b, height: loch.h }} />,
      ] : voile({ left: 0, top: 0, right: 0, bottom: 0 }, "v")}
      <div className={"tut-karte tut-seite-karte" + (loch ? (karteOben ? " tut-karte-oben" : " tut-karte-unten") : " tut-karte-mitte")}
        data-anker="tutorial.seite-karte" role="dialog" aria-label={tour.titel}>
        {kopf(tour.titel, (index + 1) + " / " + von)}
        {schritt.wo ? <p className="tut-seite-wo" data-anker="tutorial.seite-wo">{tt(schritt.wo)}</p> : null}
        <p className="tut-satz" data-anker="tutorial.seite-satz" aria-live="polite">{tt(schritt.satz)}</p>
        {schritt.anker && !loch ? <p className="tut-hinweis" data-anker="tutorial.seite-fehlt">{tt("Dieser Bereich ist gerade nicht sichtbar.")}</p> : null}
        <div className="tut-akt">
          <button type="button" className="tut-btn" data-anker="tutorial.seite-zurueck" disabled={erster} title={erster ? tt("Das ist der erste Schritt.") : ""} onClick={zurueck}>{tt("Zurück")}</button>
          <button type="button" className="tut-btn" data-anker="tutorial.seite-beenden" onClick={schliessen}>{tt("Beenden")}</button>
          <button type="button" className="tut-btn tut-btn-stark" ref={weiterRef} data-anker="tutorial.seite-weiter" onClick={weiter}>{letzter ? tt("Fertig") : tt("Weiter")}</button>
        </div>
      </div>
    </div>
  );
}
