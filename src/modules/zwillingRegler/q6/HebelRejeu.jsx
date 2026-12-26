// ============================================================
//  Z1 · Q6 15.11 (13.12.2026) — « durchspielen » d'une Stellschraube sur les faits réels des 4 dernières semaines,
//  par le serveur (zwilling_hebel_rejeu). Clé zwilling:q6_konzept_1213. Rien n'est enregistré : seul l'onglet Fristen pose.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { leitstandPorten, refusText } from "../leitstand/laden.js";
import { REJEU_MAX } from "../leitstand/simulator.js";   // 26.12.2026 : au-dessus, le serveur répond 400 — on le dit avant de demander

const NF1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const quote = (q) => (q == null ? "—" : `${NF1.format(q)} %`);
// 640600 : vorschuss_2t est mesuré (source MESURE) — un refus se dit par sa raison, jamais « nicht gemessen »
const GRUND = Object.freeze({
  nur_traeger: "Nur Geschäftsführung oder Lohnbüro sehen die Vorschuss-Anträge.",
  messung_aus: "Die Messung der Vorschüsse ist gerade ausgeschaltet.",
  keine_regel_in_der_file: "Diese Stellschraube hat noch keine Quelle auf dem Server.",
});

export function HebelRejeu({ p, porten = null }) {
  const P = useMemo(() => porten || leitstandPorten(), [porten]);
  const [wert, setWert] = useState("");
  const [r, setR] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const n = Number(String(wert).replace(",", "."));
  const max = REJEU_MAX[p.element], zuGross = max != null && n > max;
  const gueltig = wert !== "" && Number.isFinite(n) && n >= 0 && !zuGross;
  const spielen = async () => {
    setLaeuft(true);
    try { setR(await P.hebelRejeu(p.element, n, 28)); } finally { setLaeuft(false); }
  };
  return (
    <div className="zqh" data-anker="zwilling.regler.glieder.rejeu" data-element={p.element}>
      <span className="zqh-tun">
        <label className="zqe-feld"><input type="text" inputMode="decimal" value={wert} placeholder={String(p.hier)} aria-label={`${tt(p.text)} — ${tt("anderer Wert")}`} onChange={(e) => { setWert(e.target.value); setR(null); }} /><span aria-hidden="true">{tt(p.einheit === "stunden" ? "h" : p.einheit === "werktage" ? "WT" : "T")}</span></label>
        <button type="button" className="zpl-knopf" data-geste="hebel-durchspielen" title={zuGross ? `${tt("Höchstens")} ${max}` : !gueltig ? tt("Bitte zuerst einen anderen Wert eingeben (0 oder mehr).") : undefined} disabled={!gueltig || laeuft} onClick={spielen}>{tt("Durchspielen")}</button>
      </span>
      {zuGross ? <small role="status">{`${tt("Höchstens")} ${max}`}</small> : null}
      {r ? (r.fehler ? <small className="zqh-fehler" role="status">{tt(refusText(r))}</small>
        : r.gemessen === false ? <small role="status">{tt(GRUND[r.grund] || GRUND.keine_regel_in_der_file)}</small>
        : (
          <span className="zqh-ergebnis" role="status">
            <b>{`${quote(r.heute && r.heute.quote)} → ${quote(r.simuliert && r.simuliert.quote)}`}</b>
            <small>{r.quelle === "offene_vorschuesse"
              ? `${tt("rechtzeitig")}, ${r.heute ? r.heute.anzahl : 0} ${tt("offene Vorschuss-Anträge, Stand jetzt")}`
              : `${tt("rechtzeitig")}, ${r.heute ? r.heute.anzahl : 0} ${tt("echte Fälle, letzte 4 Wochen")}${r.ohne_frist ? ` · ${r.ohne_frist} ${tt("ohne Frist nicht gezählt")}` : ""}`}</small>
          </span>
        )) : null}
    </div>
  );
}
