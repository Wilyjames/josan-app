// ============================================================
//  S5-LAGE · 23.12.2026 — LA LAGE, REFAITE SUR LA LISTE COMMUNE (V5 §2.3 ; clé josan:zwilling_eins_1223).
//   1. « Was jetzt bei dir liegt » : au plus cinq choses, un bouton chacune ;   2. par sujet ;
//   3. Heute, diese Woche, dieser Monat ;   4. les sept dimensions avec leur compte ;   5. les ordres donnés à Josan ;
//   6. l'ancienne Lage, entière, un clic plus loin (montée seulement quand on l'ouvre).
//  RENDU PUR : rien n'est lu ni écrit ici. Josan n'est pas en haut (ordre 556). « nicht gelesen », jamais un faux 0.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { grussFuer, vorname } from "../../../lib/assistent/lesart.js";
import { startDatum, startKw } from "../../../lib/smart/startseite.js";
import { HORIZONT } from "../../../lib/smart/lage.js";
import { Zn, ZnAbschnitt, ZnAndere, ZnGruppen, ZnKnopf, ZnListe, ZnUngelesen, ZnZeit } from "../../zwillingNeu/kern/Karten.jsx";
import { tonVon } from "../../zwillingNeu/kern/ton.js";
import { dimensionenVon, horizonteVon } from "../lageListe.js";
import "../lage-neu.css";

const THEMEN = 4, REIHEN = 5;
const HORIZONTE = [[HORIZONT.HEUTE, "Heute"], [HORIZONT.WOCHE, "Diese Woche"], [HORIZONT.MONAT, "Dieser Monat"]];
const AUFTRAG = { offen: ["Wartet auf dein Ja", "gelb"], erledigt: ["Erledigt", "gut"], verworfen: ["Verworfen", "ruhig"], gescheitert: ["Nicht ausgeführt", "rot"] };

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
        {HORIZONTE.map(([id, wort]) => <button key={id} type="button" role="tab" aria-selected={an === id} data-horizont={id} onClick={() => setAn(id)}>{tt(wort)}<b>{liste.gelesen ? h[id].length : "–"}</b></button>)}
      </div>
      {liste.gelesen ? <Reihen key={an} liste={h[an]} oeffnen={oeffnen} leer="Dafür ist nichts offen." /> : <p className="zn-satz">{tt("nicht gelesen")}</p>}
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
            <summary><b>{tt(d.wort)}</b><span>{d.zahl === null ? tt("nicht gelesen") : d.zahl}</span></summary>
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

/**
 * @param liste      `lageListe` (la liste commune, rangée) ; null = on lit encore
 * @param oeffnen    (ziel, eintrag) ouvre l'endroit exact
 * @param alt        () => l'ancienne Lage ; appelée seulement quand la personne l'ouvre
 * @param tag        le mot du matin ou du soir du profil, déjà rendu (S3) ; null = rien
 * @param messung    « Wie oft hilft Josan? », déjà rendu ; null = rien
 */
export default function LageNeu({ liste, jetzt, name = "", auftraege, lektionen, oeffnen, onAssistent = null, alt = null, tag = null, messung = null }) {
  const [mehr, setMehr] = useState(false), [themen, setThemen] = useState(false);
  const zeit = new Date(jetzt), vn = vorname(name), l = liste && Array.isArray(liste.eintraege) && Array.isArray(liste.vorn) ? liste : null, da = l && l.eintraege.length, nochNicht = !l || !l.gelesen;
  const rest = da ? l.eintraege.length - l.vorn.length : 0;
  return (
    <Zn data-anker="lage.neu" className="zn lgn">
      <header className="lgn-gruss"><h2>{tt(grussFuer(zeit))}{vn ? `, ${vn}` : ""}</h2><p>{startDatum(zeit)} · {startKw(zeit)}</p></header>
      <div className="lgn-raster">
        <div className="lgn-spalte">
          <ZnAbschnitt titel={tt("Was jetzt bei dir liegt")} neben={nochNicht ? null : `${l.eintraege.length} ${tt("offen")}`} data-anker="lage.liegt">
            {l && l.hinweis ? <p className="zn-hinweis">{tt(l.hinweis)}</p> : null}
            {nochNicht ? <p className="zn-hinweis" role="status">{tt("Wird gelesen …")}</p>
              : da ? <ZnListe eintraege={l.vorn} oeffnen={oeffnen} />
                : <p className="zn-hinweis" data-leer="">{tt(l.nichtGelesen.length ? "Soweit gelesen, liegt nichts bei dir." : "Bei dir liegt gerade nichts.")}</p>}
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
