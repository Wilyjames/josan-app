// V2 · §4.2 [T09] (clé concept:v2_parcours_1222) — la ligne « Unterkunft » de « Plan senden ». AUS : jamais montée. Avertit, ne bloque rien.
import { tt } from "../../../i18n.js";

const DD = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

export default function UnterkunftStand({ stand }) {
  if (!stand || !stand.naechte.noetig) return null;
  const { naechte: n, personen, bereit } = stand;
  return (
    <details className="plan-uk-hinweis" data-testid="plan-senden-unterkunft" data-stand={bereit ? "bereit" : n.fehlt ? "offen" : "pruefen"}>
      <summary className={"wchip " + (bereit ? "green" : "amber")} style={{ textTransform: "none", letterSpacing: "normal" }}>{bereit ? `✓ ${tt("Unterkunft bereit")}` : `⚠ ${tt("Unterkunft nicht bereit")}`} · {tt("Bett belegt")}: {n.bewiesen} / {n.noetig} {tt("Nächte")}
        {n.fehlt ? ` · ${tt("fehlt")}: ${n.fehlt}` : ""}{n.pruefen ? ` · ${tt("prüfen")}: ${n.pruefen}` : ""}</summary>
      {personen.length ? <ul className="fns">{personen.map((p) => (
        <li key={p.name}>{p.name} · {p.baustelle}{p.fehlt.length ? ` · ${tt("ohne Bett")}: ${p.fehlt.map(DD).join(", ")}` : ""}{p.pruefen.length ? ` · ${tt("prüfen")}: ${p.pruefen.map(DD).join(", ")}` : ""}</li>))}</ul> : null}
      {bereit ? null : <small className="fns">{tt("Senden ist trotzdem möglich.")}</small>}
    </details>
  );
}
