// ============================================================
//  CLAUSE 419 ⑤ (07.10.2026) . LA LIGNE DU MITARBEITER, SUR SON PROFIL.
//  « chaque mitarbeiter doit avoir une estimation de sa consommation de la
//  semaine » (Wilfrid, CEO, clause 416). Sa semaine en cours : l estimation,
//  ce qui a ete decaisse pour ses Schichten, le reste, et le hors planning.
//  Meme lecture que le Leitstand (`useVerbrauchsWochen`), jamais une seconde.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { useVerbrauchsWochen, useKraftstoff } from "../hooks.js";
import { wochenTage, zeileDesMitarbeiters } from "../verbrauchSchaetzung.js";
import { Quelle, Schaetzung, Rest } from "./VerbrauchWoche.jsx";

export default function VerbrauchMeineWoche({ me, name, sd = null }) {
  const maId = (me && me.id) || "";
  const weeksQ = useQuery({
    queryKey: ["kraftstoff", "meine-woche"],
    queryFn: async () => {
      const tags = (await planungRepository.listWeeks()) || [];
      const heute = heuteIso();
      for (const tag of tags) {
        const w = await planungRepository.readWeek(tag, { basis: false });
        if (w && wochenTage(w).includes(heute)) return w;
      }
      return null;
    },
  });
  const kraftstoff = useKraftstoff(me);
  const mitarbeiter = useMemo(() => [{ id: maId, name: name || (me && me.name) || "", start: (me && me.start) || "" }],
    [maId, name, me]);
  const liste = useMemo(() => (weeksQ.data ? [weeksQ.data] : []), [weeksQ.data]);
  // Le prix du litre est celui de la maison (Stammdaten), le meme que le Leitstand.
  const preisEurL = +((sd && sd.preis) || 0) || null;
  const { wochen, laedt } = useVerbrauchsWochen({ weeks: liste, mitarbeiter, preisEurL,
    anfragen: kraftstoff.laedt ? null : kraftstoff.anfragen, enabled: !!weeksQ.data && !kraftstoff.laedt });
  if (weeksQ.isLoading) return null;
  const w = wochen && wochen[0];
  const z = w ? zeileDesMitarbeiters(w, { maId, name }) : null;
  return (
    <section className="sec kfv kfv-mein" data-anker="kraftstoff.meine-woche">
      <div className="sec-h"><span className="sec-n">⛽</span>
        <span className="sec-t">{tt("MEINE WOCHE — KRAFTSTOFF")}</span></div>
      <div className="sec-b">
        {!weeksQ.data && <div className="kfv-leer">{tt("Keine Woche im Plan.")}</div>}
        {weeksQ.data && laedt && <div className="kfv-leer">{tt("Wird geladen …")}</div>}
        {w && !z && <div className="kfv-leer">{tt("Diese Woche keine Fahrt mit Auto im Plan.")}</div>}
        {z && (
          <div className="kfv-mein-zahlen">
            <div className="kfv-mein-z"><span>{tt("Schätzung")}</span><Schaetzung s={z.schaetzung} /><Quelle v={z.verbrauch} /></div>
            <div className="kfv-mein-z"><span>{tt("Ausgezahlt (Schicht)")}</span><b className="tnum">{euro(z.ausgezahlt)}</b></div>
            <div className="kfv-mein-z"><span>{tt("Rest")}</span><Rest z={z} /></div>
            <div className="kfv-mein-z"><span>{tt("Außerhalb des Plans")}</span><b className="tnum">{euro(z.ausserhalb.summe)}</b></div>
          </div>
        )}
      </div>
    </section>
  );
}
