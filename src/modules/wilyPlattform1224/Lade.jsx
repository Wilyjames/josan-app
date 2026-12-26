// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA FENÊTRE « WILY » SUR LES AUTRES ÉCRANS (lot 5 ; référence fein-modulwily).
//  Le rond « W » l'ouvre là où l'on travaille. Clé josan:wily_plattform_1224, par la porte de smart/components/JosanTiroir.jsx : éteinte, c'est le tiroir d'hier et
//  ce fichier n'est jamais chargé. Mêmes props que lui, aucune de plus : la coque ne sait pas lequel des deux elle montre.
//   · dès 80 rem : une carte à droite, SANS voile, l'écran dessous reste vivant (décision MAQUETTE, 24.12.2026) ; il ne s'écarte que s'il lui
//     reste 1100 px, mesurés : plus étroit, les cases du plan couperaient des noms, et la carte se pose par-dessus (marque `data-wpl-lade-seite` sur <html> : "platz" ou "drauf") ; plus étroit : le voile d'hier ; au téléphone : une feuille qui monte du bas ;
//   · deux états : ce que l'écran a à dire (LadeInhalt.jsx), et la conversation. Un seul champ, un seul cerveau : l'`AssistentFrage` que la coque donne en `children`, avec ses
//     portes et ses droits ; ici on tient seulement son onglet, et on lui pose une question quand un bouton le demande. Son habit est celui de « Frag Wily » (wilyTeam1224/stil) ;
//   · fermée, elle reste montée et cachée (React <Activity>) : la question et la réponse sont encore là quand on la rouvre. Cachée, elle ne lit ni ne calcule
//     rien : ses effets sont défaits, et la coque ne la redessine pas (`memo`) ;
//   · sur l'écran « Wily », elle n'existe pas : le champ y est déjà (zustand.js#plattformDa). Au téléphone le rond reste dans la barre du bas : il mène alors dans ce champ.
// ============================================================
import { Activity, cloneElement, isValidElement, memo, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { tt } from "../../i18n.js";
import { auftraegeLesen } from "../../lib/assistent/auftraege.js";
import { istRelaisAntwort } from "../../lib/assistent/staffelstab.js";
import { useWurzelMarke } from "../gemeinsam/wurzelMarke.js";
import { geraeteSpeicher } from "../smart/speicher.js";
import { LESEN_KNOPF, useFadenMarken } from "../wilyTeam1224/useFadenMarken.js";
import LadeInhalt from "./LadeInhalt.jsx";
import Zeichen from "./teile/Zeichen.jsx";
import { SITZ, briefVon, seheWort, sitzNach, wertVon } from "./daten/lade.js";
import { GESPRAECH, START } from "./reiter.js";
import { briefLegen, plattformAbonnieren, plattformDa } from "./zustand.js";
import kugel from "./bilder/kugel.webp";
import "../wilyTeam1224/stil/gemeinsam.css";
import "../wilyTeam1224/stil/zeichen.css";
import "../wilyTeam1224/stil/feld.css";
import "../wilyTeam1224/stil/antwort.css";
import "../wilyTeam1224/stil/ja.css";
import "../wilyTeam1224/stil/hoert.css";
import "./stil/lade.css"; import ChatRueck, { ChatHerkunft, ChatWahl } from "../wilyChat1225/ChatRueck.jsx"; import { satzAusNachricht } from "../wilyChat1225/satz.js"; import { orteVon } from "../wilyChat1225/vomMa1226.js"; import { woerterDerWelt } from "../../lib/assistent/faktenraum.js";

const BREIT = "(min-width:80rem)", KEINE_BEISPIELE = ["-"];   // les exemples d'AssistentFrage : aucun ici, son champ garde « Frag mich etwas … »
const schmal = () => { try { return !window.matchMedia(BREIT).matches; } catch { return false; } };
const auftragsbuch = () => { try { return auftraegeLesen(geraeteSpeicher()); } catch { return null; } };
const hoeheVon = (wahl, mass) => { const el = document.querySelector(wahl), r = el ? el.getBoundingClientRect() : null; return `${r && r.height ? Math.max(0, Math.round(mass(r))) : 0}px`; };

/** Le contenu garde-t-il 1100 px à côté de la carte (25,5 rem et ses 0,9375 de bord) ? Mesuré sur sa boîte : le menu replié ou l'échelle de texte comptent. */
const GENUG = 1100, PLATZ_REM = 26.4375;
const reicht = () => {
  const inhalt = document.querySelector(".main>.content"); if (!inhalt || schmal()) return false;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, rand = parseFloat(getComputedStyle(inhalt).paddingLeft) || 0;
  return inhalt.getBoundingClientRect().width - 2 * rand - PLATZ_REM * rem >= GENUG;
};
/** La page s'écarte ou revient (`tun`) sans que la personne perde sa ligne : ce qu'elle avait sous les yeux, au milieu de l'écran, y reste. */
const ohneSprung = (tun) => {
  const inhalt = document.querySelector(".main>.content"); if (!inhalt || !(window.scrollY > 0) || schmal()) { tun(); return; }
  const e = document.elementFromPoint(inhalt.getBoundingClientRect().left + 60, window.innerHeight * .45), da = e && inhalt.contains(e) ? e : null, vor = da ? da.getBoundingClientRect().top : 0;
  tun(); if (da) window.scrollBy({ top: da.getBoundingClientRect().top - vor, behavior: "instant" });
};

function Fenster({ sitz, gehen, onZu, onWeicht = onZu, kontext, beifahrer = null, onGehZu = null, onSpaeter = null, onDossier = null, onGanz = null, onLage = null, stadtFrage = null, chatFrage = null, children }) {
  const huelle = useRef(null), kopf = useRef(null), wurzel = useRef(null), offenMarke = useWurzelMarke("data-wpl-lade-auf", null, ".jt-tor");   // tant qu'elle est là, le rond « W » se tait (stil/lade.css)
  const [frage, setFrage] = useState(null), [letzte, setLetzte] = useState(null), [begonnen, setBegonnen] = useState(false), [abbruch, setAbbruch] = useState(0);
  const feld = isValidElement(children) ? children : null, host = feld ? feld.props : {}, redet = !!feld && sitz.ort === GESPRAECH;
  useFadenMarken(wurzel);

  const insGespraech = useCallback(() => { setBegonnen(true); gehen(GESPRAECH); }, [gehen]);
  const fragen = (text) => { setFrage((f) => ({ text, t: (f ? f.t : 0) + 1 })); insGespraech(); };
  // 25.12 (FONCTIONS-2) : la ville n'a pas su répondre ; la question est posée ici, par-dessus elle. Dite, elle reçoit une réponse dite (AssistentFrage, `gesprochen`).
  const vonStadt = stadtFrage ? stadtFrage.t : 0, zuletztStadt = useRef(0);
  useEffect(() => { if (!vonStadt || zuletztStadt.current === vonStadt) return; zuletztStadt.current = vonStadt; setFrage((f) => ({ text: stadtFrage.text, t: (f ? f.t : 0) + 1, gesprochen: stadtFrage.gesprochen })); insGespraech(); }, [vonStadt, stadtFrage, insGespraech]);
  // 25.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) : une nachricht d'un chat, dite comme on la dirait soi-même ; sa réponse peut y retourner, après un Ja (ChatRueck.jsx)
  const vomChat = chatFrage ? chatFrage.t : 0, zuletztChat = useRef(0), [ausChat, setAusChat] = useState(null);
  useEffect(() => {
    if (!vomChat || zuletztChat.current === vomChat) return; zuletztChat.current = vomChat; let w = null, welt = null; try { welt = typeof host.welt === "function" ? host.welt() : host.welt; w = woerterDerWelt(welt); } catch { /* ohne Namen geht es auch */ }
    const s = satzAusNachricht({ ...chatFrage, woerter: w, orte: (n, iso) => orteVon(welt, n, iso) }); if (!s) return; setLetzte(null); setAusChat({ q: { ...chatFrage, personen: (w && w.personen) || [] }, dazu: s.dazu, ...(s.wahl ? { wahl: s.wahl, titel: s.titel, hinweis: s.hinweis } : {}) }); if (s.satz) setFrage((f) => ({ text: s.satz, t: (f ? f.t : 0) + 1 })); insGespraech();
  }, [vomChat, chatFrage, insGespraech]);   // eslint-disable-line react-hooks/exhaustive-deps -- je Nachricht einmal
  const hoert = () => !!(wurzel.current && wurzel.current.querySelector(".ja-hoert")), verwerfen = () => setAbbruch((n) => n + 1);
  /** Fermer : ce que le micro entend est jeté, la voix se tait (AssistentFrage les coupe en se cachant ; ici on le lui dit, pour que ses boutons soient au repos au retour). */
  const zu = () => {
    if (hoert()) verwerfen();
    const liest = wurzel.current && wurzel.current.querySelector(`${LESEN_KNOPF}[aria-pressed="true"]`); if (liest) liest.click();
    onZu();
  };
  const ganz = () => { briefLegen(briefVon(letzte, auftragsbuch())); onGanz(); };
  const taste = (e) => { if (e.key !== "Escape" || e.defaultPrevented) return; e.stopPropagation(); if (hoert()) verwerfen(); else zu(); };

  // Entre l'en-tête de l'app et sa barre du bas, mesurés : une bande de démonstration ou « offline » les déplace. Dès 80 rem elle commence sous la barre du module (« Disposition · Wochenplan … »),
  // que personne ne touche : son bas réel, `--wpl-unter` ; tous les modules ne l'ont pas, et elle part avec la page quand on défile.
  useLayoutEffect(() => {
    const el = huelle.current; if (!el) return undefined;
    const messen = () => { el.style.setProperty("--wpl-oben", hoeheVon(".shell .mainbar", (r) => r.bottom)); el.style.setProperty("--wpl-unten", hoeheVon(".mobbar", (r) => window.innerHeight - r.top)); };
    const seite = document.documentElement, marke = "data-wpl-lade-seite";   // les messages de l'app s'écartent, et la page si elle a la place (stil/lade.css) ; fermée ou cachée : plus rien
    const setzen = () => { const wie = reicht() ? "platz" : "drauf"; if (seite.getAttribute(marke) !== wie) ohneSprung(() => seite.setAttribute(marke, wie)); };
    setzen();
    let bild = 0, zuletzt = "";
    const unter = () => { bild = 0; setzen(); const px = `${Math.max(0, ...[".shell .mainbar", ".main>.content .zentrale"].map((w) => parseInt(hoeheVon(w, (r) => r.bottom), 10)))}px`; if (px !== zuletzt) el.style.setProperty("--wpl-unter", (zuletzt = px)); };
    const gleich = () => { if (!bild) bild = requestAnimationFrame(unter); }, inhalt = document.querySelector(".main>.content"), ro = inhalt && typeof ResizeObserver === "function" ? new ResizeObserver(gleich) : null;
    if (ro) ro.observe(inhalt); window.addEventListener("scroll", gleich, { passive: true }); unter();
    messen(); window.addEventListener("resize", messen); window.addEventListener("resize", gleich);
    return () => { if (ro) ro.disconnect(); cancelAnimationFrame(bild); window.removeEventListener("scroll", gleich); window.removeEventListener("resize", gleich); window.removeEventListener("resize", messen); ohneSprung(() => seite.removeAttribute(marke)); };
  }, []);
  // Le clavier commence dans la fenêtre et revient au rond « W » — sauf si un autre écran l'a déjà pris.
  useEffect(() => {
    const el = huelle.current; if (kopf.current) kopf.current.focus({ preventScroll: true });
    return () => { const da = document.activeElement, w = document.querySelector('[data-anker="josan-knopf"]'); if (w && (!da || da === document.body || (el && el.contains(da)))) w.focus({ preventScroll: true }); };
  }, []);
  // Sous 80 rem elle couvre l'écran : qui en ouvre un autre (la barre du bas, « Zurück ») veut le voir.
  useEffect(() => { if (!sitz.wechsel || !schmal()) return undefined; const t = setTimeout(onWeicht, 0); return () => clearTimeout(t); }, [sitz.wechsel, onWeicht]);

  return (
    <div className="no-print" data-wpl-lade="" data-ueber-stadt={stadtFrage ? "" : undefined} data-theme={stadtFrage ? "dark" : undefined} ref={huelle}>
      <span hidden ref={offenMarke} />
      <div className="wpl-lade-schleier" aria-hidden="true" onClick={zu} />
      <aside className="wpl-lade-tafel" data-ort={redet ? GESPRAECH : START} data-anker="josan-tiroir" role="dialog" aria-label={tt("Wily")} onKeyDown={taste}>
        <header className="wpl-lade-kopf">
          <img src={kugel} alt="" />
          <span className="wpl-lade-name" tabIndex={-1} ref={kopf}><b>{tt("Wily")}</b><small data-anker="josan-tiroir-kontext">{stadtFrage ? tt("Digitaler Zwilling") : seheWort(kontext)}</small></span>
          <button type="button" className="wpl-lade-zu" data-anker="josan-tiroir-zu" aria-label={tt("Schließen")} title={tt("Schließen")} onClick={zu}><Zeichen name="kreuz" /></button>
        </header>
        {redet ? (
          <nav className="wpl-lade-weg" aria-label={tt("Wily")}>
            <button type="button" className="wpl-lade-text" data-anker="wily.lade.schirm" onClick={() => gehen(START)}><Zeichen name="chevron" />{tt("Auf diesem Schirm")}</button>
            {onGanz ? <button type="button" className="wpl-lade-text" data-anker="josan-tiroir-ganz" onClick={ganz}>{tt("Ganzes Gespräch öffnen")}</button> : null}
          </nav>
        ) : (
          <LadeInhalt kontext={kontext} beifahrer={beifahrer} ctx={host} fragen={fragen} onGehZu={onGehZu} onSpaeter={onSpaeter} onDossier={onDossier} onLage={onLage} onZu={zu}
            onAnsehen={onGanz ? () => { briefLegen({ reiter: "smart" }); onGanz(); } : null} onGanz={onGanz ? ganz : null}
            onWeiter={feld && (begonnen || (Array.isArray(host.meldungen) && host.meldungen.some(istRelaisAntwort))) ? () => gehen(GESPRAECH) : null} />
        )}
        {redet && ausChat && chatFrage ? <ChatHerkunft q={ausChat.q} dazu={ausChat.dazu} /> : null}{redet && ausChat && chatFrage && ausChat.wahl ? <ChatWahl wahl={ausChat.wahl} titel={ausChat.titel} hinweis={ausChat.hinweis} onWahl={(w) => { setAusChat((x) => (x ? { ...x, wahl: null } : x)); fragen(w.satz); }} /> : null}
        {feld ? (
          <section className="wpl-lade" data-wtm={redet ? GESPRAECH : START} data-anker="josan-tiroir-frage" ref={wurzel}>
            {cloneElement(feld, { ganzerFaden: true, ohneKopf: true, ohneReiter: true, ohneKi: true, ohneBriefing: true, beispiele: KEINE_BEISPIELE,
              reiter: redet ? GESPRAECH : START, onReiter: insGespraech, onAntwort: setLetzte, startFrage: frage, diktatAus: abbruch })}
            <button type="button" className="wtm-abbruch" onClick={verwerfen}>{tt("Abbrechen")}</button>
          </section>
        ) : null}
        {redet && ausChat && chatFrage ? <ChatRueck q={ausChat.q} letzte={letzte} /> : null}
      </aside>
    </div>
  );
}

function Lade(p) {
  const { offen = false, onZu } = p, weg = useSyncExternalStore(plattformAbonnieren, plattformDa, () => false), [z, setZ] = useState(SITZ);
  const sitz = weg ? SITZ : sitzNach(z, { offen, schirm: wertVon(p.kontext, "schirm") });   // jamais ouverte, ou sur l'écran « Wily » : SITZ, et rien n'est monté
  if (sitz !== z) setZ(sitz);
  const gehen = useCallback((ort) => setZ((x) => ({ ...x, ort })), []);
  useEffect(() => { if (!weg || !offen) return; onZu(); const f = document.getElementById("assistent-eingabe"); if (f) f.focus(); }, [weg, offen, onZu]);
  return sitz === SITZ ? null : <Activity mode={offen ? "visible" : "hidden"}><Fenster {...p} sitz={sitz} gehen={gehen} /></Activity>;
}
/** Fermée avant, fermée après : la coque se redessine à chaque minute et à chaque lecture, la fenêtre cachée n'en sait rien. */
export default memo(Lade, (a, b) => !a.offen && !b.offen);
