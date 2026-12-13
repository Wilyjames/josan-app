// ============================================================
//  H2-bis · 6 (06.11.2026) — DIAGNOSE « Warteschlange & Papierkorb ».
//  La carte « Warteschlange » de SystemLupe compte la file, le garage des
//  autres comptes et le Papierkorb. Celle-ci DÉTAILLE, pour le compte
//  connecté, les cinq dépôts de l'appareil (ausstand:schreiben,
//  papierkorb, fremd, ueberschrieben, spur-offen) : clé, ts, motif, taille —
//  jamais une valeur —, l'export vers un fichier, et le rejeu d'une entrée
//  du Papierkorb (ausstandWiederherstellen → ausstandSenden).
//  Hors d'App.jsx (montée par DiagnoseView). Aucune phrase allemande neuve :
//  chaque libellé ci-dessous existe déjà dans l'application (le registre du
//  Wortlaut est le document de Proprietaire, lui seul le numérote).
//  Logique : ../warteschlange.js · Banc : src/__tests__/h2bis/h2bis-6-warteschlange-diagnose.test.js
// ============================================================
import { memo, useState } from "react";
import { tt } from "../../../i18n.js";
import * as storage from "../../../lib/storage.js";
import { QUELLEN, warteschlangeBild, warteschlangeExport, warteschlangeRejeu } from "../warteschlange.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";   // Q9 (13.12) : l'original reste en console (letzteRohfehler)

const platte = () => (typeof localStorage !== "undefined" ? localStorage : { getItem: () => null });
const zeit = (t) => { const d = Number.isFinite(t) ? new Date(t) : null; return d && !Number.isNaN(d.getTime()) ? d.toLocaleString("de-DE", { timeZone: "Europe/Berlin" }) : "—"; };   // 11.11.2026 : l'heure de Berlin (jamais celle du navigateur), et « — » au lieu de « Invalid Date » pour un ts hors bornes

function herunterladen({ dateiname, inhalt }) {
  try {
    const url = URL.createObjectURL(new Blob([inhalt], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = dateiname;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  } catch (e) { console.warn("[diagnose] export", e); }
}

function TafelInhalt({ nurLesen = false }) {   // M3 fix-gros2 n°11 (08.12) : `nurLesen` (booléen, memo reste stable) grise le rejeu seul ; sans prop : memo, comme GateSweepTafel (la vue Diagnose se redessine à chaque source arrivée)
  const [stand, setStand] = useState(0);
  const [laeuft, setLaeuft] = useState(null);
  const [meldung, setMeldung] = useState(null);   // relecture : un rejeu qui n'a rien envoyé est DIT
  const konto = storage.kontoAktuell();
  const bild = warteschlangeBild(platte(), konto);
  void stand;
  const rejeu = async (key) => {
    setLaeuft(key);
    setMeldung(null);
    try { const r = await warteschlangeRejeu(storage, key, "Diagnose"); if (!r.ok) setMeldung({ key, text: r.fehler }); }
    catch (e) { setMeldung({ key, text: fehlerKlartext((e && e.message) || String(e)) }); }
    finally { setLaeuft(null); setStand((n) => n + 1); }
  };
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">📬</span>
        <span className="sec-t">{tt("Warteschlange")} &amp; {tt("Papierkorb")}</span>
      </div>
      <div className="sec-b">
        <div className="kf-item-z">
          {QUELLEN.map((q) => <span key={q}><code>{q}</code>: <b>{bild.anzahl[q]}</b></span>)}
          <span>{tt("Konto")}: <code>{konto || "—"}</code></span>
          <button type="button" className="btn klein" onClick={() => herunterladen(warteschlangeExport(platte(), konto))}>{tt("Herunterladen")}</button>
        </div>
        {meldung && <div className="hint" role="alert">⚠ <code>{meldung.key}</code> : {tt(meldung.text || "Änderungen noch nicht gesendet")}</div>}
        {bild.zeilen.length > 0 && (
          <table className="dg-log klein">
            <thead><tr><th></th><th>{tt("Schlüssel")}</th><th>{tt("Zeitpunkt")}</th><th>{tt("Grund")}</th><th>{tt("Größe")}</th><th></th></tr></thead>
            <tbody>
              {bild.zeilen.slice(0, 300).map((z, i) => (
                <tr key={z.quelle + "|" + z.key + "|" + i}>
                  <td><code>{z.quelle}</code></td>
                  <td><code>{z.key}</code></td>
                  <td>{zeit(z.ts)}</td>
                  <td><code>{z.grund || "—"}</code>{z.quelle === "ausstand:schreiben" && String(z.grund || "").includes("spur_zu_gross") && <> {tt("zu groß, um die Kollegen-Version zu sichern")}</>}</td>
                  <td>{z.groesse == null ? "—" : z.groesse}</td>
                  <td>{z.wiederherstellbar && (
                    <button type="button" className="btn klein" disabled={laeuft !== null || nurLesen} title={laeuft !== null ? tt("Eine Wiederherstellung läuft gerade.") : ""} onClick={() => rejeu(z.key)}>{tt("Wiederherstellen")}</button>
                  )}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
const TafelGemerkt = memo(TafelInhalt);
export default function WarteschlangeTafel({ nurLesen = false }) { return <TafelGemerkt nurLesen={!!nurLesen} />; }
