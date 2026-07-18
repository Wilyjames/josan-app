// ============================================================
//  SonstigeAntraegeBereich — traitement Dispo des Tausch/Vorschuss (P5).
//    Routage : Tausch → Einsatzleiter ; Vorschuss → Lohn/GF (master/
//    teamleiter voient tout). genehmigen/ablehnen + Dokumentation.
//    + Protocole des Check-ins (Pünktlichkeit → Note objective).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { dateLabel } from "../../../lib/dates.js";
import { euro } from "../../../lib/format.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { useSonstigeAntraege } from "../hooks.js";
import {
  typInfo, statusInfo, zustaendigFuer, antraegeFuer, puenktlichkeitInfo,
} from "../logic.js";

const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");
const maName = (mitarbeiter, id, fb) => (mitarbeiter.find((m) => m.id === id) || {}).name || fb || id || "—";
const rolleLabel = (r) => tt(DROLE_LABEL[r] || r);

function AntragKarte({ a, sa, drole, toast, mitarbeiter }) {
  const [notiz, setNotiz] = useState("");
  const ti = typInfo(a.typ), st = statusInfo(a.status);
  const wrap = async (status) => {
    try { await sa.antragBearbeiten({ id: a.id, status, notiz, bearbeitetVon: drole }); toast && toast("✓ " + tt("Antrag bearbeitet")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (
    <div className={"kf-item " + st.farbe}>
      <div className="kf-item-h">
        <b className="kf-item-t">{ti.ic} {tt(ti.label)} — {maName(mitarbeiter, a.mitarbeiterId, a.name)}</b>
        <span className="grow" />
        {a.typ === "vorschuss" && a.betrag != null && <span className="kf-chip grau">{euro(a.betrag)}</span>}
        <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span>
      </div>
      <div className="kf-item-z">
        <span>➜ {tt("zuständig")}: {zustaendigFuer(a.typ).map(rolleLabel).join(" / ")}</span>
        {a.zielMitarbeiterId && <span>🔄 {tt("mit")}: {maName(mitarbeiter, a.zielMitarbeiterId)}</span>}
        <span>📅 {tagLbl(a.createdAt)}</span>
      </div>
      {a.grund && <div className="kf-item-g">{a.grund}</div>}
      {a.bearbeitungNotiz && <div className="kf-item-g">📝 {a.bearbeitungNotiz}{a.bearbeitetVon ? " — " + rolleLabel(a.bearbeitetVon) : ""}</div>}
      {a.status === "beantragt" &&
        <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap" }}>
          <input className="inp" style={{ flex: 1, minWidth: 160 }} placeholder={tt("Notiz (Dokumentation) …")}
            value={notiz} onChange={(e) => setNotiz(e.target.value)} />
          <button className="btn-ghost sm" onClick={() => wrap("genehmigt")}>✓ {tt("Genehmigen")}</button>
          <button className="btn-ghost sm" onClick={() => wrap("abgelehnt")}>✕ {tt("Ablehnen")}</button>
        </div>}
    </div>
  );
}

export default function SonstigeAntraegeBereich({ drole = "einsatzleiter", toast, mitarbeiter = [] }) {
  const sa = useSonstigeAntraege();
  const meine = useMemo(() => antraegeFuer(sa.antraege, drole), [sa.antraege, drole]);
  const offen = meine.filter((a) => a.status === "beantragt");
  const erledigt = meine.filter((a) => a.status !== "beantragt");
  const checkins = useMemo(() => [...(sa.checkins || [])].sort((a, b) => String(b.am).localeCompare(String(a.am))), [sa.checkins]);
  if (sa.laedt) return <div className="hint">{tt("Wird geladen …")}</div>;

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🔄</span>
          <span className="sec-t">{tt("TAUSCH & VORSCHUSS")} ({offen.length} {tt("offen")})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Schicht-Tausch bearbeitet die Einsatzleitung, Vorschuss die Lohnbuchhaltung/Geschäftsführung.")}</div>
          {!offen.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Keine offenen Anträge.")}</div>}
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {offen.map((a) => <AntragKarte key={a.id} a={a} sa={sa} drole={drole} toast={toast} mitarbeiter={mitarbeiter} />)}
          </div>
        </div>
      </section>

      {erledigt.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">✓</span>
            <span className="sec-t">{tt("BEARBEITET")} ({erledigt.length})</span></div>
          <div className="sec-b"><div className="kf-liste">
            {erledigt.map((a) => <AntragKarte key={a.id} a={a} sa={sa} drole={drole} toast={toast} mitarbeiter={mitarbeiter} />)}
          </div></div>
        </section>}

      <section className="sec">
        <div className="sec-h"><span className="sec-n">🟢</span>
          <span className="sec-t">{tt("CHECK-IN-PROTOKOLL")} ({checkins.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("„Ich bin vor Ort“ der Mitarbeiter — die Pünktlichkeit fließt in die objektive Note ein.")}</div>
          {!checkins.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Noch keine Check-ins.")}</div>}
          <div className="kf-liste" style={{ marginTop: 8 }}>
            {checkins.map((c) => {
              const pi = puenktlichkeitInfo(c.stufe);
              return (
                <div key={c.id} className={"kf-item " + pi.farbe}>
                  <div className="kf-item-h"><b className="kf-item-t">{pi.ic} {maName(mitarbeiter, c.mitarbeiterId)}</b>
                    <span className="grow" /><span className="kf-chip grau">{c.baustelle || "—"}</span>
                    <span className={"kf-chip " + pi.farbe}>{tt(pi.label)}{c.minuten > 0 ? ` +${c.minuten}′` : ""}</span></div>
                  <div className="kf-item-z"><span>🕒 {tagLbl(c.am)}</span></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
