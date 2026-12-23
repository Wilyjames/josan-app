// ============================================================
//  V2-TERRAIN · V2TerrainMa.jsx — « Was sich für dich geändert hat » sur Heute (app Mitarbeiter, concept 10.5, 1.3).
//  Clé concept:v2_ecran_terrain_1217 (AUS : `v2TerrainHeld` rend l'élément de l'hôte TEL QUEL — même objet, rien lu).
//  Données : datenWahl (concept:v2_echte_daten_1217) — AUS : la copie inventée, avec son bandeau ; AN : le circuit de
//  confirmation existant (useBestaetigung, la même requête que le Plan), en lecture seule.
//  Chaque action ouvre la Schicht dans le Plan (q.onSchicht, geste existant) : la V2 ne confirme, n'envoie ni n'affecte rien.
//  Hors ligne : la dernière lecture reste, datée ; une réponse restée sur le téléphone est dite « wartet auf Senden ».
//  Vue empruntée (nurLesen) : rien.
// ============================================================
import PlatzZu from "../../../ma-design/PlatzZu.jsx"; import { useEffect, useMemo, useState } from "react";
import { useOnline } from "./netz.js";
import { useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../../i18n.js";
import { isoDay } from "../../../../lib/dates.js";
import { ausstehendeSchreibungen, aufSchreiben } from "../../../../lib/storage.js";
// A59 (19.12) : bestaetigung/hooks.js n'est plus importé ici — useBestaetigung arrive de l'hôte (MaHeute), prop `bestaetigung`.
import { maeClientAn } from "../../../bestaetigung/maeClient.js";
// A59 : bestaetigung/logic.js non plus (sa chaîne atteint la paie) — alleSchichtenVon / selbstAntwortErlaubt : même prop.
import { V2Stil, NeuMarke, KopieBand } from "../Teile.jsx"; import { ArbeitsstandMarke } from "../ArbeitsstandMarke.jsx";   /* C2-AUDIT-RESTE : concept 5.5 (concept:v2_audit_04_05_1219 ; AUS : rien) */
import { datenWahl, v2EchteDatenAn } from "../../anschluss/schalter.js";
import { terrainAn } from "./schalter.js";
import { maSicht, MA_TEXTE } from "./maModell.js";
import { maFiktiv } from "./fiktiv.js";
import { wochenUmHeute, schichtenAusWoche, antwortWartet, ohneAbwesenheit } from "./maEcht.js";
import { uhrText } from "./zeitText.js";
import { V2T_CSS } from "./stil.js"; import { maOptionenDazu } from "../maoptionen/MaOptionen.jsx";   // C2-MA-OPTIONEN (19.12) : concept:v2_ma_optionen_1219 — AUS : null
import { standOder } from "../../quellen/montage.jsx";   /* QUELLEN : tampon « Stand hh:mm · Quelle » (concept:v2_quellen_1218 ; AUS : rien) */

const IKON = {
  geaendert: <><path d="M4 14.5h3l7.5-7.5-3-3L4 11.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M10.5 5l3 3" fill="none" stroke="currentColor" strokeWidth="1.6" /></>,
  neue_version: <><path d="M3.5 10a6.5 6.5 0 1 0 2-4.7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M3 3v3.5h3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></>,
  offen: <><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10 6v4.2l2.6 1.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></>,
  uhrzeit: <path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  lokal: <><rect x="6" y="2.5" width="8" height="15" rx="1.8" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M10 6.5v4.5M8 9l2 2 2-2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></>,
};
/** La porte du circuit de confirmation existant, injectée dans maEcht (pur, sans chaîne vers la paie). */
const OHNE_B = () => ({ statusVon: () => null, refresh: () => {} });   // A59 : sans porte de l'hôte, rien n'est lu (« nicht gelesen »), jamais un faux statut
const ART_WORT = { geaendert: "Geändert", neue_version: "Neue Fassung", offen: "Antwort erwartet", uhrzeit: "Uhrzeit verschoben", lokal: "Wartet auf Senden" };
const NETZ = <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 7.5a11 11 0 0 1 15 0M5 10.5a7 7 0 0 1 10 0M7.7 13.3a3 3 0 0 1 4.6 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M3 3l14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
const OK = <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M6.5 10.3l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;


function useAntwortWartet() {
  const lies = () => { try { return antwortWartet(ausstehendeSchreibungen()); } catch { return false; } };
  const [w, setW] = useState(lies);
  useEffect(() => { const ab = aufSchreiben(() => setW(lies())); const t = setInterval(() => setW(lies()), 15000); return () => { ab(); clearInterval(t); }; }, []);
  return w;
}

/** La vue (pure, testable) : la carte pour une `sicht` de maModell. */
export function TerrainMaKarte({ sicht, kopie = false, onZiel = null, onPlan = null, onErneut = null, platz = false }) {
  const [hinweis, setHinweis] = useState(null);
  if (!sicht) return null; if (!Array.isArray(sicht.meldungen)) sicht = { ...sicht, zustand: "nicht_gelesen", meldungen: [], weitere: 0, leer: false };   // RECETTE-AN 18.12 : sans `meldungen` lues → « nicht gelesen », jamais un plantage
  const stand = sicht.standMs != null ? uhrText(sicht.standMs) : "";
  if (platz && sicht.leer && sicht.online && !sicht.weitere) return <PlatzZu titel={MA_TEXTE.leer} anker="v2.terrain.ma-zu"><TerrainMaKarte sicht={sicht} kopie={kopie} onZiel={onZiel} onPlan={onPlan} /></PlatzZu>;   // ma:platz_1223 : rien de changé, une ligne
  return (
    <section className="v2e v2t" aria-label={tt(MA_TEXTE.titel)} data-anker="v2.terrain.ma" data-zustand={sicht.zustand} data-online={sicht.online ? "ja" : "nein"}>
      <V2Stil /><style>{V2T_CSS}</style>
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <div className="v2t-kopf"><h3>{tt(MA_TEXTE.titel)}</h3>{standOder(stand ? <span className="v2t-stand">{tt("Stand")} {stand}</span> : null, { quelle: "Bestätigungen", gelesen: sicht.zustand !== "nicht_gelesen", um: sicht.standMs != null ? Math.floor(sicht.standMs / 60000) : null, kopie })}</div>
        {!sicht.online ? <p className="v2t-netz" role="status" data-v2t-offline="">{NETZ}{tt("Offline · du siehst den letzten Stand. Antworten warten auf Senden.")}</p> : null}
        {kopie ? <KopieBand /> : null}<ArbeitsstandMarke stand={kopie ? "kopie" : "real"} wort={kopie ? "" : "Aus deinem echten Plan"} />
        {sicht.zustand === "nicht_gelesen" ? (
          <div className="v2t-m" data-art="offen"><svg viewBox="0 0 20 20" aria-hidden="true">{IKON.offen}</svg>
            <div><span className="v2t-wort">{tt("Noch nicht geprüft")}</span><p className="v2t-satz">{tt(MA_TEXTE.nichtGelesen)}</p>
              <button type="button" className="v2e-knopf" data-haupt="" data-geste="v2t-erneut" disabled={!onErneut} title={onErneut ? undefined : tt("Gerade nicht möglich")} onClick={() => onErneut && onErneut()}>{tt(MA_TEXTE.erneut)}</button></div></div>
        ) : sicht.leer ? <p className="v2t-leer" data-v2t-leer="">{OK}{tt(MA_TEXTE.leer)}</p> : null}
        {sicht.meldungen.length ? (
          <ul className="v2t-liste">
            {sicht.meldungen.map((m) => (
              <li key={m.id} className="v2t-m" data-art={m.art} data-meldung={m.id}>
                <svg viewBox="0 0 20 20" aria-hidden="true">{IKON[m.art]}</svg>
                <div>
                  <span className="v2t-wort">{tt(ART_WORT[m.art])}</span>
                  <p className="v2t-satz">{tt(m.satz)}</p>
                  {m.aktion ? <button type="button" className="v2e-knopf" {...(m.art === "uhrzeit" ? {} : { "data-haupt": "" })} data-geste="v2t-schicht-oeffnen"
                    onClick={() => { if (m.ziel && onZiel) onZiel(m.ziel); else setHinweis(m.id); }}>{tt(m.aktion)}</button> : null}
                  {hinweis === m.id ? <p className="v2t-hinweis" role="note">{tt("Kopie: In der App öffnet sich hier deine Schicht im Plan, mit den Knöpfen Bestätigen und Ablehnen.")}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        {sicht.weitere ? <button type="button" className="v2t-mehr" data-geste="v2t-plan" onClick={() => onPlan && onPlan()}>{tt(MA_TEXTE.weitere(sicht.weitere))}</button> : null}
      </div>
    </section>
  );
}

function MaKopie({ zeit, onPlan, platz = false }) {
  const online = useOnline();
  const heute = isoDay(zeit);
  const sicht = useMemo(() => datenWahl({ an: () => false, fiktiv: () => maSicht({ schichten: maFiktiv(heute), online, jetztMs: zeit.getTime() }) }).daten, [heute, online, zeit]);
  return <TerrainMaKarte sicht={sicht} kopie onPlan={onPlan} platz={platz} />;
}

function MaEcht({ q, name, meId, zeit, onPlan, antraege, bestaetigung = null, platz = false }) {
  const online = useOnline();
  const lokal = useAntwortWartet();
  const qc = useQueryClient();
  const weeks = (q && q.data && q.data.weeks) || null;
  const [w0, w1] = useMemo(() => wochenUmHeute(weeks, zeit), [weeks, zeit]);
  const opt = { maId: maeClientAn() ? (meId || null) : null };
  const useB = (bestaetigung && typeof bestaetigung.useBestaetigung === "function" && bestaetigung.useBestaetigung) || OHNE_B; const b0 = useB(w0, name, opt), b1 = useB(w1, name, opt);   // A59 : la fonction de l'hôte, stable (même référence à chaque rendu)
  const zustand = (w) => (w ? qc.getQueryState(["bestaetigung", w.tag]) : null);
  const s0 = zustand(w0), s1 = zustand(w1);
  const gelesen = !!w0 && !!(s0 && s0.status === "success") && (!w1 || !!(s1 && s1.status === "success"));
  const standMs = s0 && s0.dataUpdatedAt ? s0.dataUpdatedAt : null;
  const sicht = useMemo(() => datenWahl({
    fiktiv: () => maSicht({ schichten: maFiktiv(isoDay(zeit)), online, jetztMs: zeit.getTime() }),
    echt: () => maSicht({
      schichten: ohneAbwesenheit([...schichtenAusWoche(w0, name, b0.statusVon, { ...opt, jetzt: zeit, porte: bestaetigung }), ...schichtenAusWoche(w1, name, b1.statusVon, { ...opt, jetzt: zeit, porte: bestaetigung })], { id: meId || null, name }, antraege),
      gelesen, online, lokal, standMs, jetztMs: zeit.getTime(),
    }),
  }).daten, [w0, w1, b0, b1, name, meId, antraege, gelesen, online, lokal, standMs, zeit]);   // RECETTE-AN 18.12 : `.daten`, comme MaKopie (l'enveloppe de datenWahl faisait planter Heute)   // eslint-disable-line react-hooks/exhaustive-deps
  const onZiel = q && q.onSchicht ? (z) => q.onSchicht(z) : null;
  return <TerrainMaKarte sicht={sicht} onZiel={onZiel} onPlan={onPlan} onErneut={() => { b0.refresh(); b1.refresh(); }} platz={platz} />;
}

/** Le contenu monté sous l'en-tête de Heute. */
export function V2TerrainMa({ q, name = "", meId = "", zeit = new Date(), onPlan = null, antraege = null, bestaetigung = null, platz = false }) {
  const z = zeit instanceof Date && !isNaN(zeit) ? zeit : new Date();
  return v2EchteDatenAn() ? <MaEcht q={q} name={name} meId={meId} zeit={z} onPlan={onPlan} antraege={antraege} bestaetigung={bestaetigung} platz={platz} /> : <MaKopie zeit={z} onPlan={onPlan} platz={platz} />;
}

/** Le relais de l'hôte (MaHeute.jsx, ligne `held` complétée). Clé AUS ou vue empruntée : `el` lui-même, inchangé. */
export function v2TerrainHeld(el, p = {}) {
  if (!terrainAn() || p.nurLesen) return el;
  return <>{el}<V2TerrainMa {...p} />{maOptionenDazu(p)}</>;   // C2-MA-OPTIONEN : « Verhinderung melden » / « Rückfrage stellen » sous la carte (AUS : null)
}
