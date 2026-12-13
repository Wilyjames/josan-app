// ============================================================
//  Z1 · Q3 (13.12.2026) — R3 : la carte « Im Vorschlag des Planungsassistenten » dans Unterkunft et Fahrgemeinschaft
//  (clé zwilling:q3_konzept_1213 ; AUS ou aucun brouillon : aucun nœud). Ce que le brouillon de la semaine poserait, par
//  chantier, AVANT qu'il soit écrit dans le plan : lits pour Unterkunft, Fahrgemeinschaft du lieu pour Fahrgemeinschaft.
//  Lecture seule ; aucun nom de personne.
// ============================================================
import { tt } from "../../../i18n.js";
import { q3An } from "./schalter.js";
import { useEntwurf } from "./entwurfStand.js";
import { entwurfZeile } from "./entwurf.js";
import { Z36_CSS } from "../r36/stil.js";

export function ImVorschlagKarte({ entwurf, modul }) {
  if (!entwurf || !Array.isArray(entwurf.orte) || !entwurf.orte.length) return null;
  const zeilen = entwurf.orte.map((o) => ({ o, ...entwurfZeile(o, modul) }));
  const warn = zeilen.filter((z) => z.ton === "warn").length;
  return (
    <section className="z36 z36-karte q3-vor no-print" data-anker="zwilling.q3.im-vorschlag" data-modul={modul} aria-label={tt("Im Vorschlag des Planungsassistenten")}>
      <style>{Z36_CSS}{Q3_VOR_CSS}</style>
      <div className="z36-kopf">
        <span className="z36-marke">{tt("Zwilling")}</span>
        <h4 className="z36-t">{tt("Im Vorschlag des Planungsassistenten")}</h4>
        <span className="z36-pille" data-ton={warn ? "warn" : "ok"}>{warn ? `${warn} ${tt(warn === 1 ? "Baustelle prüfen" : "Baustellen prüfen")}` : tt("Nichts zu tun")}</span>
      </div>
      <p className="z36-fuss">{tt("Woche")} {entwurf.weekTag} — {tt("noch nicht im Plan: so würde der Vorschlag diese Baustellen treffen.")}</p>
      <ul className="q3-vor-liste">
        {zeilen.map((z) => (
          <li key={z.o.baustelle} className="q3-vor-zeile" data-anker="zwilling.q3.im-vorschlag-zeile" data-ton={z.ton}>
            <b className="q3-vor-wort">{z.o.baustelle}</b>
            <span className="z36-pille" data-ton={z.ton}>{tt(z.text)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const Q3_VOR_CSS = `
.q3-vor{margin:0 0 12px}
.q3-vor .z36-pille[data-ton=warn]{background:var(--st-warn-fl);color:var(--st-warn)}
.q3-vor .z36-pille{height:auto;padding:3px 9px;line-height:1.35;overflow-wrap:anywhere;max-width:100%;box-sizing:border-box}
.q3-vor-liste{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:6px;min-width:0}
.q3-vor-zeile{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;padding:8px 10px;border:1px solid var(--linie-weich);border-radius:10px;background:var(--flaeche);min-width:0}
.q3-vor-wort{font-size:var(--fs-sm,13px);color:var(--tinte);overflow-wrap:anywhere}
`;

/** L'hôte : Unterkunft (`modul="unterkunft"`) ou Fahrgemeinschaft (`modul="fahrgemeinschaft"`). */
export default function ImVorschlag({ modul }) {
  const entwurf = useEntwurf();
  if (!q3An() || !entwurf) return null;
  return <ImVorschlagKarte entwurf={entwurf} modul={modul} />;
}
