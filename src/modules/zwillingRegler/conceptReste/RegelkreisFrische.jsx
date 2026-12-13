// ============================================================
//  Z1 · C16 (13.12.2026) — « MEIN REGELKREIS » : LA FRAÎCHEUR ET LA SOURCE DE CHAQUE OBJECTIF (clé
//  zwilling:concept_reste_1213 ; AUS : jamais monté, la carte d'hier au caractère près).
//  L'heure de la mesure = la première lecture de CE Kompass par l'accueil, ou la lecture du serveur quand elle est plus
//  vieille ; elle vieillit à l'écran (relue chaque minute). Au-delà de 30 minutes : « veraltet », l'Ist n'est plus sûr.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { PROFIL_REGELKREISE } from "../etape4/profilRegelkreis.js";
import { regelkreisFrische, frischeWort } from "./frische.js";
import { useServerFakten } from "./laden.js";

const GESEHEN = new WeakMap();   // Kompass → l'instant où l'accueil l'a lu pour la première fois
export function kompassStand(kompass, jetzt = new Date()) {
  if (!kompass || typeof kompass !== "object") return null;
  if (!GESEHEN.has(kompass)) GESEHEN.set(kompass, (jetzt instanceof Date ? jetzt : new Date(jetzt)).toISOString());
  return GESEHEN.get(kompass);
}

const CSS = `
.zrf{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.zrf>header{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2);font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zrf-stand{display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:0 9px;border-radius:999px;font-size:var(--tbd-t-xs);font-weight:650;background:var(--tbd-ok-fl);color:var(--tbd-ok);white-space:nowrap}
.zrf-stand::before{content:"";width:7px;height:7px;border-radius:999px;background:currentColor}
.zrf-stand[data-stufe=veraltet]{background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.zrf-stand[data-stufe=stumm]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zrf-stand[data-stufe=unbekannt],.zrf-stand[data-stufe=keine]{background:transparent;border:1px solid var(--tbd-line);color:var(--tbd-muted)}
.zrf-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.zrf-liste li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px var(--tbd-s3);padding:6px 0;border-top:1px dashed var(--tbd-line-weich);font-size:var(--tbd-t-xs);color:var(--tbd-body)}
.zrf-liste li:first-child{border-top:0}
.zrf-liste li>span:first-child{min-width:0;overflow-wrap:anywhere}
.zrf-liste small{display:block;color:var(--tbd-muted)}
`;

/** @param {{ drole, kompass, jetzt?, serverStand? }} p — `jetzt`, `serverStand` : bancs et scènes. */
export default function RegelkreisFrische({ drole = "", kompass = null, jetzt = null, serverStand = undefined }) {
  const server = useServerFakten(serverStand === undefined);
  const [, setTick] = useState(0);
  useEffect(() => { if (jetzt) return undefined; const t = setInterval(() => setTick((x) => x + 1), 60000); return () => clearInterval(t); }, [jetzt]);
  const def = PROFIL_REGELKREISE[drole];
  if (!def) return null;
  const nun = jetzt ? new Date(jetzt) : new Date();
  const file = kompassStand(kompass, nun);
  const srv = serverStand !== undefined ? serverStand : server ? server.gelesenAm : null;
  const f = regelkreisFrische(drole, kompass, { file, server: srv, jetzt: nun });
  return (
    <section className="zrf" aria-label={tt("Stand der Messung")} data-anker="zwilling.regelkreis.frische">
      <style>{CSS}</style>
      <header>
        <span>{tt("Stand der Messung")}</span>
        <span className="zrf-stand" data-stufe={f.stufe}>{tt(frischeWort(f.stufe, f.minuten))}</span>
        {srv ? <span>{tt("Server-Liste mitgelesen")}</span> : null}
      </header>
      <ul className="zrf-liste">
        {def.ziele.map((z) => {
          const x = f.ziele[z.id];
          return (
            <li key={z.id} data-ziel={z.id} data-frische={x.stufe}>
              <span>{tt(z.text)}<small>{x.quellen.length ? `${tt("Quelle")}: ${x.quellen.map((q) => tt(q)).join(", ")}` : tt("Keine Quelle in der App — nicht messbar")}</small></span>
              <span className="zrf-stand" data-stufe={x.stufe}>{x.stufe === "keine" ? tt("ohne Messung") : tt(frischeWort(x.stufe, x.minuten))}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
