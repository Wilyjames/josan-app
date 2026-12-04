// ============================================================
//  ZWILLING · « VERTEILUNG ÜBERNEHMEN » DANS LE COCKPIT (M10-A4, 04.12, lot T16 ; clé client zwilling:verteilung_1204).
//  Monté par NetzCockpit (UNE ligne) pour la Leitung seulement (zwillingVerteilung.verteilungHier : clé, Steuerung, rôle).
//  Repliée : un titre, une phrase, « Vorschlag lesen » — AUCUN appel avant ce clic.
//   · « Vorschlag lesen »  : UNE lecture (netz_verteilung_lesen) ; illisible → « nicht gelesen », jamais « in Ordnung ».
//   · cases à cocher       : seuls les éléments que le SERVEUR dit « anwendbar » ; les autres sont montrés avec leur raison
//                            (Lohn, quatre yeux, déjà fait, changé) — le client ne juge rien.
//   · « Durchspielen »     : 0 appel — verteilungSimulation en mémoire (qui porte combien d'étapes, avant → après).
//   · « Übernehmen »       : exactement UN appel d'écriture (netz_verteilung_uebernehmen), puis une relecture.
//   · « Verwerfen »        : 0 appel.   · « Zurücksetzen » : UN appel (netz_verteilung_zurueck), puis une relecture.
//  Changer le choix efface la simulation : on rejoue avant d'appliquer. Le serveur exige la simulation de CET état.
//  Styles : jetons du thème et classes existantes du Cockpit (tb-knopf, tb-knopf-prim, tb-hinweis, tb-fehler) ; cibles ≥ 44 px.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import { verteilungRepository } from "../verteilungDienst.js";
import { VERTEILUNG_TEXT as T, VERTEILUNG_TEILE, verteilungElemente, verteilungAnwendbar, verteilungSimulation, verteilungZeile,
  verteilungGrundText } from "../zwillingVerteilung.js";

const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, fontSize: "var(--t-kopf)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.25 },
  h4: { margin: 0, fontSize: "var(--fs-sm)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.3 },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.35 },
  fett: { fontWeight: "var(--fw-text)" },
  chips: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  chip: { display: "inline-flex", alignItems: "center", fontSize: "var(--fs-sm)", fontWeight: "var(--fw-text)", cursor: "default", maxWidth: "100%" },
  teil: { display: "grid", gap: "var(--sp-2)", minWidth: 0 },
  summary: { display: "flex", alignItems: "center", minHeight: "var(--tap)", cursor: "pointer", listStyle: "revert" },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  gruppe: { display: "grid", gap: "var(--sp-2)", minWidth: 0 },
  liste: { display: "grid", gap: "var(--sp-2)", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  zeile: { display: "grid", gap: "var(--sp-1)", minWidth: 0, padding: "var(--sp-2) var(--sp-3)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderInlineStart: "6px solid var(--akzent-tx)", borderRadius: "var(--r2)" },
  zeileZu: { borderInlineStart: "6px solid var(--linie)" },
  wahl: { display: "flex", alignItems: "flex-start", gap: "var(--sp-2)", minHeight: "var(--tap)", minWidth: 0, cursor: "pointer" },
  haken: { flex: "0 0 auto", inlineSize: "22px", blockSize: "22px", margin: "var(--sp-1) 0 0", accentColor: "var(--akzent-tx)" },
  gesten: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0 },
  knopf: { minHeight: "var(--tap)", fontWeight: "var(--fw-text)" },
  feld: { display: "grid", gap: "var(--sp-1)", minWidth: 0, fontSize: "var(--fs-sm)", fontWeight: "var(--fw-text)", color: "var(--tinte)" },
  eingabe: { minHeight: "var(--tap)", width: "100%", boxSizing: "border-box", padding: "var(--sp-2) var(--sp-3)", font: "inherit", color: "var(--tinte)",
    background: "var(--flaeche)", border: "1px solid var(--linie)", borderRadius: "var(--r2)" },
  muted: { color: "var(--tx-muted)" },
});
const TEIL_TITEL = Object.freeze({ schritte: "Schritte", aufgaben: "Aufgaben", vertretungen: "Vertretungen", abteilungen: "Abteilungen" });
const grundOk = (g) => typeof g === "string" && g.trim().length >= 3 && g.trim().length <= 300;

/** @param {{ modelle?: Array, funktionen?: Array, repo?: object }} props  `repo` : bancs (sinon verteilungRepository). */
export default function VerteilungKarte({ modelle = [], funktionen = [], repo = verteilungRepository } = {}) {
  const [lesung, setLesung] = useState(null);      // null = repliée ; { fehler } = nicht gelesen ; sinon la lecture du serveur
  const [wahl, setWahl] = useState([]);
  const [sim, setSim] = useState(null);            // le résultat de « Durchspielen » pour CE choix
  const [frei, setFrei] = useState(false);
  const [grund, setGrund] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);    // { text, fehler? }

  const laden = async (text = null) => {
    setLaeuft(true);
    const r = await Promise.resolve().then(() => repo.lesen()).catch(() => ({ fehler: "x", code: null }));
    setLesung(r && typeof r === "object" ? r : { fehler: "x", code: null });
    setWahl(istFehler(r) ? [] : verteilungAnwendbar(r));
    setSim(null); setFrei(false);
    setMeldung(text);
    setLaeuft(false);
  };
  const umschalten = (id) => { setWahl((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])); setSim(null); setMeldung(null); };
  const durchspielen = () => { setSim(verteilungSimulation({ lesung, auswahl: wahl, modelle, funktionen })); setMeldung(null); };
  const verwerfen = () => { setWahl(verteilungAnwendbar(lesung)); setSim(null); setFrei(false); setGrund(""); setMeldung({ text: T.verworfen }); };
  const uebernehmen = async () => {
    if (!sim || !sim.anzahl) { setMeldung({ text: T.erst, fehler: true }); return; }
    if (!grundOk(grund)) { setMeldung({ text: T.grund_fehlt, fehler: true }); return; }
    setLaeuft(true);
    const ids = verteilungElemente(lesung).filter((e) => e.zustand === "anwendbar" && wahl.includes(e.id)).map((e) => e.id);
    const r = await Promise.resolve().then(() => repo.uebernehmen({ auswahl: ids, grund: grund.trim(), stand: lesung.stand, ergebnis: sim.ergebnis, freiBestaetigt: frei }))
      .catch(() => ({ fehler: "x", code: null }));
    if (istFehler(r) || !r || typeof r !== "object") { setMeldung({ text: (r && r.fehler && r.fehler !== "x" ? r.fehler : "Nicht übernommen — bitte erneut versuchen."), fehler: true }); setLaeuft(false); return; }
    setGrund("");
    await laden({ text: `Übernommen (Version ${r.version}): ${r.angewendet} Elemente.` + (r.neu_einzustufen ? ` ${r.neu_einzustufen} Schritte bitte neu einstufen.` : "") });
  };
  const zurueck = async (version) => {
    if (!grundOk(grund)) { setMeldung({ text: T.grund_fehlt, fehler: true }); return; }
    setLaeuft(true);
    const r = await Promise.resolve().then(() => repo.zurueck({ version, grund: grund.trim() })).catch(() => ({ fehler: "x", code: null }));
    if (istFehler(r) || !r || typeof r !== "object") { setMeldung({ text: (r && r.fehler && r.fehler !== "x" ? r.fehler : "Nicht zurückgesetzt — bitte erneut versuchen."), fehler: true }); setLaeuft(false); return; }
    setGrund("");
    await laden({ text: T.zurueckgesetzt });
  };

  const offen = lesung !== null;
  const gelesen = offen && !istFehler(lesung) && lesung.an === true;
  const alle = gelesen ? verteilungElemente(lesung) : [];
  const versionen = gelesen && Array.isArray(lesung.versionen) ? lesung.versionen : [];
  return (
    <div style={S.karte} data-cockpit="verteilung">
      <div style={S.kopf}>
        <h3 style={S.h}>{tt(T.titel)}</h3>
        {offen ? <button type="button" className="tb-knopf" style={S.knopf} data-verteilung-geste="zu" disabled={laeuft}
          onClick={() => { setLesung(null); setSim(null); setMeldung(null); setGrund(""); }}>{tt(T.zu)}</button> : null}
      </div>
      <p style={S.text}>{tt(T.was)}</p>
      {!offen ? (
        <button type="button" className="tb-knopf-prim" style={{ ...S.knopf, justifySelf: "start" }} disabled={laeuft}
          data-verteilung-geste="lesen" onClick={() => laden()}>{tt(T.lesen)}</button>
      ) : null}
      {offen && !gelesen ? (
        <p className="tb-fehler" role="alert" data-verteilung-nicht-gelesen="">{tt(T.titel)}: {tt(T.nicht_gelesen)}{lesung.fehler && lesung.fehler !== "x" ? ` — ${tt(lesung.fehler)}` : ""}</p>
      ) : null}
      {gelesen ? (
        <div style={{ display: "grid", gap: "var(--sp-3)", minWidth: 0 }} data-verteilung="liste">
          <p className="tb-hinweis" style={S.muted}>{tt(T.schutz)}</p>
          {VERTEILUNG_TEILE.map((t) => {
            const el = alle.filter((e) => e.teil === t);
            if (!el.length) return null;
            return (
              <details key={t} style={S.teil} data-verteilung-teil={t} open={t === "schritte"}>
                <summary style={S.summary}><h4 style={S.h4}>{tt(TEIL_TITEL[t])} · {el.filter((e) => wahl.includes(e.id) && e.zustand === "anwendbar").length} / {el.length}</h4></summary>
                <ul style={S.liste}>
                  {el.map((e) => {
                    const z = verteilungZeile(e, funktionen); const an = e.zustand === "anwendbar";
                    return (
                      <li key={e.id} style={an ? S.zeile : { ...S.zeile, ...S.zeileZu }} data-verteilung-zeile={e.id} data-zustand={e.zustand} data-grund={e.grund || ""}>
                        {an ? (
                          <label style={S.wahl}>
                            <input type="checkbox" style={S.haken} checked={wahl.includes(e.id)} disabled={laeuft} onChange={() => umschalten(e.id)} />
                            <span style={S.text}><strong style={S.fett}>{z.kopf}</strong><br />{z.wirkung}</span>
                          </label>
                        ) : (
                          <>
                            <p style={S.text}><strong style={S.fett}>{z.kopf}</strong><br />{z.wirkung}</p>
                            <p className="tb-hinweis" style={S.muted} data-verteilung-bleibt="">{tt(verteilungGrundText(e))}</p>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </details>
            );
          })}
          <div style={S.gesten}>
            <button type="button" className="tb-knopf-prim" style={S.knopf} disabled={laeuft || !wahl.length} data-verteilung-geste="durchspielen" onClick={durchspielen}>{tt(T.durchspielen)}</button>
            <button type="button" className="tb-knopf" style={S.knopf} disabled={laeuft} data-verteilung-geste="verwerfen" onClick={verwerfen}>{tt(T.verwerfen)}</button>
          </div>
          {sim ? (
            <div style={S.gruppe} data-verteilung="ergebnis">
              <p style={S.satz} data-verteilung-satz="">{tt(sim.satz)}</p>
              {!sim.gelesen ? <p className="tb-hinweis" style={S.muted} data-verteilung-nicht-gelesen="modelle">{tt(T.keine_modelle)}</p> : null}
              {sim.funktionen.length ? (
                <ul style={S.chips} data-verteilung="wirkung">
                  {sim.funktionen.map((f) => <li key={f.id} className="pa2-chip" style={S.chip} data-verteilung-funktion={f.id}>{f.name}: {f.vorher} → {f.nachher}</li>)}
                </ul>
              ) : null}
              {sim.netz ? (
                <p style={S.text} data-verteilung-netz="">{tt(T.netz)} {tt("Einsatzleitung in den Abläufen")}: {sim.netz.vorher.el_last} → {sim.netz.nachher.el_last} {tt("Schritte")}
                  {" · "}{tt("fällt sie aus, bleiben stehen")}: {sim.netz.vorher.el_ausfall_blockiert} → {sim.netz.nachher.el_ausfall_blockiert}
                  {" · "}{tt("zwei Wochen weg, warten")}: {sim.netz.vorher.el_2wochen_wartend} → {sim.netz.nachher.el_2wochen_wartend}</p>
              ) : null}
              <p className="tb-hinweis" style={S.muted}>{tt(T.lohn)} {tt(T.anker)}</p>
              {sim.neu.length ? <p className="tb-hinweis" style={S.muted} data-verteilung-neu="">{sim.neu.length} · {tt(T.neu)}</p> : null}
              {sim.frei.length ? (
                <label style={S.wahl} data-verteilung-frei="">
                  <input type="checkbox" style={S.haken} checked={frei} disabled={laeuft} onChange={() => setFrei((x) => !x)} />
                  <span style={S.text}>{sim.frei.length} · {tt(T.frei)} <span style={S.muted}>{tt(T.frei_sonst)}</span></span>
                </label>
              ) : null}
            </div>
          ) : <p className="tb-hinweis" style={S.muted}>{tt(T.erst)}</p>}
          {sim || versionen.some((v) => v && v.gilt === true) ? (
            <label style={S.feld}>{tt(T.grund)}
              <input type="text" style={S.eingabe} value={grund} maxLength={300} disabled={laeuft} data-verteilung-grund="" onChange={(e) => setGrund(e.target.value)} />
            </label>
          ) : null}
          {sim ? (
            <div style={S.gesten}>
              <button type="button" className="tb-knopf-prim" style={S.knopf} disabled={laeuft || !sim.anzahl} data-verteilung-geste="uebernehmen" onClick={uebernehmen}>{tt(T.uebernehmen)}</button>
            </div>
          ) : null}
          {versionen.length ? (
            <section style={S.gruppe} data-verteilung="versionen">
              <h4 style={S.h4}>{tt(T.versionen)}</h4>
              <ul style={S.liste}>
                {versionen.map((v) => (
                  <li key={v.version} style={{ ...S.zeile, ...S.zeileZu }} data-verteilung-version={v.version} data-gilt={v.gilt === true ? "ja" : "nein"}>
                    <p style={S.text}><strong style={S.fett}>{tt("Version")} {v.version}</strong> · {v.art === "zurueck" ? `${tt("zurückgesetzt")}: ${tt("Version")} ${v.zurueck_auf}` : `${v.anzahl} ${tt("Elemente")}`} · {String(v.geaendert_am || "").slice(0, 10)}<br />{v.grund}</p>
                    {v.gilt === true ? <button type="button" className="tb-knopf" style={{ ...S.knopf, justifySelf: "start" }} disabled={laeuft} data-verteilung-geste="zurueck" onClick={() => zurueck(v.version)}>{tt(T.zurueck)}</button> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"} data-verteilung-meldung="">{tt(meldung.text)}</p> : null}
    </div>
  );
}
