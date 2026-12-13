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
.zrf{padding-top:var(--tbd-s3);border-top:1px solid var(--tbd-line-weich)}
.zrf>header{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2);font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.zrf>header b{font-weight:650;color:var(--tbd-ink)}
.zrf-stand{display:inline-flex;align-items:center;gap:6px;min-height:28px;padding:0 12px;border-radius:999px;font-size:var(--tbd-t-xs);font-weight:650;background:var(--tbd-ok-fl);color:var(--tbd-ok);white-space:nowrap}
.zrf-stand::before{content:"";width:7px;height:7px;border-radius:999px;background:currentColor}
.zrf-stand[data-stufe=veraltet]{background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.zrf-stand[data-stufe=stumm]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zrf-stand[data-stufe=unbekannt],.zrf-stand[data-stufe=keine]{background:transparent;border:1px solid var(--tbd-line);color:var(--tbd-muted)}
.zrf-quellen{margin:0;font-size:var(--tbd-t-sm);color:var(--tbd-body);line-height:1.45}
.zrf-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;max-width:760px}
.zrf-liste li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px var(--tbd-s3);padding:6px 0;border-top:1px dashed var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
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
  const quellen = [...new Set(def.ziele.flatMap((z) => f.ziele[z.id].quellen))];
  const ausnahmen = def.ziele.filter((z) => f.ziele[z.id].stufe !== f.stufe);   // seulement ce qui diffère de l'état commun
  return (
    <section className="zrf" aria-label={tt("Stand der Messung")} data-anker="zwilling.regelkreis.frische">
      <style>{CSS}</style>
      <header>
        <b>{tt("Stand der Messung")}</b>
        <span className="zrf-stand" data-stufe={f.stufe}>{tt(frischeWort(f.stufe, f.minuten))}</span>
        {srv ? <span>{tt("Server-Liste mitgelesen")}</span> : null}
      </header>
      {quellen.length ? <p className="zrf-quellen">{tt("Quellen")}: {quellen.map((q) => tt(q)).join(" · ")}</p> : null}
      {ausnahmen.length ? (
        <ul className="zrf-liste" aria-label={tt("Ausnahmen")}>
          {ausnahmen.map((z) => (
            <li key={z.id} data-ziel={z.id} data-frische={f.ziele[z.id].stufe}>
              <span>{tt(z.text)}</span>
              <span className="zrf-stand" data-stufe={f.ziele[z.id].stufe}>{f.ziele[z.id].stufe === "keine" ? tt("ohne Messung") : tt(frischeWort(f.ziele[z.id].stufe, f.ziele[z.id].minuten))}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
