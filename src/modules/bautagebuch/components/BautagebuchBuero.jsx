// ============================================================
//  T48 · L'ÉCRAN DU BUREAU — « Bautagebuch-Einträge » dans Dokumentation › Einsatzleitung.
//  La liste par Baustelle et par jour de la période choisie ; chaque élément (Wetter, Leistung,
//  Personal, chaque Behinderung, chaque Mangel, chaque Foto) porte sa case
//  « an Auftraggeber freigeben » (décision ② : le bureau choisit ce qui part chez le client).
//  Le PDF « Für den Auftraggeber » n'inclut QUE les éléments cochés (buecher/einsatzleitung.js).
//  AUS (read_from["doku:bautagebuch"] absent) : rien n'est rendu.
//  Le serveur rejuge : sans baustellen.write, la liste et la case sont refusées (42501).
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { bautagebuchRepository } from "../repository.js";
import { BAUTAGEBUCH_SCHALTER, elemente, tagDe, nachBaustelle } from "../logic.js";

export default function BautagebuchBuero({ spanne, an = null, nurLesen = false }) {
  const ein = an == null ? schalterAn(BAUTAGEBUCH_SCHALTER) : !!an;
  const [stand, setStand] = useState({ k: "", liste: null, fehler: "" });
  const [fehlerGeste, setFehler] = useState("");
  const [busy, setBusy] = useState("");
  const von = spanne && spanne.von, bis = spanne && spanne.bis;

  const tabRunde = useTabellenRunde(/^bautagebuch_eintraege$/); useEffect(() => {
    if (!ein || !von || !bis) return undefined;
    let lebt = true;
    const k = `${von}|${bis}`;
    bautagebuchRepository.liste(String(von).slice(0, 10), String(bis).slice(0, 10))
      .then((l) => { if (lebt) setStand({ k, liste: l, fehler: "" }); })
      .catch((e) => { if (lebt) setStand({ k, liste: [], fehler: klartextBreit((e && e.message) || tt("Bautagebuch nicht lesbar")), verboten: !!(e && e.code === "42501") }); });   // audit modA 08.12 : sans baustellen.write la porte refuse (42501) — l'écran se tait, comme eintraegeFuerDoku et le Verbandbuch, au lieu d'un « Keine Berechtigung » rouge
    return () => { lebt = false; };
  }, [ein, von, bis, tabRunde]);
  const aktuell = stand.k === `${von}|${bis}`;
  const liste = aktuell ? stand.liste : null;
  const fehler = fehlerGeste || (aktuell ? stand.fehler : "");
  const setListe = (fn) => setStand((st) => ({ ...st, liste: fn(st.liste) }));

  if (!ein || (aktuell && stand.verboten)) return null;
  const umschalten = async (e, k, frei) => {
    setBusy(e.id + k); setFehler("");
    try {
      const neu = await bautagebuchRepository.freigeben(e.id, k, frei);
      setListe((l) => (l || []).map((x) => (x.id === e.id ? neu : x)));
    } catch (err) { setFehler(klartextBreit((err && err.message) || tt("Nicht gespeichert"))); }
    finally { setBusy(""); }
  };
  const gruppen = nachBaustelle(liste);
  return (
    <details className="dok-regeln no-print" open>
      <summary>📓 {tt("Bautagebuch-Einträge der Baustellen")} <span className="fns">{liste ? `${liste.length}` : tt("…")}</span></summary>
      {fehler && <div className="hint" role="alert">{fehler}</div>}
      {liste && !liste.length && !fehler && <div className="hint">{tt("Im Zeitraum hat noch kein Sakra ein Bautagebuch geschrieben.")}</div>}
      {gruppen.map((g) => (
        <div key={g.baustelle} className="kf-item" data-baustelle={g.baustelle}>
          <b className="kf-item-t">{g.baustelle}</b>
          {g.tage.map((e) => (
            <div key={e.id} data-tag={e.tag}>
              <div className="fns">{tagDe(e.tag)} · {tt("von")} {e.verfasser_name || "—"}{e.korrekturen && e.korrekturen.length ? ` · ${e.korrekturen.length} ${tt("Änderungen")}` : ""}</div>
              <table className="tbl"><tbody>
                {elemente(e).map((el) => {
                  const frei = Array.isArray(e.freigaben) && e.freigaben.includes(el.k);
                  return (
                    <tr key={el.k}>
                      <td data-lbl={tt("Art")}>{tt(el.art)}</td>
                      <td data-lbl={tt("Inhalt")}>{el.text}</td>
                      <td data-lbl={tt("an Auftraggeber freigeben")}>
                        <label><input type="checkbox" data-freigabe={el.k} checked={frei} disabled={nurLesen || busy === e.id + el.k}
                          onChange={(ev) => umschalten(e, el.k, ev.target.checked)} /> {tt("an Auftraggeber freigeben")}</label>
                      </td>
                    </tr>);
                })}
              </tbody></table>
            </div>))}
        </div>))}
    </details>
  );
}
