// ============================================================
//  TUTORIAL INTÉGRÉ · LA VISITE SUR PLACE D'UN ÉCRAN. (05.11.2026, phase 2.)
//
//  Ordre de Proprietaire : « le système de tutorium doit être actualisé... ça ne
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
import { seitenTour, artVon, ankerZaehlt, gueltigerSchritt } from "../../lib/tutorial/seiten.js";
import { besuchMerken, besuchVergessen, fortsetzenNehmen } from "../../lib/tutorial/fortsetzen.js";
import { eingabeBeginnt } from "../pwa/neue-version.js";
import { laufendesBuendel } from "../../lib/versionsWache.js";
import { zonenLabel, ersteZeile } from "./zonenWort.js"; import { gezeigteSicht, sichtGewechselt, ausserSicht } from "../tutorial/hostGesten.js"; import { zurueckZiel, pfeilRichtung } from "./schrittWahl.js";
const RAND = 6;            // l'air entre la zone et le halo, en px
const TAKT_MS = 200;
const SUCHEN_MS = 2400;    // le temps laissé à l'écran pour se construire
const NACHMESSEN_MS = 700; // le filet sous les observateurs (transitions CSS)
const FEHLT_MS = 450;      // une zone absente plus longtemps que cela : étape suivante

const sauber = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const tab = () => { try { return window.sessionStorage; } catch { return null; } };
const buendel = () => { try { return laufendesBuendel(document); } catch { return null; } };

// ------------------------------------------------------------
//  05.11.2026 · « LE TUTORIEL DOIT FAIRE ATTENTION AUX UPDATES DE FRONT END
//  EN COURS » (propriétaire). L'écran se refait en continu (têtes de module,
//  Wochenplan, balayages CSS) et chaque version se recharge seule. Donc :
//   · LA VISITE OUVERTE COMPTE COMME UNE SAISIE EN COURS (`eingabeBeginnt`) :
//     la Versionswache, le « neue-version » du worker et le rechargement des
//     morceaux attendent qu'elle soit fermée (`saisieLaeuftIrgendwo`) ; le
//     corps porte aussi `data-tutorial-offen`, pour qui regarde le DOM ;
//   · l'écran et l'étape se notent dans le `sessionStorage` (fortsetzen.js) :
//     après un rechargement, le bouton d'aide propose de reprendre, une fois ;
//   · une zone ABSENTE ou INVISIBLE (taille nulle, `display:none`, repliée
//     dans un <details> fermé, `hidden`, `inert`) se saute sans un mot, y
//     compris quand elle disparaît EN COURS d'étape ;
//   · le halo se remesure sur redimensionnement, défilement et mutation du
//     DOM (ResizeObserver, MutationObserver, regroupés par image), pour suivre
//     une zone que la mise en page déplace.
// ------------------------------------------------------------

/** Un élément vraiment visible à cet instant. */
function istSichtbar(el) {
  if (!el || !el.isConnected) return false;
  const r = el.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return false;
  if (el.closest("[hidden],[inert]")) return false;
  // Dans un <details> fermé, seul son <summary> se voit.
  const zu = el.closest("details:not([open])");
  if (zu) {
    const sum = el.closest("summary");
    if (!sum || sum.parentElement !== zu) return false;
  }
  try { if (window.getComputedStyle(el).visibility === "hidden") return false; } catch { /* rien */ }
  return true;
}

/** Le premier élément VISIBLE qui porte l'ancre. Relu à chaque fois : jamais
 *  de liste d'ancres gardée d'une version de l'écran à l'autre. */
function elementVon(anker) {
  if (!anker || typeof document === "undefined") return null;
  const alle = document.querySelectorAll('[data-anker="' + String(anker).replace(/"/g, "") + '"]');
  for (const el of alle) {
    if (el.closest(".tut-seite")) continue;
    if (istSichtbar(el)) return el;
  }
  return null;
}
const ankerSichtbar = (a) => !!elementVon(a);

/** Le contenu de l'écran : le corps du bureau, ou l'app du Mitarbeiter. */
function wurzel() {
  return document.querySelector("main.main") || document.querySelector(".maapp") || document.body;
}

/** Le libellé d'une zone : la première ligne qui la NOMME (zonenWort.js). */
const labelVon = zonenLabel;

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
  return tab ? ersteZeile(tab) : "";
}

export default function SeitenFuehrung(props) {
  // Sur le CORPS de la page (n°301) : voir l'en-tête.
  return createPortal(<Fuehrung {...props} />, document.body);
}

function Fuehrung({ profil, sicht, kapitel = [], onSchliessen, onFertig, onUeben, onAlle, onSichtWechsel }) {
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
      const t = seitenTour(profil, sicht, { sichtbar: ankerSichtbar, funde, titel: titelVon(profil, sicht) });
      const genug = t && t.schritte.filter((x) => x.anker).length >= 2;
      if (genug || Date.now() - seit > SUCHEN_MS) {
        if (t) {
          // Reprendre là où l'on était (bouton d'aide, après un rechargement) :
          // l'étape notée, ou la suivante qui existe ENCORE sur ce nouvel écran.
          const ab = fortsetzenNehmen(profil, sicht);
          if (ab != null) {
            const j = gueltigerSchritt(t.schritte, Math.min(ab, t.schritte.length - 1), 1, ankerSichtbar);
            if (j > 0) setIndex(j);
          }
          setTour(t);
        } else setLeer(true);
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

  // Avancer et reculer sautent les zones qui ne sont plus là (refonte de
  // l'écran, droit absent, bloc replié) : mesuré au moment du geste.
  const weiter = useCallback(() => {
    if (!tour) return;
    const j = gueltigerSchritt(tour.schritte, index + 1, 1, ankerSichtbar);
    if (j < 0) {
      setFertig(true);
      if (onFertig) onFertig(tour.id);
      return;
    }
    setIndex(j);
  }, [tour, index, onFertig]);
  const zurueck = useCallback(() => {
    if (!tour) return;
    setFertig(false);
    const j = zurueckZiel(tour.schritte, index, ankerSichtbar);   // rev-tutorial 2 : rien de visible avant, on reste
    if (j >= 0) setIndex(j);
  }, [tour, index]);

  // ⓪ Tant que la visite est ouverte, une mise à jour ATTEND (comme pour une
  // saisie) ; l'écran et l'étape se notent pour une reprise après rechargement.
  useEffect(() => {
    const frei = eingabeBeginnt("tutorial.seite");
    try { document.body.setAttribute("data-tutorial-offen", ""); } catch { /* rien */ }
    return () => {
      frei();
      try { document.body.removeAttribute("data-tutorial-offen"); } catch { /* rien */ }
    };
  }, []);
  // L'écran change sous la visite (onglet touché dans la zone montrée) : elle repart sur le NOUVEL écran.
  useEffect(() => {
    if (typeof onSichtWechsel !== "function") return undefined;
    const anfang = gezeigteSicht(document), t = setInterval(() => { const neu = sichtGewechselt(document, anfang); if (neu) onSichtWechsel(neu); }, 300);
    return () => clearInterval(t);
  }, [onSichtWechsel]);
  const standRef = useRef(null);
  useEffect(() => {
    if (!tour) return;
    if (fertig) { standRef.current = null; besuchVergessen(tab()); return; }
    standRef.current = { profil, sicht, index };
    besuchMerken(tab(), { profil, sicht, index, offen: true, buendel: buendel() });
  }, [tour, fertig, profil, sicht, index]);
  // Fermée en cours de route : la trace reste, marquée fermée. Elle ne sera
  // proposée que si une NOUVELLE version se charge entre-temps.
  useEffect(() => () => {
    const st = standRef.current;
    if (st) besuchMerken(tab(), { ...st, offen: false, buendel: buendel() });
  }, []);

  // ② Échap ferme, toujours ; les flèches avancent et reculent.
  useEffect(() => {
    const taste = (e) => {
      if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); e.stopPropagation(); schliessen(); return; }
      if (!tour || fertig) return;
      const richtung = pfeilRichtung(e);   // rev-tutorial 2 : flèche nue seulement (Alt+← reste au navigateur)
      if (!richtung) return;
      e.preventDefault();
      if (richtung > 0) weiter(); else zurueck();
    };
    document.addEventListener("keydown", taste, true);
    return () => document.removeEventListener("keydown", taste, true);
  }, [schliessen, weiter, zurueck, tour, fertig]);

  // ③ Suivre la zone montrée : elle bouge quand la page défile, quand la
  // fenêtre change de taille, quand l'écran se refait autour d'elle. Une zone
  // qui DISPARAÎT en cours d'étape cède la place à l'étape valide suivante.
  useEffect(() => {
    if (!schritt || !schritt.anker || !tour) return undefined;
    let bild = 0, fehltSeit = null, beobachtet = null, aus = false;
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => planen()) : null;
    const springen = () => {
      const j = gueltigerSchritt(tour.schritte, index + 1, 1, ankerSichtbar);
      if (j > index) setIndex(j);
    };
    const messen = () => {
      if (aus) return;
      const el = elementVon(schritt.anker);
      if (!el) {
        setRahmen(null);
        // Un nouveau rendu remplace parfois le nœud : on laisse un battement.
        if (fehltSeit == null) fehltSeit = Date.now();
        else if (Date.now() - fehltSeit >= FEHLT_MS) { fehltSeit = Date.now(); springen(); }
        return;
      }
      fehltSeit = null;
      if (ro && beobachtet !== el) { if (beobachtet) ro.unobserve(beobachtet); ro.observe(el); beobachtet = el; }
      if (gerolltRef.current !== el) {
        gerolltRef.current = el;
        const gross = el.getBoundingClientRect().height > window.innerHeight * 0.55;
        try { el.scrollIntoView({ block: gross ? "start" : "center", inline: "nearest", behavior: "instant" }); } catch { el.scrollIntoView(); }
      }
      const r = el.getBoundingClientRect(); if (ausserSicht(r, window.innerWidth, window.innerHeight)) gerolltRef.current = null;
      setRahmen((alt) => (alt && alt.anker === schritt.anker && Math.abs(alt.x - r.left) < 1 && Math.abs(alt.y - r.top) < 1 && Math.abs(alt.b - r.width) < 1 && Math.abs(alt.h - r.height) < 1
        ? alt : { anker: schritt.anker, x: r.left, y: r.top, b: r.width, h: r.height }));
    };
    // Une mesure par image au plus, quel que soit le nombre d'événements.
    function planen() {
      if (aus || bild) return;
      const raf = typeof window.requestAnimationFrame === "function" ? window.requestAnimationFrame.bind(window) : (fn) => setTimeout(fn, 16);
      bild = raf(() => { bild = 0; messen(); });
    }
    // Les mutations de la surcouche elle-même ne comptent pas : elle se
    // remesurerait sinon à chaque mouvement de son propre halo.
    const mo = typeof MutationObserver === "function" ? new MutationObserver((liste) => {
      const fremd = liste.some((m) => {
        const n = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
        return !(n && typeof n.closest === "function" && n.closest(".tut-seite"));
      });
      if (fremd) planen();
    }) : null;
    messen();
    if (mo) mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "open", "hidden", "data-anker"] });
    if (ro) ro.observe(document.documentElement);
    const t = setInterval(messen, NACHMESSEN_MS);
    window.addEventListener("resize", planen);
    window.addEventListener("scroll", planen, true);
    return () => {
      aus = true;
      clearInterval(t);
      if (bild && typeof window.cancelAnimationFrame === "function") { try { window.cancelAnimationFrame(bild); } catch { /* rien */ } }
      if (mo) mo.disconnect();
      if (ro) ro.disconnect();
      window.removeEventListener("resize", planen);
      window.removeEventListener("scroll", planen, true);
    };
  }, [schritt, tour, index]);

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

  const erster = zurueckZiel(tour.schritte, index, ankerSichtbar) < 0, letzter = gueltigerSchritt(tour.schritte, index + 1, 1, ankerSichtbar) < 0;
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
