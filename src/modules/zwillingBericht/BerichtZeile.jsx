// ============================================================
//  24.12.2026 · T5 (ORDRE DU CHEF, 15:47 ; SMART-ZWILLING-TIEF-1224) — « Der Zwilling hat heute 4 Schritte allein erledigt. »
//  Une ligne calme de la Lage, sous les Ersatzpläne : UN compte rendu pour tous les moteurs (Netz et ordres des domaines).
//   · lue après l'affichage (imLeerlauf), par les portes que la ville emploie déjà ; son code n'est chargé qu'alors ;
//   · « Ansehen » : ce qui est annoncé (Einspruch encore possible), ce qui n'a pas réussi, ce qui est fait, ce qui est repris ;
//   · « Rückgängig » existe dans la Zwilling-Steuerung (« Heute passiert ») : un bouton y mène, rien n'est doublé ici.
//  Rien n'est écrit, aucun niveau n'est touché. Clé éteinte ou rien de lisible pour ce profil : ce composant ne rend rien.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../i18n.js";
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { rechteAbonnieren, rechteStand } from "../../lib/rechteSpeicher.js";
import { rechtOderListe1219 } from "../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG } from "../planspiel1215/host/schalter.js";
import { autopilotBerichtAn } from "./schalter.js";
import { berichtSicht } from "./bericht.js";

const CSS = `.zab{margin:12px 0 0;padding:10px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);min-width:0}
.zab-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;min-width:0}
.zab-kopf>svg{flex:none;color:var(--akzent-tx)}
.zab-satz{flex:1 1 16rem;min-width:0;margin:0;font-size:var(--fs-md);line-height:1.4;overflow-wrap:anywhere}
.zab-kopf button,.zab-fuss button{flex:none;min-height:36px;margin:0;white-space:nowrap}
.zab-gruppe{margin:10px 0 0;padding:10px 0 0;border-top:1px solid var(--linie-weich)}
.zab-gruppe h4{margin:0 0 2px;font-size:var(--fs-sm);font-weight:650;color:var(--tx-muted)}
.zab-gruppe[data-gruppe=fehler] h4{color:var(--zn-rot)}
.zab-gruppe ul{margin:0;padding:0;list-style:none}
.zab-gruppe li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;padding:8px 0;min-width:0;font-size:var(--fs-md);line-height:1.4}
.zab-gruppe li+li{border-top:1px solid var(--linie-weich)}
.zab-was{flex:1 1 12rem;min-width:0;font-weight:650;overflow-wrap:anywhere}
.zab-um{flex:none;color:var(--tx-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.zab-mehr{flex:1 1 100%;min-width:0;color:var(--tx-body);overflow-wrap:anywhere}
.zab-fuss{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:10px 0 0;padding:10px 0 2px;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);line-height:1.4;color:var(--tx-muted)}
.zab-fuss p{flex:1 1 16rem;min-width:0;margin:0}
@media (max-width:620px){.zab{padding:12px 14px}.zab-kopf button,.zab-fuss button{flex:1 1 100%;min-height:44px;justify-content:center}}`;

/** Ce qui se voit, sans état. `sicht` : berichtSicht(…) | null. */
export function BerichtBild({ sicht, auf = false, onAuf = null, onSteuerung = null }) {
  if (!sicht) return null;
  const etwas = sicht.gruppen.length > 0 || !!sicht.fuss;
  return (<>
    <style>{CSS}</style>
    <section className="zab no-print" data-anker="lage.autopilot-bericht" aria-label={tt("Bericht des Zwillings")}>
      <div className="zab-kopf">
        <LinienIcon name="check" size={18} />
        <p className="zab-satz" role="status">{tt(sicht.satz)}</p>
        {etwas && onAuf ? <button type="button" className="btn-ghost" aria-expanded={auf} data-geste="autopilot-bericht-ansehen" onClick={onAuf}>{auf ? tt("Schließen") : tt("Ansehen")}</button> : null}
      </div>
      {auf ? <>
        {sicht.gruppen.map((g) => (
          <div key={g.k} className="zab-gruppe" data-gruppe={g.k}>
            <h4>{tt(g.titel)}</h4>
            <ul>{g.zeilen.map((z) => (
              <li key={z.id}>
                <span className="zab-was">{tt(z.name)}{z.mal > 1 ? ` (${z.mal}-mal)` : ""}</span><span className="zab-um">{g.k === "angekuendigt" ? (z.bis ? `${tt("Einspruch bis")} ${z.bis}` : "") : z.um}</span>
                <span className="zab-mehr">{[z.was, z.ergebnis].filter(Boolean).map((x) => tt(x)).join(". ")}</span>
              </li>))}</ul>
          </div>))}
        <div className="zab-fuss">
          <p>{[sicht.fuss ? tt(sicht.fuss) : "", onSteuerung ? tt("Rückgängig und Einspruch: in der Zwilling-Steuerung.") : ""].filter(Boolean).join(" ")}</p>
          {onSteuerung ? <button type="button" className="btn-ghost" data-geste="autopilot-bericht-steuerung" onClick={onSteuerung}>{tt("Zur Steuerung")}</button> : null}
        </div>
      </> : null}
    </section>
  </>);
}

/**
 * @param geh     (view) ouvre un écran de l'app (la Lage le donne) ; absent : pas de bouton
 * @param steuerung  porte de banc : ce profil a l'écran Zwilling-Steuerung (défaut : la Leitung)
 * @param lesen   porte de banc : ({ profil, jetzt }) => Promise<berichtVon(…)> (défaut : lesen.js, chargé à la demande)
 */
export default function BerichtZeile({ jetzt = null, lesen = null, geh = null, offen = false, steuerung = null }) {
  const an = autopilotBerichtAn();
  // Le compte et ses droits peuvent arriver APRÈS cette ligne (premier écran après la connexion) : lus une seule fois au montage, la Geschäftsführung
  // passait pour un profil sans droit (« Nicht gelesen: Verlauf des Netzes », pas de bouton). Compte inconnu : on regarde encore, rien n'est demandé au serveur.
  const rechte = useSyncExternalStore(rechteAbonnieren, rechteStand, rechteStand), [, nochmal] = useState(0);
  const profil = (verlaufAkteur() || {}).drole || "";
  useEffect(() => { if (!an || profil || lesen) return undefined; const u = setInterval(() => nochmal((n) => n + 1), 500); return () => clearInterval(u); }, [an, profil, lesen]);
  const leitung = useMemo(() => { try { return !!rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG); } catch { return false; } }, [profil, rechte]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [b, setB] = useState(null), [auf, setAuf] = useState(offen);
  useEffect(() => {
    if (!an || (!profil && !lesen)) return undefined;
    let lebt = true;
    const los = async () => {
      try {
        const f = lesen || (await import("./lesen.js")).berichtLesen, r = await f({ profil, jetzt: jetzt == null ? Date.now() : jetzt });
        if (lebt && r && r.gelesen) setB(r);
      } catch (e) { console.warn("[autopilot-bericht] nicht gelesen", e); }
    };
    const halt = imLeerlauf(los, 4000);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
  }, [an, profil, leitung, lesen, jetzt]);
  const sicht = useMemo(() => (b ? berichtSicht(b) : null), [b]);
  // le bouton n'existe que pour la Leitung, qui a cet écran (la même règle que la lecture du Netz, lesen.js) : sinon il ne mènerait nulle part
  const hin = !!(an && geh && (steuerung != null ? steuerung : leitung));
  if (!an) return null;
  return <BerichtBild sicht={sicht} auf={auf} onAuf={() => setAuf(!auf)} onSteuerung={hin ? () => geh("zwilling_regler") : null} />;
}
