// ============================================================
//  08.11.2026 · MA-DESIGN — HEUTE, d'après la palette MA (coord/uebergabe maquettes/palette).
//
//  Structure : celle de la maquette convertie (brut/HeuteBrut.jsx, retiré le 08.11), classes mx- de la palette
//  (src/styles/ma-app.js), sous la racine .maapp. Aucun CSS ici, aucune couleur en dur : les
//  seules variables posées en ligne sont celles que la palette prévoit (--c/--c-s des tuiles,
//  --p de l'anneau).
//  Données : RIEN n'est recalculé. Les sources sont celles de l'écran d'avant —
//  maHeute/logic.js (Schicht du jour, phase, semaine, Alles zur Schicht, Neu in Team),
//  maHeute/aufgabenQuellen.js (la liste à faire), la Sakra-Mappe (Zur Unterschrift,
//  documents), les Aushänge (anschlaege), le check-in par la porte unique checkinAusfuehren
//  (décision D2 A). Chaque geste est une porte de l'hôte (App.jsx), aucune écriture ici
//  hors du check-in.
//  Quatre moments : vor / laeuft / nach (schichtPhase) et frei (aucune Schicht aujourd'hui).
//  Bureau ≥ 1024 px : deux colonnes .mx-col dans .mx-page ; téléphone : une seule colonne,
//  dans l'ordre de la maquette.
// ============================================================
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"; import { sheetOeffnen } from "./sheetFokus.js"; import { useRueckTaste } from "../maB3/rueckTaste.js";
import * as RQ from "@tanstack/react-query";
import { tt } from "../../i18n.js";
import { IC } from "./icons.jsx";
import { zeileBild } from "./zeileBild.js";
import { initialen, offeneUebergaben } from "./kopfLogik.js";
import { treffpunktTeile, treffpunktRoute, treffpunktOhneWort } from "../../lib/treffpunkt.js";
import { ZU_ART, zusatzDerSchicht } from "../../lib/sakra-mappe.js";
import { startKw } from "../../lib/smart/startseite.js";
import { heuteSchichten, heuteHauptSchicht, schichtPhase, wocheMoSo, alleszurSchichtZeilen, aufgabenGruppieren,
  aufgabenRing, fristHeuteZahl, fgDerSchicht, ohneHomonymSchichten } from "../maHeute/logic.js";
import { fahrgemeinschaftenRepository } from "../fahrgemeinschaft/repository.js"; import { useMitHandfahrten } from "../fahrgemeinschaft/handfahrtenHeute1223.js";
import { isoDay } from "../../lib/dates.js"; import { heuteAntraegeLesen } from "./heuteAntraege.js"; import { buildAbsences, isAbsent } from "../../lib/woche.js"; import { krankTeile, mitEigenerKrankmeldung } from "./krankHeute1223.jsx"; import { mappeOhneAbwesenheit } from "../maHeute/ohneAbwesenheit.js"; import { naechsteDa } from "./naechsteDa1224.js";   // A2-ma-15 · Z5 23.12
import { useHeuteAufgaben } from "../maHeute/aufgabenQuellen.js"; import { knopfFuer, maKnoepfeAn } from "../maHeute/knoepfe1224.js"; import { LoesZeile, RueckKnopf } from "../maHeute/components/LoesKnopf.jsx"; import { zeitBerlinMaAn, uhrBerlin, kurzTagBerlin, sonntagBerlin, morgenBerlin } from "../../lib/zeitBerlinMa1218.js";   // V2-MZ LOT 2 (18.12) : fix:zeit_berlin_ma_1218, AUS = rien
import { useMaBaustellen, useSchichtUnread } from "../chat/hooks.js";
import { useSonstigeAntraege } from "../antraege/hooks.js";
import { puenktlichkeitInfo, checkinTagFehler } from "../antraege/logic.js";
import { checkinAusfuehren } from "../maHeute/checkin.js"; import { tagesStand, anwesenZeile, anwesenMerken } from "../maHeute/tagesStand.js"; import FeierabendHeute from "./FeierabendHeute.jsx"; import { StatusHaken, StatusWort } from "../antraege/components/StatusOffen.jsx"; import { praesenzUnklar } from "../maHeute/praesenzUngelesen.js"; import { PraesenzFehlt } from "./PraesenzFehlt.jsx"; import { leseFehlerFuer } from "../../lib/leseFehler.js"; import { vorOrtZuFrueh } from "../maHeute/vorOrtAb.js"; import { AntwortenFehlen, PlanFehlt } from "./PlanFehlt.jsx"; import { antwortenUngelesen } from "../../lib/antwortenUngelesen.js"; import { useLetzterPlan } from "./letzterPlan.js"; import { funktionSatz } from "../maDesign2/plan/infoZeilen.js"; import { useFreiUngewiss } from "./nichtGeladenStand.js";   // MA-1 23.12
import { anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK } from "../anschlaege/repository.js";
import { aushaengeZuBestaetigen, alleAnschlaege } from "../anschlaege/logic.js";
import { autorAnzeige } from "../anschlaege/autorAnzeige.js";
import MaAbweichungMelden from "../audit/components/MaAbweichungMelden.jsx";
import WeitereSchichtenKarte, { weitereSchichten } from "./WeitereSchichten.jsx";
import { neuZeit, neuAvatar } from "./neuInTeamAnzeige.js";
import NachrichtText from "../maTeamB1/NachrichtText.jsx";   // MA-13 (a) : le MÊME rendu que dans les fils de Team
import { buendeln, vorschau } from "./neuInTeamVorschau.js"; import { mappeSchichtVon } from "./mappeSchicht.js"; import { LeerOderFehlerSchalter } from "../gemeinsam/FehlerZustand.jsx"; const HEUTE_QUELLEN = ["state:ln", "state:fahrgemeinschaften", "state:fuelreq", "state:anschlaege", "state:anschlag_lesungen"];   // T28 (12.11) : les clés de « Für dich » (LN_KEY, FAHRGN_KEY, FUELREQ_KEY, ANSCHLAEGE_KEY, LESUNGEN_KEY, en toutes lettres : les bancs bouchonnent ces modules) — tombées, pas de « Nichts offen »

export function Ic({ n, k = "mx-i" }) {
  return <svg className={k} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: IC[n] || "" }} />;
}

// Les couleurs des tuiles : la table COL du prototype → jetons (ma-app-tokens.json, js_farbzuordnung).
const COL = {
  red: { "--c": "var(--st-gefahr)", "--c-s": "var(--st-gefahr-fl)" },
  gold: { "--c": "var(--mx-gold-tief)", "--c-s": "var(--akzent-weich)" },
  blue: { "--c": "var(--st-info)", "--c-s": "var(--mx-info-fl)" },
  amber: { "--c": "var(--st-warn)", "--c-s": "var(--st-warn-fl)" },
  green: { "--c": "var(--st-ok)", "--c-s": "var(--st-ok-fl)" },
};
const SANFT = new Set(["diese Woche", "ab heute", "geplant", "offen"]);   // « ab heute » (P001-6) : même ton doux que « diese Woche »
const fristKlasse = (z) => "mx-due" + (SANFT.has(z.due) ? " s" : (z.g === 0 || /^(seit|überfällig)/.test(z.due || "")) ? " u" : "");

const uhr = (iso) => { if (zeitBerlinMaAn()) return uhrBerlin(iso); const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : ""; };
const berlinDatum = (iso) => { const d = iso ? new Date(`${String(iso).slice(0, 10)}T12:00:00`) : null; return d && !isNaN(d) ? d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : ""; };
const kurzTag = (d) => zeitBerlinMaAn() ? kurzTagBerlin(d) : d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" });
const dauer = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h} ${tt("Std.")} ${m} ${tt("Min.")}` : `${m} ${tt("Min.")}`; };

// Deux colonnes dès 1200 px : entre 1024 et 1199, à côté du menu de gauche, la colonne de droite (~270 px) cassait
// la semaine et les titres de section (passe de contrôle 1024, A 05:56Z) → une seule colonne, l'ordre du téléphone.
function useBreit() {
  const q = "(min-width:1200px)";
  const [breit, setBreit] = useState(() => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(q).matches);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const m = window.matchMedia(q); const f = () => setBreit(m.matches);
    if (m.addEventListener) m.addEventListener("change", f); else if (m.addListener) m.addListener(f);
    return () => { if (m.removeEventListener) m.removeEventListener("change", f); else if (m.removeListener) m.removeListener(f); };
  }, []);
  return breit;
}

/** L'anneau x/n en SVG (optional.css n'entre pas). */
export function Ring({ erledigt = 0, gesamt = 0, prozent = 0 }) {
  return (
    <span className="mx-ring" data-anker="heute.ring" aria-label={`${erledigt}/${gesamt}`}>
      <svg viewBox="0 0 36 36" aria-hidden="true"><circle className="mx-ring-f" cx="18" cy="18" r="16" />
        {prozent > 0 ? <circle className="mx-ring-p" cx="18" cy="18" r="16" pathLength="100" strokeDasharray={`${prozent} 100`} /> : null}</svg>
      <b>{erledigt}/{gesamt}</b>
    </span>);
}

// ---------- Le héros ----------
function CheckinKnopf({ me, schicht, nurLesen, toast, phase, jetzt = null, anwesen = null }) {
  const sa = useSonstigeAntraege();
  const ci = (sa.checkins || []).find((c) => c.zuweisungRef === schicht.ref) || null;
  if (ci && (tagesStand({ anw: anwesenZeile(anwesen, { id: schicht.id, name: (me && me.name) || "", maId: (me && me.id) || "" }), checkin: ci }) || {}).st !== "feierabend") {
    const p = puenktlichkeitInfo(ci.stufe);
    return <span className="mx-btn here" data-anker="heute.checkin.ok" role="status"><Ic n="check" />{tt("Vor Ort seit")} {uhr(ci.am)} · {tt(p.label)}</span>;
  } const st = tagesStand({ anw: anwesenZeile(anwesen, { id: schicht.id, name: (me && me.name) || "", maId: (me && me.id) || "" }) }); if (st && st.st !== "unterwegs") return <span className="mx-btn here" data-anker="heute.checkin.plan" role="status"><StatusHaken schichtRef={schicht.ref} status={st.st} ok={<Ic n="check" />} />{tt(st.st === "feierabend" ? "Feierabend" : "Vor Ort seit")} {uhr(st.ts)}<StatusWort schichtRef={schicht.ref} status={st.st} /></span>;   /* MA-1 (23.12) : « Vor Ort » ou « Feierabend » dit au Plan vaut ici aussi — Heute ne redemande pas « Ich bin vor Ort ». */
  // viewAs (A 16:11Z) : en lecture seule, le geste est ABSENT, pas grisé (même règle que Team et Profil).
  // 11.11.2026 · zéro rouge : une Schicht d'HIER finie (vortag) garde le bouton grisé avec son motif — le refus se lit, il ne disparaît pas.
  if (nurLesen || (phase === "nach" && !schicht.vortag)) return null; if (praesenzUnklar(anwesen, schicht.startIso, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date())) return <PraesenzFehlt />;
  const tagFehler = checkinTagFehler(schicht.dd, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date(), { von: schicht.von, bis: schicht.bis });   // X3 (corr-antraege 7a7de5daf2) : la nuit d'hier pointe jusqu'à sa fin
  const frueh = tagFehler ? null : vorOrtZuFrueh(schicht.startIso, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date()); return frueh ? <span className="mx-btn here" data-anker="heute.checkin.frueh" role="status">{tt(frueh.text)}</span> : <button type="button" className="mx-btn gold" data-anker="heute.checkin" disabled={!!tagFehler || sa.laedt}
    title={tagFehler ? tt(tagFehler) : (sa.laedt ? tt("Wird geladen") : undefined)}
    onClick={() => checkinAusfuehren({ sa, me, schicht, nurLesen, tagFehler, toast })}>📍 {tt("Ich bin vor Ort")}</button>;
}

export function HeldSchicht({ schicht, jetzt, me, nurLesen = false, toast = null, zuUnterschrift = null, zuWartet = 0, onUnterschrift = null, onFahrgemeinschaft = null, onChat = null, fgText = "", anr = "", anwesen = null, mutiereAnwesen = null, wochen = [] }) {
  const ph = schichtPhase(schicht, jetzt);
  const kick = ph.phase === "vor" ? (ph.minuten != null && ph.minuten <= 180 ? `${tt("Beginn in")} ${dauer(ph.minuten)}` : tt("Heute im Einsatz"))
    : ph.phase === "laeuft" ? `${tt("Läuft")} · ${tt("noch")} ${dauer(ph.minuten || 0)}` : tt("Schicht beendet");
  const tp = schicht.tp ? treffpunktTeile(schicht.tp) : null;
  const route = schicht.tp ? (tp && tp.url) || treffpunktRoute(schicht.tp) : null;
  const sakra = schicht.binSakra ? tt("du bist Sakra") : schicht.sakra ? `${tt("Sakra")}: ${schicht.sakra}` : "";
  return (
    <section className="mx-hero" data-anker="heute.held" data-phase={ph.phase}>
      <div className="mx-k">{ph.phase === "laeuft" ? <span className="mx-live" aria-hidden="true" /> : null}{kick}</div>
      <h2>{schicht.von || "—"}{schicht.bis ? ` – ${schicht.bis}` : ""}</h2>
      <div className="mx-site">{schicht.baustelle || tt("Baustelle offen")}</div>
      <div className="mx-meta">
        {tp && tp.text ? <span><Ic n="pin" />{tt("Treffpunkt")}: {treffpunktOhneWort(tp.text)}</span> : null}
        {schicht.team && schicht.team.length ? <span><Ic n="users" />{tt("mit")} {schicht.team.map((t) => t.name + (t.funktion ? ` (${t.funktion})` : "")).join(", ")}</span> : null}
        {schicht.funktion || sakra || anr ? <span><Ic n="site" />{[funktionSatz(schicht.funktion), schicht.binSakra && /Sakra/.test(funktionSatz(schicht.funktion)) ? "" : sakra, anr ? `${tt("Auftrag")} A-${String(anr).replace(/^A-?/, "")}` : ""].filter(Boolean).join(" · ")}</span> : null}
        {onFahrgemeinschaft && fgText ? <button type="button" className="mx-hm" data-anker="heute.fahrgemeinschaft" onClick={() => onFahrgemeinschaft(schicht)}>
          <Ic n="car" />{fgText} ›</button> : null}
      </div>
      {ph.prozent > 0 ? <div className="mx-bar" aria-hidden="true"><i style={{ width: ph.prozent + "%" }} /></div> : null}
      <div className="mx-acts">
        {ph.phase === "nach" && typeof zuUnterschrift === "number" ? (zuUnterschrift > 0
          ? (onUnterschrift ? <button type="button" className="mx-btn gold" data-anker="heute.zur-unterschrift" onClick={onUnterschrift}><Ic n="pen" />{tt("Zur Unterschrift")} · {zuUnterschrift}</button> : null)
: zuWartet > 0 ? null   /* AUDIT2-1113 A2-ma-18 : sa signature reste due (zone « wartet ») — pas de coche verte */           : <span className="mx-btn here" data-anker="heute.zur-unterschrift"><Ic n="check" />{tt("Alles unterschrieben")}</span>) : null}
        {ph.phase !== "nach" || schicht.vortag ? <CheckinKnopf me={me} schicht={schicht} nurLesen={nurLesen} toast={toast} phase={ph.phase} jetzt={jetzt} anwesen={anwesen} /> : null}<FeierabendHeute me={me} schicht={schicht} phase={ph.phase} nurLesen={nurLesen} toast={toast} anwesen={anwesen} mutiereAnwesen={mutiereAnwesen} wochen={wochen} />
        {route && ph.phase !== "nach" ? <a className="mx-btn glass" data-anker="heute.route" href={route} target="_blank" rel="noreferrer"><Ic n="route" />{tt("Route")}</a> : null}
        {/* Téléphone, vor : check-in + Route, puis le Chat seul sur la ligne suivante (heute-vor.png) ;
            läuft : « Vor Ort seit » prend toute la rangée, Route + Chat la suivante — le saut est caché (.here~.mx-brk,
            heute-waehrend.png) ; nach sans Route (Zur Unterschrift + Chat, heute-nach.png) et bureau (dk-heute.png) : une rangée. */}
        {onChat && route && ph.phase !== "nach" ? <span className="mx-brk" aria-hidden="true" /> : null}
        {onChat ? <button type="button" className="mx-btn glass" data-anker="heute.schicht-chat" aria-label={tt("Schicht-Chat")} onClick={() => onChat(schicht)}><Ic n="team" /></button> : null}
      </div>
    </section>);
}

export function HeldFrei({ jetzt, naechste = null, fristHeute = null, onPlan = null }) {
  const text = naechste ? [naechste.wochentag, naechste.von].filter(Boolean).join(", ") + (naechste.baustelle ? ` · ${naechste.baustelle}` : "") : "";
  return (
    <section className="mx-hero" data-anker="heute.frei">
      <div className="mx-k">{tt("Heute")} · {kurzTag(jetzt)}</div>
      <h2>{tt("Heute frei")}</h2>
      <p className="mx-hp" data-anker="heute.frei.frist" data-n={fristHeute == null ? "" : fristHeute}>
        {tt("Erhol dich gut.")}{fristHeute === 0 ? ` ${tt("Nichts mit Frist heute.")}` : fristHeute > 0 ? ` ${fristHeute} ${tt("mit Frist heute")}.` : ""}</p>
      {naechste && onPlan ? <div className="mx-acts">
        <button type="button" className="mx-btn glass" data-anker="start.ma.naechste" onClick={onPlan}>
          <Ic n="plan" />{tt("Nächste Schicht")}: {text}</button></div>
        : naechste ? <p className="mx-hp" data-anker="start.ma.naechste">{tt("Nächste Schicht")}: {text}</p> : null}
    </section>);
}

// ---------- Les cartes ----------
export function AushaengeKarte({ offen = null, onLesen = null }) {
  if (!Array.isArray(offen) || !offen.length) return null;
  return (
    <section className="mx-card" data-anker="sakra-mappe-aushaenge">
      <div className="mx-sec-h"><h3>{tt("Aushänge zu bestätigen")}</h3><small data-anker="sakra-mappe-aushaenge-anzahl">{offen.length}</small></div>
      <div className="mx-rows">
        {offen.map((a) => {
          // Sans porte (viewAs), la ligne reste LISIBLE mais n'est plus un bouton (A 16:11Z : absent, pas grisé).
          const inhalt = (<>
            <span className="mx-ri"><Ic n="mega" /></span>
            <span className="mx-tx"><b>{a.titel || tt("Aushang")}</b>
              <small>{[a.grund === "geaendert" ? tt("geändert seit deiner Bestätigung") : null, a.autor || null,
                a.gueltigBis ? `${tt("gültig bis")} ${a.gueltigBis}` : null].filter(Boolean).join(" · ") || tt("noch nicht bestätigt")}</small></span></>);
          return onLesen
            ? <button type="button" key={a.id} className="mx-row" data-anker="sakra-mappe-aushang" data-aushang={a.id} data-grund={a.grund} onClick={onLesen}>
              {inhalt}<span className="mx-cnt u">{tt("Lesen")}</span><Ic n="chev" /></button>
            : <div key={a.id} className="mx-row" data-anker="sakra-mappe-aushang" data-aushang={a.id} data-grund={a.grund}>{inhalt}</div>;
        })}
      </div>
    </section>);
}

/** Les Aushänge à confirmer par ce lecteur (liste, ou null tant que rien n'est lu) — la carte ET le tri de « Für dich »
 *  lisent cette même liste (m1 : la ligne « Unterweisung » ne s'efface que si la carte la montre). */
function useAushaengeOffen(leser) {
  const aktiv = !!(leser && (leser.id || leser.name));
  const s = RQ.useQuery({ queryKey: ANSCHLAEGE_QK, queryFn: () => anschlaegeRepository.list(), enabled: aktiv });
  const l = RQ.useQuery({ queryKey: LESUNGEN_QK, queryFn: () => anschlaegeRepository.lesungen(), enabled: aktiv });
  if (!aktiv) return null;
  const roh = aushaengeZuBestaetigen(s.isSuccess ? s.data : null, l.isSuccess ? (l.data || {}) : null, leser);
  const alle = s.isSuccess ? alleAnschlaege(s.data) : [];
  return Array.isArray(roh) ? roh.map((o) => { const a = alle.find((x) => x && x.id === o.id) || {};
    return { ...o, autor: a.von ? autorAnzeige(a.von, a.vonRolle) : "", gueltigBis: a.gueltigBis ? berlinDatum(a.gueltigBis) : "" }; }) : roh;
}

export function AufgabenKarte({ liste = [], erledigt = 0, titel = "Noch offen", leerText = "Alles erledigt", bereit = true, quelle = null, knopf = null }) { const [getan, setGetan] = useState([]);   // 24.12 `knopf` (knoepfe1224.js) : le bouton qui règle la ligne ; T28 : `quelle`, les clés lues — tombée, « Nichts offen » devient l'état d'erreur (ui:fehlerzustand)
  // C 11:06Z : tant qu'une source n'est pas lue, aucun compte (« 4 offen · 0/4 » était faux sous charge) : un squelette.
  if (!bereit) return (
    <section className="mx-card" data-anker="start.ma.heute" aria-busy="true">
      <div className="mx-sec-h"><h3>{tt(titel)}</h3></div>
      <div className="mx-skel" data-anker="heute.aufgaben.laedt" aria-label={tt("Wird geladen")}><i /><i /><i /></div>
    </section>);
  const r = aufgabenRing(liste.length, erledigt);
  return (
    <section className="mx-card" data-anker="start.ma.heute">
      <div className="mx-sec-h"><h3>{tt(titel)}</h3><small>{liste.length ? `${liste.length} ${tt("offen")}` : tt("alles erledigt")}</small>
        <Ring {...r} /></div>
      {liste.length ? aufgabenGruppieren(liste).map((G) => (
        <div key={G.g} data-anker="heute.gruppe" data-gruppe={G.g}>
          <div className={"mx-grp-l" + (G.ton ? " " + G.ton : "")}>{tt(G.wort)}</div>
          {G.liste.map((z) => {
            const [ic, col] = zeileBild(z.id);
            const inhalt = (<>
                <span className="mx-tic" style={COL[col]}><Ic n={ic} /></span>
                <span className="mx-tx"><b>{z.zahl ? `${z.zahl} ` : ""}{tt(z.verb)}</b>{z.sub ? <small>{z.sub}</small> : null}</span>
                {z.due ? <span className={fristKlasse(z)}>{tt(z.due)}</span> : null}</>); const k = knopf ? knopf(z) : null; if (k) return <LoesZeile key={z.id} z={z} k={k} fristKlasse={fristKlasse(z)} bild={<span className="mx-tic" style={COL[col]}><Ic n={ic} /></span>} onGetan={(text, zurueck = null) => setGetan((l) => [...l.filter((x) => x.id !== z.id), { id: z.id, verb: z.verb, text, zurueck }])} />;
            // Sans porte (viewAs) : la ligne se lit, elle n'est pas un bouton grisé (A 16:11Z).
            return z.tuer
              ? <button type="button" key={z.id} className="mx-task" data-anker="start.ma.tun" data-id={z.id} onClick={z.tuer}>{inhalt}</button>
              : <div key={z.id} className="mx-task" data-anker="start.ma.tun" data-id={z.id}>{inhalt}</div>;
          })}
        </div>)) : <LeerOderFehlerSchalter quelle={quelle} className="mx-lead"><p className="mx-lead" data-anker="start.ma.alles">✓ {tt(leerText)}</p></LeerOderFehlerSchalter>}
      {getan.filter((x) => !liste.some((z) => z.id === x.id)).map((x) => <div key={x.id} className="mx-done-l" role="status" data-anker="loesen.getan"><Ic n="check" />{x.zurueck ? <span className="mx-loes-g">{tt(x.verb)}{/\?$/.test(x.verb) ? " " : ": "}{tt(x.text)}</span> : <>{tt(x.verb)}{/\?$/.test(x.verb) ? " " : ": "}{tt(x.text)}</>}{x.zurueck ? <RueckKnopf zurueck={x.zurueck} onZurueck={() => setGetan((l) => l.filter((y) => y.id !== x.id))} /> : null}</div>)}{erledigt > 0 ? <div className="mx-done-l" data-anker="heute.erledigt"><Ic n="check" />{erledigt} {tt("heute erledigt")}</div> : null}
    </section>);
}

// Le titre d'un document : le mot et le code de la Baustelle (« Leistungsnachweis · BS-021 », heute-*.png) ; sans code,
// le nom tel qu'il est.
const bsKurz = (b) => { const m = /\bBS-\d+\b/.exec(String(b || "")); return m ? m[0] : String(b || ""); };
export function ZurUnterschriftKarte({ zu = null, onDokument = null, nurLesen = false }) {
  if (!zu || !zu.gemessen || !Array.isArray(zu.liste) || !zu.liste.length) return null;
  const n = zu.liste.filter((d) => d.art === ZU_ART.UNTERSCHREIBEN).length;
  return (
    <section className="mx-card mx-zu" data-anker="sakra-mappe-zur-unterschrift">
      <div className="mx-sec-h"><h3>{tt("Zur Unterschrift")}</h3>{n ? <span className="mx-cnt u" data-anker="sakra-mappe-zu-anzahl">{n}</span> : null}
        <small>{tt("in der App vorbereitet")}</small></div>
      <div className="mx-zu-l">
        {zu.liste.map((d) => {
          const art = d.fertig ? "fertig" : d.art === ZU_ART.UNTERSCHREIBEN ? "unterschreiben" : "wartet";
          return (
            <div key={d.id} className={"mx-zu-i " + art} data-anker="sakra-mappe-zu-dokument" data-dokument={d.id} data-vorlage={d.vorlage}>
              <span className="mx-zu-ic"><Ic n={/check/i.test(`${d.wort || ""} ${d.vorlage || ""}`) ? "list" : /kontroll/i.test(`${d.wort || ""} ${d.vorlage || ""}`) ? "shield" : "doc"} /></span>
              <span className="mx-tx"><b>{tt(d.wort || "Dokument")}{d.baustelle ? ` · ${bsKurz(d.baustelle)}` : ""}</b>
                <small>{d.von ? berlinDatum(d.von) : ""}{d.bis && d.bis !== d.von ? ` – ${berlinDatum(d.bis)}` : ""}{` · ${tt("Version")} ${d.version}`}
                  {d.gabarit ? ` · ${d.unterschrieben}/${d.imApp} ${tt("unterschrieben")}` : ""}
                  {d.gabarit && d.fuerMich && d.fuerMich.length ? ` · ${d.fuerMich.length} ${tt("zu unterschreiben")}` : ""}</small>
                {d.art === ZU_ART.WARTET ? <span className="mx-zu-h" data-anker="sakra-mappe-zu-wartet">{tt("Deine Unterschrift folgt, sobald diese Pflichtangaben vorliegen:")} {(d.fehlt || []).map((f) => tt(f)).join(", ")}</span> : null}
                {d.art === ZU_ART.KENNTNIS ? <span className="mx-zu-h" data-anker="sakra-mappe-zu-kenntnis">{tt("Nur zur Information: keine Unterschrift von dir auf diesem Dokument.")}</span> : null}
              </span>
              {onDokument ? <button type="button" className={"mx-mini " + (d.art === ZU_ART.UNTERSCHREIBEN && !nurLesen ? "gold" : "line")} data-anker="sakra-mappe-zu-oeffnen"
                onClick={() => onDokument(d.id)}>{tt(d.art === ZU_ART.UNTERSCHREIBEN && !nurLesen ? "Öffnen und unterschreiben" : "Öffnen")}</button> : null}
            </div>);
        })}
      </div>
      <p className="mx-lead">{tt("Die App bereitet Leistungsnachweis, Checkliste und Kontrollbogen aus dem Plan vor. Du liest, unterschreibst mit dem Finger — das PDF geht danach von selbst weiter.")}</p>
    </section>);
}

// Kontakte : la rangée d'avatars de la palette (2, 14, 17) ; couleurs des canaux d'équipe par jetons
// (ma-app-tokens.json, js_farbzuordnung) — le premier garde le nachtblau de .mx-av ; 2e et 3e : indigo et bleu-vert de
// l'image (--mx-avatar-neu / -see, A 10:45Z : heute-vor.png et dk-heute.png n'ont aucun pixel --lila).
// Fonds sémantiques : clairs en sombre (ce sont des couleurs de TEXTE de la maison) → l'initiale y passe en nuit (.mx-av-f, A 09:59Z).
const AV_FARBE = [null, "var(--mx-avatar-neu)", "var(--mx-avatar-see)", "var(--st-ok)", "var(--st-warn)"];
const kontaktZeile = (L) => {
  const gr = []; for (const k of L) { const lab = k.label || ""; const g = gr.find((x) => x.lab === lab); if (g) g.n.push(k.name); else gr.push({ lab, n: [k.name] }); }
  // « Ansprechpartner » ne se répète pas : le nom le dit déjà (« Einsatzleitung MA-2 », heute-*.png).
  return gr.map((g) => [g.lab && g.lab !== "Ansprechpartner" ? tt(g.lab === "Kollege" && g.n.length > 1 ? "Kollegen" : g.lab) : "", g.n.filter(Boolean).join(", ")].filter(Boolean).join(" ")).join(" · ");
};
// Sous-titres de la palette : Arbeit & Sicherung = ce qui se fait et ses papiers (l'A-Nr. est déjà dans le héros) ;
// Material = combien de postes, combien déjà chez toi.
// Arbeit & Sicherung : la palette dit « Schienenwechsel Gleis 3 · Betra 4711 · SiPla » — ce que le Zusatz de la cellule
// nomme (Art der Arbeit, Betra, SiPla) ; sans Zusatz, le client et la fonction comme avant.
const massnahmeZeile = (e, z = null) => (z && [z.artDerArbeit, z.betra, z.sipla].filter(Boolean).join(" · ")) || [e.kunde, e.funktion].filter(Boolean).join(" · ");
// A 15:36Z (inventaire, materialZeile) : « davon bei dir » compte les postes ATTENDUS par cette Schicht qui sont chez toi,
// pas tout ce que le magasin met chez toi (la palette dit 3 quand l'Einsatz attend 6 postes dont 3 sont chez toi ; tout
// le stock de la personne en disait 5). Un nom se lit d'une chaîne ou d'un objet du Lager (name / artikel / bezeichnung).
const materialName = (x) => String((x && typeof x === "object" ? x.name || x.artikel || x.bezeichnung : x) || "").trim().toLowerCase();
const materialZeile = (m, ueb = 0) => {
  const liste = Array.isArray(m.posten) ? m.posten : Array.isArray(m.erwartet) ? m.erwartet : [];
  const n = liste.length;
  const namen = new Set(liste.map(materialName).filter(Boolean));
  const b = Array.isArray(m.beiMir) ? m.beiMir.filter((x) => namen.has(materialName(x))).length : 0;
  return n ? [`${n} ${tt(n === 1 ? "Position" : "Positionen")}`, b ? `${b} ${tt("davon bei dir")}` : "", ueb ? tt("Übergabe bestätigen") : ""].filter(Boolean).join(" · ") : "";
};
const ZEILE_IC = { kontakte: "users", hinweise: "info", massnahme: "site", dokumente: "doc", material: "material", chat: "team" };
function PanelInhalt({ k, ms, onDokument, onNichtErhalten = null, name = "", nurLesen = false }) {
  const liste = (x) => (x && Array.isArray(x.liste) ? x.liste : []);
  const e = ms.einsatz || {};
  const leer = (t) => <p className="mx-lead">{tt(t)}</p>;
  if (k === "kontakte") { const L = liste(ms.kontakte); return L.length ? <div className="mx-rows">{L.map((x, i) => (
    <div key={i} className="mx-row" data-anker="heute.panel.kontakt"><span className="mx-ri"><Ic n="phone" /></span>
      <span className="mx-tx"><b>{x.name || tt("ohne Namen")}</b><small>{[x.label && tt(x.label), x.telefon || tt("keine Nummer hinterlegt")].filter(Boolean).join(" · ")}</small></span>
      {x.telefon ? <a className="mx-mini line" href={`tel:${String(x.telefon).replace(/\s+/g, "")}`}>{tt("Anrufen")}</a> : null}</div>))}</div>
    : leer("Für diese Schicht ist kein Kontakt hinterlegt."); }
  if (k === "hinweise") { const L = liste(ms.hinweise); return L.length ? <div className="mx-rows">{L.map((h, i) => (
    <div key={i} className="mx-row" data-anker="heute.panel.hinweis"><span className={"mx-ri" + (h.kritisch ? " r" : "")}><Ic n={h.kritisch ? "warn" : "info"} /></span>
      <span className="mx-tx"><b>{h.text}</b>{h.kategorieLabel ? <small>{tt(h.kategorieLabel)}</small> : null}</span></div>))}</div>
    : leer("Für diese Schicht ist kein Hinweis hinterlegt."); }
  if (k === "massnahme") { const F = [["Baustelle", e.baustelle], ["Kunde", e.kunde], ["A-Nr.", e.anr], ["Funktion", e.funktion], ["Treffpunkt", e.treffpunkt], ["Ansprechpartner", e.ansprechpartner], ["Uhrzeit", e.uhrzeit]].filter(([, v]) => v);
    return <div className="mx-rows">{F.map(([t, v]) => <div key={t} className="mx-row"><span className="mx-tx"><small>{tt(t)}</small><b>{v}</b></span></div>)}</div>; }
  if (k === "dokumente") { const L = liste(ms.dokumente); return L.length ? <div className="mx-rows">{L.map((d) => (
    <div key={d.id || d.wort} className="mx-row" data-anker="heute.panel.dokument"><span className="mx-ri"><Ic n="doc" /></span>
      <span className="mx-tx"><b>{tt(d.wort || "Dokument")}</b>{d.version ? <small>{tt("Version")} {d.version}</small> : null}</span>
      {onDokument && d.id ? <button type="button" className={"mx-mini " + (!nurLesen && Array.isArray(d.fuerMich) && d.fuerMich.length && d.offen > 0 ? "gold" : "line")} onClick={() => onDokument(d.id)}>
        {!nurLesen && Array.isArray(d.fuerMich) && d.fuerMich.length && d.offen > 0 ? tt("Öffnen und unterschreiben") : tt("Öffnen")}</button> : null}</div>))}</div>
    : leer(ms.dokumente && ms.dokumente.gemessen === false ? "Die Dokumente dieser Schicht wurden nicht gelesen." : "Für diese Schicht liegt kein Dokument vor."); }
  if (k === "material") { const m = ms.material || {};
    const P = Array.isArray(m.posten) ? m.posten : (Array.isArray(m.erwartet) ? m.erwartet.map((x) => ({ name: typeof x === "string" ? x : (x && x.name) || "" })) : []);
    return P.length ? <div className="mx-rows">{P.map((p, i) => (
      <div key={i} className="mx-row" data-anker="heute.panel.material"><span className="mx-ri"><Ic n="material" /></span>
        <span className="mx-tx"><b>{p.name}</b>{p.menge != null ? <small>{p.menge}{p.einheit ? " " + p.einheit : ""}</small> : null}</span>
        {onNichtErhalten && !nurLesen && Array.isArray(m.posten) ? <button type="button" className="mx-mini line" data-anker="sakra-mappe-material-nicht-erhalten" data-artikel={p.artikelId || p.name}
          onClick={() => onNichtErhalten({ weekTag: e.weekTag, block: e.block, tag: e.tag, baustelle: e.baustelle, artikel: p.name, artikelId: p.artikelId,
            menge: p.menge, person: name, eigentum: m.eigentum ? m.eigentum.wert : null, firma: m.eigentum ? m.eigentum.firma : null })}>
          {tt("Nicht erhalten")}</button> : null}</div>))}</div>
      : leer("Für diese Schicht ist kein Material geplant."); }
  return null;
}

/** Le sheet de la palette (.mx-scrim + .mx-sheet.on) : monté seulement ouvert (fermé, un élément fixe
 *  par l'appelant ; fermé, un élément fixe traînerait sous l'écran), « on » posé à l'image suivante pour garder l'entrée animée ; Échap et le fond ferment. */
export function Sheet({ titel, unter = "", onZu, children }) {
  const [an, setAn] = useState(false); const zuRef = useRef(onZu); const xRef = useRef(null); const zu = useRueckTaste(true, onZu);   // PR-ma-f-03 : le Retour ferme la feuille (une entrée d'historique, consommée par ✕ / fond / Échap)
  // revue 11.11 : Échap appelle le onZu du moment (zuRef), sans se réabonner à chaque rendu.
  useLayoutEffect(() => { zuRef.current = zu; }, [zu]);
  useEffect(() => {
    const raf = typeof requestAnimationFrame === "function" ? requestAnimationFrame : (f) => setTimeout(f, 0);
    raf(() => setAn(true));
    // revue 11.11 (sheetFokus.js) : une seule écoute d'Échap ; focus sur « Schließen », rendu à l'élément d'avant.
    return sheetOeffnen({ doc: typeof document === "undefined" ? null : document, zuRef, knopf: xRef.current });
  }, []);
  return (<>
    <div className={"mx-scrim" + (an ? " on" : "")} role="presentation" onClick={zu} />
    <div className={"mx-sheet" + (an ? " on" : "")} role="dialog" aria-modal="true" aria-label={titel} data-anker="heute.panel">
      <div className="mx-sh-h"><h3>{titel}</h3>{unter ? <small>{unter}</small> : null}
        <button type="button" className="mx-x" data-anker="heute.panel.schliessen" ref={xRef} aria-label={tt("Schließen")} onClick={zu}><Ic n="x" /></button></div>
      <div className="mx-sh-b">{children}</div>
    </div></>);
}

export function AllesZurSchichtKarte({ ms, zu = null, chatUngelesen = 0, uebergaben = 0, kollegen = [], zusatz = null, onChat = null, onDokument = null, onNichtErhalten = null, name = "", nurLesen = false }) {
  const [offen, setOffen] = useState(null);
  // Material : la pastille compte les gestes (Übergaben à confirmer), pas les postes (palette « 1 », rouge).
  // Dokumente (palette « 2 zu unterschreiben », rouge) : les documents de CETTE Baustelle que « Zur Unterschrift » dit à
  // signer par toi ; le sous-titre nomme d'abord les papiers du Zusatz (Betra, SiPla), puis ceux de la Mappe.
  const bs = bsKurz(ms && ms.einsatz && ms.einsatz.baustelle);
  const zuHier = zu && zu.gemessen && Array.isArray(zu.liste) ? zu.liste.filter((d) => d && d.art === ZU_ART.UNTERSCHREIBEN && bsKurz(d.baustelle) === bs).length : null;
  const papiere = [zusatz && zusatz.betra ? "Betra" : "", zusatz && zusatz.sipla ? "SiPla" : ""].filter(Boolean);
  const zeilen = alleszurSchichtZeilen(ms, { chatUngelesen }).map((z) => (z.k === "material" ? { ...z, n: uebergaben, dringend: uebergaben > 0 }
    : z.k === "dokumente" ? { ...z, s: [...papiere, z.s].filter((x) => x && x !== "—").join(", ") || z.s, ...(zuHier != null ? { n: zuHier, dringend: zuHier > 0 } : {}) }
      // Schicht-Chat : « Schicht-Chat BS-014 », « im Team · neue Nachrichten » (heute-*.png).
      : z.k === "chat" ? { ...z, t: `${tt("Schicht-Chat")} ${bs}`.trim(), s: chatUngelesen > 0 ? `${tt("im Team")} · ${tt("neue Nachrichten")}` : tt("im Team") } : z));
  // Palette (heute-*.png « Einsatzleitung MA-2 · Kollegen MA-14, MA-17 », avatars 2 · 14 · 17) : les contacts de la
  // Mappe, puis les collègues de CETTE Schicht (l'équipe du héros), sans doublon de nom.
  // Le contact d'Einweisung (SAS, FLAPO) a sa ligne dans la liste à faire (« Einweisung SAS · 06:45 · MA-3 ») : la ligne
  // Kontakte garde l'Ansprechpartner et les collègues (le volet les montre tous).
  const ausMappe = (ms && ms.kontakte && Array.isArray(ms.kontakte.liste) ? ms.kontakte.liste : []).filter((k) => k && k.name && !/^einweisung_/.test(k.art || ""));
  const kontakte = [...ausMappe, ...(Array.isArray(kollegen) ? kollegen : []).filter((t) => t && t.name && !ausMappe.some((k) => k.name === t.name))
    .map((t) => ({ name: t.name, label: "Kollege" }))];
  if (!zeilen.length) return null;
  const z0 = offen ? zeilen.find((z) => z.k === offen) : null;
  return (
    <section className="mx-card" data-anker="heute.alles-zur-schicht">
      <div className="mx-sec-h"><h3>{tt("Alles zur Schicht")}</h3><small>{bsKurz(ms.einsatz.baustelle)}</small></div>
      <div className="mx-rows">
        {zeilen.map((z) => (
          <button type="button" key={z.k} className="mx-row" data-anker="heute.alles-zur-schicht.zeile" data-k={z.k}
            aria-haspopup={z.k === "chat" ? undefined : "dialog"}
            onClick={() => { if (z.k === "chat") { if (onChat) onChat(); } else setOffen(z.k); }}>
            <span className="mx-ri"><Ic n={ZEILE_IC[z.k] || "info"} /></span>
            <span className="mx-tx"><b>{z.k === "chat" ? z.t : tt(z.t)}</b><small>{(z.k === "kontakte" && kontakte.length ? kontaktZeile(kontakte) : z.k === "massnahme" ? massnahmeZeile(ms.einsatz || {}, zusatz)
              : z.k === "material" ? materialZeile(ms.material || {}, uebergaben) : "") || z.s}</small></span>
            {z.k === "kontakte" && kontakte.length ? <span className="mx-avs" aria-hidden="true">{kontakte.slice(0, 3).map((k, i) => (
              <span key={i} className={AV_FARBE[i] ? "mx-av sm mx-av-f" : "mx-av sm"} data-buchst={/^\p{L}{2}$/u.test(initialen(k.name)) ? "" : undefined} style={AV_FARBE[i] ? { background: AV_FARBE[i] } : undefined}>{initialen(k.name)}</span>))}</span>
            : z.n > 0 ? <span className={"mx-cnt" + (z.dringend ? " u" : "") + (z.k === "dokumente" && z.dringend ? " mx-cnt-w" : "")}>{z.k === "dokumente" && z.dringend ? `${z.n} ${tt("zu unterschreiben")}` : z.n}</span> : null}
            <Ic n="chev" />
          </button>))}
      </div>
      {z0 ? <Sheet titel={tt(z0.t)} unter={ms.einsatz.baustelle} onZu={() => setOffen(null)}>
        {<PanelInhalt k={z0.k} ms={ms} name={name} nurLesen={nurLesen} onNichtErhalten={onNichtErhalten} onDokument={onDokument ? (id) => { setOffen(null); onDokument(id); } : null} />}
      </Sheet> : null}
    </section>);
}

export function WocheKarte({ tage = [], kw = "", frei = false, onTag = null, onPlan = null }) {
  const n = tage.reduce((s, t) => s + t.schichten.filter((x) => x.zaehlt !== false).length, 0); const ohneId = tage.some((t) => t && t.ohneId === true);   // R-MA1 (ma:sicht_nur_ich_1219) : semaine non attribuable
  // « BS-014 · Nordring · Gleis 3 » → « 014 » : le code vit dans le premier segment (palette : 014 / 021 / 040).
  const kurz = (b) => { const kopf = String(b || "").split(" · ")[0]; const m = /(\d{3})\D*$/.exec(kopf); return m ? m[1] : (kopf || "—"); };
  return (
    <section className="mx-card" data-anker="start.ma.woche">
      <div className="mx-sec-h"><h3>{tt(frei ? "Ab morgen" : "Diese Woche")}</h3>
        <small data-anker="start.ma.woche.zahl">{kw ? `${kw} · ` : ""}{ohneId ? tt("nicht gelesen") : <>{n} {tt(n === 1 ? "Schicht" : "Schichten")}</>}</small>
        {onPlan ? <button type="button" className="mx-r" onClick={onPlan}>{tt("Zum Plan")}</button> : null}</div>
      <div className="mx-week">
        {tage.map((t) => { const s = t.schichten[0] || null; return (
          <button type="button" key={t.tag} className={"mx-day" + (t.heute ? " today" : "") + (s ? "" : " off")} data-anker="start.ma.tag" data-tag={t.tag} title={s && s.baustelle ? String(s.baustelle) : undefined}
            aria-current={t.heute ? "date" : undefined} onClick={() => (s ? onTag && onTag(t, s) : onPlan && onPlan())}>
            {tt(t.kurz)}<b>{String(t.nr).padStart(2, "0")}</b><i>{s ? kurz(s.baustelle) + (t.schichten.length > 1 ? "+" : "") : ohneId ? "–" : tt("frei")}</i>
          </button>); })}
      </div>
    </section>);
}

// Neu in Team (dk-heute.png) : l'heure aujourd'hui, « gestern » la veille, sinon la date courte (jour de Berlin) ;
// la Baustelle par son code seul (« MA-14 · BS-014 ») ; l'avatar dit la personne (« 2 », « 14 ») ou « D » (Disposition),
// en nachtblau pour l'Abteilung, en indigo (--mx-avatar-neu, A 10:45Z) pour la Dispo et les fils de Schicht.
export function NeuInTeamKarte({ eintraege = [], ungelesen = 0, onTeam = null, onFaden = null, jetzt = null, nichtGelesen = false }) {   // nichtGelesen : fix:dossier_audit_1219 (vient de neuInTeamDaten.js, jamais posé sous AUS)
  const j = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  // MA-13, tâche (a) de A : plusieurs messages du même expéditeur font UNE ligne, et le texte est lu
  // comme dans un fil de Team (gras, italique, liens courts) au lieu d'arriver en pavé brut.
  const gruppen = buendeln(eintraege);
  const lesen = onFaden || onTeam;
  return (
    <section className="mx-card" data-anker="heute.neu-in-team">
      <div className="mx-sec-h"><h3>{tt("Neu in Team")}</h3><small>{ungelesen > 0 ? `${ungelesen} ${tt("ungelesen")}` : nichtGelesen ? tt("nicht gelesen") : tt("alles gelesen")}</small>
        {onTeam ? <button type="button" className="mx-r" data-anker="heute.neu-in-team.oeffnen" onClick={onTeam}>{tt("Team öffnen")}</button> : null}</div>
      {gruppen.length ? <div className="mx-msgs">{gruppen.map((g) => {
        const v = vorschau(g.text);
        return (
        <div key={g.id} className="mx-msg" data-anker="heute.neu-in-team.msg" data-art={g.art} data-anzahl={g.anzahl > 1 ? g.anzahl : undefined}>
          <span className={g.art === "abteilung" ? "mx-av sm" : "mx-av sm mx-av-f"} style={g.art === "abteilung" ? undefined : { background: "var(--mx-avatar-neu)" }} aria-hidden="true">{neuAvatar(g)}</span>
          <span className="mx-tx"><b>{tt(g.wer)}{g.wo ? ` · ${g.art === "baustelle" ? bsKurz(g.wo) : g.wo}` : ""}</b><span>{neuZeit(g.ts, j)}</span>
            <p data-anker="heute.neu-in-team.vorschau">
              <b className="mx-neu-titel"><NachrichtText text={v.titel} tt={tt} pli={false} /></b>
              {v.rest ? <span className="mx-neu-rest"><NachrichtText text={v.rest} tt={tt} pli={false} /></span> : null}
            </p>
            {g.anzahl > 1 ? <small className="mx-neu-zahl" data-anker="heute.neu-in-team.gruppe">{`${g.anzahl} ${tt("Nachrichten")}`}</small> : null}
            {lesen ? <button type="button" className="mx-neu-lesen" data-anker="heute.neu-in-team.lesen"
              onClick={() => lesen(g.eintraege[0])}>{tt("Im Team lesen")}{" \u203a"}</button> : null}
          </span>
        </div>); })}</div> : nichtGelesen ? <p className="mx-lead" data-anker="heute.neu-in-team.nicht-gelesen">{tt("Nachrichten nicht gelesen.")}</p> : <p className="mx-lead">{tt("Noch keine Nachrichten.")}</p>}
    </section>);
}

// ---------- La page ----------
/** `q` : les mêmes sources que LageMitarbeiter (heuteQuellen, App.jsx) ; `basis` : les lignes déjà lues
 *  (Schicht bestätigen, unterschreiben, LN, Kompass, Nachweise), calculées par l'hôte. */
export default function MaHeute({ q, name = "", jetzt = null, basis = [], basisGelesen = false, naechste = null, zurUnterschrift = null,
  onPlan = null, onDokument = null, onNichtErhalten = null, onAushaenge = null, onAbweichung = null, onJosan = null, josanHinweis = null, neuInTeam = null, kw = "", vorgabe = null, unterwegs = null, lageKarte = null, lage = null, abend = null }) {
  // `vorgabe` : réservé au seed de DEV (vorschau/heuteSeed.js, jamais en prod) — Schicht du jour, semaine,
  // liste et Aushänge déjà faits, pour mesurer l'écart contre les images sans réseau ni base.
  const V = vorgabe || {};
  // « Abweichung melden » (QM-01) : le formulaire d'avant ET la liste des Meldungen, dans une feuille de la palette
  // (DÉCIDÉ A 04:22Z) ; sous Heute, le bloc d'avant est masqué en mode neuf (MA_APP_CSS, coque).
  const [abwOffen, setAbwOffen] = useState(false);
  const zeit = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  const breit = useBreit(), platz = !breit && maPlatzAn(), [standUnten, setStandUnten] = useState(null), [nachOffen, setNachOffen] = useState(null);   // ma:platz_1223 : l'information en bas
  const meId = (q && q.me && q.me.id) || "";
  useLetzterPlan({ data: q && q.data, name, meId, nurLesen: !!(q && q.nurLesen) || !!V.heute }); const daten = q ? q.data : null, ungewiss = useFreiUngewiss(daten && daten.weeks, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : undefined); useEffect(() => { anwesenMerken(meId, q && q.anwesen); }, [meId, q]);
  const minute = Math.floor(zeit.getTime() / 60000);
  /* AUDIT2-1113 A2-ma-15 : un jour d'absence ACCORDÉE (Urlaub, Krank — buildAbsences, la même table que le Plan « abwesend »), */ /* Heute ne montre pas la Schicht (ni « Ich bin vor Ort », ni PSA « vor Beginn »). Liste illisible : rien n'est retiré. */ const [antraegeH, setAntraegeH] = useState(null); useEffect(() => { let ok = true; heuteAntraegeLesen().then((l) => { if (ok) setAntraegeH(Array.isArray(l) ? l : null); }, () => {}); return () => { ok = false; }; }, [daten, q && q.antraege]); const absH = useMemo(() => (antraegeH ? buildAbsences(mitEigenerKrankmeldung(antraegeH, meId, name)) : null), [antraegeH, meId, name]); const mappeH = useMemo(() => mappeOhneAbwesenheit(q && q.mappe, absH, name), [q, absH, name]); const gerechnet = useMemo(() => (daten ? heuteSchichten(daten, name, meId, new Date(minute * 60000)).filter((s) => !(absH && s.dd && isAbsent(absH, name, s.dd))) : []), [daten, name, meId, minute, absH]);
  const heute = V.heute || gerechnet;
  const s0 = heuteHauptSchicht(heute, zeit);
  const ph = s0 ? schichtPhase(s0, zeit) : null;
  // Le Zusatz brut d'un Einsatz (Einweisung : art, zeit, ort, akteur) et les stammdaten (PSA par fonction).
  const zusatzFuer = useCallback((e) => (daten ? zusatzDerSchicht(daten, e) : null), [daten]);
  const quellen = { basis, ist: (q && q.ist) || null, me: q && q.me, name, sd: daten ? daten.stammdaten || null : null, zusatzFuer, verf: q && q.verf, psaq: q && q.psaq, anwesen: q && q.anwesen, heute, mappe: mappeH, abwesend: absH, istSakra: q && q.istSakra,
    jetzt: zeit, onTab: q && q.onTab, onSchicht: q && q.onSchicht, onProfil: q && q.onProfil, onAushaenge, onTeamGruppe: (q && q.onTeamGruppe) || null, basisGelesen, nurLesen: !!(q && q.nurLesen) };
  const A = useHeuteAufgaben(quellen);
  const { liste: roh, erledigt, gelesen } = V.aufgaben || A, alle = Array.isArray(roh) && !V.aufgaben && antwortenUngelesen() ? roh.filter((z) => !(z && (z.id === "bestaetigen" || z.id === "weitere"))) : roh;
  // Jour libre (heute-frei.png, « Für dich » : 3 lignes) : ce qui a déjà SA carte sur l'écran n'est pas répété dans la
  // liste — les documents à signer (Zur Unterschrift) et les Aushänge à confirmer (Aushänge zu bestätigen). Un jour de
  // Schicht, la palette les garde dans « Dringend » (heute-vor.png) : ils pressent avant le début.
  // m1 : chaque ligne ne s'efface que si SA carte est à l'écran, avec la condition même de son rendu.
  const leser = q ? { id: meId || null, name, istSakra: !!q.istSakra } : null;
  const aushaengeOffen = useAushaengeOffen(V.aushaenge ? null : leser);
  const aushaengeListe = V.aushaenge || aushaengeOffen;
  const zuKarte = !!(zurUnterschrift && zurUnterschrift.gemessen && Array.isArray(zurUnterschrift.liste) && zurUnterschrift.liste.length);
  const aushangKarte = Array.isArray(aushaengeListe) && aushaengeListe.length > 0;
  const liste = s0 || !Array.isArray(alle) ? alle : alle.filter((z) => !(z && ((z.id === "unterschreiben" && zuKarte) || (z.id === "unterweisung" && aushangKarte))));
  const fgQ = RQ.useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste() });
  const [fgAlle, fgAlleGelesen] = useMitHandfahrten(fgQ.data), fgS = s0 ? fgDerSchicht(fgAlle, { maId: meId, name, datum: isoDay(s0.dd instanceof Date && !isNaN(s0.dd) ? s0.dd : zeit), baustelle: s0.baustelle }) : null;
  const fgText = V.fgText || (fgS ? (fgS.abgesagt && !fgS.binFahrer ? `${tt("Fahrgemeinschaft")}: ${tt("abgesagt")}` : fgS.binFahrer ? tt("Fahrgemeinschaft: du fährst") : `${tt("Fahrgemeinschaft")}: ${(fgS.fg.fahrer && fgS.fg.fahrer.name) || "—"} ${tt("fährt")}`) : s0 && !V.heute && (fgQ.isError || fgQ.failureCount > 0 || leseFehlerFuer(["state:fahrgemeinschaften"])) ? `${tt("Fahrgemeinschaft")}: ${tt("nicht geladen")}` : "");
  const zuListe = zurUnterschrift && zurUnterschrift.gemessen ? zurUnterschrift.liste.filter((d) => d.art === ZU_ART.UNTERSCHREIBEN) : [];
const zuWartetN = zurUnterschrift && zurUnterschrift.gemessen ? zurUnterschrift.liste.filter((d) => d && d.art === ZU_ART.WARTET).length : 0;   /* A2-ma-18 */   // audit 11.11 : l'id d'abord, la Baustelle en repli (mappeSchicht.js) — deux Schichten du jour sur la même Baustelle.
  const ms = mappeSchichtVon(q && q.mappe, s0);
  // Schicht-Chat (heute-*.png « 3 ») : les non-lus du fil de CETTE Schicht, comme la pastille Team les compte
  // (useMaBaustellen + useSchichtUnread) ; en vue empruntée (nurLesen), rien n'est lu.
  const baustellenFaeden = useMaBaustellen(daten, name);
  const schichtFaden = ms && ms.einsatz ? (baustellenFaeden || []).find((g) => g && g.weekTag === ms.einsatz.weekTag && [...(g.blocks || [])].map(Number).includes(Number(ms.einsatz.block))) || null : null;
  const fadenUngelesen = useSchichtUnread(schichtFaden ? [schichtFaden.id] : [], meId || null, { aktiv: !(q && q.nurLesen) });
  const schichtChatUngelesen = schichtFaden ? Number(fadenUngelesen[schichtFaden.id]) || 0 : (q && q.teamUngelesen) || 0; const zumChat = !q || !q.onChat ? null : () => (schichtFaden && q.onTeamFaden ? q.onTeamFaden({ konvId: schichtFaden.id }) : q.onChat(s0));   // 26.12 : « Schicht-Chat » öffnet den Faden dieser Schicht, nicht die Liste
  const zuZeigen = () => { try { const el = document.querySelector('[data-anker="sakra-mappe-zur-unterschrift"]'); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* rien */ } };
  const titel = s0 ? (ph.phase === "vor" ? "Vor deiner Schicht" : "Noch offen") : "Für dich";
  const nurLesen = !!(q && q.nurLesen);

  // HOTFIX 5 (13.12, ma:zwilling_einfach_1213) : « Dein Stand » collé sous l'en-tête — la seule chose à faire maintenant
  // (la première ligne de la liste la plus pressante) ; l'en-tête montre déjà la Schicht et la liste dit déjà « Nichts
  // offen » : ni l'une ni l'autre n'est répétée. AUS : null, l'emplacement et l'ordre de Heute ne changent pas.
  // Arbitrage Z1 (13.12, revue d'intégration) : cette ligne est AUSSI dans « Für dich » juste dessous — doublon. On garde la
  // plus complète, la ligne de la liste (son bouton, sa Frist, ses compteurs) : « Als Nächstes » ne montre plus que le maillon de SA chaîne.
  const jetztZeile = null;
  const stand = maEinfachAn() && !nurLesen ? <DeinStandKette q={q} name={name} zeit={zeit} lage={lage} zurUnterschrift={zurUnterschrift} aushaenge={aushaengeListe} fgListe={fgQ.isSuccess && fgAlleGelesen ? fgAlle || [] : undefined} jetzt={jetztZeile} nurLesen={nurLesen} offen={{ liste, gelesen }} platz={platz} unten={standUnten} danach={nachOffen} /> : null;   // HF5 bis (13.12) : sa chaîne (concept ch. 6) + la seule prochaine action ; `offen` (planspiel:ville_terrain_1222) : la même liste que « Noch offen », lue seulement clé AN
  const krankT = krankTeile(nurLesen ? null : antraegeH, meId, name, zeit, s0), heldKern = krankT.kopf ? krankT.kopf : s0
    ? <HeldSchicht schicht={s0} jetzt={zeit} me={q.me} nurLesen={nurLesen} toast={q.toast} anwesen={q.anwesen} mutiereAnwesen={q.mutiereAnwesen} wochen={(q.data && q.data.weeks) || []} zuUnterschrift={zurUnterschrift && zurUnterschrift.gemessen && zurUnterschrift.liste.length ? zuListe.length : null /* MA-1 : aucun document → on ne dit pas « Alles unterschrieben » */} zuWartet={zuWartetN}
      onUnterschrift={zuZeigen} onFahrgemeinschaft={q.onSchicht} onChat={zumChat} fgText={fgText} anr={ms && ms.einsatz ? ms.einsatz.anr : ""} />
    : ungewiss && !V.heute ? <PlanFehlt meId={meId} jetzt={zeit} /> : <HeldFrei jetzt={zeit} naechste={naechsteDa(naechste, { daten, name, meId, abs: absH, jetzt: zeit })} onPlan={onPlan}
      fristHeute={fristHeuteZahl({ aufgaben: liste, fuerDich: null, gelesen, jetzt: zeit })} />;
  /* josan:zwilling_eins_1223 : « Morgen » dès 16 h, juste après « Noch offen » (MA-1 24.12, l'ordre du 22.12. en haut) ; AUS : null */ const morgenKarte = abend ? abend({ gelesen: !!gelesen && Array.isArray(alle), anzahl: Array.isArray(alle) ? alle.length : null }) : null; const antwortFehlt = !!s0 && !V.heute && antwortenUngelesen(), held = antwortFehlt ? <>{heldKern}<AntwortenFehlen />{stand}</> : v2TerrainHeld(stand || krankT.darunter ? <>{heldKern}{krankT.darunter}{stand}</> : heldKern, { q, name, meId, zeit, onPlan, nurLesen, antraege: antraegeH, bestaetigung: MA_BESTAETIGUNG, platz });   // V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 — AN : « Was sich für dich geändert hat » sous l'en-tête ; AUS : `held` lui-même
  const aushaenge = aushaengeListe ? <AushaengeKarte offen={aushaengeListe} onLesen={onAushaenge} /> : null;
  // Für dich / Vor deiner Schicht ne compte qu'une fois TOUT lu : les sources de la liste (gelesen) et la liste des
  // Aushänge, qui retire la ligne « Unterweisung » (null tant qu'elle n'est pas lue).
  const bereit = !!gelesen && (!leser || !!V.aushaenge || aushaengeOffen !== null);
  const aufgaben = <><AufgabenKarte liste={liste} erledigt={erledigt} titel={titel} bereit={bereit} quelle={HEUTE_QUELLEN} knopf={maKnoepfeAn() ? (z) => knopfFuer(z, { nurLesen }) : null}   // M9 C24-2 (hier : un fragment — la liste, puis la carte du Gesprächstermin, aux deux mises en page ; AUS = null, rendu inchangé)
    leerText="Nichts offen : Schichten bestätigt, nichts zu unterschreiben, alle Nachweise da." /><GespraechTerminHeuteKarte nurLesen={nurLesen} jetzt={zeit} />{stand ? <div ref={setNachOffen} data-anker="heute.nach-offen" style={{ display: "contents" }} /> : null}{morgenKarte}</>;
  const zu = <><ZurUnterschriftKarte zu={zurUnterschrift} onDokument={onDokument} nurLesen={nurLesen} /><MeinZwillingPlatz nurLesen={nurLesen} /></>;   // K2 05.12 : Mein digitaler Zwilling (clé zwilling:mein_zwilling_ma_1205) après « Zur Unterschrift », aux deux mises en page (AUS : null, rendu inchangé)
  const alles = ms ? <AllesZurSchichtKarte ms={ms} zu={zurUnterschrift} kollegen={s0 && s0.team} zusatz={q.data ? zusatzDerSchicht(q.data, ms.einsatz) : null} chatUngelesen={schichtChatUngelesen} uebergaben={offeneUebergaben(q.materialBewegungen, q.me && q.me.id, name)} onChat={zumChat} onDokument={onDokument} onNichtErhalten={onNichtErhalten} name={name} nurLesen={nurLesen} /> : null;
  // FIX-TEAM 09.11 (parité Heute a) : les autres Schichten de la Mappe Sakra, repliables (ancien SakraMappe l.251-275),
  // dans la case `weitere` après « Alles zur Schicht ». DÉCISION A 02:00Z (doublon avec 2c) : cette carte-ci, seule.
  const weitere = <WeitereSchichtenKarte liste={ohneHomonymSchichten(weitereSchichten(mappeH, ms), q && q.data, name, meId)} />;
  // « Ab morgen » un dimanche libre : la semaine qui commence demain (heute-frei.png : KW 46, aucun jour en surbrillance).
  const morgen = (zeitBerlinMaAn() && morgenBerlin(zeit)) || (() => { const m = new Date(zeit); m.setDate(m.getDate() + 1); return m; })();   // clé AN : demain à Berlin
  const naechsteWoche = !s0 && (zeitBerlinMaAn() ? sonntagBerlin(zeit) : zeit.getDay() === 0);   // clé AN : dimanche à Berlin
  const wocheKarte = q && !(ungewiss && !V.woche) ? <WocheKarte tage={V.woche || (naechsteWoche ? wocheMoSo(q.data, name, morgen, meId).map((t) => ({ ...t, heute: false })) : wocheMoSo(q.data, name, zeit, meId))}
    // ba-01 (11.11, parcours local 390 px, un mercredi libre) : « Ab morgen · KW 46 · 2 Schichten » avec lundi et mardi PASSÉS
    // (« vorbei » au Plan) — le titre mentait. « Ab morgen » n'est vrai que lorsque la carte montre la semaine qui commence
    // demain (dimanche libre) ; sinon elle montre la semaine en cours, passé compris : « Diese Woche ».
    kw={naechsteWoche ? (startKw(morgen) || kw) : kw} frei={naechsteWoche} onPlan={onPlan}
    onTag={(t, s) => q.onSchicht && q.onSchicht({ ...s, weekTag: t.weekTag })} /> : null;
  const woche = wocheKarte;
  const abwBlatt = abwOffen && q && q.me && !nurLesen ? <Sheet titel={tt("Abweichung melden")} onZu={() => setAbwOffen(false)}>
    <div data-anker="heute.abweichung.blatt"><MaAbweichungMelden me={q.me} weeks={(q.data && q.data.weeks) || []} toast={q.toast} nurLesen={nurLesen} palette onZu={() => setAbwOffen(false)} /></div>
  </Sheet> : null;
  const leiseKern = ((onAbweichung || q) && !nurLesen) || onJosan ? <div className="mx-quiet">
    {(onAbweichung || q) && !nurLesen ? <button type="button" data-anker="heute.abweichung" onClick={q && q.me ? () => setAbwOffen(true) : onAbweichung}><Ic n="flag" />{tt("Abweichung melden")}</button> : null}
    {onJosan ? <button type="button" data-anker="heute.josan" onClick={onJosan}><Ic n="spark" />{tt("Frag Wily")}</button> : null}</div> : null, leise = platz ? <><div ref={setStandUnten} data-anker="heute.stand-unten" />{leiseKern}</> : leiseKern;
  const josan = josanHinweis ? <div className="mx-josan" data-anker="heute.josan-denkt-mit"><Ic n="spark" />
    <span><b>{tt("Wily denkt mit:")}</b> {josanHinweis.text} {josanHinweis.onZiel ? <button type="button" className="mx-lnk" onClick={josanHinweis.onZiel}>{tt("Im Profil ansehen")}</button> : null}</span></div> : null;
  const neu = neuInTeam ? <NeuInTeamKarte {...neuInTeam} jetzt={zeit} /> : null;

  return (
    <div className="mx-page" data-anker="ma-heute" data-moment={s0 ? ph.phase : "frei"}>
      {breit ? (<>
        <div className="mx-col">{held}{unterwegs}{aushaenge}{aufgaben}{leise}{josan}</div>
        {/* « Deine Lage » : carte repliée au bureau seulement ; au téléphone, ligne du menu de l'en-tête (DÉCISION A 03:25Z, porte Heute 390). */}
        <div className="mx-col">{zu}{alles}{weitere}{woche}{neu}{lageKarte}</div>
      </>) : (<>{held}{unterwegs}{alles}{weitere}{woche}{aushaenge}{aufgaben}{zu}{lageKarte}{leise}{josan}</>)}   {/* HOTFIX 11.11 (propriétaire) : au téléphone, « Alles zur Schicht » puis « Diese Woche » viennent 2e et 3e, avant « noch offen » et la suite ; « unterwegs » (seulement en route) reste collé à held, « weitere » (autres Schichten du jour, seulement s il y en a) reste collé à « alles » */}
      {abwBlatt}
    </div>);
}
// M9 C24-2 (30.11.2026) : la carte du Gesprächstermin (abwesenheit), import STATIQUE — aucun chunk neuf ; AUS = null.
import GespraechTerminHeuteKarte from "../abwesenheit/components/GespraechTerminHeuteKarte.jsx";
// HOTFIX 5 (13.12.2026) : « Dein Stand » (ma:zwilling_einfach_1213), import STATIQUE ; AUS = null.
import { maPlatzAn } from "../../lib/maPlatz1223.js"; import { DeinStandKette, maEinfachAn } from "../maHeute/components/DeinStand.jsx"; import { v2TerrainHeld } from "../v2/ansicht/terrain/V2TerrainMa.jsx"; import { useBestaetigung as useBestaetigungA59 } from "../bestaetigung/hooks.js"; import { alleSchichtenVon as alleSchichtenVonA59, selbstAntwortErlaubt as selbstAntwortErlaubtA59 } from "../bestaetigung/logic.js"; const MA_BESTAETIGUNG = Object.freeze({ useBestaetigung: useBestaetigungA59, alleSchichtenVon: alleSchichtenVonA59, selbstAntwortErlaubt: selbstAntwortErlaubtA59 });   /* A59 (19.12) : la porte de la confirmation passée à V2 (V2 n'importe plus bestaetigung/logic|hooks) */   // V2-TERRAIN (18.12) : import STATIQUE, aucun chunk neuf ; AUS : rien rendu, rien lu
// K2 (05.12.2026) : Mein digitaler Zwilling app MA (zwilling:mein_zwilling_ma_1205), import STATIQUE — aucun chunk neuf ; AUS = null.
import MeinZwillingPlatz from "../maHeute/components/MeinZwillingPlatz.jsx";
