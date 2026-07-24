// ============================================================
//  DATENCENTER — Wortlaut 24.07 (15) : « un Datencenter où TOUS les documents
//  sont retrouvables et classés AUTOMATIQUEMENT par catégorie ; on peut
//  nous-mêmes modifier le SORTIERUNG de ces documents ».
//
//  Le classement est automatique (déduit de l'origine du document) ; le TRI
//  et l'ORDRE DES CATÉGORIES sont réglables et persistés.
// ============================================================
import { useState } from "react";
import { tt, activeLocale } from "../../../i18n.js";
import { getFile, downloadDataUrl } from "../../../lib/files.js";
import { useDatencenter } from "../hooks.js";
import { KATEGORIEN, SORT_FELDER, katMeta, kategorieReihenfolge } from "../logic.js";

const datumLabel = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "—"
    : d.toLocaleDateString(activeLocale(), { day: "2-digit", month: "2-digit", year: "2-digit" });
};

export default function DatencenterView({ data, toast }) {
  const dz = useDatencenter((data && data.weeks) || []);
  const [ordnen, setOrdnen] = useState(false);
  const reihenfolge = kategorieReihenfolge(dz.einst.kategorien);

  const oeffnen = async (d) => {
    if (!d.dateiId) { toast && toast(tt("Zu diesem Eintrag ist keine Datei hinterlegt."), "warn"); return; }
    try {
      const f = await getFile(d.dateiId);
      if (!f || !f.data) { toast && toast(tt("Datei nicht gefunden."), "err"); return; }
      downloadDataUrl(f.name || d.name, f.data);
    } catch (e) { toast && toast(tt(e.message || "Öffnen fehlgeschlagen"), "err"); }
  };

  // Réordonner les catégories : monter/descendre (persisté).
  const verschieben = (id, delta) => {
    const i = reihenfolge.indexOf(id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= reihenfolge.length) return;
    const neu = [...reihenfolge];
    [neu[i], neu[j]] = [neu[j], neu[i]];
    dz.kategorienSetzen(neu);
  };

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🗄</span>
          <span className="sec-t">{tt("DATENCENTER")} ({dz.alle.length})</span>
          <span className="grow" />
          <button className="btn-ghost sm no-print" onClick={() => setOrdnen((v) => !v)}>
            ⇅ {tt("Kategorien ordnen")}</button>
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Alle Dokumente der App an einem Ort — automatisch nach Herkunft klassiert. Sortierung und Reihenfolge der Kategorien sind frei einstellbar und bleiben gespeichert.")}</div>

          {/* Recherche + tri */}
          <div className="kf-lt-akt no-print" style={{ marginTop: 10, flexWrap: "wrap", gap: 6 }}>
            <input className="inp" style={{ maxWidth: 260 }} value={dz.suche}
              onChange={(e) => dz.setSuche(e.target.value)}
              placeholder={tt("Suchen: Name, Zuordnung, Person …")} />
            <label className="fns">{tt("Sortieren nach")}{" "}
              <select className="inp" value={dz.einst.sortFeld}
                onChange={(e) => dz.sortSetzen(e.target.value, dz.einst.sortRichtung)}>
                {SORT_FELDER.map((f) => <option key={f.id} value={f.id}>{tt(f.label)}</option>)}
              </select></label>
            <button className="btn-ghost sm"
              onClick={() => dz.sortSetzen(dz.einst.sortFeld, dz.einst.sortRichtung === "asc" ? "desc" : "asc")}>
              {dz.einst.sortRichtung === "asc" ? "↑ " + tt("aufsteigend") : "↓ " + tt("absteigend")}</button>
          </div>

          {/* Réordonnancement des catégories */}
          {ordnen &&
            <div className="ln-panel" style={{ marginTop: 8 }}>
              <div className="ln-panel-t">⇅ {tt("Reihenfolge der Kategorien")}</div>
              {reihenfolge.map((id, i) => (
                <div key={id} className="fns" style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                  <span style={{ minWidth: 190 }}>{katMeta(id).ic} {tt(katMeta(id).label)}</span>
                  <button className="btn-ghost sm" disabled={i === 0} onClick={() => verschieben(id, -1)}>↑</button>
                  <button className="btn-ghost sm" disabled={i === reihenfolge.length - 1} onClick={() => verschieben(id, 1)}>↓</button>
                </div>
              ))}
              <div className="fns" style={{ marginTop: 6, opacity: .75 }}>
                {tt("Gilt für die Sortierung nach Kategorie.")}</div>
            </div>}

          {/* Filtres par catégorie (comptés) */}
          <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap", gap: 6 }}>
            <button className={"btn-ghost sm" + (dz.kategorie ? "" : " fp-typ-on")}
              onClick={() => dz.setKategorie(null)}>{tt("Alle")} ({dz.alle.length})</button>
            {reihenfolge.filter((id) => dz.zaehler[id]).map((id) => (
              <button key={id} className={"btn-ghost sm" + (dz.kategorie === id ? " fp-typ-on" : "")}
                onClick={() => dz.setKategorie(dz.kategorie === id ? null : id)}>
                {katMeta(id).ic} {tt(katMeta(id).label)} ({dz.zaehler[id]})</button>
            ))}
          </div>

          {dz.laedt && <div className="hint">{tt("Wird geladen …")}</div>}
          {!dz.laedt && !dz.sichtbar.length &&
            <div className="hint" style={{ marginTop: 10 }}>
              {dz.alle.length ? tt("Kein Dokument passt zur Suche.") : tt("Noch keine Dokumente vorhanden.")}</div>}

          {!!dz.sichtbar.length &&
            <div className="table-scroll" style={{ marginTop: 10 }}>
              <table className="tbl"><thead><tr>
                <th>{tt("Kategorie")}</th><th>{tt("Dokument")}</th><th>{tt("Zuordnung")}</th>
                <th>{tt("Datum")}</th><th>{tt("Von")}</th><th />
              </tr></thead><tbody>
                {dz.sichtbar.map((d) => (
                  <tr key={d.id}>
                    <td><span className="wchip">{katMeta(d.kategorie).ic} {tt(katMeta(d.kategorie).label)}</span></td>
                    <td className="b">{d.name}</td>
                    <td>{d.bezug || "—"}</td>
                    <td>{datumLabel(d.datum)}</td>
                    <td>{d.wer || "—"}</td>
                    <td className="no-print">
                      {d.dateiId
                        ? <button className="linkbtn" onClick={() => oeffnen(d)}>📎 {tt("Öffnen")}</button>
                        : <span className="fns">{tt("ohne Datei")}</span>}
                    </td>
                  </tr>
                ))}
              </tbody></table>
            </div>}
        </div>
      </section>
    </div>
  );
}

export { KATEGORIEN };
