// ============================================================
//  V2 · ANSCHLUSS · SignalMarken.jsx (plan 1217, V2-RACCORD R4) — LES QUATRE GESTES D'UN SIGNAL V2, DANS SON DOSSIER.
//  Concept 12.3 : « L'accusé de lecture, la prise en charge, l'action exécutée et le résultat vérifié sont quatre états
//  distincts » ; la notification « renvoie au dossier autorisé ». Le dossier d'un signal « Schicht ohne Besetzung » est le
//  verdict de la Schicht dans le Wochenplan V2 (EchtAnsicht.jsx, bloc ouvert) : ce composant y montre l'état du signal
//  adressé à MON profil et les quatre gestes. « Meine Signale » (MeinZwilling.jsx, fichier épinglé) dit l'état en texte.
//  Clé concept:v2_signal_zustaende_1218 AUS : rien (le bloc d'hier, à l'octet). Monté seulement sous le droit « plan »
//  (EchtAnsicht passe par sicht.js). La base est chargée à la demande (client du dépôt) ; une erreur = « nicht gespeichert ».
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react"; import { lernenDazu } from "./LernenKarte.jsx";   /* K-LERNEN-ECRAN (concept:v2_lernen_ecran_1219 ; AUS : null, le dossier d'avant) */
import { tt } from "../../../i18n.js";
import { v2SignalZustaendeAn } from "./schalter.js";
import { MARKEN, ZUSTAND_WORT, markenStand, markenAbonnieren, markenTorSetzen, markenTorDa, markenLaden, markeSetzen } from "./marken.js";
import { v2Signale, glockeZuordnen } from "./signale.js";
import { v2Glocke } from "./signaleTor.js"; import { appSupabase } from "../kern/appTor.js"; import { versionFuerEngagement } from "../quellen/bestaetigungVersion.js"; import { readFromKarte as bvKarte } from "../../../lib/schalterKarte.js";   // A15 (QUELLEN) : « Version der Bestätigung », clé fix:bestaetigung_version_1219 AUS = rien
import { tagVon } from "../kern/zeit.js";

const SPALTEN = "dossier_id,profil,gelesen_am,uebernommen_am,ausgefuehrt_am,ergebnis_geprueft_am,version";
/** La porte de la base, chargée à la demande (aucun import statique du client dans la V2). */
function torLaden() {
  if (markenTorDa()) return Promise.resolve(true);
  return Promise.resolve(appSupabase()).then((supabase) => { if (!supabase) return false;   // A61 : le client par la porte (kern/appTor.js), plus d'import de supabase.js
    markenTorSetzen({
      lesen: async (profil) => { const { data, error } = await supabase.from("v2_signal_marken").select(SPALTEN).eq("profil", profil); if (error) throw error; return data || []; },
      schreiben: async (zeile) => { const { error } = await supabase.from("v2_signal_marken").upsert(zeile, { onConflict: "dossier_id,profil" }); if (error) throw error; return true; },
    });
    return true;
  }).catch(() => false);
}

/** L'état et les gestes du signal V2 de MON profil pour cette Schicht (`engagementId`). Rien si aucun signal. */
export function SignalMarken({ stand, engagementId, profil }) {
  const an = v2SignalZustaendeAn();
  const marken = useSyncExternalStore(markenAbonnieren, markenStand, markenStand);
  const [jetzt] = useState(() => Math.floor(Date.now() / 60000));
  const [fehler, setFehler] = useState("");
  const [laeuft, setLaeuft] = useState("");
  useEffect(() => { if (an && profil) torLaden().then((ok) => (ok ? markenLaden(profil) : null)); }, [an, profil]);
  const sig = useMemo(() => {
    if (!an || !stand || !profil) return null;
    try {
      const { signale, dossiers } = v2Signale(stand, { jetzt, heute: tagVon(jetzt), marken });
      const d = new Map(dossiers.map((x) => [x.id, x]));
      return signale.find((s) => s.an.profil === profil && (d.get(s.dossierId) || { engagements: [] }).engagements.includes(engagementId)) || null;
    } catch { return null; }
  }, [an, stand, profil, engagementId, jetzt, marken]);
  if (!sig) return null;
  const m = marken[`${sig.dossierId}|${profil}`] || {};
  const zu = glockeZuordnen(v2Glocke());   // 12.2 : rattachement par identifiant seulement ; Glocke non lue → rien affirmé
  const v1 = zu.jeEngagement[engagementId] || [];
  const setzen = (art) => {
    setLaeuft(art); setFehler("");
    markeSetzen(sig.dossierId, profil, art, { jetztIso: new Date().toISOString() })
      .then((r) => { if (!r.ok) setFehler(r.grund === "aus" ? "" : `nicht gespeichert: ${r.grund}`); })
      .finally(() => setLaeuft(""));
  };
  return (
    <div className="v2e-stapel" data-v2-signal={sig.dossierId} data-zustand={sig.zustand} style={{ gap: ".25rem" }}>
      <p className="v2e-leise"><b>{tt("Signal an dich")}</b> · {tt(ZUSTAND_WORT[sig.zustand] || sig.zustand)}{sig.hinweis ? ` · ${tt(sig.hinweis)}` : ""}{(() => { try { const bv = versionFuerEngagement(engagementId, { readFrom: bvKarte() }); return bv ? <span data-v2-bestaetigung-version={bv.stand}>{` · ${tt(bv.text)}`}</span> : null; } catch { return null; } })()}</p>
      <div className="v2e-quellen" aria-label={tt("Stand des Signals")}>
        {MARKEN.map((x) => (
          <button key={x.art} type="button" className="v2e-knopf" data-v2-marke={x.art} data-gesetzt={m[x.art] ? "ja" : "nein"}
            disabled={!!m[x.art] || !!laeuft} title={m[x.art] ? tt("Schon gesetzt.") : laeuft ? tt("Wird gerade gespeichert.") : undefined} aria-pressed={!!m[x.art]} onClick={() => setzen(x.art)}>{tt(m[x.art] ? `${x.wort} ✓` : x.wort)}</button>
        ))}
      </div>
      {v1.length ? <p className="v2e-leise" data-v2-glocke="zugeordnet">{tt("Dieselbe Meldung wie in der Glocke (gleiche Schicht-Kennung).")}</p> : null}
      {zu.ohneKennung ? <p className="v2e-leise" data-v2-glocke="ohne-kennung">{tt(`Glocke: ${zu.ohneKennung} ältere Meldung(en) „Abwesenheit trifft eine Schicht“ ohne Schicht-Kennung — nicht zugeordnet.`)}</p> : null}
      {fehler ? <p className="v2e-leise" role="status" data-v2-marke-fehler="">{tt(fehler)}</p> : null}{lernenDazu({ stand, dossierId: sig.dossierId, engagementId, profil, jetzt })}
    </div>
  );
}
