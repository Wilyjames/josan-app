// C2-ROLLEN16 (23.12.2026) — BoxKarte.jsx OHNE die Gesten nach Recht: genau die eigenen Zusätze, Wort für Wort zurückgenommen.
//  Für die Bänke, die die Karte gegen einen früheren Stand vergleichen; jede andere Änderung bleibt sichtbar.
const ANF = `<LnIkon name="senden" />{offeneAnfrage(box) ? tt("Erneut erinnern") : tt("LN anfordern")}</button>`;
const DC = `<button className="btn-mini" onClick={() => setDcBox(box)}>`, DC_ENDE = `<LnIkon name="archiv" />{tt("Aus Datencenter zuordnen")}</button>`;
export const ROLLEN16_PAARE = [
  [` import { werSchreibt } from "../../../lib/werDarf.js"; import { darfSchreiben } from "../../../lib/roles.js";`, ""],
  [`    // C2-ROLLEN16 (23.12) : la porte de la réclamation juge \`ln_anforderung\` ; le QM lisait « Keine Berechtigung » après le clic.
    const schreibRechte = (data && data.stammdaten && data.stammdaten.schreibrechte) || null, zeigAnfordern = !drole || darfSchreiben("ln_anforderung", drole, schreibRechte);
`, ""],
  [`{zeigAnfordern ? <button`, "<button"],
  [`${ANF} : <span className="fns" data-anker="lnb-ln-anfordern-wer">{tt("LN anfordern")} · {werSchreibt("ln_anforderung", schreibRechte)}</span>}`, ANF],
  [`{zeigAnfordern && <button`, "<button"], [`${ANF}}`, ANF],
  [`{zeigDateien && ${DC}`, DC], [`${DC_ENDE}}`, DC_ENDE],
];
// LnManagementView.jsx : « RE setzen » ohne LN des Tages sagt den Grund.
const VUE_PAARE = [[` import { reOhneLnText } from "../rechnungLnPflicht.js";`, ""], [`\` : tt(reOhneLnText(e) || ""); };`, `\` : ""; };`]];
export const ohneRollen16 = (s) => [...(s.includes("zeigAnfordern") ? ROLLEN16_PAARE : []), ...VUE_PAARE].reduce((x, [jetzt, vorher]) => x.split(jetzt).join(vorher), s);
