// A1 · 24.12.2026 — EIN BLOCK AM ENDE DER SEITE, une ligne fermée : le nombre, la chose la plus urgente, une flèche. Ouvert, dans l'ordre : ce qui attend (chaque point une fois),
// ce qui va bien, où on en est, « Was wäre wenn? », « Im Digitalen Zwilling zeigen ». Les pièces s'inscrivent elles-mêmes (einBlock.js). Clé seite:ein_block_1224.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { tt } from "../../i18n.js";
import { falteAnmelden } from "../../lib/hotfixEntlasten1215.js";
import { JosanSatz } from "../smart/components/JosanBand.jsx";
import { useGesehen } from "../smart/useBandMessung.js";
import { aktivSetzen, einBlockFuer, gestenSetzen, istGedeckt, kopfZeile, unterDerKarte, useBlockAktiv, useBlockTeil, useBlockTeile } from "./einBlock.js";
import "./ganzUnten.css";

/** Ici se pose ce qui s'ajoute à une page (lib/neuUnten1221.jsx) : une ligne du Zwilling posée là va dans le bloc ; au milieu d'un écran de travail, elle reste où elle est. */
const SEITE = '.content,.ub,.kf-lt,.stamm-schirm,.content [data-anker="plan"],.content [data-anker="material"]';

/** Une pièce : dans le bloc s'il est là, sinon `sonst`, à sa place d'hier. */
export function ImBlock({ id, meta, ueberall = false, sonst = null, children }) {
  const aktiv = useBlockAktiv(), ref = useRef(null), [passt, setPasst] = useState(ueberall);
  useLayoutEffect(() => {
    const eltern = aktiv && !ueberall && ref.current ? ref.current.parentElement : null;
  
    if (eltern) setPasst(eltern.matches(SEITE));
  }, [aktiv, ueberall]);
  const el = useBlockTeil(id, passt ? meta : null);
  if (!aktiv) return sonst;
  return <>{ueberall ? null : <span ref={ref} hidden />}{el ? createPortal(children, el) : sonst}</>;
}

/** Sous la carte de la page qui compte les mêmes cas : fermée ; le geste qui agit sur plusieurs reste dehors. */
export const UnterKarte = ({ geste = null, children }) => <>{geste}<details className="gu"><summary className="gu-kopf"><b>{tt("Einzeln, mit Rechnung")}</b></summary><div className="gu-innen">{children}</div></details></>;
export const Woher = ({ text }) => (text ? <details className="eb-woher"><summary>{tt("Woher kommt das?")}</summary>{tt(text)}</details> : null);

/** Range les nœuds des pièces, dans l'ordre donné ; React ne touche pas à ces nœuds-là. */
function Reihe({ teile }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const box = ref.current; if (!box) return;
    teile.forEach((t, i) => { if (box.children[i] !== t.el) box.insertBefore(t.el, box.children[i] || null); });
    while (box.children.length > teile.length) box.lastElementChild.remove();
  }, [teile]);
  return <div className="eb-reihe" ref={ref} />;
}
const Teil = ({ titel, art, children }) => <section className="eb-teil" data-teil={art}><h3>{tt(titel)}</h3>{children}</section>;

const idsVon = (s) => [s.id, ...(s.gleiche || []).map((g) => g.id), ...((s.eintrag && s.eintrag.ids) || [])].map(String);

function Block({ josan, onGehZu, onSpaeter, onLage, onDossier, onGesehen }) {
  const teile = useBlockTeile(), [offen, setOffen] = useState(false), haus = useRef(null);
  const band = teile.find((t) => t.art === "faelle"), faelle = band ? band.faelle : [];
  const gleich = (s, f) => idsVon(s).includes(String(f.id)) || `${s.regel}|${s.text}` === `${f.regel}|${f.text}`;
  const saetze = josan && josan.gelesen ? josan.saetze || [] : [], neu = saetze.filter((s) => !istGedeckt(teile, { regel: s.regel, id: s.id, n: s.anzahl, sid: s.sid }) && !faelle.some((f) => gleich(s, f)) && !s.anderswo);
  const gesehen = useGesehen(offen ? saetze.filter((s) => !s.anderswo) : null, onGesehen);
  useEffect(() => { gestenSetzen(saetze.map((s) => s.id).join("|"), (f) => { const s = saetze.find((x) => gleich(x, f)); return s ? { spaeter: onSpaeter ? () => onSpaeter(s) : null, dossier: onDossier ? () => onDossier(s) : null } : null; }); });
  const auf = teile.some((t) => t.auf), kopf = kopfZeile(teile, neu);
  const reihen = useMemo(() => {
    const nach = (f) => teile.filter(f), unter = (t) => t.art === "befund" && unterDerKarte(t.id, teile);
    return {
      wartet: [...nach((t) => t.art === "faelle" && t.sichtbar), ...nach((t) => t.art === "karte" && t.zahl > 0), ...nach((t) => t.art === "befund" && t.zahl > 0 && !unter(t)), ...nach(unter)],
      gut: nach((t) => t.art === "gut" || (t.art === "befund" && t.zahl === 0 && !unter(t))),
      stand: [...nach((t) => (t.art === "karte" && t.zahl === 0) || t.art === "stand"), ...nach((t) => t.art === "ausblick")], wenn: nach((t) => t.art === "wenn"), zeigen: nach((t) => t.art === "zeigen"),
    };
  }, [teile]);
  // Un geste qui va à un endroit rangé ici ouvre d'abord le bloc.
  useEffect(() => falteAnmelden({
    enthaelt: (a) => !!haus.current && !!haus.current.querySelector(`[data-anker="${CSS.escape(a)}"]`),
    oeffnen: () => { try { flushSync(() => setOffen(true)); } catch { setOffen(true); } },
  }), []);
  const mehr = josan && josan.gelesen ? Math.max(0, josan.anderswo || 0) + (band ? 0 : josan.weitere || 0) : 0, nichts = !teile.length && !neu.length && !mehr;
  if (nichts) return null;
  return (
    <details ref={haus} className="gu eb" data-anker="seite.ein-block" open={auf || offen} onToggle={(e) => { if (e.target === e.currentTarget && !auf) setOffen(e.currentTarget.open); }}>
      <summary className="gu-kopf"><b data-anker="seite.ein-block.zahl">{tt(kopf.titel)}</b>{kopf.text ? <span>{tt(kopf.text)}</span> : null}</summary>
      <div className="gu-innen eb-innen">
        <div ref={gesehen}>{reihen.wartet.length || neu.length || kopf.zahl ? <Teil titel="Was wartet" art="wartet"><Reihe teile={reihen.wartet} />{neu.length ? <ul className="jd-liste eb-josan">{neu.map((s) => <JosanSatz key={s.id} s={s} onGehZu={onGehZu} onSpaeter={onSpaeter} onDossier={onDossier} />)}</ul> : null}</Teil> : null}</div>
        {reihen.gut.length ? <Teil titel="Was gut läuft" art="gut"><Reihe teile={reihen.gut} /></Teil> : null}
        {reihen.stand.length ? <Teil titel="Stand" art="stand"><Reihe teile={reihen.stand} /></Teil> : null}
        {mehr && onLage ? <p className="eb-lage"><button type="button" className="linkbtn" data-anker="josan-lage" onClick={onLage}>{`${tt("Lage öffnen")}: ${mehr} ${tt(mehr === 1 ? "Punkt wartet auf anderen Seiten" : "Punkte warten auf anderen Seiten")}`}</button></p> : null}
        <Reihe teile={reihen.wenn} /><Reihe teile={reihen.zeigen} />
      </div>
    </details>
  );
}

/** L'hôte, posé une fois par la coque, dernier de la page. Clé AUS, ou une page sans bloc : rien. */
export default function EinBlock({ view, ...p }) {
  const an = einBlockFuer(view);
  useLayoutEffect(() => { aktivSetzen(an); return () => aktivSetzen(false); }, [an]);
  return an ? <div className="gu-platz eb-platz no-print"><Block key={view} {...p} /></div> : null;
}
