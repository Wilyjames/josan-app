// ============================================================
//  MA-DESIGN-2 · STUNDEN — die Rohkonvertierung (StundenBrut.jsx, durch
//  scripts/maquette/ma2-konvertieren.mjs) mit den echten Daten.
//  Von Hand nur : Beispielwerte → Daten, Wiederholungen → map(), Knöpfe an
//  das, was MaStunden (legacy/App.jsx) schon kann. Struktur und Klassen
//  bleiben die der Konvertierung (Bank : __tests__/mq2-stunden.test.js).
//
//  Daten wie MaStunden : allEinsaetze → Reflex der Lohnabrechnung
//  (spiegelFuer), Zeitraum (maStundenTeilen), Urlaubskonto der Verwaltung,
//  Stundenkonto nach Vertrag. Anschlüsse : NUR onZuSchicht (wie heute).
//  Was die Maquette zeigt und der Server nicht liefert, oder was einen neuen
//  Anschluss bräuchte, bleibt sichtbar und leer : MQ2_MANQUE_STUNDEN.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { istUngelesen, monatWort, UNGELESEN_TITEL } from "../../../lib/monatUngelesen1224.js"; import { standHalten, standWieder } from "../../ma-design/standHerkunft.js"; import { stundenSchichtGehoert, stundenFiche, stundenSitzungMaId } from "./stundenNachFiche.js";   // n°38 (21.11)
import { useBreit } from "../breit.js"; import { maPlatzAn } from "../../../lib/maPlatz1223.js"; import { maWort } from "../../../lib/maWorte1225.js";
import { Blatt, BlattKopf } from "../Blatt.jsx";
import { tt } from "../../../i18n.js";
import { allEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { mq2StilEinsetzen } from "../stil.js"; import WartetAufNetz from "../../../components/WartetAufNetz.jsx"; import { mitVertragJetzt } from "./vertragJetzt.js";
import { AntwortenFehlen, PlanFehlt } from "../../ma-design/PlanFehlt.jsx"; import { antwortenUngelesen } from "../../../lib/antwortenUngelesen.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js"; import { planGanzUngelesen, planZeitraumUngelesen, stundenUngelesen } from "../../../lib/planUngelesen.js"; import "./stunden-zeile.css";   // HOTFIX 16.11 : statut sous le nom de la Baustelle au téléphone
import { fmtH } from "../../../lib/format.js";   // n°38 : gleicherName passe par stundenNachFiche.js
import { dayDate, monthKey, monthLabel, isoDay, isoWeek, dateLabel } from "../../../lib/dates.js";
import { monatsBereich, wochenRaster, wocheFuer, wocheLaeuft } from "./monate.js"; import { fehltTage, istFehltSatz, istPruefSatz } from "../../ma/infoSatz.js"; import { ablehnGrund, gemeldetSeit, gemeldeteZeit, hatBegonnen, istAbgelehnt, istStand, meldungNetto } from "./gemeldet.js";
import { sGet, sGetStand } from "../../../lib/storage.js";   // Z1 audit-fix 13.12 : sGetStand dit si la lecture est tombée (« Nicht gelesen » au lieu d'une fausse valeur)
import { PAUSENREGEL, konstatOffen } from "../../../lib/lohn.js";   // n°38 : maByName passe par stundenFiche (aide locale du composant)
import { funktionKurz } from "../../../lib/funktionen.js";
import { urlaubAnspruchStandardFest, urlaubSaisieFestAn, URLAUB_NICHT_ERFASST } from "../../verwaltung/urlaubSaisieFest.js";   // « nicht erfasst » (12.11, verwaltung:urlaub_saisie_fest) : AUS = urlaubsAnspruchStandard (prod)
import { spiegelFuer } from "../../zeitbefund/spiegel.js";
import { istGeprueft } from "../../zeitbefund/maRecht.js"; import { geprueftNichtFrei, maIstLage, MA_IST_GEPRUEFT_LESEN } from "../../zeitbefund/maLohnSicht.js";   // 30.11 : Istzeit Lohn → MA (affichage seul)
import { maStundenTeilen, wocheImZeitraum, istGeleistet } from "../../zeitbefund/maStundenZeitraum.js";
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { urlaubAnspruchAnzeige, belegteTageAusFakten, urlaubGenommenEffektiv, uebertragGueltig, uebertragWirksam, urlaubRestAnzeige } from "../../verwaltung/logic.js"; import { urlaubMaKonto, uebertragOhneVerfall } from "../../verwaltung/urlaubMaAnzeige.js";   // T41 VW-18
import { feiertageFuerKonto, feiertageZeitraum } from "../../abwesenheit/wirkung.js"; import { maTagesBoden } from "../../zeitbefund/maTagesBoden.js";
import { stundenkontoSoll, vertragsWochenstunden } from "../../lohn/vertragsWochen.js";   // vertragsWochenstunden : M9 (02.12) Stundenkonto erklärt (hier : le Soll semaine par semaine, même règle)
import { stundenkontoGutschrift, abwesenheitsTage } from "../../lohn/stundenkontoGutschrift.js";
import { useGeschlosseneMonate } from "../../ln/lnMonatSperre.js"; import { abwesendSofortAn, monateDerAbwesenheiten, stundenOhneAbwesende } from "../../lohn/abwesendSofort1224.js";
import { buerotageAnzeigeAn } from "../../../lib/buerotageAnzeige.js"; import { eigeneBueroTage } from "../../verwaltung/bueroTageEigene.js";   /* T45.3 P60 (b) : ses Bürotage confirmés, sous ma:buerotage_anzeige AUS */ import { zeitMeldungAn, fremdFuerZeile } from "../../zeitMeldung/logic.js"; import { NachmeldenForm, ReklamierenForm, MeineMeldungen } from "../../zeitMeldung/ZeitMeldung.jsx";   // T05 (12.11, M1.ba-13) : Tag nachmelden / Reklamieren, derrière read_from["zeit:nachmeldung_reklamation"]
import { kontoErklaerungAn, kontoWochen, vertragGruppen, kontoLuecken } from "./kontoErklaerung.js";   // M9 (02.12) Stundenkonto erklärt (hier : stunden:konto_erklaerung_1202, affichage seul)
import "../urlaubBlatt.css";   // 2c (n°7) : la feuille palette de « Urlaub beantragen » (AntragModal typ=urlaub, App.jsx)

/** Was die Maquette zeigt, hier aber leer bleibt (Server oder Anschluss fehlt). */
// eslint-disable-next-line react-refresh/only-export-components
export const MQ2_MANQUE_STUNDEN = Object.freeze([
  "Blatt « Zeiten erfassen » : führt wie heute in den Plan (onZuSchicht), kein eigenes Formular",
]);

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const p2 = (n) => String(n).padStart(2, "0");
const spanne = (a, b) => (a && b ? `${a} – ${b}` : "—");
// Titres de KPI : sous 390 px « STUNDENKONTO » passe à la ligne aux césures douces (Stunden·konto, Rest·urlaub) — .mx-q-titel (stil.js).
// Verlauf wie die Palette : « BS-014 · Nordring » (Nummer · Name) ; der Abschnitt (« Gleis 3 ») steht im Tagesblatt.
const baustelleKurz = (s) => String(s || "").split(" · ").slice(0, 2).join(" · ");
const trenne = (s) => String(s).replace("Stundenkonto", "Stunden\u00ADkonto").replace("Resturlaub", "Rest\u00ADurlaub");
// SRC der Maquette : Pastille je Quelle
const SRC = { ist: ["Ist", "g"], korr: ["abgerechnet", "o"], pruef: ["wird geprüft", "o"], plan: ["Ist fehlt", "r"], geplant: ["geplant", "p"], konstat: ["zählt erst nach Prüfung", "o"], abgelehnt: ["abgelehnt", "r"] };   // konstat : M1.ba-01 (12.11), la paie la retient (D2)
const CHEV = <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>;
const UHR = <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M12 6.5V12l3.5 2" /></svg>;
const KAL = <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2.5" /><path d="M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2" /></svg>;
const WARN = <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9.5v4M12 17h.01" /></svg>;
const SONNE = <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>;

/** « davon N verplant (TT.–TT.MM.) » : les jours « Urlaub » du compte (belegteTageAusFakten : Antrag en vigueur,
 *  jours ouvrés, Krank avec AU qui l'emporte) APRÈS aujourd'hui et dans l'année du compte. Pur. */
// eslint-disable-next-line react-refresh/only-export-components
export function urlaubVerplant(belegt, heuteIso, jahr) {
  const tage = Object.entries(belegt || {}).filter(([t, k]) => k === "Urlaub" && t > heuteIso && t.slice(0, 4) === String(jahr)).map(([t]) => t).sort();
  if (!tage.length) return { tage: 0, text: "" };
  const tm = (t) => `${t.slice(8, 10)}.${t.slice(5, 7)}.`;
  const a = tage[0], b = tage[tage.length - 1];
  const text = a === b ? tm(a) : a.slice(5, 7) === b.slice(5, 7) ? `${a.slice(8, 10)}.–${tm(b)}` : `${tm(a)}–${tm(b)}`;
  return { tage: tage.length, text };
}

/** « wird geprüft » (inventaire MA, A 10:06Z) : l'Ist que le Mitarbeiter a DÉCLARÉ lui-même (`meldung`, maSchreiber) et
 *  que le Lohn-Manager n'a pas encore tamponné (`geprueft`, maRecht.istGeprueft). Données réelles : la carte du
 *  Befund (`istFuer`), sans magasin propre. Une heure posée par la Dispo / le Sakra (sans `meldung`) reste « Ist ». */
// eslint-disable-next-line react-refresh/only-export-components
export function wirdGeprueft(befund, e) {
  const roh = befund && typeof befund.istFuer === "function" ? befund.istFuer(e) : null;
  if (istAbgelehnt(roh)) return false;   // MA-2 (23.12) : refusée ≠ « wird geprüft »
  return !!(roh && typeof roh === "object" && (((roh.meldung || (istStand(roh) === "offen" && roh.von && roh.bis)) && !istGeprueft(roh)) || geprueftNichtFrei(roh)));   // 30.11 : geprüft par le Lohn, pas encore « ok » → « wird geprüft » (plus « Ist fehlt »)
}

/** 12.11.2026 · M1.ba-01 (faute trouvée par M1.ba-03b) — la Schicht que la PAIE retient (D2, 26.10 : passée, sans constat de
 *  Durchführung ni pointage — `lib/lohn.js konstatOffen`, la même question que le Lohn-Monat). Le MA la voyait comptée
 *  (18:57 h contre 10:57 h au Lohn) : elle se dit « zählt erst nach Prüfung » et sort des sommes. Affichage seul. */
// eslint-disable-next-line react-refresh/only-export-components
export function konstatWartet(befund, e) {
  const roh = befund && typeof befund.istFuer === "function" ? befund.istFuer(e) : null;
  try { return !!konstatOffen(e, roh && typeof roh === "object" ? roh : null, e && e.date); } catch { return false; }
}
/** Le Netto du mois sans les heures en attente de constat ; celles-ci à part (« wartet »). */
// eslint-disable-next-line react-refresh/only-export-components
export function stundenSumme(rows) {
  let net = 0, wartet = 0;
  for (const r of rows || []) { if (!r) continue; if (r.src === "konstat") wartet += r.net || 0; else net += (r.net || 0) + (r.boden || 0); }
  return { net, wartet };
}

/** Eine Zeile des Verlaufs : die Quelle, wie die Lohnabrechnung sie nimmt. */
// eslint-disable-next-line react-refresh/only-export-components
export function zeile(e, heute, jetzt = new Date()) {
  const sp = e.sp || {};
  const src = e.geplant ? "geplant" : sp.konstat ? "konstat" : sp.abrechnung ? "korr" : sp.istZeit ? (sp.pruef ? "pruef" : "ist") : sp.pruef ? "pruef" : sp.abgelehnt ? "abgelehnt" : "plan";   // P002-2 : déclaré, non tamponné → « wird geprüft »
  const d = e.date;
  return {
    id: e.id, e, src, ablehnGrund: sp.ablehnGrund || "", seit: sp.seit || null, nochNicht: !!e.geplant && hatBegonnen(d, e.von, jetzt) === false, gemeldetNet: src === "pruef" ? meldungNetto(sp, d) : null, geplant: !!e.geplant, today: !!e.geplant && (isoDay(d) === heute || (!!(e.von && e.bis && e.bis <= e.von) && isoDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) === heute)),   // P008-5 : Nachtschicht encore en cours après minuit
    d: WT[d.getDay()], n: p2(d.getDate()), m: p2(d.getMonth() + 1), j: d.getFullYear(),
    site: e.baustelle || "—", fn: funktionKurz(e.funktion, e.zweitfunktion) || "",
    plan: spanne(e.von, e.bis), planNet: e.net || 0,
    lohnKorr: (sp.lohn && sp.lohn.korrektur) || null, gesperrt: !!(sp.lohn && sp.lohn.geprueft), lesen: (sp.lohn && sp.lohn.lesen) || null, ist: src === "ist" || src === "korr" || src === "pruef" ? (!sp.istZeit && sp.lohn && sp.lohn.offen ? spanne(sp.lohn.von, sp.lohn.bis) : !sp.istZeit && sp.gemeldet ? spanne(sp.gemeldet.von, sp.gemeldet.bis) : spanne(sp.von, sp.bis)) : null,   // 30.11 : lohnKorr = « von der Lohnbuchhaltung / Geschäftsführung / vom Büro korrigiert », gesperrt = case geprüft, lecture seule pour le MA (maRecht.maZeitFehler) · ist : geprüft pas encore « ok » → l'heure CORRIGÉE, pas la Meldung ni le plan
    korr: sp.abrechnung || null, night: !!(e.von && e.bis && e.bis <= e.von),
/* AUDIT2-1113 A2-ma-01 : une Schicht retenue par la paie (« konstat ») SANS aucune Ist (ni déclarée, ni posée) reste « Ist fehlt » */ /* pour le MA — un pointage suffit à la débloquer (lib/lohn.js konstatOffen) ; la tuile et la feuille le disent et offrent la saisie. */ istFehlt: src === "plan" || src === "abgelehnt" || (src === "konstat" && !sp.istZeit && !sp.pruef && !sp.gemeldet),     net: sp.echt || 0, ziel: { wi: e.wi, block: e.block, tag: e.tag },
  };
}

/** stdRow(r) der Maquette */
function StdRow({ r, onOpen }) {
  const [l, c] = r.today ? [r.nochNicht ? "heute" : "läuft heute", "o"] : SRC[r.src];
  return (
    <button className={"mx-srow" + (r.geplant ? " dim" : "")} onClick={() => onOpen(r.id)} data-testid={r.geplant ? "ma-stunden-tag-geplant" : "ma-stunden-tag-zeile"}>
      <span className="mx-sdt"><small>{r.d}</small><b>{r.n}.{r.m}.</b></span>
      <span className="mx-tx"><b title={r.site}>{baustelleKurz(r.site)}</b><small>{r.fn ? r.fn + " · " : ""}{r.src === "ist" || r.src === "korr" || r.src === "pruef" ? r.ist : r.plan}{r.night ? " · Nacht" : ""}{r.lohnKorr ? ` · ${tt(r.lohnKorr.label)}` : ""}{r.boden ? ` · ${tt(maWort("8-h-Minimum", "auf 8 Std. aufgefüllt"))} +${fmtH(r.boden)}` : ""}</small></span>
      <span className={"mx-mst " + c}>{r.src === "pruef" && !r.today ? <WartetAufNetz schluessel="state:ist" id={r.id} klasse="">{tt(l)}</WartetAufNetz> : tt(l)}</span>
      <b className="mx-hh" data-testid={r.boden ? "ma-stunden-tag-boden" : undefined}>{fmtH(r.net + (r.boden || 0))}</b>
    </button>
  );
}

/** weekChart(ws) der Maquette — dieselbe Geometrie. */
function WeekChart({ ws, sollMin }) {
  const W2 = 320, H = 150, pad = 22;
  const max = Math.max(48 * 60, ...ws.map((w) => (w.v || w.plan) * 1.08)), bw = (W2 - pad) / ws.length, y = (v) => H - 18 - (v / max) * (H - 34);
  const soll = y(sollMin); const sH = Math.round(sollMin / 60);
  return (<>
    <svg className="mx-wchart" viewBox={`0 0 ${W2} ${H}`} role="img" aria-label={`Netto-Stunden je Woche, Soll ${sH} Stunden`}>
      <line x1={pad} x2={W2} y1={soll} y2={soll} className="mx-soll" />
      <text x={pad - 4} y={soll + 3} className="mx-ax" textAnchor="end">{sH}</text>
      {ws.map((w, i) => {
        const x = pad + i * bw + bw * 0.18, ww = bw * 0.64; const v = w.v || w.plan; const hy = y(v);
        return (<g key={w.key}>
          {/* Maquette : Klasse « cur » nur für eine geplante Woche ; geleistet = « b » (cur hat keine Regel) */}
          <rect x={x} y={hy} width={ww} height={H - 18 - hy} rx="4" className={w.plan && !w.v ? "mx-pl" : "mx-b"} />
          <text x={x + ww / 2} y={hy - 5} className="mx-vl" textAnchor="middle">{Math.round(v / 60)}</text>
          <text x={x + ww / 2} y={H - 4} className={"mx-ax" + (w.cur ? " c" : "")} textAnchor="middle">{w.kw}</text>
        </g>);
      })}
    </svg>
    <div className="mx-wleg"><span><i className="mx-b" />{tt("geleistet")}</span><span><i className="mx-pl" />{tt("geplant")}</span><span><i className="mx-sl" />Soll {sH} h</span></div>
  </>);
}

const KEIN_MONAT = Object.freeze({});
export function Stunden({ data, name, befund, onZuSchicht = null, onUrlaub = null, nurLesen = false, onMeldung = null, lesungAnfang = null }) {   // lesungAnfang : bancs (rendu SSR sans effet) — { antraege: true } = lecture tombée
  mq2StilEinsetzen();
  const breit = useBreit(), platz = !breit && maPlatzAn();   // ma:platz_1223
  const sd = data.stammdaten || {}; const maId = useMemo(() => stundenSitzungMaId(name), [name]); const maByName = (s, n) => stundenFiche(s, n, maId);   // n°38 : la fiche de l'identifiant sous ma:stunden_nach_fiche_1121 ; AUS = maByName de lib/lohn.js, mot pour mot
  const vwMa = useVerwaltung();
  const [antraegeU, setAntraegeU] = useState([]);
  const [bueroU, setBueroU] = useState([]); const [uFehlt, setUFehlt] = useState(() => ({ ...(typeof document === "undefined" ? null : { antraege: "laedt", buero: "laedt" }), ...lesungAnfang }));   // Z1 audit-fix 13.12 : lecture tombée → « Nicht gelesen » (affichage seul, aucun calcul changé)
  useEffect(() => {
    let ok = true;
    sGetStand("state:antraege", []).then((r) => { if (ok) { setAntraegeU(Array.isArray(r.wert) ? r.wert : []); setUFehlt((f) => ({ ...f, antraege: !!r.gefallen })); } }).catch(() => { if (ok) setUFehlt((f) => ({ ...f, antraege: true })); });
    sGetStand("state:buero", []).then((r) => { if (ok) { setBueroU(Array.isArray(r.wert) ? r.wert : []); setUFehlt((f) => ({ ...f, buero: !!r.gefallen })); } }).catch(() => { if (ok) setUFehlt((f) => ({ ...f, buero: true })); });
    return () => { ok = false; };
  }, [vwMa.urlaubKonto]);
  const [seg, setSeg] = useState(() => standWieder("stunden.seg", "tag"));
  const [tagId, setTagId] = useState(null);
  // T05 : sans la porte d'Antrag (`onMeldung`, App.jsx submit), sous la vue empruntée ou Schalter AUS → rien de neuf, aucune lecture de plus.
  const [meldungAn] = useState(() => !!onMeldung && !nurLesen && zeitMeldungAn());
  const [erklAn] = useState(() => kontoErklaerungAn());   // M9 (02.12) Stundenkonto erklärt (hier : AUS = rien de neuf, octet pour octet)
  const [wochenOffen, setWochenOffen] = useState(false);
  const [meldung, setMeldung] = useState(null);   // { typ: "nachmelden" } | { typ: "reklamieren", r }
  const [meineA, setMeineA] = useState([]); const [meineN, setMeineN] = useState(0);
  useEffect(() => {
    if (!meldungAn) return undefined; let ok = true;
    sGet("state:antraege", []).then((l) => { if (ok) setMeineA(Array.isArray(l) ? l : []); }).catch(() => {});
    return () => { ok = false; };
  }, [meldungAn, meineN]);

  const [jetztMin] = useState(() => Math.floor(Date.now() / 60000));
  // Geleistet / Konto : nur was zählt (BestaetigungsTor). Geplant : die geplante Schicht der Prod (`geplanteSchicht` :
  // zählt ODER wartet auf Antwort) — wie der Plan (« 5 Einsätze · 40:00 h ») ; eine vergangene unbestätigte zählt nie.
  const sofort = abwesendSofortAn(), sofortMonate = useMemo(() => (sofort ? monateDerAbwesenheiten(antraegeU, isoDay(new Date(jetztMin * 60000))) : []), [sofort, antraegeU, jetztMin]), sofortZu = useGeschlosseneMonate(sofortMonate), sofortFehlt = !!useLeseFehler("state:monatsabschluss");   // lohn:abwesend_sofort_1224
  const alleRoh = useMemo(() => allEinsaetze(data).filter((e) => stundenSchichtGehoert(e, name, maId))   /* n°38 : AUS = gleicherName(e.name, name), mot pour mot */
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }))
    .filter((e) => e.date && (e.wirk.zaehlt || (geplanteSchicht(e) && !istGeleistet(e, new Date(jetztMin * 60000)))))
    .map((e) => ({ ...e, sp: { ...spiegelFuer(e, befund), pruef: wirdGeprueft(befund, e), gemeldet: gemeldeteZeit(befund, e), abgelehnt: istAbgelehnt(befund && typeof befund.istFuer === "function" ? befund.istFuer(e) : null), ablehnGrund: ablehnGrund(befund && typeof befund.istFuer === "function" ? befund.istFuer(e) : null), seit: gemeldetSeit(befund && typeof befund.istFuer === "function" ? befund.istFuer(e) : null), konstat: konstatWartet(befund, e), lohn: maIstLage(befund && typeof befund.istFuer === "function" ? befund.istFuer(e) : null, { name }) } })), [data, name, befund, jetztMin, maId]);
  const all = useMemo(() => (sofort && !sofortFehlt ? stundenOhneAbwesende(alleRoh, { antraege: antraegeU, freigaben: vwMa.urlaubFreigaben, zu: sofortZu, istFuer: befund && typeof befund.istFuer === "function" ? (e) => befund.istFuer(e) : null, geleistet: (e) => istGeleistet(e, new Date(jetztMin * 60000)) }) : alleRoh), [sofort, sofortFehlt, alleRoh, antraegeU, vwMa.urlaubFreigaben, sofortZu, befund, jetztMin]);
  const teil = useMemo(() => maStundenTeilen(all, new Date(jetztMin * 60000)), [all, jetztMin]);
  const zr = teil.zeitraum;
  const heute = isoDay(new Date(jetztMin * 60000));
  const mkNow = monthKey(new Date(jetztMin * 60000));
  const rows = useMemo(() => [...teil.geleistet.map((e) => zeile(e, heute)), ...teil.geplant.map((e) => zeile({ ...e, geplant: true }, heute))]
    .sort((a, b) => a.e.date - b.e.date), [teil, heute]);
  const monate = useMemo(() => monatsBereich(mkNow, [...teil.geleistet, ...teil.geplant].map((e) => monthKey(e.date))), [teil, mkNow]);   // 2c (Proprietaire 09.11) : précédent ET suivant, toujours (stunden/monate.js)
  const [mon, setMon] = useState(() => standWieder("stunden.mon", mkNow)); useEffect(() => { standHalten("stunden.seg", seg); standHalten("stunden.mon", mon); }, [seg, mon]);   // h98 : la feuille Zwilling fermée, le même mois
  const datenMonate = useMemo(() => [...new Set([mkNow, ...teil.imZeitraum.map((e) => monthKey(e.date))])], [teil, mkNow]);
  const abschlussFehlt = !!useLeseFehler("state:monatsabschluss"), zuRoh = useGeschlosseneMonate(datenMonate, abschlussFehlt), zu = abschlussFehlt ? KEIN_MONAT : zuRoh;   // MA-RECETTE D23 : clôture pas lue → jamais « abgeschlossen » ; une requête par mois : seulement ceux qui ont des heures (comme avant), pas toute la suite
  const mi = monate.indexOf(mon);

  const boden = maTagesBoden(rows.filter((r) => !r.geplant && r.src !== "konstat"), { name, sd, offeneTage: rows.filter((r) => r.geplant).map((r) => r.e.date) }); const ohneZeiten = stundenUngelesen(); const done = rows.filter((r) => !ohneZeiten && !r.geplant && monthKey(r.e.date) === mon).map((r) => ({ ...r, boden: boden.get(r.id) || 0 }));   // rmh0 : le MÊME juge que la paie
  const planned = rows.filter((r) => r.geplant && monthKey(r.e.date) === mon);
  const mBoden = done.reduce((s, r) => s + r.boden, 0); const { net: mNet, wartet: mWartet } = stundenSumme(done), mPlan = planned.reduce((s, r) => s + r.net, 0);
  const qNet = teil.imZeitraum.reduce((s, e) => s + (e.sp.konstat ? 0 : e.sp.echt), 0);   // M1.ba-01 : l'attente de constat ne compte pas encore
  const miss = rows.filter((r) => r.istFehlt && !ohneZeiten && r.e.date.getTime() >= zr.von.getTime() && !zu[monthKey(r.e.date)]);

  const proWoche = useMemo(() => {
    const je = {}, pl = {};
    teil.imZeitraum.forEach((e) => { const o = je[e.wi] = je[e.wi] || { n: 0, net: 0 }; o.n++; o.net += e.sp.echt; });
    teil.geplant.forEach((e) => { pl[e.wi] = (pl[e.wi] || 0) + e.sp.echt; });
    return data.weeks.map((w, i) => ({ key: w.tag, kw: w.monday ? String(isoWeek(new Date(w.monday))) : String(w.tag), monday: w.monday, n: je[i] ? je[i].n : 0, v: je[i] ? je[i].net : 0, plan: pl[i] || 0 }))
      .filter((r) => wocheImZeitraum(r.monday, zr) || r.plan > 0);
  }, [data, teil, zr]);
  // Netto je Woche : wie die Maquette acht ISO-Wochen (sechs zurück, diese, nächste)
  const ws = useMemo(() => {
    // audit 11.11 : la semaine par date calendaire (monate.js wochenRaster) — « + 7 × 24 h » rangeait le lundi qui suit
    // le passage à l'heure d'été dans la barre de la semaine d'avant.
    const f = wochenRaster(new Date(jetztMin * 60000));
    const rein = (e, feld) => { const w = wocheFuer(f, e.date); if (w) w[feld] += e.sp.echt; };
    teil.geleistet.forEach((e) => rein(e, "v")); teil.geplant.forEach((e) => rein(e, "plan"));
    return f;
  }, [teil, jetztMin]);
  const proMonat = useMemo(() => {
    const m = {}; teil.imZeitraum.forEach((e) => { const k = monthKey(e.date); const o = m[k] = m[k] || { mk: k, net: 0, n: 0 }; o.net += e.sp.echt; o.n++; });
    return Object.values(m).sort((a, b) => b.mk.localeCompare(a.mk));
  }, [teil]);

  // ----- Urlaub & Stundenkonto : dieselbe Rechnung wie MaStunden -----
  const ma = maByName(sd, name);
  const kontoRoh = (vwMa.urlaubKonto || {})[ma && ma.id] || {};
  const now = new Date(jetztMin * 60000);
  const stdKonto = urlaubAnspruchStandardFest(ma || {}, kontoRoh.jahr);   /* P1 P54 (d1) delta M5 (2xnd · 1) : l'ANNÉE DU COMPTE, pour que le droit se lise à SA date */ const belegtU = belegteTageAusFakten({ ma, konto: kontoRoh, antraege: antraegeU, buero: bueroU, schulungen: (vwMa.schulungen || []), feiertage: feiertageFuerKonto(data && data.stammdaten, kontoRoh), einsaetze: all, befund });   // audit 10.11 Urlaub B1 : un jour travaillé (Schicht payée) n'est pas un jour de congé pris · VW-18 : calculé AVANT l'affichage (feiertageFuerKonto ne lit que gebuchteAntraege, que l'affichage ne change pas)
  const { konto, yr, std } = urlaubMaKonto(kontoRoh, now, { standard: stdKonto, belegt: belegtU, ma });   // T41 VW-18 (PLAN-4 n°15) : sous urlaub:jahreswechsel_18h le compte montré est celui que le passage écrira et le titre porte SON année ; AUS = la lecture d'avant, mot pour mot
  const anz = urlaubAnspruchAnzeige(konto, std);
  // VW-18 : `yr` vient de urlaubMaKonto (l.226) — AUS : « uebernommen ? année courante : année écrite », comme avant.
  const total = anz.wert == null ? 0 : anz.wert;
  // VW-18 : `belegtU` est calculé l.225, avant l'affichage du compte.
  const genU = urlaubGenommenEffektiv(konto, belegtU); const usedThis = genU.effektiv;
  const uebertrag = uebertragWirksam(konto, now, belegtU); const uebOffen = !(+konto.uebertrag > 0) || uebertragGueltig(konto, now); const uebBleibt = uebertragOhneVerfall(konto, now);   // audit2 restes R5 : après le 31.03, la part du report prise avant le 01.04 reste acquise — la ligne montre ce qui compte au Rest
  const restA = urlaubRestAnzeige(konto, now, std, belegtU); const rest = restA.wert;
  const verplant = urlaubVerplant(belegtU, isoDay(now), yr);
  const ziel = +sd.zielStunden || 40;
  const kontoNet = teil.konto.reduce((s, e) => s + (e.sp.konstat ? 0 : e.sp.echt), 0);   // M1.ba-01 : idem pour le Stundenkonto
  const sk = mitVertragJetzt(stundenkontoSoll(sd, ma, teil.konto, ziel), { sd, ma, jetzt: now, ziel });
  const gs = stundenkontoGutschrift(sd, ma, teil.konto, abwesenheitsTage({ ma, antraege: antraegeU, feiertage: feiertageZeitraum(sd, isoDay(zr.von), isoDay(zr.kontoBis)) }), zr.kontoBis, ziel);
  const saldo = kontoNet + gs.minuten - sk.sollMin;
  usePlanUngelesen(); const wochenDa = (data && data.weeks) || [], ganzFehlt = planGanzUngelesen(wochenDa), antwortFehlt = antwortenUngelesen(), planFehlt = ohneZeiten || antwortFehlt || ganzFehlt || planZeitraumUngelesen(wochenDa, zr.von, zr.bis), monFehlt = ohneZeiten || antwortFehlt || ganzFehlt || planZeitraumUngelesen(wochenDa, new Date(+mon.slice(0, 4), +mon.slice(5, 7) - 1, 1), new Date(+mon.slice(0, 4), +mon.slice(5, 7), 0));   // MA-3 (23.12) : semaine pas lue → pas de somme, pas « alles erfasst »
  const vwFehlt = !!vwMa.leseOhneDaten || (!!vwMa.lesefehler && !Object.keys(vwMa.urlaubKonto || {}).length), nochNicht = uFehlt.antraege === "laedt" || uFehlt.buero === "laedt" || (!!vwMa.laedt && typeof document !== "undefined"), nichtGelesen = !!(uFehlt.antraege || uFehlt.buero || planFehlt || vwFehlt || nochNicht); const NG = tt(nochNicht && !planFehlt ? "Wird geladen …" : "Nicht gelesen"); const saldoTx = nichtGelesen ? NG : `${saldo >= 0 ? "+" : "−"}${fmtH(Math.abs(saldo))} h`;   // Z1 audit-fix 13.12 : Anträge/Büro non lus → ni Rest, ni Genommen, ni Gutschrift, ni Saldo inventés
  const vertrag = sk.fehlt ? `${ziel} h/Woche` : `${String(sk.von).replace(".", ",")}${sk.bis !== sk.von ? "–" + String(sk.bis).replace(".", ",") : ""} h/Woche`;
  const sollWoche = (sk.fehlt ? ziel : (+sk.von || ziel)) * 60;
  // M9 (02.12) Stundenkonto erklärt (hier : seulement les chiffres déjà calculés ci-dessus — sk, kontoNet, gs, saldo ; aucun calcul de paie)
  const vz = (m) => `${m >= 0 ? "+" : "−"}${fmtH(Math.abs(m))} h`;
  // M9 (02.12) r2 (hier : semaines du Konto regroupées — Soll par la règle de stundenkontoSoll, Gutschrift = gs.tage rangés par lundi)
  const kontoWo = erklAn ? kontoWochen(teil.konto, (iso) => vertragsWochenstunden(sd, ma, iso, ziel).stunden, gs.tage) : [];
  const luecken = erklAn ? kontoLuecken(teil.konto, (e) => zeile(e, heute).istFehlt) : { wartet: 0, ohneIst: 0 };   // r2 : seulement le Konto (avant kontoBis), un jour une fois
  const NB = "\u00A0", stdTx = (h) => String(h).replace(".", ",");
  const gruppen = vertragGruppen(kontoWo);
  const sollTx = gruppen.length > 1 ? gruppen.map((g) => `${g.n}${NB}×${NB}${stdTx(g.stunden)}${NB}h`).join(" + ")
    : `${sk.wochen} ${tt(sk.wochen === 1 ? "Woche" : "Wochen")} ${tt("mit Einsatz")}${NB}×${NB}${gruppen.length ? stdTx(gruppen[0].stunden) : vertrag.replace(/ h\/Woche$/, "")}${NB}h`;
  const erklaerung = erklAn && !nichtGelesen ? [
    `${tt("Berechnet")}: ${sollTx} = Soll ${fmtH(sk.sollMin)}${NB}h · ${tt("geleistet")} ${fmtH(kontoNet)}${NB}h · ${tt("Gutschrift")} ${fmtH(gs.minuten)}${NB}h → ${tt("Stundenkonto")} ${saldoTx.replace(" h", NB + "h")}.`,
    luecken.wartet > 0 || luecken.ohneIst ? [luecken.wartet > 0 ? `${tt("Noch nicht gezählt")}: ${fmtH(luecken.wartet)}${NB}h (${tt("wartet auf Prüfung")})` : "",
      luecken.ohneIst ? `${luecken.ohneIst} ${tt(luecken.ohneIst === 1 ? "Tag ohne Ist-Zeit" : "Tage ohne Ist-Zeit")}` : ""].filter(Boolean).join(" · ") + "." : "",
  ].filter(Boolean).join(" ") : "";

  const offen = tagId ? rows.find((r) => r.id === tagId) : null;
  // MA-2 (23.12.2026) : Woche und Monat zeigen das Netto OHNE 8-h-Minimum, Kopf und Tag MIT (128:00 oben, 120:00 im Monat). Die Zeile nennt jetzt, was dazukommt ; keine Zahl ändert sich.
  const dazuBoden = (passt) => { const b = rows.reduce((s, r) => s + (passt(r) ? boden.get(r.id) || 0 : 0), 0); return b > 0 ? ` · ${tt("dazu 8-h-Minimum")} +${fmtH(b)}` : ""; };
  const leer = (t) => <div className="mx-none mx-q-leer">{planFehlt ? NG : tt(t)}</div>;
  const liste = seg === "tag"
    ? (<>
      {planned.length > 0 && <><div className="mx-grp-l">{tt("Geplant")}</div>{planned.slice(0, 5).map((r) => <StdRow key={r.id} r={r} onOpen={setTagId} />)}</>}
      <div className="mx-grp-l">{tt("Geleistet")}</div>
      {done.length ? done.slice().reverse().map((r) => <StdRow key={r.id} r={r} onOpen={setTagId} />) : leer("Noch keine Einsätze.")}
    </>)
    : seg === "woche"
      ? (proWoche.length && !ohneZeiten ? proWoche.slice().reverse().map((w) => (
        <div key={w.key} className="mx-srow st"><span className="mx-tx"><b>KW {w.kw}{wocheLaeuft(ws, w.monday) ? " · " + tt("diese Woche") : ""}</b><small>{w.plan && !w.v ? tt("geplant") : `${tt("geleistet")} · ${w.n} ${tt("Einsätze")}${dazuBoden((r) => (data.weeks[r.e.wi] || {}).tag === w.key)}`}</small></span><b className="mx-hh">{fmtH(w.v || w.plan)}</b></div>
      )) : leer("Noch keine Wochen geplant."))
      : (proMonat.length && !ohneZeiten ? proMonat.map((r) => (
        <div key={r.mk} className="mx-srow st"><span className="mx-tx"><b>{monthLabel(r.mk)}</b><small>{r.n} {tt("Einsätze")}{dazuBoden((x) => monthKey(x.e.date) === r.mk)}{zu[r.mk] ? " · " + tt(istUngelesen(r.mk) ? UNGELESEN_TITEL : "abgeschlossen") : ""}</small></span><b className="mx-hh">{fmtH(r.net)}</b></div>
      )) : leer("Noch keine Einsätze."));

  // Blöcke der Seite ; am Bureau in zwei Spalten wie dk-stunden.png (links Held + Verlauf,
  // rechts Kacheln + Balken + Urlaub), am Telefon in der Reihenfolge der Konvertierung.
  const planKarte = antwortFehlt ? <AntwortenFehlen /> : planFehlt || monFehlt ? <PlanFehlt meId={(ma && ma.id) || ""} stunden={ohneZeiten && !planGanzUngelesen(wochenDa)} /> : null;
  const held = (<>
        <section className="mx-hero mx-sh2">
          <div className="mx-mnav">
            <button onClick={() => mi > 0 && setMon(monate[mi - 1])} disabled={mi <= 0} title={mi <= 0 ? tt("Kein früherer Monat") : tt("Vormonat")} aria-label={tt("Vormonat")} className="mx-q-ziel">{CHEV}</button>
            <span>{monthLabel(mon)}{zu[mon] && !monFehlt ? " · " + tt("abgeschlossen") : ""}</span>
            <button onClick={() => mi < monate.length - 1 && setMon(monate[mi + 1])} disabled={mi >= monate.length - 1} title={mi >= monate.length - 1 ? tt("Kein späterer Monat") : tt("Nächster Monat")} aria-label={tt("Nächster Monat")} className="mx-q-ziel">{CHEV}</button>
          </div>
          <div className="mx-k" data-anker="ma-stunden-kopf">{tt("Netto-Arbeitsstunden")}</div>
          <h2>{monFehlt ? "–" : fmtH(mNet)}{" "}<small>Std.</small></h2>
          <div className="mx-meta"><span>{monFehlt ? NG : <>{done.length} {tt("Einsätze")}</>}</span>{mBoden > 0 && <span data-testid="ma-stunden-boden">{tt("davon 8-h-Minimum")} +{fmtH(mBoden)} h</span>}{mWartet > 0 && <span data-testid="ma-stunden-konstat">{tt("zählt erst nach Prüfung")} +{fmtH(mWartet)} h</span>}{mPlan > 0 && <span data-testid="ma-stunden-geplant">{tt("geplant")} +{fmtH(mPlan)} h</span>}<span data-testid="ma-stunden-gesamt">{tt("Gesamt")} {zr.label}: {planFehlt ? NG : `${fmtH(qNet)} h`}</span></div>
        </section>{planKarte}</>
  );
  const kpis = (
        <div className="mx-kpis">
          <div className={"mx-kpi" + (saldo >= 0 && !nichtGelesen ? " g" : "")}><small className="mx-q-titel">{trenne(tt("Stundenkonto"))}</small><b className={"mx-q-saldo" + (saldo < 0 && !planFehlt ? " mx-q-neg" : "")}>{planFehlt ? "–" : saldoTx}</b><span>{planFehlt ? NG + " · " : ""}{tt("Vertrag")} {vertrag}{!nichtGelesen && gs.minuten > 0 ? ` · ${tt("inkl. Gutschrift")} ${fmtH(gs.minuten)} h` : ""}</span></div>
          <div className="mx-kpi"><small className="mx-q-titel">{trenne(tt("Resturlaub"))}</small><b>{planFehlt ? "–" : nichtGelesen ? NG : restA.unbekannt ? "—" : `${rest} ${tt("Tage")}`}</b><span>{planFehlt ? NG : nichtGelesen ? `${tt("davon verplant")}: —` : restA.unbekannt ? tt("Anspruch nicht eingetragen") : verplant.tage ? `${tt("davon")} ${verplant.tage} ${tt("verplant")} (${verplant.text})` : `${tt("davon verplant")}: —`}</span></div>
          <button className={"mx-kpi" + (miss.length ? " r" : "")} onClick={() => { if (miss.length) setTagId(miss[0].id); }}><small className="mx-q-titel">{trenne(tt("Ist-Zeit fehlt"))}</small><b>{planFehlt && !miss.length ? "–" : miss.length}</b>{planFehlt && !miss.length ? <span>{NG}</span> : <>{nurLesen && miss.length ? null : <span>{miss.length ? `${fehltTage(miss.map((r) => isoDay(r.e.date)))} · ${tt("Jetzt nachtragen")} ›` : tt("alles erfasst")}</span>}</>}</button>
        </div>
  );
  const balken = ohneZeiten ? null : (
        <section className="mx-card">
          <div className="mx-sec-h"><h3>{tt("Netto je Woche")}</h3><small>KW {ws[0].kw} – {ws[ws.length - 1].kw}</small></div>
          <div className="mx-chartw"><WeekChart ws={ws} sollMin={sollWoche} /></div>
        </section>
  );
  const verlauf = (
        <section className="mx-card">
          <div className="mx-sec-h"><h3>{tt("Verlauf")}</h3>
            <span className="mx-seg sm mx-q-rechts">{[["tag", "Tag"], ["woche", "Woche"], ["monat", "Monat"]].map(([k, l]) => <button key={k} onClick={() => setSeg(k)} aria-pressed={seg === k ? "true" : "false"}>{tt(l)}</button>)}</span></div>
          {platz ? null : <p className="mx-lead">{tt("So rechnet die Lohnabrechnung: vom Lohn-Manager abgerechnete Stunden zuerst, dann bestätigte Ist-Zeiten, sonst der Plan. Gezählt wird erst nach Schichtende. Storniert zählt nicht.")}</p>}
          {liste}
          {platz ? <p className="mx-lead">{tt("So rechnet die Lohnabrechnung: vom Lohn-Manager abgerechnete Stunden zuerst, dann bestätigte Ist-Zeiten, sonst der Plan. Gezählt wird erst nach Schichtende. Storniert zählt nicht.")}</p> : null}
          <div className="mx-q-luft2" />
        </section>
  );
  // 09.11 MA-DESIGN-2c (A 00:17Z, recette APRÈS-A) : un MA sans aucune heure (ni geleistet ni geplant) voyait un
  // graphique à zéros et un « Verlauf » presque vide (page de 1578 px pour « 0:00 h »). À la place : une seule carte
  // vide, compacte. Dès qu'une heure existe (n'importe quel mois), la page d'avant revient telle quelle.
  const ganzLeer = !teil.geleistet.length && !teil.geplant.length;
  const leerKarte = planKarte ? null : (
        <section className="mx-card mx-q-std-leer" data-anker="ma-stunden-leer">
          <span className="mx-q-std-leer-i" aria-hidden="true">{UHR}</span>
          <span className="mx-q-std-leer-t"><b>{tt("Noch keine Stunden")}</b>
            <small>{tt("Sobald du eingeplant bist, stehen hier deine Stunden je Woche und jeder Einsatz — so, wie die Lohnabrechnung sie zählt.")}</small></span>
        </section>
  );
  const bueroAn = buerotageAnzeigeAn(); const bueroTage = bueroAn ? eigeneBueroTage({ buero: bueroU, maId: ma && ma.id }) : [];   /* T45.3 P60 (b) : AN seulement — date seule, ses jours confirmés (QCM W1I.3) */
  const buerotage = bueroAn ? <div className="mx-q-buero" data-anker="ma-stunden-buerotage"><div className="mx-sec-h"><h3>{tt("Bestätigte Bürotage")}</h3></div><div className="mx-ul">{bueroTage.length ? bueroTage.map((t) => <div key={t} className="mx-ur"><span>{t.slice(8, 10)}.{t.slice(5, 7)}.{t.slice(0, 4)}</span><b>{tt("Büro")}</b></div>) : <p className="mx-hint2">{uFehlt.buero ? tt(uFehlt.buero === "laedt" ? "Wird geladen …" : "Nicht gelesen") : tt("Noch keine bestätigten Bürotage.")}</p>}<p className="mx-hint2">{tt("Nur deine eigenen, nur das Datum. Ein bestätigter Bürotag zählt im Urlaubskonto wie bei der Verwaltung.")}</p></div></div> : null;
  const urlaub = (
        <section className="mx-card">
          <div className="mx-sec-h"><h3>{tt("Urlaub & Stundenkonto")}</h3></div>
          <div className="mx-ul">
            <div className="mx-ur"><span>{tt("Urlaubsanspruch")} {yr}</span><b>{vwFehlt || nochNicht ? NG : anz.wert == null ? (urlaubSaisieFestAn() ? tt(URLAUB_NICHT_ERFASST) : "—") : `${total} ${tt("Tage")}`}</b></div>
            <div className="mx-ur"><span>{tt(uebBleibt ? "Übertrag aus Vorjahr" : uebOffen ? "Übertrag aus Vorjahr (gilt bis 31.03.)" : "Übertrag aus Vorjahr (bis 31.03. genommen)")}</span><b>{vwFehlt || nochNicht ? NG : <>{uebertrag} {tt("Tage")}</>}</b></div>
            <div className="mx-ur mx-q-genommen"><span>{tt("Genommen")} {yr}</span><b>{nichtGelesen ? NG : <>{usedThis} {tt("Tage")}</>}{genU.verdraengt > 0 && <>{" "}<i className="mx-mst" title={genU.tage.map((t) => t.tag + " → " + t.statt).join(" · ")}>{tt("gebucht")} {genU.gebucht} · −{genU.verdraengt} {tt("verdrängt")}</i></>}</b></div>
            <div className="mx-ur"><span>{tt("Resturlaub verfügbar")}</span><b className={restA.unbekannt ? "" : "gr"}>{nichtGelesen ? NG : restA.unbekannt ? "—" : `${rest} ${tt("Tage")}`}</b></div>{restA.unbekannt && !nichtGelesen ? <p className="mx-hint2" data-anker="ma-urlaub-anspruch-fehlt">{tt("Dein Urlaubsanspruch ist nicht eingetragen. Frag die Verwaltung im Team.")}</p> : null}
            <div className="mx-ubar"><i style={{ width: `${total ? Math.min(100, usedThis / total * 100) : 0}%` }} /><i className="mx-pl" style={{ width: `${total ? Math.min(100, verplant.tage / total * 100) : 0}%` }} /></div>
            {erklAn && <p className="mx-hint2" data-testid="urlaub-stand-hinweis">{tt(uebBleibt ? "Stand aus der Urlaubs-Verwaltung, nicht neu berechnet. „Verdrängt“: ein Urlaubstag, an dem du krank gemeldet warst, zählt nicht als Urlaub. Dein Übertrag aus dem Vorjahr bleibt dir. Er verfällt nur, wenn die Verwaltung dich vor dem 01.04. darauf hinweist." : "Stand aus der Urlaubs-Verwaltung, nicht neu berechnet. „Verdrängt“: ein Urlaubstag, an dem du krank gemeldet warst, zählt nicht als Urlaub. Übertrag aus dem Vorjahr verfällt am 31.03., wenn er bis dahin nicht genommen ist.")}</p>}{/* M9 (02.12) Stundenkonto erklärt (hier : la phrase ne parle que du congé — sous sa barre, avant le Stundenkonto) */}
            <div className="mx-ur sep"><span data-testid="stundenkonto-label">{tt("Stundenkonto")} · {zr.label}</span><b className={nichtGelesen ? "" : saldo >= 0 ? "gr" : "mx-q-neg"}>{saldoTx}</b></div>
            <div className="mx-ur"><span>{tt("davon Gutschrift (Urlaub/Krank/Feiertag)")}</span><b data-testid="stundenkonto-gutschrift">{nichtGelesen ? NG : `${fmtH(gs.minuten)} h`}</b></div>
            <div className="mx-ur"><span>{tt("Vertrag")}</span><b>{vertrag}</b></div>
            {sk.fehlt && <p className="mx-hint2" data-testid="stundenkonto-vertrag-fehlt">{tt("Vertragsstunden fehlen — gerechnet mit dem Standard. Die Lohnbuchhaltung trägt sie ein.")}</p>}
            {erklAn ? <><p className="mx-hint2" data-testid="stundenkonto-erklaerung">{erklaerung || (nichtGelesen ? NG : "")}</p>
              <button className="mx-lnk" data-anker="ma-stunden-konto-wochen" onClick={() => setWochenOffen(true)}>{tt("Welche Wochen?")}</button></>
              : <p className="mx-hint2">{tt(uebBleibt ? "Stand aus der Urlaubs-Verwaltung, nicht neu berechnet. „Verdrängt“: ein Urlaubstag, an dem du krank gemeldet warst, zählt nicht als Urlaub. Dein Übertrag aus dem Vorjahr bleibt dir. Er verfällt nur, wenn die Verwaltung dich vor dem 01.04. darauf hinweist." : "Stand aus der Urlaubs-Verwaltung, nicht neu berechnet. „Verdrängt“: ein Urlaubstag, an dem du krank gemeldet warst, zählt nicht als Urlaub. Übertrag aus dem Vorjahr verfällt am 31.03., wenn er bis dahin nicht genommen ist.")}</p>}
            {onUrlaub && <button className="mx-btn line full" data-anker="ma-stunden-urlaub" onClick={onUrlaub}>{SONNE}{tt("Urlaub beantragen")}</button>}
            {meldungAn && <button className="mx-btn line full" data-anker="ma-stunden-nachmelden-knopf" onClick={() => setMeldung({ typ: "nachmelden" })}>{KAL}{tt("Tag nachmelden")}</button>}
          </div>
          {meldungAn && <MeineMeldungen antraege={meineA} name={name} />}{buerotage}
        </section>
  );
  return (
    <div className="mq2-schirm" data-anker="mitarbeiter-stunden">
      <div className="mx-page mx-q-stunden">
        {breit ? (
          <>
            <div className="mx-col">{held}{ganzLeer ? leerKarte : verlauf}</div>
            <div className="mx-col">{kpis}{ganzLeer ? null : balken}{urlaub}</div>
          </>
        ) : platz && !ganzLeer ? <>{held}{kpis}{verlauf}{balken}{urlaub}</> : (
          <>{held}{kpis}{ganzLeer ? leerKarte : <>{balken}{verlauf}</>}{urlaub}</>
        )}
      </div>
      <Blatt offen={!!offen} onClose={() => setTagId(null)} label={tt("Tag")}>
        {offen && <TagBlatt r={offen} zu={!!zu[monthKey(offen.e.date)]} nurLesen={nurLesen} onClose={() => setTagId(null)}
          onPlan={onZuSchicht ? (abschnitt) => { setTagId(null); /* P002-9 : « Zeiten erfassen » vise la saisie d'Ist */ onZuSchicht(abschnitt === "ist" ? { ...offen.ziel, abschnitt } : offen.ziel); } : null}
          fremd={meldungAn ? fremdFuerZeile(offen, befund, name) : null} onReklamieren={meldungAn ? () => { setTagId(null); setMeldung({ typ: "reklamieren", r: offen, fremd: fremdFuerZeile(offen, befund, name) }); } : null} />}
      </Blatt>
      {erklAn && <Blatt offen={wochenOffen} onClose={() => setWochenOffen(false)} label={tt("Welche Wochen?")}>{/* M9 (02.12) Stundenkonto erklärt (hier : les semaines de teil.konto, aucune requête) */}
        {wochenOffen && <BlattKopf icon={UHR} c="gold" t={<span className="mx-q-ohne-trennung">{tt("Stundenkonto")} · {tt("Welche Wochen?")}</span>} s={`${sk.wochen} ${tt(sk.wochen === 1 ? "Woche" : "Wochen")} ${tt("mit Einsatz")} · ${zr.label}`} onClose={() => setWochenOffen(false)} />}
        {wochenOffen && <div className="mx-sh-b" data-anker="ma-stunden-konto-wochenliste">
          {kontoWo.length ? kontoWo.map((w) => (
            <div key={w.weekTag} className="mx-srow st" data-testid="stundenkonto-woche"><span className="mx-tx"><b>{tt("Mo.")} {w.montag ? `${p2(w.montag.getDate())}.${p2(w.montag.getMonth() + 1)}.${w.montag.getFullYear()}` : w.weekTag}</b>
              <small className="mx-q-umbruch">Soll {fmtH(w.soll)}{"\u00A0"}h · Ist {fmtH(w.ist)}{"\u00A0"}h · {tt("Gutschrift")} {nichtGelesen ? NG : <>{fmtH(w.gutschrift)}{"\u00A0"}h</>}</small>
              {w.wartet > 0 && <small className="mx-q-umbruch">{tt("wartet auf Prüfung")} {fmtH(w.wartet)}{"\u00A0"}h</small>}</span><b className="mx-hh">{nichtGelesen ? "–" : vz(w.diff)}</b></div>
          )) : leer("Noch keine Einsätze.")}
          <div className="mx-ul">
            <div className="mx-ur"><span>{tt("davon Gutschrift (Urlaub/Krank/Feiertag)")}</span><b>{nichtGelesen ? NG : `+${fmtH(gs.minuten)} h`}</b></div>
            <div className="mx-ur"><span>{tt("Summe der Wochen (nach Gutschrift)")}</span><b data-testid="stundenkonto-wochen-summe">{nichtGelesen ? NG : vz(kontoWo.reduce((s, w) => s + w.diff, 0))}</b></div>
            <div className="mx-ur sep"><span>{tt("Stundenkonto")} · {zr.label}</span><b className={nichtGelesen ? "" : saldo >= 0 ? "gr" : "mx-q-neg"}>{saldoTx}</b></div>
          </div>
        </div>}
      </Blatt>}
      {meldungAn && <Blatt offen={!!meldung} onClose={() => setMeldung(null)} label={tt(meldung && meldung.typ === "reklamieren" ? "Reklamieren" : "Tag nachmelden")}>
        {meldung && <BlattKopf icon={meldung.typ === "reklamieren" ? WARN : KAL} c="gold" t={tt(meldung.typ === "reklamieren" ? "Reklamieren" : "Tag nachmelden")}
          s={meldung.r ? `${meldung.r.d}., ${meldung.r.n}.${meldung.r.m}.${meldung.r.j} · ${meldung.r.site}` : tt("Ein Arbeitstag, der nicht im Plan steht")} onClose={() => setMeldung(null)} />}
        {meldung && meldung.typ === "nachmelden" && <NachmeldenForm heuteIso={heute} monatZu={(iso) => !!zu[String(iso || "").slice(0, 7)]} onMeldung={onMeldung} onFertig={() => { setMeldung(null); setMeineN((n) => n + 1); }} />}
        {meldung && meldung.typ === "reklamieren" && <ReklamierenForm r={meldung.r} datumIso={isoDay(meldung.r.e.date)} monatZu={!!zu[monthKey(meldung.r.e.date)]} fremd={meldung.fremd || null} sakraMaId={meldung.fremd ? ((maByName(sd, meldung.fremd.wer) || {}).id || null) : null} onMeldung={onMeldung} onFertig={() => { setMeldung(null); setMeineN((n) => n + 1); }} />}
      </Blatt>}
    </div>
  );
}

/** stdDaySheet(id) der Maquette */
export function TagBlatt({ r, zu, nurLesen = false, onClose, onPlan, onReklamieren = null, fremd = null }) {   // R10 : fremd = l'auteur d'une Ist saisie par un autre, seulement sous zeit:ist_bestreiten_1121
  const rowsK = [["Plan", r.plan, r.planNet], ...(r.src === "ist" ? [["Ist (bestätigt)", r.ist, r.net]] : r.src === "pruef" ? [["Ist (wird geprüft)", r.ist, r.gemeldetNet || r.net]] : []),
    ...(r.korr ? [["Abgerechnet", r.korr.text || r.korr.label || "", r.net]] : [])];
  const pausen = (PAUSENREGEL || []).map((x) => `ab ${x.h} Std. → ${x.min} Min.`).join(", ");
  // Sous la vue empruntée (nurLesen) : aucune invitation à saisir — seulement voir la Schicht dans le Plan (lecture).
  const fuss = nurLesen ? (onPlan ? <button className="mx-btn line" data-anker="ma-stunden-tag-lesen" onClick={onPlan}>{KAL}{tt("Im Plan öffnen")}</button> : null)
    : r.geplant ? <button className="mx-btn line" onClick={onPlan || undefined} disabled={!onPlan} title={onPlan ? "" : tt("Der Plan ist von hier aus nicht erreichbar")}>{KAL}{tt("Im Plan öffnen")}</button>    : r.gesperrt ? (onPlan ? <button className="mx-btn line" data-anker="ma-stunden-tag-geprueft" onClick={() => onPlan()}>{KAL}{tt("Im Plan öffnen")}</button> : null)   /* 30.11 : case geprüft — aucune saisie que la porte refuserait */
    : !r.istFehlt && !zu && !r.korr ? <button className="mx-btn line" onClick={onPlan ? () => onPlan("ist") : undefined} disabled={!onPlan} title={onPlan ? "" : tt("Der Plan ist von hier aus nicht erreichbar")}>{KAL}{tt("Im Plan öffnen, um die Zeiten zu korrigieren")}</button>
      : r.istFehlt && !zu ? <button className="mx-btn pri" onClick={onPlan ? () => onPlan("ist") : undefined} disabled={!onPlan} title={onPlan ? "" : tt("Der Plan ist von hier aus nicht erreichbar")}>{UHR}{tt("Zeiten erfassen")}</button> : null;
  return (<>
    <BlattKopf icon={UHR} c="gold" t={`${r.d}., ${r.n}.${r.m}.${r.j}`} s={`${r.site}${r.fn ? " · " + r.fn : ""}`} onClose={onClose} />
    <div className="mx-sh-b">
      <div className="mx-cmp">{rowsK.map(([a, b, n], i) => <div key={a} className={i === rowsK.length - 1 ? "on" : ""}><small>{tt(a)}</small><b>{fmtH(n)} h</b><span>{b}</span></div>)}</div>
      {r.korr && <div className="mx-info mx-q-klein"><b>{tt("Stunden vom Lohn-Manager abgerechnet")}</b><br />{[r.korr.text || r.korr.label, r.korr.ts ? dateLabel(new Date(r.korr.ts)) : ""].filter(Boolean).join(" · ")}</div>}{r.lohnKorr && <div className="mx-info mx-q-klein" data-testid="ma-stunden-lohn-korrigiert"><b>{tt(r.lohnKorr.label)}</b><br />{tt(r.lohnKorr.text)}</div>}{r.gesperrt && !r.geplant && <div className="mx-info mx-q-klein" data-testid="ma-stunden-geprueft">{tt(r.lesen || MA_IST_GEPRUEFT_LESEN)}</div>}{fremd && <div className="mx-info mx-q-klein" data-testid="ma-stunden-fremd">{tt("Erfasst von")} {fremd.wer}{fremd.kanal === "sakra" ? " (Sakra)" : ""}</div>}
      {r.istFehlt && <div className="mx-sd-warn sm">{WARN}<span>{r.src === "konstat" ? `${tt("Ist-Zeit fehlt")} · ${tt("zählt erst nach Prüfung")}` : r.src === "abgelehnt" ? tt("Deine Ist-Zeit wurde abgelehnt. Bitte trag sie neu ein, bis dahin zählt der Plan.") + (r.ablehnGrund ? ` ${tt("Grund")}: ${r.ablehnGrund}` : "") : tt(istFehltSatz({ datum: isoDay(r.e.date), von: r.e.von, bis: r.e.bis }))}</span></div>}{r.src === "pruef" && <div className="mx-info mx-q-klein" data-testid="ma-stunden-bis-pruefung">{tt(istPruefSatz({ seit: r.seit, istMin: r.gemeldetNet, planMin: r.planNet }))}</div>}
      {r.geplant && <div className="mx-info mx-q-klein">{tt("Geplant. Gezählt wird erst, wenn die Schicht vorbei ist.")}</div>}
      {zu && <div className="mx-info mx-q-klein">{tt(monatWort(r.e && monthKey(r.e.date), "Monat abgeschlossen: keine Änderung mehr möglich. Fehlt etwas, schreib der Lohnbuchhaltung in Team."))}</div>}
      <div className="mx-info mx-q-klein mx-q-leise">{tt("Pausen laut Pausenregel (Stammdaten, einstellbar)")}: {pausen}</div>
    </div>
    {/* T05 : « Reklamieren » sur une ligne d'un mois clos ou corrigée par le Lohn — seulement Schalter EIN (onReklamieren) */}
    {onReklamieren && !nurLesen && !r.geplant && (zu || r.korr || fremd) ? <div className="mx-sh-f">{fuss}<button className="mx-btn line" data-anker="ma-stunden-reklamieren-knopf" onClick={onReklamieren}>{WARN}{tt(fremd && !zu && !r.korr ? "Zeiten bestreiten" : "Reklamieren")}</button></div>
      : fuss && <div className="mx-sh-f">{fuss}</div>}
  </>);
}
