// ============================================================
//  25.12.2026 · « FRAG WILY » IN TEAM, BÜRO — LE CHAT (clé team:wily_dispo_1225). Le même que chez le Mitarbeiter (WilyFaden.jsx), dans la colonne du fil :
//  même en-tête, même champ, même micro, même voix, et dedans l'AssistentFrage de l'app avec ses portes et ses droits (geber.js). En plus, ici :
//   · les quatre questions de ce métier et ses liens vers le Zwilling, à l'accueil ;
//   · au-dessus de la conversation : retour à l'accueil, « Mein Zwilling », « Stadt öffnen » ;
//   · sous la dernière réponse : l'endroit du Zwilling dont elle parle, s'il existe (metier.js).
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { tt } from "../../../i18n.js";
import { teilSetzen, UEBERBLICK } from "../../../lib/zwillingModul1224.js";
import { stadtTuer } from "../../wilyPlattform1224/stadtTuer.js";
import WilyFaden from "../WilyFaden.jsx";
import { useWilyVomHaus } from "./geber.js";
import { halterFuer } from "./gespraech.js";
import { endroitsFuer, fragenFuer, linksFuer } from "./metier.js";
import "./buero.css";

const WER = "Ich bin Wily. Frag mich, oder sag mir, was ich tun soll.", ohneUmweg = (tueren) => tueren;

function Links({ l, geh, titel = null, ...p }) {
  if (!l.length) return null;
  return <div className="wtb-links" {...p}>{titel ? <h3>{tt(titel)}</h3> : null}<div>{l.map((x) => <button key={x.id} type="button" className="wtb-ort" data-anker="team.wily.zwilling" data-wohin={x.id} onClick={() => geh(x.ziel)}>{tt(x.wort)}</button>)}</div></div>;
}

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

function Chat({ haus, onZurueck }) {
  const p = haus.props, kontext = p.kontext || {}, drole = kontext.drole, halter = halterFuer(kontext.kontoId || drole), [da, setDa] = useState(() => halter.faden().some((x) => !x.briefing && !x.beginnt)), [runde, setRunde] = useState(0);
  const fragen = useMemo(() => fragenFuer(kontext), [drole]);   // eslint-disable-line react-hooks/exhaustive-deps -- le profil décide, pas l'objet
  const links = linksFuer(drole);
  const geh = (ziel) => { if (ziel) { stadtTuer({ kontext, tueren: p.tueren }, ziel); return; } teilSetzen(UEBERBLICK); p.tueren.gehZu({ view: "mein_zwilling" }); };
  const leiste = <div className="wtb-leiste"><button type="button" className="wtb-ort" data-anker="team.wily.start" onClick={() => { setDa(false); setRunde((n) => n + 1); }}><LinienIcon name="stern" size={16} />{tt("Beispiele")}</button><Links l={links.slice(0, 2)} geh={geh} /></div>;
  return (
    <WilyFaden key={runde} wily={{ ...p, Feld: haus.type, fadenHalter: halter }} name={(kontext.person && kontext.person.name) || ""} onZurueck={onZurueck} weiter={da} wer={WER} fragen={fragen} tuerenHier={ohneUmweg}
      startMehr={<Links l={links} geh={geh} titel="Im Zwilling" data-ort="start" />} leiste={leiste}>
      <UnterAntwort halter={halter} drole={drole} geh={geh} />
    </WilyFaden>
  );
}
export default function WilyBuero({ onZurueck }) { const haus = useWilyVomHaus(); return haus ? <Chat haus={haus} onZurueck={onZurueck} /> : null; }
