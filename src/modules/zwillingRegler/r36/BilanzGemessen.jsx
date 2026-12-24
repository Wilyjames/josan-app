// ============================================================
//  Z1 · ligne 150 (13.12.2026) — LA CARTE « Gerettete Stunden » EN HEURES MESURÉES (clé zwilling:bilanz_gemessen_1213).
//  Montée par BilanzStunden.jsx quand la clé est allumée (AUS : la carte d'hier, rien de plus lu). Elle lit, pour la
//  période choisie, le plan (mêmes semaines que la Kette der Stunde, `wochenImFenster`) et les Ist-Zeiten
//  (`state:ist`, lecture tombée = « nicht gelesen », jamais un zéro), puis dit cas par cas les heures mesurées ou la
//  raison de leur absence. Aucune écriture, aucun module de paie, aucun montant, aucun nom de personne.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { leerSatz } from "../../../lib/planUngelesen.js";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { gerettetGemessen, gemessenText, zeileText, stdText } from "./bilanzGemessen.js";
import { Zp, ZpKarte, ZpKopf, ZpListe, ZpZeile, ZpStatus, ZpLeer, ZpFuss, ZpAktion } from "../premium/Teile.jsx";

const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); const wt = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - wt); return d.toISOString().slice(0, 10); };
const istIso = (x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x || "").slice(0, 10));
/** Les faits d'une période peuvent viser des Schichten de la semaine qui suit : le plan est lu jusqu'à 28 jours après. */
export const NACHLAUF_TAGE = 28;

/** La lecture des deux sources. `lesen` : la porte (bancs). → undefined (lit) | { weeks, ist } (null = non lu). */
export function useBilanzQuellen(zeitraum, { lesen = null } = {}) {
  const von = zeitraum && istIso(zeitraum.von) ? String(zeitraum.von).slice(0, 10) : "";
  const bis = zeitraum && istIso(zeitraum.bis) ? String(zeitraum.bis).slice(0, 10) : von;
  const [q, setQ] = useState(undefined);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!von) { setQ({ weeks: null, ist: null }); return undefined; }
    let lebt = true;
    setQ(undefined);
    (async () => {
      let r;
      try {
        if (lesen) r = await lesen({ von, bis });
        else {
          const [{ wochenImFenster }, { sGetStand }] = await Promise.all([import("../stundenKetteLaden.js"), import("../../../lib/storage.js")]);
          const [weeks, ist] = await Promise.all([
            wochenImFenster(montag(von), plusTage(bis, NACHLAUF_TAGE)).catch(() => null),
            sGetStand("state:ist", null).then((x) => (x && !x.gefallen && x.wert && typeof x.wert === "object" ? x.wert : null)).catch(() => null),
          ]);
          r = { weeks, ist };
        }
      } catch { r = { weeks: null, ist: null }; }
      if (lebt) setQ(r || { weeks: null, ist: null });
    })();
    return () => { lebt = false; };
  }, [von, bis, lesen, n]);
  return { quellen: q, neu: () => setN((x) => x + 1) };
}

const mitN = (n) => `${n} ${tt(n === 1 ? "Fall angenommen und erledigt — Stunden nicht gemessen" : "Fälle angenommen und erledigt — Stunden nicht gemessen")}`;
const TON = Object.freeze({ gemessen: "ok", teilweise: "warn", offen: "ungemessen" });
const ZEIGEN = 6;

export function BilanzGemessenKarte({ g, laedt = false, onErneut = null }) {
  const [alle, setAlle] = useState(false);
  const held = laedt || !g.gemessen ? { wert: null }
    : g.stunden != null ? { wert: String(g.stunden).replace(".", ","), einheit: tt("Std."), label: tt("gemessen gerettet"), ton: "ok" }
      : { wert: "—", label: tt("keine Stunde messbar"), ton: "ungemessen" };
  const zeilen = g.zeilen || [];
  const sichtbar = alle ? zeilen : zeilen.slice(0, ZEIGEN);
  return (
    <Zp anker="bilanz.gerettet">
      <ZpKarte held ton={g.gemessen && g.stunden != null ? "ok" : undefined} label={tt("Gerettete Stunden")}>
        <ZpKopf marke={tt("Zwilling · Bilanz")} titel={tt("Gerettete Stunden")} klein zahl={held}
          satz={laedt ? tt("Plan und Ist-Zeiten werden gelesen …") : tt(leerSatz(gemessenText(g)))} />
        {laedt ? null
          : !g.gemessen ? <ZpLeer ungemessen titel={tt("Nicht gemessen")} text={tt("Die Bilanz dieser Woche ist nicht gelesen.")} anker="bilanz.gemessen-ohne" />
            : !g.faelle ? <ZpLeer neutral titel={tt(leerSatz("In diesem Zeitraum nichts angenommen und erledigt"))} anker="bilanz.gemessen-leer" />
              : !g.quellen ? <ZpLeer ungemessen titel={tt("Plan oder Ist-Zeiten nicht gelesen")} text={mitN(g.faelle)} anker="bilanz.gemessen-ungelesen" />
              : (
                <>
                  <ZpListe label={tt("Fälle")}>
                    {sichtbar.map((z, i) => (
                      <ZpZeile key={z.id || i} erst={i === 0} data-anker="bilanz.gemessen-fall" data-stand={z.stand}
                        titel={tt(z.text) || tt("Fall")} meta={tt(zeileText(z))}
                        rechts={<ZpStatus stand={TON[z.stand]}>{z.stunden != null ? stdText(z.stunden) : tt("nicht messbar")}</ZpStatus>} />
                    ))}
                  </ZpListe>
                  {zeilen.length > ZEIGEN ? <ZpAktion art="sek" onClick={() => setAlle((x) => !x)} data-anker="bilanz.gemessen-alle">{alle ? tt("Weniger anzeigen") : `${tt("Alle anzeigen")} (${zeilen.length})`}</ZpAktion> : null}
                </>
              )}
        {!laedt && g.gemessen && !g.quellen && onErneut ? <ZpAktion art="sek" onClick={onErneut} data-anker="bilanz.gemessen-erneut">{tt("Erneut laden")}</ZpAktion> : null}
        <ZpFuss>{tt("Gezählt werden nur bestätigte Ist-Zeiten der Schicht, abzüglich der gesetzlichen Pause (ArbZG). Was nur über die Lohnabrechnung messbar ist, wird genannt und nicht gezählt — nichts wird geschätzt.")}</ZpFuss>
      </ZpKarte>
    </Zp>
  );
}

/** @param {{ bilanz?: object, lesen?: Function, heute?: string }} p */
export default function BilanzGemessen({ bilanz = null, lesen = null, heute = undefined }) {
  const { quellen, neu } = useBilanzQuellen(bilanz && bilanz.zeitraum, { lesen });
  const tag = heute || berlinTag(new Date());
  const g = useMemo(() => gerettetGemessen(bilanz, { weeks: quellen ? quellen.weeks : null, ist: quellen ? quellen.ist : null, heute: tag }), [bilanz, quellen, tag]);
  return <BilanzGemessenKarte g={g} laedt={quellen === undefined && !!(bilanz && bilanz.angenommen && bilanz.angenommen.gelesen)} onErneut={neu} />;
}
