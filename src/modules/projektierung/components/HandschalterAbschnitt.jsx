// ============================================================
//  PROJEKTIERUNG · LA SECTION « HANDSCHALTER (HFE) » DU DOSSIER
//
//  Montre POURQUOI le module conclut « Handschalter » (la case du Vordruck,
//  la voie), puis par voie et par sens : v, Annäherungsstrecke, km du Beginn
//  der AS, poste, liaison vers la Zentrale ; enfin les Hinweise.
//  L'écran ne calcule rien : handschalter.js. Les saisies (liaison, Aufbauort
//  der Zentrale, sens) vont dans UN champ : optionen.handschalter.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { kmLesen } from "../lageplan.js";
import { handschalterPlan } from "../handschalter.js";
import { HANDSCHALTER_TEXT } from "../hinweisTextHandschalter.js";

const km3 = (x) => (typeof x === "number" ? x.toFixed(3).replace(".", ",") : "—");
const STAND_WORT = { angekreuzt: "im Vordruck angekreuzt", gewaehlt: "im Dossier gewählt", widerspruch: "widersprüchlich", nein: "kein Handschalter" };
const STAND_CHIP = { angekreuzt: "kf-chip gruen", gewaehlt: "kf-chip gruen", widerspruch: "kf-chip orange", nein: "kf-chip grau" };
const VERBINDUNG_WORT = { kabel: "Kabel", funk: "Funk" };
const RICHTUNG_WORT = { A: "Richtung A (steigende Kilometer)", B: "Richtung B (fallende Kilometer)" };
const satz = (h) => { const t = HANDSCHALTER_TEXT[h.code]; return typeof t === "function" ? t(h) : t ? tt(t) : tt("Hinweis ohne Beschreibung"); };

export function HandschalterAbschnitt({ plan, modell, optionen, setzen, haus, nurLesen }) {
  const eingaben = useMemo(() => ((optionen || {}).handschalter && typeof optionen.handschalter === "object" ? optionen.handschalter : {}), [optionen]);
  const hs = useMemo(() => handschalterPlan(modell || null, plan || null, eingaben, { haus }), [modell, plan, eingaben, haus]);
  const fest = Boolean(nurLesen) || typeof setzen !== "function";
  const schreiben = (teil) => { if (!fest) setzen("handschalter", { ...eingaben, ...teil }); };
  const zentraleSetzen = (blatt, text) => {
    const km = text.trim() === "" ? null : kmLesen(text);
    if (text.trim() !== "" && km == null) return;
    const neu = { ...(eingaben.zentraleKm || {}) };
    if (km == null) delete neu[blatt]; else neu[blatt] = km;
    schreiben({ zentraleKm: neu });
  };

  return (
    <section className="sec" data-anker="projektierung-handschalter">
      <div className="sec-h"><span className="sec-n">🔘</span><span className="sec-t">{tt("HANDSCHALTER (HFE)")}</span></div>
      <div className="sec-b">
        <div className="kpis">
          <div className="kpi"><div className="kv tnum">{hs.anzahlHandschalter}</div><div className="kl">{tt("Handschalter")}</div></div>
          <div className="kpi"><div className="kv">{hs.erkennung.erkannt ? tt("Ja") : tt("Nein")}</div><div className="kl">{tt("Einschaltung durch Posten mit Handschalter")}</div></div>
        </div>

        <div className="table-scroll"><table className="tbl" data-anker="projektierung-handschalter-erkennung"><thead><tr>
          <th>{tt("Gleis")}</th><th>{tt("Erkennung")}</th><th>{tt("Feld des Vordrucks")}</th><th>{tt("Quelle")}</th></tr></thead>
          <tbody>{hs.erkennung.gleise.map((g) => (
            <tr key={g.gleis}><td className="b">{g.kurz}<div className="fns">{g.name}</div></td>
              <td><span className={STAND_CHIP[g.stand]}>{tt(STAND_WORT[g.stand])}</span></td>
              <td>{g.feld ? `${g.feld.abschnitt} Nr. ${g.feld.nr} · ${g.feld.wortlaut}` : g.angekreuzt.length ? `${tt("angekreuzt")}: ${g.angekreuzt.join(", ")}` : "—"}</td>
              <td className="fns">{g.quelle || "—"}</td></tr>))}
          </tbody></table></div>

        {hs.zeilen.length > 0 && <div className="table-scroll"><table className="tbl" data-anker="projektierung-handschalter-tabelle"><thead><tr>
          <th>{tt("Gleis")}</th><th>{tt("Richtung")}</th><th className="r">{tt("v [km/h]")}</th><th className="r">{tt("Annäherungsstrecke [m]")}</th>
          <th className="r">{tt("Grenze Warnbereich km")}</th><th className="r">{tt("Einschaltpunkt km")}</th><th>{tt("Posten")}</th><th>{tt("Verbindung zur Zentrale")}</th></tr></thead>
          <tbody>{hs.zeilen.map((z) => (
            <tr key={z.id} data-anker={`projektierung-handschalter-zeile-${z.id}`}><td className="b">{z.kurz}</td>
              <td>{tt(RICHTUNG_WORT[z.richtung])}<div className="fns">{z.seite === "links" ? tt("links im Plan") : tt("rechts im Plan")}{z.vonNach ? ` · ${z.vonNach}` : ""}</div></td>
              <td className="r tnum">{z.vKmh ?? "—"}</td><td className="r tnum b">{z.annaeherungsstreckeM}</td>
              <td className="r tnum">{km3(z.grenzeKm)}</td><td className="r tnum b">{km3(z.einschaltKm)}</td>
              <td>{tt("Sicherungsposten mit Handschalter")} ({z.posten.kuerzel})
                {z.ausserhalbPlan && <>{" "}<span className="kf-chip orange">{tt("außerhalb des Lageplans")}</span></>}
                {z.andereBetriebsstelle && <>{" "}<span className="kf-chip orange">{tt("andere Betriebsstelle")}</span></>}
                <div className="fns">{tt("Sicht auf die Fahrt am Einschaltpunkt erforderlich")}</div></td>
              <td>{z.verbindung.art ? tt(VERBINDUNG_WORT[z.verbindung.art]) : "—"}{" · "}<span className="tnum">{`${z.verbindung.laengeM} m`}</span>
                <div className="fns">{tt("Zentrale km")} {km3(z.verbindung.zentraleKm)}{z.verbindung.zentraleAngenommen ? ` (${tt("angenommen")})` : ""}</div></td></tr>))}
          </tbody></table></div>}

        {hs.blaetter.length > 0 && !fest && <div className="fgrid no-print" data-anker="projektierung-handschalter-eingaben">
          <div><div className="fns">{tt("Verbindung Handschalter – Zentrale")}</div>
            <div className="seg">{Object.keys(VERBINDUNG_WORT).map((v) => (
              <button key={v} className={eingaben.verbindung === v ? "on" : ""} data-anker={`projektierung-handschalter-verbindung-${v}`} onClick={() => schreiben({ verbindung: v })}>{tt(VERBINDUNG_WORT[v])}</button>))}</div></div>
          {hs.blaetter.map((b) => (
            <label key={b.blatt}>{tt("Aufbauort der Zentrale (km)")}{hs.blaetter.length > 1 ? ` · ${tt("Blatt")} ${b.blatt + 1}` : ""}
              <input className="inp num" inputMode="decimal" key={`${b.blatt}|${b.zentraleKm}|${b.zentraleAngenommen}`} data-anker={`projektierung-handschalter-zentrale-${b.blatt}`}
                defaultValue={b.zentraleAngenommen ? "" : km3(b.zentraleKm)} placeholder={km3(b.zentraleKm)} onBlur={(ev) => zentraleSetzen(b.blatt, ev.target.value)} /></label>))}
          {hs.blaetter.map((b) => (
            <label key={`r${b.blatt}`}>{tt("Fahrtrichtung")}{hs.blaetter.length > 1 ? ` · ${tt("Blatt")} ${b.blatt + 1}` : ""}
              <select className="inp" data-anker={`projektierung-handschalter-richtung-${b.blatt}`} value={(eingaben.richtungen || {})[b.blatt] || ""}
                onChange={(ev) => { const neu = { ...(eingaben.richtungen || {}) }; if (ev.target.value) neu[b.blatt] = ev.target.value; else delete neu[b.blatt]; schreiben({ richtungen: neu }); }}>
                <option value="">—</option><option value="beide">{tt("beide Richtungen")}</option>
                <option value="A">{tt(RICHTUNG_WORT.A)}</option><option value="B">{tt(RICHTUNG_WORT.B)}</option></select></label>))}
        </div>}

        {hs.hinweise.map((h, i) => (
          <div key={`${h.code}-${i}`} className="hint" data-anker={`projektierung-handschalter-hinweis-${h.code}`}>
            <span className="kf-chip grau">{tt("Hinweis")}</span>{" "}{satz(h)}</div>))}
      </div>
    </section>
  );
}

export default HandschalterAbschnitt;
