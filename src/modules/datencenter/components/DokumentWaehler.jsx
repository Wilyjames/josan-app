// ============================================================
//  SÉLECTEUR DE DOCUMENT — Wortlaut 24.07 (14b) « aller dans sa base de
//  donnée de toutes les LN et zuordner un de là-bas » et (21) « pour remplir
//  le baustelle box on doit pouvoir tout importer du datencenter ».
//
//  Un seul composant sert les deux cas : on l'ouvre soit filtré sur une
//  catégorie (les LN, pour la rattacher à une Baustellenbox), soit sur tout
//  le centre (pour garnir le Baustellen-Postfach). Il LIT le Datencenter —
//  il n'écrit rien : c'est l'appelant qui décide quoi faire du choix.
// ============================================================
import { useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt, activeLocale } from "../../../i18n.js";
import { useDatencenter } from "../hooks.js";
import { katMeta, KATEGORIEN } from "../logic.js";

const datumLabel = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "—"
    : d.toLocaleDateString(activeLocale(), { day: "2-digit", month: "2-digit", year: "2-digit" });
};

export default function DokumentWaehler({
  weeks, titel, kategorie = null, nurMitDatei = true, onWaehlen, onSchliessen,
}) {
  const dz = useDatencenter(weeks || []);
  const [kat, setKat] = useState(kategorie);
  const [q, setQ] = useState("");

  const liste = useMemo(() => {
    const s = q.trim().toLowerCase();
    return dz.alle
      .filter((d) => (!kat || d.kategorie === kat))
      .filter((d) => (!nurMitDatei || d.dateiId))
      .filter((d) => !s || [d.name, d.bezug, d.wer].some((v) => String(v || "").toLowerCase().includes(s)))
      .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));
  }, [dz.alle, kat, q, nurMitDatei]);

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onSchliessen && onSchliessen()}>
      <div className="modal mittel">
        <div className="modal-h">
          <span className="antrag-ic blau">🗄</span>
          <b>{titel || tt("Aus dem Datencenter wählen")}</b>
          <button className="m-x" onClick={() => onSchliessen && onSchliessen()}>{tt("×")}</button>
        </div>
        <div style={{ padding: "12px 18px 18px" }}>
          <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 6 }}>
            {/* 04.09.2026, audit des champs (R7) — même champ que
                DatencenterView.jsx, donc même classe : `.inp.search`. Deux
                fichiers voisins portaient deux largeurs différentes (260/240)
                pour une recherche identique. */}
            <input className="inp search" value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tt("Suchen: Name, Zuordnung, Person …")} />
            {/* Le filtre reste disponible même quand une catégorie est imposée :
                on peut élargir si le document cherché a été re-classé. */}
            <JosanWahl className="inp w-kurz" value={kat || ""}
              onChange={(e) => setKat(e.target.value || null)}>
              <option value="">{tt("Alle Kategorien")}</option>
              {KATEGORIEN.map((k) => <option key={k.id} value={k.id}>{k.ic} {tt(k.label)}</option>)}
            </JosanWahl>
          </div>

          {/* 05.09.2026, premium — une liste de forme connue charge en
              squelette ; le mot part au lecteur d'écran, même clef qu'avant.
              Et le vide s'ÉCRIT (cadre pointillé, icône, respiration) au lieu
              d'être un bandeau d'aide perdu au milieu de la boîte. */}
          {dz.laedt &&
            <div className="vw-skel" aria-busy="true" aria-label={tt("Wird geladen …")}>
              <div className="skel-karte">
                <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
              </div>
            </div>}
          {!dz.laedt && !liste.length &&
            <div className="empty vw-leer"><span className="empty-ic">🗄</span>
              {tt("Kein passendes Dokument im Datencenter.")}</div>}

          {!!liste.length &&
            <div className="table-scroll tbl-karten" style={{ marginTop: 10, maxHeight: "50vh" }}>
              <table className="tbl"><thead><tr>
                <th>{tt("Kategorie")}</th><th>{tt("Dokument")}</th><th>{tt("Zuordnung")}</th>
                <th>{tt("Datum")}</th><th />
              </tr></thead><tbody>
                {liste.map((d) => (
                  <tr key={d.id}>
                    <td data-l={tt("Kategorie")}><span className="wchip">{katMeta(d.kategorie).ic} {tt(katMeta(d.kategorie).label)}</span></td>
                    <td className="b" data-l={tt("Dokument")}>{d.name}</td>
                    <td data-l={tt("Zuordnung")}>{d.bezug || "—"}</td>
                    <td data-l={tt("Datum")}>{datumLabel(d.datum)}</td>
                    <td className="no-print" data-l={tt("Aktionen")}>
                      <div className="kf-lt-akt">
                        <button className="btn-mini green" onClick={() => onWaehlen && onWaehlen(d)}>
                          ✓ {tt("Übernehmen")}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody></table>
            </div>}
          <div className="hint" style={{ marginTop: 8 }}>
            {tt("Das Dokument wird nur VERKNÜPFT — es bleibt an seinem Ursprungsort und wird nicht kopiert.")}
          </div>
        </div>
      </div>
    </div>
  );
}
