// ============================================================
//  S5-LAGE · 23.12.2026 — LA LAGE, REFAITE SUR LA LISTE COMMUNE (V5 §2.3 ; clé josan:zwilling_eins_1223).
//  L'ORDRE DE LA PAGE est celui du Chef (23.12., 19:40) : 1. la Lage qu'il connaît : le salut (grand et accueillant, 23:45 : LageGruss.jsx), la Kette der Stunde, les tuiles ;
//   2. une seule ligne « Bei dir: n offen · n dringend » : fermée ; un toucher ouvre la liste sur place, une ligne par chose (la feuille dit le reste) ;
//   3. un seul bloc fermé « Mehr zur Lage » : la situation en une phrase et une ligne par cause (INFO-STANDARD), chez les autres, le jour, les sujets, ce qui vient, les dimensions, les ordres à Josan, ce qui n'est pas lu, et le reste de l'ancienne Lage.
//  RENDU PUR : rien n'est lu ni écrit ici. Josan n'est pas en haut (ordre 556). « nicht gelesen », jamais un faux 0.
// ============================================================
import { briefLegen } from "../../wilyPlattform1224/zustand.js";   // MA-3 26.12 (Z3) : « Wily etwas auftragen » öffnete den zuletzt benutzten Reiter
import GrussPlatz from "./GrussPlatz.jsx"; import LageAnkunft from "./LageAnkunft.jsx"; import Weiter from "../../../components/vierApps/Weiter.jsx";   // SMART-3 26.12 : vier Anwendungen, eine (zwilling:vier_apps_1226)
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import DimensionFuss from "./DimensionFuss.jsx"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx"; import { ZEICHEN, zweiteZahl } from "../dimensionAlt1226.js"; import KompassAngaben from "./KompassAngaben.jsx";
import LageGruss from "./LageGruss.jsx";
import { GelerntHost } from "../../gedaechtnisEins1224/GelerntHost.jsx";   // ZWILLING-SMART-4 24.12 : « 12 Sachen gelernt » sous « Bei dir » (clé zwilling:ein_gedaechtnis_1224)
import { HORIZONT } from "../../../lib/smart/lage.js";
import { hin, Zn, ZnAbschnitt, ZnAndere, ZnEntscheidet, ZnGruppen, ZnKnopf, ZnListe, ZnUngelesen, ZnZeit } from "../../zwillingNeu/kern/Karten.jsx";
import { tonVon } from "../../zwillingNeu/kern/ton.js"; import { useWiederOben } from "../../zwillingNeu/kern/wiederOben.js"; import Geloest from "../../../components/loesen/Geloest.jsx"; import { bestandVon, standSatz } from "../lageStand.js"; import { einfachSatz, mitlesenStand } from "../../../components/zeilenWorte.js"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js"; import { LageAblaeufe, LageBestand, LageFremd, LageNeuDa } from "../lageBestand1224.js"; import { auftragFuer } from "../profil/auftrag.js"; import { tatVon } from "../josanTat.js"; import { auftragLegen } from "../../assistent/auftragPost.js"; import { auftragTitel } from "../../../lib/assistent/auftraege.js"; import { sucheVon, zeigen } from "../../zwillingNeu/kern/zeigen.js"; import { falteAnmelden } from "../../../lib/hotfixEntlasten1215.js";
import Loesungen from "../../../components/loesen/Loesungen.jsx"; import ImZwilling from "../../../components/loesen/ImZwilling.jsx"; import { stelleHier, stelleWo } from "../../../lib/zwilling/rueckStelle1225.js"; import { loesenVon } from "../../zwillingNeu/kern/loesen1225.js"; import LnStand from "../../zwillingNeu/mein/LnStand1225.jsx";
import { punktVon } from "../../zwillingNeu/kern/info.js"; import { gruppenSatz, reihenWort } from "../../zwillingNeu/kern/gruppe.js"; import { sachen } from "../../zwillingNeu/kern/liste.js"; import { InfoAntworten } from "../../gemeinsam/info/InfoZeile.jsx"; import { dispoHeute } from "../../../lib/smart/startTag.js";
import { dimensionenVon, faelleIn, horizonteVon, lageSatz, lageStart, orteText, radarFehlt, radarNeuAn, sachenZahl, stellenVon } from "../lageListe.js";
import { leerSatz, zahlOderStrich } from "../../../lib/planUngelesen.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js";
import Vorschau from "./Vorschau1226.jsx"; import { sammelTitel, wasMitZahl } from "../sammelTitel1226.js"; import { useKommt, vorschauOeffnen } from "../useKommt1226.js"; import { vorschauAn, vorschauDimension } from "../vorschau1226.js"; import AdminMorgen from "../admin/AdminMorgen.jsx"; import ErsatzplaeneZeile from "../../zwillingNacht/ErsatzplaeneZeile.jsx"; import ErsatzEilt from "../../zwillingNacht/ErsatzEilt.jsx"; import BerichtZeile from "../../zwillingBericht/BerichtZeile.jsx"; import LageAngekuendigt from "./LageAngekuendigt.jsx"; import KostenFehlenLage from "../../statistik/components/KostenFehlenLage.jsx"; import "../lage-neu.css"; import "../lageFein1225.css"; import "../telefon1225.css";

const THEMEN = 4, REIHEN = 5, GLEICH = 2;
const HORIZONTE = [[HORIZONT.HEUTE, "Heute"], [HORIZONT.WOCHE, "Diese Woche"], [HORIZONT.MONAT, "Dieser Monat"]];
const AUFTRAG = { offen: ["Wartet auf dein Ja", "gelb"], erledigt: ["Erledigt", "gut"], verworfen: ["Verworfen", "ruhig"], gescheitert: ["Nicht ausgeführt", "rot"], zurueck: ["Zurückgenommen", "ruhig"] };

// ici, le premier groupe ne tient que des échéances dépassées : une facture impayée depuis samedi ne « passiert » pas « gerade »
const TITEL = Object.freeze({ jetzt: "Schon überfällig" });
// `seit` d'une Meldung est toujours une Frist dépassée ; celui d'un Vorgang, son début
const ueberfaellig = (e) => !!e.vorbei || (!!e.seit && (e.seit === e.tag || e.art === "meldung"));
// un cas que l'app calcule seule n'a pas de dossier (« Der Fakt steht nicht mehr in der Liste ») : « Fall öffnen » déplie ses réponses ici
const ohneDossier = (e) => e.art === "fall" && e.ids.length === 1 && e.ziel.view === "lage";
/** Une cause, la ligne riche : quoi, qui, jusqu'à quand, sinon quoi, un geste. Une seule chose : son bouton l'ouvre tout de suite. Plusieurs : chacune a sa ligne, deux d'abord, le reste d'un toucher. */
function Ursache({ u, erste, oeffnen, jetzt }) {
  const [mehr, setMehr] = useState(() => stelleHier() === u.eintraege[0].id), [alle, setAlle] = useState(false), id = useId();   // zurück aus der Stadt : « Mehr dazu » steht wieder offen
  const e = u.eintraege[0], n = u.eintraege.length, stellen = n > 1 ? stellenVon(u.eintraege) : [], sicht = alle ? stellen : stellen.slice(0, GLEICH), satz = n > 1 ? gruppenSatz(e.regel, e.zustand, u.eintraege.reduce((z, x) => z + sachen(x), 0)) : null, titel = satz ? tt(satz) : n > 1 ? `${n} × ${tt(e.was)}` : tt(e.was);
  const leute = n > 1 ? new Set(u.eintraege.map((x) => x.person).filter((x) => x && !u.eintraege.some((y) => y.wo === x))).size : 0, ort = [leute > 1 ? `${leute} ${tt("Personen")}` : null, n > 1 ? orteText(u.eintraege) : e.wo && e.was.includes(e.wo) ? null : e.wo, n > 1 ? null : e.wann].filter(Boolean).join(" · ");
  const erst = n > 1 ? [...u.eintraege].sort((a, b) => String(a.tag || "9").localeCompare(String(b.tag || "9")))[0] : e, jeTag = new Set(u.eintraege.map((x) => x.bis || "")).size;
  const loesen = loesenVon(u.eintraege), seite = n === 1 && e.entscheidet && radarNeuAn() ? <ZnEntscheidet wer={e.entscheidet} /> : n === 1 ? <ZnKnopf haupt={erste && !(loesen && loesen.eigen)} onClick={() => (ohneDossier(e) ? setMehr(true) : hin(oeffnen, e, sucheVon(e)))}>{tt(e.geste)}</ZnKnopf> : null;   // dans la même rangée que ses solutions
  const punkt = mehr ? { ...punktVon(e, jetzt), ...(n > 1 ? { wen: [`${n} Fälle`, leute > 1 ? `${leute} Personen` : null, orteText(u.eintraege, 4)].filter(Boolean).join(" · ") } : {}) } : null;
  return (
    <li className="lgn-ursache" data-ton={tonVon(e)} data-eintrag={e.id} data-anzahl={n}>
      <strong>{titel}</strong>
      {ort ? <p>{ort}</p> : null}
      {erst.bis ? <p><b>{tt(ueberfaellig(erst) ? (jeTag > 1 ? "Am längsten überfällig seit:" : "Überfällig seit:") : jeTag > 1 ? "Zuerst bis:" : "Bis:")}</b> {erst.bis}</p> : null}
      {e.folge ? <p><b>{tt("Sonst:")}</b> {tt(e.folge)}</p> : null}
      <LnStand loesen={loesen} />
      {n > 1 ? <ul className="lgn-reihen">{sicht.map(({ e: x, n: k }) => <li key={x.id}><button type="button" className="lgn-reihe" data-ton={tonVon(x)} data-eintrag={x.id} data-anzahl={k} onClick={() => hin(oeffnen, x, sucheVon(x))}>
        <span><b>{x.person || x.wo || tt(x.was)}</b><small>{[k > 1 ? `${k} ${tt("Fälle")}` : null, x.person && x.wo !== x.person ? x.wo : null, x.wann || (x.bis ? `${tt(ueberfaellig(x) ? "seit" : "bis")} ${x.bis}` : null), tt(x.geste)].filter(Boolean).join(" · ")}</small></span><i aria-hidden="true">›</i></button></li>)}</ul> : null}
      <div className="lgn-tun">
        {loesen ? <Loesungen klein={!loesen.eigen} kleid="zn-knopf" ursache={loesen.ursache} dinge={loesen.dinge} neben={loesen.eigen ? seite : null} sonst={loesen.eigen ? seite : null} /> : null}
        {n === 1 ? (loesen && loesen.eigen ? null : seite)
          : stellen.length > GLEICH ? <ZnKnopf aria-expanded={alle} onClick={() => setAlle((x) => !x)}>{alle ? tt("Weniger zeigen") : [tt("Alle"), stellen.length, tt(reihenWort(stellen.map((x) => x.e))), tt("zeigen")].filter(Boolean).join(" ")}</ZnKnopf> : null}
        <button type="button" className="zn-mehrdazu" aria-expanded={mehr} aria-controls={mehr ? id : undefined} aria-label={`${tt(mehr ? "Weniger dazu" : "Mehr dazu")}: ${titel}`} onClick={() => setMehr((x) => !x)}>{tt(mehr ? "Weniger dazu" : "Mehr dazu")}</button>
      </div>
      {mehr ? <><InfoAntworten id={id} punkt={punkt} oeffnen={oeffnen} ohne={["folge"]} />{loesen ? <div className="lgn-tun"><ImZwilling loesen={loesen} titel={titel} ort={ort} /></div> : null}{loesen && n === 1 ? <Weiter von="smart" loesen={loesen} ort={e.wo && e.wo !== e.person ? e.wo : ""} person={e.person || ""} titel={titel} tag={e.tag || ""} ohne={["zwilling"]} /> : null}</> : null}
    </li>
  );
}
/** Un degré d'urgence : son nombre ouvre sa liste entière, ici même. */
function Dringend({ g, erste, oeffnen, jetzt }) {
  const [alle, setAlle] = useState(() => { const s = stelleHier(); return !!s && g.ursachen.some((u) => !u.vorn && u.eintraege[0].id === s); }), sicht = g.ursachen.filter((u) => alle || u.vorn), zu = g.ursachen.length > g.ursachen.filter((u) => u.vorn).length;
  return (
    <section className="lgn-gruppe" data-gruppe={g.k}>
      <h4>{zu ? <button type="button" aria-expanded={alle} onClick={() => setAlle((x) => !x)}><span>{tt(TITEL[g.k] || g.titel)}</span><b>{g.anzahl}</b><small>{tt(alle ? "Weniger zeigen" : "Alle zeigen")}</small></button> : <span className="lgn-gkopf"><span>{tt(TITEL[g.k] || g.titel)}</span><b>{g.anzahl}</b></span>}</h4>
      {sicht.length ? <ul className="lgn-ursachen">{sicht.map((u) => <Ursache key={u.id} u={u} erste={u.id === erste} oeffnen={oeffnen} jetzt={jetzt} />)}</ul> : null}
    </section>
  );
}

// une chose que ce profil ne peut pas ouvrir ailleurs : la liste dit « Zur Lage » ; ici on y est déjà, le bouton ouvre le dossier
const hierGeste = (x) => (x.ziel && x.ziel.view === "lage" && x.geste === "Zur Lage" ? { ...x, geste: "Ansehen" } : x);
/** Ce que Josan sait faire de cette chose, quand « Josan macht es » (JosanTat.jsx) n'y a pas déjà sa touche : un second bouton dans sa feuille ; il ouvre Josan, la carte y attend le « Ja ». */
const mitJosan = (x, profil, onAssistent) => { const a = onAssistent && profil && !x.auch && !tatVon(x, profil) ? auftragFuer(profil, x) : null; return a ? { ...x, auch: [{ geste: `Wily: ${tt(a.wort)}`, tun: () => { auftragLegen(a); onAssistent(); } }] } : x; };
const inDerLage = (l, onAssistent) => ({ ...l, ...Object.fromEntries(["eintraege", "vorn", "karten", "gruppen", "andere"].map((k) => [k, l[k] && l[k].map((x) => (k === "gruppen" ? hierGeste(x) : mitJosan(hierGeste(x), l.profil, onAssistent)))])) });
const fest = (x) => (x ? String(tt(x)).replace(/ /g, "\u00a0") : null);   // « Mo 28.12.2026 » reste d'un bloc, la ligne passe avant
/** Une chose en une ligne : toute la ligne est le bouton. */
/** `profil` : seulement dans le Kompass ; la ligne dit alors qui, jusqu'à quand et quand elle est finie (A6, 26.12). */
function Reihe({ e, n = 1, titel = null, was = true, oeffnen, profil = null }) {
  const wer = e.person && e.person !== e.wo ? e.person : null, sub = [n > 1 ? `${n} ${tt("Fälle")}` : null, titel ? (was ? tt(e.was) : null) : wer, titel && e.wo === titel ? null : e.wo, fest(e.wann)].filter(Boolean).join(" · ");
  const innen = <span><b>{titel || (e.roh ? e.was : wasMitZahl(e))}</b>{sub ? <small>{sub}</small> : null}{profil ? <KompassAngaben eintraege={[e]} profil={profil} /> : null}</span>;   // `roh` : la phrase d'une personne, jamais traduite (FONCTIONS-1)
  if (e.art === "lehre" && !(e.ziel && e.ziel.view)) return <li><div className="lgn-reihe" data-still="" data-eintrag={e.id}>{innen}</div></li>;   // aucun écran de ce profil n'y mène : la leçon se lit, sans fausse porte
  return (
    <li><button type="button" className="lgn-reihe" data-ton={tonVon(e)} data-eintrag={e.id} onClick={() => (e.kommt ? vorschauOeffnen(oeffnen, e) : hin(oeffnen, e, sucheVon(e)))}>
      {innen}<i aria-hidden="true">›</i>
    </button></li>
  );
}
/** Une chose qui réunit plusieurs faits : la ligne dit combien et où, un toucher montre chaque personne ou chaque lieu, une fois. */
function Sammel({ x, liste, oeffnen, profil = null }) {
  const [auf, setAuf] = useState(false), [alle, setAlle] = useState(false), id = useId(), stellen = stellenVon(x.eintraege), sicht = alle ? stellen : stellen.slice(0, REIHEN);
  if (stellen.length === 1) return <Reihe e={x.eintraege[0]} n={stellen[0].n} oeffnen={oeffnen} profil={profil} />;
  const gemischt = x.eintraege.some((e) => e.was !== x.eintraege[0].was), erst = [...x.eintraege].filter((e) => e.tag && e.wann).sort((a, b) => String(a.tag).localeCompare(String(b.tag)))[0], sub = [orteText(x.eintraege), erst ? fest(`${tt("zuerst")} ${erst.wann}`) : null].filter(Boolean).join(" · ");
  return (
    <li><button type="button" className="lgn-reihe" data-ton={x.eintraege.map(tonVon).sort((a, b) => (b === "rot") - (a === "rot"))[0]} data-sammel={x.eintraege.length} aria-expanded={auf} aria-controls={auf ? id : undefined} onClick={() => setAuf((y) => !y)}>
      <span><b>{sammelTitel(x, liste)}</b>{sub ? <small>{sub}</small> : null}{profil ? <KompassAngaben eintraege={x.eintraege} profil={profil} /> : null}</span><i className="lgn-pfeil" aria-hidden="true" />
    </button>
      {auf ? <div className="lgn-unter" id={id}><ul className="lgn-reihen">{sicht.map(({ e, n }) => <Reihe key={e.id} e={e} n={n} titel={e.person || e.wo || null} was={gemischt} oeffnen={oeffnen} />)}</ul>
        {stellen.length > sicht.length ? <ZnKnopf onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({stellen.length})</ZnKnopf> : null}</div> : null}
    </li>
  );
}
/** `zahl` : le nombre écrit au-dessus ; quand la liste a un autre nombre de lignes, le bouton dit seulement « Alle zeigen ». */
function Reihen({ sachen: liste, von, zahl, oeffnen, leer, profil = null }) {
  const [alle, setAlle] = useState(false);
  if (!liste.length) return <p className="zn-satz">{tt(leer)}</p>;
  const sicht = alle ? liste : liste.slice(0, REIHEN);
  return (<>
    <ul className="lgn-reihen">{sicht.map((x) => (x.eintraege.length > 1 ? <Sammel key={x.id} x={x} liste={von} oeffnen={oeffnen} profil={profil} /> : <Reihe key={x.id} e={x.eintraege[0]} oeffnen={oeffnen} profil={profil} />))}</ul>
    {liste.length > sicht.length ? <ZnKnopf onClick={() => setAlle(true)}>{tt("Alle zeigen")}{zahl === liste.length ? ` (${zahl})` : ""}</ZnKnopf> : null}
  </>);
}

/** Zwei Zahlen gehören zusammen : « 5 · 83 Fälle » (COORD, 26.12) ; ohne zweite Zahl nichts. */
const Dabei = ({ n, wort = n === 1 ? "Fall" : "Fälle" }) => (n === null || n === undefined ? null : <small data-zweite=""> · {n} {tt(wort)}</small>);
/** Die Sachen einer Liste und, wenn es mehr sind, ihre Fälle : dieselbe Summe steht in den Zeilen darunter. */
const Sachen = ({ l }) => { const n = sachenZahl(l), f = faelleIn(l); return <>{zahlOderStrich(n)}{f !== n ? <Dabei n={f} /> : null}</>; };
function Horizonte({ liste, jetzt, oeffnen }) {
  const h = horizonteVon(liste, jetzt), [an, setAn] = useState(HORIZONT.HEUTE);
  return (
    <ZnAbschnitt titel={tt("Was kommt")} data-anker="lage.horizonte">
      <div className="lgn-reiter" role="tablist">
        {HORIZONTE.map(([id, wort]) => <button key={id} type="button" role="tab" aria-selected={an === id} data-horizont={id} onClick={() => setAn(id)}>{tt(wort)}<b>{liste.gelesen ? <Sachen l={h[id]} /> : "–"}</b></button>)}
      </div>
      {liste.gelesen ? <Reihen key={an} sachen={h[an]} von={liste} zahl={sachenZahl(h[an])} oeffnen={oeffnen} leer={leerSatz("Dafür ist nichts offen.")} /> : <p className="zn-satz">{tt("nicht gelesen")}</p>}
      {h[HORIZONT.OHNE].length ? <details className="lgn-ohne"><summary><b>{tt("Ohne Datum")}</b><span><Sachen l={h[HORIZONT.OHNE]} /></span></summary><Reihen sachen={h[HORIZONT.OHNE]} von={liste} zahl={sachenZahl(h[HORIZONT.OHNE])} oeffnen={oeffnen} leer="" /></details> : null}
    </ZnAbschnitt>
  );
}

/** SMART-1 26.12 : ein Auftrag, der wartet, öffnet sich hier mit SEINEM Entwurf (dieselbe Tür wie « Ansehen » bei Wily), nie ein zweiter. Ohne Satz oder ohne Wily : nur die Zeile. */
const weiterMit = (a, onAssistent) => (onAssistent && a.stand === "offen" && typeof a.frage === "string" && a.frage.trim() ? () => { auftragLegen({ satz: a.frage, entwurfId: a.id }); onAssistent(); } : null);
function AuftragReihe({ a, onAssistent }) {
  const tun = weiterMit(a, onAssistent), titel = auftragTitel(a), [wort, ton] = AUFTRAG[a.zurueck === true ? "zurueck" : a.stand] || [a.stand, "ruhig"];
  return tun
    ? <li data-auftrag={a.id}><button type="button" className="lgn-reihe" data-ton={ton} onClick={tun}><span><b>{titel}</b><small>{a.frage}</small><small>{tt(wort)}</small></span><i aria-hidden="true">›</i></button></li>
    : <li className="lgn-auftrag" data-auftrag={a.id}><b>{titel}</b><span className="zn-stand" data-ton={ton}>{tt(wort)}</span>{a.grund ? <small>{a.grund}</small> : null}</li>;
}

/** Das Radar, wie der Rest der Lage : was, bis wann, sonst was, und die Lösung ; das Dringende zuerst. Die Zeilen von gestern sagten nur den Titel. (smart:radar_1226) */
function Radar({ d, oeffnen, jetzt }) {
  const gruppen = useMemo(() => lageStart({ eintraege: d.eintraege, vorn: d.eintraege }, jetzt), [d.eintraege, jetzt]);
  return gruppen.map((g) => <Dringend key={g.k} g={g} erste={null} oeffnen={oeffnen} jetzt={jetzt} />);
}
function Dimension({ d, liste, jetzt, lage, gelesen, oeffnen, zurListe, onAssistent }) {
  const radar = d.id === "radar" && radarNeuAn(), genannt = new Set(d.ungelesen.map((u) => u.thema)), fehlt = radar ? radarFehlt(liste).filter((x) => !genannt.has(x)) : [], leer = d.zahl === 0 && !d.sachen.length && !fehlt.length, zweite = zweiteZahl(d, lage && Array.isArray(lage.dimensionen) ? lage.dimensionen.find((x) => x && x.id === d.id) : null);
  return (
    <li><details data-dimension={d.id} data-gelesen={d.zahl === null ? "nein" : "ja"}>
      <summary><LinienIcon name={ZEICHEN[d.id]} size={18} /><b>{tt(d.wort)}</b><span>{d.zahl === null ? tt("nicht gelesen") : `${zahlOderStrich(d.zahl)}${d.id === "kette" ? ` ${tt("bei dir")}` : ""}`}{zweite && (d.zahl || zweite.zahl) ? <Dabei n={zweite.zahl} wort={zweite.wort} /> : null}</span></summary>
      <p className="zn-satz" data-satz="">{tt(d.satz)}{d.zusatz && d.zahl ? ` ${tt(d.zusatz)}` : ""}</p>
      {leer ? <p className="zn-satz" data-leer="">{tt(leerSatz(d.id === "kette" ? "Kein laufender Ablauf wartet auf dich." : radar ? "Bei dir ist nichts offen, was eine Prüfung finden würde." : "Dafür ist nichts offen."))}</p> : null}
      {d.dazu ? <p className="zn-satz">{tt("Dazu")} {d.dazu} {tt(d.dazu === 1 ? "weiterer Punkt" : "weitere Punkte")}.</p> : null}
      {radar ? <Radar d={d} oeffnen={oeffnen} jetzt={jetzt} /> : d.sachen.length ? <Reihen sachen={d.sachen} von={liste} zahl={d.dazu ? null : d.zahl} oeffnen={oeffnen} leer="" profil={d.id === "kompass" ? liste.profil : null} /> : null}
      {d.auftraege.length ? <ul className="lgn-reihen">{d.auftraege.map((a) => <AuftragReihe key={a.id} a={a} onAssistent={onAssistent} />)}</ul> : null}
      {fehlt.length ? <p className="zn-satz" data-anker="lage.radar.ungelesen">{tt("Nicht gelesen")}: {fehlt.map((x) => tt(x)).join(", ")}</p> : null}
      {d.ungelesen.map((u) => <p key={u.regel} className="zn-satz" data-ungelesen={u.regel}>{tt(u.thema)}: {tt("noch nicht geprüft")}</p>)}
      {d.ungelesen.map((u) => <ZnKnopf key={u.regel} onClick={() => oeffnen(u.ziel)}>{tt(u.geste)}</ZnKnopf>)}
      {d.id === "assistent" && onAssistent ? <ZnKnopf onClick={() => { briefLegen({ reiter: "gespraech" }); onAssistent(); }}>{tt("Wily fragen")}</ZnKnopf> : null}
    </details><DimensionFuss d={d} lage={lage} gelesen={gelesen} oeffnen={oeffnen} zurListe={zurListe} /></li>
  );
}
function Dimensionen({ dimensionen, liste, jetzt, lage, gelesen, oeffnen, zurListe, onAssistent }) {
  const [weit, setWeit] = useState(false);   // eine offene Dimension bekommt am breiten Schirm zwei Spalten (A6, 26.12) ; « toggle » steigt nicht auf, darum beim Hinabgehen
  return (
    <ZnAbschnitt titel={tt("So denkt Wily mit")} data-anker="lage.dimensionen" data-weit={weit ? "" : undefined}>
      <ul className="lgn-dims" onToggleCapture={(e) => setWeit(!!e.currentTarget.querySelector("details[open]"))}>{dimensionen.map((d) => <Dimension key={d.id} d={d} liste={liste} jetzt={jetzt} lage={lage} gelesen={gelesen} oeffnen={oeffnen} zurListe={zurListe} onAssistent={onAssistent} />)}</ul>
    </ZnAbschnitt>
  );
}

function Auftraege({ auftraege, onAssistent }) {
  const da = Array.isArray(auftraege), offen = da ? auftraege.filter((a) => a && a.stand === "offen").length : 0;
  return (
    <ZnAbschnitt titel={tt("Deine Aufträge an Wily")} neben={da && offen ? `${offen} ${tt("offen")}` : null} data-anker="lage.auftraege">
      {!da ? <p className="zn-satz">{tt("nicht gelesen")}</p> : !auftraege.length ? <p className="zn-satz">{tt("Du hast Wily noch nichts aufgetragen.")}</p>
        : <ul className="lgn-reihen">{[...auftraege].sort((a, b) => (b.stand === "offen") - (a.stand === "offen")).slice(0, 3).map((a) => <AuftragReihe key={a.id} a={a} onAssistent={onAssistent} />)}</ul>}
      {onAssistent ? <ZnKnopf onClick={() => { briefLegen({ reiter: da && auftraege.length ? "auftraege" : "gespraech" }); onAssistent(); }}>{tt(da && auftraege.length ? "Alle Aufträge" : "Wily etwas auftragen")}</ZnKnopf> : null}
    </ZnAbschnitt>
  );
}

/** La journée d'après le Wochenplan ; pas lue ou fermée à ce profil : null, la phrase n'en parle pas. */
const tagVon = (plan, jetzt) => { try { const p = plan && plan(); return p && Array.isArray(p.weeks) && p.weeks.length ? dispoHeute({ weeks: p.weeks, antraege: p.antraege, jetzt }) : null; } catch { return null; } };
const hatAnker = (a) => { try { return !!document.querySelector(`[data-anker="${CSS.escape(a)}"]`); } catch { return true; } };

const ALLES_MS = 1500;   // mesuré (téléphone, processeur ×4) : à 400 ms, le haut venait ≈ 0,6 s plus tard
/** Un bloc fermé, sur une ligne de hauteur fixe ; ouvert, son contenu, sur place (monté seulement là). `laedt` : une petite marque à droite, sa place est toujours gardée. */
function Block({ anker, knopf = undefined, titel, rot = false, laedt = null, auf, setAuf, children }) {
  return (
    <section className="lgn-block" data-anker={anker}>
      <button type="button" className="lgn-block-kopf" data-anker={knopf} data-ton={rot ? "rot" : undefined} aria-expanded={auf} onClick={() => setAuf((x) => !x)}>
        <span>{titel}</span>{laedt === null ? null : <em data-laedt={laedt ? "" : undefined} role="status" aria-label={laedt ? tt("Wird geladen …") : undefined} title={laedt ? tt("Wird geladen …") : undefined} />}<i aria-hidden="true" />
      </button>
      {auf ? <div className="lgn-block-inhalt">{children}</div> : null}
    </section>
  );
}

/**
 * @param liste      `lageListe` (la liste commune, rangée) ; null = on lit encore
 * @param oeffnen    (ziel, eintrag) ouvre l'endroit exact
 * @param alt        (teil) => l'ancienne Lage : « oben » = la Kette der Stunde et ses tuiles, toujours là ; « rest » = tout le reste, monté seulement quand la personne l'ouvre
 * @param tag        le mot du matin ou du soir du profil, déjà rendu (S3) ; null = rien
 * @param plan       () => { weeks, antraege } du Wochenplan, pour la phrase du jour ; null = ce profil ne voit pas le plan
 * @param lage       `lageFuer` de ce profil : ce que l'ancien bloc « Die sieben Dimensionen » disait, dit ici sous chaque dimension
 * @param messung    « Wie oft hilft Josan? », déjà rendu ; null = rien
 */
export default function LageNeu({ liste: roh, jetzt, name = "", auftraege, lektionen, oeffnen, onAssistent = null, alt = null, tag = null, messung = null, plan = null, lage = null, offen = false }) {
  const liste = useWiederOben(roh);   // V10 : ce qui est de nouveau ouvert passe en tête
  const [auf, setAuf] = useState(() => offen || stelleWo() === "liegt"), [mehr, setMehr] = useState(() => offen || (!!stelleHier() && stelleWo() !== "liegt")), [zahlen, setZahlen] = useState(false), [alle, setAlle] = useState(() => stelleWo() === "liegt"), [themen, setThemen] = useState(false);
  const zuJosan = useRef(onAssistent), mitA = !!onAssistent; useEffect(() => { zuJosan.current = onAssistent; });
  const oeffnenRef = useRef(null); useEffect(() => { oeffnenRef.current = (e) => hin(oeffnen, e, sucheVon(e)); });
  // la porte est appelée au toucher, jamais pendant le dessin : la coque en refait une à chaque rendu, la liste ne se refait pas pour elle
  // eslint-disable-next-line react-hooks/refs
  const zeit0 = new Date(jetzt), zeit = Number.isFinite(zeit0.getTime()) ? zeit0 : new Date(), l = useMemo(() => (liste && Array.isArray(liste.eintraege) && Array.isArray(liste.vorn) ? inDerLage(liste, mitA ? () => zuJosan.current() : null) : null), [liste, mitA]), da = l && l.eintraege.length, nochNicht = !l || !l.gelesen; usePlanUngelesen();
  const karten = (l && l.karten) || (l && l.eintraege) || [];   // la même liste, ce qui se répète réuni en une ligne (Z0) ; le nombre reste celui de chaque fait
  const ablaeufe = useMemo(() => (l ? { liste: l.eintraege.filter((e) => e.art === "ablauf"), oeffnen: (e) => oeffnenRef.current(e) } : null), [l]);   // « Ketten » plus haut dit les mêmes Abläufe que « Laufende Abläufe » (26.12)
  const rest = da ? l.eintraege.length - l.vorn.length : 0, bestand = bestandVon(l), dringend = bestand ? bestand.rot : 0;   // null : la lecture n'est pas entière, aucun nombre ne bouge sous les yeux (kern/bestand.js)
  // les causes, rangées par urgence, et la phrase du jour : calculées seulement quand « Mehr zur Lage » est ouvert
  const start = useMemo(() => (nochNicht || !mehr ? [] : lageStart(l, jetzt)), [l, nochNicht, mehr, jetzt]), satz = nochNicht || !mehr ? "" : lageSatz(start, tagVon(plan, zeit));
  const neuV = vorschauAn(), kommt = useKommt({ an: neuV && (zahlen || mehr), liste: l, plan, jetzt: zeit });   // K7 26.12 (smart:vorschau_1226)
  // ouverte : les mots de « Was jetzt bei dir liegt » (MeinZwillingNeu.jsx) ; fermée : ce qui presse
  const zeilen = da && auf && !alle && karten.length > l.vorn.length ? `${l.vorn.length} ${tt("von")} ${karten.length} ${tt("Karten")}` : null;
  const stand = standSatz(l, { zeilen }), mit = mitlesenStand(karten, !(l && l.laedt && l.laedt.length)); const einfach = zwillingEinsAn() && da && !nochNicht && bestand && bestand.offen ? einfachSatz(bestand, mit) : "", fremd = mit.mitlesen || mit.offen;   // Z0 24.12 (COORD) : die einfache Phrase ersetzt die Zahlenzeile, nichts kommt oben dazu
  // Une tuile ou un lien va à un endroit rangé dans « Mehr zur Lage » : le bloc s'ouvre d'abord, puis l'endroit vient sous les yeux dès qu'il est là.
  useEffect(() => { let ziel = ""; return falteAnmelden({
    enthaelt: (a) => { ziel = a; return a === "lage.liegt" || (/^(zwilling|lage|start|v2)\./.test(a) && !hatAnker(a)); },
    oeffnen: () => { if (ziel === "lage.liegt") { setAuf(true); return; } if (!/^((zwilling|start|v2)\.|lage\.(denkt|horizonte|dimensionen|auftraege)$)/.test(ziel)) setMehr(true); setZahlen(true); zeigen([], { stelle: ziel }); },
  }); }, []);
  // Ordre du Chef, 24.12. : rien de replié. Son ordre de 19:40 reste (en haut la Kette, les tuiles et « Bei dir », l'information en bas) ; tout le reste est de nouveau visible dessous, sans clic.
  // Dessiné juste après le haut : le téléphone montre d'abord la Kette. Le neuf (« Mehr zur Lage ») n'est qu'information : il reste fermé, sous le reste ; dessous, « Josan denkt mit » se lit sans clic.
  useEffect(() => { const t = setTimeout(() => setZahlen(true), ALLES_MS); return () => clearTimeout(t); }, []);
  return (
    <Zn data-anker="lage.neu" className="zn lgn">
      <LageGruss jetzt={zeit} name={name} /><LageAnkunft /><GrussPlatz />
      {alt ? alt("oben") : null}
      <ErsatzEilt />
      <Block anker="lage.liegt" knopf="lage.beidir" titel={einfach ? <span data-anker="lage.satz">{einfach}</span> : <><b>{tt("Bei dir")}:</b> {stand}</>} rot={dringend > 0} laedt={nochNicht || !!(l.laedt && l.laedt.length)} auf={auf} setAuf={setAuf}>
        {l && l.hinweis ? <p className="zn-hinweis">{tt(l.hinweis)}</p> : null}
        {nochNicht ? <p className="zn-hinweis" role="status">{tt("Wird gelesen …")}</p>
          : da ? <ZnListe eintraege={alle ? karten : l.vorn} vorn={Infinity} gesamt={!alle && karten.length > l.vorn.length ? karten.length : 0} satzZahl={einfach ? bestand.offen : null} onAlle={() => setAlle(true)} oeffnen={oeffnen} />
            : <p className="zn-hinweis" data-leer="">{tt(l.nichtGelesen.length ? "Soweit gelesen, liegt nichts bei dir." : leerSatz("Bei dir liegt gerade nichts."))}</p>}
      </Block>
      <LageAngekuendigt profil={(liste && liste.profil) || ""} /><Geloest />
      <GelerntHost profil={liste && liste.profil} drole={liste && liste.profil} wo="lage" />
      {nochNicht ? null : <ErsatzplaeneZeile />}{nochNicht ? null : <BerichtZeile geh={(view) => oeffnen({ view })} />}{nochNicht ? null : <KostenFehlenLage profil={(liste && liste.profil) || ""} geh={(view) => oeffnen({ view })} />}{liste && liste.profil === "master" ? <AdminMorgen Block={Block} bereit={zahlen} profil="master" plan={plan} geh={(view, anker = null) => oeffnen({ view, anker })} /> : null}
      {alt ? <div className="lgn-alles" data-anker="lage.alles">{zahlen ? <LageBestand.Provider value={bestand}><LageFremd.Provider value={fremd}><LageNeuDa.Provider value={!!(l && lage)}><LageAblaeufe.Provider value={ablaeufe}>{alt("rest")}</LageAblaeufe.Provider></LageNeuDa.Provider></LageFremd.Provider></LageBestand.Provider> : null}</div> : null}
      <Block anker="lage.mehr" titel={<b>{tt("Mehr zur Lage")}</b>} auf={mehr} setAuf={setMehr}>
        <div className="lgn-spalte">
            {satz || start.length ? <ZnAbschnitt titel={tt("Nach Dringlichkeit")} data-anker="lage.ursachen">
              {satz ? <p className="lgn-satz" data-anker="lage.satz">{tt(satz)}</p> : null}
              {start.map((g) => <Dringend key={g.k} g={g} erste={null} oeffnen={oeffnen} jetzt={jetzt} />)}
            </ZnAbschnitt> : null}
            {nochNicht ? null : <ZnAndere andere={l.andere} oeffnen={oeffnen} />}
            {tag}
            {rest > 0 ? <ZnAbschnitt titel={tt("Nach Thema")} data-anker="lage.themen">
              <ZnGruppen gruppen={themen ? l.gruppen : l.gruppen.slice(0, THEMEN)} eintraege={l.eintraege} oeffnen={oeffnen} />
              {!themen && l.gruppen.length > THEMEN ? <ZnKnopf onClick={() => setThemen(true)}>{tt("Alle Themen")} ({l.gruppen.length})</ZnKnopf> : null}
            </ZnAbschnitt> : null}
            {!nochNicht && l.vertagt.length ? <p className="zn-satz">{tt("Auf später gelegt")}: {l.vertagt.length}</p> : null}
            {nochNicht ? null : <ZnZeit stand={l.stand} />}
            {l && !nochNicht ? <ZnUngelesen nichtGelesen={l.nichtGelesen} laedt={l.laedt} /> : null}
        </div>
      </Block>
      {/* 24.12. : « Josan denkt mit » se lit sans clic, tout en bas de la page (jamais en haut, ordre 556) ; posé avec le reste, après le premier dessin. */}
      {zahlen || mehr ? <div className="lgn-raster lgn-denkt" data-anker="lage.denkt">
        {l ? neuV ? <Vorschau liste={l} kommt={kommt} jetzt={zeit} oeffnen={oeffnen} /> : <Horizonte liste={l} jetzt={jetzt} oeffnen={oeffnen} /> : null}
        {l ? <Dimensionen dimensionen={dimensionenVon(l, { auftraege, lektionen, offen: bestand ? bestand.offen : null, vorschau: neuV && kommt ? vorschauDimension(l, kommt, zeit) : null })} liste={l} jetzt={jetzt} lage={lage} gelesen={!!l.gelesen} oeffnen={oeffnen} zurListe={() => { setAuf(true); zeigen([], { stelle: "lage.liegt" }); }} onAssistent={onAssistent} /> : null}
        <div className="lgn-spalte"><Auftraege auftraege={auftraege} onAssistent={onAssistent} />{messung}</div>
      </div> : null}
    </Zn>
  );
}
