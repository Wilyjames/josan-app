// ZWILLING NEU — les pièces communes, au style du nouveau Planspiel : cadre, section, carte d'une chose à faire, groupe, état, bouton, « nicht gelesen ».
// `oeffnen(ziel, eintrag)` est donné par l'écran : ces pièces n'ouvrent, ne lisent et n'écrivent rien. L'écran ouvert commence en haut, puis vient la ligne de la carte (./zeigen.js).
import Loesungen from "../../../components/loesen/Loesungen.jsx"; import ImZwilling from "../../../components/loesen/ImZwilling.jsx"; import Weiter from "../../../components/vierApps/Weiter.jsx"; import { useRueckStelle } from "../../../lib/zwilling/rueckStelle1225.js";
import { loesenGruppe, loesenVon } from "./loesen1225.js";
import { tt } from "../../../i18n.js";
import { useEffect, useId, useRef, useState } from "react";
import { InfoAntworten } from "../../gemeinsam/info/InfoZeile.jsx";
import { blattAuf } from "./blattWeg.js";
import { mehrBekannt, mehrDa, punktVon } from "./info.js";
import { tonVon } from "./ton.js";
import { bisKopf } from "./zeit.js"; import { fertigVon } from "./kompassZeile.js";
import { sucheVon, zeigen } from "./zeigen.js";
import { genauer } from "./zielOrt.js"; import { projektZielMerken } from "../../projekte/projektZiel1223.js";   // 26.12 (A6) : jede Tür verlor das Projekt ; hier gehen alle Zeilen durch
import { faltenOeffnenFuer } from "../../../lib/hotfixEntlasten1215.js";
import { kurzGeste, kurzTag, kurzTitel, ortVon } from "./zeile.js";
import { ortWort } from "./gruppe.js"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { bildVon } from "./bild.js"; import LnStand from "../mein/LnStand1225.jsx";
import "./stil.css"; import JosanTat from "../../smart/components/JosanTat.jsx";

// une adresse avec un Kasten : l'app s'y pose elle-même ; avec un ancrage : la ligne se cherche à cet endroit. Un ancrage que l'écran ne porte pas (il y en a) : les mots de la carte. « Fall öffnen » pose le dossier sur la Lage : rien à chercher derrière. `such` : la carte connaît l'objet, c'est lui qui vient sous les yeux.
export const hin = (oeffnen, ding, mote) => { const x = genauer(ding), von = globalThis.location ? globalThis.location.pathname : null, r = (x.ziel && x.ziel.projektId && projektZielMerken(x.ziel.projektId), oeffnen(x.ziel, x)), such = x.such || [], selbst = !such.length && !!x.ziel && /\/kasten-/.test(x.ziel.pfad || ""); zeigen(selbst || (x.ziel && x.ziel.view === "lage") ? [] : mote, { anker: selbst, ort: (x.ziel && x.ziel.anker) || null, falten: faltenOeffnenFuer, von, such }); return r; };
export const Zn = ({ children, ...p }) => { useRueckStelle(); return <section className="zn" {...p}>{children}</section>; };
export const ZnTitel = ({ children }) => <h2 className="zn-titel">{children}</h2>;
export const ZnAbschnitt = ({ titel, neben = null, children, ...p }) => <div className="zn-abschnitt" {...p}><h3>{titel}{neben ? <small>{neben}</small> : null}</h3>{children}</div>;
export const ZnStand = ({ ton = "ruhig", children }) => <span className="zn-stand" data-ton={ton}>{children}</span>;
/** Le bouton qui ouvre l'endroit d'une chose et la met sous les yeux : le même pour une carte, un sujet et « Was als Nächstes kommt ». */
/** Pas à cette personne de décider, et rien à lui ouvrir : la ligne dit qui décide, à la place du bouton. */
export const ZnEntscheidet = ({ wer }) => <span className="zn-entscheidet">{tt("Das entscheidet:")} {tt(wer)}</span>;
export const ZnHin = ({ ding, oeffnen, ...p }) => ding.entscheidet ? <ZnEntscheidet wer={ding.entscheidet} /> : <ZnKnopf onClick={() => hin(oeffnen, ding, sucheVon(ding))} {...p}>{tt(ding.geste)}</ZnKnopf>;
export const ZnKnopf = ({ haupt = false, children, onClick, ...p }) => <button type="button" className="zn-knopf" data-art={haupt ? "haupt" : undefined} onClick={onClick} {...p}>{children}</button>;

/** La grande carte : tout ce qu'on sait d'une chose et son bouton. Elle ne vit que dans la feuille ouverte par la ligne. */
export function ZnGrosseKarte({ eintrag: e, tun, tunTeil = null, onZu = null }) {
  // le titre d'un cas du Planspiel dit déjà le lieu et le nombre : ils ne s'écrivent pas deux fois
  const [mehr, setMehr] = useState(false), id = useId();   // « Mehr dazu » : wen, seit wann, warum, wer dran ist, woher
  const loesen = loesenVon([e]), stadt = loesen ? <ImZwilling loesen={loesen} titel={tt(e.was)} ort={e.wo || ""} zuerst={onZu} /> : null;
  const nur = [...(e.nurBekannt ? mehrBekannt(e) : mehrDa(e)), ...(e.zusatz || [])];   // que du connu ; rien de plus, pas de bouton
  const ort = [e.wer, e.wo === e.wer ? null : ortVon(e), e.wann].filter(Boolean).join(" · ");
  return (
    <div className="zn-karte" data-ton={tonVon(e)}>
      <div>
        <strong>{tt(e.was)}</strong>
        {e.kurz && !e.teile ? <p className="zn-ort">{tt(e.kurz)}</p> : null}
        {ort ? <p className="zn-ort">{ort}</p> : null}
        {e.folge ? <p className="zn-satz"><b>{tt("Sonst:")}</b> {tt(e.folge)}</p> : null}
        {e.bis ? <p className="zn-satz"><b>{tt(bisKopf(e))}</b> {e.bis}</p> : null}
        {!e.nurBekannt && fertigVon(e) ? <p className="zn-satz" data-fertig=""><b>{tt("Fertig, wenn:")}</b> {tt(fertigVon(e))}</p> : null}
        <LnStand loesen={loesen} klasse="zn-satz" />
        <p className="zn-satz">{tt(e.warumDu)}</p>
        {!nur.length ? null : <button type="button" className="zn-mehrdazu" aria-expanded={mehr} aria-controls={mehr ? id : undefined} aria-label={`${tt(mehr ? "Weniger zeigen" : "Mehr dazu")}: ${tt(e.was)}`} onClick={() => setMehr((x) => !x)}>{tt(mehr ? "Weniger zeigen" : "Mehr dazu")}</button>}
      </div>
      {e.teile ? <ul className="zn-teile" aria-label={tt("Wen es trifft")}>{e.teile.map((x) => <li key={x.id}><span><strong>{x.dokument}</strong>{x.person ? <small>{x.person}</small> : null}</span>{tunTeil ? <ZnKnopf aria-label={[tt(x.geste), x.dokument, x.person].filter(Boolean).join(": ")} onClick={() => tunTeil(x)}>{kurzGeste(tt(x.geste))}</ZnKnopf> : null}</li>)}</ul> : null}
      {e.entscheidet ? <ZnEntscheidet wer={e.entscheidet} /> : loesen && loesen.eigen ? <Loesungen ursache={loesen.ursache} dinge={loesen.dinge} neben={<><ZnKnopf onClick={tun}>{tt(e.geste)}</ZnKnopf>{stadt}</>} sonst={<ZnKnopf haupt onClick={tun}>{tt(e.geste)}</ZnKnopf>} /> : <><ZnKnopf haupt onClick={tun}>{tt(e.geste)}</ZnKnopf>{loesen ? <><Loesungen klein kleid="zn-knopf" ursache={loesen.ursache} dinge={loesen.dinge} />{stadt}</> : null}</>}
      {e.tun ? null : <JosanTat e={e} klasse="zn-knopf" />}{/* `tun` : le bouton d'au-dessus est déjà un ordre à Josan (assistent/HeuteListe.jsx), pas deux fois */}
      {e.auch && tunTeil ? e.auch.map((x) => <ZnKnopf key={x.geste} onClick={() => tunTeil(x)}>{tt(x.geste)}</ZnKnopf>) : null}
      {loesen ? <Weiter von="smart" loesen={loesen} ort={e.wo && e.wo !== e.wer ? e.wo : ""} person={e.person || ""} titel={tt(e.was)} tag={e.tag || ""} ohne={["zwilling"]} vorher={onZu} /> : null}
      {mehr && nur.length ? <InfoAntworten id={id} nur={nur} punkt={punktVon(e)} ohne={["folge"]} /> : null}
    </div>
  );
}

/** La feuille par-dessus l'écran. Schließen, le fond, Échap et « Zurück » du téléphone la ferment ; le geste la ferme et part (./blattWeg.js : aucun « Zurück » mort derrière). */
export function ZnBlatt({ eintrag: e, tun, tunTeil = null, onZu }) {
  const ref = useRef(null), zu = useRef(onZu);
  useEffect(() => { zu.current = onZu; });
  useEffect(() => blattAuf(() => zu.current()), []);
  useEffect(() => { const d = ref.current; if (d && !d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } return () => { if (d && d.open && d.close) d.close(); }; }, []);
  return (
    <dialog ref={ref} className="zn-blatt" aria-label={tt(e.was)} data-anker="zn.blatt" onCancel={(x) => { x.preventDefault(); onZu(); }} onClick={(x) => { if (x.target === x.currentTarget) onZu(); }}>
      <div><ZnGrosseKarte eintrag={e} onZu={onZu} tun={() => { onZu(); tun(); }} tunTeil={tunTeil && ((x) => { onZu(); tunTeil(x); })} /><ZnKnopf data-geste="zn-blatt-zu" onClick={onZu}>{tt("Schließen")}</ZnKnopf></div>
    </dialog>
  );
}

/** Ni lieu ni personne sur la carte : la ou les deux personnes que la solution nomme (« Nachweis ungültig » de qui ?). */
const werVon = (l) => { const n = l ? [...new Set(l.dinge.flatMap((d) => d.namen || []).filter(Boolean))] : []; return n.length <= 2 ? n.join(", ") : ""; };

/** Une chose à faire, en UNE ligne (Chef, 23.12., 19:40 : rien n'encombre la page) : le titre court, dessous le jour (toujours entier) et le lieu ; trait rouge = urgent ; un bouton court.
 *  Toucher la ligne ouvre la feuille avec la grande carte. `erste` : son bouton est le bouton principal de l'écran. `wieGestern` : la ligne garde son bouton et sa taille (Start) ; les solutions sont dans la feuille. */
export function ZnEintrag({ eintrag: e, erste = false, oeffnen, wieGestern = false }) {
  const loesen = wieGestern ? null : loesenVon([e]);
  const [auf, setAuf] = useState(false), tunTeil = (x) => (x.tun ? x.tun() : hin(oeffnen, x, sucheVon(x))), tun = () => tunTeil(e), tag = tt(kurzTag(e)), wo = [e.wer, e.wo !== e.wer && ortWort(e.wo) && !kurzTitel(e).includes(ortWort(e.wo)) ? ortWort(e.wo) : ""].filter(Boolean).join(" · ") || werVon(loesen), titel = tt(kurzTitel(e));
  return (
    <li className="zn-zeile" data-ton={tonVon(e)} data-eintrag={e.id}>
      <i className="zn-symbol" aria-hidden="true"><LinienIcon name={bildVon(e)} size={18} /></i>
      <button type="button" className="zn-zeile-text" aria-haspopup="dialog" onClick={() => setAuf(true)}><strong>{titel}</strong>{tag || wo ? <small>{tag ? <b>{tag}</b> : null}{wo ? <span>{tag ? "· " : ""}{wo}</span> : null}</small> : null}</button>
      {e.entscheidet ? <ZnEntscheidet wer={e.entscheidet} /> : loesen && loesen.eigen ? <Loesungen klein kleid="zn-knopf" ursache={loesen.ursache} dinge={loesen.dinge} /> : <ZnKnopf haupt={erste} aria-label={[`${tt(e.geste)}: ${titel}`, tag, wo].filter(Boolean).join(" · ")} onClick={tun}>{kurzGeste(tt(e.geste))}</ZnKnopf>}
      {auf ? <ZnBlatt eintrag={e} tun={tun} tunTeil={tunTeil} onZu={() => setAuf(false)} /> : null}
    </li>
  );
}
/** Les lignes d'une liste : `vorn` d'abord (cinq), puis « Alle zeigen (n) » ; même ordre, rien ne se perd. `gesamt` + `onAlle` : l'écran tient lui-même la liste entière.
 *  `satzZahl` (JUMEAU-1, 24.12.) : le nombre de la phrase au-dessus (« Bei dir liegen 37 Sachen »). La liste réunie a souvent moins ou plus de lignes : un autre nombre sur le bouton se lit comme une erreur, il dit alors seulement « Alle zeigen ». */
export function ZnListe({ eintraege, oeffnen, vorn = 5, gesamt = null, onAlle = null, satzZahl = null }) {
  const [alle, setAlle] = useState(false), sicht = alle ? eintraege : eintraege.slice(0, vorn), n = gesamt ?? eintraege.length;
  return <>
    <ol className="zn-liste">{sicht.map((e, i) => <ZnEintrag key={e.id} eintrag={e} erste={i === 0} oeffnen={oeffnen} />)}</ol>
    {n > sicht.length && (onAlle || eintraege.length > sicht.length) ? <ZnKnopf data-geste="zn-alle-zeilen" onClick={onAlle || (() => setAlle(true))}>{tt("Alle zeigen")}{satzZahl === null || satzZahl === n ? ` (${n})` : ""}</ZnKnopf> : null}
  </>;
}
/** Un sujet. Son écran fermé à ce profil, il n'y a pas de liste à ouvrir : « Fall öffnen » ne montrait que le dernier cas. Plusieurs cas : ils se déplient ici, chacun avec sa ligne. */
export function ZnGruppe({ gruppe: g, oeffnen, eintraege = [], wieGestern = false }) {
  const loesen = wieGestern || g.entscheidet ? null : loesenGruppe(g, eintraege);
  const [auf, setAuf] = useState(false), id = useId(), ids = new Set(g.ids || []), faelle = g.ziel && g.ziel.view === "lage" ? eintraege.filter((e) => (e.ids || []).some((x) => ids.has(x))) : [], liste = faelle.length > 1;
  return (
    <li className="zn-gruppe" data-thema={g.regel}><b>{g.anzahl ?? "–"}</b><span>{tt(g.thema)}<small>{tt(g.einheit)}{g.staende ? `: ${tt(g.staende)}` : ""}</small></span>
      {liste ? <ZnKnopf aria-expanded={auf} aria-controls={auf ? id : undefined} onClick={() => setAuf((x) => !x)}>{tt(auf ? "Weniger zeigen" : "Alle zeigen")}</ZnKnopf> : g.entscheidet ? <ZnEntscheidet wer={g.entscheidet} /> : <ZnKnopf onClick={() => hin(oeffnen, g, [])}>{tt(g.geste)}</ZnKnopf>}
      {loesen && loesen.eigen ? <Loesungen klein ganz kleid="zn-knopf" ursache={loesen.ursache} dinge={loesen.dinge} /> : null}
      {liste && auf ? <ul className="zn-faelle" id={id}>{faelle.map((e) => <li key={e.id}><button type="button" data-eintrag={e.id} onClick={() => hin(oeffnen, e, sucheVon(e))}><span><b>{e.wo || e.person || tt(e.was)}</b><small>{[e.wo && e.person !== e.wo ? e.person : null, e.wann, e.bis ? `${tt(e.vorbei ? "seit" : "bis")} ${e.bis}` : null, tt(e.geste)].filter(Boolean).join(" · ")}</small></span><i aria-hidden="true">›</i></button></li>)}</ul> : null}
    </li>
  );
}
export const ZnGruppen = ({ gruppen, oeffnen, eintraege }) => <ul className="zn-liste">{gruppen.map((g) => <ZnGruppe key={g.regel} gruppe={g} oeffnen={oeffnen} eintraege={eintraege} />)}</ul>;
/** La direction : ce qui presse chez un autre et que personne n'a pris. Rien : rien ne s'écrit. */
export const ZnAndere = ({ andere, oeffnen }) => (andere && andere.length ? <ZnAbschnitt titel={tt("Eilig bei anderen")} data-andere={andere.length}><ul className="zn-liste">{andere.slice(0, 5).map((e) => <ZnEintrag key={e.id} eintrag={e} oeffnen={oeffnen} />)}</ul>{andere.length > 5 ? <p className="zn-satz">{andere.length - 5} {tt("weitere")}</p> : null}</ZnAbschnitt> : null);
/** Ce qui est arrivé pendant que l'écran est ouvert, sans déplacer les cartes déjà montrées (liste.neue, liste.neueZeigen). */
export const ZnNeue = ({ neue, zeigen }) => (neue ? <ZnKnopf data-geste="zn-neue" onClick={zeigen}>{neue} {tt("neue anzeigen")}</ZnKnopf> : null);
/** L'heure des cas calculés. */
export const ZnZeit = ({ stand }) => (stand && stand.text ? <p className="zn-satz" data-stand={stand.frisch ? "frisch" : "alt"}>{tt(stand.text)}</p> : null);
/** Ce qui manque, nommé. Rien ne manque : rien ne s'écrit. `laedt` (liste.laedt) : ce qui est encore en route se dit « wird geladen », pas « nicht gelesen ». */
export function ZnUngelesen({ nichtGelesen, laedt = [] }) {
  const weg = nichtGelesen.filter((x) => !laedt.includes(x));
  return <>
    {laedt.length ? <p className="zn-satz" role="status" data-laedt={laedt.length}>{tt("Wird geladen …")} {laedt.join(" · ")}</p> : null}
    {weg.length ? <p className="zn-hinweis" data-ungelesen={weg.length}>{tt("Nicht gelesen")}: {weg.join(" · ")}</p> : null}
  </>;
}
