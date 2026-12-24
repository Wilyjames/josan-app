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
import { useId, useMemo, useRef, useState } from "react"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M10-V5 (04.12) porte visuelle 6 : les icônes au trait
import { istFehler } from "../repository.js";
import { funktionLastRepository } from "../zwillingFunktionRegler.js";
import { funktionSimulation, lageHeute, versionZeile, FREGLER_TEXT as T, FREGLER_MAX_LAST, BESETZUNG_WIE, BESETZUNG_KEINE, BESETZUNG_VON } from "../funktionRegler.js";
import { WAS_WAERE_MAX_TAGE, WAS_WAERE_MAX_MEHR, WAS_WAERE_LISTE, WAS_WAERE_TEXT as WW } from "../wasWaere.js"; import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";

// M10-V5 (04.12) porte visuelle 6 : la coque des cartes du Cockpit, DEUX graisses (400 / --fw-text, libellés et boutons compris),
// l'échelle --t-*, les jetons --sp-* / --bd / --r-* / --tap (jamais de px en dur), boutons à la hauteur des champs, icônes au trait,
// champs nombres à la largeur du contenu, résultat en lignes régulières.
const KNOPF = { flex: "0 0 auto", minHeight: "var(--tap)", maxWidth: "100%", gap: "var(--sp-2)", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)",
  fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" };
const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "var(--bd)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, display: "flex", alignItems: "center", gap: "var(--sp-2)", minWidth: 0, fontSize: "var(--t-kopf)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.25 },
  ic: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", width: "var(--tap)", height: "var(--tap)", borderRadius: "var(--r-s)",
    background: "var(--st-neutral-fl)", color: "var(--tinte)" },
  h4: { margin: 0, fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tx-body)", lineHeight: 1.4 },
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.45 },
  text: { margin: 0, paddingBlock: "var(--sp-2)", borderBottom: "var(--bd-soft)", fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  label: { fontWeight: "var(--fw-text)" },
  form: { display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))", alignItems: "end", minWidth: 0,
    padding: "var(--sp-4)", background: "var(--flaeche-hoch)", border: "var(--bd-soft)", borderRadius: "var(--r-m)" },
  zahl: { width: "8rem", maxWidth: "100%", textAlign: "right" },
  block: { display: "grid", gap: "var(--sp-2)", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  gross: KNOPF,
  rechnen: { ...KNOPF, justifySelf: "start" },
  klein: { ...KNOPF, paddingInline: "var(--sp-3)" },
  leise: { ...KNOPF, paddingInline: "var(--sp-3)", background: "transparent", borderColor: "transparent", boxShadow: "none", color: "var(--tinte)" },
  ul: { margin: 0, padding: 0, listStyle: "none", display: "grid", minWidth: 0, borderTop: "var(--bd-soft)" },
  version: { display: "flex", flexWrap: "wrap", gap: "var(--sp-1) var(--sp-3)", alignItems: "center", justifyContent: "space-between", minWidth: 0,
    paddingBlock: "var(--sp-2)", borderBottom: "var(--bd-soft)" },
  versionText: { flex: "1 1 14rem", minWidth: 0, margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  muted: { color: "var(--tx-muted)", fontWeight: 400 },
});
// der Grund ist freiwillig (lib/grundFrei.js)
const GRUND_MAX = 300;
const VERSIONEN_GEZEIGT = 5;
const START = Object.freeze({ funktion: "", last: "", haupt: BESETZUNG_WIE, vertretung: BESETZUNG_WIE, ausfall: "nein", ab: "", tage: "10", ablauf: "", anzahl: "5" });

/** @param {{ modelle?, funktionen?, laufend?: Array | null, zuordnungen?: Array | null, heute: string, steuerungRepo?: object | null, repo?: object }} props
 *  `repo` : bancs (sinon funktionLastRepository). */
export default function FunktionReglerKarte({ modelle = [], funktionen = [], laufend = null, zuordnungen = null, heute, steuerungRepo = null, startOffen = false,
  repo = funktionLastRepository } = {}) {
  const basis = useId();
  const [offen, setOffen] = useState(startOffen === true);   // cockpit5 (14.12) : `startOffen` (défaut : fermé, comme hier)
  const [last, setLast] = useState(undefined);   // undefined : pas lue ; null : illisible ; sinon la réponse de netz_funktion_last_lesen
  const [liest, setLiest] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [ein, setEin] = useState(START);
  const [ergebnis, setErgebnis] = useState(null);
  const [grund, setGrund] = useState("");
  const nurSehen = tiefZu(), [meldung, setMeldung] = useState(null);   // { fehler: bool, text }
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
  const grundOk = grundFrei(grund);
  const entwurf = ergebnis && ergebnis.gueltig ? ergebnis.entwurf : null;
  const uebernehmen = async () => {
    if (!entwurf || !grundOk || laeuft) return;
    setLaeuft(true);
    let res;
    try { res = await repo.anwenden({ entwurf, grund: grundSatz(grund), stand: ergebnis.stand, ergebnis: ergebnis.ergebnis }); } catch { res = { fehler: tt("Nicht gespeichert — bitte erneut versuchen."), code: null }; }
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

  const feld = (label, kind) => <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label" style={S.label}>{tt(label)}</span>{kind}</label>;
  const zahlFeld = (k, min, max, extra = {}) => <input className="tb-feld-text" type="number" inputMode="numeric" min={min} max={max} name={`${basis}-${k}`} value={ein[k]} onChange={setze(k)} data-fregler-feld={k} style={S.zahl} {...extra} />;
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
        <h3 style={S.h}><span style={S.ic} aria-hidden="true"><LinienIcon name="users" size={20} /></span>{tt(T.titel)}</h3>
        <button type="button" className="tb-knopf" style={S.leise} aria-expanded={offen} data-fregler-geste="oeffnen" onClick={umschalten}>{offen ? tt("Schließen") : tt("Öffnen")}</button>
      </div>
      <p className="tb-hinweis" style={S.muted}>{tt(T.unter)}</p>
      {offen ? (
        <div style={S.block} data-fregler-offen="">
          {liest ? <p className="tb-hinweis" style={S.muted} data-fregler-liest="">{tt("Wird gelesen …")}</p> : null}
          {last === null && !liest ? <p className="tb-hinweis" style={S.muted} data-fregler-nicht-gelesen="last">{tt("Gespeicherte Höchstlast")}: {tt(WW.nicht_gelesen)} — {tt("Durchspielen geht, Übernehmen nicht.")}</p> : null}
          {!aktiveF.length ? <p className="tb-hinweis" style={S.muted} data-fregler-leer="">{tt(zuordnungen === null ? "Die Funktionen sind nicht gelesen." : "Keine Funktion vorhanden.")}</p> : (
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
              <button type="button" className="tb-knopf-prim" style={S.rechnen} data-fregler-geste="rechnen" disabled={laeuft || liest} title={liest ? tt("Wird gelesen …") : undefined} onClick={rechnen}><LinienIcon name="chevron" size={18} />{tt("Durchspielen")}</button>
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
                    <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label" style={S.label}>{tt("Grund")}</span>
                      <input className="tb-feld-text" type="text" name={`${basis}-grund`} value={grund} maxLength={GRUND_MAX} onChange={(e) => setGrund(e.target.value)} data-fregler-grund="" /></label>
                    {!grundOk ? <p className="tb-hinweis" style={S.muted}>{tt("Der Grund ist zu lang (höchstens 300 Zeichen).")}</p> : null}
                    <div style={S.knoepfe}>
                      {nurSehen ? <NurAnsehen klasse="tb-hinweis" /> : <button type="button" className="tb-knopf-prim" style={S.gross} data-fregler-geste="uebernehmen" disabled={!grundOk || laeuft} title={!grundOk ? tt("Der Grund ist zu lang (höchstens 300 Zeichen).") : undefined} onClick={uebernehmen}><LinienIcon name="check" size={18} />{tt("Übernehmen")}</button>}
                      <button type="button" className="tb-knopf" style={S.gross} data-fregler-geste="verwerfen" disabled={laeuft} onClick={verwerfen}><LinienIcon name="kreuz" size={18} />{tt("Verwerfen")}</button>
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
                  <span style={S.versionText}>{versionZeile(v, funktionen)}</span>
                  {v.gilt === true && !nurSehen ? <button type="button" className="tb-knopf" style={S.leise} data-fregler-geste="zurueck" disabled={laeuft} onClick={() => zurueck(v.version)}><LinienIcon name="zurueck" size={18} />{tt("Zurücksetzen")}</button> : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
