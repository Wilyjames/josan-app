// ============================================================
//  S5-LAGE · 23.12.2026 — LA LAGE, REFAITE SUR LA LISTE COMMUNE (V5 §2.3 ; clé josan:zwilling_eins_1223).
//  L'ORDRE DE LA PAGE est celui du Chef (23.12., 19:40) : 1. la Lage qu'il connaît : le salut en une ligne, la Kette der Stunde, les tuiles ;
//   2. une seule ligne « Bei dir: n offen · n dringend » : fermée ; un toucher ouvre la liste sur place, une ligne par chose (la feuille dit le reste) ;
//   3. un seul bloc fermé « Mehr zur Lage » : chez les autres, le jour, les sujets, ce qui vient, les dimensions, les ordres à Josan, ce qui n'est pas lu, et le reste de l'ancienne Lage.
//  RENDU PUR : rien n'est lu ni écrit ici. Josan n'est pas en haut (ordre 556). « nicht gelesen », jamais un faux 0.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { grussFuer, vorname } from "../../../lib/assistent/lesart.js";
import { startDatum, startKw } from "../../../lib/smart/startseite.js";
import { HORIZONT } from "../../../lib/smart/lage.js";
import { Zn, ZnAbschnitt, ZnAndere, ZnGruppen, ZnKnopf, ZnListe, ZnUngelesen, ZnZeit } from "../../zwillingNeu/kern/Karten.jsx";
import { tonVon } from "../../zwillingNeu/kern/ton.js"; import { zeigen } from "../../zwillingNeu/kern/zeigen.js"; import { falteAnmelden } from "../../../lib/hotfixEntlasten1215.js";
import { dimensionenVon, horizonteVon } from "../lageListe.js";
import { leerSatz, zahlOderStrich } from "../../../lib/planUngelesen.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js";
import "../lage-neu.css";

const THEMEN = 4, REIHEN = 5;
const HORIZONTE = [[HORIZONT.HEUTE, "Heute"], [HORIZONT.WOCHE, "Diese Woche"], [HORIZONT.MONAT, "Dieser Monat"]];
const AUFTRAG = { offen: ["Wartet auf dein Ja", "gelb"], erledigt: ["Erledigt", "gut"], verworfen: ["Verworfen", "ruhig"], gescheitert: ["Nicht ausgeführt", "rot"] };

// une chose que ce profil ne peut pas ouvrir ailleurs : la liste dit « Zur Lage » ; ici on y est déjà, le bouton ouvre le dossier
const hierGeste = (x) => (x.ziel && x.ziel.view === "lage" && x.geste === "Zur Lage" ? { ...x, geste: "Ansehen" } : x);
const inDerLage = (l) => ({ ...l, ...Object.fromEntries(["eintraege", "vorn", "karten", "gruppen", "andere"].map((k) => [k, l[k] && l[k].map(hierGeste)])) });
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

/** Le jour du salut, court : « Mi 23.12. » (la semaine suit). */
const kurzDatum = (d) => (isNaN(d) ? "" : `${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][d.getDay()]} ${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`);
const hatAnker = (a) => { try { return !!document.querySelector(`[data-anker="${CSS.escape(a)}"]`); } catch { return true; } };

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
 * @param messung    « Wie oft hilft Josan? », déjà rendu ; null = rien
 */
export default function LageNeu({ liste, jetzt, name = "", auftraege, lektionen, oeffnen, onAssistent = null, alt = null, tag = null, messung = null, offen = false }) {
  const [auf, setAuf] = useState(offen), [mehr, setMehr] = useState(offen), [zahlen, setZahlen] = useState(false), [alle, setAlle] = useState(false), [themen, setThemen] = useState(false);
  const zeit0 = new Date(jetzt), zeit = Number.isFinite(zeit0.getTime()) ? zeit0 : new Date(), vn = vorname(name), l = useMemo(() => (liste && Array.isArray(liste.eintraege) && Array.isArray(liste.vorn) ? inDerLage(liste) : null), [liste]), da = l && l.eintraege.length, nochNicht = !l || !l.gelesen; usePlanUngelesen();
  const karten = (l && l.karten) || (l && l.eintraege) || [];   // la même liste, ce qui se répète réuni en une ligne (Z0) ; le nombre reste celui de chaque fait
  const rest = da ? l.eintraege.length - l.vorn.length : 0, bestand = !l || l.bestand === undefined ? { offen: da || 0, rot: da ? l.eintraege.filter((e) => tonVon(e) === "rot").length : 0 } : l.bestand, dringend = bestand ? bestand.rot : 0;   // null : la lecture n'est pas entière, aucun nombre ne bouge sous les yeux (kern/bestand.js)
  // ouverte : les mots de « Was jetzt bei dir liegt » (MeinZwillingNeu.jsx) ; fermée : ce qui presse
  const zeilen = da && auf && !alle && karten.length > l.vorn.length ? `${l.vorn.length} ${tt("von")} ${karten.length} ${tt("Zeilen")}` : null;
  const stand = nochNicht || (da && !bestand) ? tt("wird gelesen …") : da ? [`${bestand.offen} ${tt("offen")}`, zeilen || (dringend ? `${dringend} ${tt("dringend")}` : null)].filter(Boolean).join(" · ") : tt(l.nichtGelesen.length ? "soweit gelesen, nichts offen" : leerSatz("nichts offen"));
  // Une tuile ou un lien va à un endroit rangé dans « Mehr zur Lage » : le bloc s'ouvre d'abord, puis l'endroit vient sous les yeux dès qu'il est là.
  useEffect(() => { let ziel = ""; return falteAnmelden({
    enthaelt: (a) => { ziel = a; return a === "lage.liegt" || (/^(zwilling|lage|start|v2)\./.test(a) && !hatAnker(a)); },
    oeffnen: () => { if (ziel === "lage.liegt") { setAuf(true); return; } setMehr(true); setZahlen(true); zeigen([], { stelle: ziel }); },
  }); }, []);
  return (
    <Zn data-anker="lage.neu" className="zn lgn">
      <header className="lgn-gruss"><h2>{tt(grussFuer(zeit))}{vn ? `, ${vn}` : ""}</h2><p title={startDatum(zeit)}>{[kurzDatum(zeit), startKw(zeit)].filter(Boolean).join(" · ")}</p></header>
      {alt ? alt("oben") : null}
      <Block anker="lage.liegt" knopf="lage.beidir" titel={<><b>{tt("Bei dir")}:</b> {stand}</>} rot={dringend > 0} laedt={nochNicht || !!(l.laedt && l.laedt.length)} auf={auf} setAuf={setAuf}>
        {l && l.hinweis ? <p className="zn-hinweis">{tt(l.hinweis)}</p> : null}
        {nochNicht ? <p className="zn-hinweis" role="status">{tt("Wird gelesen …")}</p>
          : da ? <ZnListe eintraege={alle ? karten : l.vorn} vorn={Infinity} gesamt={!alle && karten.length > l.vorn.length ? l.eintraege.length : 0} onAlle={() => setAlle(true)} oeffnen={oeffnen} />
            : <p className="zn-hinweis" data-leer="">{tt(l.nichtGelesen.length ? "Soweit gelesen, liegt nichts bei dir." : leerSatz("Bei dir liegt gerade nichts."))}</p>}
      </Block>
      <Block anker="lage.mehr" titel={<b>{tt("Mehr zur Lage")}</b>} auf={mehr} setAuf={setMehr}>
        <div className="lgn-raster">
          <div className="lgn-spalte">
            {nochNicht ? null : <ZnAndere andere={l.andere} oeffnen={oeffnen} />}
            {tag}
            {rest > 0 ? <ZnAbschnitt titel={tt("Nach Thema")} data-anker="lage.themen">
              <ZnGruppen gruppen={themen ? l.gruppen : l.gruppen.slice(0, THEMEN)} oeffnen={oeffnen} />
              {!themen && l.gruppen.length > THEMEN ? <ZnKnopf onClick={() => setThemen(true)}>{tt("Alle Themen")} ({l.gruppen.length})</ZnKnopf> : null}
            </ZnAbschnitt> : null}
            {!nochNicht && l.vertagt.length ? <p className="zn-satz">{tt("Auf später gelegt")}: {l.vertagt.length}</p> : null}
            {nochNicht ? null : <ZnZeit stand={l.stand} />}
            {l && !nochNicht ? <ZnUngelesen nichtGelesen={l.nichtGelesen} laedt={l.laedt} /> : null}
          </div>
          <div className="lgn-spalte">
            {l ? <Horizonte liste={l} jetzt={jetzt} oeffnen={oeffnen} /> : null}
            {l ? <Dimensionen dimensionen={dimensionenVon(l, { auftraege, lektionen })} oeffnen={oeffnen} onAssistent={onAssistent} /> : null}
            <Auftraege auftraege={auftraege} onAssistent={onAssistent} />
            {messung}
          </div>
        </div>
        {alt ? <div className="lgn-alt" data-anker="lage.alles">
          <ZnKnopf aria-expanded={zahlen} onClick={() => setZahlen((x) => !x)}>{tt(zahlen ? "Weniger zeigen" : "Alle Zahlen und Ansichten")}</ZnKnopf>
        </div> : null}
        {alt && zahlen ? alt("rest") : null}
      </Block>
    </Zn>
  );
}
