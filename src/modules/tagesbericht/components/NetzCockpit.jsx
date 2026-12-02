// ============================================================
//  TAGESBERICHT · NETZ — LE « COCKPIT » DE L'ONGLET ABLÄUFE (M9, 02.12, lot netz-cockpit-1202 ; clé client netz:cockpit_1202).
//  Demande de la propriétaire (M3) : un écran que tout le monde comprend. En tête de l'onglet, pour la Leitung :
//   · « Was ist das hier? » (repliable ; ouvert au premier affichage, replié ensuite — mémorisé dans le navigateur, chaque
//     lecture et écriture sous try/catch : sans stockage, l'écran s'affiche quand même) et « Wie funktioniert das? » (la
//     boîte de la maison, Bestaetigen) ;
//   · une bannière (une phrase, une couleur) et trois grands nombres ;
//   · « Wartet auf dich » : une carte par décision, « Ja, machen » / « Nein » — les MÊMES appels que « Vorschläge des
//     Netzes » (annehmen / verwerfen) et « Entscheidungen des Motors » (netz_leitung_entscheiden ja / nein) ;
//   · « Läuft gerade » : les dossiers en cours (nom, barre n/m, la fonction qui l'a aujourd'hui, « Details ») ;
//   · « Probleme » : ce qui bloque, chacun avec UN bouton qui mène à un geste EXISTANT ;
//   · de gros boutons : pausieren (netz_steuerung_zurueck vers la version de test), fortsetzen (ouvre la Steuerung : le
//     retour au réel exige une simulation — aucun raccourci inventé), Alles prüfen (ouvre l'Einstufung), Expertenansicht.
//  UNE lecture groupée au montage (Promise.all des lectures EXISTANTES, chacune derrière la clé de son bloc d'aujourd'hui) :
//  aucune requête par carte. Les dossiers et modèles viennent de l'onglet (déjà lus). Aucun RPC neuf, aucune migration.
//  Styles : jetons du thème en ligne + classes existantes (tb-knopf, tb-knopf-prim, tb-hinweis, tb-fehler, kf-chip) ;
//  aucune feuille neuve. Aucun identifiant technique ni nom de personne dans le DOM du Cockpit (bancs).
// ============================================================
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import Bestaetigen from "../../../components/Bestaetigen.jsx";
import { berlinTag } from "../../../lib/dates.js";
import { netzRepository, leitungRepository, steuerungRepository, annehmen, verwerfen } from "../netzVorschlaege.js";
import { leitungFehler } from "../netzLeitung.js";
import { steuerungFehler } from "../netzSteuerung.js";
import { cockpitSicht, ohneTechnik, COCKPIT_TEXT as T, STUFEN, WIE_PUNKTE, KNOPF_TEXT, FRAGE } from "../netzCockpit.js";

export const WAS_SPEICHER = "josan:netz-cockpit-1202:was";   // « offen » | « zu » (navigateur seul ; une commodité)
function wasLesen() { try { return window.localStorage.getItem(WAS_SPEICHER); } catch { return null; } }
function wasSchreiben(w) { try { window.localStorage.setItem(WAS_SPEICHER, w); } catch { /* sans stockage : rien */ } }

const FARBE = Object.freeze({ ok: "var(--st-ok)", warn: "var(--st-warn)", neutral: "var(--st-neutral)" });
const S = Object.freeze({
  wurzel: { display: "grid", gap: "var(--sp-4)", minWidth: 0 },
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  raster: { display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  kopf: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, fontSize: "var(--t-kopf)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.25 },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)", lineHeight: 1.35 },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  ic: { fontSize: "1.5rem", lineHeight: 1, flex: "0 0 auto" },
  zeile: { display: "flex", gap: "var(--sp-3)", alignItems: "flex-start", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0 },
  gross: { flex: "1 1 140px", minHeight: "52px", fontSize: "var(--fs-md)" },
  zahl: { display: "grid", gap: "2px", justifyItems: "start", minWidth: 0 },
  zahlWert: { fontSize: "var(--t-titel)", fontWeight: "var(--fw-zahl)", lineHeight: 1.05, color: "var(--tinte)" },
  chip: { background: "var(--flaeche-hoch)", color: "var(--tinte)", border: "1px solid var(--linie)", textTransform: "none", letterSpacing: 0, alignSelf: "start", justifySelf: "start" },
  bereich: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)" },   // M9 (02.12) : chaque section sur sa surface (contraste mesuré quel que soit le fond de la page)
  balken: { height: "10px", borderRadius: "999px", background: "var(--linie-weich)", overflow: "hidden" },
});
const stufeChip = (k) => { const s = STUFEN.find((x) => x.key === k) || STUFEN[1]; return <span className="kf-chip" style={S.chip}>{s.ic} {tt(s.text)}</span>; };

/** @param {{ modelle?, funktionen?, laufend?, laufendFehler?, ich?, gesten?, onNeuLaden?, onExperten?, expertenOffen?,
 *   an?: { netz?, leitung?, steuerung?, echt?, einstufung? }, netzRepo?, leitungRepo?, steuerungRepo?, start?, jetzt? }} props
 *  `an` : les clés des blocs d'aujourd'hui (l'onglet les lit ; bancs). `start` : les lectures d'ouverture (bancs : aucune lecture). */
export default function NetzCockpit({ modelle = [], funktionen = [], laufend = [], laufendFehler = false, ich = {}, gesten = null,
  onNeuLaden = null, onExperten = null, expertenOffen = false, an = {}, netzRepo = netzRepository, leitungRepo = leitungRepository,
  steuerungRepo = steuerungRepository, start = null, jetzt = null } = {}) {
  const basis = useId();
  const [daten, setDaten] = useState(() => (start && typeof start === "object" ? start : null));
  const [fehler, setFehler] = useState([]);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [frage, setFrage] = useState(null);   // { art, … } : la confirmation ouverte
  const [wie, setWie] = useState(false);
  const [wasOffen, setWasOffen] = useState(() => wasLesen() !== "zu");
  useEffect(() => { if (wasLesen() === null) wasSchreiben("zu"); }, []);   // premier affichage : ouvert ; la fois suivante : replié
  const wasUmschalten = () => setWasOffen((o) => { wasSchreiben(o ? "zu" : "offen"); return !o; });

  // UNE lecture groupée : seulement les lectures dont le bloc d'aujourd'hui est allumé (mêmes clés, mêmes droits)
  const laden = useCallback(async () => {
    const teile = [
      ["vorschlaege", an.netz, () => netzRepo.lesen()],
      ["leitung", an.leitung, () => leitungRepo.lesen()],
      ["echt", an.echt, () => netzRepo.echtStatus()],
      ["versionen", an.steuerung, () => steuerungRepo.versionen()],
    ].filter(([, ja]) => ja === true);
    const r = await Promise.all(teile.map(([, , f]) => Promise.resolve().then(f).catch(() => ({ fehler: "x", code: null }))));
    const neu = {}; const f = [];
    teile.forEach(([k], i) => {
      if (istFehler(r[i])) { if (k === "vorschlaege" || k === "leitung") f.push(k); neu[k] = null; }   // état/versions illisibles : la bannière le dit
      else neu[k] = r[i];
    });
    setDaten(neu); setFehler(f);
  }, [an.netz, an.leitung, an.echt, an.steuerung, netzRepo, leitungRepo, steuerungRepo]);
  useEffect(() => {
    if (start) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? laden() : null));
    return () => { lebt = false; };
  }, [laden, start]);

  const [uhr] = useState(() => Date.now());   // l'heure du montage (rendu pur) ; `jetzt` (bancs) prime
  const heute = berlinTag(new Date(jetzt !== null && Number.isFinite(Number(jetzt)) ? Number(jetzt) : uhr));
  const sicht = useMemo(() => cockpitSicht({ laufend, modelle, funktionen, heute,
    vorschlaege: daten && daten.vorschlaege, leitung: daten && daten.leitung, echt: daten && daten.echt, versionen: daten && daten.versionen,
    fehler: laufendFehler ? [...fehler, "laufend"] : fehler }), [laufend, modelle, funktionen, heute, daten, fehler, laufendFehler]);

  const nach = async (fn, ok, { alles = false } = {}) => {
    setLaeuft(true); setMeldung(null);
    let r;
    try { r = await fn(); } catch { r = { fehler: "Nicht gespeichert — bitte erneut versuchen." }; } finally { setLaeuft(false); }
    const fehl = r && (r.refus || istFehler(r));
    setMeldung(fehl ? { fehler: true, text: ohneTechnik(r.refus ? r.refus.text : r.fehlerText || "Nicht gespeichert – bitte erneut versuchen.") || "Nicht gespeichert – bitte erneut versuchen." }
      : { fehler: false, text: ok });
    if ((alles || (r && r.gestartet)) && typeof onNeuLaden === "function") { try { await onNeuLaden(); } catch { /* l'onglet relit à part */ } }
    await laden();
    return r;
  };
  const motor = (ref, wahl, ok) => nach(async () => {
    const r = await leitungRepo.entscheiden({ ref, wahl });
    return istFehler(r) ? { ...r, fehlerText: leitungFehler(r).text } : r;
  }, ok, { alles: true });

  const ja = (k) => (k.quelle === "vorschlag"
    ? nach(() => annehmen({ vorschlag: k.roh, modelle, funktionen, ich, gesten, repo: netzRepo }), tt("Erledigt. Danke!"))
    : motor(k.ref, "ja", tt("Erledigt. Danke!")));
  const nein = (k) => (k.quelle === "vorschlag"
    ? nach(() => verwerfen({ vorschlag: k.roh, repo: netzRepo }), tt("Abgelehnt. Es passiert nichts."))
    : motor(k.ref, "nein", tt("Abgelehnt. Es passiert nichts.")));
  const experten = (fokus = {}) => { if (typeof onExperten === "function") onExperten(fokus); };
  const problem = (p) => {
    if (p.art === "weitergeben") return nach(() => gesten.leitungWeitergeben({ ketteId: p.ketteId, nr: p.nr, ich }), tt("Weitergegeben."), { alles: true });
    if (p.art === "details") return experten({ kette: p.ketteId });
    if (p.art === "nicht_mehr_verfolgen") return setFrage({ art: "folgen", ref: p.ref });
    return nach(async () => ({}), tt("Neu geladen."), { alles: true });
  };
  const pausieren = async () => {
    setFrage(null);
    if (!sicht.pauseZiel) { setMeldung({ fehler: true, text: tt(FRAGE.pause_fehlt) }); return; }
    setLaeuft(true); setMeldung(null);
    let r;
    try { r = await steuerungRepo.zurueck({ version: sicht.pauseZiel, grund: FRAGE.pause_grund }); } catch { r = { fehler: "x", code: null }; } finally { setLaeuft(false); }
    if (istFehler(r)) {
      const f = steuerungFehler(r);
      if (f.zurueckSimulieren || String(r.code || "") === "55000") {   // M9 (02.12) : 55000 = retour qui remonte (simulation exigée) OU Steuerung éteinte ; fehlerAus ne garde pas le message (hier : sans)
        setMeldung({ fehler: true, text: tt(FRAGE.pause_simulation) }); experten({ steuerung: true }); return; }
      setMeldung({ fehler: true, text: tt(f.gesperrt ? "Das geht gerade nicht: keine Berechtigung, oder die Steuerung ist ausgeschaltet." : "Nicht gespeichert – bitte erneut versuchen.") });
      return;
    }
    setMeldung({ fehler: false, text: tt(FRAGE.pause_fertig) });
    await laden();
  };

  const laedt = daten === null;
  const status = sicht.status;
  const laufendAn = status === "auto" || status === "fragt";
  const zahl = (wert, text) => (
    <div style={S.zahl}><span style={S.zahlWert}>{laedt ? "…" : wert}</span><span style={{ ...S.text, fontWeight: 600 }}>{tt(text)}</span></div>);
  const steuerKnopf = (k, onClick, { prim = false, gesperrt = false, daten: d } = {}) => (
    <div style={{ display: "grid", gap: "var(--sp-1)", alignContent: "start", minWidth: 0 }}>
      <button type="button" className={prim ? "tb-knopf-prim" : "tb-knopf"} style={{ ...S.gross, width: "100%" }} disabled={laeuft || gesperrt}
        data-cockpit-steuer={d} onClick={onClick}>{k.ic} {tt(k.text)}</button>
      <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(k.unter)}</p>
    </div>);

  return (
    <section aria-label={tt(T.titel)} data-anker="tagesbericht.netz.cockpit" style={S.wurzel}>
      {/* « Was ist das hier? » */}
      <div style={S.karte} data-cockpit="was">
        <div style={S.kopf}>
          <h3 style={S.h}>💡 {tt(T.was_titel)}</h3>
          <button type="button" className="tb-knopf" aria-expanded={wasOffen} aria-controls={`${basis}-was`} data-cockpit-geste="was"
            onClick={wasUmschalten}>{tt(wasOffen ? "Zuklappen" : "Aufklappen")}</button>
        </div>
        {wasOffen ? <p id={`${basis}-was`} style={S.text} data-cockpit-was-text="">{tt(T.was_text)}</p> : null}
        <button type="button" className="tb-hinweis" data-cockpit-geste="wie" onClick={() => setWie(true)}>❓ {tt(T.wie_link)}</button>
      </div>

      {/* La bannière : une phrase, une couleur */}
      <div style={{ ...S.karte, borderInlineStart: `8px solid ${FARBE[sicht.farbe] || FARBE.neutral}` }} data-cockpit="status" data-status={status} role="status">
        <div style={S.zeile}>
          <span aria-hidden="true" style={S.ic}>{sicht.ic}</span>
          <p style={{ ...S.satz, fontSize: "var(--t-kopf)" }} data-cockpit-satz="">{laedt && !start ? tt(T.laedt) : tt(sicht.satz)}</p>
        </div>
        <div style={{ display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 96px), 1fr))" }} data-cockpit="zahlen">
          {zahl(sicht.zahlen.erledigt, "Heute erledigt")}
          {zahl(sicht.zahlen.warten, "Wartet auf dich")}
          {zahl(sicht.zahlen.probleme, "Probleme")}
        </div>
        <p className="tb-hinweis" data-cockpit-zeile="" style={{ color: "var(--tx-muted)" }}>
          {tt("Heute erledigt")}: {sicht.zahlen.erledigt} · {tt("Wartet auf dich")}: {sicht.zahlen.warten} · {tt("Probleme")}: {sicht.zahlen.probleme}</p>
      </div>

      <div aria-live="polite" aria-atomic="true">
        {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} style={meldung.fehler ? undefined : { ...S.text, fontWeight: 700 }}>{meldung.text}</p> : null}
      </div>

      {/* Wartet auf dich */}
      <div style={S.bereich} data-cockpit="warten">
        <h3 style={S.h}>🙋 {tt(T.warten_titel)} {laedt ? "" : `(${sicht.warten.length})`}</h3>
        <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-was="">{tt(T.warten_was)}</p>
        {!laedt && !sicht.warten.length ? <p style={{ ...S.karte, ...S.satz }} data-cockpit-leer="">{tt(T.leer)}</p> : null}
        {sicht.warten.length ? (
          <ul style={S.raster}>
            {sicht.warten.map((k) => (
              <li key={k.key} style={S.karte} data-cockpit-karte="warten" data-quelle={k.quelle}>
                <div style={S.zeile}><span aria-hidden="true" style={S.ic}>{k.ic}</span><p style={S.satz}>{k.satz}</p></div>
                {k.anlass ? <p style={S.text}>{tt("Anlass")}: {k.anlass}</p> : null}
                {stufeChip(k.stufe)}
                <p style={S.text}>✅ {tt(k.jaFolge)}<br />✋ {tt(k.neinFolge)}</p>
                {k.jaGesperrt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(k.gesperrtText)}</p> : null}
                <div style={S.knoepfe}>
                  <button type="button" className="tb-knopf-prim" style={S.gross} disabled={laeuft || k.jaGesperrt} data-cockpit-geste="ja"
                    onClick={() => ja(k)}>✅ {tt(T.ja)}</button>
                  <button type="button" className="tb-knopf" style={S.gross} disabled={laeuft} data-cockpit-geste="nein"
                    onClick={() => nein(k)}>✋ {tt(T.nein)}</button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* Läuft gerade */}
      <div style={S.bereich} data-cockpit="laufen">
        <h3 style={S.h}>🔄 {tt(T.laufen_titel)} ({sicht.laufen.length})</h3>
        <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-was="">{tt(T.laufen_was)}</p>
        {!sicht.laufen.length ? <p style={{ ...S.text }}>{tt(T.laufen_leer)}</p> : (
          <ul style={S.raster}>
            {sicht.laufen.map((l) => (
              <li key={l.key} style={S.karte} data-cockpit-karte="laufen">
                <p style={S.satz}>{l.name}{l.anlass ? ` · ${l.anlass}` : ""}</p>
                <div style={S.balken} role="progressbar" aria-valuemin={0} aria-valuemax={l.gesamt} aria-valuenow={l.fertig}
                  aria-label={`${l.fertig} ${tt("von")} ${l.gesamt} ${tt("erledigt")}`}>
                  <div style={{ width: `${Math.round((l.fertig / l.gesamt) * 100)}%`, height: "100%", background: "var(--akzent)" }} />
                </div>
                <p style={S.text}><b>{l.fertig}/{l.gesamt}</b> {tt("erledigt")} · {tt("Heute bei")}: <b>{l.bei}</b></p>
                {l.schritt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt("Jetzt")}: {l.schritt}</p> : null}
                <div style={S.knoepfe}>
                  <button type="button" className="tb-knopf" style={{ minHeight: "var(--tap)" }} data-cockpit-geste="details"
                    onClick={() => experten({ kette: l.ketteId })}>🔎 {tt(T.details)}</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Probleme */}
      <div style={S.bereich} data-cockpit="probleme">
        <h3 style={S.h}>🚧 {tt(T.probleme_titel)} ({sicht.probleme.length})</h3>
        <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-was="">{tt(T.probleme_was)}</p>
        {!sicht.probleme.length ? <p style={S.text}>{tt(T.probleme_leer)}</p> : (
          <ul style={S.raster}>
            {sicht.probleme.map((p) => (
              <li key={p.key} style={{ ...S.karte, borderInlineStart: "6px solid var(--st-gefahr)" }} data-cockpit-karte="problem" data-art={p.art}>
                <div style={S.zeile}><span aria-hidden="true" style={S.ic}>{p.ic}</span><p style={S.satz}>{tt(p.satz)}</p></div>
                <div style={S.knoepfe}>
                  <button type="button" className="tb-knopf" style={S.gross} disabled={laeuft} data-cockpit-geste={`problem-${p.art}`}
                    onClick={() => problem(p)}>{tt(p.knopf)}</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Les gros boutons */}
      <div style={{ ...S.karte }} data-cockpit="steuerung">
        <h3 style={S.h}>🎛 {tt("Steuern")}</h3>
        <div style={{ display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", minWidth: 0 }}>
          {an.steuerung === true && laufendAn ? steuerKnopf(KNOPF_TEXT.pause, () => setFrage({ art: "pause" }), { daten: "pause", gesperrt: !sicht.pauseZiel }) : null}
          {an.steuerung === true && (status === "test" || status === "pausiert") ? steuerKnopf(KNOPF_TEXT.weiter, () => setFrage({ art: "weiter" }), { prim: true, daten: "weiter" }) : null}
          {steuerKnopf(KNOPF_TEXT.pruefen, () => experten({ steuerung: true, einstufung: true }), { daten: "pruefen" })}
          {steuerKnopf(expertenOffen ? { ...KNOPF_TEXT.experten, text: T.experten_zu } : KNOPF_TEXT.experten, () => experten({ umschalten: true }), { daten: "experten" })}
        </div>
      </div>

      {/* Les niveaux, une fois, en petit */}
      <div style={S.karte} data-cockpit="stufen">
        <h3 style={{ ...S.h, fontSize: "var(--fs-md)" }}>{tt(T.stufen_titel)}</h3>
        <ul style={{ ...S.raster, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))" }}>
          {STUFEN.map((s) => (
            <li key={s.key} style={S.zeile} data-cockpit-stufe={s.key}>
              <span aria-hidden="true" style={S.ic}>{s.ic}</span>
              <span style={S.text}><b>{tt(s.text)}</b><br />{tt(s.beispiel)}</span>
            </li>
          ))}
        </ul>
        <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-lohn="">{tt(T.lohn)}</p>
      </div>

      {frage && frage.art === "pause" ? <Bestaetigen titel={tt(FRAGE.pause_titel)} text={tt(FRAGE.pause_text)} okLabel={tt(FRAGE.pause_ok)} gefahr={false} ic="⏸"
        onOk={pausieren} onAbbrechen={() => setFrage(null)} /> : null}
      {frage && frage.art === "weiter" ? <Bestaetigen titel={tt(FRAGE.weiter_titel)} text={tt(FRAGE.weiter_text)} okLabel={tt(FRAGE.weiter_ok)} gefahr={false} ic="▶"
        onOk={() => { setFrage(null); experten({ steuerung: true }); }} onAbbrechen={() => setFrage(null)} /> : null}
      {frage && frage.art === "folgen" ? <Bestaetigen titel={tt(FRAGE.folgen_titel)} text={tt(FRAGE.folgen_text)} okLabel={tt(FRAGE.folgen_ok)} gefahr ic="🧱"
        onOk={() => { const ref = frage.ref; setFrage(null); motor(ref, "nicht_mehr_verfolgen", tt("Der Schritt wird nicht mehr verfolgt.")); }} onAbbrechen={() => setFrage(null)} /> : null}
      {wie ? <Bestaetigen titel={tt(T.wie_link)} gefahr={false} ic="?" okLabel={tt(FRAGE.wie_ok)} abbrechenLabel={tt(FRAGE.schliessen)}
        details={<ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "var(--sp-3)" }} data-cockpit="wie">
          {WIE_PUNKTE.map((p) => <li key={p.titel} style={S.zeile}><span aria-hidden="true" style={S.ic}>{p.ic}</span><span><b>{tt(p.titel)}</b><br />{tt(p.text)}</span></li>)}
        </ul>} onOk={() => setWie(false)} onAbbrechen={() => setWie(false)} /> : null}
    </section>
  );
}
