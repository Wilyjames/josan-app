// ============================================================
//  PROJEKTIERUNG · DEUX VERSIONS (OU DEUX LECTURES) CÔTE À CÔTE
//
//  L'écran ne compare rien lui-même : `dossierVergleich.js` rend les lignes
//  (quoi, où, avant, après), il les montre par part — plan lu, saisies,
//  réglages, résultat calculé. Aucun stockage, aucun geste : lecture seule.
//  Props : `{ alt, neu, haus }` — deux dossiers, ou `versionLesen(…).dossier`.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { dossierVergleich } from "../dossierVergleich.js";
import { DOSSIER_FEHLER_SATZ, VERGLEICH_WORT } from "../hinweisTextDossier.js";

const ZUSTAND_WORT = { entwurf: "Entwurf", zur_pruefung: "Zur Prüfung", geprueft: "Geprüft", exportiert: "Exportiert" };

function Stand({ wort, s }) {
  return (<span>{tt(wort)}: <b>{s.nummer}</b>{" · "}{tt("Version")} <span className="tnum">{s.version}</span>
    {s.zustand && <>{" · "}{tt(ZUSTAND_WORT[s.zustand] || "Entwurf")}</>}{s.datei && <>{" · "}<span className="fns">{s.datei}</span></>}</span>);
}

export default function VersionVergleich({ alt, neu, haus }) {
  const v = useMemo(() => dossierVergleich(alt, neu, { haus }), [alt, neu, haus]);
  return (
    <section className="sec" data-anker="projektierung-vergleich">
      <div className="sec-h"><span className="sec-n">🔀</span><span className="sec-t">{tt("VERGLEICH")}{v.fehler ? "" : ` (${v.anzahl})`}</span></div>
      <div className="sec-b">
        {v.fehler && <div className="hint" role="alert" data-anker="projektierung-vergleich-fehler">{tt(DOSSIER_FEHLER_SATZ[v.fehler] || DOSSIER_FEHLER_SATZ.vergleich_unvollstaendig)}</div>}
        {!v.fehler && <div className="hint" data-anker="projektierung-vergleich-kopf"><Stand wort="Bisher" s={v.kopf.alt} /><div><Stand wort="Neu" s={v.kopf.neu} /></div></div>}
        {!v.fehler && v.gleich && <div className="hint" data-anker="projektierung-vergleich-gleich">{tt(VERGLEICH_WORT.keinUnterschied)}</div>}
        {!v.fehler && v.bereiche.map((b) => (
          <div key={b.bereich} data-anker={`projektierung-vergleich-${b.bereich}`}>
            <div className="b">{tt(b.titel)} ({b.zeilen.length})</div>
            <div className="table-scroll"><table className="tbl"><thead><tr>
              <th>{tt("Bezug")}</th><th>{tt("Was")}</th><th>{tt("Bisher")}</th><th>{tt("Neu")}</th></tr></thead>
              <tbody>{b.zeilen.map((z, i) => (
                <tr key={`${z.code}#${i}`} title={z.text}><td>{z.bezug || "—"}</td><td className="b">{z.was}</td><td className="tnum">{z.alt}</td><td className="tnum">{z.neu}</td></tr>))}
              </tbody></table></div>
          </div>))}
      </div>
    </section>
  );
}
