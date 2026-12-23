// ============================================================
//  S5-LAGE · 23.12.2026 — LA LAGE, REFAITE SUR LA LISTE COMMUNE (V5 §2.3 ; clé josan:zwilling_eins_1223).
//   1. « Was jetzt bei dir liegt » (INFO-STANDARD) : la situation en une phrase, puis trois à cinq lignes riches, rangées par urgence, une cause = une ligne ;
//      chaque nombre s'ouvre sur sa liste ;   2. par sujet ;
//   3. Heute, diese Woche, dieser Monat ;   4. les sept dimensions avec leur compte ;   5. les ordres donnés à Josan ;
//   6. l'ancienne Lage, entière, un clic plus loin (montée seulement quand on l'ouvre).
//  RENDU PUR : rien n'est lu ni écrit ici. Josan n'est pas en haut (ordre 556). « nicht gelesen », jamais un faux 0.
// ============================================================
import { useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { grussFuer, vorname } from "../../../lib/assistent/lesart.js";
import { startDatum, startKw } from "../../../lib/smart/startseite.js";
import { HORIZONT } from "../../../lib/smart/lage.js";
import { hin, Zn, ZnAbschnitt, ZnAndere, ZnGruppen, ZnKnopf, ZnUngelesen, ZnZeit } from "../../zwillingNeu/kern/Karten.jsx";
import { punktVon } from "../../zwillingNeu/kern/info.js";
import { sucheVon } from "../../zwillingNeu/kern/zeigen.js";
import { InfoAntworten } from "../../gemeinsam/info/InfoZeile.jsx";
import { leerSatz, zahlOderStrich } from "../../../lib/planUngelesen.js";
import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js";
import { dispoHeute } from "../../../lib/smart/startTag.js";
import { tonVon } from "../../zwillingNeu/kern/ton.js";
import { dimensionenVon, horizonteVon, lageSatz, lageStart, orteText, stellenVon } from "../lageListe.js";
import "../lage-neu.css";

const THEMEN = 4, REIHEN = 5, GLEICH = 2;
const HORIZONTE = [[HORIZONT.HEUTE, "Heute"], [HORIZONT.WOCHE, "Diese Woche"], [HORIZONT.MONAT, "Dieser Monat"]];
const AUFTRAG = { offen: ["Wartet auf dein Ja", "gelb"], erledigt: ["Erledigt", "gut"], verworfen: ["Verworfen", "ruhig"], gescheitert: ["Nicht ausgeführt", "rot"] };

// une facture impayée depuis samedi ne « passiert » pas « gerade » : ici le premier groupe dit les deux
// une chose que ce profil ne peut pas ouvrir ailleurs : la liste dit « Zur Lage » ; ici on y est déjà, le bouton ouvre le dossier
const hierGeste = (x) => (x.ziel && x.ziel.view === "lage" && x.geste === "Zur Lage" ? { ...x, geste: "Ansehen" } : x);
const inDerLage = (l) => ({ ...l, eintraege: l.eintraege.map(hierGeste), gruppen: l.gruppen.map(hierGeste), andere: l.andere && l.andere.map(hierGeste) });
const TITEL = Object.freeze({ jetzt: "Jetzt oder überfällig" });
// `seit` d'une Meldung est toujours une Frist dépassée ; celui d'un Vorgang, son début
const ueberfaellig = (e) => !!e.seit && (e.seit === e.tag || e.art === "meldung");
/** Une cause, la ligne riche : quoi, qui, jusqu'à quand, sinon quoi, un geste. Une seule chose : son bouton l'ouvre tout de suite. Plusieurs : chacune a sa ligne, deux d'abord, le reste d'un toucher. */
function Ursache({ u, erste, oeffnen, jetzt }) {
  const [mehr, setMehr] = useState(false), [alle, setAlle] = useState(false), id = useId();
  const e = u.eintraege[0], n = u.eintraege.length, stellen = n > 1 ? stellenVon(u.eintraege) : [], sicht = alle ? stellen : stellen.slice(0, GLEICH), titel = n > 1 ? `${n} × ${tt(e.was)}` : tt(e.was);
  const leute = n > 1 ? new Set(u.eintraege.map((x) => x.person).filter((x) => x && !u.eintraege.some((y) => y.wo === x))).size : 0, ort = [leute > 1 ? `${leute} ${tt("Personen")}` : null, n > 1 ? orteText(u.eintraege) : e.wo && e.was.includes(e.wo) ? null : e.wo, n > 1 ? null : e.wann].filter(Boolean).join(" · ");
  const folge = n === 1 ? punktVon(e, jetzt).folge : e.folge;   // un seul cas : les heures et la suite que le Planspiel connaît
  const punkt = mehr ? { ...punktVon(e, jetzt), ...(n > 1 ? { wen: [`${n} Fälle`, leute > 1 ? `${leute} Personen` : null, orteText(u.eintraege, 4)].filter(Boolean).join(" · ") } : {}) } : null;
  return (
    <li className="lgn-ursache" data-ton={tonVon(e)} data-eintrag={e.id} data-anzahl={n}>
      <strong>{titel}</strong>
      {ort ? <p>{ort}</p> : null}
      {e.bis ? <p><b>{tt(ueberfaellig(e) ? "Überfällig seit:" : n > 1 ? "Zuerst bis:" : "Bis:")}</b> {e.bis}</p> : null}
      {folge ? <p><b>{tt("Sonst:")}</b> {tt(folge)}</p> : null}
      {n > 1 ? <ul className="lgn-reihen">{sicht.map(({ e: x, n: k }) => <li key={x.id}><button type="button" className="lgn-reihe" data-ton={tonVon(x)} data-eintrag={x.id} data-anzahl={k} onClick={() => hin(oeffnen, x, sucheVon(x))}>
        <span><b>{x.person || x.wo || tt(x.was)}</b><small>{[k > 1 ? `${k} ${tt("Fälle")}` : null, x.person && x.wo !== x.person ? x.wo : null, x.wann || (x.bis ? `${tt("bis")} ${x.bis}` : null), tt(x.geste)].filter(Boolean).join(" · ")}</small></span><i aria-hidden="true">›</i></button></li>)}</ul> : null}
      <div className="lgn-tun">
        {n === 1 ? <ZnKnopf haupt={erste} onClick={() => hin(oeffnen, e, sucheVon(e))}>{tt(e.geste)}</ZnKnopf>
          : stellen.length > GLEICH ? <ZnKnopf aria-expanded={alle} onClick={() => setAlle((x) => !x)}>{alle ? tt("Weniger zeigen") : `${tt("Alle")} ${stellen.length} ${tt("Stellen zeigen")}`}</ZnKnopf> : null}
        <button type="button" className="zn-mehrdazu" aria-expanded={mehr} aria-controls={mehr ? id : undefined} aria-label={`${tt(mehr ? "Weniger dazu" : "Mehr dazu")}: ${titel}`} onClick={() => setMehr((x) => !x)}>{tt(mehr ? "Weniger dazu" : "Mehr dazu")}</button>
      </div>
      {mehr ? <InfoAntworten id={id} punkt={punkt} oeffnen={oeffnen} ohne={["folge"]} /> : null}
    </li>
  );
}
/** Un degré d'urgence : son nombre ouvre sa liste entière, ici même. */
function Dringend({ g, erste, oeffnen, jetzt }) {
  const [alle, setAlle] = useState(false), sicht = g.ursachen.filter((u) => alle || u.vorn), zu = g.ursachen.length > g.ursachen.filter((u) => u.vorn).length;
  return (
    <section className="lgn-gruppe" data-gruppe={g.k}>
      <h4>{zu ? <button type="button" aria-expanded={alle} onClick={() => setAlle((x) => !x)}><span>{tt(TITEL[g.k] || g.titel)}</span><b>{g.anzahl}</b><small>{tt(alle ? "Weniger zeigen" : "Alle zeigen")}</small></button> : <span className="lgn-gkopf"><span>{tt(TITEL[g.k] || g.titel)}</span><b>{g.anzahl}</b></span>}</h4>
      {sicht.length ? <ul className="lgn-ursachen">{sicht.map((u) => <Ursache key={u.id} u={u} erste={u.id === erste} oeffnen={oeffnen} jetzt={jetzt} />)}</ul> : null}
    </section>
  );
}

/** Une chose en une ligne : toute la ligne est le bouton. */
function Reihe({ e, oeffnen }) {
  const ort = [e.wo, e.wann].filter(Boolean).join(" · ");
  return (
    <li><button type="button" className="lgn-reihe" data-ton={tonVon(e)} data-eintrag={e.id} onClick={() => oeffnen(e.ziel, e)}>
      <span><b>{tt(e.was)}{e.anzahl > 1 ? ` (${e.anzahl})` : ""}</b>{ort ? <small>{ort}</small> : null}</span><i aria-hidden="true">›</i>
    </button></li>
  );
}
function Reihen({ liste, oeffnen, leer }) {
  const [alle, setAlle] = useState(false);
  if (!liste.length) return <p className="zn-satz">{tt(leer)}</p>;
  const sicht = alle ? liste : liste.slice(0, REIHEN);
  return (<>
    <ul className="lgn-reihen">{sicht.map((e) => <Reihe key={e.id} e={e} oeffnen={oeffnen} />)}</ul>
    {liste.length > sicht.length ? <ZnKnopf onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({liste.length})</ZnKnopf> : null}
  </>);
}

function Horizonte({ liste, jetzt, oeffnen }) {
  const h = horizonteVon(liste, jetzt), [an, setAn] = useState(HORIZONT.HEUTE);
  return (
    <ZnAbschnitt titel={tt("Was kommt")} data-anker="lage.horizonte">
      <div className="lgn-reiter" role="tablist">
        {HORIZONTE.map(([id, wort]) => <button key={id} type="button" role="tab" aria-selected={an === id} data-horizont={id} onClick={() => setAn(id)}>{tt(wort)}<b>{liste.gelesen ? zahlOderStrich(h[id].length) : "–"}</b></button>)}
      </div>
      {liste.gelesen ? <Reihen key={an} liste={h[an]} oeffnen={oeffnen} leer={leerSatz("Dafür ist nichts offen.")} /> : <p className="zn-satz">{tt("nicht gelesen")}</p>}
      {h[HORIZONT.OHNE].length ? <p className="zn-satz">{tt("Ohne Datum")}: {h[HORIZONT.OHNE].length}</p> : null}
    </ZnAbschnitt>
  );
}

function Dimensionen({ dimensionen, oeffnen, onAssistent }) {
  return (
    <ZnAbschnitt titel={tt("So denkt Josan mit")} data-anker="lage.dimensionen">
      <ul className="lgn-dims">
        {dimensionen.map((d) => (
          <li key={d.id}><details data-dimension={d.id} data-gelesen={d.zahl === null ? "nein" : "ja"}>
            <summary><b>{tt(d.wort)}</b><span>{d.zahl === null ? tt("nicht gelesen") : zahlOderStrich(d.zahl)}</span></summary>
            <p className="zn-satz">{tt(d.satz)}</p>
            {d.eintraege.length ? <Reihen liste={d.eintraege} oeffnen={oeffnen} leer="" /> : null}
            {d.id === "assistent" && onAssistent ? <ZnKnopf onClick={onAssistent}>{tt("Josan fragen")}</ZnKnopf> : null}
          </details></li>))}
      </ul>
    </ZnAbschnitt>
  );
}

function Auftraege({ auftraege, onAssistent }) {
  const da = Array.isArray(auftraege), offen = da ? auftraege.filter((a) => a && a.stand === "offen").length : 0;
  return (
    <ZnAbschnitt titel={tt("Deine Aufträge an Josan")} neben={da && offen ? `${offen} ${tt("offen")}` : null} data-anker="lage.auftraege">
      {!da ? <p className="zn-satz">{tt("nicht gelesen")}</p> : !auftraege.length ? <p className="zn-satz">{tt("Du hast Josan noch nichts aufgetragen.")}</p>
        : <ul className="lgn-reihen">{[...auftraege].sort((a, b) => (b.stand === "offen") - (a.stand === "offen")).slice(0, 3).map((a) => { const [wort, ton] = AUFTRAG[a.stand] || [a.stand, "ruhig"]; return (
          <li key={a.id} className="lgn-auftrag" data-auftrag={a.id}><b>{a.titel}</b><span className="zn-stand" data-ton={ton}>{tt(wort)}</span>{a.grund ? <small>{a.grund}</small> : null}</li>); })}</ul>}
      {onAssistent ? <ZnKnopf onClick={onAssistent}>{tt(da && auftraege.length ? "Alle Aufträge" : "Josan etwas auftragen")}</ZnKnopf> : null}
    </ZnAbschnitt>
  );
}

/** La journée d'après le Wochenplan ; pas lue ou fermée à ce profil : null, la phrase n'en parle pas. */
const tagVon = (plan, jetzt) => { try { const p = plan && plan(); return p && Array.isArray(p.weeks) && p.weeks.length ? dispoHeute({ weeks: p.weeks, antraege: p.antraege, absage: p.absage, jetzt }) : null; } catch { return null; } };

/**
 * @param liste      `lageListe` (la liste commune, rangée) ; null = on lit encore
 * @param oeffnen    (ziel, eintrag) ouvre l'endroit exact
 * @param alt        () => l'ancienne Lage ; appelée seulement quand la personne l'ouvre
 * @param tag        le mot du matin ou du soir du profil, déjà rendu (S3) ; null = rien
 * @param plan       () => { weeks, antraege } du Wochenplan, pour la phrase du jour ; null = ce profil ne voit pas le plan
 * @param messung    « Wie oft hilft Josan? », déjà rendu ; null = rien
 */
export default function LageNeu({ liste, jetzt, name = "", auftraege, lektionen, oeffnen, onAssistent = null, alt = null, tag = null, messung = null, plan = null }) {
  const [mehr, setMehr] = useState(false), [themen, setThemen] = useState(false);
  const zeit = new Date(jetzt), vn = vorname(name), l = useMemo(() => (liste && Array.isArray(liste.eintraege) && Array.isArray(liste.vorn) ? inDerLage(liste) : null), [liste]), da = l && l.eintraege.length, nochNicht = !l || !l.gelesen;
  const rest = da ? l.eintraege.length - l.vorn.length : 0, start = useMemo(() => (nochNicht ? [] : lageStart(l, jetzt)), [l, nochNicht, jetzt]), erste = (start.flatMap((g) => g.ursachen).find((u) => u.vorn) || {}).id;
  usePlanUngelesen();
  const satz = nochNicht ? "" : lageSatz(start, tagVon(plan, zeit));
  return (
    <Zn data-anker="lage.neu" className="zn lgn">
      <header className="lgn-gruss"><h2>{tt(grussFuer(zeit))}{vn ? `, ${vn}` : ""}</h2><p>{startDatum(zeit)} · {startKw(zeit)}</p></header>
      <div className="lgn-raster">
        <div className="lgn-spalte">
          <ZnAbschnitt titel={tt(da && l.eintraege.every((e) => e.meins === false) ? "Was im Betrieb offen ist" : "Was jetzt bei dir liegt")} neben={nochNicht ? null : `${zahlOderStrich(l.eintraege.length)} ${tt("offen")}`} data-anker="lage.liegt">
            {satz ? <p className="lgn-satz" data-anker="lage.satz">{tt(satz)}</p> : null}
            {l && l.hinweis ? <p className="zn-hinweis">{tt(l.hinweis)}</p> : null}
            {nochNicht ? <p className="zn-hinweis" role="status">{tt("Wird gelesen …")}</p>
              : da ? start.map((g) => <Dringend key={g.k} g={g} erste={erste} oeffnen={oeffnen} jetzt={jetzt} />)
                : <p className="zn-hinweis" data-leer="">{tt(l.nichtGelesen.length ? "Soweit gelesen, liegt nichts bei dir." : leerSatz("Bei dir liegt gerade nichts."))}</p>}
            {!nochNicht && l.vertagt.length ? <p className="zn-satz">{tt("Auf später gelegt")}: {l.vertagt.length}</p> : null}
            {nochNicht ? null : <ZnZeit stand={l.stand} />}
          </ZnAbschnitt>
          {nochNicht ? null : <ZnAndere andere={l.andere} oeffnen={oeffnen} />}
          {tag}
          {rest > 0 ? <ZnAbschnitt titel={tt("Nach Thema")} data-anker="lage.themen">
            <ZnGruppen gruppen={themen ? l.gruppen : l.gruppen.slice(0, THEMEN)} oeffnen={oeffnen} />
            {!themen && l.gruppen.length > THEMEN ? <ZnKnopf onClick={() => setThemen(true)}>{tt("Alle Themen")} ({l.gruppen.length})</ZnKnopf> : null}
          </ZnAbschnitt> : null}
        </div>
        <div className="lgn-spalte">
          {l ? <Horizonte liste={l} jetzt={jetzt} oeffnen={oeffnen} /> : null}
          {l ? <Dimensionen dimensionen={dimensionenVon(l, { auftraege, lektionen })} oeffnen={oeffnen} onAssistent={onAssistent} /> : null}
          <Auftraege auftraege={auftraege} onAssistent={onAssistent} />
          {messung}
          {l && !nochNicht ? <ZnUngelesen nichtGelesen={l.nichtGelesen} laedt={l.laedt} /> : null}
        </div>
      </div>
      {alt ? <div className="lgn-alt" data-anker="lage.alles">
        <ZnKnopf aria-expanded={mehr} onClick={() => setMehr((x) => !x)}>{tt(mehr ? "Weniger zeigen" : "Alle Zahlen und Ansichten")}</ZnKnopf>
      </div> : null}
      {alt && mehr ? alt() : null}
    </Zn>
  );
}
