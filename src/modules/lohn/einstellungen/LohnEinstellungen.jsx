// ============================================================
//  LOHN-EINSTELLUNGEN · Tranche 1 (14.11.2026, M3.lohnein) — DER SCHIRM
//  « Zusätzlicher Lohn » (Lohn › Einstellungen).
//  Nur unter read_from["lohn:einstellungen"] = "ein" gezeigt (STANDARD AUS :
//  LohnBereich zeigt weder Reiter noch Schirm).
//  Eine Zeile je Parameter des Katalogs : Wert, der heute gilt · Quelle
//  (Standard / ab MM.JJJJ / Code fest / Entscheidung offen) · [Ändern] · [Verlauf].
//  Ändern : neuer Wert, gültig ab (Monat), Grund (Pflicht), [Vorschau]
//  (berechneLohnMonat vorher/nachher, nichts geschrieben), dann [Speichern] —
//  erst nach einer Vorschau auf denselben Wert. Ohne Recht : lesend.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   import { tt } from "../../../i18n.js"; import DatumFeld from "../../../components/DatumFeld.jsx";   // C11 (15.11.2026) : le champ de date de la maison, pose sur une ligne existante pour ne decaler aucun numero · B10 : un bouton qui refuse dit pourquoi (banc src/__tests__/audit-knopf-ohne-grund.test.js) — mots deja a l ecran de ce fichier (l.137 et l.145 "Vorschau", l.137 "Grund (Pflicht)", l.138 la case "Ich habe die Änderung gelesen und will sie"), aucun calcul ni ecriture de paie touche
import { heuteIso } from "../../../lib/dates.js";
import { queryClient } from "../../../data/queryClient.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { berechneLohnMonat } from "../logic.js";
import { lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { LOHN_EINSTELLUNGEN, LOHN_EINSTELLUNGEN_KEY, ENTSCHEIDUNG } from "./katalog.js";
import { versionAm, verlaufVon, versionPruefen, vorschauVergleich, ersterOffenerMonat } from "./regel.js";   // P1 P49 : ersterOffenerMonat vit dans regel.js (un module de composant n'exporte que des composants)
import { lohnEinstellungenRepository, darfLohnEinstellungen } from "./repository.js";

const Q_VERSIONEN = Object.freeze({ queryKey: ["lohn-einstellungen"], queryFn: () => lohnEinstellungenRepository.alle() });
const Q_ABSCHLUSS = Object.freeze({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list() });
const monatDe = (m) => (m ? `${m.slice(5, 7)}.${m.slice(0, 4)}` : "—");
const euroDe = (x) => `${(+x || 0).toFixed(2).replace(".", ",")} €`;
const wertDe = (e, w) => (e.typ === "schalter" ? (w ? tt("an") : tt("aus")) : `${String(w).replace(".", ",")}${e.typ === "euro" ? " €" : e.typ === "stunden" ? " h" : e.typ === "minuten" ? " min" : e.typ === "tage" ? " " + tt("Tage") : ""}`);   /* P1 P54 (c) : l'unité des deux réglages de congés */

function quelleVon(e, versionen, monat) {
  if (e.art === "entschieden") return { text: tt("Entschieden 14.11."), klasse: "wchip" };   // P1 P49 : Entscheidungen des Inhabers (Katalog ENTSCHEIDUNG)
  if (e.art === "code") return { text: tt("Code fest"), klasse: "wchip" };
  if (e.art === "editor") return { text: tt("eigener Editor"), klasse: "wchip blue" };
  const v = versionAm(versionen, e.schluessel, monat);
  return v ? { text: `${tt("ab")} ${monatDe(v.gueltigAb)}`, klasse: "wchip blue", v } : { text: tt("Standard"), klasse: "wchip" };
}

export default function LohnEinstellungen({ sd, konfig = null, einsaetze = [], ist = {}, statusMap = null, drole = null, toast = null, onSeg = null }) {
  const versionenQ = useQuery(Q_VERSIONEN);
  const abschlussQ = useQuery(Q_ABSCHLUSS);
  const versionen = useMemo(() => (Array.isArray(versionenQ.data) ? versionenQ.data : []), [versionenQ.data]);
  const abschluesse = abschlussQ.data || {};
  const ersterOffen = ersterOffenerMonat(abschluesse);
  const monat = heuteIso().slice(0, 7);   // A5 (23.12) : « Wert, der HEUTE gilt ». Le premier mois ouvert reste la borne d'un changement (min, gueltigAb), pas le mois montré : sans clôture il était un an en arrière et un réglage en vigueur se lisait « Standard »
  const gefallen = !!useLeseFehler([LOHN_EINSTELLUNGEN_KEY]) || versionenQ.isError; const gelesen = !gefallen && versionenQ.data !== undefined;   // 23.12 : « Standard » ne se dit que si les versions ont été LUES
  const darf = darfLohnEinstellungen(drole) && gelesen;
  const [nurGeaendert, setNurGeaendert] = useState(false);
  const [suche, setSuche] = useState("");
  const [offen, setOffen] = useState(null);   // { id, modus: "aendern" | "verlauf" }
  const [form, setForm] = useState({ wert: "", gueltigAb: "", grund: "", bestaetigt: false });
  const [vorschau, setVorschau] = useState(null);   // { fuer: JSON der Eingabe, ergebnis }
  const [laeuft, setLaeuft] = useState(false);

  const zeilen = LOHN_EINSTELLUNGEN.filter((e) => {
    const q = suche.trim().toLowerCase();
    if (q && !`${e.nr} ${e.label} ${e.inventar} ${e.erklaerung || ""}`.toLowerCase().includes(q)) return false;
    if (nurGeaendert) return e.art === "einstellung" && !!versionAm(versionen, e.schluessel, monat);
    return true;
  });
  const abweichend = LOHN_EINSTELLUNGEN.filter((e) => e.art === "einstellung" && versionAm(versionen, e.schluessel, monat)).length;
  const naechste = versionen.filter((v) => v.gueltigAb > monat).map((v) => v.gueltigAb).sort()[0] || null;

  const eingabeSchluessel = (e) => JSON.stringify([e.schluessel, form.wert, form.gueltigAb]);
  const oeffnen = (e, modus) => { setOffen(offen && offen.id === e.id && offen.modus === modus ? null : { id: e.id, modus }); setForm({ wert: "", gueltigAb: ersterOffen ? monat : "", grund: "", bestaetigt: false }); setVorschau(null); };   // A5 (23.12, COORD4) : le mois en cours est proposé ; reculer jusqu'au premier mois ouvert reste un choix

  const vorschauRechnen = (e) => {
    const p = versionPruefen({ schluessel: e.schluessel, wert: form.wert, gueltigAb: form.gueltigAb, grund: form.grund || "—", bestaetigt: true /* Z4 26.12 : la Vorschau se calcule avant la case ; enregistrer demande toujours la case */ }, { versionen, abschluesse, ersterOffen });
    if (p.fehler) { setVorschau({ fuer: eingabeSchluessel(e), fehler: p.fehler }); return; }
    const kandidat = { ...p.version, id: "vorschau", ts: "￿" };
    const args = (lohnEinstellungen) => lohnMonatArgumente({ einsaetze, sd: { ...(sd || {}), lohnEinstellungen }, konfig, ist, monat: form.gueltigAb, statusMap });
    const ergebnis = vorschauVergleich(berechneLohnMonat(args(versionen)), berechneLohnMonat(args([...versionen, kandidat])));
    setVorschau({ fuer: eingabeSchluessel(e), ergebnis });
  };

  const speichern = async (e) => {
    setLaeuft(true);
    try {
      await lohnEinstellungenRepository.setzen({ schluessel: e.schluessel, wert: form.wert, gueltigAb: form.gueltigAb, grund: form.grund, bestaetigt: !!form.bestaetigt, drole, ersterOffen });
      await queryClient.invalidateQueries({ queryKey: Q_VERSIONEN.queryKey });
      if (toast) toast(tt("Gespeichert"));
      setOffen(null); setVorschau(null);
    } catch (err) { if (toast) toast(String((err && err.message) || err)); }
    finally { setLaeuft(false); }
  };

  return (
    <section className="sec" data-anker="lohn.einstellungen" data-testid="lohn-einstellungen">
      <div className="sec-h"><div className="sec-t">{tt("Lohn-Einstellungen")}</div></div>
      <div className="sec-b">
        <LeseFehlerHinweis quelle={LOHN_EINSTELLUNGEN_KEY} fehler={versionenQ.isError} className="hint rot" />
        <p className="hint" data-testid="lohn-einstellungen-status">
          {LOHN_EINSTELLUNGEN.length} {tt("Einstellungen")} · {tt("davon")} {gelesen ? abweichend : "?"} {tt("abweichend vom Standard")} · {tt("Bezugsmonat")} {monatDe(monat)}{naechste ? ` · ${tt("nächste Änderung ab")} ${monatDe(naechste)}` : ""}
        </p>
        <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input className="inp w-text" type="search" value={suche} onChange={(ev) => setSuche(ev.target.value)} placeholder={tt("Suchen")} aria-label={tt("Suchen")} />
          <label className="hint"><input type="checkbox" checked={nurGeaendert} onChange={(ev) => setNurGeaendert(ev.target.checked)} /> {tt("nur geänderte")}</label>
        </div>
        <div className="table-scroll">
          <table className="tbl">
            <thead><tr><th>{tt("Nr.")}</th><th>{tt("Einstellung")}</th><th>{tt("Wert")}</th><th>{tt("Quelle")}</th><th className="no-print" /></tr></thead>
            <tbody>
              {zeilen.map((e) => {
                const q = quelleVon(e, versionen, monat);
                const istOffen = offen && offen.id === e.id;
                const aenderbar = e.art === "einstellung" && e.angebunden && darf;
                return [
                  <tr key={e.id} data-einstellung={e.id}>
                    <td className="tnum">{e.nr}</td>
                    <td>{tt(e.label)}{e.hinweis ? <div className="hint">{tt(e.hinweis)}</div> : null}{e.garde ? <div className="hint">⚠ {tt(e.garde)}</div> : null}{e.erklaerung ? <div className="hint" data-testid="einstellung-erklaerung">{tt(e.erklaerung)}</div> : null}{e.entscheidung ? <div className="hint" data-testid="entscheidung">{tt(ENTSCHEIDUNG[e.entscheidung])}</div> : null}</td>
                    <td>{q.v ? wertDe(e, q.v.wert) : e.art === "einstellung" && !gelesen ? "…" : e.standard}</td>
                    <td><span className={q.klasse}>{e.art === "einstellung" && !gelesen ? tt(gefallen ? "nicht gelesen" : "wird gelesen …") : q.text}</span></td>
                    <td className="no-print" style={{ whiteSpace: "nowrap" }}>
                      {e.art === "editor" && onSeg ? <button type="button" className="btn-ghost sm" onClick={() => onSeg(e.editor.seg)}>{tt(e.editor.text)} →</button> : null}
                      {e.art === "einstellung" && !e.angebunden ? <span className="hint">{tt("Anbindung folgt")}</span> : null}
                      {aenderbar ? <button type="button" className="btn sm" onClick={() => oeffnen(e, "aendern")}>{tt("Ändern")}</button> : null}
                      {e.art === "einstellung" ? <> <button type="button" className="btn-ghost sm" onClick={() => oeffnen(e, "verlauf")}>{tt("Verlauf")}</button></> : null}
                    </td>
                  </tr>,
                  istOffen && offen.modus === "verlauf" ? (
                    <tr key={`${e.id}-v`}><td /><td colSpan={4}>
                      <ul className="hint" data-testid="lohn-einstellungen-verlauf">
                        {verlaufVon(versionen, e.schluessel).map((v) => <li key={v.id}>{tt("ab")} {monatDe(v.gueltigAb)} · {wertDe(e, v.wert)} · {v.grund} · {v.rolle || "—"} · {String(v.ts).slice(0, 16).replace("T", " ")}</li>)}
                        <li>{tt("Code-Standard")}: {e.standard}</li>
                      </ul>
                    </td></tr>
                  ) : null,
                  istOffen && offen.modus === "aendern" && aenderbar ? (
                    <tr key={`${e.id}-a`}><td /><td colSpan={4}>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                        {e.typ === "liste"
                          ? <JosanWahl className="inp" value={form.wert} onChange={(ev) => setForm({ ...form, wert: ev.target.value })} aria-label={tt("Neuer Wert")}><option value="">—</option>{(e.optionen || []).map((o) => <option key={o} value={o}>{o}</option>)}</JosanWahl>
                          : e.typ === "datum"
                          ? <DatumFeld className="inp" value={form.wert} onChange={(ev) => setForm({ ...form, wert: ev.target.value })} aria-label={tt("Neuer Wert")} />
                          : e.typ === "schalter"
                          ? <JosanWahl className="inp" value={form.wert} onChange={(ev) => setForm({ ...form, wert: ev.target.value })} aria-label={tt("Neuer Wert")}><option value="">—</option><option value="an">{tt("an")}</option><option value="aus">{tt("aus")}</option></JosanWahl>
                          : <input className="inp w-menge" inputMode="decimal" value={form.wert} onChange={(ev) => setForm({ ...form, wert: ev.target.value })} aria-label={tt("Neuer Wert")} />}
                        <input className="inp" type="month" min={ersterOffen || undefined} value={form.gueltigAb} onChange={(ev) => setForm({ ...form, gueltigAb: ev.target.value })} aria-label={tt("Gültig ab")} />
                        <input className="inp w-text" value={form.grund} onChange={(ev) => setForm({ ...form, grund: ev.target.value })} placeholder={tt("Grund (Pflicht)")} aria-label={tt("Grund")} />
                        <button type="button" className="btn-ghost sm" onClick={() => vorschauRechnen(e)}>{tt("Vorschau")}</button>
                        {e.bestaetigen ? <label className="hint"><input type="checkbox" checked={form.bestaetigt} onChange={(ev) => setForm({ ...form, bestaetigt: ev.target.checked })} data-testid="lohn-einstellungen-bestaetigen" /> {tt("Ich habe die Änderung gelesen und will sie")}</label> : null}
                        <button type="button" className="btn sm" disabled={laeuft || !vorschau || vorschau.fuer !== eingabeSchluessel(e) || !vorschau.ergebnis || !form.grund.trim() || (e.bestaetigen && !form.bestaetigt)} title={laeuft ? tt("Wird gespeichert …") : (!vorschau || vorschau.fuer !== eingabeSchluessel(e) || !vorschau.ergebnis) ? tt("Zuerst die Vorschau rechnen") : !form.grund.trim() ? tt("Grund (Pflicht)") : (e.bestaetigen && !form.bestaetigt) ? tt("Zuerst die Änderung bestätigen") : ""} onClick={() => speichern(e)}>{tt("Speichern")}</button>
                      </div>
                      {e.warnung ? <p className="hint">⚠ {tt(e.warnung)}</p> : null}
                      {vorschau && vorschau.fehler ? <p className="hint rot">{vorschau.fehler.map(tt).join(" · ")}</p> : null}
                      {vorschau && vorschau.ergebnis ? (
                        <div className="hint" data-testid="lohn-einstellungen-vorschau">
                          {tt("Vorschau")} {monatDe(form.gueltigAb)}: {vorschau.ergebnis.betroffen} {tt("Mitarbeiter betroffen")} · Σ {euroDe(vorschau.ergebnis.summeDelta)}
                          {vorschau.ergebnis.jeLohnart.length ? <> · {vorschau.ergebnis.jeLohnart.map((l) => `${l.lohnart}: ${euroDe(l.delta)}`).join(" · ")}</> : null}
                        </div>
                      ) : null}
                    </td></tr>
                  ) : null,
                ];
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
