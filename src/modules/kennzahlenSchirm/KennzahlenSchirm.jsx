// ============================================================
//  T45 · M3 · 12.11.2026 — « Lebendiges Unternehmen » : les indicateurs
//  (auditKennzahlen) et la matrice des responsabilités (zustaendigkeit),
//  en LECTURE SEULE, pour GF (chefin) et Admin (master). Monté sous
//  l'Audit-Mappe, derrière `read_from["audit:kennzahlen_schirm"]` (AUS).
//  Chiffres : logik.js, qui appelle les deux fonctions telles quelles.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../i18n.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { useAbweichungenWelt } from "../audit/hooks.js";
import { darfKennzahlenSchirm, kennzahlenSeite, nkFuerKennzahlen } from "./logik.js";
import { quellenAn, KennzahlenMitQuellen } from "./quellen1221.jsx"; import { kennzahlenSchirmAn } from "./schalter.js"; import { chiffresC1217An, deZahl } from "../../lib/hotfixChiffresC1217.js";

const zahl = (v) => (v === null || v === undefined ? "—" : chiffresC1217An() && typeof v === "number" && Number.isFinite(v) ? deZahl(v, 2) : String(v));   // C8 17.12 C8 (hotfix:chiffres_c_1217) : « 2,5 Tage » ; AUS : String(v)
const EINHEIT = { tage: "Tage", anzahl: "" };

/** La vue pure (bancs). */
export function KennzahlenAnsicht({ seite }) {
  if (!seite) return null;
  return (
    <div data-anker="auditmappe.kennzahlen" data-nur-lesen="1">
      <div className="kl">{tt("Lebendiges Unternehmen — Kennzahlen")}</div>
      <div className="kpis">
        {seite.kennzahlen.map((k) => (
          <div key={k.schluessel} className="kpi" data-kennzahl={k.schluessel} data-wert={k.wert === null ? "" : String(k.wert)}>
            <div className="kpi-row"><div className="kv">{k.nichtGemessen ? "—" : zahl(k.wert)}{!k.nichtGemessen && EINHEIT[k.einheit] ? ` ${tt(EINHEIT[k.einheit])}` : ""}</div></div>
            <div className="kl">{tt(k.bezeichnung)}</div>
            <span className="kpi-sub">{k.nichtGemessen
              ? tt(k.ohneQuelle || "Nicht gemessen — Quelle nicht gelesen")
              : k.einheit === "anzahl"
                ? `${tt("Grundgesamtheit")}: ${zahl(k.gesamt)}${k.zusatz ? ` · ${tt(k.zusatz)}` : ""}`
                : `${tt("Median")} · ${tt("Mittel")} ${zahl(k.mittel)} · ${tt("Schlechtester")} ${zahl(k.schlechtester)} · ${zahl(k.gemessen)}/${zahl(k.gesamt)}`}</span>
          </div>
        ))}
      </div>
      <div className="kl" data-anker="auditmappe.zustaendigkeit">{tt("Zuständigkeiten je Prozess")} · {tt("Lücken")}: <span data-luecken={String(seite.luecken)}>{seite.luecken}</span></div>
      <table className="tbl" data-anker="auditmappe.zustaendigkeit.tabelle">
        <thead><tr><th>{tt("Prozess")}</th>{seite.prozesse[0].rollen.map((r) => <th key={r.rolle}>{tt(r.text)}</th>)}<th>{tt("Schreibrecht heute")}</th></tr></thead>
        <tbody>
          {seite.prozesse.map((p) => (
            <tr key={p.prozess} data-prozess={p.prozess}>
              <td>{tt(p.text)}</td>
              {p.rollen.map((r) => <td key={r.rolle} data-rolle={r.rolle}>{r.slot ? (r.slot.name || tt("benannt (Name fehlt)")) : tt("nicht benannt")}</td>)}
              <td data-rechte={p.rechte.map((x) => x.bereich).join(",")}>{p.rechte.length
                ? p.rechte.map((x) => `${x.label ? tt(x.label) : x.bereich}: ${x.profile.map((pr) => DROLE_LABEL[pr] || pr).join(", ")}`).join(" · ")
                : tt("keine Tür im System")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="kpi-sub">{tt("Nicht belegt")}: {[...seite.kennzahlenAussage.nichtBelegt, ...seite.zustAussage.nichtBelegt].map((s) => tt(s)).join(" ")}</div>
    </div>
  );
}

function KennzahlenInnen({ schreibrechte }) {
  const nk = useAbweichungenWelt();
  const seite = useMemo(() => {
    const quellen = {};
    const n = nkFuerKennzahlen(nk);
    if (n) quellen.nichtkonformitaeten = n;    // les autres sources n'ont pas de lecteur : « nicht gemessen »
    return kennzahlenSeite({ quellen, matrixRoh: null, schreibrechte });
  }, [nk, schreibrechte]);
  return <KennzahlenAnsicht seite={seite} />;
}

/** Point d'entrée (App.jsx, sous l'Audit-Mappe). AUS, ou un autre profil
 *  que GF/Admin : null, aucune lecture montée. */
export default function KennzahlenSchirm({ drole, schreibrechte = null, an }) {
  if (!darfKennzahlenSchirm(drole) || !kennzahlenSchirmAn({ an })) return null;
  return quellenAn() ? <KennzahlenMitQuellen drole={drole} schreibrechte={schreibrechte} Ansicht={KennzahlenAnsicht} /> : <KennzahlenInnen schreibrechte={schreibrechte} />;   // C2-NICHT-GELESEN P8a (AUS : l'écran d'hier)
}
