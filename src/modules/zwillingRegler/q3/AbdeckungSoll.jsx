// ============================================================
//  Z1 · Q3 (13.12.2026) — A1 : la carte « Abdeckung gegen das Soll » dans l'onglet « Vorschlag » du Planungsassistent,
//  sous « Lücke in Stunden » (clé zwilling:q3_konzept_1213 ; AUS : aucun nœud, aucune lecture).
//  Le Soll de « Geplant » est lu UNE fois par séance dans la boucle (zwilling_soll_lesen) ; lecture tombée : Startwert,
//  et la carte le dit. Rien n'est écrit : le Soll se règle dans le Leitstand (Stundenkette).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { q3An } from "./schalter.js";
import { abdeckungsSoll, abdeckungsLage, abdeckungsText } from "./abdeckung.js";
import { sollLesen } from "../stundenKetteLaden.js";
import { Z36_CSS } from "../r36/stil.js";

let LESER = () => sollLesen();
let LESUNG = null;
/** Bancs et scènes : un lecteur sans réseau. Remet le cache à zéro. */
export function abdeckungLeserSetzen(fn) { LESER = typeof fn === "function" ? fn : () => sollLesen(); LESUNG = null; }
export function abdeckungLesen() {
  if (!LESUNG) LESUNG = Promise.resolve().then(() => LESER()).catch((e) => ({ fehler: true, code: String((e && e.code) || "") }));
  return LESUNG;
}

const TON = Object.freeze({ erreicht: "ok", darunter: "warn", ungemessen: "grau", leer: "grau" });

export function AbdeckungKarte({ lage }) {
  if (!lage) return null;
  const t = abdeckungsText(lage);
  const breite = lage.anteil != null ? Math.min(100, Math.round(lage.anteil * 100)) : 0;
  const ziel = lage.soll ? Math.min(100, Math.round(lage.soll.wert * 100)) : 0;
  return (
    <section className="z36 z36-karte q3-abd" data-anker="zwilling.q3.abdeckung" data-stand={lage.stand} data-quelle={lage.soll ? lage.soll.quelle : ""} aria-label={tt("Abdeckung gegen das Soll")}>
      <style>{Z36_CSS}{Q3_ABD_CSS}</style>
      <div className="z36-kopf">
        <span className="z36-marke">{tt("Zwilling")}</span>
        <h4 className="z36-t">{tt("Abdeckung gegen das Soll")}</h4>
        <span className="z36-pille" data-ton={TON[lage.stand]}>{tt(t.pille)}</span>
      </div>
      {lage.anteil != null ? (
        <div className="q3-abd-balken" role="img" aria-label={tt(t.satz)}>
          <span className="q3-abd-ist" data-ton={TON[lage.stand]} style={{ width: `${breite}%` }} />
          <span className="q3-abd-ziel" style={{ left: `${ziel}%` }} />
        </div>
      ) : null}
      <p className="z36-satz">{tt(t.satz)}</p>
      <p className="z36-fuss">{tt("Soll für „Geplant“")}: {tt(t.herkunft)}</p>
    </section>
  );
}

export const Q3_ABD_CSS = `
.q3-abd{margin-top:10px}
.q3-abd .z36-pille[data-ton=warn]{background:var(--st-warn-fl);color:var(--st-warn)}
.q3-abd-balken{position:relative;height:8px;border-radius:999px;background:var(--linie-weich);margin:8px 0 6px;overflow:visible}
.q3-abd-ist{position:absolute;inset:0 auto 0 0;border-radius:999px;background:var(--st-ok)}
.q3-abd-ist[data-ton=warn]{background:var(--st-warn)}
.q3-abd-ziel{position:absolute;top:-3px;width:2px;height:14px;margin-left:-1px;border-radius:1px;background:var(--tinte)}
`;

/** L'hôte : l'onglet « Vorschlag ». `week` : la semaine affichée ; `zeilen` : les lignes du brouillon. */
export default function AbdeckungSoll({ week, zeilen }) {
  const an = q3An();
  const [lesung, setLesung] = useState(null);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    abdeckungLesen().then((r) => { if (lebt) setLesung(r); });
    return () => { lebt = false; };
  }, [an]);
  if (!an || !lesung) return null;
  return <AbdeckungKarte lage={abdeckungsLage(abdeckungsSoll(lesung), { week, zeilen })} />;
}
