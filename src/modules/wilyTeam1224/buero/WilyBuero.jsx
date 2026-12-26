// ============================================================
//  25.12.2026 · « FRAG WILY » IM TEAM DES BÜROS (ordre du Chef : « comme tu l'as fait côté Mitarbeiter téléphone … avec des liens également vers le Zwilling, pour tous les profils Dispo » ;
//  puis : « côté dispo, ça doit être plus optimisé, plus poussé, plus travaillé, plus premium »). Clé team:wily_buero_1225. MAQUETTE et CSS-BUERO.
//  Le MÊME chat (WilyFaden.jsx, son habit, le même AssistentFrage : questions, Aufträge avec leur carte et leur « Ja », rappels, dictée, voix) ; ici ce qui change au bureau :
//   · son métier, quatre questions de ce métier, et la ville : « Im Digitalen Zwilling zeigen » dans l'en-tête ouvre l'endroit dont parle la réponse ;
//   · la table de travail (Werkbank.jsx) : à droite dès 60 rem de large, sinon sous les questions — un seul fil au téléphone ;
//   · sous la dernière réponse, les endroits du Zwilling dont elle parle (metier.js) ; le fil reste quand on ferme le chat et qu'on revient (gespraech.js).
//  Qui peut ouvrir la ville : la porte de l'app en juge (stadtTuer.js) ; un refus se dit.
// ============================================================
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { berufFuer } from "../../../lib/assistent/lesart.js";
import { teilSetzen, UEBERBLICK } from "../../../lib/zwillingModul1224.js";
import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { ctxBauen } from "../../wilyPlattform1224/ctx.js";
import { stadtTuer } from "../../wilyPlattform1224/stadtTuer.js";
import WilyFaden from "../WilyFaden.jsx";
import { wilyAllesAn } from "../schalter.js";
import Werkbank, { Links } from "./Werkbank.jsx";
import { bueroFragen } from "./fragen.js";
import { halterFuer } from "./gespraech.js";
import Leiste from "./Leiste.jsx";
import { endroitsFuer, linksFuer } from "./metier.js";
import { mitWilyTueren } from "./tueren.js";
import { zielDer } from "./ziel.js";
import "./buero.css"; import "./alles.css";

export const WER_BUERO = "Ich bin Wily. Frag mich, oder sag mir, was ich tun soll.";
const BREIT_REM = 60;

const Stadt = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 20.5h18M5 20.5V9.5l5-3v14M10 20.5V4l6 3.2v13.3M16 11h3.5v9.5M7.4 12v.01M7.4 15.5v.01M13 10.5v.01M13 14v.01M13 17.5v.01" /></svg>;

/** Sous la dernière réponse : la carte est à AssistentFrage, ce lien se pose à sa suite. */
function UnterAntwort({ halter, drole, geh }) {
  const faden = useSyncExternalStore(halter.hoere, halter.faden, halter.faden), x = faden[faden.length - 1] || null, l = useMemo(() => endroitsFuer(x, drole), [x, drole]), [platz, setPlatz] = useState(null);
  useEffect(() => {   // la carte se pose après le fil, et se repose quand une lecture arrive : suivre la page, pas le fil
    const w = document.getElementById("wily-faden"); if (!w || !l.length) return undefined;
    const lies = () => { const a = w.querySelectorAll(".ja-faden .ja-wechsel"); setPlatz(a[a.length - 1] || null); };
    lies(); const o = new MutationObserver(lies); o.observe(w, { childList: true, subtree: true }); return () => { o.disconnect(); setPlatz(null); };
  }, [l]);
  return platz && l.length ? createPortal(<Links l={l} geh={geh} titel="Im Zwilling" data-ort="antwort" />, platz) : null;
}

/** La place est-elle assez large pour deux colonnes ? Mesurée sur elle-même : la liste des chats, le menu et l'échelle de texte comptent. */
function useBreit(ref) {
  const [breit, setBreit] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const lies = () => setBreit(el.clientWidth >= BREIT_REM * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16));
    lies(); if (typeof ResizeObserver !== "function") return undefined; const o = new ResizeObserver(lies); o.observe(el); return () => o.disconnect();
  }, [ref]);
  return breit;
}

export default function WilyBuero({ wily, onZurueck }) {
  const { type: Feld } = wily, [alles] = useState(wilyAllesAn), props = alles ? { ...wily.props, tueren: mitWilyTueren(wily.props.tueren, wily.props.sprache) } : wily.props, kontext = props.kontext || {}, drole = kontext.drole || null, name = (kontext.person && kontext.person.name) || "";
  const [nein, setNein] = useState(false), ctx = ctxBauen({ props }), jetzt = useRef(ctx); jetzt.current = ctx;
  const ort = useRef(null), breit = useBreit(ort), stelle = useRef(null), ziehe = useRef(null), halter = halterFuer(kontext.kontoId || drole), [vorher] = useState(() => halter.faden().filter((x) => !x.briefing && !x.beginnt));
  const zeigen = useCallback((ziel) => setNein(!stadtTuer(jetzt.current, ziel)), []);
  const geh = useCallback((ziel) => { if (ziel) { zeigen(ziel); return; } teilSetzen(UEBERBLICK); const t = jetzt.current.tueren; if (t && t.gehZu) t.gehZu({ view: "mein_zwilling" }); }, [zeigen]);
  useEffect(() => { const w = document.documentElement; if (!alles || breit === null) return undefined; w.setAttribute("data-wily-team", breit ? "breit" : "schmal"); return () => w.removeAttribute("data-wily-team"); }, [alles, breit]);   // die Karte « Ersatzplan für … » (zwillingNacht/Sofort.jsx) weicht dem Feld aus : alles.css
  const links = linksFuer(drole), bank = breit === null ? null : <Werkbank props={props} stelle={stelle} ziehe={alles ? ziehe : null} halter={halter} links={links} geh={geh} />;
  const buero = {
    unter: berufFuer(drole), wer: WER_BUERO, fragen: bueroFragen(drole), stadt: breit ? null : bank, stelle, alles, ziehe, weiter: vorher.length > 0, bekannt: vorher.length ? vorher[vorher.length - 1].id : null,
    leiste: (start, reiter, wechsle) => alles ? <Leiste reiter={reiter} wechsle={wechsle} breit={breit} /> : <><button type="button" className="wtb-ort" data-anker="team.wily.start" onClick={start}><LinienIcon name="stern" size={16} />{tt(breit ? "Beispiele" : "Übersicht")}</button>{breit ? null : <Links l={links.slice(0, 1)} geh={geh} />}</>,
    stadtKnopf: (antwort) => <button type="button" className="wtm-glas wtb-knopf" data-anker="team.wily.zwilling" title={tt("Im Digitalen Zwilling zeigen")} aria-label={tt("Im Digitalen Zwilling zeigen")} onClick={() => zeigen(zielDer(antwort))}><Stadt /><span>{tt("Im Digitalen Zwilling zeigen")}</span></button>,
  };
  return (
    <div className="maapp wtb" data-breit={breit ? "" : undefined} ref={ort}>
      <div className="wtb-fil"><WilyFaden wily={{ ...props, Feld, fadenHalter: halter }} name={name} onZurueck={onZurueck} buero={buero} /><UnterAntwort halter={halter} drole={drole} geh={geh} /></div>
      {breit ? bank : null}
      {nein ? <p className="wtb-nein" role="status">{tt("Der Digitale Zwilling lässt sich gerade nicht öffnen.")}</p> : null}
    </div>
  );
}
