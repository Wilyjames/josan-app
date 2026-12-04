// ============================================================
//  ZWILLING · « NEUE VERTEILUNG DER AUFGABEN » DANS LE COCKPIT (M10, 04.12, lot T16 ; clé client zwilling:verteilung_1204).
//  Montée par NetzCockpit (UNE ligne) pour la Leitung seulement (clé, droit de la Steuerung, rôle : verteilungDarf).
//  Repliée : un titre, une phrase, « Anzeigen ». Au clic SEULEMENT : UNE lecture (netz_verteilung_lesen) ; « Simulieren » lance
//  le calcul (zwillingVerteilungSim.js ; rien n'est calculé avant le clic) et montre avant / après par fonction (étapes, charge des cascades,
//  Fristen), l'absence de l'Einsatzleitung (toute la période, deux semaines) ; la liste : étapes déplacées et leurs raisons,
//  Aufgaben, Vertretungen, Abteilungen. « Übernehmen » (Bestätigen) : la liste lue, le motif, le stand, le résumé chiffré ;
//  « Zurücksetzen » (Bestätigen) sur la version qui « gilt ». Le serveur juge tout (55000 / 42501 / 22023 / PT409).
//  Aucun nom de personne : des fonctions (noms du Stamm), des Abläufe, des titres d'étape. Textes allemands.
//  Styles : jetons du thème et classes existantes (tb-knopf, tb-knopf-prim, tb-hinweis, tb-fehler) ; cibles ≥ 44 px.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { istFehler, KONFLIKT_CODE } from "../repository.js";
import Bestaetigen from "../../../components/Bestaetigen.jsx";
import { verteilungRepository, VERTEILUNG_TEXT as T } from "../zwillingVerteilung.js";
import { verteilungSimulieren } from "../zwillingVerteilungSim.js";

const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  kopf: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.25 },
  h4: { margin: 0, fontSize: "var(--fs-sm)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.3 },
  satz: { margin: 0, fontSize: "var(--fs-sm)", fontWeight: 700, color: "var(--tinte)", lineHeight: 1.4 },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  muted: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tx-muted)", lineHeight: 1.45 },
  liste: { display: "grid", gap: "var(--sp-2)", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  raster: { display: "grid", gap: "var(--sp-2)", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  zeile: { display: "grid", gap: "var(--sp-1)", minWidth: 0, padding: "var(--sp-2) var(--sp-3)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderInlineStart: "6px solid var(--akzent-tx)", borderRadius: "var(--r2)" },
  knoepfe: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0 },
  knopf: { minHeight: "var(--tap)", flex: "1 1 140px" },
  feld: { display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  eingabe: { minHeight: "var(--tap)", width: "100%", boxSizing: "border-box", font: "inherit", padding: "0 var(--sp-2)",
    color: "var(--tinte)", background: "var(--flaeche)", border: "1px solid var(--linie)", borderRadius: "var(--r1, 6px)" },
  details: { display: "grid", gap: "var(--sp-2)", minWidth: 0 },
  summary: { minHeight: "var(--tap)", display: "flex", alignItems: "center", cursor: "pointer", fontWeight: 800, fontSize: "var(--fs-sm)" },
});

const pfeil = (a, b) => `${a} → ${b}`;

/** @param {{ modelle?: Array, funktionen?: Array, repo?: object, sim?: Function }} props — `repo`, `sim` : bancs. */
export default function VerteilungKarte({ modelle = [], funktionen = [], repo = verteilungRepository, sim = null } = {}) {
  const [daten, setDaten] = useState(null);          // la lecture du serveur
  const [ergebnis, setErgebnis] = useState(null);    // la simulation
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);      // { text, fehler }
  const [frage, setFrage] = useState(null);          // "uebernehmen" | "zurueck"
  const [grund, setGrund] = useState(T.grund_vorschlag);

  const fn = useMemo(() => new Map((Array.isArray(funktionen) ? funktionen : []).filter((f) => f && f.id).map((f) => [f.id, f.name || f.id])), [funktionen]);
  const an = useMemo(() => new Map((Array.isArray(modelle) ? modelle : []).filter((m) => m && m.id).map((m) => [m.id, m.name || m.id])), [modelle]);
  const fName = (id) => fn.get(id) || id;
  const aName = (id) => an.get(id) || id;

  const fehlerText = (r) => (r && r.code === KONFLIKT_CODE ? T.veraltet : r && r.simulation ? T.erst_simulieren : (r && r.fehler) || T.nicht_passend);
  const lesen = async () => {
    setLaeuft(true);
    const r = await Promise.resolve().then(() => repo.lesen()).catch(() => ({ fehler: T.nicht_passend, code: null }));
    setLaeuft(false);
    if (istFehler(r)) { setMeldung({ text: r.fehler, fehler: true }); return null; }
    setDaten(r);
    return r;
  };
  const simulieren = async () => {
    setLaeuft(true); setMeldung(null);
    try {
      const rechnen = sim || verteilungSimulieren;
      setErgebnis(rechnen(modelle, { stand: daten && daten.stand }));
    } catch { setMeldung({ text: T.nicht_passend, fehler: true }); }
    setLaeuft(false);
  };
  const uebernehmen = async () => {
    setFrage(null); setLaeuft(true);
    const r = await repo.uebernehmen({ vorschlag: daten.liste, grund, stand: daten.stand, simulation: { ...ergebnis.ergebnis, stand: daten.stand } });
    setLaeuft(false);
    if (istFehler(r)) { setMeldung({ text: fehlerText(r), fehler: true }); return; }
    setErgebnis(null); setMeldung({ text: T.uebernommen, fehler: false });
    await lesen();
  };
  const zurueck = async () => {
    const v = daten && daten.versionen.find((x) => x.gilt);
    setFrage(null); if (!v) return;
    setLaeuft(true);
    const r = await repo.zurueck({ version: v.version, grund });
    setLaeuft(false);
    if (istFehler(r)) { setMeldung({ text: fehlerText(r), fehler: true }); return; }
    setErgebnis(null); setMeldung({ text: T.zurueckgesetzt, fehler: false });
    await lesen();
  };

  const liste = daten && Array.isArray(daten.liste) ? daten.liste : [];
  const zustand = new Map((daten && Array.isArray(daten.eintraege) ? daten.eintraege : []).map((e) => [e.id, e.zustand]));
  const gilt = daten && Array.isArray(daten.versionen) ? daten.versionen.find((x) => x.gilt) : null;
  const offen = liste.some((e) => zustand.get(e.id) === "offen");
  const grundOk = grund.trim().length >= 3 && grund.trim().length <= 300;
  const chip = (id) => (zustand.get(id) === "uebernommen" ? <span className="tb-hinweis" style={{ ...S.muted, fontWeight: 700 }}> · {tt("übernommen")}</span> : null);

  const funktionsZeilen = () => {
    if (!ergebnis) return [];
    const v = ergebnis.vorher; const n = ergebnis.nachher;
    const ids = [...new Set([...Object.keys(v.statisch), ...Object.keys(n.statisch)])];
    return ids.map((id) => ({ id, s: [v.statisch[id]?.schritte ?? 0, n.statisch[id]?.schritte ?? 0], l: [v.last[id] || 0, n.last[id] || 0],
      f: [v.statisch[id]?.fristSumme ?? 0, n.statisch[id]?.fristSumme ?? 0] }))
      .filter((z) => z.s[0] !== z.s[1] || z.l[0] !== z.l[1] || z.f[0] !== z.f[1])
      .sort((a, b) => (b.s[0] - b.s[1]) - (a.s[0] - a.s[1]) || a.id.localeCompare(b.id));
  };

  return (
    <div style={S.karte} data-cockpit="verteilung">
      <div style={S.kopf}>
        <h3 style={S.h}>⚖️ {tt(T.titel)}</h3>
      </div>
      <p style={S.text}>{tt(T.einleitung)}</p>
      <p className="tb-hinweis" style={S.muted}>{tt(T.lohn)}</p>
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role="status" data-verteilung-meldung="">{tt(meldung.text)}</p> : null}
      {!daten ? (
        <button type="button" className="tb-knopf-prim" style={{ minHeight: "var(--tap)", justifySelf: "start" }} disabled={laeuft}
          data-verteilung-geste="anzeigen" onClick={lesen}>{laeuft ? tt(T.rechnet) : tt("Anzeigen")}</button>
      ) : (
        <div style={{ display: "grid", gap: "var(--sp-3)", minWidth: 0 }} data-verteilung="daten">
          {ergebnis ? (
            <div style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }} data-verteilung="ergebnis">
              <h4 style={S.h4}>{tt(T.abwesenheit_titel)}</h4>
              <ul style={S.liste}>
                <li style={S.text} data-verteilung-zahl="ausfall">{tt(T.abwesenheit_ganz)}: <b>{pfeil(ergebnis.vorher.ausfallEL.blockiert, ergebnis.nachher.ausfallEL.blockiert)}</b></li>
                <li style={S.text} data-verteilung-zahl="fenster">{tt(T.abwesenheit_2wochen)}: <b>{pfeil(ergebnis.vorher.fenster.wartendeSchritte, ergebnis.nachher.fenster.wartendeSchritte)}</b></li>
              </ul>
              <h4 style={S.h4}>{tt(T.vorher)} → {tt(T.nachher)}</h4>
              <ul style={S.raster} data-verteilung="funktionen">
                {funktionsZeilen().map((z) => (
                  <li key={z.id} style={S.zeile} data-verteilung-funktion={z.id}>
                    <p style={S.satz}>{fName(z.id)}</p>
                    <p style={S.text}>{tt(T.spalte_schritte)}: <b>{pfeil(z.s[0], z.s[1])}</b> · {tt(T.spalte_last)}: <b>{pfeil(z.l[0], z.l[1])}</b> · {tt(T.spalte_frist)}: {pfeil(z.f[0], z.f[1])}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <details style={S.details} data-verteilung="schritte">
            <summary style={S.summary}>{tt(T.schritte_titel)} ({liste.filter((e) => e.art === "schritt").length})</summary>
            <ul style={S.liste}>
              {liste.filter((e) => e.art === "schritt" || e.art === "einstufung").map((e) => (
                <li key={e.id} style={S.zeile} data-verteilung-eintrag={e.id}>
                  <p style={S.satz}>{aName(e.ablauf_id)} · {tt("Schritt")} {e.nr}{chip(e.id)}</p>
                  {e.art === "schritt" ? <p style={S.text}>{pfeil(fName(e.von), fName(e.nach))}{e.titel_nachher !== e.titel_vorher ? <>: {e.titel_nachher}</> : null}</p>
                    : <p style={S.text}>{tt("Einstufung")}: {pfeil(e.klasse, e.klasse_nachher)}</p>}
                  <p style={S.muted}>{e.grund}</p>
                </li>
              ))}
            </ul>
          </details>
          <details style={S.details} data-verteilung="aufgaben">
            <summary style={S.summary}>{tt(T.aufgaben_titel)} ({liste.filter((e) => e.art === "aufgabe").length})</summary>
            <ul style={S.liste}>
              {liste.filter((e) => e.art === "aufgabe").map((e) => (
                <li key={e.id} style={S.zeile} data-verteilung-eintrag={e.id}>
                  <p style={S.satz}>{fName(e.funktion_id)} · {tt("Aufgabe")} {e.position}{chip(e.id)}</p>
                  <p style={S.text}>{e.aktion === "verschieben" ? `${tt("zieht um nach")} ${fName(e.nach)}` : tt("entfällt ab morgen (doppelt)")}</p>
                  <p style={S.muted}>{e.grund}</p>
                </li>
              ))}
            </ul>
          </details>
          <details style={S.details} data-verteilung="vertretungen">
            <summary style={S.summary}>{tt(T.vertretungen_titel)} ({liste.filter((e) => e.art === "vertretung").length})</summary>
            <ul style={S.liste}>
              {liste.filter((e) => e.art === "vertretung").map((e) => (
                <li key={e.id} style={S.zeile} data-verteilung-eintrag={e.id}>
                  <p style={S.satz}>{fName(e.funktion_id)} ← {fName(e.vertreten_durch)}{chip(e.id)}</p>
                  <p style={S.muted}>{e.grund}</p>
                  {e.ausnahme ? <p style={S.text}>{tt(T.ausnahme)}: {aName(e.ausnahme.schritt.split("#")[0])} · {tt("Schritt")} {e.ausnahme.schritt.split("#")[1]} → {tt("Geschäftsführung")}. {e.ausnahme.grund}</p> : null}
                  {zustand.get(e.id) === "ohne_inhaber" ? <p className="tb-hinweis" style={S.muted}>{tt(T.ohne_inhaber)}</p> : null}
                </li>
              ))}
            </ul>
          </details>
          <details style={S.details} data-verteilung="abteilungen">
            <summary style={S.summary}>{tt(T.abteilungen_titel)} ({liste.filter((e) => e.art === "abteilung").length})</summary>
            <ul style={S.liste}>
              {liste.filter((e) => e.art === "abteilung").map((e) => (
                <li key={e.id} style={S.zeile} data-verteilung-eintrag={e.id}>
                  <p style={S.satz}>{fName(e.funktion_id)} → {e.rolle}{chip(e.id)}</p>
                  <p style={S.muted}>{e.grund}</p>
                </li>
              ))}
            </ul>
          </details>

          <label style={S.feld}>
            <span style={S.satz}>{tt(T.grund_label)}</span>
            <input type="text" style={S.eingabe} value={grund} maxLength={300} onChange={(ev) => setGrund(ev.target.value)} data-verteilung-grund="" />
          </label>
          <div style={S.knoepfe}>
            <button type="button" className="tb-knopf" style={S.knopf} disabled={laeuft || !offen} data-verteilung-geste="simulieren" onClick={simulieren}>
              {laeuft ? tt(T.rechnet) : `🧪 ${tt(T.simulieren)}`}</button>
            <button type="button" className="tb-knopf-prim" style={S.knopf} disabled={laeuft || !ergebnis || !offen || !grundOk}
              data-verteilung-geste="uebernehmen" onClick={() => setFrage("uebernehmen")}>✅ {tt(T.uebernehmen)}</button>
            {gilt ? <button type="button" className="tb-knopf" style={S.knopf} disabled={laeuft || !grundOk}
              data-verteilung-geste="zuruecksetzen" onClick={() => setFrage("zurueck")}>↩️ {tt(T.zuruecksetzen)}</button> : null}
          </div>
          {!ergebnis && offen ? <p className="tb-hinweis" style={S.muted}>{tt(T.erst_simulieren)}</p> : null}
          {gilt ? <p style={S.muted} data-verteilung-version="">{tt(T.version)} {gilt.version} {tt(T.gilt)}</p> : null}
        </div>
      )}
      {frage === "uebernehmen" ? <Bestaetigen titel={tt(T.frage_titel)} text={tt(T.frage_text)} okLabel={tt(T.frage_ok)} gefahr={false} ic="⚖️"
        onOk={uebernehmen} onAbbrechen={() => setFrage(null)} /> : null}
      {frage === "zurueck" ? <Bestaetigen titel={tt(T.zurueck_titel)} text={tt(T.zurueck_text)} okLabel={tt(T.zurueck_ok)} gefahr ic="↩️"
        onOk={zurueck} onAbbrechen={() => setFrage(null)} /> : null}
    </div>
  );
}
