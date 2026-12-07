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
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M40-V16 (04.12) porte visuelle T16 : les icônes au trait
import { istFehler } from "../repository.js";
import { verteilungRepository } from "../verteilungDienst.js";
import { VERTEILUNG_TEXT as T, VERTEILUNG_TEILE, verteilungElemente, verteilungAnwendbar, verteilungSimulation, verteilungZeile,
  verteilungGrundText } from "../zwillingVerteilung.js";

// M40-V16 (04.12) PORTE VISUELLE T16 (style cible M3, règles 1–10 ; référence : le Planungsassistant, comme T7/T12) :
// DEUX graisses (400 / --fw-text, libellés, puces et boutons compris), l'échelle --t-*, les jetons --sp-* / --bd / --r-* / --tap (aucun px en dur),
// les 3 variantes de bouton (tb-knopf-prim, tb-knopf, discret) à la hauteur des champs (--tap, --r-s : plus de pilule), icônes au trait du
// design system (LinienIcon, aria-hidden), une seule puce (.pa2-chip), lignes de liste régulières séparées par --bd-soft (plus de cartes en
// croissant), en-têtes de parties repliables avec chevron et compteur en puce, la raison d'un élément refusé en tb-hinweis sous la ligne.
const KNOPF = { flex: "0 0 auto", minHeight: "var(--tap)", maxWidth: "100%", gap: "var(--sp-2)", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)",
  fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" };
const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "var(--bd)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, display: "flex", flex: "1 1 auto", alignItems: "center", gap: "var(--sp-2)", minWidth: 0, fontSize: "var(--t-kopf)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.25 },
  ic: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", width: "var(--tap)", height: "var(--tap)", borderRadius: "var(--r-s)",
    background: "var(--st-neutral-fl)", color: "var(--tinte)" },
  h4: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.3 },
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.45 },
  text: { margin: 0, fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
  chips: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  chip: { display: "inline-flex", alignItems: "center", fontWeight: "var(--fw-text)", cursor: "default", maxWidth: "100%" },
  zahlChip: { display: "inline-flex", alignItems: "center", fontWeight: "var(--fw-text)", cursor: "inherit", fontVariantNumeric: "tabular-nums", marginInlineStart: "auto" },
  teil: { minWidth: 0, border: "var(--bd-soft)", borderRadius: "var(--r-m)", background: "var(--flaeche-hoch)", overflow: "clip" },
  summary: { display: "flex", alignItems: "center", gap: "var(--sp-2)", minHeight: "var(--tap)", padding: "var(--sp-2) var(--sp-3)", cursor: "pointer", listStyle: "none" },
  chevron: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", color: "var(--tx-muted)", transition: "transform var(--tr-fix)" },
  liste: { display: "grid", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  zeile: { display: "grid", gap: "var(--sp-1)", minWidth: 0, padding: "var(--sp-3)", borderTop: "var(--bd-soft)", background: "var(--flaeche)" },
  wahl: { display: "flex", alignItems: "flex-start", gap: "var(--sp-3)", minWidth: 0, cursor: "pointer" },
  fest: { display: "flex", alignItems: "flex-start", gap: "var(--sp-3)", minWidth: 0 },
  haken: { flex: "0 0 auto", inlineSize: "1.25rem", blockSize: "1.25rem", margin: "0.1em 0 0", accentColor: "var(--akzent-tx)", cursor: "pointer" },
  schloss: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", inlineSize: "1.25rem", blockSize: "1.25rem", marginTop: "0.1em", color: "var(--tx-muted)" },
  zeileText: { display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  zeileKopf: { fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.4 },
  zeileMeta: { fontSize: "var(--t-klein)", fontWeight: 400, color: "var(--tx-muted)", lineHeight: 1.45 },
  gruppe: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche-hoch)", border: "var(--bd-soft)", borderRadius: "var(--r-m)" },
  gesten: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  knopf: KNOPF,
  leise: { ...KNOPF, paddingInline: "var(--sp-3)", background: "transparent", borderColor: "transparent", boxShadow: "none", color: "var(--tinte)" },
  feld: { display: "grid", gap: "var(--sp-1)", minWidth: 0, maxWidth: "36rem", fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tinte)" },
  eingabe: { minHeight: "var(--tap)", width: "100%", boxSizing: "border-box", padding: "0 var(--sp-3)", font: "inherit", fontSize: "var(--t-text)", fontWeight: 400,
    color: "var(--tinte)", background: "var(--flaeche)", border: "var(--bd)", borderRadius: "var(--r-s)" },
  versionZeile: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2) var(--sp-3)", minWidth: 0,
    padding: "var(--sp-3)", borderTop: "var(--bd-soft)", background: "var(--flaeche)" },
  versionText: { display: "grid", gap: "var(--sp-1)", flex: "1 1 14rem", minWidth: 0 },
  muted: { color: "var(--tx-muted)" },
});
// Le chevron du design system (LinienIcon « chevron », même tracé « m9 6 6 6-6 6 », grille 24, trait 1,8) : il n'est pas encore dans
// LinienIcon sur la base prod ecb654f141 (il y arrive par l'intégration 6) ; dessiné ici à l'identique pour ne pas toucher le composant commun.
const Chevron = ({ size = 18 }) => (
  <svg className="linien-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6" /></svg>);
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
  const [auf, setAuf] = useState(() => new Set(["schritte"]));   // M40-V16 : les parties ouvertes (chevron tourné) ; Schritte ouverte, comme avant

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
  const kopfKnopf = (geste, icon, text, onClick, prim = false, extra = {}, motiv) => (   // M10-A16c (décision M10 101) : motiv = le motif du refus, seulement quand le bouton refuse (S38) (hier : sans)
    <button type="button" className={prim ? "tb-knopf-prim" : "tb-knopf"} style={{ ...S.knopf, ...extra }} disabled={laeuft || extra.disabled === true} title={motiv}
      data-verteilung-geste={geste} onClick={onClick}><LinienIcon name={icon} size={18} />{tt(text)}</button>);
  return (
    <div style={S.karte} data-cockpit="verteilung">
      <div style={S.kopf}>
        <h3 style={S.h}><span style={S.ic}><LinienIcon name="users" size={20} /></span>{tt(T.titel)}</h3>
        {offen ? <button type="button" className="tb-knopf" style={S.leise} data-verteilung-geste="zu" disabled={laeuft}
          onClick={() => { setLesung(null); setSim(null); setMeldung(null); setGrund(""); }}><LinienIcon name="kreuz" size={18} />{tt(T.zu)}</button> : null}
      </div>
      <p style={{ ...S.text, color: "var(--tx-body)" }}>{tt(T.was)}</p>
      {!offen ? (
        <button type="button" className="tb-knopf-prim" style={{ ...S.knopf, justifySelf: "start" }} disabled={laeuft}
          data-verteilung-geste="lesen" onClick={() => laden()}><LinienIcon name="liste" size={18} />{tt(T.lesen)}</button>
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
            const istAuf = auf.has(t);
            return (
              <details key={t} style={S.teil} data-verteilung-teil={t} open={istAuf}
                onToggle={(ev) => { const o = ev.currentTarget.open; setAuf((x) => { const n = new Set(x); if (o) n.add(t); else n.delete(t); return n; }); }}>
                <summary style={S.summary}>
                  <span style={{ ...S.chevron, transform: istAuf ? "rotate(90deg)" : "none" }}><Chevron size={18} /></span>
                  <h4 style={S.h4}>{tt(TEIL_TITEL[t])}</h4>
                  <span className="pa2-chip" style={S.zahlChip}>{el.filter((e) => wahl.includes(e.id) && e.zustand === "anwendbar").length} / {el.length}</span>
                </summary>
                <ul style={S.liste}>
                  {el.map((e) => {
                    const z = verteilungZeile(e, funktionen, modelle); const an = e.zustand === "anwendbar";
                    return (
                      <li key={e.id} style={S.zeile} data-verteilung-zeile={e.id} data-zustand={e.zustand} data-grund={e.grund || ""}>
                        {an ? (
                          <label style={S.wahl}>
                            <input type="checkbox" style={S.haken} checked={wahl.includes(e.id)} disabled={laeuft} onChange={() => umschalten(e.id)} />
                            <span style={S.zeileText}><span style={S.zeileKopf}>{z.kopf}</span><span style={S.zeileMeta}>{z.wirkung}</span></span>
                          </label>
                        ) : (
                          <div style={S.fest}>
                            <span style={S.schloss}><LinienIcon name={e.zustand === "schon" ? "check" : "schloss"} size={18} /></span>
                            <span style={S.zeileText}><span style={S.zeileKopf}>{z.kopf}</span><span style={S.zeileMeta}>{z.wirkung}</span>
                              <span className="tb-hinweis" style={S.muted} data-verteilung-bleibt="">{tt(verteilungGrundText(e))}</span></span>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </details>
            );
          })}
          <div style={S.gesten}>
            {kopfKnopf("durchspielen", "verlauf", T.durchspielen, durchspielen, true, { disabled: !wahl.length }, !wahl.length ? tt(T.nichts) : undefined)}
            <button type="button" className="tb-knopf" style={S.leise} disabled={laeuft} data-verteilung-geste="verwerfen" onClick={verwerfen}><LinienIcon name="zurueck" size={18} />{tt(T.verwerfen)}</button>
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
                  <span style={S.zeileText}><span style={S.text}>{sim.frei.length} · {tt(T.frei)}</span><span style={S.zeileMeta}>{tt(T.frei_sonst)}</span></span>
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
              {kopfKnopf("uebernehmen", "check", T.uebernehmen, uebernehmen, true, { disabled: !sim.anzahl }, !sim.anzahl ? tt(T.erst) : undefined)}
            </div>
          ) : null}
          {versionen.length ? (
            <section style={{ ...S.teil, display: "grid" }} data-verteilung="versionen">
              <h4 style={{ ...S.h4, padding: "var(--sp-3)" }}>{tt(T.versionen)}</h4>
              <ul style={S.liste}>
                {versionen.map((v) => (
                  <li key={v.version} style={S.versionZeile} data-verteilung-version={v.version} data-gilt={v.gilt === true ? "ja" : "nein"}>
                    <p style={{ ...S.versionText, margin: 0 }}><span style={S.zeileKopf}>{tt("Version")} {v.version}</span>
                      <span style={S.zeileMeta}>{v.art === "zurueck" ? `${tt("zurückgesetzt")}: ${tt("Version")} ${v.zurueck_auf}` : `${v.anzahl} ${tt("Elemente")}`} · {String(v.geaendert_am || "").slice(0, 10)} · {v.grund}</span></p>
                    {v.gilt === true ? <button type="button" className="tb-knopf" style={S.knopf} disabled={laeuft} data-verteilung-geste="zurueck" onClick={() => zurueck(v.version)}><LinienIcon name="zurueck" size={18} />{tt(T.zurueck)}</button> : null}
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
// M3-P3 (07.12) lot 3 profil : le style T16 repris tel quel par la carte « Profil-Verteilung (v2) » (aucun changement de cette carte).
export { S as VERTEILUNG_STIL, Chevron as VerteilungChevron };
