// A1 · 24.12.2026 — EIN BLOCK AM ENDE DER SEITE, une ligne fermée : le nombre, la chose la plus urgente, une flèche. Ouvert, dans l'ordre : ce qui attend (chaque point une fois),
// ce qui va bien, où on en est, « Was wäre wenn? », « Im Digitalen Zwilling zeigen ». Les pièces s'inscrivent elles-mêmes (einBlock.js). Clé seite:ein_block_1224.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { tt } from "../../i18n.js";
import { anzeigeTag, berlinTag } from "../../lib/dates.js";
import { falteAnmelden } from "../../lib/hotfixEntlasten1215.js";
import { JosanSatz } from "../smart/components/JosanBand.jsx";
import { useGesehen } from "../smart/useBandMessung.js";
import { aktivSetzen, einBlockFuer, gestenSetzen, istGedeckt, kopfZeile, nachSchwere, unterDerKarte, useBlockTeile, vertagtBis, wartetFolge } from "./einBlock.js";
import "./ganzUnten.css";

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

const teileVon = (l) => l.map((x) => x.teil).filter(Boolean);
const idsVon = (s) => [s.id, ...(s.gleiche || []).map((g) => g.id), ...((s.eintrag && s.eintrag.ids) || []), ...((s.eintrag && s.eintrag.spaeter) || []).map((x) => x.id)].map((x) => String(x).toLowerCase());

function Block({ josan, aufschuebe = null, onGehZu, onSpaeter, onLage, onDossier, onGesehen }) {
  const teile = useBlockTeile(), [offen, setOffen] = useState(false), haus = useRef(null);
  const band = teile.find((t) => t.art === "faelle"), faelle = band ? band.faelle : [];
  const gleich = (s, f) => idsVon(s).includes(String(f.id).toLowerCase()) || `${s.regel}|${s.text}` === `${f.regel}|${f.text}`;
  const saetze = josan && josan.gelesen ? josan.saetze || [] : [], neu = nachSchwere(saetze.filter((s) => !istGedeckt(teile, { regel: s.regel, id: s.id, n: s.anzahl, sid: s.sid }) && !faelle.some((f) => gleich(s, f)) && !s.anderswo));
  // R38 : après « Später », le cas garde « Dossier öffnen » et dit jusqu'à quand il est rangé. `gelegt` : les phrases rangées sur cette page ; l'écrit (`aufschuebe`) fait foi, rien n'est dit s'il manque.
  const [gelegt, setGelegt] = useState([]), spaeter = onSpaeter ? (s) => { onSpaeter(s); setGelegt((l) => [...l, s]); } : null;
  const ruht = gelegt.filter((s) => !saetze.some((x) => gleich(x, s))).map((s) => ({ s, bis: vertagtBis(aufschuebe, idsVon(s)) })).filter((x) => x.bis);
  const ruhtFall = (f) => { const r = ruht.find((x) => gleich(x.s, f)), bis = r ? r.bis : vertagtBis(aufschuebe, [f.id]); return bis ? { bis: anzeigeTag(berlinTag(new Date(bis))), dossier: onDossier ? () => onDossier(r ? r.s : { id: f.id }) : null } : null; };
  const ruhtAllein = ruht.filter((x) => !faelle.some((f) => gleich(x.s, f)));
  const gesehen = useGesehen(offen ? saetze.filter((s) => !s.anderswo) : null, onGesehen);
  useEffect(() => { gestenSetzen([...saetze.map((s) => s.id), "/", ...faelle.map((f) => (ruhtFall(f) || {}).bis || "")].join("|"), (f) => { const s = saetze.find((x) => gleich(x, f)); return s ? { spaeter: spaeter ? () => spaeter(s) : null, dossier: onDossier ? () => onDossier(s) : null } : ruhtFall(f); }); });
  const auf = teile.some((t) => t.auf), kopf = kopfZeile(teile, neu), folge = wartetFolge(teile, neu), wo = folge.findIndex((x) => x.art === "josan"), vorn = wo < 0 ? folge.length : wo;
  const gedeckt = teile.filter((t) => t.art === "gedeckt" && t.zahl > 0);   // les cas que la carte dit déjà : fermés sous elle, rien ne se perd
  const reihen = useMemo(() => {
    const nach = (f) => teile.filter(f), unter = (t) => t.art === "befund" && unterDerKarte(t.id, teile);
    return {
      unten: nach(unter),
      gut: nach((t) => t.art === "gut" || (t.art === "befund" && t.zahl === 0 && !unter(t))),
      stand: [...nach((t) => (t.art === "karte" && t.zahl === 0) || t.art === "stand"), ...nach((t) => t.art === "ausblick")], mehr: nach((t) => t.art === "mehr").sort((a, b) => a.rang - b.rang || (a.id < b.id ? -1 : 1)), wenn: nach((t) => t.art === "wenn"), zeigen: nach((t) => t.art === "zeigen"),
    };
  }, [teile]);
  // Un geste qui va à un endroit rangé ici ouvre d'abord le bloc.
  useEffect(() => falteAnmelden({
    enthaelt: (a) => !!haus.current && !!haus.current.querySelector(`[data-anker="${CSS.escape(a)}"]`),
    oeffnen: () => { try { flushSync(() => setOffen(true)); } catch { setOffen(true); } },
  }), []);
  const mehr = josan && josan.gelesen ? Math.max(0, josan.anderswo || 0) + (band ? 0 : josan.weitere || 0) : 0, nichts = !teile.length && !neu.length && !mehr && !ruhtAllein.length;
  if (nichts) return null;
  const zeigen = (t) => { flushSync(() => setOffen(true)); t.el.scrollIntoView({ block: "center" }); const k = t.el.querySelector("button,a[href],[tabindex]"); if (k) k.focus({ preventScroll: true }); };
  return (<>
    {teile.filter((t) => t.warnt).map((t) => <button key={t.id} type="button" className="eb-warnt" data-anker="seite.ein-block.warnt" data-ton={t.warnt.rot ? "gefahr" : "warn"} onClick={() => zeigen(t)}>{t.warnt.text}</button>)}
    <details ref={haus} className="gu eb" data-anker="seite.ein-block" open={auf || offen} onToggle={(e) => { if (e.target === e.currentTarget && !auf) setOffen(e.currentTarget.open); }}>
      <summary className="gu-kopf"><b data-anker="seite.ein-block.zahl">{tt(kopf.titel)}</b>{kopf.text ? <span>{tt(kopf.text)}</span> : null}</summary>
      <div className="gu-innen eb-innen">
        <div ref={gesehen}>{folge.length ? <Teil titel="Was wartet" art="wartet"><Reihe teile={teileVon(folge.slice(0, vorn))} />{neu.length ? <ul className="jd-liste eb-josan">{neu.map((s) => <JosanSatz key={s.id} s={s} onGehZu={onGehZu} onSpaeter={spaeter} onDossier={onDossier} />)}</ul> : null}<Reihe teile={[...teileVon(folge.slice(vorn)), ...gedeckt, ...reihen.unten]} /></Teil> : null}
          {ruhtAllein.map(({ s, bis }) => <p key={s.id} className="eb-ruht" role="status" data-anker="josan-vertagt">{tt(s.text)} · {tt("Vertagt bis")} {anzeigeTag(berlinTag(new Date(bis)))}{onDossier ? <> <button type="button" className="linkbtn" data-anker="josan-dossier" onClick={() => onDossier(s)}>{tt("Dossier öffnen")}</button></> : null}</p>)}</div>
        {reihen.gut.length ? <Teil titel="Was gut läuft" art="gut"><Reihe teile={reihen.gut} /></Teil> : null}
        {reihen.stand.length ? <Teil titel="Stand" art="stand"><Reihe teile={reihen.stand} /></Teil> : null}
        {mehr && onLage ? <p className="eb-lage"><button type="button" className="linkbtn" data-anker="josan-lage" onClick={onLage}>{`${tt("Lage öffnen")}: ${mehr} ${tt(mehr === 1 ? "Punkt wartet auf anderen Seiten" : "Punkte warten auf anderen Seiten")}`}</button></p> : null}
        {reihen.mehr.length ? <Teil titel="Mehr zu dieser Seite" art="mehr"><Reihe teile={reihen.mehr} /></Teil> : null}
        <Reihe teile={reihen.wenn} /><Reihe teile={reihen.zeigen} />
      </div>
    </details></>
  );
}

/** L'hôte, posé une fois par la coque, dernier de la page. Clé AUS, ou une page sans bloc : rien. */
export default function EinBlock({ view, ...p }) {
  const an = einBlockFuer(view);
  useLayoutEffect(() => { aktivSetzen(an); return () => aktivSetzen(false); }, [an]);
  return an ? <div className="gu-platz eb-platz no-print"><Block key={view} {...p} /></div> : null;
}
