// ============================================================
//  ZWILLING · « FUNKTION EINSTELLEN » DANS LE COCKPIT (lot T7, M10-A8 04.12 ; clé zwilling:funktion_regler_1204).
//  Monté par NetzCockpit (UNE ligne) pour la Leitung seulement (zwillingFunktionRegler.funktionReglerHier : la clé, la carte
//  « Was wäre », le droit de la Steuerung, le rôle).
//  REPLIÉE : un titre, une phrase, « Öffnen » — rien n'est lu, rien n'est calculé.
//  À L'OUVERTURE : UNE lecture (netz_funktion_last_lesen : les Höchstlasten en vigueur et leurs versions ; illisible → « nicht
//  gelesen », la simulation reste possible, « Übernehmen » non).
//  « DURCHSPIELEN » (au clic, en mémoire, funktionRegler.js) : qui porte la fonction selon la règle D1, les dossiers en cours,
//  les Abläufe en plus, avant / après. Une seule lecture en plus, UNE fois : le verlauf que la Steuerung lit déjà (étapes
//  suivies par le moteur) ; illisible → « nicht gelesen ». LE JUMEAU N'ÉCRIT RIEN.
//  « ÜBERNEHMEN » (UN appel, netz_funktion_last_anwenden) : seulement la Höchstlast, seulement après la simulation du MÊME
//  réglage, avec un motif (3–300) ; versionné ; « Zurücksetzen » (UN appel) remet la valeur d'avant. « Verwerfen » : 0 appel.
//  Hauptperson et Vertretung ne sont que SUPPOSÉES ici : elles se saisissent dans Stamm › Zuordnungen.
//  Aucun nom de personne : des fonctions. Styles : jetons du thème et classes du Cockpit ; cibles ≥ 44 px.
// ============================================================
import { useId, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { istFehler } from "../repository.js";
import { funktionLastRepository } from "../zwillingFunktionRegler.js";
import { funktionSimulation, lageHeute, versionZeile, FREGLER_TEXT as T, FREGLER_MAX_LAST, BESETZUNG_WIE, BESETZUNG_KEINE, BESETZUNG_VON } from "../funktionRegler.js";
import { WAS_WAERE_MAX_TAGE, WAS_WAERE_MAX_MEHR, WAS_WAERE_LISTE, WAS_WAERE_TEXT as WW } from "../wasWaere.js";

const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, fontSize: "var(--t-kopf)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.25 },
  h4: { margin: 0, fontSize: "var(--fs-sm)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.25 },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)", lineHeight: 1.35 },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  form: { display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", alignItems: "end", minWidth: 0 },
  block: { display: "grid", gap: "var(--sp-2)", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0 },
  gross: { flex: "1 1 140px", minHeight: "52px", fontSize: "var(--fs-md)" },
  klein: { minHeight: "var(--tap)", flex: "0 0 auto" },
  ul: { margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)" },
  version: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "center", minWidth: 0 },
  muted: { color: "var(--tx-muted)" },
});
const GRUND_MIN = 3;
const GRUND_MAX = 300;
const VERSIONEN_GEZEIGT = 5;
const START = Object.freeze({ funktion: "", last: "", haupt: BESETZUNG_WIE, vertretung: BESETZUNG_WIE, ausfall: "nein", ab: "", tage: "10", ablauf: "", anzahl: "5" });

/** @param {{ modelle?, funktionen?, laufend?: Array | null, zuordnungen?: Array | null, heute: string, steuerungRepo?: object | null, repo?: object }} props
 *  `repo` : bancs (sinon funktionLastRepository). */
export default function FunktionReglerKarte({ modelle = [], funktionen = [], laufend = null, zuordnungen = null, heute, steuerungRepo = null,
  repo = funktionLastRepository } = {}) {
  const basis = useId();
  const [offen, setOffen] = useState(false);
  const [last, setLast] = useState(undefined);   // undefined : pas lue ; null : illisible ; sinon la réponse de netz_funktion_last_lesen
  const [liest, setLiest] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [ein, setEin] = useState(START);
  const [ergebnis, setErgebnis] = useState(null);
  const [grund, setGrund] = useState("");
  const [meldung, setMeldung] = useState(null);   // { fehler: bool, text }
  const motorRef = useRef(undefined);   // le verlauf, lu une fois au premier « Durchspielen »
  const aktiveF = useMemo(() => (Array.isArray(funktionen) ? funktionen : []).filter((f) => f && f.id && !f.archiviert && !f.archiviert_am), [funktionen]);
  const aktiveM = useMemo(() => (Array.isArray(modelle) ? modelle : []).filter((m) => m && m.id && !m.archiviert && !m.archiviert_am), [modelle]);
  const fid = ein.funktion || (aktiveF[0] || {}).id || "";

  const lesen = async () => {
    setLiest(true);
    let r;
    try { r = await repo.lesen(); } catch { r = null; }
    setLast(r && typeof r === "object" && !istFehler(r) ? r : null);
    setLiest(false);
  };
  const umschalten = () => {
    const neu = !offen;
    setOffen(neu);
    if (neu && last === undefined) lesen();   // UNE lecture, à la première ouverture
  };
  const setze = (k) => (e) => { setEin((x) => ({ ...x, [k]: e.target.value })); setErgebnis(null); setMeldung(null); };
  const rechnen = async () => {
    if (laeuft || liest) return;
    let motor = motorRef.current;
    if (motor === undefined) {
      setLaeuft(true);
      try { const v = steuerungRepo && typeof steuerungRepo.verlauf === "function" ? await steuerungRepo.verlauf(28) : null; motor = v && typeof v === "object" && !istFehler(v) ? v : null; } catch { motor = null; }
      if (motor) motorRef.current = motor;   // illisible : « nicht gelesen », relu au prochain clic
      setLaeuft(false);
    }
    setMeldung(null);
    setErgebnis(funktionSimulation({ modelle, funktionen, laufend, motor, zuordnungen, heute, lastAntwort: last || null, funktionId: fid, last: ein.last,
      haupt: ein.haupt, vertretung: ein.vertretung, ausfallAn: ein.ausfall === "ja", abTag: ein.ab === "" ? 0 : ein.ab, tage: ein.tage,
      ablaufId: ein.ablauf, anzahl: ein.ablauf ? ein.anzahl : 0 }));
  };
  const verwerfen = () => { setErgebnis(null); setGrund(""); setEin((x) => ({ ...x, last: "" })); setMeldung({ fehler: false, text: tt("Verworfen — nichts wurde geändert.") }); };
  const grundOk = grund.trim().length >= GRUND_MIN && grund.trim().length <= GRUND_MAX;
  const entwurf = ergebnis && ergebnis.gueltig ? ergebnis.entwurf : null;
  const uebernehmen = async () => {
    if (!entwurf || !grundOk || laeuft) return;
    setLaeuft(true);
    let res;
    try { res = await repo.anwenden({ entwurf, grund: grund.trim(), stand: ergebnis.stand, ergebnis: ergebnis.ergebnis }); } catch { res = { fehler: tt("Nicht gespeichert — bitte erneut versuchen."), code: null }; }
    if (istFehler(res)) { setMeldung({ fehler: true, text: res.fehler }); if (String(res.code) === "PT409") setErgebnis(null); } else {
      setErgebnis(null); setGrund(""); setEin((x) => ({ ...x, last: "" }));
      setMeldung({ fehler: false, text: tt("Übernommen — die Höchstlast gilt ab jetzt für den Zwilling.") });
    }
    await lesen();
    setLaeuft(false);
  };
  const zurueck = async (v) => {
    if (laeuft) return;
    setLaeuft(true);
    let res;
    try { res = await repo.zurueck({ version: v, grund: `Zurückgesetzt (Version ${v})` }); } catch { res = { fehler: tt("Nicht gespeichert — bitte erneut versuchen."), code: null }; }
    setErgebnis(null);
    setMeldung(istFehler(res) ? { fehler: true, text: res.fehler } : { fehler: false, text: tt("Zurückgesetzt — die Höchstlast von vorher gilt wieder.") });
    await lesen();
    setLaeuft(false);
  };

  const feld = (label, kind) => <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label">{tt(label)}</span>{kind}</label>;
  const zahlFeld = (k, min, max, extra = {}) => <input className="tb-feld-text" type="number" inputMode="numeric" min={min} max={max} name={`${basis}-${k}`} value={ein[k]} onChange={setze(k)} data-fregler-feld={k} {...extra} />;
  const besetzung = (k) => (
    <JosanWahl className="tb-feld-text" name={`${basis}-${k}`} value={ein[k]} onChange={setze(k)} data-fregler-feld={k}>
      <option value={BESETZUNG_WIE}>{tt(T.wie)}</option>
      <option value={BESETZUNG_KEINE}>{tt(T.keine)}</option>
      {aktiveF.filter((f) => f.id !== fid).map((f) => <option key={f.id} value={`${BESETZUNG_VON}${f.id}`}>{tt("die Hauptperson von")} {f.name || f.id}</option>)}
    </JosanWahl>);
  const lage = offen ? lageHeute({ laufend, funktionId: fid, lastAntwort: last || null }) : null;
  const versionen = offen && last && Array.isArray(last.liste) ? last.liste.filter((v) => v && typeof v === "object").slice(0, VERSIONEN_GEZEIGT) : [];
  const f = (aktiveF.find((x) => x.id === fid) || {}).name || fid;
  const grenze = (n) => (Number.isInteger(n) && n >= 1 ? `${n} ${tt("pro Tag")}` : tt("keine Grenze"));
  return (
    <div style={S.karte} data-cockpit="funktion-regler">
      <div style={S.kopf}>
        <h3 style={S.h}>{T.ic} {tt(T.titel)}</h3>
        <button type="button" className="tb-knopf" style={S.klein} aria-expanded={offen} data-fregler-geste="oeffnen" onClick={umschalten}>{offen ? tt("Schließen") : tt("Öffnen")}</button>
      </div>
      <p className="tb-hinweis" style={S.muted}>{tt(T.unter)}</p>
      {offen ? (
        <div style={S.block} data-fregler-offen="">
          {liest ? <p className="tb-hinweis" style={S.muted} data-fregler-liest="">{tt("Wird gelesen …")}</p> : null}
          {last === null && !liest ? <p className="tb-hinweis" style={S.muted} data-fregler-nicht-gelesen="last">{tt("Gespeicherte Höchstlast")}: {tt(WW.nicht_gelesen)} — {tt("Durchspielen geht, Übernehmen nicht.")}</p> : null}
          {!aktiveF.length ? <p className="tb-hinweis" style={S.muted} data-fregler-leer="">{tt("Keine Funktion vorhanden.")}</p> : (
            <div style={S.form} data-fregler-form="">
              {feld("Welche Funktion?", (
                <JosanWahl className="tb-feld-text" name={`${basis}-funktion`} value={fid} onChange={(e) => { setEin((x) => ({ ...x, funktion: e.target.value, last: "", haupt: BESETZUNG_WIE, vertretung: BESETZUNG_WIE })); setErgebnis(null); setMeldung(null); }} data-fregler-feld="funktion">
                  {aktiveF.map((x) => <option key={x.id} value={x.id}>{x.name || x.id}</option>)}
                </JosanWahl>))}
              {feld("Höchstlast pro Tag (0 = keine Grenze)", zahlFeld("last", 0, FREGLER_MAX_LAST, { placeholder: lage && lage.wert !== null ? (lage.wert >= 1 ? String(lage.wert) : tt("keine Grenze")) : "" }))}
              {feld("Hauptperson annehmen", besetzung("haupt"))}
              {feld("Vertretung annehmen", besetzung("vertretung"))}
              {feld("Fällt die Hauptperson aus?", (
                <JosanWahl className="tb-feld-text" name={`${basis}-ausfall`} value={ein.ausfall} onChange={setze("ausfall")} data-fregler-feld="ausfall">
                  <option value="nein">{tt("nein")}</option><option value="ja">{tt("ja")}</option>
                </JosanWahl>))}
              {ein.ausfall === "ja" ? <>{feld("Ab in … Tagen", zahlFeld("ab", 0, WAS_WAERE_MAX_TAGE, { placeholder: tt("heute") }))}{feld("Wie viele Tage?", zahlFeld("tage", 1, WAS_WAERE_MAX_TAGE))}</> : null}
              {feld("Zusätzliche Abläufe", (
                <JosanWahl className="tb-feld-text" name={`${basis}-ablauf`} value={ein.ablauf} onChange={setze("ablauf")} data-fregler-feld="ablauf">
                  <option value="">{tt("keine")}</option>
                  {aktiveM.map((m) => <option key={m.id} value={m.id}>{m.name || m.id}</option>)}
                </JosanWahl>))}
              {ein.ablauf ? feld("Wie viele mehr?", zahlFeld("anzahl", 1, WAS_WAERE_MAX_MEHR)) : null}
              <button type="button" className="tb-knopf-prim" style={{ ...S.gross, width: "100%" }} data-fregler-geste="rechnen" disabled={laeuft || liest} onClick={rechnen}>▶ {tt("Durchspielen")}</button>
            </div>
          )}
          {lage && aktiveF.length ? <p className="tb-hinweis" style={S.muted} data-fregler-lage="">{f}: {lage.text}</p> : null}
          <p className="tb-hinweis" style={S.muted}>{tt("Hauptperson, Vertretung und Ausfall sind hier nur angenommen — nichts wird eingetragen.")}</p>
          <div aria-live="polite" aria-atomic="true" style={S.block}>
            {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} data-fregler-meldung={meldung.fehler ? "fehler" : "ok"}>{meldung.text}</p> : null}
            {ergebnis && !ergebnis.gueltig ? <p className="tb-fehler" data-fregler-fehler="">{tt("Bitte die Angaben prüfen.")}</p> : null}
            {ergebnis && ergebnis.gueltig ? (
              <div style={S.block} data-fregler-ergebnis="">
                <p style={S.satz} data-fregler-satz="">{ergebnis.satz}</p>
                {ergebnis.listen.filter((l) => l.zeilen.length).map((l) => (
                  <div key={l.art} style={{ display: "grid", gap: "var(--sp-1)", minWidth: 0 }} data-fregler-teil={l.art}>
                    <h4 style={S.h4}>{tt(l.titel)}</h4>
                    <ul style={S.ul}>{l.zeilen.slice(0, WAS_WAERE_LISTE).map((z, i) => <li key={i} style={S.text}>{z.text}</li>)}</ul>
                    {l.zeilen.length > WAS_WAERE_LISTE ? <p className="tb-hinweis" style={S.muted} data-fregler-weitere="">… {tt(WW.weitere)} ({l.zeilen.length - WAS_WAERE_LISTE})</p> : null}
                  </div>
                ))}
                {ergebnis.nichtGelesen.length ? <p className="tb-hinweis" style={S.muted} data-fregler-nicht-gelesen="ergebnis">{tt(WW.nicht_gelesen)}: {ergebnis.nichtGelesen.join(", ")}</p> : null}
                {entwurf ? (
                  <div style={S.block} data-fregler-uebernahme="">
                    <h4 style={S.h4}>{tt("Höchstlast von")} {f}: {grenze(ergebnis.zahlen.alt)} → {grenze(entwurf.wert)}</h4>
                    <p className="tb-hinweis" style={S.muted}>{tt(T.nur_last)}</p>
                    <p className="tb-hinweis" style={S.muted}>{tt(T.motor_nicht)}</p>
                    <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label">{tt("Grund")}</span>
                      <input className="tb-feld-text" type="text" name={`${basis}-grund`} value={grund} maxLength={GRUND_MAX} onChange={(e) => setGrund(e.target.value)} data-fregler-grund="" /></label>
                    {!grundOk ? <p className="tb-hinweis" style={S.muted}>{tt("Bitte einen Grund angeben (3–300 Zeichen).")}</p> : null}
                    <div style={S.knoepfe}>
                      <button type="button" className="tb-knopf-prim" style={S.gross} data-fregler-geste="uebernehmen" disabled={!grundOk || laeuft} onClick={uebernehmen}>{tt("Übernehmen")}</button>
                      <button type="button" className="tb-knopf" style={S.gross} data-fregler-geste="verwerfen" disabled={laeuft} onClick={verwerfen}>{tt("Verwerfen")}</button>
                    </div>
                  </div>
                ) : <p className="tb-hinweis" style={S.muted} data-fregler-keine-uebernahme="">{ergebnis.stand === null ? `${tt("Gespeicherte Höchstlast")}: ${tt(WW.nicht_gelesen)} — ${tt("Übernehmen ist nicht möglich.")}` : tt(T.unveraendert)}</p>}
              </div>
            ) : null}
          </div>
          {versionen.length ? (
            <div style={S.block} data-fregler-versionen="">
              <h4 style={S.h4}>{tt("Letzte Änderungen der Höchstlast")}</h4>
              {versionen.map((v) => (
                <div key={v.version} style={S.version} data-fregler-version={v.version}>
                  <span style={{ ...S.text, flex: "1 1 220px", minWidth: 0 }}>{versionZeile(v, funktionen)}</span>
                  {v.gilt === true ? <button type="button" className="tb-knopf" style={S.klein} data-fregler-geste="zurueck" disabled={laeuft} onClick={() => zurueck(v.version)}>{tt("Zurücksetzen")}</button> : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
