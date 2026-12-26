// ============================================================
//  Z1 · Q6 16.3 (13.12.2026) — « drei Optionen bereit » : pour chaque Ausfall ouvert, les trois remplaçants que le
//  SERVEUR a calculés (zwilling_ersatz_offene → zwilling_ersatz_fuer_fakt, migration 20261213640300), avec leur effet.
//  Clé zwilling:q6_konzept_1213. Rien n'est écrit ici : le bouton mène au Wochenplan, où la Disposition choisit.
//  Une Schicht confirmée n'est jamais défaite : le serveur n'a proposé personne qui travaille déjà ce jour-là.
//  Les absences ne sont que comptées — jamais un motif.
// ============================================================
import { alsVorschlag } from "../../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../../i18n.js";
import { ZpAktion } from "../premium/Teile.jsx";

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const datumText = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return `${tt(WT[d.getUTCDay()])} ${m[3]}.${m[2]}.`;
};
const AUS = [["eingeplant", "schon eingeplant"], ["abwesend", "abwesend"], ["abgelehnt", "haben abgelehnt"], ["wartend", "warten auf Bestätigung"], ["funktion", "andere Funktion"]];

function Fall({ e, onGehZu }) {
  const r = e.ergebnis || {};
  const s = r.schicht || {};
  const kopf = [s.baustelle, datumText(s.datum), s.funktion, s.uhrzeit].filter(Boolean).join(" · ");
  const opt = Array.isArray(r.optionen) ? r.optionen : [];
  const aus = r.ausgeschlossen || {};
  return (
    <li className="zqa-fall" data-fakt={e.fakt}>
      <b>{kopf || tt("Schicht ohne Person")}</b>
      {opt.length ? (
        <ol className="zqa-optionen">
          {opt.map((o) => (
            <li key={`${o.rang}:${o.name}`} data-rang={o.rang}>
              <span className="zqa-name">{o.name}</span>
              <small>{tt(alsVorschlag(o.text))}</small>
            </li>
          ))}
        </ol>
      ) : (
        <p className="zpl-leise" role="status">{r.grund === "zelle_unbekannt" || r.grund === "woche_unbekannt"
          ? tt("Die Schicht ist im Plan nicht mehr zu finden — bitte im Wochenplan prüfen.")
          : r.grund === "wieder_besetzt" ? tt("Die Schicht ist wieder besetzt.")   /* fix:ersatz_schicht_ref_1222 : seul le serveur, clé AN, rend ce motif et `luecken` */
          : tt("Niemand ist frei, ohne eine andere Schicht zu verschieben.")}</p>
      )}
      <small className="zqa-fuss">
        {[r.luecken > 1 ? `${r.luecken} ${tt("Plätze in dieser Schicht offen")}` : "", r.weitere ? `${r.weitere} ${tt("weitere frei")}` : "",
          ...AUS.filter(([k]) => aus[k] > 0).map(([k, t]) => `${aus[k]} ${tt(t)}`)].filter(Boolean).join(" · ")}
      </small>
      <ZpAktion data-geste="ersatz-im-plan" disabled={!onGehZu} onClick={() => onGehZu && onGehZu({ view: "plan", anker: null })}>{tt("Im Wochenplan einsetzen")}</ZpAktion>
    </li>
  );
}

export function ErsatzOptionenKarte({ ersatz, onGehZu = null }) {
  if (!Array.isArray(ersatz) || !ersatz.length) return null;
  return (
    <section className="zpl-karte zqa-karte" aria-label={tt("Ersatz für Ausfälle")} data-anker="zwilling.leitstand.ersatz">
      <span className="zls-fp-auge">{tt("Ausfall · drei Optionen bereit")}</span>
      <ul className="zqa-faelle">{ersatz.map((e) => <Fall key={e.fakt} e={e} onGehZu={onGehZu} />)}</ul>
      <small className="zpl-leise">{tt("Vorgeschlagen wird nur, wer an dem Tag keine andere Schicht hat — keine bestätigte Schicht wird verschoben.")}</small>
    </section>
  );
}
