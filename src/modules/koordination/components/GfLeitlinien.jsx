// ============================================================
//  GfLeitlinien — gf38 L5 (13.11.2026, M3.gf38). « Steuerung & Leitlinien ».
//  La vision (Leitlinien), les Schwerpunkte (Abteilungen mises en tête) et
//  les Ampel-Schwellen, modifiables par la GF ; chaque changement entre au
//  Verlauf de la clé. Monté dans GfKontrolle, donc seulement si
//  read_from["gf:profil_v2"] = "an". Écriture : domaine `leitlinien`
//  (master + chefin), jugé par la porte ET par le serveur.
// ============================================================
import { useState } from "react";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { darfSchreiben, DROLE_LABEL } from "../../../lib/roles.js";
import { verlaufAkteur, akteurPerson } from "../../../lib/verlauf.js";

const neueId = () => "ll-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const PRIO = { 1: "hoch", 2: "mittel", 3: "niedrig" };

export default function GfLeitlinien({ stand, abteilungen = [], speichern, toast = () => {} }) {
  const a = verlaufAkteur();
  const drole = a && a.drole ? String(a.drole) : "";
  const darf = !drole || darfSchreiben("leitlinien", drole);
  const [entwurf, setEntwurf] = useState(null);
  const s = entwurf || stand || { leitlinien: [], schwerpunkte: [], schwellen: {}, verlauf: [] };
  const setze = (teil) => setEntwurf({ ...s, ...teil });
  const sichern = async () => {
    const r = await speichern({ leitlinien: s.leitlinien, schwerpunkte: s.schwerpunkte, schwellen: s.schwellen },
      { wer: akteurPerson(a) || DROLE_LABEL[drole] || "" });
    if (r && r.ok) { setEntwurf(null); toast(tt(r.unveraendert ? "Keine Änderung." : "Gespeichert (im Verlauf protokolliert).")); }
    else toast((r && r.grund) || tt("Nicht gespeichert."), "err");
  };
  return (
    <section className="sec" data-anker="gf38.leitlinien">
      <div className="sec-h"><span className="sec-n">{secIkone("🧭")}</span>
        <span className="sec-t">{tt("STEUERUNG & LEITLINIEN")}</span></div>
      <div className="sec-b">
        {stand == null && <div className="hint">{tt("nicht gemessen")}</div>}
        <b>{tt("Unternehmensleitlinien")}</b>
        {s.leitlinien.length === 0 && <div className="empty">{tt("Noch keine Leitlinie.")}</div>}
        {s.leitlinien.map((l, i) => (
          <div key={l.id} className="kf-item" data-leitlinie={l.id}>
            {darf ? <>
              <input className="inp" aria-label={tt("Titel")} value={l.titel} onChange={(e) => setze({ leitlinien: s.leitlinien.map((x, j) => (j === i ? { ...x, titel: e.target.value } : x)) })} />
              <textarea className="inp" aria-label={tt("Text")} value={l.text} onChange={(e) => setze({ leitlinien: s.leitlinien.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })} />
              <JosanWahl className="inp" aria-label={tt("Priorität")} value={l.prioritaet} onChange={(e) => setze({ leitlinien: s.leitlinien.map((x, j) => (j === i ? { ...x, prioritaet: +e.target.value } : x)) })}>
                {[1, 2, 3].map((p) => <option key={p} value={p}>{tt(PRIO[p])}</option>)}</JosanWahl>
              <button type="button" className="btn ghost" onClick={() => setze({ leitlinien: s.leitlinien.filter((_, j) => j !== i) })}>{tt("Entfernen")}</button>
            </> : <><b>{l.titel}</b><span className="hint"> · {tt(PRIO[l.prioritaet])}</span><div>{l.text}</div></>}
          </div>))}
        {darf && <button type="button" className="btn ghost" onClick={() => setze({ leitlinien: [...s.leitlinien, { id: neueId(), titel: tt("Neue Leitlinie"), text: "", prioritaet: 2 }] })}>{tt("Leitlinie hinzufügen")}</button>}

        <div style={{ marginTop: 16 }}><b>{tt("Schwerpunkte je Abteilung")}</b> · <b>{tt("Ampel-Schwellen")}</b></div>
        <div className="gf-kacheln">
          {abteilungen.map((ab) => (
            <label key={ab.rolle} className="kf-item">
              <input type="checkbox" disabled={!darf} title={darf ? undefined : tt("Nur die Geschäftsführung kann das ändern")} checked={s.schwerpunkte.includes(ab.rolle)}
                onChange={(e) => setze({ schwerpunkte: e.target.checked ? [...s.schwerpunkte, ab.rolle] : s.schwerpunkte.filter((r) => r !== ab.rolle) })} />
              {" "}{ab.ic} {tt(ab.titel)}
              <span className="hint"> · {tt("rot ab")} </span>
              <input className="inp" type="number" min="0" style={{ width: 64 }} disabled={!darf} title={darf ? undefined : tt("Nur die Geschäftsführung kann das ändern")} aria-label={tt("Ampel-Schwelle")}
                value={s.schwellen[ab.rolle] || ""} onChange={(e) => {
                  const n = Math.floor(+e.target.value); const w = { ...s.schwellen };
                  if (Number.isFinite(n) && n > 0) w[ab.rolle] = n; else delete w[ab.rolle];
                  setze({ schwellen: w });
                }} />
              <span className="hint"> {tt("Alarmen")}</span>
            </label>))}
        </div>
        {darf && <button type="button" className="btn" disabled={!entwurf} title={!entwurf ? tt("Noch keine Änderung.") : ""} onClick={sichern}>{tt("Änderung speichern (wird im Verlauf protokolliert)")}</button>}

        <div style={{ marginTop: 16 }}><b>{tt("Verlauf")}</b></div>
        {(s.verlauf || []).length === 0 ? <div className="empty">{tt("Noch keine Änderung.")}</div>
          : <ul className="koo-liste">{s.verlauf.slice(0, 10).map((e, i) => (
            <li key={i} className="kf-item">• {String(e.zeit).slice(0, 16).replace("T", " ")} · {clean(e.wer) || "—"} · {e.was}</li>))}</ul>}
      </div>
    </section>
  );
}
