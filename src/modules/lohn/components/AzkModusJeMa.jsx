// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ① — AZK-AUFBAU JE MITARBEITER : VORTRAGEN ODER AUSZAHLEN (Lohn › AZK).
//  Proprietaire (QCM, 09.11.2026) : « A (reporté par défaut). EN PLUS, il doit être RÉGLABLE PAR MITARBEITER ».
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
import { stammdatenRueckpruefen } from "../stammdatenRueckleser.js";

const WORT = { vortragen: "Vortragen (im Konto)", auszahlen: "Auszahlen im Folgemonat" };
export default function AzkModusJeMa({ sd, setStammdaten, toast = null, drole = null, rueck = null }) {   // `rueck` : relecture injectée (banc)
  const darf = drole == null || darfSchreiben("lohn", drole, (sd && sd.schreibrechte) || null);
  const [suche, setSuche] = useState("");
  const liste = baustellenPersonal((sd && sd.mitarbeiter) || []).filter((m) => m && m.name && (!suche || m.name.toLowerCase().includes(suche.toLowerCase())));
  const standard = AZK_STANDARD_VORTRAGEN ? "vortragen" : "auszahlen";
  const setzen = (ma, modus) => {
    if (!darf || !setStammdaten) return;
    const vorher = azkModusVon(sd, ma) || standard;
    if (vorher === modus) return;
    const schreiben = setStammdaten(azkModusSetzen(sd, ma.id, modus === standard ? "" : modus));
    // L21 (M1.ba-03b) : le succès se dit APRÈS relecture — un « ok » muet du serveur ne passe plus pour gespeichert
    return stammdatenRueckpruefen(schreiben, (frisch) => (azkModusVon(frisch, ma) || standard) === modus, rueck ? { lesen: rueck } : undefined).then((st) => {
      if (st !== "verloren") try { logEreignis({ domaene: "lohn", aktion: "azk_modus_geaendert", ref: { id: ma.id, name: ma.name }, vorher, nachher: modus }); } catch { /* le journal ne bloque jamais une saisie */ }   // 23.12 : la trace APRÈS la relecture — jamais celle d'un changement perdu
      if (!toast) return st;
      if (st === "verloren") toast(`${ma.name} · ${tt("AZK-Aufbau NICHT gespeichert — der Server hat die Änderung nicht übernommen. Bitte Admin informieren.")}`, "err");
      else if (st === "unpruefbar") toast(`${ma.name} · ${tt(WORT[modus])} · ${tt("gesendet, Speicherung nicht prüfbar")}`);
      else toast(`${ma.name} · ${tt(WORT[modus])}`);
      return st;
    });
  };
  return (
    <section className="card" data-testid="lohn-azk-modus-je-ma" style={{ marginTop: 12 }}>
      <b>{tt("AZK-Aufbau je Mitarbeiter")}</b>
      <div className="hint" style={{ marginTop: 4 }}>{tt("Ab Dezember 2026 bleibt der Aufbau eines Monats im Konto (vortragen), außer hier steht „auszahlen“ — dann wird er im Folgemonat ausgezahlt. Der Monatsentscheid geht vor.")}</div>
      <input className="inp" style={{ marginTop: 8, maxWidth: 320 }} placeholder={tt("Mitarbeiter suchen")} aria-label={tt("Mitarbeiter suchen")}
        value={suche} onChange={(e) => setSuche(e.target.value)} data-testid="lohn-azk-modus-suche" />
      <fieldset disabled={!darf} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <div className="lange-liste" style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
          {liste.map((ma) => {
            const modus = azkModusVon(sd, ma) || standard;
            return (
              <div key={ma.id} data-testid={`lohn-azk-modus-${ma.id}`} style={{ display: "flex", flexShrink: 0, flexWrap: "wrap", alignItems: "center", gap: 8, justifyContent: "space-between" }}>
                <span style={{ minWidth: 140, overflowWrap: "anywhere" }}>{ma.name}{!azkModusVon(sd, ma) ? <span className="fns"> · {tt("Standard")}</span> : null}</span>
                <span role="group" aria-label={tt("AZK-Aufbau")} className="anw-btns">
                  {["vortragen", "auszahlen"].map((m) => (
                    <button key={m} type="button" className={"anw" + (modus === m ? " on" : "")} aria-pressed={modus === m}
                      data-testid={`lohn-azk-modus-${ma.id}-${m}`} onClick={() => setzen(ma, m)}>{modus === m ? "✓ " : ""}{tt(m === "vortragen" ? "Vortragen" : "Auszahlen")}</button>))}
                </span>
              </div>);
          })}
          {!liste.length ? <span className="fns">{tt("Kein Baustellen-Personal")}</span> : null}
        </div>
      </fieldset>
    </section>
  );
}
