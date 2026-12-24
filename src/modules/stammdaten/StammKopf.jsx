// 30.10.2026 · Audit 19-M2 / 19-K4 — Kopf des Stammdaten-Schirms:
// Sprungleiste zu den Abschnitten und eine Zeile zu den eigenen Rechten.
import { STAMM_ORDNUNG, STAMM_SPRUENGE, SPRUNG_WAS_FEHLT, sprungId, stammRechteZeile } from "./stammSchirm.js"; import { wasFehltAn } from "../standardwerte/wasFehltRein.js";
import { kundenOhneTyp } from "./kundenOhneTyp.js";
import { useRef } from "react"; import { useStammFalten, hinMelden } from "./StammFalten.jsx";   // 24.12 : au téléphone, une ligne par section
import "./stammZiele.css";   // M3.css-cibles (12.11.2026, wagon W5b-cibles-modules)

export default function StammKopf({ darf, sd = null, tt = (s) => s }) {
  const nav = useRef(null), ohneTyp = kundenOhneTyp(sd), falten = useStammFalten(nav, ohneTyp.length);
  // Nur Ziele zeigen, die für diese Rolle gerendert werden: Der Abschnitt
  // „Schreibrechte“ erscheint nur mit dem Recht, Rechte zu ändern.
  const SPRUENGE = wasFehltAn() ? [...STAMM_SPRUENGE, SPRUNG_WAS_FEHLT] : STAMM_SPRUENGE, da = SPRUENGE.map((s) => s.sprung).filter((s) => s !== "rechte" || (darf && darf.rechte));
  const springe = (s) => {
    if (typeof document === "undefined") return;
    const ziel = SPRUENGE.find((x) => x.sprung === s);
    const anker = ziel && ziel.anker && document.querySelector("[data-anker='" + ziel.anker + "']");
    const el = anker ? (anker.closest("section") || anker) : document.getElementById(sprungId(s));
    if (el && el.tagName === "DETAILS") el.open = true; hinMelden(el); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const rechte = stammRechteZeile(darf);
  return (
    <nav ref={nav} className="stamm-kopf" data-stamm="sprungleiste" aria-label={tt("Abschnitte der Stammdaten")}
      style={{ order: STAMM_ORDNUNG.sprungleiste, marginBottom: 12 }}>
      <div className="rowbtns">
        {SPRUENGE.filter((s) => da.includes(s.sprung)).map((s) => (
          <button key={s.sprung} type="button" className="btn-ghost" data-sprung={s.sprung} onClick={() => springe(s.sprung)}>
            {tt(s.label)}
          </button>
        ))}
      </div>
      {ohneTyp.length > 0 && (
        <div className="hint" data-stamm="kunden-ohne-typ" style={{ marginTop: 8 }}>
          {ohneTyp.length} {tt("Kunden ohne LNW-Typ")}: {ohneTyp.slice(0, 6).join(", ")}{ohneTyp.length > 6 ? " +" + (ohneTyp.length - 6) : ""}
        </div>
      )}
      {rechte && (
        <div className="hint" data-stamm="rechte-zeile" style={{ marginTop: 8 }}>
          {rechte.aendern.length
            ? <>{tt("Du kannst hier ändern:")} {rechte.aendern.map(tt).join(", ")}. </>
            : null}
          {tt("Nur lesen:")} {rechte.lesen.map(tt).join(", ")}.
        </div>
      )}
      {falten}
    </nav>
  );
}
