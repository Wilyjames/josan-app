// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ① — AZK-AUFBAU JE MITARBEITER : VORTRAGEN ODER AUSZAHLEN (Lohn › AZK).
//  Wilfrid (QCM, 09.11.2026) : « A (reporté par défaut). EN PLUS, il doit être RÉGLABLE PAR MITARBEITER ».
//  Schreibt `sd.azkModus[maId]` ("vortragen" | "auszahlen" ; kein Eintrag = Standard « vortragen »). Gilt für
//  Monate ab 01.12.2026 ; der Monatsentscheid des Lohn-Managers geht weiter vor. Nur Baustellen-Personal (das Büro
//  hat kein AZK-Geld). Eigene Datei : LohnBereich.jsx wird mit Zeilennummern zitiert.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { baustellenPersonal } from "../../../lib/einsatzbereich.js";
import { azkModusVon, azkModusSetzen, AZK_STANDARD_VORTRAGEN } from "../../../lib/lnOptimierung.js";

const WORT = { vortragen: "Vortragen (im Konto)", auszahlen: "Auszahlen im Folgemonat" };
export default function AzkModusJeMa({ sd, setStammdaten, toast = null, drole = null }) {
  const darf = drole == null || darfSchreiben("lohn", drole, (sd && sd.schreibrechte) || null);
  const [suche, setSuche] = useState("");
  const liste = baustellenPersonal((sd && sd.mitarbeiter) || []).filter((m) => m && m.name && (!suche || m.name.toLowerCase().includes(suche.toLowerCase())));
  const standard = AZK_STANDARD_VORTRAGEN ? "vortragen" : "auszahlen";
  const setzen = (ma, modus) => {
    if (!darf || !setStammdaten) return;
    const vorher = azkModusVon(sd, ma) || standard;
    if (vorher === modus) return;
    setStammdaten(azkModusSetzen(sd, ma.id, modus === standard ? "" : modus));
    try { logEreignis({ domaene: "lohn", aktion: "azk_modus_geaendert", ref: { id: ma.id, name: ma.name }, vorher, nachher: modus }); } catch { /* le journal ne bloque jamais une saisie */ }
    if (toast) toast(`${ma.name} · ${tt(WORT[modus])}`);
  };
  return (
    <section className="card" data-testid="lohn-azk-modus-je-ma" style={{ marginTop: 12 }}>
      <b>{tt("AZK-Aufbau je Mitarbeiter")}</b>
      <div className="hint" style={{ marginTop: 4 }}>{tt("Ab Dezember 2026 bleibt der Aufbau eines Monats im Konto (vortragen), außer hier steht « auszahlen » — dann wird er im Folgemonat ausgezahlt. Der Monatsentscheid geht vor.")}</div>
      <input className="inp" style={{ marginTop: 8, maxWidth: 320 }} placeholder={tt("Mitarbeiter suchen")} aria-label={tt("Mitarbeiter suchen")}
        value={suche} onChange={(e) => setSuche(e.target.value)} data-testid="lohn-azk-modus-suche" />
      <fieldset disabled={!darf} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
          {liste.map((ma) => {
            const modus = azkModusVon(sd, ma) || standard;
            return (
              <div key={ma.id} data-testid={`lohn-azk-modus-${ma.id}`} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, justifyContent: "space-between" }}>
                <span style={{ minWidth: 140, overflowWrap: "anywhere" }}>{ma.name}{!azkModusVon(sd, ma) ? <span className="fns"> · {tt("Standard")}</span> : null}</span>
                <span role="group" aria-label={tt("AZK-Aufbau")} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {["vortragen", "auszahlen"].map((m) => (
                    <button key={m} type="button" className={modus === m ? "btn sm ok" : "btn sm"} aria-pressed={modus === m}
                      data-testid={`lohn-azk-modus-${ma.id}-${m}`} onClick={() => setzen(ma, m)}>{tt(m === "vortragen" ? "Vortragen" : "Auszahlen")}</button>))}
                </span>
              </div>);
          })}
          {!liste.length ? <span className="fns">{tt("Kein Baustellen-Personal")}</span> : null}
        </div>
      </fieldset>
    </section>
  );
}
