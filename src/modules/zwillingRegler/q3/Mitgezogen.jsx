// ============================================================
//  Z1 · Q3 (13.12.2026) — G5 : la carte « Mit dem Plan mitgezogen » sous « Plan senden » (clé zwilling:q3_konzept_1213).
//  Après l'envoi de la semaine : ce que Unterkunft, Material, Fahrgemeinschaft, Fuhrpark et Projekte en déduisent,
//  relu ENSEMBLE pour les chantiers envoyés (q3/mitziehen.js). AUS, rien d'envoyé ou autre semaine : aucun nœud.
// ============================================================
import { tt } from "../../../i18n.js";
import { q3An } from "./schalter.js";
import { useSendung } from "./mitgezogenStand.js";
import { mitziehen } from "./mitziehen.js";
import { useZwillingStand } from "../etape5/zwillingStand.js";
import { Z36_CSS } from "../r36/stil.js";
import { NACHZIEHEN } from "./nachziehen.js";
import { useEffect, useState } from "react";
import { fuhrparkLesen, fuhrparkZeile } from "./fuhrparkMit.js";

const WORT = Object.freeze(Object.fromEntries(NACHZIEHEN.map((n) => [n.modul, n.wort])));

const TON = Object.freeze({ offen: "warn", frei: "ok", ungemessen: "grau" });

export function MitgezogenKarte({ zeilen, weekTag, orte = [], nachgezogen = [] }) {
  if (!Array.isArray(zeilen) || !zeilen.length) return null;
  const offen = zeilen.filter((z) => z.stand === "offen").length;
  return (
    <section className="z36 z36-karte q3-mit no-print" data-anker="zwilling.q3.mitgezogen" data-woche={weekTag} aria-label={tt("Mit dem Plan mitgezogen")}>
      <style>{Z36_CSS}{Q3_MIT_CSS}</style>
      <div className="z36-kopf">
        <span className="z36-marke">{tt("Zwilling")}</span>
        <h4 className="z36-t">{tt("Mit dem Plan mitgezogen")}</h4>
        <span className="z36-pille" data-ton={offen ? "warn" : "ok"}>{offen ? `${offen} ${tt(offen === 1 ? "Modul offen" : "Module offen")}` : tt("Nichts offen")}</span>
      </div>
      <p className="z36-fuss">{orte.length ? `${tt("Gesendet für")}: ${orte.join(", ")}` : tt("Gesendet — kein Ort in der Sendung")}</p>
      <ul className="q3-mit-liste">
        {zeilen.map((z) => (
          <li key={z.modul} className="q3-mit-zeile" data-anker="zwilling.q3.mitgezogen-zeile" data-modul={z.modul} data-stand={z.stand}>
            <b className="q3-mit-wort">{tt(z.wort)}</b>
            <span className="z36-pille" data-ton={TON[z.stand]}>{tt(z.text)}</span>
          </li>
        ))}
      </ul>
      {nachgezogen.length ? <p className="z36-fuss" data-anker="zwilling.q3.nachgezogen">{tt("Vorschläge neu gelesen")}: {nachgezogen.map((m) => tt(WORT[m] || m)).join(", ")}</p> : null}
    </section>
  );
}

export const Q3_MIT_CSS = `
.q3-mit{margin-top:10px}
.q3-mit .z36-pille[data-ton=warn]{background:var(--st-warn-fl);color:var(--st-warn)}
.q3-mit-liste{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:6px;min-width:0}
@media(min-width:900px){.q3-mit-liste{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}}
.q3-mit-zeile{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;padding:8px 10px;border:1px solid var(--linie-weich);border-radius:10px;background:var(--flaeche);min-width:0}
.q3-mit-wort{font-size:var(--fs-sm,13px);color:var(--tinte);overflow-wrap:anywhere}
`;

/** L'hôte : « Plan senden ». Ne rend rien tant que la semaine affichée n'a pas été envoyée sous la clé. */
export default function Mitgezogen({ weekTag }) {
  const sendung = useSendung();
  const z = useZwillingStand();
  const an = q3An();
  const [fp, setFp] = useState(undefined);   // undefined : lecture en cours ; null : non lu
  const am = sendung ? sendung.am : null;
  useEffect(() => {   // 147/169 : après chaque envoi, les affectations du Fuhrpark relues
    if (!an || !am) return undefined;
    let lebt = true;
    setFp(undefined);
    fuhrparkLesen().then((d) => { if (lebt) setFp(d); });
    return () => { lebt = false; };
  }, [an, am]);
  if (!an || !sendung || !weekTag || sendung.weekTag !== String(weekTag)) return null;
  const fz = fp === undefined ? { stand: "ungemessen", zahl: null, text: "Fuhrpark wird gelesen …" } : fuhrparkZeile(sendung.autoBedarf || [], sendung.baustellen, fp);
  const zeilen = mitziehen(z && z.welt, sendung.baustellen).map((x) => (x.modul === "fuhrpark" ? { ...x, ...fz } : x));
  return <MitgezogenKarte zeilen={zeilen} weekTag={sendung.weekTag} orte={sendung.baustellen} nachgezogen={sendung.nachgezogen || []} />;
}
