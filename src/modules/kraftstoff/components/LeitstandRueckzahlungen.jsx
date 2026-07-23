// ============================================================
//  LeitstandRueckzahlungen — Wortlaut 23.07 (8) : le carburant envoyé
//  pour un Schicht STORNIERT / AUSFALL, ou à un MA qui n'y est PAS allé,
//  doit être REMBOURSÉ. Détection automatique depuis le plan + cycle
//  anfordern (notif kritisch au MA) → zurückgezahlt / aufgerechnet.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { dateLabel } from "../../../lib/dates.js";
import { rueckzahlungsFaelle } from "../logic.js";

export default function LeitstandRueckzahlungen({ lt, weeks = [], toast }) {
  const faelle = useMemo(
    () => rueckzahlungsFaelle({ anfragen: lt.anfragen, weeks, rueckzahlungen: lt.rueckzahlungen }),
    [lt.anfragen, weeks, lt.rueckzahlungen]);
  const offene = (lt.rueckzahlungen || []).filter((r) => r.status === "offen");
  const erledigt = (lt.rueckzahlungen || []).filter((r) => r.status === "erledigt")
    .sort((a, b) => String(b.erledigtAm || "").localeCompare(String(a.erledigtAm || ""))).slice(0, 12);

  const anfordern = async (f) => {
    try {
      await lt.rueckzahlungAnfordern({ anfrageId: f.anfrage.id, maId: f.anfrage.maId,
        maName: f.anfrage.name || f.anfrage.maId, betrag: f.betrag, grund: tt(f.grundLabel) });
      toast && toast("✓ " + tt("Rückzahlung angefordert — der Mitarbeiter wurde benachrichtigt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const erledigen = async (r, art) => {
    try { await lt.rueckzahlungErledigen({ id: r.id, art });
      toast && toast("✓ " + tt("Rückzahlung verbucht"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🔎</span>
          <span className="sec-t">{tt("ERKANNTE FÄLLE — GELD MUSS ZURÜCK")} ({faelle.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Automatisch aus dem Einsatzplan erkannt: Kraftstoff wurde ausgezahlt, aber die Schicht ist storniert / Ausfall, oder der Mitarbeiter ist nicht (mehr) eingeplant.")}</div>
          {!faelle.length && <div className="okrow" style={{ marginTop: 8 }}>✓ <span>{tt("Kein offener Fall — alles sauber.")}</span></div>}
          <div className="kf-liste" style={{ marginTop: 8 }}>
            {faelle.map((f) => (
              <div key={f.anfrage.id} className="kf-item rot">
                <div className="kf-item-h">
                  <b className="kf-item-t">⛽ {f.anfrage.name || f.anfrage.maId}</b>
                  <span className="grow" />
                  <span className="kf-chip rot">{euro(f.betrag)}</span>
                  <span className="kf-chip orange">{tt(f.grundLabel)}</span>
                </div>
                <div className="kf-item-z"><span>🚧 {f.anfrage.zielAdresse || f.anfrage.baustelle || "—"}</span>
                  <span>📅 {f.anfrage.createdAt ? dateLabel(new Date(f.anfrage.createdAt)) : "—"}</span></div>
                <div className="kf-lt-akt no-print">
                  <button className="btn-prim fp-einst-btn" onClick={() => anfordern(f)}>↩ {tt("Rückzahlung anfordern")}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">⏳</span>
          <span className="sec-t">{tt("OFFENE RÜCKZAHLUNGEN")} ({offene.length})</span></div>
        <div className="sec-b">
          {!offene.length && <div className="hint">{tt("Keine offene Rückzahlung.")}</div>}
          <div className="kf-liste">
            {offene.map((r) => (
              <div key={r.id} className="kf-item orange">
                <div className="kf-item-h">
                  <b className="kf-item-t">👤 {r.maName || r.maId}</b>
                  <span className="grow" />
                  <span className="kf-chip rot">{euro(r.betrag)}</span>
                  <span className="kf-chip grau">{r.grund || "—"}</span>
                  <span className="kf-chip grau">📅 {dateLabel(new Date(r.createdAt))}</span>
                </div>
                <div className="kf-lt-akt no-print">
                  <button className="btn-ghost sm" onClick={() => erledigen(r, tt("zurückgezahlt"))}>✓ {tt("Zurückgezahlt")}</button>
                  <button className="btn-ghost sm" onClick={() => erledigen(r, tt("mit Lohn aufgerechnet"))}>⚖ {tt("Mit Lohn aufgerechnet")}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {erledigt.length > 0 && <section className="sec">
        <div className="sec-h"><span className="sec-n">✓</span>
          <span className="sec-t">{tt("ERLEDIGTE RÜCKZAHLUNGEN")} ({erledigt.length})</span></div>
        <div className="sec-b"><div className="kf-liste">
          {erledigt.map((r) => (
            <div key={r.id} className="kf-item">
              <div className="kf-item-h"><b className="kf-item-t">👤 {r.maName || r.maId}</b>
                <span className="grow" />
                <span className="kf-chip gruen">{euro(r.betrag)} · {r.erledigtArt}</span>
                <span className="kf-chip grau">📅 {r.erledigtAm ? dateLabel(new Date(r.erledigtAm)) : "—"}</span></div>
            </div>
          ))}
        </div></div>
      </section>}
    </div>
  );
}
