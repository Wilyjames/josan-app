// ============================================================
//  MA-DESIGN-2b · PLAN — die Rohkonvertierung (PlanBrut.jsx, retirée le 08.11 ; historique git) mit den echten
//  Daten von MaPlan (legacy/App.jsx). Klassen : die der Palette (mx-, unter
//  .maapp ; scripts/maquette (Skript md→mx)), Struktur : die der Konvertierung.
//
//  MaPlan behält ALLE seine Hooks und Funktionen ; nur sein Rendu kippt :
//  `return MQ2.plan ? <Plan k={…}/> : (<>…</>)`. Was MaPlan nur inline im
//  Render kann, steht in planGesten.js (gleiche Schreibwege).
//  Was die Palette zeigt und nirgends herkommt : leer + MQ2_MANQUE_PLAN.
// ============================================================
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react"; import { istUngelesen, UNGELESEN_TITEL } from "../../../lib/monatUngelesen1224.js";
import { useQuery } from "@tanstack/react-query";
import { useBreit } from "../breit.js"; import { maPlatzAn, tagErledigt } from "../../../lib/maPlatz1223.js";
import { Blatt } from "../Blatt.jsx";
import { tt } from "../../../i18n.js"; import { PlanGeoeffnetHinweis } from "../../ma-design/planGeoeffnet1224.js"; import DatumFeld from "../../../components/DatumFeld.jsx";
import { gleicherName, fmtH, slug } from "../../../lib/format.js";
import { DAYS, DAYS_S, dayDate, dateLabel, isoDay, isoWeek, monthKey, montagLokal } from "../../../lib/dates.js";
import { sakraOf, geplanteSchicht, isAbsent, buildICSWecker } from "../../../lib/woche.js"; import "../../../lib/homonymRestMaId.js";   /* AUDIT A1 : branche la porte maId de l'ICS (schichtenVonQuelleSetzen) */ import { sakraBinIch, istIchZelle } from "../../../lib/sakraMaId.js";   // n°148 (clé AUS)
import { downloadText } from "../../../lib/files.js";
import { funktionAnzeige, funktionsName, funktionsCode } from "../../../lib/funktionen.js";
import { psaFuer, safeFuer } from "../../../lib/psa.js";
import { schichtModell } from "../../../lib/planNachricht.js";
import { treffpunktTeile, treffpunktRoute, treffpunktOhneWort } from "../../../lib/treffpunkt.js";
import { normTel } from "../../../lib/format.js";
import { selbstAntwortErlaubt, uhrzeitMarke, uhrzeitMarkeGesehen } from "../../bestaetigung/logic.js";
import { lnKey, lnRecMitInhalt } from "../../ln/logic.js";
import { PDF_ACCEPT } from "../../../lib/dokument/nurPdf.js"; import { lnFotoPdfAn, LN_FOTO_ACCEPT } from "../../../lib/lnPapier.js"; import BautagebuchKnopf from "../../bautagebuch/components/BautagebuchKnopf.jsx";
import { WOCHENPLAN_KNOPF } from "../../ma/maPlanLogik.js";
import { kannNicht, dochKommen, standortSenden, ablehnen, praesenz, statusUhr, sakraMelden, lnEntfernen, fgKommen, fgAbsagen, fgProblem, kopieren, problemGrund, anwesenVon } from "./planGesten.js";
import { fahrgemeinschaftenRepository } from "../../fahrgemeinschaft/repository.js"; import { useFuhrpark } from "../../fuhrpark/hooks.js"; import { wagenDerFahrt } from "../../fahrgemeinschaft/wagenDerFahrt1223.js";
import { ablehnGrund, lnAblehnText } from "../stunden/gemeldet.js"; import { lnFehltSatz } from "../../ma/infoSatz.js"; import { fgDerSchicht } from "../../maHeute/logic.js"; import { schichtVorbei, schichtZuEnde, nachtLaeuft, rechtsErste, laeuftWort, zaehltImKopf } from "./vorbei.js"; import { istHM } from "../../../lib/bugs947/zeit.js"; import { nachVersandNurLesen, NACH_VERSAND_TEXT } from "../../einsatzsteuerung/nachVersandStreng.js";   // 22.11 (n°559) : « Bestätigen » suit le refus du serveur sous read_from["schicht:nach_versand_streng"] (« Ablehnen » reste : le serveur l'accepte)
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js"; import { maIstLage, MA_IST_GEPRUEFT_LESEN } from "../../zeitbefund/maLohnSicht.js";   // 30.11 : Istzeit Lohn → MA (affichage seul)
import { avKlasse, mq2StilEinsetzen } from "../stil.js"; import { planChatZiel } from "../../maTeamB1/planChatZiel.js";
import { wKeyNeu } from "../../bestaetigung/homonymSchluessel.js"; import { Emo } from "../Emo.jsx"; import { tagesStand, absageOffen, anwesenMerken } from "../../maHeute/tagesStand.js"; import { useSonstigeAntraege } from "../../antraege/hooks.js"; import { checkinRef, schichtStartIso } from "../../antraege/logic.js"; import { vorOrtZuFrueh } from "../../maHeute/vorOrtAb.js"; import { offeneAndereWochen } from "./andereWochen.js"; import WartetAufNetz from "../../../components/WartetAufNetz.jsx"; import { StatusHaken, StatusWort } from "../../antraege/components/StatusOffen.jsx";   // MA-1 23.12
import { useMitHandfahrten } from "../../fahrgemeinschaft/handfahrtenHeute1223.js"; import FgWartet from "../../fahrgemeinschaft/components/FgWartet.jsx"; import FahrerImPlan from "../../fahrgemeinschaft/components/FahrerImPlan1223.jsx"; import ZeitFeld from "../../../components/ZeitFeld.jsx"; import { standHalten, standWieder, zielGezeigt, zielMerken } from "../../ma-design/standHerkunft.js"; import { antwortFrist, istPrueft, nummern, nummernSatz } from "./infoZeilen.js"; import { AntwortenFehlen, PlanFehlt } from "../../ma-design/PlanFehlt.jsx"; import { antwortenUngelesen } from "../../../lib/antwortenUngelesen.js"; import { useLetzterPlan } from "../../ma-design/letzterPlan.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js"; import { freiUngewiss, planGanzUngelesen, planTagUngelesen, planZeitraumUngelesen } from "../../../lib/planUngelesen.js"; import { istBisAntwort } from "./istOffen.js"; import { EntzogeneSchichten } from "./EntzogeneSchichten.jsx"; import { wochenKnopfZeigen } from "./wochenKnopf.js"; import { verlasseneZeile, entzugZeile, schichtOrt } from "../../../lib/planung/bestaetigteSchichtSchutz.js";   // AUDIT2-1113 A2-ma-19 ; HF 19.11 planung:bestaetigte_schicht_schutz_1119 ; nuit 1121 ma:wochenplan_knopf_ehrlich_1121

/** Le motif d'un bouton désactivé en vue empruntée (title) ; vide sinon. */
const lesenGrund = (nurLesen) => (nurLesen ? tt(MA_ANSICHT_SPERRWORT) : "");
/** « 7:00 » → « 07:00 » : l'input time (ZeitFeld) ne lit que HH:MM. */
const hhmm = (v) => (/^\d:\d\d$/.test(String(v || "")) ? "0" + v : String(v || ""));

/** Was die Palette zeigt, hier aber leer bleibt (Server oder Anschluss fehlt). */
// eslint-disable-next-line react-refresh/only-export-components
export const MQ2_MANQUE_PLAN = Object.freeze([
  "Knopf « 📍 Ich bin vor Ort » (Check-in mit Zeitstempel, sonstige_antraege.checkins) : die Präsenz « vor Ort » schreibt state:anwesen + ma_checkin_status (D2) ; der Check-in-Zeitstempel bleibt bei Heute (checkinAusfuehren braucht den Antrags-Hook, A1)",
  "Avatare der Kollegen : Initialen, Farbe nach Reihenfolge (kein Profilbild am Plan)",
]);

const p2 = (n) => String(n).padStart(2, "0");
const I = ({ d, children }) => <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">{d ? <path d={d} /> : children}</svg>;
const CHEV = "m9 18 6-6-6-6";
const AUTO = <I><path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" /><path d="M3.5 12h17" /></I>;
const PIN = <I><path d="M12 21.5s7-6 7-11.8a7 7 0 0 0-14 0c0 5.8 7 11.8 7 11.8z" /><circle cx="12" cy="9.7" r="2.5" /></I>;
const INFO = <I><circle cx="12" cy="12" r="9.5" /><path d="M12 11v5.5M12 7.5h.01" /></I>;
const KAL = <I><rect x="3" y="4" width="18" height="18" rx="2.5" /><path d="M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2" /></I>;
// 09.11 : l icône cloche du pied n est plus dessinée (la tuile Push porte l émoticône de la maquette, 🔔/🔕 via <Emo>).
const TEL = <I d="M21.5 16.6v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6A19.6 19.6 0 0 1 1.8 4 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L7.7 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.9 1.9z" />;
const OK = <I d="M20 6 9 17l-5-5" />;
// 2c (inventaire n°24) : le trombone au trait de la feuille LN (plus 📎) ; le document = DOK, plus bas
const KLAMMER = <I d="m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9" />;
const KOPIE = <I><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></I>;
const WARN = <I><path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9.5v4M12 17h.01" /></I>;
const LEUTE = <I><path d="M16 20.5v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1.5" /><circle cx="9" cy="7.5" r="3.8" /><path d="M22 20.5v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.9 3.9 0 0 1 0 7.6" /></I>;
const KISTE = <I><path d="M21 8 12 3 3 8v8l9 5 9-5z" /><path d="M3 8l9 5 9-5M12 13v8" /></I>;
const DOK = <I><path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" /><path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" /></I>;
const FAHNE = <I><path d="M4.5 21.5V4M4.5 4h12.5l-2.2 4.2L17 12.5H4.5" /></I>;
// Croix du lien « Kann nicht » du panneau (.mx-sd-links), comme la palette (PlanBrut.jsx).
const KREUZ = <I d="M18 6 6 18M6 6l12 12" />;
const WERKZEUG = <I d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2 2 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />;
const ROUTE = <I d="M3.5 11 21 3l-8 17.5-2-7.5z" />;
const UHR = <I><circle cx="12" cy="12" r="9.5" /><path d="M12 6.5V12l3.5 2" /></I>;
const WT = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
// Avatarfarbe JE PERSON (stabil auf allen Karten) : Nummer am Namensende, sonst Prüfsumme,
// über fünf Jetons der Palette — so dass MA-14 blau, 15 grün, 16 violett, 17 grün, 18 braun wie im Bild.
const AV = ["--st-ok", "--lila", "--st-ok", "--st-warn", "--st-info"];
// eslint-disable-next-line react-refresh/only-export-components
export const avFarbe = (n) => {
  const s = String(n || "");
  const z = s.match(/(\d+)\s*$/);
  const k = z ? +z[1] : [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return `var(${AV[k % AV.length]})`;
};
// Ziffer im Avatar : var(--flaeche) kippt mit dem Thema wie die Statusjetons (hell : weiß auf
// dunklem Grund ; dunkel : dunkel auf Pastell) — fest weiß wäre im Dunkelmodus unlesbar.
// padding 0 : die alte globale Regel « .sm{padding:9px 13px} » (styles.js) trifft den
// Palette-Modifikator .mx-av.sm und schob die Ziffer aus dem Kreis — an 1b gemeldet.

/** Kürzel im Avatar : Zahl am Ende des Namens (MA-14 → 14), sonst Initialen. */
// eslint-disable-next-line react-refresh/only-export-components
export const kuerzel = (n) => {
  const s = String(n || "").trim();
  const z = s.match(/(\d+)\s*$/);
  if (z) return z[1];
  return s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0].toUpperCase()).join("") || "?";   // revue 11.11 : caractère entier (émoji)
};

/** Status der Karte → [Kartenklasse, Pastillenfarbe, Wort] (Palette : st-g/b/o/p/x). */
// eslint-disable-next-line react-refresh/only-export-components
export function kartenStatus(e, bst, { vorbei = false, heute = false, abw = null } = {}) {
  if (bst && bst.st === "ungelesen") return ["p", "p", "Antwort nicht geladen"]; if (bst && bst.st === "entzogen") return ["p", "p", "nicht mehr eingeplant"]; if (!e.wirk.zaehlt && !e.unbestaetigt) return ["x", "r", e.wirk.label || "Storniert"]; if (abw) return ["p", "o", typeof abw === "string" ? abw : "abwesend"];   // audit 10.11 Urlaub M4 : un jour d'absence accordée (Urlaub, Krank — `buildAbsences`, la même table que « nächste Schicht » et la Bestätigung) se DIT sur la carte, jamais « bestätigt »
  if (vorbei) return ["p", "p", "vorbei"];
  const st = (bst && bst.st) || "offen";
  if (st === "laedt") return ["p", "p", "wird geladen …"]; if (st === "bestaetigt") return ["g", "g", heute ? "heute · bestätigt" : "bestätigt"];
  if (st === "geaendert") return ["b", "b", "neu zu bestätigen"];
  if (st === "abgelehnt") return ["x", "r", "abgelehnt"];
  if (st === "pendeln") return ["o", "o", "unsicher"];
  return ["o", "o", "offen"];
}



const MON = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."];
/** « 09. – 15. Nov. 2026 » (über den Monatswechsel : « 30. Nov. – 06. Dez. 2026 »). */
// eslint-disable-next-line react-refresh/only-export-components
export const spanne = (a, b) => {
  if (!a || !b) return "";
  const m = (d) => tt(MON[d.getMonth()]);
  return a.getMonth() === b.getMonth()
    ? `${p2(a.getDate())}. – ${p2(b.getDate())}. ${m(b)} ${b.getFullYear()}`
    : `${p2(a.getDate())}. ${m(a)} – ${p2(b.getDate())}. ${m(b)} ${b.getFullYear()}`;
};

/** « 07:00-16:00 » → « 07:00 – 16:00 » (Schreibweise der Palette). */
// eslint-disable-next-line react-refresh/only-export-components
export const zeit = (u) => String(u || "").replace(/\s*-\s*/, " – ");

const nacht = (e) => !!(e.von && e.bis && e.bis < e.von);
// audit 11.11 : `kopieren` vit dans planGesten.js — « Kopiert » seulement une fois le texte pris par le presse-papiers
// (avant : dit tout de suite, même refusé ; sans presse-papiers, le bouton ne répondait pas).

export function Plan({ k }) {
  mq2StilEinsetzen();
  const { data, name, me, week, wi, abs, toast, nurLesen, wocheFreigegeben, eins, all, best, bstBusy, karten,
    nurUnbest, setNurUnbest, antworte, wocheOk, total, notif, askNotif, zuWoche, hinweise, schichtZiel } = k;
  const [offen, setOffen] = useState(null);       // id der Schicht im Blatt
  const [notfall, setNotfall] = useState(false); useEffect(() => { anwesenMerken(me && me.id, k.anwesen); }, [me, k.anwesen]);
  const andere = useMemo(() => offeneAndereWochen({ data, name, maId: (me && me.id) || "", wi, abs }), [data, name, me, wi, abs, best.conf2]);   // MA-1 : la pastille du Plan compte aussi les semaines suivantes — dire lesquelles
  const breit = useBreit(), platz = !breit && maPlatzAn(); usePlanUngelesen(); useLetzterPlan({ data, name, meId: (me && me.id) || "", nurLesen, woche: (week && week.tag) || "" });   // MA-3 (23.12) : une semaine pas lue n'est pas une semaine libre
  const antwortFehlt = antwortenUngelesen(), [selbst, setSelbst] = useState(false);
  const wochenDa = (data && data.weeks) || [], fehlt = planGanzUngelesen(wochenDa) || planTagUngelesen(wochenDa) || planZeitraumUngelesen(wochenDa, new Date(), new Date(new Date().getTime() + 21 * 864e5)) ? <PlanFehlt meId={(me && me.id) || ""} /> : antwortFehlt ? <AntwortenFehlen /> : null;   // MA-1 24.12 : une semaine pas lue n'est pas une semaine libre
  // Deep-link der Glocke (wie MaPlan) : das Ziel öffnet sein Blatt, einmal je Ziel (t).
  const [zielT, setZielT] = useState(() => (zielGezeigt(schichtZiel) ? schichtZiel.t : null)); useEffect(() => { if (schichtZiel && schichtZiel.t === zielT) zielMerken(schichtZiel); }, [schichtZiel, zielT]); const [zielIst, setZielIst] = useState(null);   // P002-9 : la Schicht dont la saisie d'Ist est demandée (Stunden)
  const [zielPsa, setZielPsa] = useState(null); const [zielLn, setZielLn] = useState(null);   // V-19 (ba-01) : Heute « PSA & Kleidung bestätigen » → la section PSA ouverte et montrée
  if (schichtZiel && schichtZiel.block != null && schichtZiel.t !== zielT) {
    setZielT(schichtZiel.t);
    const e = eins.find((x) => x.block === schichtZiel.block && x.tag === schichtZiel.tag);
    if (e) { setOffen(e.id); setZielIst(schichtZiel.abschnitt === "ist" ? e.id : null); setZielPsa(schichtZiel.abschnitt === "psa" ? e.id : null); setZielLn(schichtZiel.abschnitt === "ln" ? e.id : null); }
  }

  useEffect(() => { const w = standWieder("plan.wi", wi); if (w !== wi && typeof zuWoche === "function") zuWoche(w - wi); }, []); useEffect(() => { standHalten("plan.wi", wi); }, [wi]); // eslint-disable-line react-hooks/exhaustive-deps -- h98 : revenu du Zwilling, la semaine d'avant
  const heuteIso = isoDay(new Date());
  const monday = week ? montagLokal(week.monday) : null;
  const kwNr = monday ? isoWeek(monday) : null;
  const sonntag = week ? dayDate(week.monday, 6) : null;
  const montag = week ? dayDate(week.monday, 0) : null;
  const dieseWoche = !!(montag && sonntag && isoDay(montag) <= heuteIso && heuteIso <= isoDay(sonntag));
  const vorbeiWoche = !!(sonntag && isoDay(sonntag) < heuteIso);
  const ns = week ? best.neueSeit() : { neue: [] };
  const neuIds = new Set((ns.neue || []).map((e) => e.id));
  // un bouton désactivé dit pourquoi (B.rouges, audit-knopf-ohne-grund) : `gesperrt` est le MOTIF, vide si libre
  const gesperrt = nurLesen ? tt(MA_ANSICHT_SPERRWORT) : !wocheFreigegeben ? tt("Diese Woche ist noch nicht freigegeben")
    : bstBusy ? tt("Wird gespeichert …") : "";
  const autoTage = eins.filter((e) => e.auto && geplanteSchicht(e)).length;
  const verlassenKopf = eins.filter((e) => zaehltImKopf(e, week) && verlasseneZeile(week, e)); const geplantN = eins.filter((e) => zaehltImKopf(e, week)).length - verlassenKopf.length; const kopfMin = verlassenKopf.length ? total - verlassenKopf.reduce((s, e) => s + (e.net || 0), 0) : total;   // wie Stunden : storniert oder vergangen-unbestätigt zählt nicht (P008-1) ; HF 20.11 : la ligne « verlassen » (AN seulement) ne compte ni en Schichten ni en heures

  const bstVon = (e) => (verlasseneZeile(week, e) ? { st: "entzogen", sperre: "entzogen", zeile: entzugZeile(schichtOrt({ week, bi: e.block, d: e.tag }), tt) } : best.laedt ? { st: "laedt", sperre: "laedt" } : antwortFehlt && (best.statusVon(e) || {}).st === "offen" ? { st: "ungelesen", sperre: "ungelesen" } : { ...best.statusVon(e),   // HF 20.11 : la ligne « verlassen » (retiré sans renvoi, weltFuerMa) — sous AN, état retiré, aucune réponse
    sperre: !wocheFreigegeben ? "plan" : !selbstAntwortErlaubt(e, week.monday) ? "vorbei" : nachVersandNurLesen(week, e) ? "nach_versand" : null });   // 22.11 · M8 (n°559, repris de m3/t40-p25-cma-1114) : à "an", la case en lecture seule (weltFuerMa → nurLesenIds : Schicht ajoutée après l'envoi, jour passé) garde « Ablehnen »/« Noch unsicher » (le juge serveur ne refuse que « bestaetigt »), « Bestätigen » désactivé avec NACH_VERSAND_TEXT (refus 42501) ; ne compte pas dans « warten » ; AUS : nachVersandNurLesen rend false, rien ne change
  const abwesend = (e) => !!(abs && isAbsent(abs, name, dayDate(week.monday, e.tag)));
  const sm = (e) => schichtModell(e, { week, eins: all, name, sd: data.stammdaten, wi, hinweise, wochen: data.weeks });
  const ics = () => {
    downloadText(`Josan_Schichten_${slug(name)}.ics`, buildICSWecker(name, data, hinweise, { maId: me && me.id }), "text/calendar");   // AUDIT A1 : la personne par son maId, pas l'homonyme
    toast(tt("Kalender geladen"));
  };

  const kopf = week && (
    <div className="mx-wk">
      <button className="mx-ib mx-q-wkziel" aria-label={tt("Vorherige Woche")} disabled={wi === 0} title={wi === 0 ? tt("Keine frühere Woche im Plan") : tt("Vorherige Woche")} onClick={() => zuWoche(-1)}><I d={CHEV} /><span className="mx-q-sr">{tt("Vorherige Woche")}</span></button>
      {" "}
      <span className="mx-wk-c mx-q-wk">
        <b>KW {kwNr}{dieseWoche ? <>{" "}<i>{tt("diese Woche")}</i></> : vorbeiWoche ? <>{" "}<i>{tt("vorbei")}</i></> : null}</b>
        <small>{spanne(montag, sonntag)}{geplantN && !antwortFehlt ? ` · ${geplantN}\u00a0${geplantN === 1 ? tt("Einsatz") : tt("Einsätze")} · ${fmtH(kopfMin)} Std.` : ""}</small>
      </span>
      {" "}
      <button className="mx-ib mx-q-wkziel" aria-label={tt("Nächste Woche")} disabled={wi >= data.weeks.length - 1} title={wi >= data.weeks.length - 1 ? tt("Keine spätere Woche im Plan") : tt("Nächste Woche")} onClick={() => zuWoche(1)}><I d={CHEV} /><span className="mx-q-sr">{tt("Nächste Woche")}</span></button>
    </div>
  );

  // MA-RECETTE D21 : la semaine d'aujourd'hui n'a pas été lue → l'hôte montre la plus ancienne (juillet). On le dit, et les semaines lues restent à une touche.
  if (week && !selbst && !schichtZiel && planTagUngelesen(data.weeks)) {
    const morgen = data.weeks.findIndex((w) => w && isoDay(dayDate(w.monday, 0)) > heuteIso), ziel = morgen >= 0 ? morgen : data.weeks.length - 1;
    return <div data-anker="ma-plan"><div className="mx-page">{fehlt}<button type="button" className="mx-btn line full" data-anker="ma-plan.andere-wochen" onClick={() => { setSelbst(true); if (ziel !== wi) zuWoche(ziel - wi); }}>{tt("Andere Wochen ansehen")}</button></div></div>;
  }
  if (!week) return <div data-anker="ma-plan"><div className="mx-page">{fehlt || <Leer onProfil={k.nurLesen ? null : k.onProfil || null} />}</div></div>;
  if (!eins.length && ![0, 1, 2, 3, 4, 5, 6].some((d) => isAbsent(abs, name, dayDate(week.monday, d)))) {
    // 09.11 2c (Proprietaire en prod : « c'est trop moche » — une carte seule puis un grand vide) : la semaine reste une
    // SEMAINE. En tête un résumé court (« KW 46 · keine Einsätze » + « Meine Verfügbarkeit »), puis les 7 jours au dessin
    // des jours libres du Plan (mx-pd free), aujourd'hui marqué, l'absence ou la Verfügbarkeit du Profil quand l'app la
    // connaît (k.verf, état « state:verf »). Au bureau, le résumé tient la colonne de droite. Rien d'inventé.
    const verfMa = (k.verf && me && k.verf[me.id]) || {};
    const ungewiss = antwortFehlt || freiUngewiss(wochenDa, montag);
    const kurz = fehlt || (ungewiss ? <PlanFehlt meId={(me && me.id) || ""} /> : null) || <LeerKw.Provider value={kwNr}><Leer onProfil={k.nurLesen ? null : k.onProfil || null} /></LeerKw.Provider>;
    return (
      <div data-anker="ma-plan"><div className="mx-page mx-q-plan mx-q-leerwoche">
        <div className="mx-col">
          {kopf}<EntzogeneSchichten week={week} conf2={best.conf2} name={name} maId={me && me.id} />
          {!breit && kurz}
          <div className="mx-pl-days" data-anker="ma-plan-leerwoche">
            {DAYS.map((_, d) => {
              const dd = dayDate(week.monday, d); const iso = dd ? isoDay(dd) : "";
              const a = isAbsent(abs, name, dd); const v = VERF_TAG[verfMa[iso]];
              return (
                <div key={d} className="mx-pd free">
                  <span className={"mx-pd-d" + (iso === heuteIso ? " td" : "")}><small>{tt(DAYS_S[d])}</small><b>{dd ? p2(dd.getDate()) : "–"}</b></span>
                  <div className="mx-pd-c"><div className="mx-pd-free">{a ? tt(a) : ungewiss ? "–" : tt("frei")}{!a && v && <span className={"mx-q-vtag " + v[1]}>{v[0]} {tt(v[2])}</span>}</div></div>
                </div>
              );
            })}
          </div>
        </div>
        {breit && <div className="mx-col">{kurz}</div>}
      </div></div>
    );
  }
  // « N Schichten warten auf deine Antwort » : jede Karte, die eine Antwort braucht
  // (offen, unsicher, geändert) — « Wochenplan bestätigen » (Wortlaut 558) nimmt fällige UND geänderte.
  const wartend = karten.filter((e) => { const b = bstVon(e); return !b.sperre && geplanteSchicht(e) && !abwesend(e) && ["offen", "geaendert", "pendeln"].includes(b.st); }).length;
  const faellig = best.laedt || antwortFehlt ? 0 /* A1 23.12 : réponses pas encore lues → ni compte ni bouton, sinon « 3 Schichten warten » clignote sur une semaine déjà confirmée */ : best.faellige.length ? Math.max(wartend, best.faellige.length) : wartend;
  const gewaehlt = offen ? eins.find((e) => e.id === offen) : null;
  // Bureau : ohne Wahl steht rechts die erste Schicht, die eine Antwort braucht, sonst die Nachtschicht, die noch läuft, sonst heute, sonst die erste.
  const rechts = breit ? (gewaehlt || rechtsErste(karten, { wartet: (e) => ["offen", "geaendert", "pendeln"].includes(bstVon(e).st) && !bstVon(e).sperre && geplanteSchicht(e),
    laeuft: (e) => nachtLaeuft(e, week) && geplanteSchicht(e), heute: (e) => isoDay(dayDate(week.monday, e.tag)) === heuteIso })) : null;
  const offenE = breit ? null : gewaehlt;

  return (
    <div data-anker="ma-plan">
      <div className="mx-page mx-q-plan">
        <div className="mx-col">
        {kopf}{fehlt}<EntzogeneSchichten week={week} conf2={best.conf2} name={name} maId={me && me.id} />
        {faellig > 0 && (
          <div className="mx-wk-b">
            {INFO}
            <span>
              <b>{faellig} {faellig === 1 ? tt("Schicht wartet auf deine Antwort") : tt("Schichten warten auf deine Antwort")}</b>
              <small>{!wocheFreigegeben ? tt("Der Plan ist noch nicht freigegeben.") : antwortFrist(karten.filter((e) => { const b = bstVon(e); return !b.sperre && geplanteSchicht(e) && !abwesend(e) && ["offen", "geaendert", "pendeln"].includes(b.st); }).map((e) => ({ tag: dayDate(week.monday, e.tag), uhrzeit: e.uhrzeit }))) || tt("Die Einsatzleitung sieht deine Antwort sofort.")}</small>
            </span>
            {wochenKnopfZeigen(best, week, abwesend) && <button className="mx-btn pri" disabled={!!gesperrt} title={gesperrt} onClick={wocheOk}>✓✓ {tt(WOCHENPLAN_KNOPF)}</button>}{/* Wortlaut 558 ③ (ba-01) : le geste de la semaine dit toujours « Wochenplan bestätigen » ; après un update il ne confirme que l'update (best.wocheBestaetigen) */}
          </div>
        )}
        {(antwortFehlt ? [] : andere).map((w) => (
          <div className="mx-nub mx-q-andere-wo" key={w.wi}><button className="mx-lnk" data-anker="ma-plan.andere-woche" data-wi={w.wi} onClick={() => zuWoche(w.wi - wi)}>
            KW {w.kw}: {w.n} {w.n === 1 ? tt("Schicht wartet auf deine Antwort") : tt("Schichten warten auf deine Antwort")} ›</button><p className="mx-hint2">{antwortFrist(w.schichten)}</p></div>))}
        {(faellig > 0 || nurUnbest) && (
          <div className="mx-nub">
            <button className="mx-lnk" aria-pressed={nurUnbest} onClick={() => setNurUnbest((v) => !v)}>
              {nurUnbest ? tt("Alle zeigen") : tt("Nur unbestätigte zeigen")}
            </button>
          </div>
        )}
        {me && me.start && autoTage > 0 && (
          <div className="mx-car-b">
            {AUTO}
            <span>{tt("Du fährst diese Woche")}{" "}<b>{autoTage}×</b>{" "}· {tt("Fahrzeug-Start:")}{" "}<b>{me.start}</b></span>
          </div>
        )}
        <div className="mx-pl-days">
          {DAYS.map((_, d) => {
            const dd = dayDate(week.monday, d);
            const iso = dd ? isoDay(dd) : "";
            const heute = iso === heuteIso;
            const liste = karten.filter((e) => e.tag === d);
            const a = isAbsent(abs, name, dd);
            const kopfTag = (
              <span className={"mx-pd-d" + (heute ? " td" : "")}><small>{tt(DAYS_S[d])}</small><b>{dd ? p2(dd.getDate()) : "–"}</b></span>
            );
            if (!liste.length) {
              if (nurUnbest && !a) return null;
              return (
                <div key={d} className="mx-pd free">
                  {kopfTag}
                  <div className="mx-pd-c"><div className="mx-pd-free">{a ? tt(a) : tt("frei")}</div></div>
                </div>
              );
            }
            return (
              <div key={d} className="mx-pd">
                {kopfTag}
                <div className="mx-pd-c">
                  {liste.map((e) => (
                    <Karte key={e.id} e={e} d={d} heute={heute} vorbei={schichtVorbei(e, week)} sel={!!(rechts && rechts.id === e.id)} k={k}
                      bst={bstVon(e)} m={sm(e)} abw={abwesend(e)} neu={neuIds.has(e.id)} gesperrt={gesperrt}
                      onOpen={() => setOffen(e.id)} antworte={antworte} platz={platz} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {" "}
        <div className="mx-pl-foot">
          {/* 09.11 Proprietaire (« Wecker, Push usw. doit être corrigé ») : UNE image par tuile (l'émoticône de la maquette, plus l'icône en double), le mot entier dessous */}
          <button onClick={ics} data-anker="ma-plan.wecker"><Emo z="⏰" /><span>{tt("Wecker laden (.ics)")}</span></button>
          <button aria-pressed={notif === "aktiv"} onClick={askNotif} disabled={nurLesen} title={notif === "aktiv" ? tt("Testnachricht senden") : lesenGrund(nurLesen)} data-anker="ma-plan.push"><Emo z={notif === "aktiv" ? "🔔" : "🔕"} /><span>{notif === "aktiv" ? tt("Push ist aktiv") : notif === "verweigert" ? tt("Push blockiert") : tt("Push aufs Handy")}</span></button>
          <button onClick={() => setNotfall(true)}>{TEL}{tt("Notfall")}</button>
        </div>
        <PlanGeoeffnetHinweis />{/* JUMEAU-1 24.12. : la personne sait que le bureau voit l'heure d'ouverture (clé ma:plan_geoeffnet_1224, AUS : rien) */}
        {k.josanZeile}{/* « LN fehlt » (k.lnZeile) : doublon de Heute (Noch offen · Dringend) — masqué ici (A, 08.11), le repli MaPlan le garde */}
        {/* sakraTeil (Zeiterfassung — mein Team) : dans le Schichtblatt de la Schicht du jour où l'on est Sakra (plan.png n'a rien sous la semaine) */}
        </div>
        {rechts && (
          <div className="mx-col">
            <div className="mx-card" data-anker="ma-plan-detail">
              <SchichtBlatt key={rechts.id} e={rechts} k={k} istZiel={zielIst === rechts.id} psaZiel={zielPsa === rechts.id} lnZiel={zielLn === rechts.id} bst={bstVon(rechts)} m={sm(rechts)} abw={abwesend(rechts)}
                gesperrt={gesperrt} onNotfall={() => setNotfall(true)} />
            </div>
          </div>
        )}
      </div>
      <Blatt offen={!!offenE} onClose={() => setOffen(null)} label={tt("Schicht")}>
        {offenE && <SchichtBlatt e={offenE} k={k} istZiel={zielIst === offenE.id} psaZiel={zielPsa === offenE.id} lnZiel={zielLn === offenE.id} bst={bstVon(offenE)} m={sm(offenE)} abw={abwesend(offenE)}
          gesperrt={gesperrt} onClose={() => setOffen(null)} onNotfall={() => { setOffen(null); setNotfall(true); }} />}
      </Blatt>
      <Blatt offen={notfall} onClose={() => setNotfall(false)} label={tt("Notfall")}>
        {notfall && <NotfallBlatt k={k} onClose={() => setNotfall(false)} />}
      </Blatt>
      <ProblemBlatt k={k} />
      <LnBlatt k={k} />
    </div>
  );
}

/** « Meine Verfügbarkeit » (une seule source pour les deux formes de la semaine vide). */
function VerfKnopf({ onProfil }) {
  return <>{onProfil && <button className="mx-btn line mx-q-verf" data-anker="ma-plan-verfuegbarkeit" onClick={() => onProfil("ma-verfuegbarkeit")}>{KAL}{tt("Meine Verfügbarkeit")}</button>}</>;
}

/** Semaine vide : « Meine Verfügbarkeit » ouvre la Verfügbarkeit du Profil, par le chemin de Heute (« Verfügbarkeit
 *  pflegen » → onProfil("ma-verfuegbarkeit"), App.jsx) ; sans chemin (onProfil absent), le bouton n'est pas montré. */
function Leer({ onProfil = null }) {
  const kw = useContext(LeerKw);
  if (kw != null) return <LeerKurz kw={kw} onProfil={onProfil} />;
  return (
    <div className="mx-card mx-pl-empty">
      <span className="mx-tic mx-q-gold">{KAL}</span>
      <b>{tt("Diese Woche hast du keine Einsätze.")}</b>
      <small>{tt("Sobald die Einsatzplanung dir den Plan schickt, steht die Woche hier. Bis dahin: trag im Profil ein, wann du kannst.")}</small>
      <VerfKnopf onProfil={onProfil} />
    </div>
  );
}

/** La KW de la semaine vide (posée par le Plan) : Leer prend alors sa forme courte, en tête des 7 jours. */
const LeerKw = createContext(null);

/** La Verfügbarkeit du Profil (ProfilMaquette VST) : « plus » et « nein » se disent ; « frei » (par défaut) ne s'écrit pas. */
const VERF_TAG = { plus: ["✚", "b", "möchte gern arbeiten"], nein: ["✕", "r", "nicht verfügbar"] };

/** Semaine vide, en tête : court, une ligne de titre, le mot de la planification, « Meine Verfügbarkeit ». */
function LeerKurz({ kw, onProfil = null }) {
  return (
    <div className="mx-card mx-q-leer" data-anker="ma-plan-leer">
      <span className="mx-tic mx-q-gold">{KAL}</span>
      <span className="mx-q-leer-t">
        <b>{kw ? `KW ${kw} · ` : ""}{tt("keine Einsätze")}</b>
        <small>{tt("Sobald die Einsatzplanung dir den Plan schickt, steht die Woche hier.")}</small>
      </span>
      <VerfKnopf onProfil={onProfil} />
    </div>
  );
}

function Avatare({ m, name }) {
  const leute = [{ name, du: true }, ...((m && m.team) || [])].slice(0, 4);
  return (
    <span className="mx-avs">
      {leute.filter((p) => !p.du).map((p) => (
        <span key={p.name} className={"mx-av sm " + avKlasse(p.name)}>{kuerzel(p.name)}</span>
      ))}
    </span>
  );
}

/** « 200 HELFER · Helfer » : la qualification, puis le nom de la fonction (catalogue), comme dk-plan.png. */
// eslint-disable-next-line react-refresh/only-export-components
export const mitFunktionsName = (fn, zweit) => {
  const a = funktionAnzeige(fn, zweit); const n = zweit ? "" : funktionsName(funktionsCode(fn));
  return n && !a.includes("·") ? `${a} · ${n}` : a;
};

/** Une Absage n'a de sens que sur une Schicht qui est encore la sienne. */
const dieAbsageZaehlt = (bst) => !!bst && !["abgelehnt", "entzogen"].includes(bst.st);

export function Karte({ e, d, heute, vorbei, sel, k, bst, m, abw, neu, gesperrt, onOpen, antworte, platz = false }) { // exportée pour le banc de comportement (revue 11.11)
  const { week, data, all, name, ist, lnState, setLnForm, nurLesen } = k;   // M3 08.12 : setLnState, toast ne servaient qu'au « digital ✓ » retiré
  const [kl, pc, wort0] = kartenStatus(e, bst, { vorbei, heute, abw }), wort = laeuftWort(wort0, !vorbei && nachtLaeuft(e, week));   // M3 08.12 : « digital ✓ » retiré (ordre de la propriétaire : digital n'existe plus)
  const sak = sakraOf(week, e.block, d, data.stammdaten, all);
  const storno = kl === "x" && !e.wirk.zaehlt;
  const marke = bst.st === "bestaetigt" ? uhrzeitMarke(bst, e) : null;
  const tp = treffpunktTeile(e.tp).text; const absage = abw || vorbei || !dieAbsageZaehlt(bst) ? null : absageOffen({ msgs: k.msgs, maId: k.me && k.me.id, baustelle: e.baustelle, tagText: dateLabel(dayDate(week.monday, d)), bst });   // MA-1 : « Kann nicht » laisse une trace
  const nein = bst.st === "abgelehnt";   // MA-1 : une Schicht refusée garde ses heures, et dit que c'est lui
  const antwortBar = !abw && !vorbei && geplanteSchicht(e) && (!bst.sperre || bst.sperre === "nach_versand") && ["offen", "geaendert", "pendeln"].includes(bst.st); const okSperre = bst.sperre === "nach_versand" && !gesperrt ? tt(NACH_VERSAND_TEXT) : gesperrt;   // 22.11 (n°559) : seul « Bestätigen » est refusé après l'envoi
  const lnRec = lnRecMitInhalt(lnState[lnKey(week.tag, e.block, d)]);
  // Heute erst nach Schichtende (plan.png : 10:00, Schicht 07:00–16:00 → keine LN-Zeile) ; ohne Endzeit wie bisher.
  const bisMin = /^(\d{1,2}):(\d{2})$/.exec(String(e.bis || "")), vonMin = /^(\d{1,2}):(\d{2})$/.exec(String(e.von || ""));
  const jetzt = new Date(), jetztM = jetzt.getHours() * 60 + jetzt.getMinutes();
  const heuteVorbei = !bisMin || (vonMin && +bisMin[1] * 60 + +bisMin[2] <= +vonMin[1] * 60 + +vonMin[2]) ? !bisMin : +bisMin[1] * 60 + +bisMin[2] <= jetztM;
  const lnZeile = !storno && !abw && (vorbei || (heute && heuteVorbei)) && geplanteSchicht(e) && (!sak || sakraBinIch(sak, { eins: all, block: e.block, tag: d }, name, k.me && k.me.id)) && bst.st !== "entzogen";   // HF 20.11 (M3) : ligne « verlassen » (AN) — pas de ligne LN, comme « Nach der Schicht » (heure du retrait inconnue)
  const istRec = ist[e.id];
  const fz = m.fahrzeug || {};
  // ma:platz_1223 : un jour passé où plus rien n'attend tient sur deux lignes ; le toucher ouvre la même feuille.
  if (platz && !absage && !marke && !bst.zeile && tagErledigt({ vorbei, heute, zaehlt: e.wirk.zaehlt, st: bst.st, ist: istRec, lnZeile, ln: lnRec })) return (
    <div id={`mcard-${e.block}-${e.tag}`} className={`mx-sc st-${kl}${sel ? " sel" : ""}`} data-platz="kurz">
      <button className="mx-sc-m" data-anker="ma-plan-karte" onClick={onOpen}>
        <span className="mx-sc-t"><b>{zeit(e.uhrzeit)}</b><span className={`mx-stc ${pc}`}>{tt(wort)}</span></span>{" "}
        <span className="mx-sc-s">{e.baustelle}</span>{" "}
        <span className="mx-hint2">{"✓ "}{tt("Ist bestätigt")}{lnZeile ? ` · ✓ ${tt("LN")} ${tt("geprüft")}` : ""}</span>
      </button>
    </div>
  );
  return (
    <div id={`mcard-${e.block}-${e.tag}`} className={`mx-sc st-${kl}${heute && !storno ? " today" : ""}${sel ? " sel" : ""}`}>
      <button className="mx-sc-m" data-anker="ma-plan-karte" onClick={onOpen}>
        <span className="mx-sc-t">
          {storno && !nein ? <span className="mx-fnc">{e.funktion}</span> : <b>{zeit(e.uhrzeit)}</b>}
          {nacht(e) && <i className="mx-nt">{tt("Nacht")}</i>}
          {e.kritisch && <i className="mx-kr">{WARN}{tt("kritisch")}</i>}
          <span className={`mx-stc ${pc}`}>{tt(wort)}</span>
        </span>
        {" "}
        <span className={"mx-sc-s" + (storno ? " x" : "")}>{e.baustelle}</span>{bst.zeile ? <span className="mx-q-ws-leer" data-anker="ma-plan.entzogen-karte">{bst.zeile}</span> : null}
        {" "}
        {absage ? <span className="mx-sc-ch" data-anker="ma-plan.absage-offen"><WartetAufNetz schluessel="state:msgs" id={absage.id} klasse="">{tt("Absage gemeldet")} {statusUhr(absage.ts)} · {tt("die Einsatzleitung plant um")}</WartetAufNetz></span> : null}
        {storno && nein ? (
          <span className="mx-sc-ch mx-q-leise"><WartetAufNetz schluessel="state:conf2" id={wKeyNeu(week.tag, name, k.me && k.me.id)} klasse="" wort="Noch nicht gesendet. Die Einsatzleitung weiß es, sobald wieder Netz da ist.">{tt("Du hast abgelehnt. Die Einsatzleitung plant um.")}</WartetAufNetz></span>
        ) : storno ? (
          <span className="mx-sc-ch mx-q-leise">{tt("Kein Einsatz an diesem Tag.")} · {tt("kein Leistungsnachweis nötig")}</span>
        ) : (
          <>
            <span className="mx-sc-k mx-q-kunde">
              <span className={"mx-fnc" + (m.voll ? " v" : "")}>{e.funktion}</span>
              <span>{m.voll && m.kunde ? <>{m.kunde}{m.anr ? <>{" · "}<span className="mx-q-anr">{m.anr}</span></> : null}</> : sak && !sakraBinIch(sak, { eins: all, block: e.block, tag: d }, name, k.me && k.me.id) ? <>{tt("Sakra:")} {sak.name} <Emo z="⭐" /></> : sak ? <>{tt("du bist Sakra")} <Emo z="⭐" /></> : ""}</span>
            </span>
            {marke && !uhrzeitMarkeGesehen(marke) && (
              <span className="mx-sc-ch uhr"><Emo z="🕒" /> {tt("Uhrzeit geändert:")}{" "}<s>{zeit(marke.alt)}</s>{" "}→ {zeit(marke.neu) || "—"} · {tt("Bestätigung bleibt gültig")}</span>
            )}
            {bst.st === "geaendert" && (
              <span className="mx-sc-ch">{tt("Geändert:")} {(bst.aenderungen || []).map((a) => tt(a.feld)).join(", ") || tt("Schicht")} — {tt("bitte neu bestätigen")}</span>
            )}
            {neu && !bst.zeile && <span className="mx-sc-ch">{tt("Diese Schicht kam NACH deiner Bestätigung dazu")}</span>}
            {" "}
            {(fz.du || (fz.mit && fz.mit.length > 0)) && (
              <span className="mx-car">{AUTO}<span>{fz.du ? <b>{tt("Du fährst")}</b> : <FahrerImPlan me={k.me} datum={isoDay(dayDate(week.monday, d))} fahrer={fz.mit.map((x) => x.name)}>{tt("Fahrzeug:")}{" "}<b>{fz.mit.map((x) => x.name).join(", ")}</b></FahrerImPlan>}</span></span>
            )}
            {" "}
            <span className="mx-sc-f">
              <Avatare m={m} name={name} />
              {tp && <span className="mx-sc-tp">{PIN}{tp}</span>}
              {vorbei && e.wirk.zaehlt && (istRec || bst.st !== "entzogen") && (   /* HF 20.11 (M3 rv3q) : ligne « verlassen » (AN) sans Ist saisi → pas de « Ist-Zeit fehlt » ; un Ist déjà saisi garde sa pastille */
                <>
                  <span className={`mx-pc ${istRec ? (istRec.st === "ok" ? "g" : istRec.st === "abgelehnt" ? "r" : "o") : "o"}`}>
                    {istRec ? (istRec.st === "ok" ? "✓ " + tt("Ist bestätigt") : istRec.st === "abgelehnt" ? tt("Ist abgelehnt") : <WartetAufNetz schluessel="state:ist" id={e.id} klasse="">{istPrueft(istRec)}</WartetAufNetz>) : tt("Ist-Zeit fehlt")}
                  </span>
                </>
              )}
            </span>
          </>
        )}
      </button>
      {lnZeile && (
        <>
          {" "}
          {/* La ligne LN de la carte (comme la carte de MaPlan, data-testid « mc-ln-nachweis ») : jour même ou
              passé, Schicht planifiée, et seulement pour qui dépose (pas de Sakra ou soi-même Sakra). Hors du
              bouton de la carte (pas de bouton dans un bouton). Aucun <div> dedans (banc coquille-app-schichtkarte). */}
          <div className="mx-sc-a" data-testid="mc-ln-nachweis" data-ln={lnKey(week.tag, e.block, d)}>
            <span className="mx-quiet mx-q-voll">{/* rangée qui passe à la ligne (C.rel-css M1, 320–375 px) */}
            <span className={`mx-pc ${lnRec ? (lnRec.st === "abgelehnt" ? "r" : lnRec.st === "geprueft" ? "g" : "o") : "r"}`}>
              {tt("LN")}{": "}{lnRec ? (lnRec.st === "geprueft" ? "✓ " + tt("geprüft") : lnRec.st === "abgelehnt" ? `${tt("abgelehnt")}${lnAblehnText(lnRec)}` : lnRec.st === "digital" ? tt("digital erfasst") : <WartetAufNetz schluessel="state:ln" id={lnKey(week.tag, e.block, d)} klasse="">{tt("hochgeladen ✓")}</WartetAufNetz>) : tt("fehlt")}
            </span>
            {(!lnRec || lnRec.st === "abgelehnt") && (
              <>
                <button data-anker="mitarbeiter-ln" className="mx-mini gold" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => {
                  const anr = (week.blocks[e.block] && week.blocks[e.block].days[d] && week.blocks[e.block].days[d].anr) || "";
                  const dd = dayDate(week.monday, d); const i2 = dd ? isoDay(dd) : isoDay(new Date());
                  setLnForm({ block: e.block, baustelle: e.baustelle, anr, von: i2, bis: i2 });
                }}>{tt("hochladen")}</button>
              </>
            )}
            </span>
          </div>
        </>
      )}
      {antwortBar && (
        <>
          {" "}
          <div className="mx-sc-a">
            <button className="mx-sa no" disabled={!!gesperrt} title={gesperrt} onClick={() => ablehnen({ e, antworte })}>✕ {tt("Ablehnen")}</button>
            <button className="mx-sa q" disabled={!!gesperrt} title={gesperrt} onClick={() => antworte(e, "pendeln")}><Emo z="⏳" /> {tt("Noch unsicher")}</button>
            <button className="mx-sa ok" disabled={!!okSperre} title={okSperre} onClick={() => antworte(e, "bestaetigt")}>{OK}{tt("Bestätigen")}</button>
          </div>
        </>
      )}
    </div>
  );
}

/** « Meine Fahrgemeinschaft » der Palette (.mx-fg) : dieselben Daten (fgDerSchicht) und Portes wie
 *  maHeute/SchichtFahrgemeinschaft ; wer fährt, bestätigt seine eigene Fahrt nicht. */
const CHAT_I = <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" /><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" /></svg>;
const FG_I = <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3.5 17V12l2-5h13l2 5v5" /><path d="M3.5 12h17" /></svg>;
function useFg({ me, name, datum, baustelle }) {
  const fgQ = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste() });
  const [fgAlle] = useMitHandfahrten(fgQ.data), fp = useFuhrpark(), f = fgDerSchicht(fgAlle, { maId: (me && me.id) || "", name, datum, baustelle });
  return f && { ...f, wagen: wagenDerFahrt({ bestand: fp && fp.geladen && !fp.lesefehler ? fp : null, fg: f.fg, fahrer: f.fg.fahrer ? { id: f.fg.fahrer.maId, name: f.fg.fahrer.name } : null, datum }) };   // A4 23.12 : TÜV, atelier — la règle du bureau
}
/** KOMM-12 : une personne du « Team » de la Schicht — bouton vers son chat privé (Team) quand c'est permis, sinon la ligne d'avant. */
function TeamPerson({ an, onClick, name, children }) {
  if (!an) return <div className="mx-tm">{children}</div>;
  return <button type="button" className="mx-tm k12-tm-chat" data-anker="ma-plan-team-chat" aria-label={tt("Chat mit") + " " + name} onClick={onClick}>{children}{CHAT_I}</button>;
}

function FgSektion({ f, me, name, toast, nurLesen }) {
  if (!f) return null;
  const sperre = () => toast && toast(tt(MA_ANSICHT_SPERRWORT), "warn");
  const los = (g) => () => (nurLesen ? sperre() : g({ f, me, name, toast }));
  const fg = f.fg;
  const mit = (fg.mitfahrer || []).map((x) => x && x.name).filter(Boolean);
  const zeit = fg.abfahrtZeit || fg.abfahrtEmpfohlen || "";   // 23.12.2026 : nie der Schichtbeginn als Abfahrt
  const ort = fg.treffpunkt || fg.abfahrtOrt || (fg.fahrer && fg.fahrer.start) || "";
  return (
    <div className="mx-sd-sec mx-fg" data-anker="ma-plan-fahrgemeinschaft" data-id={fg.id}>
      <h4>{FG_I}{tt("Meine Fahrgemeinschaft")}</h4>
      {fg.hand ? null : <p className="mx-hint2">{tt("Mit wem du fährst, wann und wo ihr euch trefft. Absagen bitte MIT Grund — deine Schicht bleibt davon unberührt.")}</p>}
      <div className="mx-kv2">
        <span>{tt("Rolle")}</span><b>{f.binFahrer ? tt("du fährst") : tt("du fährst mit")}</b>
        <span><Emo z="🕓" /> {tt("Abfahrt")}</span><b>{zeit || tt("noch offen")}</b>
        {ort ? <><span><Emo z="📍" /> {tt("Treffpunkt")}</span><b>{ort}</b></> : null}
        {f.binFahrer
          ? <><span>{tt("Mitfahrer")}</span><b>{mit.length ? mit.join(", ") : tt("niemand eingetragen")}</b></>
          : <><span>{tt("Fahrer")}</span><FahrerImPlan me={me} datum={fg.datum} fahrer={fg.fahrer && fg.fahrer.name ? [fg.fahrer.name] : []}><b>{(fg.fahrer && fg.fahrer.name) || "—"}</b></FahrerImPlan></>}
      </div>
      {f.abgesagt ? <div className="mx-fg-s r">↩ {tt("Du hast abgesagt")} — <FgWartet id={fg.id}>{tt("Die Einsatzleitung organisiert neu.")}</FgWartet></div>
        : f.wagen && f.wagen.grund ? <div className="mx-fg-s r" data-anker="ma-plan-fg-gesperrt"><div>{tt("Fahrzeug gesperrt")} — {`${f.wagen.kennzeichen ? `${f.wagen.kennzeichen}: ` : ""}${tt(f.wagen.kurz)}`}. {tt("So kann die Fahrt nicht stattfinden.")}</div></div>
        : !f.binFahrer && f.zugesagt ? <div className="mx-fg-s g"><FgWartet id={fg.id}>✓ {tt("Bestätigt — gute Fahrt!")}</FgWartet></div> : null}
      {!f.binFahrer && !f.abgesagt && !fg.hand && (
        <div className="mx-fg-a">
          {!f.zugesagt && <button className="mx-btn gold" data-anker="ma-plan-fg-komme" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={los(fgKommen)}>✓ {tt("Ich komme")}</button>}
          <button className="mx-btn line" data-anker="ma-plan-fg-absage" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={los(fgAbsagen)}>↩ {tt("Kann nicht mitfahren")}</button>
        </div>
      )}
      {fg.hand ? <p className="mx-hint2" data-anker="ma-plan-fg-hand">{tt("Vom Büro eingetragen. Passt etwas nicht, schreib der Fahrgemeinschaft im Team.")}</p> : <button className="mx-lnk" data-anker="ma-plan-fg-problem" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={los(fgProblem)}>{tt("Problem melden")}</button>}
    </div>
  );
}

function SchichtBlatt({ e, k, bst, m, abw, gesperrt, onClose, onNotfall, istZiel = false, psaZiel = false, lnZiel = false }) {
  const { week, data, all, name, me, toast, nurLesen, ist, saveIst: saveIstRoh, anwesen, mutiereAnwesen, psaq, setPsaq,
    lnState, setLnState, setLnForm, lnMonatZu, setMsgs, setProb, setPtxt, antworte, slots = {} } = k;
  // MA-2 (23.12.2026) : heure absente ou illisible → une phrase simple, avant la porte d'App (« Zeiten im Format HH:MM »).
  const saveIst = (x, tag, a, b) => (istHM(a) && istHM(b) ? saveIstRoh(x, tag, a, b) : (toast(tt("Bitte Beginn und Ende eintragen"), "warn"), false));
  const d = e.tag;
  const dd = dayDate(week.monday, d);
  const iso = dd ? isoDay(dd) : "";
  const heuteIso = isoDay(new Date());
  const fg = useFg({ me, name, datum: iso, baustelle: e.baustelle });   // Fahrgemeinschaft : la section remplace la pastille « Du fährst / Fahrzeug »
  const heute = iso === heuteIso;
  const vorbei = schichtVorbei(e, week); const imDienst = heute || (!!iso && iso < heuteIso && !vorbei);   // P008-4/P001-1 : Nachtschicht après minuit = encore en service
  const [kl, pc, wort0] = kartenStatus(e, bst, { vorbei, heute, abw }), wort = laeuftWort(wort0, imDienst && !heute);
  const sak = sakraOf(week, e.block, d, data.stammdaten, all);
  const binSakra = !!(sak && sakraBinIch(sak, { eins: all, block: e.block, tag: d }, name, me && me.id));
  const geplant = geplanteSchicht(e); const weg = bst.st === "entzogen";   // HF 20.11 : ligne « verlassen » (AN) — ni statut du jour, ni PSA, ni Problem, ni Kann nicht
  const [istAuf, setIstAuf] = useState(!!istZiel); const istRef = useRef(null);   // M3 08.12 : « digital erfasst ✓ » retiré ; P002-9 : « Zeiten erfassen » (Stunden) ouvre la saisie et la montre
  useEffect(() => { if (istZiel && istRef.current && typeof istRef.current.scrollIntoView === "function") { setIstAuf(true); istRef.current.scrollIntoView({ block: "center" }); } }, [istZiel]);
  const lnRef = useRef(null); useEffect(() => { const el = lnRef.current; if (!lnZiel || !el || typeof el.scrollIntoView !== "function") return undefined; const h = setTimeout(() => el.scrollIntoView({ block: "center", behavior: "instant" }), 60); return () => clearTimeout(h); }, [lnZiel]);   // Heute « Leistungsnachweise offen » : la feuille s'ouvre sur lui, pas tout en haut
  const psaRef = useRef(null);   // V-19 : la section PSA dépliée et amenée à l'écran (avant : la feuille s'ouvrait en haut, PSA ~2000 px plus bas, repliée)
  // 1440 (nav37 14.11) : la page défile, html{scroll-behavior:smooth} → un saut « instant », après la mise en page (image + tâche), comme A3
  useEffect(() => { const el = psaRef.current && psaRef.current.closest ? psaRef.current.closest("details") : null; if (!psaZiel || !el) return undefined; el.open = true; if (typeof el.scrollIntoView !== "function") return undefined; const zeigen = () => el.scrollIntoView({ block: "start", behavior: "instant" }); if (typeof requestAnimationFrame !== "function") { zeigen(); return undefined; } let t = null; const f = requestAnimationFrame(() => { t = setTimeout(zeigen, 0); }); return () => { cancelAnimationFrame(f); if (t) clearTimeout(t); }; }, [psaZiel]);
  const [von, setVon] = useState(() => hhmm((ist[e.id] && ist[e.id].von) || e.von || ""));
  const [bis, setBis] = useState(() => hhmm((ist[e.id] && ist[e.id].bis) || e.bis || ""));
  const psa = useMemo(() => psaFuer(data.stammdaten, e.funktion, e.zweitfunktion), [data, e]);
  const safe = useMemo(() => safeFuer(data.stammdaten, e.funktion, e.zweitfunktion), [data, e]);
  const t = treffpunktTeile(e.tp);
  const route = m.route || treffpunktRoute(e.tp);
  const key = lnKey(week.tag, e.block, d);
  const lnRec = lnRecMitInhalt(lnState[key]);
  const darfLn = !sak || binSakra;
  const lnZu = dd && lnMonatZu && lnMonatZu[monthKey(dd)] === true;
  const anw = anwesenVon(anwesen, e); const sa = useSonstigeAntraege(), ref = checkinRef(week, e, me && me.id), stand = tagesStand({ anw, checkin: (sa.checkins || []).find((c) => c && c.zuweisungRef === ref) || null });   // MA-1 : « Ich bin vor Ort » dit à Heute ou à Team se voit ici (lecture seule)
  const absage = !vorbei && dieAbsageZaehlt(bst) ? absageOffen({ msgs: k.msgs, maId: me && me.id, baustelle: e.baustelle, tagText: dateLabel(dd), bst }) : null;
   // AUDIT A1 : sous zeitbefund:anwesen_folgt_person_1121, pas l'état de l'ancien occupant du poste
  const team = binSakra ? all.filter((x) => x.block === e.block && x.tag === d && !istIchZelle(x, name, me && me.id)) : [];
  const istRec = ist[e.id]; const istLage = maIstLage(istRec, { name });   // 30.11 : « vom Lohn korrigiert » + case geprüft en lecture seule (affichage seul)
  const antwortBar = !abw && !vorbei && geplant && (!bst.sperre || bst.sperre === "nach_versand") && ["offen", "geaendert", "pendeln"].includes(bst.st); const okSperre = bst.sperre === "nach_versand" && !gesperrt ? tt(NACH_VERSAND_TEXT) : gesperrt;   // 22.11 (n°559) : seul « Bestätigen » est refusé après l'envoi
  const tageS = dd ? `${tt(WT[dd.getDay()])}, ${p2(dd.getDate())}. ${tt(MON[dd.getMonth()])} ${dd.getFullYear()}` : "";
  const fz = m.fahrzeug || {};
  return (
    <>
      {onClose && (
        <div className="mx-sh-h mx-q-pb0">
          <span className="mx-q-fill" />
          <button className="mx-x" onClick={onClose} aria-label={tt("Schließen")}><I d="M18 6 6 18M6 6l12 12" /></button>
        </div>
      )}
      <div className="mx-sh-b mx-sd-in" data-anker="ma-plan-schicht">
        <div className={`mx-sd-hero st-${kl}`}>
          <span className={`mx-stc ${pc}`}>{tt(wort)}</span>
          <small>{tageS}</small>
          <b>{zeit(e.uhrzeit)}</b>
          <span>{e.baustelle}</span>
          <span className="mx-fnc hero">{mitFunktionsName(e.funktion, e.zweitfunktion)}{binSakra ? ` · ${tt("du bist Sakra")}` : ""}</span>
          {bst.st === "geaendert" && <em>{tt("Geändert — bitte neu bestätigen")}</em>}
        </div>
        {bst.zeile ? <div className="mx-q-ws-leer" data-anker="ma-plan.entzogen-blatt">{bst.zeile}</div> : null}{bst.st === "geaendert" && (bst.aenderungen || []).length > 0 && (
          <div className="mx-sd-diff">
            {bst.aenderungen.map((a, i) => (
              <div key={i}><small>{tt(a.feld)}</small><span><s>{treffpunktTeile(String(a.alt || "")).text || String(a.alt || "—")}</s>{" "}→{" "}<b>{treffpunktTeile(String(a.neu || "")).text || String(a.neu || "—")}</b></span></div>
            ))}
          </div>
        )}
        {m.ausfall ? (
          <div className="mx-sd-note"><span>{tt(m.ausfall)}{e.status === "Ausfallschicht bezahlt" ? ` — ${tt("Ausfallschicht bezahlt, LN Pflicht")}` : ""}</span></div>
        ) : null}
        <FgSektion f={fg} me={me} name={name} toast={toast} nurLesen={nurLesen} />
        {!fg && (fz.du || (fz.mit && fz.mit.length > 0)) && (
          <div className="mx-car big">{AUTO}<span>{fz.du ? <b>{tt("Du fährst")}</b> : <FahrerImPlan me={me} datum={iso} fahrer={fz.mit.map((x) => x.name)}>{tt("Fahrzeug:")}{" "}<b>{fz.mit.map((x) => x.name).join(", ")}</b></FahrerImPlan>}</span></div>
        )}
        {!m.ausfall && (
          <div className="mx-nums">
            {nummern(m).map(([l, v]) => (
              <div key={l} className="mx-num"><small>{tt(l)}</small><b title={v || undefined}>{v || tt("fehlt noch")}</b>
                {v ? <button className="mx-cpy" aria-label={`${tt(l)} ${tt("kopieren")}`} onClick={() => kopieren(v, toast)}>{KOPIE}</button> : null}</div>
            ))}
          </div>
        )}
        {!m.ausfall && binSakra && nummernSatz(nummern(m)) ? <p className="mx-hint2" data-anker="ma-plan.nummern-satz">{tt(nummernSatz(nummern(m)))}</p> : null}
        <div className="mx-sd-rows">
          {t.text && (
            <div className="mx-sd-r">{PIN}<span><small>{tt("Treffpunkt")}</small><b>{treffpunktOhneWort(t.text)}</b></span>
              {(t.url || route) && <a className="mx-mini" href={t.url || route} target="_blank" rel="noreferrer">{ROUTE}{tt("Route")}</a>}</div>
          )}
          {(m.addr || m.kunde) && (
            <div className="mx-sd-r">{DOK}<span><small>{tt("Adresse · Auftraggeber")}</small><b>{[m.addr, m.kunde].filter(Boolean).join(" · ")}</b></span></div>
          )}
          {sak && (
            <div className="mx-sd-r">{LEUTE}<span><small>{tt("Sakra")}</small><b>{binSakra ? tt("Du") : <>{sak.name} <Emo z="⭐" /></>}</b></span>
              {!binSakra && m.sakra && m.sakra.tel ? <a className="mx-mini" href={"tel:+" + m.sakra.tel}>{tt("Anrufen")}</a> : null}
              {!binSakra && k.onChat && !nurLesen ? <button className="mx-mini" data-anker="ma-plan-sakra-chat" onClick={() => k.onChat(e, planChatZiel(week, e, sak.name))}>{CHAT_I}{tt("Chat")}</button> : null}</div>
          )}
        </div>
        {(m.team || []).length > 0 && (
          <div className="mx-sd-sec">
            <h4>{LEUTE}{tt("Team")}{" "}<small>{m.team.length + 1} {tt("Personen")}</small></h4>
            <div className="mx-tm"><span className="mx-av sm mx-q-ich">{kuerzel(name)}</span>
              <span><b>{tt("Du")}</b><small>{funktionAnzeige(e.funktion, e.zweitfunktion)}{binSakra ? <>{" · Sakra "}<Emo z="⭐" /></> : ""}{fz.du ? <>{" · "}<Emo z="🚗" /></> : ""}</small></span></div>
            {m.team.map((p) => (
              // KOMM-12 (Proprietaire) : un nom planifié ouvre le chat privé avec lui dans Team (planChatZiel) ; en Nur-Ansicht, la ligne reste muette
              <TeamPerson key={p.name} an={!!k.onChat && !nurLesen} onClick={() => k.onChat(e, planChatZiel(week, e, p.name))} name={p.name}>
                <span className={"mx-av sm " + avKlasse(p.name)}>{kuerzel(p.name)}</span>
                <span><b>{p.name}{p.sakra ? <>{" "}<Emo z="⭐" /></> : ""}{p.auto ? <>{" "}<Emo z="🚗" /></> : ""}</b><small>{p.sakra ? funktionAnzeige(p.funktion, p.zweitfunktion) + " · Sakra" : mitFunktionsName(p.funktion, p.zweitfunktion)}{p.tel ? ` · ${p.tel}` : ""}</small></span></TeamPerson>
            ))}
          </div>
        )}
        {(m.material || []).length > 0 && (
          <div className="mx-sd-sec">
            <h4>{KISTE}{tt("Material für diesen Tag")}{" "}<small>{m.material.length}</small></h4>
            {m.material.map((mm, i) => (
              <div key={i} className="mx-mrow"><span><b>{mm.name}</b><small>{[mm.menge && `${mm.menge} ${mm.einheit || ""}`.trim(), mm.standort].filter(Boolean).join(" · ")}</small></span>
                {mm.tagesStatus ? <span className="mx-mst">{tt(mm.tagesStatus)}</span> : null}</div>
            ))}
          </div>
        )}
        {m.voll && (m.artDerArbeit || m.betra || m.sipla || m.unterlagen) && (
          <div className="mx-sd-sec">
            <h4>{DOK}{tt("Arbeit & Sicherung")}</h4>
            <div className="mx-kv2">
              {[["Art der Arbeit", m.artDerArbeit], ["Betra", m.betra], ["SiPla", m.sipla], ["Unterlagen", m.unterlagen]].filter(([, v]) => v)
                .map(([l, v]) => [<span key={l + "l"}>{tt(l)}</span>, <b key={l + "v"}>{v}</b>])}
            </div>
          </div>
        )}
        {(m.ap || (m.kontakte || []).length > 0 || m.einweisung) && (
          <div className="mx-sd-sec">
            <h4>{TEL}{tt("Kontakte & Einweisung")}</h4>
            {m.ap && <div className="mx-mrow"><span><b>{tt("Ansprechpartner")}</b><small>{m.ap}</small></span></div>}
            {(m.kontakte || []).map((c, i) => (
              <div key={i} className="mx-mrow"><span><b>{tt(c.art)}</b><small>{[c.name, c.ort, c.zeit, c.tel].filter(Boolean).join(" · ")}</small></span></div>
            ))}
            {m.einweisung && (
              <div className="mx-mrow"><span><b>{tt("Einweisung")}</b><small>{[m.einweisung.zeit, m.einweisung.pflicht ? tt("Pflicht") : ""].filter(Boolean).join(" · ")}</small></span>
                {m.einweisung.status ? <span className="mx-mst o">{tt(m.einweisung.status)}</span> : null}</div>
            )}
          </div>
        )}
        {(m.hinweis || e.kritisch || (m.zusatzHinweise || []).length > 0 || (m.bemerkungen || []).length > 0) && (
          <div className="mx-sd-sec">
            <h4>{FAHNE}{tt("Hinweise")}</h4>
            {e.kritisch && <div className="mx-sd-warn sm"><span>{tt("Einsatz als KRITISCH markiert — besondere Vorsicht.")}</span></div>}
            {(m.zusatzHinweise || []).map((h, i) => <div key={i} className={h.kritisch ? "mx-sd-warn sm" : "mx-info"}><span>{h.text}</span></div>)}
            {m.hinweis && <div className="mx-info"><Emo z="📝" /> {m.hinweis}</div>}
            {(m.bemerkungen || []).map((b, i) => <div key={"b" + i} className="mx-info"><Emo z="📝" /> {b}</div>)}
          </div>
        )}
        {!m.voll && !m.ausfall && sak && !binSakra && (
          <div className="mx-sd-note">{INFO}<span>{tt("Als")} {funktionsName(funktionsCode(e.funktion)) || funktionAnzeige(e.funktion, e.zweitfunktion).split(" · ").pop()} {tt("bekommst du deine Funktion, das Team, Treffpunkt, Fahrzeug und Material. Auftraggeber, Betra, SiPla und Kontakte hat der Sakra")} {sak.name}.</span></div>
        )}
        {slots.unterkunft && slots.unterkunft(e, iso)}
        {slots.richtigstellung && slots.richtigstellung(e)}
        {imDienst && !abw && bst.st !== "abgelehnt" && geplant && !weg && (   /* P001-1 : la nuit en cours garde unterwegs / vor Ort / feierabend */
          <div className="mx-sd-sec">
            <h4>{PIN}{tt("Heute")}{" "}<small>{tt("nur am Tag der Schicht")}</small></h4>
            <div className="mx-pres" role="group" aria-label={tt("Dein Status")}>
              {[["unterwegs", AUTO, "Unterwegs"], ["vorort", PIN, "Vor Ort"], ["feierabend", FAHNE, "Feierabend"]].map(([s, z, l]) => { const an = !!(stand && stand.st === s), um = an ? statusUhr(stand.ts) : "", frueh = s === "vorort" && !stand ? vorOrtZuFrueh(schichtStartIso(iso, e.uhrzeit)) : null; return (   /* HF11 : icônes au trait, coche et heure sur l'actif */
                <button key={s} aria-pressed={an} disabled={nurLesen || !!frueh} title={frueh ? tt(frueh.text) : lesenGrund(nurLesen)}
                  data-anker={"ma-anwesenheit-" + s} data-schicht={e.id} data-baustelle={e.baustelle || ""} data-uhrzeit={e.uhrzeit || ""}
                  onClick={() => praesenz({ e, s, week, me, name, mutiereAnwesen, toast, anw: anw || stand })}>{an ? <StatusHaken schichtRef={ref} status={s} ok={OK} /> : z}<span>{tt(l)}</span>{(um || frueh) && <small className="mx-pres-um">{um || `${tt("ab")} ${frueh.ab}`}</small>}</button>
              ); })}
            </div>{stand ? <StatusWort schichtRef={ref} status={stand.st} klasse="mx-hint2" vor={stand.st === "feierabend" ? "Feierabend" : stand.st === "vorort" ? "Vor Ort" : "Unterwegs"} /> : null}
            {binSakra && heute && team.length > 0 && (   /* l'annonce Sakra reste au jour du calendrier (`heute` part au serveur) */
              <div data-anker="mitarbeiter-sakra-team">
                <p className="mx-hint2"><Emo z="⭐" /> {tt("Team melden (Sakra):")} {tt("wer war wirklich da?")}</p>
                {team.map((k2) => {
                  const a2 = anwesenVon(anwesen, k2);
                  const st2 = a2 && (typeof a2 === "object" ? a2.st : a2);
                  return (
                    <div key={k2.id} className="mx-sd-r">
                      <span><small>{funktionAnzeige(k2.funktion, k2.zweitfunktion)}</small><b>{k2.name}</b><WartetAufNetz schluessel="state:anwesen" id={k2.id} klasse="mx-hint2" /></span>
                      <span className="mx-pres">
                        {[["anwesend", <Emo z="🟢" />], ["abwesend", <Emo z="🔴" />]].map(([s, z]) => (
                          <button key={s} aria-pressed={st2 === s} disabled={nurLesen} title={lesenGrund(nurLesen)}
                            onClick={() => sakraMelden({ e, k2, s, d, dd, week, name, anwesen, mutiereAnwesen, toast })}>{z} {tt(s)}</button>
                        ))}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {weg && dd && dd <= new Date() && e.wirk.zaehlt ? <div className="mx-sd-sec mx-q-ws-leer" data-anker="ma-plan.entzogen-nach">{tt("Diese Schicht ist nicht mehr eingeplant. Wenn du trotzdem gearbeitet hast, melde deine Zeiten bitte der Disposition.")}</div> : null}{dd && dd <= new Date() && e.wirk.zaehlt && !weg && (   /* HF 20.11 (M3, règle 3) : sur la ligne « verlassen » (AN), l'heure du retrait n'est pas connue de façon sûre côté client → ni Ist ni LN, la phrase à la place */
          <div className="mx-sd-sec" data-testid="mc-ln-ist">
            <h4>{UHR}{tt("Nach der Schicht")}</h4>
            <div className="mx-sd-r">
              <span><small>{tt("Ist-Zeit")}</small><b>{istRec ? `${istRec.von} – ${istRec.bis}` : tt("noch nicht erfasst")}</b></span>
              {istRec ? <span className={`mx-pc ${istRec.st === "ok" ? "g" : istRec.st === "abgelehnt" ? "r" : "o"}`}>{istRec.st === "ok" ? "✓ " + tt("bestätigt") : istRec.st === "abgelehnt" ? tt("abgelehnt") : <WartetAufNetz schluessel="state:ist" id={e.id} klasse="">{istPrueft(istRec)}</WartetAufNetz>}</span> : null}
              {istLage && istLage.geprueft ? <span className="mx-pc o" data-anker="ma-ist-geprueft">{tt(istLage.lesen || MA_IST_GEPRUEFT_LESEN)}</span> : <button className="mx-mini gold" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => setIstAuf((v) => !v)}>{istAuf ? tt("schließen") : tt("Zeiten erfassen")}</button>}
            </div>{ablehnGrund(istRec) ? <div className="mx-sd-r" data-anker="ma-ist-abgelehnt-grund"><span><small>{tt("Grund")}</small><b>{ablehnGrund(istRec)}</b></span></div> : null}{istLage && istLage.korrektur ? <div className="mx-sd-r" data-anker="ma-ist-lohn-korrigiert"><span><small>{tt(istLage.korrektur.label)}</small><b>{tt(istLage.korrektur.text)}</b></span></div> : null}
            {istAuf && !(istLage && istLage.geprueft) && (
              <div className="mx-sd-r" data-anker="mitarbeiter-ist-zeit" data-id={e.id} ref={istRef}>
                <label className="mx-fld">{tt("von")}<ZeitFeld className="mx-q-zeit" value={von} readOnly={nurLesen} onChange={(ev) => setVon(ev.target.value)} /></label>
                <label className="mx-fld">{tt("bis")}<ZeitFeld className="mx-q-zeit" value={bis} readOnly={nurLesen} onChange={(ev) => setBis(ev.target.value)} /></label>
                <button className="mx-mini gold" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => { if (nurLesen) return; Promise.resolve(saveIst(e, dd, von, bis)).then((ok) => { if (istBisAntwort() && ok !== false && istHM(von) && istHM(bis)) setIstAuf(false); }).catch((err) => console.warn("[ma] Ist-Zeit", err)); /* P002-8 : heure illisible → la saisie reste ouverte. AUDIT2-1113 A2-ma-19 (interrupteur zeiten:ist_offen_bis_antwort) : EIN, elle ne se ferme qu'après la réponse sans refus ; AUS, comme avant (fermée au tap) */ if (!istBisAntwort() && istHM(von) && istHM(bis)) setIstAuf(false); }}>{tt("speichern")}</button>
              </div>
            )}
            {darfLn && geplant ? (
              <><div className="mx-sd-r" data-testid="mc-ln-nachweis" ref={lnRef}>
                <span><small>{tt("Leistungsnachweis")}</small>
                  <b>{lnRec ? (lnRec.st === "geprueft" ? "✓ " + tt("geprüft") : lnRec.st === "abgelehnt" ? `${tt("abgelehnt")}${lnAblehnText(lnRec)}` : lnRec.st === "digital" ? tt("digital erfasst") : <WartetAufNetz schluessel="state:ln" id={key} klasse="">{tt("hochgeladen ✓")}</WartetAufNetz>) : schichtZuEnde(e, week) ? tt("fehlt") : tt("nach der Schicht")}</b>
                  {lnZu ? <small><Emo z="🔒" /> {tt(istUngelesen(monthKey(dd)) ? UNGELESEN_TITEL : "Monat abgeschlossen")}</small> : null}</span>
                {lnRec && (lnRec.st === "hochgeladen" || lnRec.st === "digital") && (
                  <button className="mx-mini" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => lnEntfernen({ e, d, dd, key, rec: lnRec, lnState, setLnState, name, toast })}>{tt("entfernen")}</button>
                )}
                {(!lnRec || lnRec.st === "abgelehnt") && (
                  <>
                    <button data-anker="mitarbeiter-ln" className="mx-mini gold" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => {
                      const anr = (week.blocks[e.block] && week.blocks[e.block].days[d] && week.blocks[e.block].days[d].anr) || "";
                      const i2 = dd ? isoDay(dd) : isoDay(new Date());
                      setLnForm({ block: e.block, baustelle: e.baustelle, anr, von: i2, bis: i2 });
                    }}>{tt("hochladen")}</button>
                  </>
                )}
              </div>{!lnRec && !lnZu && schichtZuEnde(e, week) ? <p className="mx-hint2" data-anker="ma-ln-fehlt-satz">{tt(lnFehltSatz({ datum: dd ? isoDay(dd) : "", von: e.von, bis: e.bis }))}</p> : null}</>
            ) : sak && geplant ? (
              <div className="mx-sd-r"><span><small>{tt("Leistungsnachweis")}</small><b>{tt("macht der Sakra")} {sak.name}</b></span></div>
            ) : null}{binSakra && geplant ? <BautagebuchKnopf me={me} toast={toast} nurLesen={nurLesen} schicht={{ weekTag: week.tag, block: e.block, tag: d, binSakra, baustelle: e.baustelle, funktion: e.funktion, von: e.von, bis: e.bis, dd, team }} /> : null}{/* MA-2 (23.12) : le Heute neuf ne montre plus l'ancien héros qui portait ce bouton (doku:bautagebuch) */}
          </div>
        )}
        {geplant && !weg && (
          <details className="mx-sd-sec acc mx-q-stretch">
            <summary><h4>{WERKZEUG}{tt("PSA & Sicherheit")}{" "}<small>{psa.length} {tt("Punkte")}</small></h4></summary>
            <ul className="mx-psa-l" ref={psaRef}>{psa.map((x, i) => <li key={i}>{OK}{tt(x)}</li>)}</ul>
            <button className="mx-chk pri" aria-pressed={!!psaq[e.id]} disabled={nurLesen} title={lesenGrund(nurLesen)} data-anker="mitarbeiter-psa" data-id={e.id}
              onClick={() => setPsaq({ ...psaq, [e.id]: psaq[e.id] ? undefined : { ts: new Date().toISOString(), name } })}><i>{OK}</i>{tt("PSA vollständig — hiermit bestätigt")}</button>
            <div className="mx-safe">{safe.map((x, i) => <div key={i}>{tt(x)}</div>)}</div>
          </details>
        )}
        {binSakra && heute && k.sakraTeil}
        {absage ? <div className="mx-sd-note" role="status" data-anker="ma-plan.absage-blatt">{INFO}<span><WartetAufNetz schluessel="state:msgs" id={absage.id} klasse="">{tt("Absage gemeldet")} {statusUhr(absage.ts)} · {tt("die Einsatzleitung plant um")}</WartetAufNetz></span></div> : null}{absage && geplant && !weg && !schichtZuEnde(e, week) ? <button type="button" className="mx-btn line full" data-anker="ma-plan.doch-kommen" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => dochKommen({ e, dd, name, me, absage, setMsgs, toast })}>{tt("Ich kann doch kommen")}</button> : null}
        <div className="mx-sd-links mx-q-links">
          {geplant && !weg && <button disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => { setProb({ baustelle: e.baustelle, tag: d, date: dd }); setPtxt(""); }}>{FAHNE}<span>{tt("Problem auf dieser Baustelle melden")}</span></button>}
          {geplant && !weg && !schichtZuEnde(e, week) && <button className="ma-kann-nicht" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => kannNicht({ e, dd, name, me, setMsgs, toast })}>{KREUZ}<span>{tt("Kann nicht — Einsatzleitung informieren").replace(" —", "\u00a0—")}</span></button>}
          <button onClick={onNotfall}>{TEL}{tt("Notfall")}</button>
        </div>
      </div>
      {antwortBar && (
        <div className="mx-sh-f">
          <button className="mx-btn line" disabled={!!gesperrt} title={gesperrt} onClick={() => ablehnen({ e, antworte })}>✕ {tt("Ablehnen")}</button>
          <button className="mx-btn line" disabled={!!gesperrt} title={gesperrt} onClick={() => antworte(e, "pendeln")}><Emo z="⏳" /> {tt("Noch unsicher")}</button>
          <button className="mx-btn pri" disabled={!!okSperre} title={okSperre} onClick={() => antworte(e, "bestaetigt")}>{OK}{bst.st === "geaendert" ? tt("Neu bestätigen") : tt("Bestätigen")}</button>
        </div>
      )}
    </>
  );
}

function NotfallBlatt({ k, onClose }) {
  const { data, name, me, setMsgs, toast, nurLesen } = k;
  const chef = data.stammdaten.chefTel;
  // MA-TELEFON 23.12 : die Antwort steht IM Blatt. Als Toast lag sie genau auf dem Knopf « 112 » — die Meldung
  // « Im Notfall 112 anrufen » verdeckte die 112. Ist das Blatt schon zu (Ortung dauert), bleibt es beim Toast.
  const [antwort, setAntwort] = useState(null);
  const offen = useRef(false);
  useEffect(() => { offen.current = true; return () => { offen.current = false; }; }, []);
  const sagen = (text, typ) => (offen.current ? setAntwort({ text, typ }) : toast(text, typ));
  return (
    <>
      <div className="mx-sh-h">
        <span className="mx-tic mx-q-rot">{TEL}</span>
        <span><b>{tt("Notfall")}</b><small>{tt("Im Zweifel immer zuerst 112.")}</small></span>
        <button className="mx-x" onClick={onClose} aria-label={tt("Schließen")}><I d="M18 6 6 18M6 6l12 12" /></button>
      </div>
      <div className="mx-sh-b" data-anker="mitarbeiter-notfall">
        <a className="mx-btn gold full" href="tel:112">112</a>
        {chef && <a className="mx-btn line full" href={"tel:+" + normTel(chef)}>{tt("Geschäftsführung anrufen")}</a>}
        <button className="mx-btn line full" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => standortSenden({ name, me, setMsgs, toast: sagen })}><Emo z="📍" /> {tt("Meinen Standort senden")}</button>
        {antwort && <p className="mx-info" role={antwort.typ === "err" ? "alert" : "status"} data-testid="notfall-antwort">{antwort.typ === "err" ? <b>{antwort.text}</b> : antwort.text}</p>}
      </div>
    </>
  );
}

export function ProblemBlatt({ k }) {   // exportée pour le banc de comportement (revue 11.11)
  const { prob, setProb, ptxt, setPtxt, sendProblem } = k;
  return (
    <Blatt offen={!!prob} onClose={() => setProb(null)} label={tt("Problem melden")}>
      {prob && (
        <>
          <div className="mx-sh-h">
            <span className="mx-tic mx-q-rot">{WARN}</span>
            <span><b>{tt("Problem melden —")} {prob.baustelle}</b><small>{tt(DAYS[prob.tag])}{prob.date ? " " + dateLabel(prob.date) : ""}</small></span>
            <button className="mx-x" onClick={() => setProb(null)} aria-label={tt("Schließen")}><I d="M18 6 6 18M6 6l12 12" /></button>
          </div>
          <div className="mx-sh-b">
            <label className="mx-fld">{tt("Was ist los? (geht sofort an die Einsatzleitung)")}
              <textarea rows={4} value={ptxt} onChange={(ev) => setPtxt(ev.target.value)}
                placeholder={tt("z. B. Sicherungsmaterial defekt · Zufahrt blockiert · Kollege nicht erschienen …")} /></label>
          </div>
          <div className="mx-sh-f">
            <button className="mx-btn line" onClick={() => setProb(null)}>{tt("Abbrechen")}</button>
            <button className="mx-btn pri" disabled={!!problemGrund(ptxt)} title={problemGrund(ptxt) || undefined} onClick={sendProblem}>{tt("Jetzt melden")}</button>
          </div>
        </>
      )}
    </Blatt>
  );
}

function LnBlatt({ k }) {
  const { lnForm, setLnForm, lnFileRef, upLn, week } = k; /* AUDIT2-1113 A2-ma-09 : le dépôt (upLn) ne couvre QUE les jours de la semaine affichée — le Zeitraum s'y borne et le texte le dit. */ const wMo = week && week.monday ? dayDate(week.monday, 0) : null, wSo = week && week.monday ? dayDate(week.monday, 6) : null; const wVon = wMo ? isoDay(wMo) : "", wBis = wSo ? isoDay(wSo) : ""; const ausserhalb = (d) => !!(d && wVon && wBis && (String(d) < wVon || String(d) > wBis));
  // MA-DESIGN-2c : « bis » avant « von » → état d'erreur de la palette (aria-invalid + message), envoi bloqué avec son motif
  const lnFehler = lnForm && lnForm.von && lnForm.bis && String(lnForm.bis) < String(lnForm.von) ? tt("Bis-Datum liegt vor Von-Datum.") : "";
const lnWoche = lnForm && (ausserhalb(lnForm.von) || ausserhalb(lnForm.bis)) ? `${tt("Nur die Tage dieser Woche werden erfasst")} (${dateLabel(wMo)} – ${dateLabel(wSo)}).` : "";   /* A2-ma-09 */   return (
    <>
      <input ref={lnFileRef} type="file" accept={lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT} hidden onChange={upLn} />
      <Blatt offen={!!lnForm} onClose={() => setLnForm(null)} label={tt("Leistungsnachweis hochladen")}>
        {lnForm && (
          <>
            <div className="mx-sh-h">
              <span className="mx-tic mx-q-ok">{DOK}</span>
              <span><b>{tt("Leistungsnachweis hochladen")}</b><small>{lnForm.baustelle}</small></span>
              <button className="mx-x" onClick={() => setLnForm(null)} aria-label={tt("Schließen")}><I d="M18 6 6 18M6 6l12 12" /></button>
            </div>
            <div className="mx-sh-b">
              <label className="mx-fld">{tt("A-Nummer")}
                <input value={lnForm.anr || ""} onChange={(ev) => setLnForm({ ...lnForm, anr: ev.target.value })} placeholder={tt("A-Nr.")} /></label>
              <label className="mx-fld">{tt("Leistungszeitraum von")}
                <DatumFeld className="mx-q-datum" value={lnForm.von || ""} min={wVon || undefined} max={wBis || undefined} onChange={(ev) => setLnForm({ ...lnForm, von: ev.target.value })} /></label>
              <label className="mx-fld">{tt("bis")}
                <DatumFeld className="mx-q-datum" value={lnForm.bis || ""} min={wVon || undefined} max={wBis || undefined} aria-invalid={lnFehler ? "true" : undefined} aria-describedby={lnFehler ? "ln-fehler-2c" : undefined} onChange={(ev) => setLnForm({ ...lnForm, bis: ev.target.value })} /></label>
              {lnFehler ? <p className="mx-q-fehler" id="ln-fehler-2c" role="alert">{lnFehler}</p> : null}{lnWoche ? <p className="mx-sd-warn sm" role="status">{lnWoche}</p> : null}
              <p className="mx-hint2">{lnFotoPdfAn() ? <><b>{tt("Foto oder PDF")}</b> · </> : null}{tt("Der LN gilt für alle deine Einsatztage dieser Woche auf dieser Baustelle im Zeitraum. Nach Prüfung durch das LN-Management wird er automatisch an der Baustelle und im Baustellen-Postfach eingetragen.")}</p>
            </div>
            <div className="mx-sh-f mx-q-stapel">
              <button className="mx-btn line" onClick={() => setLnForm(null)}>{tt("Abbrechen")}</button>
              <button className="mx-btn pri" data-a="lnDatei" disabled={!!lnFehler} title={lnFehler} onClick={() => lnFileRef.current && lnFileRef.current.click()}>{KLAMMER}<span className="mx-q-einzeilig">{tt("Datei wählen & hochladen")}</span></button>
            </div>
          </>
        )}
      </Blatt>
    </>
  );
}
