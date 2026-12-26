// ============================================================
//  SMART v2 · LOT B · 07.10.2026 — L'ÉCRAN « LAGE » DE CHAQUE PROFIL.
//  (Concept version 2, §2.3 ; clause 384 réponses 1 et 2 ; clause 385.)
//
//  LE RENDU, ET RIEN D'AUTRE, de ce que `lib/smart/lage.js` a rangé : la
//  salutation et le poste de l'assistant (lesart.js, les mêmes que l'écran de
//  l'assistant), le Kompass (le composant qui existe, posé ici et plus sur
//  l'écran de métier), les quatre horizons, les sept dimensions avec leur
//  compte ou le mot de ce qui leur manque, et le livre des ordres de Josan.
//
//  UN GESTE SANS PORTE N'EST PAS RENDU ; AUCUN NOMBRE DANS UNE PHRASE ; UN
//  COMPTE ABSENT N'EST PAS ZÉRO. Les trois règles de la maison, encore.
//
//  r363.8 · 01.11.2026 — DIE STARTSEITE WIRD WARM (K1-BAU-START). Inhaber,
//  01.11. über Deploy : « L'accueil dans l'application doit être chaleureux.
//  Ça doit être une page très belle, très très rafraîchissante, qui donne
//  envie. Ça, c'est trop morose. » Oben steht jetzt die Begrüßung (Tageszeit,
//  Vorname, Datum) auf einer ruhigen warmen Fläche, darunter die Kacheln mit
//  dem, was der Kompass schon zählt (je Regel, ein Tipp führt dorthin, wo man
//  handelt), dann die drei dringendsten Aufgaben ; der volle Kompass mit
//  ALLEN Knöpfen (Öffnen, Vertagen …) liegt unverändert in « Alle Aufgaben »
//  zum Aufklappen. Nichts entfernt, keine neue Zahl erfunden : jede Zahl ist
//  eine Länge, die lageFuer schon geliefert hat. Josan steht nicht mehr am
//  Seitenanfang (Wortlaut 556) : sein Zeichen und sein Posten stehen bei
//  « Deine Aufträge an Josan ».
//
//  design/lage-real · 03.11.2026 — DIE STARTSEITE SAGT DEN TAG. Inhaber, 03.11. :
//  « des dashboards déconnectés de la réalité avec des chiffres qui ne veulent
//  rien dire dans le concret … on doit facilement se repérer ». Die drei
//  Kästen « Offen gesamt / Fällig bis heute / Fällig in 6 Tagen » und die
//  Kennzahl-Kacheln gehen. Oben steht jetzt, WO MAN IST (Datum, KW, Stand)
//  und WAS HEUTE IST (`heute` : Schichten, Leute, Baustellen aus dem
//  Wochenplan), daneben WAS JETZT ZU TUN IST (`erledigen` : dieselben Zahlen
//  wie die Abzeichen des Menüs, jede mit ihrem Verb und ihrer Tür). Die
//  Aufgaben des Kompass folgen, nach Regel gebündelt, ihr ganzer Kompass
//  zum Aufklappen. Vorschau, Dossiers, Dimensionen und Aufträge an Josan
//  stehen unverändert unter « Mehr » (nichts entfernt). Nicht gelesen ⇒ kein
//  Block, keine Zahl. Icons am Strich (StartIcon), keine Emojis.
// ============================================================
import { useContext, useInsertionEffect, useState } from "react"; import { zieleStilEinsetzen } from "../zieleStil.js";   // 12.11 : cibles ≥ 44 px en tactile (smart.ziele_44, AUS : rien)
import { startKacheln, startDatum, startStand, startKw } from "../../../lib/smart/startseite.js"; import { lesbarAn, ungelesenVon, ungelesenText, NICHT_GELESEN } from "../../../lib/lesbarErledigt1215.js";
import StartIcon from "./StartIcon.jsx";
import { werEntscheidet } from "../../../lib/nurSehen.js"; import { tt } from "../../../i18n.js"; import { anzeigeTag } from "../../../lib/dates.js";   // AUD-D19-G1-015 (04.11.2026)
import Kompass from "../../../components/Kompass.jsx"; import { kompassFaelle, kompassZahl } from "../../../lib/entscheidungZeilen.js"; import { aufgabenTitel, LageFremd, LageNeuDa, useGleicherBestand } from "../lageBestand1224.js"; import { spaeterFaelle, zeilenFaelle } from "../../../components/zeilenWorte.js"; import { zahlenUngewiss, nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js";
import { berufFuer, grussFuer, vorname } from "../../../lib/assistent/lesart.js";
import { HORIZONTE, HORIZONT, HORIZONT_WORT } from "../../../lib/smart/lage.js";
import { auftraegeLage } from "../../../lib/assistent/auftraege.js";
import AuftraegeListe from "../../assistent/components/AuftraegeListe.jsx";
import { handelnAn, wartendeEntwuerfe } from "../../assistent/handeln.js";   // G2 (12.11) : les brouillons « wartet auf Ja » sur la carte des tâches, derrière josan.handeln (AUS : rien)
import { JosanMarke, JosanSatz } from "./JosanBand.jsx";
// 07.10.2026 · lot I (fenêtre « Tâches manquantes ») — LA HERKUNFT : chaque
// compte de la Lage dit d'où il vient. Rien n'est recalculé : herkunftVon LIT
// ce que lageFuer a laissé (zahl, grund, règles lues et muettes).
import Herkunft from "./Herkunft.jsx"; import LageZiele from "./LageZiele.jsx"; import { warumErstesAn, erstesDerDimension, DIM_FILE } from "../warumErstes.js"; import { zustandStand } from "../../zwillingZustand/zustand.js";   // N4 13.12 · ligne 208   // Hotfix 02.11. : die Ziele der Abteilung auf dem Empfang
import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js"; import { reiterFuer } from "../../../lib/entscheidungen.js"; import { LUECKE_TEXT, leerSatz, zahlOderStrich } from "../../../lib/planUngelesen.js"; import { absageText } from "../absageHeute.js"; import { ersatzZuerst } from "../../../lib/smart/startTag.js"; import { herkunftVon } from "../../../lib/smart/herkunft.js";   // 03.11. : die Einladung zu den Benachrichtigungen
import { verteilungAn } from "../../zwillingRegler/stand.js";   // Z1 (13.12)
import StundenKette from "../../zwillingRegler/components/StundenKette.jsx"; import { stundenKetteAn } from "../../zwillingRegler/stundenKette.js"; import { berlinTag } from "../../../lib/dates.js";   // Z1 étape 3 (13.12)
import ProfilRegelkreis from "../../zwillingRegler/etape4/ProfilRegelkreis.jsx"; import { regelkreisAn, regelkreisRuhig } from "../../zwillingRegler/etape4/profilRegelkreis.js";   // Z1 étape 4 (13.12) ; correctif 13.12 : « ruhig » seulement si la boucle est vraie
import Vorausblick from "../../zwillingRegler/etape6/components/Vorausblick.jsx";   // Z1 étape 6 (13.12) : même clé
import AblaufKontrolle from "../../zwillingRegler/etape6/components/AblaufKontrolle.jsx";   // Z1 étape 6 (13.12) : clé zwilling:ablauf_kontrolle_1213 (AUS : rien rendu)
import LageKetten from "./LageKetten.jsx"; import { Gezaehlt } from "../../zwillingNeu/kern/zahlFertig.js"; import ErneuerungVorschlaege from "../../ketten/components/ErneuerungVorschlaege.jsx"; import { zwillingWocheAn } from "../../einsatzsteuerung/zwillingWocheSchalter.js";   // SMART CH7 / CH8 / CH9 (12.11.) : la vue « Ketten » (smart.kette_kompass), une échéance propose sa chaîne (smart.vorschau_kette), « Was wäre, wenn … » depuis la Herkunft (smart.zwilling_woche) — chacun AUS par défaut
// SMART CH11 · 12.11.2026 (PLAN-SMART-1112) : le matin (« Heute zuerst ») et le soir dans la Lage, interrupteur smart.morgen_abend (AUS = rien de neuf).
import { lageMorgenAbend, MORGEN_ABEND_TEXT } from "../morgenAbend.js"; import ProfilTag from "../profil/ProfilTag.jsx";   // S3-PROFILE (23.12) : josan:zwilling_eins_1223 (AUS : « Heute zuerst » d'hier)
import { auditProbeAn } from "../auditProbeMenue.js"; import { useRadarLage, radarLageLesen, radarRecht } from "../radarRepository.js"; import { r36An } from "../../zwillingRegler/r36/schalter.js"; import RadarKurzKarte from "../../zwillingRegler/r36/RadarKurzKarte.jsx";   /* Z1 raccordement 6 (13.12) : le Radar en carte courte, clé zwilling:raccord_36_1213 (AUS : la carte d'hier) */ import { readFromKarte } from "../../../data/backendFlag.js"; import { ansichtenVon } from "../../../lib/roles.js";   // AUDIT2-1113 A2-outils-06 (posé sur une ligne existante : fichier cité par numéro)
import { useRelaisLage, relaisLageLesen, josanRelaisAn } from "../relaisRepository.js"; import RelaisVoll from "./RelaisVoll.jsx";   // SMART CH4 (12.11) : le relais dans la Lage, derrière smart.staffelstab_lage (AUS : rien)
import { profilWort } from "../../../lib/assistent/staffelstab.js"; import WarumZahl from "./WarumZahl.jsx"; import { herkunftRadar } from "../../../lib/smart/herkunftZahlen.js";   // SMART CH6 (12.11) : le Radar vivant, derrière smart.radar_lage (AUS : rien)
import { enteteVueAn } from "../../gemeinsam/enteteModell.js";   // n°1058-c · ui:entete_alle_1123 : sous AN, plus de gros entête (lage.kopf) ; AUS : le même
// (06.11.2026, hotfix Proprietaire : PushEinladung et PushAufsHandy ne montent plus sur l'accueil Dispo)   // 06.11. rappels-push P3 : am PC den Push aufs Handy holen (QR)

// SMART CH9 · 12.11.2026 — « Was wäre, wenn … » : depuis le « Warum ? » d'un
// compte, le Zwilling du profil (le Wochenplan, « Diese Woche prüfen », ou la
// Machbarkeit des Projekte). AUS, ou sans écran du Zwilling : aucun geste.
function wasWaereWenn(lage, onGehZu) {
  if (!onGehZu || !zwillingWocheAn()) return null;
  const ziel = (((lage && lage.dimensionen) || []).find((x) => x && x.id === "zwilling") || {}).ziel || null;
  return ziel ? () => onGehZu({ view: ziel, anker: ziel === "plan" ? "zwilling.woche" : null }) : null;
}

function Dimension({ d, lage, onGehZu }) {
  const gemessen = d.zahl !== null && d.zahl !== undefined;
  return (
    <li className={"lage-dim" + (gemessen ? "" : " lage-dim-stumm")} data-anker="lage.dimension"
      data-dimension={d.id} data-gemessen={gemessen ? "ja" : "nein"}>
      <div className="lage-dim-kopf">
        <span className="lage-dim-ic" aria-hidden="true">{d.ic}</span>
        <b className="lage-dim-wort">{tt(d.wort)}</b>
        {gemessen
          ? <span className="sm-chip lage-dim-zahl" data-anker="lage.dimension.zahl">{d.zahl}</span>
          : <span className="lage-dim-nicht" data-anker="lage.dimension.stumm" title={d.grund ? tt(d.grund) : ""}>{tt("nicht gemessen")}</span>}
        <Herkunft herkunft={herkunftVon("lage-dimension", { dimension: d.id, lage })} titel={tt(d.wort)}
          onSimulation={wasWaereWenn(lage, onGehZu)} {...(warumErstesAn() && DIM_FILE.includes(d.id) ? { erstes: () => erstesDerDimension(d.id, (zustandStand() || {}).fakten) } : {})} />
      </div>
      <p className="lage-dim-satz">{tt(d.satz)}</p>
      {!gemessen && d.grund ? <p className="lage-dim-grund">{tt(d.grund)}</p> : null}
      {onGehZu && d.ziel
        ? <button type="button" className="jd-g" data-anker="lage.dimension.oeffnen"
          onClick={() => onGehZu({ view: d.ziel, anker: null })}>{tt("Öffnen")}</button>
        : null}
    </li>
  );
}

/** SMART CH6 (12.11) — « Radar : <score> %, <n> Lücken » d'après les probes
 *  rangées, ou « nicht gemessen ». `r` undefined (AUS, profil hors des six) :
 *  aucun rendu, la Lage reste celle d'hier. */
export function RadarKarte({ r, onGehZu }) {
  if (!r) return null;
  return (
    <section className="lage-radar sx-karte" data-anker="lage.radar" aria-label={tt("Compliance-Radar")}>
      <h3 className="lage-h">{tt("Compliance-Radar")}</h3>
      {!r.gelesen
        ? <p className="jd-leer" data-anker="lage.radar.stumm">{tt("Radar")}: {tt("nicht gemessen")}</p>
        : !r.gemessen
          ? <p className="jd-leer" data-anker="lage.radar.leer">{tt("Radar")}: {tt(leerSatz("noch keine Audit-Probe"))}</p>
          : <>
            <p data-anker="lage.radar.score">
              {tt("Radar")}: <b>{r.score} %</b>, <b>{r.luecken}</b> {tt(r.luecken === 1 ? "Lücke" : "Lücken")}
              <span> · {r.baustellen} {tt(r.baustellen === 1 ? "Baustelle geprüft" : "Baustellen geprüft")}</span><WarumZahl machen={() => herkunftRadar(r)} titel="Compliance-Radar" />
            </p>
            <ul className="jd-liste lage-radar-liste">
              {r.schwaechste.map((x) => (
                <li key={x.ziel_art + ":" + x.ziel_id} data-anker="lage.radar.ziel" data-ziel={x.ziel_id}>
                  <span>{x.bezeichnung || x.ziel_id}</span>{" "}<b>{x.score} %</b>{" · "}{x.luecken} {tt(x.luecken === 1 ? "Lücke" : "Lücken")}{(radarZiel(x) || {}).am ? <> · {tt("geprüft am")} {tagWort(radarZiel(x).am, tt)}</> : null}
                  {onGehZu ? <>{" "}<button type="button" className="jd-g" data-anker="lage.radar.oeffnen" onClick={() => onGehZu({ view: "projekte", anker: null, ...(radarZiel(x) ? { akteVon: radarZiel(x).akteVon } : {}) })}>{tt("Öffnen")}</button></> : null}
                </li>))}
            </ul>
          </>}
    </section>
  );
}

/** G2 (12.11.2026, RAPPORT m2-josan-suite) — les brouillons de Josan qui
 *  attendent un oui, sur la carte des tâches : une ligne chacun, depuis quand,
 *  et le chemin vers l'assistant où le oui se donne. Rien ne s'écrit ici. */
function EntwuerfeWartend({ liste, onGehZu = null }) {
  const geh = onGehZu ? () => onGehZu({ view: "assistent", anker: null }) : null;
  return (
    <ul className="sx-tun" data-anker="start.entwuerfe" aria-label={tt("Wartet auf dein Ja")}>
      {liste.map((e) => {
        const inhalt = (<>
          <span className="sx-tun-ic sx-ton-info"><i className="sx-dot" aria-hidden="true" /></span>
          <span className="sx-tun-text">
            <b className="sx-tun-verb">{tt("Wartet auf dein Ja")}</b>
            <span className="sx-tun-sub"><span>{e.titel}{e.seit ? ` · ${tt("seit")} ${anzeigeTag(c3oxUtc(e.seit)) /* M3 c3ox (29.11) : le JOUR DE BERLIN, anzeigeTag lit l'instant (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00) */}` : ""}</span></span>
          </span>
          {geh ? <StartIcon name="rechts" className="sx-chevron" groesse={18} /> : null}
        </>);
        return (
          <li key={e.id} className="sx-tun-li" data-anker="start.entwurf" data-entwurf={e.id}>
            {geh ? <button type="button" className="sx-tun-zeile" data-anker="start.entwurf.oeffnen" onClick={geh}>{inhalt}</button>
              : <div className="sx-tun-zeile">{inhalt}</div>}
          </li>);
      })}
    </ul>);
}

/** SMART CH4 (12.11) — le relais : « Wartet auf dich » (les questions
 *  adressées à mon profil, ouvertes) et « Deine Fragen » (mes questions,
 *  avec la réponse revenue). `r` undefined (AUS) : aucun rendu. La réponse
 *  s'écrit dans la cloche, la porte qui existe. */
export function RelaisKarte({ r }) {
  if (r === undefined) return null;
  return (
    <section className="lage-relais sx-karte" data-anker="lage.relais" aria-label={tt("Staffelstab")}>
      <h3 className="lage-h">{tt("Wartet auf dich")}</h3>
      {r === null ? <p className="jd-leer" data-anker="lage.relais.stumm">{tt("nicht gemessen")}</p>
        : <>
          {r.wartet.length
            ? <ul className="jd-liste lage-relais-liste">
              {r.wartet.map((x) => (
                <li key={x.id} data-anker="lage.relais.wartet" data-relais={x.id}>
                  <span>{tt("Frage von")} {tt(profilWort(x.von_profil))}:</span> <span>{x.frage}</span>
                  {" "}<span data-anker="lage.relais.antworten">{tt("Antworten in der Glocke")}</span>
                </li>))}
            </ul>
            : <p className="jd-leer" data-anker="lage.relais.leer">{tt(leerSatz("Keine Frage wartet auf dich."))}</p>}
          {r.meine.length ? <>
            <h3 className="lage-h">{tt("Deine Fragen")}</h3>
            <ul className="jd-liste lage-relais-liste">
              {r.meine.map((x) => (
                <li key={x.id} data-anker="lage.relais.meine" data-relais={x.id} data-stand={x.beantwortet_am ? "beantwortet" : "offen"}>
                  <span>{x.frage}</span>{" → "}<span>{tt(profilWort(x.an_profil))}</span>{": "}
                  {x.beantwortet_am ? <b data-anker="lage.relais.antwort">{x.antwort}</b> : <i>{tt("wartet auf Antwort")}</i>}
                </li>))}
            </ul>
          </> : null}
        </>}
    </section>
  );
}

const reiterZu = (view, regel) => { const r = view === "ln" && zwillingEinsAn() ? (regel === "rechnung_fehlt" ? "rechnung" : reiterFuer(regel)) : null; return r ? { unteransicht: r } : {}; };   /* S5 1223 (A2) : « LN fehlt » öffnet den Reiter « Fehlend » ; AUS : wie gestern */ const ZAHL_FMT = (n) => (typeof n === "number" ? n.toLocaleString("de-DE") : "");

/** Eine Zahl mit ihrem Wort, als Stat : Wert oben, Wort darunter. */
function Stat({ zahl, wort, anker }) {
  return (
    <div className="sx-stat" data-anker={anker}>
      <b className="sx-stat-n">{ZAHL_FMT(zahl)}</b>
      <span className="sx-stat-w">{tt(wort)}</span>
    </div>
  );
}

/** HEUTE IM EINSATZ — die Tatsache des Tages, aus dem Wochenplan. */
function Heute({ h, onPlan, onGehZu }) {
  const MAX = 6;
  const liste = h.baustellen.slice(0, MAX);
  return (
    <section className="sx-karte sx-heute" data-anker="start.heute" aria-labelledby="sx-heute-t">
      <div className="sx-karte-kopf">
        <h3 className="sx-h" id="sx-heute-t"><StartIcon name="helm" />{tt("Heute im Einsatz")}</h3>
        {onPlan ? <button type="button" className="sx-link" data-anker="start.heute.plan" onClick={onPlan}>
          {tt("Tagesplan öffnen")}<StartIcon name="pfeil" groesse={16} /></button> : null}
      </div>
      {!h.plan ? (
        heutePlanUngelesen(h) ? <PlanNichtGelesen /> : <p className="sx-leer" data-anker="start.heute.ohne-plan">{tt(nichtAllesGeladen(QUELLE.plan) ? "Der Wochenplan ist gerade nicht geladen." : "Für diese Woche ist noch kein Plan angelegt.")}</p>
      ) : !h.schichten && !h.baustellen.length ? (
        <p className="sx-leer" data-anker="start.heute.leer">{tt(leerSatz("Heute ist niemand eingeplant."))}</p>
      ) : (<>
        <div className="sx-stats" data-anker="start.heute.zahlen">
          <Stat zahl={h.leute} wort={h.leute === 1 ? "Person" : "Leute"} anker="start.heute.leute" />
          <Stat zahl={orteZahl(h.baustellen)} wort={orteZahl(h.baustellen) === 1 ? "Baustelle" : "Baustellen"} anker="start.heute.baustellen" />
          <Stat zahl={h.schichten} wort={h.schichten === 1 ? "Schicht" : "Schichten"} anker="start.heute.schichten" />
          {h.beginn ? <div className="sx-stat sx-stat-zeit" data-anker="start.heute.beginn">
            <b className="sx-stat-n">{h.beginn}</b><span className="sx-stat-w">{tt("erster Beginn")}</span></div> : null}
        </div>
        <ul className="sx-zeilen" aria-label={tt("Baustellen heute")}>
          {liste.map((b) => {
            const inhalt = (<>
              <span className="sx-zeit">{b.von ? <>{b.von}<span className="sx-zeit-bis">{b.bis ? `–${b.bis}` : ""}</span></> : b.ohneUhrzeit ? <span className="sx-ohne-uhrzeit">{tt("ohne Uhrzeit")}</span> : "—"}</span>
              <span className="sx-ort"><b>{b.name}</b>{b.kunde ? <span className="sx-ort-k">{b.kunde}</span> : null}{b.nacht ? <span className="sx-ort-k" data-anker="start.heute.nacht">{tt("Nachtschicht seit gestern")}</span> : null}</span>
              <span className="sx-wer"><StartIcon name="leute" groesse={16} /><span>{b.leute}</span></span>
              {b.absagen ? <span className="sx-pille sx-pille-gelb" data-anker="start.heute.absage" title={tt("Als Nachricht gemeldet, im Wochenplan steht die Person noch")}><i aria-hidden="true" />{tt(absageText(b.absagen))}{b.fehlt ? ` · ${b.fehlt} ${tt(b.fehlt === 1 ? "Person fehlt" : "Personen fehlen")}` : ""}{b.unbestaetigt ? ` · ${b.unbestaetigt} ${tt("unbestätigt")}` : ""}</span> : b.fehlt ? <span className="sx-pille sx-pille-gelb" data-anker="start.heute.fehlt" title={tt("Abwesend gemeldet, noch kein Ersatz im Plan")}><i aria-hidden="true" />{b.fehlt} {tt(b.fehlt === 1 ? "Person fehlt" : "Personen fehlen")}{b.unbestaetigt ? <span data-anker="start.heute.unbestaetigt"> · {b.unbestaetigt} {tt("unbestätigt")}</span> : null}</span> : b.unbestaetigt
                ? <span className="sx-pille sx-pille-gelb" data-anker="start.heute.unbestaetigt"><i aria-hidden="true" />{b.unbestaetigt} {tt("unbestätigt")}</span>
                : <span className="sx-pille sx-pille-ok"><StartIcon name="haken" groesse={14} />{tt("bestätigt")}</span>}
            </>);
            return (
              <li key={b.id} className="sx-zeile-li" data-anker="start.heute.baustelle">
                {onPlan ? <button type="button" className="sx-zeile" onClick={() => { const z = baustelleZiel(h, b); return z ? onGehZu(z) : onPlan(); }} title={b.namen.join(", ")}>{inhalt}</button>
                  : <div className="sx-zeile" title={b.namen.join(", ")}>{inhalt}</div>}
              </li>);
          })}
        </ul>
        {h.baustellen.length > MAX
          ? <p className="sx-mehr-zeile">+{h.baustellen.length - MAX} {tt(h.baustellen.length - MAX === 1 ? "weiterer Einsatz" : "weitere Einsätze")}</p> : null}
      </>)}
    </section>
  );
}

/** JETZT ERLEDIGEN — je Tür eine Zeile : Verb, Zahl, Tür. */
function Erledigen({ zeilen, onGehZu, ruhig = null }) {
  const offen = (ruhig === null ? zeilen.filter((z) => !z.fertig).length : ruhig ? 0 : 1) + ungelesenVon(zeilen).length;   // Z1 (13.12) : clé zwilling:katalog_verteilung_1213 — « Alles erledigt » seulement si TOUT est vrai (AUS : ruhig null, hier)
  return (
    <section className="sx-karte sx-erledigen" data-anker="start.erledigen" aria-labelledby="sx-erl-t">
      <div className="sx-karte-kopf">
        <h3 className="sx-h" id="sx-erl-t"><StartIcon name="blitz" />{tt("Jetzt erledigen")}</h3>
        {offen === 0 ? <span className="sx-pille sx-pille-ok"><StartIcon name="haken" groesse={14} />{tt("Alles erledigt")}</span> : ungelesenVon(zeilen).length ? <span className="sx-pille" data-anker="start.erledigen.ungelesen" title={tt(ungelesenText(ungelesenVon(zeilen)))}>{tt(NICHT_GELESEN)}</span> : null}
      </div>
      <ul className="sx-tun">
        {zeilen.map((z) => {
          const inhalt = (<>
            <span className={"sx-tun-ic sx-ton-" + z.schwere}><StartIcon name={z.fertig ? "kreishaken" : z.ic} /></span>
            <span className="sx-tun-text">
              <b className="sx-tun-verb">{tt(z.verb)}</b>
              {z.teile.length || z.woche ? <span className="sx-tun-sub">
                {z.teile.map(([n, w], i) => <span key={i}><b>{n}</b> {tt(w)}</span>)}
                {z.woche ? <span>{z.woche}</span> : null}
              </span> : null}
              {z.meter ? (
                <span className="sx-meter" data-anker="start.erledigen.meter" role="img"
                  aria-label={`${z.meter.wert} / ${z.meter.von} ${tt(z.meter.wort)}`}>
                  <span className="sx-meter-bahn"><span className="sx-meter-fuell" style={{ inlineSize: `${Math.round((z.meter.wert / z.meter.von) * 100)}%` }} /></span>
                  <span className="sx-meter-w"><b>{z.meter.wert}</b>/{z.meter.von} {tt(z.meter.wort)}</span>
                </span>) : null}
            </span>
            {z.fertig ? null : <b className="sx-tun-n">{ZAHL_FMT(z.zahl)}</b>}
            <StartIcon name="rechts" className="sx-chevron" groesse={18} />
          </>);
          return (
            <li key={z.id} className={"sx-tun-li" + (z.fertig ? " sx-tun-fertig" : "")} data-anker="start.erledigen.zeile" data-id={z.id}>
              {onGehZu ? <button type="button" className="sx-tun-zeile" onClick={() => onGehZu({ view: z.view, anker: z.id === "ersatz" && zwillingEinsAn() ? ERSATZ_STELLE : null, ...reiterZu(z.view, "ln_fehlt") })}>{inhalt}</button>
                : <div className="sx-tun-zeile">{inhalt}</div>}
            </li>);
        })}
      </ul>
    </section>
  );
}

/** SMART CH11 — HEUTE ZUERST (le matin) et, le soir, ce qui est fait et ce qui reste. */
function MorgenAbend({ ma, onGehZu, warnungen = [], offen = null }) {
  const m = ma ? ma.morgen : { gelesen: true, zuerst: null };
  const z = m.zuerst;
  const a = z ? z.aufgabe : null;
  const geh = onGehZu && a && a.aktion && a.aktion.view ? () => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null, ...reiterZu(a.aktion.view, a.regel), fall: a }) : null;
  const namen = a ? [a.baustelle, sacheVon(a), a.tag ? anzeigeTag(a.tag) : "", a.person].map((x) => (x == null ? "" : String(x).trim())).filter(Boolean).join(" · ") : "";
  const inhalt = a ? (<>
    <span className={"sx-tun-ic sx-ton-" + (SCHWERE_TON[a.schwere] || "info")}><i className="sx-dot" aria-hidden="true" /></span>
    <span className="sx-tun-text">
      <b className="sx-tun-verb">{tt(a.text)}</b>
      {z.wort || namen || z.zahl > 1 ? <span className="sx-tun-sub">{z.wort ? <span>{tt(z.wort)}</span> : null}{!z.wort && z.zahl > 1 ? <span>{`${tt("Zuerst von")} ${offen || z.zahl} ${tt("Fällen")}`}</span> : null}{namen ? <span>{namen}</span> : null}</span> : null}
    </span>
    {z.wort ? <b className="sx-tun-n">{z.zahl}</b> : null}
    <StartIcon name="rechts" className="sx-chevron" groesse={18} />
  </>) : null;
  return (
    <section className="sx-karte sx-zuerst" data-anker="lage.heute-zuerst" aria-labelledby="sx-zuerst-t">
      <div className="sx-karte-kopf">
        <h3 className="sx-h" id="sx-zuerst-t"><StartIcon name="sonne" />{tt(MORGEN_ABEND_TEXT.ZUERST)}</h3>
      </div>
      {!m.gelesen && !warnungen.length ? <p className="sx-leer" data-anker="lage.heute-zuerst.nicht-gelesen">{tt(m.laedt ? MORGEN_ABEND_TEXT.LAEDT : MORGEN_ABEND_TEXT.NICHT_GELESEN)}</p>
        : !a && !warnungen.length && zahlenUngewiss() ? <p className="sx-leer" data-anker="lage.heute-zuerst.luecke">{tt(LUECKE_TEXT)}</p> : !a && !warnungen.length ? <p className="sx-leer sx-leer-gut" data-anker="lage.heute-zuerst.nichts"><StartIcon name="kreishaken" />{tt(leerSatz(MORGEN_ABEND_TEXT.NICHTS))}</p>
          : <ul className="sx-tun">{a ? <li className="sx-tun-li" data-anker="lage.heute-zuerst.zeile" data-regel={a.regel}>
            {geh ? <button type="button" className="sx-tun-zeile" data-anker="lage.heute-zuerst.oeffnen" onClick={geh}>{inhalt}</button>
              : <div className="sx-tun-zeile">{inhalt}</div>}
          </li> : null}
            {warnungen.map((w) => <WarnZeile key={w.art} w={w} onGehZu={onGehZu} />)}
          </ul>}
      {ma && ma.abend ? (
        <div data-anker="lage.abend">
          <h4 className="sx-h">{tt(MORGEN_ABEND_TEXT.ABEND)}</h4>
          <ul className="sx-zeilen">
            {ma.abend.saetze.map((s) => (
              <li key={s.id} className="sx-zeile-li" data-anker="lage.abend.satz" data-id={s.id}>
                <span>{tt(leerSatz(s.text))}</span>{typeof s.zahl === "number" ? <> <b>{zahlOderStrich(s.zahl)}</b></> : null}
              </li>))}
          </ul>
        </div>) : null}
    </section>
  );
}

/** HOTFIX 13.11.2026 (propriétaire) : Josan warnt vor, UNE ligne par nature dans « Heute zuerst », au dessin des
 *  autres lignes (pastille rouge, phrase, deux noms puis « +N », compte, chevron). Le détail reste derrière « Öffnen ». */
function WarnZeile({ w, onGehZu }) {
  const geh = onGehZu && w.ziel && w.ziel.view ? () => onGehZu({ view: w.ziel.view, anker: null }) : null;
  const namen = w.namen.map((n) => tt(n)).join(", ") + (w.mehr > 0 ? ` +${w.mehr}` : "");
  const inhalt = (<>
    <span className="sx-tun-ic sx-ton-rot"><i className="sx-dot" aria-hidden="true" /></span>
    <span className="sx-tun-text">
      <b className="sx-tun-verb">{tt(w.text)}</b>
      {namen ? <span className="sx-tun-sub"><span>{namen}</span></span> : null}
    </span>
    <b className="sx-tun-n">{w.anzahl}</b>
    <StartIcon name="rechts" className="sx-chevron" groesse={18} />
  </>);
  return (
    <li className="sx-tun-li" data-anker="lage.heute-zuerst.warnung" data-art={w.art}>
      {geh ? <button type="button" className="sx-tun-zeile" data-anker="lage.josan-vorwarnung.oeffnen" onClick={geh}>{inhalt}</button>
        : <div className="sx-tun-zeile">{inhalt}</div>}
    </li>
  );
}

const SCHWERE_TON = { rot: "rot", hoch: "rot", kritisch: "rot", orange: "gelb", gelb: "gelb", mittel: "gelb", warn: "gelb" };

/**
 * @param {object}   p
 * @param {object}   p.lage        ce que `lageFuer` a rendu
 * @param {string}   p.drole       le profil
 * @param {string}   [p.name]      le nom de la personne (pour la salutation)
 * @param {Date|string} [p.jetzt]
 * @param {Function} [p.onGehZu]   ({view, anker}) => void
 * @param {Function} [p.onSpaeter] (satz) => void
 * @param {Function} [p.onVertagen] (aufgabe) => void — pour le Kompass
 * @param {Function} [p.onAuftragAnnehmen] / [p.onAuftragVerwerfen]
 * @param {Function} [p.onDossier]  (satz) => void — la page du dossier (lot F)
 * @param {object}   [p.bilanz]     Wortlaut 455 lot C : « Was hat Josan verhindert ? »,
 *                                  rendu par l'hôte pour les profils qui le lisent
 * @param {object}   [p.dossiers]   Wortlaut 454 : ce que `dossierListe` rend (ses `zahlen`)
 * @param {Function} [p.onDossiers] (stapel) => void — la liste des dossiers
 * @param {object}   [p.heute]      design/lage-real : `dispoHeute` (null = Plan nicht gelesen)
 * @param {Array}    [p.erledigen]  design/lage-real : `dispoErledigen` (null = nichts gelesen)
 */
export default function Lage(p) { useLageSteht(!!(p.lage && p.lage.kompass && p.lage.kompass.gelesen) && !(leitstandAn() && (p.drole === "chefin" || p.drole === "master"))); const k = p.lage && p.lage.kompass, fremd = useContext(LageFremd), neuDa = useContext(LageNeuDa), wieOben = useGleicherBestand(kompassFaelle(k) ? { zeilen: kompassZahl(k), faelle: kompassFaelle(k) } : null); return <LageSchirm {...p} wieOben={wieOben} fremd={fremd} neuDa={neuDa} />; } function LageSchirm({ wieOben = null, fremd = false, neuDa = false,
  lage, drole, name = "", jetzt = undefined,
  onGehZu = null, onSpaeter = null, onVertagen = null,
  onAuftragAnnehmen = null, onAuftragVerwerfen = null, onDossier = null, bilanz = null,
  dossiers = null, onDossiers = null, heute = null, erledigen = null, ersatz = null,
  radarLaden = radarLageLesen, relaisLaden = relaisLageLesen, warnungen = null,
  ohneTag = false, teil = null, vorausblick = null,   // Z1 étape 6 (13.12) : les sources de l'hôte pour le Vorausblick (clé zwilling:ablauf_kontrolle_1213 ; absent : rien)
}) {
  const radar = useRadarLage(teil === "oben" ? null : drole, { laden: radarLaden });
  const relais = useRelaisLage({ laden: relaisLaden, karte: teil === "oben" ? {} : null });
  useInsertionEffect(() => { zieleStilEinsetzen(); }, []);   // 12.11 : posée une fois, avant la mise en page (smart.ziele_44)
  const [horizont, setHorizont] = useState(HORIZONT.HEUTE); useVorschauTueren(onSpaeter, onDossier);
  const [alleAuf, setAlleAuf] = useState(false);
  const l = useLageEhrlich(lage);
  if (!l) return null;
  const vn = vorname(name);
  const saetze = l.horizonte[horizont] || [];
  const zeit = jetzt ? new Date(jetzt) : new Date(); onGehZu = fallTuer(onGehZu, drole, berlinTag(zeit), () => (l.kompass && l.kompass.aufgaben) || []);   // A1 24.12 : une ligne qui nomme un cas ouvre CE cas (semaine, Kasten, personne)
  const k = l.kompass || null;
  // Die Aufgaben des Kompass, nach Regel gebündelt : « 3 × Einweisung fehlt ».
  const gruppen = startKacheln(k, 5);
  const offen = wieOben ? wieOben.faelle : kompassFaelle(k);   // S5 (24.12) : des cas, comme la pastille ; le nombre de lignes est écrit à côté
  const geh = onGehZu ? (a) => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null, ...reiterZu(a.aktion.view, a.regel), fall: a }) : null;
  const zeilen = Array.isArray(erledigen) ? ersatzZuerst(erledigenEhrlich(erledigen), ersatz) : [];
  const kw = startKw(zeit);
  const planTuer = onGehZu ? () => onGehZu({ view: "plan", anker: null }) : null;
  const nachts = zeit.getHours() < 5 || zeit.getHours() >= 18;
  // Z1 · étape 1 (clé zwilling:katalog_verteilung_1213) : une seule vérité — les portes du plan ET la file du Kompass ;
  //  « Alles im grünen Bereich » / « Alles erledigt » seulement quand la file est lue, vide, et qu'aucune source ne se tait.
  //  AUS : la ligne d'hier (les portes du plan seules).
  const wahr = verteilungAn();
  const nPlan = zeilen.filter((z) => !z.fertig).length;
  const nOffen = wahr ? nPlan + (offen || 0) : nPlan;
  const ruhig = wahr ? nOffen === 0 && !!(k && k.gelesen) && !(Array.isArray(k.stumm) && k.stumm.length) && (!regelkreisAn() || regelkreisRuhig(drole, k, l.regelkreisLesen || null)) : null;
  const zuTun = nOffen > 0;
  const entwuerfe = handelnAn() && l.auftraege && l.auftraege.gelesen ? wartendeEntwuerfe(l.auftraege.liste) : null;   // G2
  const ma = lageMorgenAbend(drole, l, { jetzt: jetzt ? String(jetzt) : zeit.toISOString() });   // SMART CH11 : null quand smart.morgen_abend est AUS
  const mitLeitstand = drole === "chefin" || drole === "master", raster = (heute || zeilen.length) ? <div className={"sx-raster" + (heute && zeilen.length ? "" : " sx-raster-eins")}>{heute ? <Heute h={heute} onPlan={planTuer} onGehZu={onGehZu} /> : null}{zeilen.length ? <Erledigen zeilen={zeilen} onGehZu={onGehZu} {...(wahr ? { ruhig } : {})} /> : null}</div> : null;
  // Chef, 23.12., 19:40 (josan:zwilling_eins_1223) — `teil` null : l'écran d'hier, entier ; « oben » : la Kette der Stunde et ses tuiles, ou les tuiles du jour ; « rest » : tout le reste, dans « Mehr zur Lage »
  if (teil === "oben") return <section className="lage start-seite sx" data-anker="lage.schirm">{mitLeitstand && leitstandAn() ? <Leitstand teil="oben" faelle={k && k.gelesen ? k.aufgaben : null} heute={berlinTag(zeit)} darf drole={drole} onGehZu={onGehZu} /> : mitLeitstand && stundenKetteAn() ? <StundenKette faelle={k && k.gelesen ? k.aufgaben : null} heute={berlinTag(zeit)} darf onGehZu={onGehZu} /> : raster}</section>;
  const obenSchon = teil === "rest" && !(mitLeitstand && (leitstandAn() || stundenKetteAn()));
  return (
    <section className="lage start-seite sx" data-anker={teil ? "lage.rest" : "lage.schirm"}>
      {teil ? null : enteteVueAn("lage") ? <EntlastenGruss name={vn} jetzt={zeit} /> : <><header className="lage-kopf sx-kopf" data-anker="lage.kopf">
        <div className="sx-kopf-text">
          <p className="sx-wo" data-anker="start.datum">
            <StartIcon name={nachts ? "mond" : "sonne"} groesse={16} />
            <span>{startDatum(zeit)}</span>
            {kw ? <><span className="sx-punkt" aria-hidden="true" /><b className="sx-kw" data-anker="start.kw">{kw}</b></> : null}
          </p>
          <h2 className="lage-gruss sx-gruss" data-anker="start.gruss">{tt(grussFuer(zeit))}{vn ? `, ${vn}` : ""}</h2>
          {heute && heute.plan && heute.schichten ? (
            <p className="sx-satz" data-anker="start.satz">
              {tt(heute.leute === 1 ? "Heute arbeitet" : "Heute arbeiten")} <b>{heute.leute}</b> {tt(heute.leute === 1 ? "Person" : "Leute")} {tt("auf")} <b>{orteZahl(heute.baustellen)}</b> {tt(orteZahl(heute.baustellen) === 1 ? "Baustelle" : "Baustellen")}.
              {" "}<Gezaehlt>{zuTun ? <><b>{nOffen}</b> {tt(nOffen === 1 ? "Punkt wartet auf dich." : "Punkte warten auf dich.")}</> : ruhig === false || (lesbarAn() && (ungelesenVon(zeilen).length || !(k && k.gelesen))) ? tt("Noch nicht alles gemessen.") : tt("Alles im grünen Bereich.")}</Gezaehlt>
            </p>
          ) : <p className="sx-satz">{tt("Hier siehst du, was heute ist und was jetzt zu tun ist.")}</p>}
        </div>
        <p className="sx-stand" data-anker="start.stand"><span className="sx-live" aria-hidden="true" />{tt("Aktualisiert")} {startStand(zeit)}</p>
      </header></>}{l.profilWelt && !ohneTag ? <ProfilTag drole={drole} lage={l} plan={vorausblick} radar={radar} jetzt={zeit} onGehZu={onGehZu} /> : null}
      {/* 24.12 : « Heute im Einsatz » et « Jetzt erledigen » : plus bas, à leur place du 22.12. */}
      {teil ? heuteBueroDazu(drole, mitLeitstand && leitstandAn() ? <Leitstand teil="rest" faelle={k && k.gelesen ? k.aufgaben : null} heute={berlinTag(zeit)} darf drole={drole} onGehZu={onGehZu} /> : null, zeilen) : heuteBueroDazu(drole, (drole === "chefin" || drole === "master") && leitstandAn() ? <Leitstand faelle={k && k.gelesen ? k.aufgaben : null} heute={berlinTag(zeit)} darf drole={drole} onGehZu={onGehZu} /> : stundenKetteAn() && (drole === "chefin" || drole === "master") ? <StundenKette faelle={k && k.gelesen ? k.aufgaben : null} heute={berlinTag(zeit)} darf onGehZu={onGehZu} /> : null, zeilen)}{/* Z1 étape 3 (13.12) : clé zwilling:stundenkette_1213 — la chaîne de l'heure en tête du Leitstand (AUS : rien) ; zwilling:leitstand_voll_1213 AN : le Leitstand complet à sa place */}
      {/* 06.11.2026, hotfix Proprietaire : pas de rappel des notifications sur l'accueil de la Dispo (ni invitation, ni QR « aufs Handy ») */}
      {null}
      <NachZahlen an={drole === "chefin" || drole === "master"}><EntlastenGruppe><EntlastenFalte id="lage.regelkreis" titel={tt("Mein Regelkreis")}>{leitstandAn() ? <ProfilZieleVoll drole={drole} kompass={k} onGehZu={onGehZu} heute={berlinTag(zeit)} regelkreisLesen={l.regelkreisLesen || null} /> : regelkreisAn() ? <ProfilRegelkreis drole={drole} kompass={k} lesen={l.regelkreisLesen || null} onGehZu={onGehZu} /> : null}</EntlastenFalte>{/* Z1 étape 4 (13.12) : zwilling:profil_regelkreis_1213 — AUS : rien ; zwilling:leitstand_voll_1213 AN : les objectifs du ch. 11 complets */}
      <EntlastenFalte id="lage.mein-zwilling" titel={tt("Mein Zwilling")}>{raccord7An() ? <ZwillingAccueil drole={drole} kompass={k} onGehZu={onGehZu} /> : null}</EntlastenFalte></EntlastenGruppe></NachZahlen>{/* Z1 raccordement 7 (13.12) : zwilling:raccord_7_1213 — Lage et Mein Zwilling, un seul accueil — AUS : rien */}
      {(ma && (teil || !l.profilWelt)) || (Array.isArray(warnungen) && warnungen.length) ? <MorgenAbend offen={offen} ma={l.profilWelt && !teil ? null : ma} onGehZu={onGehZu} warnungen={Array.isArray(warnungen) ? warnungen : []} /> : null}

      {obenSchon ? null : raster}

      <section className="start-aufgaben sx-karte sx-aufgaben" data-anker="start.aufgaben" aria-labelledby="sx-auf-t">
        <div className="sx-karte-kopf">
          <h3 className="sx-h start-aufgaben-kopf" id="sx-auf-t"><StartIcon name="liste" />{tt(aufgabenTitel(fremd))}</h3>
          {offen !== null ? <span className="sx-zaehler" data-anker="start.aufgaben.zahl"><Gezaehlt>{offen ? zeilenFaelle(wieOben ? wieOben.zeilen : kompassZahl(k), offen) : zahlOderStrich(offen)}{spaeterFaelle(k && k.vertagt)}</Gezaehlt></span> : null}
        </div>
        {offen === null ? <p className="sx-leer" data-anker="lage.nicht-gelesen">{tt(k && k.laedt ? MORGEN_ABEND_TEXT.LAEDT : "Die Warteschlange wurde nicht gelesen.")}</p>
          : gruppen.length ? (
            <ul className="sx-tun sx-gruppen" data-anker="start.kacheln" aria-label={tt("Nach Art")}>
              {gruppen.map((g) => {
                const ton = SCHWERE_TON[g.schwere] || "info";
                const e = g.erste;
                // AUD-D19-G1-015 (04.11.2026) : le jour en TT.MM.JJJJ, plus « 2026-11-03 ».
                const namen = [...new Set([e.baustelle, sacheVon(e), e.tag ? anzeigeTag(e.tag) : "", e.person].map((x) => (x == null ? "" : String(x).trim())).filter(Boolean))].join(" · ");
                const inhalt = (<>
                  <span className={"sx-tun-ic sx-ton-" + ton}><i className="sx-dot" aria-hidden="true" /></span>
                  <span className="sx-tun-text">
                    <b className="sx-tun-verb">{tt(g.text)}</b>
                    {namen ? <span className="sx-tun-sub"><span>{namen}{g.zahl > 1 ? ` ${tt("und")} ${g.zahl - 1} ${tt(g.zahl === 2 ? "weiterer Fall" : "weitere Fälle")}` : ""}</span></span> : null}{e.nurSehen ? <span className="sx-tun-sub"><span>{werEntscheidet(e, tt).slice(3)}</span></span> : null}
                  </span>
                  <b className="sx-tun-n start-kachel-n">{g.zahl}</b>
                  <StartIcon name="rechts" className="sx-chevron" groesse={18} />
                </>);
                return (
                  <li key={g.regel} className="sx-tun-li" data-anker="start.kachel" data-regel={g.regel}>
                    {geh ? <button type="button" className="sx-tun-zeile" data-anker="start.dringend.oeffnen" onClick={() => geh(e)}>{inhalt}</button>
                      : <div className="sx-tun-zeile">{inhalt}</div>}
                  </li>);
              })}
            </ul>
          ) : zahlenUngewiss() ? <p className="sx-leer" data-anker="start.aufgaben.luecke">{tt(LUECKE_TEXT)}</p> : <p className="sx-leer sx-leer-gut"><StartIcon name="kreishaken" />{tt(leerSatz("Keine offenen Aufgaben."))}</p>}
        {entwuerfe && entwuerfe.length ? <EntwuerfeWartend liste={entwuerfe} onGehZu={lageSichtErlaubt(drole, "assistent") ? onGehZu : null} /> : null}
        {/* AUD-D19-G1-014 (04.11.2026) : une règle dont la source s'est tue ne
            disparaît pas de l'accueil — elle se NOMME « nicht gemessen », hors
            du Kompass replié (où elle était seule à se dire). */}
        {k && k.gelesen && Array.isArray(k.stumm) && k.stumm.length ? (
          <p className="sx-leer sm-stumm" data-anker="start.aufgaben.stumm">
            <span className="sm-stumm-t">{tt("Nicht gemessen")}</span>{" "}
            {[...new Set(k.stumm.map((a) => tt(a.text)))].join(" · ")}
          </p>) : null}
        {/* LE KOMPASS ENTIER, INCHANGÉ, REPLIÉ : toutes ses tâches et tous ses
            gestes (Öffnen, Vertagen, Mit Grund ablehnen) restent dans le DOM. */}
        <details className="start-alle sx-alle" data-anker="start.alle" open={alleAuf}
          onToggle={(e) => setAlleAuf(!!(e && e.currentTarget && e.currentTarget.open))}>
          <summary className="start-alle-knopf sx-alle-knopf" data-anker="start.alle.oeffnen">
            <span>{tt(alleAuf ? "Aufgaben einklappen" : "Alle Aufgaben")}</span>
            {offen !== null ? <Gezaehlt kurz><span className="sm-chip">{zahlOderStrich(offen)}</span></Gezaehlt> : null}
          </summary>
          <div data-anker="lage.kompass">
            <Kompass kompass={l.kompass} titel="Kompass" onGehZu={onGehZu ? (v, a, anker) => onGehZu({ view: v, anker: (zwillingEinsAn() ? anker : a) || null, ...reiterZu(v, a && a.regel), fall: a }) : null}
              onVertagen={onVertagen} />
          </div>
        </details>
      </section>

      <NachZahlen an={drole === "chefin" || drole === "master"}><EntlastenGruppe><EntlastenFalte id="lage.ablauf-kontrolle" titel={tt("Ablauf-Kontrolle")}><AblaufKontrolle /></EntlastenFalte>{/* Z1 étape 6 : zwilling:ablauf_kontrolle_1213 — AUS : null */}
      <EntlastenFalte id="lage.vorausblick" titel={tt("Die nächsten 4 Wochen")}><Vorausblick quellen={vorausblick} /></EntlastenFalte>{/* Z1 étape 6 : Vorausblick, même clé — AUS ou sans sources : null */}

      <EntlastenFalte id="lage.ketten" titel={tt("Ketten")}>{l.ketten ? <LageKetten ketten={l.ketten} onGehZu={onGehZu}
        ziel={((l.dimensionen || []).find((d) => d.id === "kette") || {}).ziel || null} oeffner={kettenOeffner(drole)} drole={drole} name={name} /> : null}</EntlastenFalte>
      <EntlastenFalte id="lage.fristketten" titel={tt("Fristen, die eine Kette brauchen")}>{"fristKetten" in l ? <ErneuerungVorschlaege vorschlaege={l.fristKetten} drole={drole} von={name || null} /> : null}</EntlastenFalte>

      <EntlastenFalte id="lage.ziele" titel={tt("Ziele")}><LageZiele drole={drole} onGehZu={onGehZu} /></EntlastenFalte>

      <EntlastenFalte id="lage.relais" titel={tt("Wartet auf dich")}>{josanRelaisAn() ? <RelaisVoll r={relais} onGehZu={onGehZu} /> : <RelaisKarte r={relais} />}</EntlastenFalte>

      <EntlastenFalte id="lage.radar" titel={tt("Compliance-Radar")}>{r36An() ? <RadarKurzKarte r={radar} recht={radarRecht(drole)} onGehZu={radarOeffnenErlaubt(drole) ? onGehZu : null} /> : <RadarKarte r={radar} onGehZu={radarOeffnenErlaubt(drole) ? onGehZu : null} />}{radar && auditProbeAn(drole) && onGehZu ? <button type="button" className="jd-g" data-anker="lage.radar.alle" onClick={() => onGehZu({ view: "auditprobe", anker: null })}>{tt("Alle Audit-Proben")}</button> : null}</EntlastenFalte></EntlastenGruppe></NachZahlen>

      {/* MEHR : Vorschau, Dossiers, Dimensionen, Bilanz und Aufträge an Josan —
          unverändert, nur nicht mehr die erste Wand der Seite. */}
      <NachZahlen an={drole === "chefin" || drole === "master"}><details className="sx-mehr" data-anker="start.mehr">
        <summary className="sx-mehr-knopf"><span className="sx-mehr-t">{tt("Mehr")}</span><span className="sx-mehr-wer">{tt("Vorschau, Dossiers, Wily")}</span><StartIcon name="rechts" className="sx-chevron" groesse={18} /></summary>
        <div className="sx-mehr-inhalt">
      <section className="lage-horizonte" data-anker="lage.horizonte" aria-label={tt("Vorschau")}>
        <div className="lage-tabs" role="tablist">
          {HORIZONTE.map((h) => (
            <button key={h} type="button" role="tab" aria-selected={horizont === h}
              className={"lage-tab" + (horizont === h ? " lage-tab-an" : "")}
              data-anker="lage.horizont" data-horizont={h}
              onClick={() => setHorizont(h)}>
              <span>{tt(HORIZONT_WORT[h])}</span>
              {l.gelesen ? <span className="sm-chip">{l.horizontZahlen[h]}</span> : null}
            </button>
          ))}
        </div>
        {!l.gelesen
          ? <p className="jd-leer">{tt("Die Warteschlange wurde nicht gelesen.")}</p>
          : saetze.length
            ? <ul className="jd-liste lage-liste">
              {saetze.map((s) => <JosanSatz key={s.id} s={s} onGehZu={onGehZu} onSpaeter={onSpaeter} onDossier={onDossier} />)}
            </ul>
            : <p className="jd-leer" data-anker="lage.horizont.leer">{tt(l.unvollstaendig ? LUECKE_TEXT : "Für diesen Horizont steht nichts an.")}</p>}
      </section>

      {/* Wortlaut 454 — LES DOSSIERS DE LA PERSONNE : trois piles, un geste
          chacune. Le registre non lu se dit, il ne compte pas zéro. */}
      {typeof onDossiers === "function" && (
        <section className="lage-dossiers" data-anker="lage.dossiers" aria-label={tt("Deine Dossiers")}>
          <h3 className="lage-h">{tt("Deine Dossiers")}</h3>
          {dossiers && dossiers.gelesen ? (
            <div className="lage-dossiers-reihe">
              {[["offen", "Offen"], ["aufgeschoben", "Aufgeschoben"], ["erledigt", "Erledigt"]].map(([k, w]) => (
                <button key={k} type="button" className="lage-dossier-knopf" data-anker="lage.dossiers.oeffnen" data-stapel={k}
                  onClick={() => onDossiers(k)}>
                  <span className="lage-dossier-zahl">{zahlOderStrich(dossiers.zahlen[k], ["state:dossiers"])}</span>
                  <span className="lage-dossier-wort">{tt(w)}</span>
                  {k === "offen" && dossiers.zahlen.loesungFestgestellt > 0
                    && <span className="sm-chip">{dossiers.zahlen.loesungFestgestellt} {tt("zu bestätigen")}</span>}
                </button>
              ))}
            </div>
          ) : <p className="jd-leer">{tt("Die Dossiers wurden noch nicht gelesen.")}</p>}
        </section>
      )}

      {neuDa ? null : <section className="lage-dimensionen" data-anker="lage.dimensionen" aria-label={tt("Die sieben Dimensionen")}>
        <h3 className="lage-h">{tt("Die sieben Dimensionen")}</h3>
        <ul className="lage-dim-liste">
          {l.dimensionen.map((d) => <Dimension key={d.id} d={d} lage={l} onGehZu={onGehZu} />)}
        </ul>
      </section>}

      {bilanz ? <section className="lage-bilanz" data-anker="lage.bilanz">{bilanz}</section> : null}

      <section className="lage-auftraege" data-anker="lage.auftraege" aria-label={tt("Deine Aufträge an Wily")}>
        <h3 className="lage-h">{tt("Deine Aufträge an Wily")}</h3>
        <p className="lage-beruf start-josan" data-anker="lage.beruf"><JosanMarke /> <span>{tt(berufFuer(drole))}</span></p>
        <AuftraegeListe auftraege={l.auftraege.gelesen ? l.auftraege.liste : null}
          lage={l.auftraege.gelesen ? auftraegeLage(l.auftraege.liste, { jetzt: jetzt ? String(jetzt) : null }) : null}
          onAnnehmen={onAuftragAnnehmen} onVerwerfen={onAuftragVerwerfen} />
      </section>
        </div>
      </details></NachZahlen>
    </section>
  );
}

// AUDIT2-1113 — posé en FIN de fichier (les lignes du haut sont citées par numéro).
// A2-outils-12 : dans « Heute zuerst », sans lecture du matin (`wort` vide), le nombre est celui de TOUT
//  le Kompass — il se dit en mots (« Offene Aufgaben: 7 »), au lieu de se lire « 7 × cette tâche ».
/** AUDIT2-1113 A2-outils-06 — interrupteur `read_from["smart:radar_oeffnen_recht"]` (AUS par défaut,
 *  docs/schalter/smart-radar-oeffnen-recht.md). EIN : « Öffnen » du Radar n'est offert qu'au profil qui
 *  a la vue `projekte` (LN-Management la voyait, et `go` refusait). AUS : comme aujourd'hui. */
export const RADAR_OEFFNEN_SCHALTER = "smart:radar_oeffnen_recht";
export function radarOeffnenErlaubt(drole, karte = null) {
  let an = false;
  try { const k = karte || readFromKarte(); an = !!k && k[RADAR_OEFFNEN_SCHALTER] === "ein"; } catch { an = false; }
  if (!an) return true;
  try { return ansichtenVon(drole).includes("projekte"); } catch { return false; }
}

// M3 c3ox (29.11) : un instant SANS fuseau se lit en UTC (on ajoute « Z »), comme `instantTag` (kraftstoff/belegStellvertretend.js) ; un jour seul, une Date et un illisible passent tels quels.
function c3oxUtc(x) { if (x instanceof Date) return x; const s = String(x == null ? "" : x).trim(); return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s) ? s + "Z" : s; } import { heuteBueroDazu } from "../../v2/ansicht/heuteBuero/HeuteBuero.jsx";   // K-HEUTE-BUERO (D9) : concept:v2_heute_buero_1219 + concept:v2_echte_daten_1217 (AUS : l'élément tel quel) — import en bas
import { useVorschauTueren } from "../useKommt1226.js"; import { orteZahl } from "../../../lib/smart/startTag.js"; import { ERSATZ_STELLE, fallTuer, kettenOeffner, sacheVon } from "../fallOeffnen1224.js"; import { lageSichtErlaubt, baustelleZiel } from "../lageTuer.js"; import { radarZiel } from "../radarRepository.js"; import { tagWort } from "../../../lib/smart/verbundenEins.js";   // audit modC 08.12 : import en bas (les lignes du haut sont citées par numéro)
import ZwillingAccueil from "../../zwillingRegler/raccord7/ZwillingAccueil.jsx"; import { raccord7An } from "../../zwillingRegler/raccord7/schalter.js"; import EntlastenFalte, { EntlastenGruppe, EntlastenGruss } from "../../../components/EntlastenFalte.jsx";   // Z1 raccordement 7 (13.12) : import en bas (les lignes du haut sont citées par numéro)
import Leitstand from "../../zwillingRegler/leitstand/Leitstand.jsx"; import ProfilZieleVoll from "../../zwillingRegler/leitstand/ProfilZieleVoll.jsx"; import { leitstandAn } from "../../zwillingRegler/leitstand/schalter.js"; import NachZahlen from "../../../components/NachZahlen.jsx"; import { useLageSteht } from "../../../lib/nachDerLage.js"; import { useLageEhrlich, erledigenEhrlich, heutePlanUngelesen } from "../lageEhrlich.js"; import PlanNichtGelesen from "../../gemeinsam/PlanNichtGelesen.jsx";   // Z1 corrections après l'audit (13.12) : clé zwilling:leitstand_voll_1213 (AUS : la Lage d'hier) — import en bas
