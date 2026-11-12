// 30.10.2026 · Audit 19-M2 / 19-K4 — Kopf des Stammdaten-Schirms:
// Sprungleiste zu den Abschnitten und eine Zeile zu den eigenen Rechten.
import { STAMM_ORDNUNG, STAMM_SPRUENGE, sprungId, stammRechteZeile } from "./stammSchirm.js";
import "./stammZiele.css";   // M3.css-cibles (12.11.2026, wagon W5b-cibles-modules)

export default function StammKopf({ darf, tt = (s) => s }) {
  // Nur Ziele zeigen, die für diese Rolle gerendert werden: Der Abschnitt
  // „Schreibrechte“ erscheint nur mit dem Recht, Rechte zu ändern.
  const da = STAMM_SPRUENGE.map((s) => s.sprung).filter((s) => s !== "rechte" || (darf && darf.rechte));
  const springe = (s) => {
    if (typeof document === "undefined") return;
    const ziel = STAMM_SPRUENGE.find((x) => x.sprung === s);
    const anker = ziel && ziel.anker && document.querySelector("[data-anker='" + ziel.anker + "']");
    const el = anker ? (anker.closest("section") || anker) : document.getElementById(sprungId(s));
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const rechte = stammRechteZeile(darf);
  return (
    <nav className="stamm-kopf" data-stamm="sprungleiste" aria-label={tt("Abschnitte der Stammdaten")}
      style={{ order: STAMM_ORDNUNG.sprungleiste, marginBottom: 12 }}>
      <div className="rowbtns">
        {STAMM_SPRUENGE.filter((s) => da.includes(s.sprung)).map((s) => (
          <button key={s.sprung} type="button" className="btn-ghost" data-sprung={s.sprung} onClick={() => springe(s.sprung)}>
            {tt(s.label)}
          </button>
        ))}
      </div>
      {rechte && (
        <div className="hint" data-stamm="rechte-zeile" style={{ marginTop: 8 }}>
          {rechte.aendern.length
            ? <>{tt("Sie können hier ändern:")} {rechte.aendern.map(tt).join(", ")}. </>
            : null}
          {tt("Nur lesen:")} {rechte.lesen.map(tt).join(", ")}.
        </div>
      )}
    </nav>
  );
}
