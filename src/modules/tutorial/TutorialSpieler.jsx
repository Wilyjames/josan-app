// ============================================================
//  TUTORIAL · LE LECTEUR D'UN CHAPITRE. (Wortlaut 346 et 347 ; concept,
//  sections 3 et 5, lot A.)
//
//  Il se pose AU-DESSUS de l'écran réel du module, qui tourne dans le monde
//  d'exercice : le reste s'assombrit, un halo entoure l'élément dont on parle,
//  un doigt montre le geste, et une carte porte la phrase.
//
//  Il ne connaît aucun écran. Un chapitre est une donnée (lib/tutorial/lauf.js) ;
//  ce lecteur trouve l'élément par son `data-anker`, le même nom que les
//  recettes d'écran, et il fait le geste comme une personne le fait : un
//  toucher sur l'élément. Il n'appelle aucune porte, n'écrit rien lui-même.
//
//  JAMAIS DE SIGNATURE À LA PLACE DE QUELQU'UN : pour le geste
//  « unterschreiben », « Zeig es mir » montre où l'on signe et ne trace rien.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../i18n.js";
import { vorlesen, vorlesenStoppen, vorlesenVerfuegbar } from "../assistent/stimme.js";
import { laufStart, laufSchritt, laufStand, laufWeiter, laufZurueck, beweisErbracht } from "../../lib/tutorial/lauf.js";
import { escapeVerlaesst, fokusAuf } from "./tasten.js"; import { verborgen, ausserSicht, tippZiel, geduldVorbei } from "./hostGesten.js";

const RAND = 6;            // l'air entre l'élément et le halo, en px
const WARTEN_MS = 6000;    // au-delà, l'élément est dit absent, pas attendu sans fin
const TAKT_MS = 200;

/** Le premier élément VISIBLE qui porte l'ancre (un volet fermé le garde à 0×0). */
function elementVon(anker) {
  if (!anker || typeof document === "undefined") return null;
  const alle = document.querySelectorAll('[data-anker="' + String(anker).replace(/"/g, "") + '"]');
  for (const el of alle) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && !verborgen(el)) return el;
  }
  return null;
}

/** Écrit dans un champ comme une personne : par le poseur natif, puis l'événement
 *  que React écoute. Sans cela React garde l'ancienne valeur. */
function schreibeIn(el, text) {
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setzer = Object.getOwnPropertyDescriptor(proto, "value");
  if (setzer && setzer.set) setzer.set.call(el, text); else el.value = text;
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

// 02.10.2026 · Wortlaut 373 : le geste demandé s ÉCRIT, il ne se devine plus au
// pictogramme. Des appels littéraux, pour que le banc des six langues les voie.
const gesteWort = (g) => (g === "tippen" ? tt("Tippen") : g === "schreiben" ? tt("Schreiben")
  : g === "wischen" ? tt("Wischen") : g === "unterschreiben" ? tt("Unterschreiben") : tt("Lesen"));

const GESTE_BILD = { tippen: "👆", schreiben: "✍️", wischen: "👆", unterschreiben: "✍️", lesen: "" };

/** Le parcours vit ici ; l'état d'UNE étape vit dans `Buehne`, remontée à
 *  chaque étape : tout y repart de zéro sans qu'un effet ait à le remettre. */
export default function TutorialSpieler(props) {
  const [lauf, setLauf] = useState(() => laufStart(props.kapitel)); const [stimme, setStimme] = useState(false); // la voix vaut pour le chapitre, pas pour une étape
  const schluessel = !lauf || lauf.refus ? "refus" : lauf.fertig ? "ende" : "s" + lauf.index;
  // Sur le CORPS de la page : aucun ancêtre transformé ne recadre le voile.
  // C est le défaut du n°301 : un `position: fixed` posé sous un ancêtre à
  // `transform` ou à `backdrop-filter` (la barre haute en porte un) se cadre
  // sur cet ancêtre et non sur l écran. Le halo et la carte doivent couvrir
  // tout l écran, barres comprises (Wortlaut 360).
  return createPortal(<Buehne key={schluessel} {...props} lauf={lauf} setLauf={setLauf} stimme={stimme} setStimme={setStimme} />, document.body);
}

export function Buehne({ kapitel, sprache = "de", onEnde, onAbbruch, lauf, setLauf, stimme = false, setStimme = () => {} }) {
  const [rahmen, setRahmen] = useState(null);       // le rectangle de l'élément, ou null
  const [fehlt, setFehlt] = useState(false);        // cherché, et pas trouvé à temps
  const [modus, setModus] = useState("ruhe");       // ruhe | zeigt | probiert
  const [erledigt, setErledigt] = useState(false);  // le geste de l'étape est fait
  // rev-tutorial 1 : « Vorlesen » vit chez le parent : la Buehne se remonte à chaque étape.
  const klickRef = useRef(null);
  const seitRef = useRef(0);
  const gerolltRef = useRef(null);
  const hauptRef = useRef(null);   // le bouton principal de la carte : il prend le focus (tasten.js)
  useEffect(() => { fokusAuf(hauptRef.current); }, []);
  const schritt = lauf && !lauf.refus ? laufSchritt(lauf) : null;
  const stand = lauf && !lauf.refus ? laufStand(lauf) : null;
  const geste = schritt ? schritt.geste || "lesen" : "lesen";
  const fertig = !!(lauf && lauf.fertig);

  // Suivre l'élément : il bouge quand la page défile ou qu'un volet s'ouvre.
  useEffect(() => {
    if (!schritt || fertig) return undefined;
    if (!schritt.anker) return undefined;
    seitRef.current = Date.now();   // la patience repart à CHAQUE étape (hostGesten ⑦)
    const messen = () => {
      const el = elementVon(schritt.anker);
      if (!el) {
        setRahmen(null);
        if (geduldVorbei(seitRef.current, Date.now(), WARTEN_MS)) setFehlt(true);
        return;
      }
      if (gerolltRef.current !== el) {
        gerolltRef.current = el;
        const gross = el.getBoundingClientRect().height > window.innerHeight * 0.6;
        try { el.scrollIntoView({ block: gross ? "start" : "center", inline: gross ? "start" : "center", behavior: "instant" }); } catch { el.scrollIntoView(); }
      }
      const r = el.getBoundingClientRect();
      if (ausserSicht(r, window.innerWidth, window.innerHeight)) gerolltRef.current = null;   // la page a bougé : on le ramène au prochain battement
      setFehlt(false);
      setRahmen((alt) => (alt && Math.abs(alt.x - r.left) < 1 && Math.abs(alt.y - r.top) < 1 && Math.abs(alt.b - r.width) < 1 && Math.abs(alt.h - r.height) < 1
        ? alt : { x: r.left, y: r.top, b: r.width, h: r.height }));
    };
    messen();
    const t = setInterval(messen, TAKT_MS);
    window.addEventListener("resize", messen);
    window.addEventListener("scroll", messen, true);
    return () => { clearInterval(t); window.removeEventListener("resize", messen); window.removeEventListener("scroll", messen, true); };
  }, [schritt, fertig]);

  // Ce que la personne touche, quand elle essaie elle-même.
  useEffect(() => {
    if (!schritt || fertig) return undefined;
    const ziel = (schritt.beweis && schritt.beweis.art === "klick" && schritt.beweis.anker) || schritt.anker;
    const beiKlick = (e) => {
      if (!ziel || !e.target || typeof e.target.closest !== "function") return;
      if (e.target.closest('[data-anker="' + ziel + '"]')) { klickRef.current = ziel; if (!schritt.beweis) setErledigt(true); }
    };
    const beiEingabe = (e) => {
      if (geste !== "schreiben" || schritt.beweis) return;
      if (e.target && e.target.closest && e.target.closest('[data-anker="' + schritt.anker + '"]') && String(e.target.value || "").trim()) setErledigt(true);
    };
    document.addEventListener("click", beiKlick, true);
    document.addEventListener("input", beiEingabe, true);
    return () => { document.removeEventListener("click", beiKlick, true); document.removeEventListener("input", beiEingabe, true); };
  }, [schritt, fertig, geste]);

  // La preuve déclarée d'une étape se relit au même pas que l'élément.
  useEffect(() => {
    if (!schritt || fertig || !schritt.beweis || erledigt) return undefined;
    const t = setInterval(() => {
      const b = schritt.beweis;
      const da = b.anker && elementVon(b.anker) ? [b.anker] : [];
      if (beweisErbracht(schritt, { anker: da, klick: klickRef.current }) === true) setErledigt(true);
    }, TAKT_MS);
    return () => clearInterval(t);
  }, [schritt, fertig, erledigt]);

  // La voix : seulement quand la personne l'a demandée.
  useEffect(() => {
    if (!stimme || !schritt || fertig) return undefined;
    vorlesen(tt(schritt.satz), { sprache });
    return () => { vorlesenStoppen(); };
  }, [stimme, schritt, fertig, sprache]);
  useEffect(() => () => { vorlesenStoppen(); }, []);

  // ------------------------------------------------------------
  //  S196-2 (BUGS-947) — LES MINUTEURS DU TUTORIAL SURVIVAIENT A SA FERMETURE.
  //
  //  `zeigen` pose des `setTimeout` et un `setInterval` (il tape le texte lettre par lettre, il clique,
  //  il fait defiler) sans garder leurs identifiants, et aucun nettoyage ne les coupait. Apres le ✕, ils
  //  continuaient : ils CLIQUAIENT sur l element de l ecran reel, ils ECRIVAIENT dans le champ reel, et
  //  ils appelaient `setLauf` sur un composant parti : un geste de l application fait par un Tutorial ferme.
  //  Les identifiants vivent donc dans un ref, et une seule fonction les coupe : au demontage, et par le ✕.
  // ------------------------------------------------------------
  const uhrenRef = useRef([]);
  const merkeUhr = useCallback((id) => { uhrenRef.current.push(id); return id; }, []);
  const uhrenStoppen = useCallback(() => {
    for (const id of uhrenRef.current) { clearTimeout(id); clearInterval(id); }
    uhrenRef.current = [];
  }, []);
  useEffect(() => () => { uhrenStoppen(); }, [uhrenStoppen]);
  const abbrechen = useCallback(() => {
    uhrenStoppen();
    if (typeof onAbbruch === "function") onAbbruch();
  }, [uhrenStoppen, onAbbruch]);
  const beiTaste = (e) => { if (escapeVerlaesst(e, { probiert: modus === "probiert" })) { e.preventDefault(); abbrechen(); } };   const voileFokus = { tabIndex: -1, onKeyDown: beiTaste };   // rev-tutorial 4 : un toucher sur le voile y garde le focus, Échap y quitte encore

  const weiter = useCallback(() => setLauf((l) => laufWeiter(l)), [setLauf]);

  /** Le Tutorial fait le geste, lentement, puis passe à la suite. */
  const zeigen = useCallback((dann) => {
    if (!schritt) return;
    const el = elementVon(schritt.anker);
    setModus("zeigt");
    const fertigMachen = () => { setErledigt(true); if (dann) merkeUhr(setTimeout(dann, 700)); else setModus("ruhe"); };
    if (!el || geste === "lesen" || geste === "unterschreiben") { merkeUhr(setTimeout(fertigMachen, 900)); return; }
    if (geste === "tippen") { merkeUhr(setTimeout(() => { try { tippZiel(el).click(); } catch { /* l'étape suivante dira ce qui manque */ } fertigMachen(); }, 1100)); return; }
    if (geste === "schreiben") {
      const feld = el.matches("input,textarea") ? el : el.querySelector("input,textarea");
      const text = String(schritt.beispiel || "");
      if (!feld || !text) { merkeUhr(setTimeout(fertigMachen, 900)); return; }
      let i = 0;
      const t = merkeUhr(setInterval(() => {
        i += 1; schreibeIn(feld, text.slice(0, i));
        if (i >= text.length) { clearInterval(t); fertigMachen(); }
      }, 55));
      return;
    }
    if (geste === "wischen") {
      try { el.scrollBy({ left: Math.round(el.clientWidth * 0.8), behavior: "smooth" }); } catch { /* rien à faire défiler */ }
      merkeUhr(setTimeout(fertigMachen, 1200));
    }
  }, [schritt, geste, merkeUhr]);

  // Quand la personne a réussi son geste : on le dit, puis on avance.
  useEffect(() => {
    if (modus !== "probiert" || !erledigt) return undefined;
    const t = setTimeout(weiter, 1100);
    return () => clearTimeout(t);
  }, [modus, erledigt, weiter]);

  /** « Weiter » ne laisse jamais un chapitre en panne : si l'étape demandait un
   *  toucher ou une saisie qui n'a pas eu lieu, le Tutorial le fait d'abord. */
  const weiterGedrueckt = () => {
    if (modus === "zeigt") return;
    if (!erledigt && (geste === "tippen" || geste === "schreiben") && elementVon(schritt.anker)) { zeigen(weiter); return; }
    weiter();
  };

  const karteOben = useMemo(() => {
    if (!rahmen || typeof window === "undefined") return false;
    const H = window.innerHeight;
    const oben = Math.max(0, rahmen.y), unten = Math.min(H, rahmen.y + rahmen.h);
    // Un grand élément : la carte va là où il reste le plus de place.
    if (unten - oben > H * 0.6) return oben > H - unten;
    return (oben + unten) / 2 > H * 0.52;
  }, [rahmen]);

  if (!lauf || lauf.refus) {
    return (
      <div className="tut-karte tut-karte-mitte" data-anker="tutorial.fehler" role="alert" onKeyDown={beiTaste}>
        <p className="tut-satz">{tt("Dieses Kapitel lässt sich nicht abspielen.")}</p>
        <div className="tut-akt"><button type="button" className="tut-btn" ref={hauptRef} onClick={abbrechen}>{tt("Zur Übersicht")}</button></div>
      </div>);
  }

  // ---------- la fin du chapitre : ce qu'il faut retenir ----------
  if (fertig) {
    return (
      <>
        <div className="tut-schleier tut-schleier-voll" {...voileFokus} />
        <div className="tut-karte tut-karte-mitte" data-anker="tutorial.ende" role="dialog" aria-label={tt(kapitel.titel)} onKeyDown={beiTaste}>
          <div className="tut-ende-kopf">
            <span className="tut-ende-medaille" aria-hidden="true">🏅</span>
            <div className="tut-ende-text">
              <p className="tut-ende-geschafft">{tt("Geschafft")}</p>
              <p className="tut-kopf">{tt(kapitel.titel)}</p>
            </div>
          </div>
          {(kapitel.merke || []).length ? (
            <div className="tut-ende-block tut-ende-merke" data-anker="tutorial.merke">
              <p className="tut-zwischen">{tt("Das merkst du dir")}</p>
              <ul className="tut-liste tut-liste-merke">{kapitel.merke.map((m) => <li key={m}>{tt(m)}</li>)}</ul>
            </div>) : null}
          {(kapitel.fehler || []).length ? (
            <div className="tut-ende-block tut-ende-fehler" data-anker="tutorial.fehlerliste">
              <p className="tut-zwischen">{tt("Häufige Fehler")}</p>
              <ul className="tut-liste tut-liste-fehler">{kapitel.fehler.map((m) => <li key={m}>{tt(m)}</li>)}</ul>
            </div>) : null}
          <div className="tut-akt">
            <button type="button" className="tut-btn" data-anker="tutorial.nochmal" onClick={() => setLauf(laufStart(kapitel))}>{tt("Noch einmal")}</button>
            <button type="button" className="tut-btn tut-btn-stark" data-anker="tutorial.fertig" ref={hauptRef} onClick={() => onEnde && onEnde(kapitel.id)}>{tt("Zur Übersicht")}</button>
          </div>
        </div>
      </>);
  }

  // Le halo ne sort jamais de l'écran : un élément plus grand que lui (le plan
  // d'une semaine) est montré par sa partie visible.
  const loch = (() => {
    if (!rahmen || !schritt.anker) return null;
    const W = window.innerWidth, H = window.innerHeight;
    const x0 = Math.max(0, rahmen.x - RAND), y0 = Math.max(0, rahmen.y - RAND);
    const x1 = Math.min(W, rahmen.x + rahmen.b + RAND), y1 = Math.min(H, rahmen.y + rahmen.h + RAND);
    return x1 > x0 && y1 > y0 ? { x: x0, y: y0, b: x1 - x0, h: y1 - y0 } : null;
  })();
  const wartet = !!schritt.anker && !rahmen && !fehlt;

  return (
    <>
      {/* Le voile : quatre panneaux autour de l'élément, qui reste clair. */}
      {loch ? (
        <>
          <div className="tut-schleier" style={{ left: 0, top: 0, right: 0, height: loch.y }} {...voileFokus} />
          <div className="tut-schleier" style={{ left: 0, top: loch.y + loch.h, right: 0, bottom: 0 }} {...voileFokus} />
          <div className="tut-schleier" style={{ left: 0, top: loch.y, width: loch.x, height: loch.h }} {...voileFokus} />
          <div className="tut-schleier" style={{ left: loch.x + loch.b, top: loch.y, right: 0, height: loch.h }} {...voileFokus} />
          <div className={"tut-halo" + (modus === "probiert" ? " tut-halo-frei" : "")} data-anker="tutorial.halo"
            style={{ left: loch.x, top: loch.y, width: loch.b, height: loch.h }} />
          {GESTE_BILD[geste] && modus !== "probiert" ? (
            <div className={"tut-finger tut-finger-" + geste + (modus === "zeigt" ? " tut-finger-tut" : "")} aria-hidden="true"
              style={{ left: loch.x + loch.b / 2, top: loch.y + loch.h / 2 }}>{GESTE_BILD[geste]}</div>) : null}
        </>
      ) : <div className="tut-schleier tut-schleier-voll" {...voileFokus} />}

      <div className={"tut-karte" + (loch ? (karteOben ? " tut-karte-oben" : " tut-karte-unten") : " tut-karte-mitte")}
        data-anker="tutorial.karte" role="dialog" aria-label={tt(kapitel.titel)} onKeyDown={beiTaste}>
        <div className="tut-karte-kopf">
          <span className="tut-kopf">{tt(kapitel.titel)}</span>
          <span className="tut-punkte" aria-hidden="true">
            {Array.from({ length: Math.min(stand.von || 0, 7) }, (_, i) => <i key={i} className={i < stand.schritt ? "an" : ""} />)}
          </span>
          <span className="tut-stand" data-anker="tutorial.stand">{stand.schritt} / {stand.von}</span>
          {vorlesenVerfuegbar() ? (
            <button type="button" className="tut-rund" data-anker="tutorial.stimme" aria-pressed={stimme}
              title={stimme ? tt("Vorlesen ausschalten") : tt("Vorlesen")} aria-label={stimme ? tt("Vorlesen ausschalten") : tt("Vorlesen")}
              onClick={() => setStimme((v) => !v)}>{stimme ? "🔊" : "🔈"}</button>) : null}
          <button type="button" className="tut-rund" data-anker="tutorial.schliessen" title={tt("Kapitel verlassen")} aria-label={tt("Kapitel verlassen")}
            onClick={abbrechen}>✕</button>
        </div>
        <span className={"tut-geste tut-geste-" + (geste || "lesen")} data-anker="tutorial.geste">
          <span aria-hidden="true">{GESTE_BILD[geste] || "📖"}</span> {gesteWort(geste)}
        </span>
        <p className="tut-satz" data-anker="tutorial.satz" aria-live="polite">{tt(schritt.satz)}</p>
        {wartet ? <p className="tut-hinweis" data-anker="tutorial.wartet">{tt("Einen Moment, die Seite baut sich auf …")}</p> : null}
        {fehlt ? <p className="tut-hinweis tut-warn" data-anker="tutorial.fehlt">{tt("Dieses Element ist gerade nicht auf dem Bildschirm. Geh weiter, oder starte das Kapitel neu.")}</p> : null}
        {modus === "probiert" && !erledigt ? <p className="tut-hinweis" data-anker="tutorial.dran">{tt("Du bist dran. Mach es im hellen Feld.")}</p> : null}
        {modus === "probiert" && erledigt ? <p className="tut-hinweis tut-gut" data-anker="tutorial.richtig">{tt("Genau so.")}</p> : null}
        {geste === "unterschreiben" ? <p className="tut-hinweis">{tt("Hier unterschreibst du selbst. Das Tutorial unterschreibt nie für dich.")}</p> : null}
        <div className="tut-akt">
          <button type="button" className="tut-btn" data-anker="tutorial.zurueck" disabled={stand.erster || modus === "zeigt"}
            title={stand.erster ? tt("Das ist der erste Schritt.") : modus === "zeigt" ? tt("Das Tutorial zeigt gerade den Schritt.") : ""}
            onClick={() => setLauf((l) => laufZurueck(l))}>{tt("Zurück")}</button>
          {geste !== "lesen" && loch ? (
            <>
              <button type="button" className="tut-btn" data-anker="tutorial.zeig" disabled={modus === "zeigt"}
                title={modus === "zeigt" ? tt("Das Tutorial zeigt gerade den Schritt.") : ""}
                onClick={() => zeigen(geste === "unterschreiben" ? null : weiter)}>{tt("Zeig es mir")}</button>
              <button type="button" className="tut-btn" data-anker="tutorial.probier" disabled={modus === "zeigt"} aria-pressed={modus === "probiert"}
                title={modus === "zeigt" ? tt("Das Tutorial zeigt gerade den Schritt.") : ""}
                onClick={() => setModus("probiert")}>{tt("Ich probiere es")}</button>
            </>) : null}
          <button type="button" className="tut-btn tut-btn-stark" data-anker="tutorial.weiter" ref={hauptRef} disabled={modus === "zeigt"}
            title={modus === "zeigt" ? tt("Das Tutorial zeigt gerade den Schritt.") : ""}
            onClick={weiterGedrueckt}>{stand.letzter ? tt("Fertig") : tt("Weiter")}</button>
        </div>
      </div>
      {/* Tant que la personne n'essaie pas elle-même, un toucher sur l'élément ne fait rien :
          on lit d'abord. « Ich probiere es » retire cette vitre. */}
      {loch && modus !== "probiert" ? <div className="tut-vitre" style={{ left: loch.x, top: loch.y, width: loch.b, height: loch.h }} {...voileFokus} /> : null}
    </>
  );
}
